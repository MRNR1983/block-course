{
BC.loadCustom();
const WKEY="bc-world";
const fromStore=()=>{const a=BC.store.get(WKEY,null);if(!Array.isArray(a)||!a.length)return null;const m=new Map();a.forEach(b=>{if(b&&Number.isInteger(b.x)&&Number.isInteger(b.y)&&Number.isInteger(b.z)&&typeof b.type==="string"&&BC.TYPES[b.type])m.set(`${b.x},${b.y},${b.z}`,b.type)});return m.size?m:null};
const DEFAULT_CHOOSE=(x,y,z,selected)=>selected;
BC.lesson({
n:5,title:"Build",
intro:"Now the world is yours. You place and remove blocks by pointing at them. The computer finds the block you point at with a ray: an invisible straight line from your eye into the world.",
controlsHint:"Pick a block. Tap a block in the picture to put a new one on that side. Long press, or switch to Remove, to take one away.",
params:[
{key:"type",code:"build.type",kind:"choice",options:()=>BC.blockTypes(),def:"wood",label:"block"},
{key:"ray",code:"showRay",kind:"bool",def:true,label:"show the ray",gap:true}
],
figExtra:`<div class="tool" role="group" aria-label="Tool"><button type="button" id="tPlace" aria-pressed="true">Place</button><button type="button" id="tRemove" aria-pressed="false">Remove</button><button type="button" id="tUndo">Undo</button></div>`,
fn:{title:"Your code: choose the block",name:"chooseBlock",intro:"Every time you place a block, the game asks this function which block to use. It gets the position (<code>x</code>, <code>y</code>, <code>z</code>) and the block you picked (<code>selected</code>). It must return the name of a block, in quotes. Change it, press Run, then build.",template:`function chooseBlock(x, y, z, selected) {
  return selected;
}`,hints:["Height rule: high blocks become stone. Add <code>if (y > 3) { return \"stone\"; }</code> before the return line.","Stripes: <code>if (y % 2 === 0) { return \"brick\"; }</code> makes every second layer brick.","Use your own block from the designer below: return its name, for example <code>return \"lava\";</code>"],
run(fn,ctx){const r=fn(0,2,0,"wood");if(typeof r!=="string")return{ok:false,msg:"chooseBlock must return a block name in quotes, like \"stone\"."};if(!BC.TYPES[r]||BC.TYPES[r].water)return{ok:false,msg:`"${r}" is not a block. Blocks: ${BC.blockTypes().join(", ")}.`};ctx.setChoose(fn);return{ok:true,msg:`Your function is running. For x 0, y 2, z 0 it chooses "${r}". Now build.`}}},
afterFn:`<section id="design" class="sec"><h2>Block designer</h2><p class="lead">Invent your own block. Give it a name, two colors and a pattern. The page paints a 16 × 16 texture for it, pixel by pixel, like the blocks in lesson 1.</p><div class="card"><div class="grid" style="margin-top:0;align-items:center"><div><div class="row"><label for="dName">name</label><input id="dName" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" style="grid-column:span 2;min-height:44px;font:16px 'JetBrains Mono',monospace;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink)" value="lava"></div><div class="row"><label for="dC1">color 1</label><input type="color" id="dC1" value="#ff5a1f" style="width:64px;height:44px;border:0;background:none"></div><div class="row"><label for="dC2">color 2</label><input type="color" id="dC2" value="#ffd23f" style="width:64px;height:44px;border:0;background:none"></div><div class="choice"><span>pattern</span><div class="chips" id="dPat"></div></div><div class="btns"><button class="btn primary" id="dMake" type="button">Create block</button></div><div class="msg" id="dMsg" aria-live="polite"></div></div><div style="display:grid;place-items:center"><canvas id="dPrev" width="16" height="16" style="width:160px;height:160px;image-rendering:pixelated;border-radius:8px;box-shadow:0 6px 0 var(--dirt)"></canvas></div></div></div></section>`,
extraNav:["design","Block designer"],
how:{lead:"Your screen is flat, but the world is 3D. When you tap the screen, how does the game know which block you mean?",items:[
["Ray","The game shoots an invisible straight line from the camera, through the point you tapped, into the world. Turn on show the ray to see it."],
["First hit","The ray goes forward until it touches a block. The first block it touches is the one you point at. Blocks behind it do not count."],
["Face","The ray also knows which side of the block it hit: top, bottom or one of the four sides. That side is called the face."],
["New block","The new block goes next to that face: one step out from it. That is why you can build up, down or sideways."],
["Remove","To remove, the game takes the block the ray hit and deletes it from the world."]],
note:"This trick is called raycasting. Shooting games use it for every shot, and your phone uses something like it to know which button you touched."},
code:{lead:"This is what happens when you tap, made simpler.",src:`function onTap(screenX, screenY) {
  let ray = cameraRay(screenX, screenY);
  let hit = firstBlockOnRay(ray);
  if (hit === null) return;
  if (tool === "place") {
    let x = hit.x + hit.face.x;
    let y = hit.y + hit.face.y;
    let z = hit.z + hit.face.z;
    let type = chooseBlock(x, y, z, build.type);
    world.set(x, y, z, type);
  } else {
    world.remove(hit.x, hit.y, hit.z);
  }
}`,notes:["<code>null</code> means nothing: the ray did not hit any block.","<code>hit.face.y</code> is 1 for the top face, so the new block goes one step up.","Your <code>chooseBlock</code> function is called here, every time."]},
challenges:[
{id:"place",t:"Place 10 blocks.",ok:(s,src,f)=>f.has("place10")},
{id:"remove",t:"Remove 5 blocks.",ok:(s,src,f)=>f.has("remove5")},
{id:"tower",t:"Build a tower 8 blocks high.",ok:(s,src,f)=>f.has("tower")},
{id:"ray",t:"Turn on show the ray and look at where it hits.",ok:(s,src,f)=>f.has("sawray")},
{id:"design",t:"Invent your own block in the Block designer and build with it.",ok:(s,src,f)=>f.has("custombuild")},
{id:"fn",t:"Change chooseBlock, run it, and place a block with it.",ok:(s,src,f)=>f.has("fnbuild")}],
quiz:[
{q:"What is a ray?",o:["A straight line from the camera into the world","A kind of block","A sound effect"],a:"A straight line from the camera into the world",w:"The ray starts at the camera and goes through the point you tapped."},
{q:"Two blocks are in a line. Which one does the ray pick?",o:["The far one","The first one it touches","Both"],a:"The first one it touches",w:"The ray stops at the first block, like light."},
{q:"You tap the top face of a block at y = 3. Where does the new block go?",o:["y = 2","y = 3","y = 4"],a:"y = 4",w:"The top face points up, so the new block goes one step up: 3 + 1 = 4."},
{q:"What does null mean?",o:["Zero","Nothing","Error"],a:"Nothing",w:"null means there is no value, like when the ray hits no block."},
{q:"Your texture is 16 × 16. How many pixels did the designer paint?",o:["32","256","1,600"],a:"256",w:"16 × 16 = 256 pixels."}],
history:[
["1968","Arthur Appel describes ray casting to draw solid 3D shapes with a computer."],
["1980","Turner Whitted shows ray tracing with reflections and shadows. It is still the base of realistic graphics."],
["1992","Wolfenstein 3D uses raycasting to draw its walls fast enough for home computers."],
["2018","Graphics cards with hardware ray tracing arrive for home gamers. Light in games becomes much more real."]],
links:[
["three.js: Raycaster","https://threejs.org/docs/#api/en/core/Raycaster","The official page of the tool this lesson uses to find the block you tap."],
["Lode's Computer Graphics Tutorial: Raycasting","https://lodev.org/cgtutor/raycasting.html","A famous tutorial that builds a raycasting game step by step. For later, when you want a bigger challenge."]],
words:[["ray","a straight line that starts at one point and goes forward"],["raycasting","shooting a ray to find what it hits"],["face","one flat side of a block"],["place","to put something somewhere"],["remove","to take something away"],["null","nothing; no value"],["tool","what you use to do a job; here Place or Remove"],["undo","to go back one step"],["design","to plan how something looks"],["tower","a tall, thin building"]],
guide:[
["10 min · Build freely","The student builds anything for 10 minutes. Ask what they are building, in English."],
["10 min · The ray","Turn on the ray. Tap blocks from different angles and talk about first hit and face."],
["15 min · Block designer","The student invents one or two blocks with a name and colors. Ask why the pattern repeats every few pixels."],
["15 min · Your code","The student edits chooseBlock with the hints and builds a striped tower."],
["10 min · Quiz and save","Quiz and words. The world is kept in this browser and opens again in lesson 6."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:20,pitch:.6,yaw:.7,target:[0,2,0],max:60});
let placed=0,removed=0,tool="place";const undo=[];
const persist=()=>BC.store.set(WKEY,bw.toList());
const bw=BC.blockWorld(w,{map:fromStore()||undefined});
const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffe14d}));line.visible=false;w.scene.add(line);
const dot=new THREE.Mesh(new THREE.SphereGeometry(.12,10,10),new THREE.MeshBasicMaterial({color:0xffe14d}));dot.visible=false;w.scene.add(dot);
let chooseFn=DEFAULT_CHOOSE,fnUsed=false;ctx.setChoose=f=>{chooseFn=f;fnUsed=true};
let S=null,lineT=0;
const showRay=p=>{if(!S.ray)return;const from=p.origin.clone().add(new THREE.Vector3(0,-.6,0));line.geometry.setFromPoints([from,p.point]);line.visible=true;dot.position.copy(p.point);dot.visible=true;lineT=1.6;ctx.flag("sawray")};
const tower=()=>{const cols={};bw.map.forEach((t,k)=>{const[x,y,z]=k.split(",");const c=x+","+z;(cols[c]=cols[c]||[]).push(+y)});return Object.values(cols).some(ys=>{ys.sort((a,b)=>a-b);let run=1;for(let i=1;i<ys.length;i++){run=ys[i]===ys[i-1]+1?run+1:1;if(run>=8&&ys[i]>=7)return true}return false})};
const act=(e,forceRemove)=>{const p=bw.pick(e);if(!p)return;showRay(p);if(tool==="remove"||forceRemove){const b=p.block;const t=bw.map.get(`${b.x},${b.y},${b.z}`);if(bw.del(b.x,b.y,b.z)){undo.push({op:"del",x:b.x,y:b.y,z:b.z,t});removed++;if(removed>=5)ctx.flag("remove5")}}else{const a=p.adj;if(bw.map.has(`${a.x},${a.y},${a.z}`))return;let t=S.type;try{const r=chooseFn(a.x,a.y,a.z,S.type);if(typeof r==="string"&&BC.TYPES[r]&&!BC.TYPES[r].water)t=r;else throw new Error("bad")}catch(err){chooseFn=DEFAULT_CHOOSE;const fm=ctx.$("fnmsg");fm.textContent="chooseBlock did not return a block name, so the game uses your selected block again. Check it and run it again.";fm.className="msg bad"}if(bw.set(a.x,a.y,a.z,t)){undo.push({op:"set",x:a.x,y:a.y,z:a.z});placed++;if(placed>=10)ctx.flag("place10");if(fnUsed&&chooseFn!==DEFAULT_CHOOSE)ctx.flag("fnbuild");if(BC.TYPES[t].custom)ctx.flag("custombuild");if(tower())ctx.flag("tower")}}persist();hud()};
const hud=()=>{ctx.hud.textContent=`placed ${placed} · removed ${removed} · blocks ${bw.map.size}`};
const tapHandler=e=>act(e,e.button===2||e.shiftKey);
const longHandler=e=>act(e,true);
w.canvas.addEventListener("pointermove",e=>{if(BC.coarse||e.buttons)return;const p=bw.pick(e);if(!p){bw.ghost.visible=false;return}const c=tool==="place"?p.adj:p.block;bw.ghost.position.set(c.x,c.y,c.z);bw.ghost.material.color.set(tool==="place"?0xffffff:0xff9f43);bw.ghost.visible=true});
w.canvas.addEventListener("pointerleave",()=>{bw.ghost.visible=false});
const setTool=t=>{tool=t;ctx.$("tPlace").setAttribute("aria-pressed",String(t==="place"));ctx.$("tRemove").setAttribute("aria-pressed",String(t==="remove"))};
ctx.$("tPlace").addEventListener("click",()=>setTool("place"));
ctx.$("tRemove").addEventListener("click",()=>setTool("remove"));
ctx.$("tUndo").addEventListener("click",()=>{const u=undo.pop();if(!u)return;if(u.op==="set")bw.del(u.x,u.y,u.z);else bw.set(u.x,u.y,u.z,u.t);persist();hud()});
w.onTick(dt=>{if(lineT>0){lineT-=dt;if(lineT<=0){line.visible=false;dot.visible=false}}});
w.tap=tapHandler;w.long=longHandler;
const pat=ctx.$("dPat");let dp=BC.store.get("bc-dpat","noise");
const drawPat=()=>{pat.innerHTML=BC.PATTERNS.map(p=>`<button type="button" data-p="${p}" aria-pressed="${p===dp}">${p}</button>`).join("")};
const preview=()=>{const tmp="__preview";BC.addType(tmp,ctx.$("dC1").value,ctx.$("dC2").value,dp);const g=ctx.$("dPrev").getContext("2d");const d=BC.TYPES[tmp].all;const r=BC.rng(5);for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=d(x,y,r());g.fillRect(x,y,1,1)}delete BC.TYPES[tmp]};
drawPat();preview();
pat.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;dp=b.dataset.p;BC.store.set("bc-dpat",dp);drawPat();preview()});
["dC1","dC2"].forEach(id=>ctx.$(id).addEventListener("input",preview));
ctx.$("dMake").addEventListener("click",()=>{const name=ctx.$("dName").value.trim().toLowerCase();const m=ctx.$("dMsg");if(!/^[a-z][a-z0-9]{1,11}$/.test(name)){m.textContent="Use 2 to 12 letters or numbers, starting with a letter. No spaces.";m.className="msg bad";return}if(BC.TYPES[name]&&!BC.TYPES[name].custom){m.textContent=`"${name}" already exists. Choose another name.`;m.className="msg bad";return}const c={name,c1:ctx.$("dC1").value,c2:ctx.$("dC2").value,p:dp};BC.addType(name,c.c1,c.c2,c.p);BC.saveCustom(c);bw.render();m.textContent=`"${name}" is ready. It is selected. Build with it.`;m.className="msg good";ctx.state.type=name;ctx.refresh()});
hud();
return s=>{S=s;if(!s.ray){line.visible=false;dot.visible=false}}}
});
}
