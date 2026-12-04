const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");
const { exec } = require("child_process");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const WORLD_FILE = path.join(ROOT, "world.json");
const LIMIT = { xz: 12, y: 24 };
const COLORS = ["#ff6b4a", "#3d7bff", "#f5c400", "#b05cff", "#00b894", "#ff4fa3", "#8d6e63", "#00bcd4"];
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".txt": "text/plain; charset=utf-8" };

let world = new Map();
try {
  const saved = JSON.parse(fs.readFileSync(WORLD_FILE, "utf8"));
  if (Array.isArray(saved)) saved.filter(validBlock).forEach(b => world.set(`${b.x},${b.y},${b.z}`, b.type));
} catch (e) {}
if (!world.size) {
  for (let x = -8; x < 8; x++) for (let z = -8; z < 8; z++) world.set(`${x},0,${z}`, "grass");
}

function validBlock(b) {
  return b && Number.isInteger(b.x) && Number.isInteger(b.y) && Number.isInteger(b.z) &&
    Math.abs(b.x + 0.5) <= LIMIT.xz && Math.abs(b.z + 0.5) <= LIMIT.xz && b.y >= 0 && b.y < LIMIT.y &&
    typeof b.type === "string" && /^[a-z][a-z0-9]{1,11}$/.test(b.type);
}

let saveTimer = null;
function saveWorld() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const list = [...world].map(([k, type]) => { const [x, y, z] = k.split(",").map(Number); return { x, y, z, type }; });
    fs.writeFile(WORLD_FILE, JSON.stringify(list), () => {});
  }, 2000);
}

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, "http://local").pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.endsWith("/")) p += "index.html";
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT + path.sep) || file.split(path.sep).some(part => part.startsWith(".")) || file === WORLD_FILE || file === __filename) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
});

const clients = new Set();
let nextId = 0;

function frame(text, op = 1) {
  const data = Buffer.from(text);
  let head;
  if (data.length < 126) head = Buffer.from([0x80 | op, data.length]);
  else if (data.length < 65536) { head = Buffer.alloc(4); head[0] = 0x80 | op; head[1] = 126; head.writeUInt16BE(data.length, 2); }
  else { head = Buffer.alloc(10); head[0] = 0x80 | op; head[1] = 127; head.writeBigUInt64BE(BigInt(data.length), 2); }
  return Buffer.concat([head, data]);
}

function send(c, msg) {
  if (!c.sock.destroyed) c.sock.write(frame(JSON.stringify(msg)));
}

function broadcast(msg, except) {
  for (const c of clients) if (c !== except) send(c, msg);
}

function readFrame(c) {
  const b = c.buf;
  if (b.length < 2) return null;
  const op = b[0] & 15;
  const masked = (b[1] & 128) !== 0;
  let len = b[1] & 127;
  let off = 2;
  if (len === 126) { if (b.length < 4) return null; len = b.readUInt16BE(2); off = 4; }
  else if (len === 127) { c.sock.destroy(); return null; }
  if (len > 16384) { c.sock.destroy(); return null; }
  const start = off + (masked ? 4 : 0);
  if (b.length < start + len) return null;
  const data = Buffer.alloc(len);
  for (let i = 0; i < len; i++) data[i] = masked ? b[start + i] ^ b[off + (i % 4)] : b[start + i];
  c.buf = b.subarray(start + len);
  return { op, data };
}

function players() {
  return [...clients].map(c => ({ id: c.id, name: c.name, color: c.color }));
}

function onMessage(c, text) {
  let m;
  try { m = JSON.parse(text); } catch (e) { return; }
  if (!m || typeof m.type !== "string") return;
  if (m.type === "hello") {
    if (typeof m.name === "string") c.name = m.name.replace(/[^\p{L}\p{N} _-]/gu, "").slice(0, 16) || c.name;
    broadcast({ type: "players", players: players() });
    return;
  }
  if (m.type === "move" && [m.x, m.y, m.z].every(Number.isFinite)) {
    broadcast({ type: "move", player: c.id, x: m.x, y: m.y, z: m.z }, c);
    return;
  }
  const b = { x: m.x, y: m.y, z: m.z, type: m.block };
  if (m.type === "place" && validBlock(b)) {
    world.set(`${b.x},${b.y},${b.z}`, b.type);
    saveWorld();
    broadcast({ type: "place", player: c.id, x: b.x, y: b.y, z: b.z, block: b.type }, c);
    return;
  }
  if (m.type === "remove" && [m.x, m.y, m.z].every(Number.isInteger)) {
    if (world.delete(`${m.x},${m.y},${m.z}`)) {
      saveWorld();
      broadcast({ type: "remove", player: c.id, x: m.x, y: m.y, z: m.z }, c);
    }
  }
}

function leave(c) {
  if (!clients.delete(c)) return;
  broadcast({ type: "leave", player: c.id });
  broadcast({ type: "players", players: players() });
  console.log(`${c.name} left. Players online: ${clients.size}`);
}

server.on("upgrade", (req, sock) => {
  const key = req.headers["sec-websocket-key"];
  if (new URL(req.url, "http://local").pathname !== "/ws" || !key) { sock.destroy(); return; }
  const accept = crypto.createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  nextId++;
  const c = { sock, id: nextId, name: "player" + nextId, color: COLORS[(nextId - 1) % COLORS.length], buf: Buffer.alloc(0) };
  clients.add(c);
  console.log(`${c.name} joined. Players online: ${clients.size}`);
  const blocks = [...world].map(([k, type]) => { const [x, y, z] = k.split(",").map(Number); return { x, y, z, type }; });
  send(c, { type: "welcome", id: c.id, color: c.color, blocks, players: players() });
  broadcast({ type: "players", players: players() }, c);
  sock.on("data", d => {
    c.buf = Buffer.concat([c.buf, d]);
    let f;
    while ((f = readFrame(c))) {
      if (f.op === 8) { sock.end(); return; }
      if (f.op === 9) { sock.write(Buffer.concat([Buffer.from([0x8a, f.data.length]), f.data])); continue; }
      if (f.op === 1) onMessage(c, f.data.toString("utf8"));
    }
  });
  sock.on("close", () => leave(c));
  sock.on("error", () => leave(c));
});

server.on("error", e => {
  if (e.code === "EADDRINUSE") console.log(`Port ${PORT} is busy. Maybe the server is already running. Close the other window or use another port.`);
  else console.log("The server stopped: " + e.message);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log("Block Course server is running.");
  console.log(`On this computer:  http://localhost:${PORT}/lessons/7/`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === "IPv4" && !a.internal) console.log(`For friends on the same Wi-Fi:  http://${a.address}:${PORT}/lessons/7/`);
    }
  }
  console.log("Press Ctrl + C to stop the server.");
  if (process.env.NO_BROWSER) return;
  const url = `http://localhost:${PORT}/lessons/7/`;
  const cmd = process.platform === "darwin" ? `open "${url}"` : process.platform === "win32" ? `start "" "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
});
