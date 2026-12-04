{
BC.loadCustom();
const WKEY="bc-world";
const bytes=s=>new TextEncoder().encode(s).length;
const validBlock=b=>b&&Number.isInteger(b.x)&&Number.isInteger(b.y)&&Number.isInteger(b.z)&&typeof b.type==="string"&&Math.abs(b.x)<=64&&b.y>=0&&b.y<64&&Math.abs(b.z)<=64;
const encode=list=>{const types=[...new Set(list.map(b=>b.type))];const s=[...list].sort((a,b)=>a.y-b.y||a.z-b.z||a.x-b.x);const runs=[];for(const b of s){const r=runs[runs.length-1];if(r&&r.y===b.y&&r.z===b.z&&r.t===b.type&&r.x+r.n===b.x)r.n++;else runs.push({x:b.x,y:b.y,z:b.z,t:b.type,n:1})}const custom=types.filter(t=>BC.TYPES[t]&&BC.TYPES[t].custom).map(t=>{const c=(BC.store.get("bc-custom",[])||[]).find(x=>x.name===t);return c?`${c.name}:${c.c1.slice(1)}:${c.c2.slice(1)}:${c.p}`:""}).filter(Boolean);return`BC1;${types.join(",")};${custom.join(",")};`+runs.map(r=>`${types.indexOf(r.t).toString(36)}.${r.y.toString(36)}.${r.z.toString(36)}.${r.x.toString(36)}.${r.n.toString(36)}`).join(";")};
const decode=code=>{const parts=String(code).trim().split(";");if(parts[0]!=="BC1"||parts.length<3)throw new Error("This is not a world code. It must start with BC1;");const types=parts[1].split(",");(parts[2]?parts[2].split(","):[]).forEach(c=>{const[name,c1,c2,p]=c.split(":");if(/^[a-z][a-z0-9]{1,11}$/.test(name)&&/^[0-9a-f]{6}$/i.test(c1)&&/^[0-9a-f]{6}$/i.test(c2)&&!(BC.TYPES[name]&&!BC.TYPES[name].custom)){const cc={name,c1:"#"+c1,c2:"#"+c2,p:BC.PATTERNS.includes(p)?p:"noise"};BC.addType(cc.name,cc.c1,cc.c2,cc.p);BC.saveCustom(cc)}});const out=[];parts.slice(3).forEach(r=>{if(!r)return;const[t,y,z,x,n]=r.split(".").map(v=>parseInt(v,36));if([t,y,z,x,n].some(v=>!Number.isFinite(v))||n<1||n>64)throw new Error("Part of the code is broken. Copy it again.");const type=types[t];if(!BC.TYPES[type]||BC.TYPES[type].water)throw new Error(`Unknown block "${type}".`);for(let i=0;i<n;i++){const b={x:x+i,y,z,type};if(!validBlock(b))throw new Error("A block is outside the world.");out.push(b)}});if(!out.length)throw new Error("This world is empty.");if(out.length>20000)throw new Error("This world is too big for this page.");return out};
const sample=()=>{const l=[];for(let x=-8;x<8;x++)for(let z=-8;z<8;z++)l.push({x,y:0,z,type:"grass"});for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)for(let y=1;y<=4;y++){const wall=Math.abs(x)===3||Math.abs(z)===3;if(!wall)continue;if(z===3&&x===0&&y<=2)continue;if((Math.abs(x)===3&&z===0||Math.abs(z)===3&&x===2)&&y===2)continue;l.push({x,y,z,type:Math.abs(x)===3&&Math.abs(z)===3?"wood":"brick"})}for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)l.push({x,y:5,z,type:"stone"});l.push({x:0,y:6,z:0,type:"diamond"});return encode(l)};
BC.lesson({
n:6,title:"Save",
intro:"Your world lives in the computer's memory. Close the page and it could be gone. Today you turn the world into text: text can be saved, copied, sent to a friend and loaded again.",
controlsHint:"Choose how the world is written as text. Tap the picture to add blocks and watch the size change.",
params:[
{key:"format",code:"save.format",kind:"choice",options:["json","compact"],def:"json",label:"format"},
{key:"data",code:"showData",kind:"bool",def:true,label:"show the data"},
{key:"type",code:"build.type",kind:"choice",options:()=>BC.blockTypes(),def:"wood",label:"block",gap:true}
],
playExtra:`<div class="card" id="databox" style="margin-top:20px"><div class="codehead"><h3>Your world as text</h3><span class="hint" id="dsize" style="margin:0"></span></div><div class="out" id="dout"></div></div>`,
fn:{title:"Your code: turn the world into text",name:"worldToText",intro:"<code>blocks</code> is a list of all the blocks in your world. Each block looks like <code>{ x: 0, y: 1, z: 0, type: \"grass\" }</code>. Write the function that turns the whole list into one text. This time the function is almost empty: you write it.",template:`function worldToText(blocks) {
  let text = "";

  return text;
}`,hints:["There is a ready-made tool for this: <code>JSON.stringify(something)</code> turns any data into text.","Put it in the middle line: <code>text = JSON.stringify(blocks);</code>","Extra: <code>JSON.stringify(blocks, null, 2)</code> makes the text easier to read. Is it bigger or smaller?"],
run(fn,ctx){const list=ctx.blocks();const t=fn(list.map(b=>({...b})));if(typeof t!=="string")return{ok:false,msg:"worldToText must return text. Check the return line."};if(!t.length)return{ok:false,msg:"Your text is empty. The world is not saved yet. Look at the hints."};let back;try{back=JSON.parse(t)}catch(e){return{ok:false,msg:"The game can't read your text back. Use JSON.stringify so the game can load it again."}}if(!Array.isArray(back)||back.length!==list.length||!back.every(validBlock))return{ok:false,msg:`The game read your text, but found ${Array.isArray(back)?back.length:0} blocks instead of ${list.length}.`};ctx.mySize(bytes(t));return{ok:true,msg:`Saved. Your text has ${list.length} blocks in ${bytes(t).toLocaleString("en-US")} bytes, and the game can load it back.`}}},
afterFn:`<section id="share" class="sec"><h2>Share a world</h2><p class="lead">The world code is a short, compact version of your world. Copy it and send it to a friend in any chat. Your friend pastes it here and gets the same world.</p><div class="grid" style="margin-top:0"><div class="card"><h3>Your world code</h3><textarea id="wcode" readonly aria-label="Your world code" style="min-height:120px;font-size:13px"></textarea><div class="btns"><button class="btn primary" id="wcopy" type="button">${BC.icon.copy} Copy</button><button class="btn" id="wshare" type="button" hidden>${BC.icon.share} Share</button><button class="btn" id="wdown" type="button">${BC.icon.down} Download</button></div><div class="msg" id="wmsg" aria-live="polite"></div></div><div class="card"><h3>Load a friend's world</h3><textarea id="wload" aria-label="Paste a world code" placeholder="Paste a world code that starts with BC1;" style="min-height:120px;font-size:13px"></textarea><div class="btns"><button class="btn primary" id="wgo" type="button">Load world</button><button class="btn" id="wsample" type="button">Example world</button><button class="btn" id="wmine" type="button">Back to my world</button></div><div class="msg" id="lmsg" aria-live="polite"></div></div></div></section>`,
extraNav:["share","Share"],
how:{lead:"Saving means turning things in memory into a list of characters, and loading means turning the characters back into things.",items:[
["Data","Your world is a list of blocks. Each block is four facts: x, y, z and type. That is data."],
["JSON","JSON is a way to write data as text that every programming language can read. Turn on show the data and look: you can read it."],
["Bytes","Every letter, number or comma is about 1 byte. The size in the corner tells you how much space your world needs."],
["Compact","JSON repeats words like x, y, z and type thousands of times. The compact format writes them once and joins blocks in a row together. The same world, much smaller."],
["Load","Loading reads the text and builds every block again. If one character is broken, the game can't understand it. That is why the game checks the code first."]],
note:"Real games do the same. A save file, a photo, a song and this page are all just bytes. The trick of writing repeated things once is called compression, and it is how ZIP files and videos work."},
code:{lead:"This is how the compact format joins blocks in a row, made simpler.",src:`let runs = [];
for (let block of blocks) {
  let last = runs[runs.length - 1];
  if (last && last.type === block.type && last.x + last.count === block.x) {
    last.count++;
  } else {
    runs.push({ x: block.x, y: block.y, z: block.z, type: block.type, count: 1 });
  }
}`,notes:["<code>for (let block of blocks)</code> visits every block in the list, one by one.","If the block is the same type and right next to the last one, we just count it: <code>count++</code>.","Ten grass blocks in a row become one short note: start here, grass, 10. This is called run-length encoding."]},
challenges:[
{id:"fn",t:"Write worldToText so the game can save and load your world.",ok:(s,src,f)=>f.has("fn")},
{id:"compact",t:"Switch to the compact format and compare the size with JSON.",ok:s=>s.format==="compact"},
{id:"copy",t:"Copy your world code.",ok:(s,src,f)=>f.has("copied")},
{id:"sample",t:"Load the example world.",ok:(s,src,f)=>f.has("sample")},
{id:"friend",t:"Load a world code from a friend, or from another device.",ok:(s,src,f)=>f.has("friend")}],
quiz:[
{q:"What does JSON.stringify do?",o:["Turns data into text","Deletes data","Draws blocks"],a:"Turns data into text",w:"stringify means: make it a string, which is text."},
{q:"About how many bytes is the word grass?",o:["1","5","500"],a:"5",w:"5 letters, about 1 byte each."},
{q:"Why is the compact format smaller?",o:["It removes blocks","It writes repeated things once","It uses a smaller font"],a:"It writes repeated things once",w:"Same world, fewer characters. That is compression."},
{q:"You change one character in a world code. What can happen?",o:["Nothing, ever","The game may not be able to load it","The world gets bigger"],a:"The game may not be able to load it",w:"Computers need exact text. That is why the game checks the code before loading."},
{q:"What is a run in run-length encoding?",o:["Blocks of the same type in a row","A fast player","A loop that never stops"],a:"Blocks of the same type in a row",w:"A run is many same things next to each other, saved as one note."}],
history:[
["1948","Claude Shannon publishes the mathematics of information. It explains how much space a message really needs."],
["1952","David Huffman invents Huffman coding as a student. It is still inside ZIP files and pictures today."],
["2001","Douglas Crockford describes JSON. It becomes the most common way to send data between web pages and servers."],
["Today","Save files, photos, music and web pages are all bytes. Compression makes them small enough to send."]],
links:[
["MDN: Working with JSON","https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON","How JSON looks, how to read it and how to write it in JavaScript."],
["json.org","https://www.json.org/json-en.html","The official page of JSON, with pictures of how every part is written."]],
words:[["save","to keep data so it is not lost"],["load","to read saved data back"],["data","facts stored by a computer"],["JSON","a way to write data as text"],["string","text in a program"],["byte","a small unit of computer memory, about one letter"],["compress","to make data smaller without losing it"],["format","the way data is written"],["share","to give something to other people"],["paste","to put copied text somewhere"]],
guide:[
["10 min · Look at the data","Turn on show the data, add blocks and watch the text grow. Find one block in the text and read x, y, z, type out loud."],
["15 min · Your code","The student writes worldToText with the hints. This is the first function they write on their own, so let them try before they open the hints."],
["10 min · Compression","Compare JSON and compact sizes. Ask: why are they different?"],
["15 min · Share","The student copies their world code and sends it to you or a friend in a chat. Load it on another phone or computer."],
["10 min · Quiz and words","Quiz and words. Next lesson is multiplayer: ask the student who they want to play with."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:20,pitch:.6,yaw:.7,target:[0,2,0],max:60});
const stored=BC.store.get(WKEY,null);
let mine=Array.isArray(stored)?stored.filter(b=>validBlock(b)&&BC.TYPES[b.type]):null;
const bw=BC.blockWorld(w,mine&&mine.length?{map:new Map(mine.map(b=>[`${b.x},${b.y},${b.z}`,b.type]))}:{});
if(!mine||!mine.length)mine=bw.toList();
let S=null,my=0,viewingMine=true;
ctx.blocks=()=>bw.toList();ctx.mySize=n=>{my=n;refresh()};
const refresh=()=>{const list=bw.toList();const js=JSON.stringify(list),cp=encode(list);ctx.hud.textContent=`blocks ${list.length} · JSON ${bytes(js).toLocaleString("en-US")} B · compact ${bytes(cp).toLocaleString("en-US")} B${my?` · yours ${my.toLocaleString("en-US")} B`:""}`;ctx.$("wcode").value=cp;if(S){ctx.$("databox").hidden=!S.data;const t=S.format==="json"?js:cp;ctx.$("dout").textContent=t.length>4000?t.slice(0,4000)+" …":t;ctx.$("dsize").textContent=`${bytes(t).toLocaleString("en-US")} bytes`}};
const persist=()=>{if(viewingMine){mine=bw.toList();BC.store.set(WKEY,mine)}};
w.tap=e=>{const p=bw.pick(e);if(!p)return;if(e.button===2||e.shiftKey){bw.del(p.block.x,p.block.y,p.block.z)}else{const a=p.adj;if(bw.map.has(`${a.x},${a.y},${a.z}`))return;bw.set(a.x,a.y,a.z,S.type)}persist();refresh()};
w.long=e=>{const p=bw.pick(e);if(!p)return;bw.del(p.block.x,p.block.y,p.block.z);persist();refresh()};
const wm=(id,t,c)=>{ctx.$(id).textContent=t;ctx.$(id).className="msg"+(c?" "+c:"")};
ctx.$("wcopy").addEventListener("click",async e=>{const ok=await BC.copy(ctx.$("wcode").value,e.currentTarget);if(ok)ctx.flag("copied");wm("wmsg",ok?"Copied. Paste it in a chat to send it.":"Copy did not work here. Select the code and copy it by hand.",ok?"good":"bad")});
if(navigator.share){ctx.$("wshare").hidden=false;ctx.$("wshare").addEventListener("click",async()=>{try{await navigator.share({title:"My block world",text:ctx.$("wcode").value});ctx.flag("copied")}catch(e){}})}
ctx.$("wdown").addEventListener("click",()=>{try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ctx.$("wcode").value],{type:"text/plain"}));a.download="my-world.txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);wm("wmsg","Downloaded my-world.txt.","good")}catch(e){wm("wmsg","Download does not work here. Use Copy.","bad")}});
const load=(code,flag)=>{try{const list=decode(code);bw.load(list);viewingMine=false;ctx.refresh();refresh();ctx.flag(flag);wm("lmsg",`Loaded ${list.length} blocks. Tap Back to my world to return.`,"good")}catch(e){wm("lmsg",e.message,"bad")}};
ctx.$("wgo").addEventListener("click",()=>{const c=ctx.$("wload").value;if(!c.trim()){wm("lmsg","Paste a world code first.","bad");return}load(c,c.trim()===sample()?"sample":"friend")});
ctx.$("wsample").addEventListener("click",()=>{ctx.$("wload").value=sample();load(sample(),"sample")});
ctx.$("wmine").addEventListener("click",()=>{bw.load(mine);viewingMine=true;refresh();wm("lmsg","This is your world again.","good")});
return s=>{S=s;refresh()}}
});
}
