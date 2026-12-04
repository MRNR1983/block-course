{
BC.loadCustom();
const BOTS=[{id:"bot1",color:"#ff6b4a",block:"brick"},{id:"bot2",color:"#b05cff",block:"diamond"},{id:"bot3",color:"#f5c400",block:"sand"}];
const DEFAULT_HANDLER=(m,world)=>{if(m.type==="move")world.movePlayer(m.player,m.x,m.y,m.z)};
const real=location.protocol==="http:"&&location.hostname!=="";
BC.lesson({
n:7,title:"Multiplayer",guideMin:75,
intro:"Playing alone is fun. Playing with friends is better. But your friends' computers are far away. Every move and every block travels as a small message through the network, and that takes time.",
controlsHint:"Make the network slow or bad and watch what happens to the bots. Tap the world to send your own blocks.",
params:[
{key:"latency",code:"network.latency",kind:"range",min:0,max:1500,step:50,int:true,def:150,label:"latency ms"},
{key:"loss",code:"network.loss",kind:"range",min:0,max:50,step:5,int:true,def:0,label:"lost %"},
{key:"resend",code:"network.resend",kind:"bool",def:true,label:"resend lost messages"},
{key:"smooth",code:"smoothMovement",kind:"bool",def:true,label:"smooth movement",gap:true},
{key:"bots",code:"bots.count",kind:"range",min:0,max:3,step:1,int:true,def:3,label:"bots"},
{key:"type",code:"build.type",kind:"choice",options:()=>BC.blockTypes(),def:"wood",label:"your block",gap:true}
],
playExtra:`<div class="split"><div class="net" id="net" aria-label="Messages between players and the server"><svg id="netsvg" role="img"></svg></div><div class="card"><h3>What you see</h3><div class="kv" id="stats"></div><p class="hint" style="margin-top:12px">Each dot is a message. It goes from a player to the server, and from the server to the other players. Orange dots are lost.</p></div></div>`,
fn:{title:"Your code: receive a message",name:"onMessage",intro:"Every message that arrives on your computer goes to this function. <code>message.type</code> says what happened: <code>\"move\"</code> or <code>\"place\"</code>. The move part is done. The place part is empty, so the bots' blocks never appear in your world. Write it. Use <code>world.setBlock(x, y, z, block)</code>.",template:`function onMessage(message, world) {
  if (message.type === "move") {
    world.movePlayer(message.player, message.x, message.y, message.z);
  }
  if (message.type === "place") {

  }
}`,hints:["A place message looks like <code>{ type: \"place\", player: \"bot1\", x: 2, y: 1, z: -3, block: \"brick\" }</code>.","Inside the place part, call <code>world.setBlock(…)</code> with the four values from the message: <code>message.x</code>, <code>message.y</code>, <code>message.z</code> and <code>message.block</code>.","The full line: <code>world.setBlock(message.x, message.y, message.z, message.block);</code>"],
run(fn,ctx){const calls=[];const mock={movePlayer(){calls.push("move")},setBlock(x,y,z,b){calls.push(["set",x,y,z,b].join())},removeBlock(){calls.push("remove")}};fn({type:"move",player:"bot1",x:1,y:2,z:3},mock);fn({type:"place",player:"bot1",x:2,y:1,z:-3,block:"brick"},mock);ctx.setHandler(fn);if(!calls.includes("move"))return{ok:false,msg:"Moves stopped working. Keep the move part as it was."};if(!calls.includes("set,2,1,-3,brick"))return{ok:false,msg:"Moves work, but place messages still do nothing. Fill in the place part."};return{ok:true,msg:"Your onMessage works. Watch the bots' blocks appear in your world."}}},
afterFn:`<section id="real" class="sec"><h2>Play for real with your friends</h2><p class="lead">The bots are pretend. You can run a real server on your own computer, for free, and play with friends on the same Wi-Fi. Their blocks will go through your onMessage too.</p><div class="card" id="realcard"></div><ol class="how" style="margin-top:16px">
<li><b>Download the server kit</b><span>Press the button below on a Mac or Windows computer. Unzip the file. It is the whole course plus the server.</span></li>
<li><b>Double-click to start</b><span>Mac: start-server.command. Windows: start-server.bat. The first time, if Node.js is missing, a download page opens: install the LTS version (free) and double-click again.</span></li>
<li><b>Allow it</b><span>Mac: if it says the file is from an unidentified developer, right-click it, choose Open, then Open again. Windows: if the firewall asks, allow private networks.</span></li>
<li><b>Play</b><span>Lesson 7 opens by itself on your computer. The black window shows an address that starts with http://192.168… Friends on the same Wi-Fi open it on their phone, tablet or computer and press Connect.</span></li>
<li><b>Stop</b><span>Close the black window, or press Ctrl + C in it. The world is saved in world.json and comes back next time.</span></li></ol>
<p class="note">Honest notes: it costs nothing, but your computer must stay on while you play. It works on the same Wi-Fi. Playing over the internet needs more setup on the router, so ask an adult first. To stop the server, press Ctrl + C in the terminal. The world is saved in world.json.</p>
<p style="margin-top:16px"><a class="next" href="https://github.com/MRNR1983/block-course/archive/refs/heads/main.zip">${BC.icon.down} Download the server kit (zip)</a></p><p class="hint">Phones and tablets can play as players, but they can't run the server. The server needs a Mac or a Windows computer.</p></section>
<section id="final" class="sec"><h2>You finished the course</h2><p class="lead">You built a block world from one cube: loops, noise, physics, rays, saving and networks. That is how real games are made.</p><div class="card"><label for="idea" style="font-weight:600;display:block;margin-bottom:8px">What game would you make with blocks?</label><textarea id="idea" style="min-height:110px" placeholder="Write your idea in English. Two or three sentences."></textarea><div class="msg" id="ideamsg"></div></div><p class="note" style="margin-top:16px">You also know what the parts of a computer do now. The CPU calculated the noise in lesson 3. The GPU drew every triangle since lesson 1. The RAM kept your world in lesson 6. The network card carried every message in this lesson.</p></section>`,
extraNav:["real","Real server"],
how:{lead:"In a multiplayer game, every player runs the game on their own computer. A server in the middle passes messages between them.",items:[
["Server","The server is a program that all players connect to. It receives every message and sends it to the other players. In the picture, it is the box in the middle."],
["Message","When a bot moves or places a block, its computer sends a small message, like a note: who, what, where. Look at the dots."],
["Latency","Messages need time to travel. That delay is latency, measured in milliseconds (ms). 1000 ms is one second. Make it 1000 and watch the bots."],
["Lost messages","Sometimes a message gets lost on the way. Turn resend off and lost % up: some blocks never arrive. Real games resend important messages, so they arrive late but they arrive."],
["Smooth movement","Moves arrive in jumps. The game hides that by sliding the player between the last two positions. Turn smooth movement off to see the jumps."]],
note:"Your messages go the same way: tap the world and watch your own dot leave from You. Every online game you know, with millions of players, works with these same ideas."},
code:{lead:"This is how the server sends a message to everybody else, made simpler. The real server.js in the course folder is about 150 lines.",src:`server.on("message", (player, message) => {
  for (let other of players) {
    if (other !== player) {
      other.send(message);
    }
  }
});`,notes:["<code>server.on(\"message\", …)</code> means: every time a message arrives, run this code.","<code>for (let other of players)</code> visits every connected player.","<code>!==</code> means is not: the server does not send your own message back to you."]},
challenges:[
{id:"fn",t:"Write the place part of onMessage so the bots' blocks appear.",ok:(s,src,f)=>f.has("fn")},
{id:"lag",t:"Make latency 1000 ms or more and watch how late the bots are.",ok:s=>s.latency>=1000},
{id:"jumps",t:"Turn smooth movement off with latency 500 or more. See the jumps?",ok:s=>!s.smooth&&s.latency>=500},
{id:"lost",t:"Lose a block: resend off and lost 20% or more, until a place message is lost.",ok:(s,src,f)=>f.has("lostplace")},
{id:"send",t:"Tap the world to place your own block and watch your message travel.",ok:(s,src,f)=>f.has("sent")}],
quiz:[
{q:"What is latency?",o:["How big the world is","How long a message takes to arrive","How many players there are"],a:"How long a message takes to arrive",w:"Latency is the delay of the network, in milliseconds."},
{q:"How many milliseconds are in one second?",o:["60","100","1,000"],a:"1,000",w:"Milli means one thousandth."},
{q:"What does the server do with your message?",o:["Deletes it","Sends it to the other players","Sends it back to you"],a:"Sends it to the other players",w:"The server is the post office in the middle."},
{q:"Why do games resend lost messages?",o:["So important things always arrive","To make the game slower","To save electricity"],a:"So important things always arrive",w:"A block you placed must arrive, even if it is a bit late."},
{q:"What does smooth movement hide?",o:["Lost blocks","The jumps between move messages","The server"],a:"The jumps between move messages",w:"The game slides players between positions so the jumps are not visible."}],
history:[
["1969","ARPANET sends its first message between two computers in the United States. It is the start of the internet."],
["1978","MUD1 lets many players explore the same text world over a network."],
["1993","Doom lets four players play together on a local network."],
["2011","WebSocket becomes a standard. Browsers can keep a fast connection to a server, which is what lesson 7 uses."]],
links:[
["MDN: WebSockets","https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API","The browser tool for fast messages between a page and a server."],
["Node.js","https://nodejs.org/en/learn/getting-started/introduction-to-nodejs","An introduction to Node.js, the program that runs server.js."]],
words:[["server","a program that many players connect to"],["client","the program on each player's device"],["network","computers connected so they can send messages"],["message","a small piece of data sent to another computer"],["latency","the delay before a message arrives"],["millisecond","one thousandth of a second (ms)"],["lost","gone; it never arrived"],["resend","to send again"],["connect","to join a server"],["Wi-Fi","a network without cables"]],
guide:[
["10 min · Watch the network","Read the five parts. Point at the dots: from a bot to the server, from the server to you."],
["15 min · Break the network","Latency 1000, lost 30%, resend off, smooth off. Ask the student to describe in English what they see."],
["15 min · Your code","The student writes the place part of onMessage. Celebrate when the bots' blocks appear."],
["25 min · Real server","On a Mac or Windows computer: download the server kit, double-click start-server, and connect a second device on the same Wi-Fi."],
["10 min · The end","The student writes a game idea in English and presents it in two minutes."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:24,pitch:.6,yaw:.7,target:[0,2,0],max:60});
const flat=new Map();for(let x=-8;x<8;x++)for(let z=-8;z<8;z++)flat.set(`${x},0,${z}`,"grass");
const bw=BC.blockWorld(w,{map:flat});
let handler=DEFAULT_HANDLER;ctx.setHandler=f=>{handler=f};
const avatars={};
const avatar=(id,color)=>{if(avatars[id])return avatars[id];const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.7,1.6,.7),new THREE.MeshLambertMaterial({color}));b.position.y=.8;g.add(b);const head=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshLambertMaterial({color:0xffe0bd}));head.position.y=1.85;g.add(head);w.scene.add(g);avatars[id]={g,pos:new THREE.Vector3(),prev:new THREE.Vector3(),target:new THREE.Vector3(),seen:false};return avatars[id]};
const topY=(x,z)=>{let y=-1;bw.map.forEach((t,k)=>{const[a,b,c]=k.split(",").map(Number);if(a===x&&c===z&&b>y)y=b});return y};
const worldApi={movePlayer(id,x,y,z){const a=avatars[id];if(!a||![x,y,z].every(Number.isFinite))return;a.prev.copy(a.target);a.target.set(x,y,z);if(!a.seen||!S.smooth){a.pos.set(x,y,z);a.seen=true}},setBlock(x,y,z,b){if(![x,y,z].every(Number.isInteger))return;bw.set(x,y,z,BC.TYPES[b]&&!BC.TYPES[b].water?b:"stone");stats.shown++},removeBlock(x,y,z){if([x,y,z].every(Number.isInteger))bw.del(x,y,z)}};
const stats={sent:0,lost:0,shown:0,ignored:0};
const bots=BOTS.map((b,i)=>({...b,x:-4+i*4,z:-3+i*2,tx:0,tz:0,nextMove:0,nextPlace:2+i*1.3,speed:2.2}));
bots.forEach(b=>{avatar(b.id,b.color);b.tx=b.x;b.tz=b.z});
let S=null,t=0;const packets=[];
const NODES={server:{x:.5,y:.16,label:"Server"},you:{x:.5,y:.86,label:"You"},bot1:{x:.12,y:.55,label:"bot1"},bot2:{x:.88,y:.55,label:"bot2"},bot3:{x:.5,y:.55,label:"bot3"}};
const COL={you:"#3d7bff",bot1:"#ff6b4a",bot2:"#b05cff",bot3:"#f5c400"};
const hop=(from,to,msg,onArrive,retry=0)=>{const lat=S.latency/2*(0.9+Math.random()*.2)/1000;const lost=Math.random()*100<S.loss;packets.push({from,to,t0:t,t1:t+lat,lost,msg,onArrive,retry});stats.sent++};
const sendFromBot=(bot,msg)=>hop(bot.id,"server",msg,()=>hop("server","you",msg,()=>deliver(msg)));
const deliver=msg=>{const before=bw.map.size;const shownBefore=stats.shown;try{handler(msg,worldApi)}catch(e){handler=DEFAULT_HANDLER;const fm=ctx.$("fnmsg");fm.textContent="onMessage crashed with a real message, so the game uses the old one again: "+BC.niceError(e);fm.className="msg bad"}if(msg.type==="place"&&stats.shown===shownBefore&&bw.map.size===before)stats.ignored++};
let sock=null,myId=null;
w.tap=e=>{const p=bw.pick(e);if(!p)return;const a=p.adj;if(bw.map.has(`${a.x},${a.y},${a.z}`))return;if(!bw.set(a.x,a.y,a.z,S.type))return;const msg={type:"place",player:"you",x:a.x,y:a.y,z:a.z,block:S.type};if(sock&&sock.readyState===1)sock.send(JSON.stringify(msg));hop("you","server",msg,()=>{bots.slice(0,S.bots).forEach(b=>hop("server",b.id,msg,()=>{}))});ctx.flag("sent")};
w.long=e=>{const p=bw.pick(e);if(!p||p.block.y===0)return;bw.del(p.block.x,p.block.y,p.block.z);if(sock&&sock.readyState===1)sock.send(JSON.stringify({type:"remove",x:p.block.x,y:p.block.y,z:p.block.z}))};
const svg=ctx.$("netsvg");
const drawNet=()=>{const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const act=["server","you",...bots.slice(0,S.bots).map(b=>b.id)];const P=k=>[NODES[k].x*W,NODES[k].y*H];let h="";act.filter(k=>k!=="server").forEach(k=>{const[a,b]=P(k),[c,d]=P("server");h+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/>`});
packets.forEach(p=>{if(!act.includes(p.from)||!act.includes(p.to))return;const k=Math.min(1,(t-p.t0)/Math.max(.001,p.t1-p.t0));if(p.lost&&k>.5)return;const[a,b]=P(p.from),[c,d]=P(p.to);const x=a+(c-a)*k,y=b+(d-b)*k;const src=p.from==="server"?p.msg.player:p.from;h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.msg.type==="place"?7:4}" fill="${p.lost?"#ff9f43":COL[src]||"#888"}"${p.lost?' stroke="#c25e00" stroke-width="2"':""}/>`});
act.forEach(k=>{const[a,b]=P(k);const box=k==="server";h+=`<rect x="${a-(box?44:30)}" y="${b-16}" width="${box?88:60}" height="32" rx="8" fill="${box?"#1d2618":COL[k]}"/><text x="${a}" y="${b+5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="600" font-family="Inter,sans-serif">${NODES[k].label}</text>`});svg.innerHTML=h};
const kv=ctx.$("stats");let netT=0;
w.always=true;
w.onTick(dt=>{if(!S)return;t+=dt;
bots.forEach((b,i)=>{const av=avatars[b.id];av.g.visible=i<S.bots;if(i>=S.bots)return;const dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);if(d<.2){b.tx=Math.round(Math.random()*12-6);b.tz=Math.round(Math.random()*12-6)}else{b.x+=dx/d*b.speed*dt;b.z+=dz/d*b.speed*dt}
b.nextMove-=dt;if(b.nextMove<=0){b.nextMove=.2;const gx=Math.round(b.x),gz=Math.round(b.z);sendFromBot(b,{type:"move",player:b.id,x:+b.x.toFixed(2),y:topY(gx,gz)+.5,z:+b.z.toFixed(2)})}
b.nextPlace-=dt;if(b.nextPlace<=0){b.nextPlace=3+Math.random()*2;const gx=Math.max(-8,Math.min(7,Math.round(b.x+1))),gz=Math.max(-8,Math.min(7,Math.round(b.z)));const y=Math.min(8,topY(gx,gz)+1);sendFromBot(b,{type:"place",player:b.id,x:gx,y,z:gz,block:b.block})}});
for(let i=packets.length-1;i>=0;i--){const p=packets[i];if(t>=p.t1){packets.splice(i,1);if(p.lost){stats.lost++;if(S.resend)hop(p.from,p.to,p.msg,p.onArrive,p.retry+1);else if(p.msg.type==="place")ctx.flag("lostplace")}else p.onArrive()}}
Object.values(avatars).forEach(a=>{if(S.smooth)a.pos.lerp(a.target,Math.min(1,dt*8));a.g.position.copy(a.pos)});
netT-=dt;if(netT<=0){netT=1/30;drawNet();kv.innerHTML=`<span>Latency</span><b>${S.latency} ms</b><span>Messages sent</span><b>${stats.sent}</b><span>Lost on the way</span><b>${stats.lost}</b><span>Bot blocks in your world</span><b>${stats.shown}</b><span>Bot blocks ignored</span><b>${stats.ignored}</b>${sock?`<span>Real server</span><b>${sock.readyState===1?"connected":"not connected"}</b>`:""}`}
ctx.hud.textContent=`latency ${S.latency} ms · lost ${stats.lost} · ignored blocks ${stats.ignored}`});
const rc=ctx.$("realcard");
if(!real){rc.innerHTML=`<p style="margin:0">On this website the Connect button is off, because the real server runs on your own computer. Follow the steps below, then open lesson 7 from the address your server shows.</p>`}else{
rc.innerHTML=`<div class="row" style="grid-template-columns:auto minmax(0,1fr)"><label for="pname">your name</label><input id="pname" maxlength="16" autocomplete="off" style="min-height:44px;font:16px Inter,sans-serif;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"></div><div class="btns"><button class="btn primary" id="conn" type="button">Connect</button></div><div class="msg" id="cmsg" aria-live="polite"></div><div class="kv" id="plist" style="margin-top:8px"></div>`;
const pn=ctx.$("pname");pn.value=BC.store.get("bc-name","");pn.addEventListener("input",()=>BC.store.set("bc-name",pn.value));
const cm=(t,c)=>{ctx.$("cmsg").textContent=t;ctx.$("cmsg").className="msg"+(c?" "+c:"")};
ctx.$("conn").addEventListener("click",()=>{if(sock&&sock.readyState<2){sock.close();return}try{sock=new WebSocket(`ws://${location.host}/ws`)}catch(e){cm("Could not connect: "+e.message,"bad");return}cm("Connecting…");
sock.onopen=()=>{ctx.$("conn").textContent="Disconnect";sock.send(JSON.stringify({type:"hello",name:pn.value||""}))};
sock.onclose=()=>{ctx.$("conn").textContent="Connect";cm("Not connected. Is node server.js still running?","bad")};
sock.onerror=()=>cm("Could not reach the server. Check that node server.js is running on the computer.","bad");
sock.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}if(m.type==="welcome"){myId=m.id;bw.load((m.blocks||[]).filter(b=>Number.isInteger(b.x)&&Number.isInteger(b.y)&&Number.isInteger(b.z)&&typeof b.type==="string").map(b=>({...b,type:BC.TYPES[b.type]&&!BC.TYPES[b.type].water?b.type:"stone"})));cm("Connected. Build together!","good");ctx.flag("real");return}
if(m.type==="players"){ctx.$("plist").innerHTML=(m.players||[]).map(p=>`<span><i class="sw" style="display:inline-block;background:${/^#[0-9a-f]{6}$/i.test(p.color)?p.color:"#888"}"></i></span><b>${BC.esc(p.name)}${p.id===myId?" (you)":""}</b>`).join("");(m.players||[]).forEach(p=>{if(p.id!==myId)avatar("p"+p.id,/^#[0-9a-f]{6}$/i.test(p.color)?p.color:"#888888")});return}
if(m.type==="leave"){const a=avatars["p"+m.player];if(a){w.scene.remove(a.g);delete avatars["p"+m.player]}return}
if(m.type==="remove"){worldApi.removeBlock(m.x,m.y,m.z);return}
if(m.type==="move"||m.type==="place"){const msg={...m,player:"p"+m.player};deliver(msg)}}});
setInterval(()=>{if(sock&&sock.readyState===1){const c=w.orbit.target;sock.send(JSON.stringify({type:"move",x:+(c.x+Math.sin(w.orbit.yaw)*3).toFixed(2),y:1,z:+(c.z+Math.cos(w.orbit.yaw)*3).toFixed(2)}))}},250)}
const idea=ctx.$("idea");idea.value=BC.store.get("bc-idea","");idea.addEventListener("input",()=>{BC.store.set("bc-idea",idea.value);ctx.$("ideamsg").textContent=idea.value.trim().length>20?"Saved in this browser. Show it to your teacher.":""});
return s=>{S=s}}
});
}
