(()=>{
const BC=window.BC={};
BC.LESSONS=window.BC_LESSONS;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
BC.esc=esc;
BC.store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
BC.coarse=matchMedia("(pointer: coarse)").matches;
BC.reduce=matchMedia("(prefers-reduced-motion: reduce)");
BC.progress=()=>BC.store.get("bc-progress",{});
BC.icon={
check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
back:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
next:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16l13-8z"/></svg>',
reset:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v6h6"/><path d="M20 12a8 8 0 1 0-2.3 5.7"/><path d="M4 10a8 8 0 0 1 14-3"/></svg>',
bulb:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg>',
copy:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
share:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/></svg>',
down:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
full:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
};

BC.rng=seed=>{let a=seed|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
BC.hash=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
BC.noise=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=BC.hash(xi,yi,s),b=BC.hash(xi+1,yi,s),c=BC.hash(xi,yi+1,s),d=BC.hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
BC.fbm=(x,y,s,oct=3)=>{let t=0,amp=1,f=1,n=0;for(let i=0;i<oct;i++){t+=BC.noise(x*f,y*f,s+i*101)*amp;n+=amp;amp*=.5;f*=2}return t/n};

const shade=(h,s,l,n,k)=>`hsl(${h},${s}%,${Math.max(0,Math.min(100,l+(n-.5)*k))}%)`;
const dirt=(x,y,n)=>shade(28,42,32,n,14);
const TYPES={
grass:{label:"grass",color:"#4f9a2f",top:(x,y,n)=>shade(100,52,40,n,16),side:(x,y,n)=>y<3||(y===3&&n>.5)?shade(100,52,40,n,14):dirt(x,y,n),bottom:dirt},
dirt:{label:"dirt",color:"#7a5232",all:dirt},
stone:{label:"stone",color:"#8a8a8a",all:(x,y,n)=>shade(0,0,52,n,22)},
wood:{label:"wood",color:"#9a6b3f",top:(x,y,n)=>shade(32,45,44+(Math.floor(Math.hypot(x-7.5,y-7.5))%2?6:-4),n,8),side:(x,y,n)=>shade(28,40,x%4===0?28:36,n,10)},
sand:{label:"sand",color:"#e3cf8c",all:(x,y,n)=>shade(46,58,74,n,10)},
diamond:{label:"diamond",color:"#3fd6cf",all:(x,y,n)=>BC.hash(x,y,8)>.86?shade(178,80,62,n,18):shade(0,0,50,n,20)},
leaves:{label:"leaves",color:"#2f7a2a",all:(x,y,n)=>n>.82?shade(110,40,22,n,6):shade(110,48,32,n,18)},
brick:{label:"brick",color:"#a5452f",all:(x,y,n)=>(y%4===3||((Math.floor(y/4)%2?x+4:x)%8===7))?shade(30,10,70,n,8):shade(10,55,40,n,12)},
water:{label:"water",color:"#3d8bff",all:(x,y,n)=>shade(212,80,52,n,10),water:true}
};
BC.TYPES=TYPES;
const texCache={},matCache={};
function tex(draw,key){if(texCache[key])return texCache[key];const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");const r=BC.rng([...key].reduce((a,ch)=>a*31+ch.charCodeAt(0)|0,7));for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=draw(x,y,r());g.fillRect(x,y,1,1)}const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;texCache[key]=t;return t}
BC.mats=name=>{if(matCache[name])return matCache[name];const d=TYPES[name]||TYPES.stone;const opt=t=>d.water?{map:t,transparent:true,opacity:.72}:{map:t};const m=(f,k)=>new THREE.MeshLambertMaterial(opt(tex(f,name+k)));let arr;if(d.all){const a=m(d.all,"a");arr=[a,a,a,a,a,a]}else{const s=m(d.side,"s");arr=[s,s,m(d.top,"t"),m(d.bottom||d.top,"b"),s,s]}matCache[name]=arr;return arr};
const hexRgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
BC.PATTERNS=["noise","stripes","dots","bricks","checker"];
BC.addType=(name,c1,c2,pattern)=>{const A=hexRgb(c1),B=hexRgb(c2);const pick={noise:(x,y,n)=>n>.6,stripes:(x,y)=>y%4<2,dots:(x,y)=>x%4===1&&y%4===1,bricks:(x,y)=>y%4===3||((Math.floor(y/4)%2?x+4:x)%8===7),checker:(x,y)=>(Math.floor(x/4)+Math.floor(y/4))%2===0}[pattern]||(()=>false);const draw=(x,y,n)=>{const c=pick(x,y,n)?B:A;const k=.88+n*.24;return`rgb(${Math.min(255,c[0]*k|0)},${Math.min(255,c[1]*k|0)},${Math.min(255,c[2]*k|0)})`};delete matCache[name];Object.keys(texCache).forEach(k=>{if(k.startsWith(name))delete texCache[k]});TYPES[name]={label:name,color:c1,all:draw,custom:true};return name};
BC.box=new THREE.BoxGeometry(1,1,1);
BC.loadCustom=()=>{(BC.store.get("bc-custom",[])||[]).forEach(c=>{if(c&&/^[a-z][a-z0-9]{1,11}$/.test(c.name)&&/^#[0-9a-f]{6}$/i.test(c.c1)&&/^#[0-9a-f]{6}$/i.test(c.c2)&&!(TYPES[c.name]&&!TYPES[c.name].custom))BC.addType(c.name,c.c1,c.c2,BC.PATTERNS.includes(c.p)?c.p:"noise")})};
BC.saveCustom=c=>{const all=(BC.store.get("bc-custom",[])||[]).filter(x=>x.name!==c.name);all.push(c);BC.store.set("bc-custom",all.slice(-8))};
BC.blockTypes=()=>Object.keys(TYPES).filter(t=>!TYPES[t].water);
BC.LIMIT={xz:12,y:24};
BC.starterWorld=()=>{const m=new Map();for(let x=-8;x<8;x++)for(let z=-8;z<8;z++){const h=Math.floor(Math.max(0,(BC.fbm((x+20)/6,(z+20)/6,3,2)-.45)/.3)*3);for(let y=0;y<=h;y++)m.set(`${x},${y},${z}`,y===h?"grass":"dirt")}return m};
BC.blockWorld=(w,opt={})=>{const inst=BC.instanced(w.scene,256);const map=opt.map||BC.starterWorld();
const ghost=new THREE.Mesh(new THREE.BoxGeometry(1.04,1.04,1.04),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));ghost.visible=false;w.scene.add(ghost);
const api={map,ghost,inst,render(){const l=[];map.forEach((t,k)=>{const[x,y,z]=k.split(",").map(Number);if(!TYPES[t])map.set(k,t="stone");l.push({x,y,z,type:t})});inst.set(l);if(opt.onChange)opt.onChange(api)},
inside(x,y,z){return Math.abs(x+.5)<=BC.LIMIT.xz&&y>=0&&y<BC.LIMIT.y&&Math.abs(z+.5)<=BC.LIMIT.xz},
set(x,y,z,t){if(!api.inside(x,y,z))return false;map.set(`${x},${y},${z}`,t);api.render();return true},
del(x,y,z){const ok=map.delete(`${x},${y},${z}`);if(ok)api.render();return ok},
pick(e){const rc=w.ray(e);const hit=rc.intersectObjects(inst.meshes(),false)[0];if(!hit||hit.instanceId===undefined)return null;const b=hit.object.userData.list[hit.instanceId];const nrm=hit.face.normal;return{block:b,adj:{x:b.x+Math.round(nrm.x),y:b.y+Math.round(nrm.y),z:b.z+Math.round(nrm.z)},point:hit.point,origin:rc.ray.origin.clone(),dist:hit.distance}},
toList(){const l=[];map.forEach((t,k)=>{const[x,y,z]=k.split(",").map(Number);l.push({x,y,z,type:t})});return l},
load(list){map.clear();list.forEach(b=>map.set(`${b.x},${b.y},${b.z}`,b.type));api.render()}};
api.render();return api};


BC.world=(fig,opt={})=>{
const cv=document.createElement("canvas");fig.prepend(cv);
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!BC.coarse,alpha:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,BC.coarse?1.5:2));
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(opt.fov||45,1,.1,600);
scene.add(new THREE.AmbientLight(0xffffff,.62));
const sun=new THREE.DirectionalLight(0xffffff,.78);sun.position.set(5,9,4);scene.add(sun);
const orbit={on:opt.orbit!==false,yaw:opt.yaw??.6,pitch:opt.pitch??.42,dist:opt.dist||9,min:opt.min||2.5,max:opt.max||90,target:new THREE.Vector3(...(opt.target||[0,0,0]))};
const w={renderer,scene,cam,orbit,canvas:cv,fig,fps:0,ticks:[],visible:true,tap:opt.onTap,long:opt.onLong};
w.place=()=>{if(!orbit.on)return;const tall=Math.max(1,1.5/(fig.clientWidth/Math.max(1,fig.clientHeight)));const d=orbit.dist*tall;cam.position.set(orbit.target.x+d*Math.cos(orbit.pitch)*Math.sin(orbit.yaw),orbit.target.y+d*Math.sin(orbit.pitch),orbit.target.z+d*Math.cos(orbit.pitch)*Math.cos(orbit.yaw));cam.lookAt(orbit.target)};
w.size=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W||!H)return;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();w.place()};
const ro=new ResizeObserver(w.size);ro.observe(fig);
const io=new IntersectionObserver(es=>{w.visible=es[0].isIntersecting});io.observe(fig);
const tip=document.createElement("div");tip.className="drag";tip.textContent=BC.coarse?"Drag to turn · pinch to zoom":"Drag to turn · pinch or Ctrl + scroll to zoom";if(orbit.on)fig.appendChild(tip);let tipOff=false;const hideTip=()=>{if(tipOff)return;tipOff=true;tip.style.opacity="0";setTimeout(()=>tip.remove(),400)};
const ptr=new Map();let downAt=0,moved=0,longT=0,longFired=false,pinch=0;
cv.addEventListener("pointerdown",e=>{if(w.capture&&w.capture(e))return;(()=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}})();ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});downAt=performance.now();moved=0;longFired=false;clearTimeout(longT);if(ptr.size===1&&w.long)longT=setTimeout(()=>{if(moved<8&&ptr.size===1){longFired=true;w.long(e)}},480);if(ptr.size===2){const [a,b]=[...ptr.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
cv.addEventListener("pointermove",e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;if(orbit.on&&moved>8)hideTip();if(ptr.size===1&&orbit.on){orbit.yaw-=dx*.008;orbit.pitch=Math.max(.05,Math.min(1.5,orbit.pitch+dy*.006));w.place()}else if(ptr.size===2&&orbit.on){const [a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch){orbit.dist=Math.max(orbit.min,Math.min(orbit.max,orbit.dist*pinch/d));w.place()}pinch=d}if(opt.onMove)opt.onMove(e)});
const up=e=>{if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);clearTimeout(longT);if(ptr.size<2)pinch=0;if(!longFired&&moved<8&&performance.now()-downAt<450&&w.tap)w.tap(e)};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",e=>{ptr.delete(e.pointerId);clearTimeout(longT)});
cv.addEventListener("contextmenu",e=>e.preventDefault());
cv.addEventListener("wheel",e=>{if(!orbit.on||!(e.ctrlKey||e.metaKey))return;e.preventDefault();hideTip();orbit.dist=Math.max(orbit.min,Math.min(orbit.max,orbit.dist*(1+e.deltaY*.001)));w.place()},{passive:false});
w.ray=e=>{const r=cv.getBoundingClientRect();const v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const rc=new THREE.Raycaster();rc.setFromCamera(v,cam);return rc};
let last=performance.now(),fc=0,ft=0;
const loop=now=>{const dt=Math.min((now-last)/1000,.1);last=now;fc++;ft+=dt;if(ft>=.5){w.fps=Math.round(fc/ft);fc=0;ft=0}if(w.visible||w.always){w.ticks.forEach(f=>f(dt,now));renderer.render(scene,cam)}requestAnimationFrame(loop)};
requestAnimationFrame(loop);
w.onTick=f=>w.ticks.push(f);
w.size();
return w};

BC.instanced=(scene,maxPer)=>{const groups={};const api={groups,set(blocks){const by={};blocks.forEach(b=>{(by[b.type]=by[b.type]||[]).push(b)});Object.keys(groups).forEach(t=>{if(!by[t]){groups[t].count=0}});const m=new THREE.Matrix4();Object.entries(by).forEach(([t,list])=>{let g=groups[t];if(!g||g.userData.max<list.length){if(g){scene.remove(g);g.dispose()}const max=Math.max(maxPer,list.length);g=new THREE.InstancedMesh(BC.box,BC.mats(t),max);g.userData={max,type:t};groups[t]=g;scene.add(g)}else{g.material=BC.mats(t)}list.forEach((b,i)=>{m.makeTranslation(b.x,b.y,b.z);if(b.s)m.scale(new THREE.Vector3(b.s,b.s,b.s));g.setMatrixAt(i,m)});g.count=list.length;g.userData.list=list;g.instanceMatrix.needsUpdate=true})},meshes(){return Object.values(groups).filter(g=>g.count>0)},refresh(t){if(groups[t])groups[t].material=BC.mats(t)}};return api};

const fmtFor=p=>v=>{if(p.kind!=="range")return String(v);const d=String(p.step).includes(".")?String(p.step).split(".")[1].length:0;return d?Number(v).toFixed(d):String(Math.round(v))};
BC.fmt=(p,v)=>fmtFor(p)(v);

BC.lesson=L=>{
const n=L.n;const prog=BC.progress();const saved=BC.store.get("bc-l"+n,{});
const P=L.params||[];const DEF={};P.forEach(p=>DEF[p.key]=p.def);
const state={...DEF};if(saved.state)P.forEach(p=>{if(saved.state[p.key]!==undefined&&valid(p,saved.state[p.key]))state[p.key]=saved.state[p.key]});
const done=new Set(saved.done||[]);const flags=new Set(saved.flags||[]);
function valid(p,v){if(p.kind==="range")return typeof v==="number"&&v>=p.min&&v<=p.max;if(p.kind==="bool")return typeof v==="boolean";if(p.kind==="choice")return (typeof p.options==="function"?p.options():p.options).includes(v);return false}
const opts=p=>typeof p.options==="function"?p.options():p.options;
const steps=BC.LESSONS.map(l=>`<a href="../${l.n}/" class="${l.n===n?"on":""}${prog[l.n]?" done":""}" ${l.n===n?'aria-current="page"':""}>${l.n} ${esc(l.title)}</a>`).join("");
const toc=[["play","Play"],L.fn?["fn","Your code"]:null,L.extraNav||null,["how","How it works"],["loop","The real code"],["challenges","Challenges"],["quiz","Quiz"],["history","History"],["more","Learn more"],["words","Words"],["guide","Session guide"]].filter(Boolean);
const nextL=BC.LESSONS.find(l=>l.n===n+1);
document.body.innerHTML=`
<header class="band top"><div class="wrap">
<a class="home" href="../../">${BC.icon.back} All lessons</a>
<h1>Lesson ${n}: ${esc(L.title)}</h1>
<p>${L.intro}</p>
<nav class="steps" aria-label="Lessons">${steps}</nav>
</div></header>
<nav class="toc band" aria-label="Sections"><div class="wrap scroll">${toc.map(([id,t])=>`<a href="#${id}">${t}</a>`).join("")}</div></nav>
<main class="band"><div class="wrap">
<section id="play">
<div class="fig" id="fig"><div class="hud" id="hud"></div>${L.figExtra||""}</div>
${P.length?`<div class="grid">
<section class="card"><h2>Controls</h2><p class="hint">${L.controlsHint||"Move the sliders. Watch the code change."}</p><div id="ctrls"></div><div class="btns"><button class="btn" id="reset" type="button">${BC.icon.reset} Reset</button></div></section>
<section class="card"><div class="codehead"><h2>Code</h2><button class="btn" id="mode" type="button"></button></div><p class="hint" id="codehint"></p><div id="codewrap"></div><div class="msg" id="msg" aria-live="polite"></div></section>
</div>`:""}
${L.playExtra||""}
</section>
${L.fn?`<section id="fn" class="sec"><h2>${esc(L.fn.title)}</h2><p class="lead">${L.fn.intro}</p><div class="card fnbox"><textarea id="fncode" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your function"></textarea><div class="btns"><button class="btn primary" id="fnrun" type="button">${BC.icon.play} Run my code</button><button class="btn" id="fnhint" type="button">${BC.icon.bulb} Show hint</button><button class="btn" id="fnreset" type="button">${BC.icon.reset} Start again</button></div><div class="msg" id="fnmsg" aria-live="polite"></div><ol class="fnhints" id="fnhints"></ol></div></section>`:""}
${L.afterFn||""}
<section id="how" class="sec"><h2>How it works</h2><p class="lead">${L.how.lead}</p><ol class="how">${L.how.items.map(([b,t])=>`<li><b>${b}</b><span>${t}</span></li>`).join("")}</ol>${L.how.note?`<p class="note">${L.how.note}</p>`:""}</section>
<section id="loop" class="sec"><h2>${esc(L.code.title||"The real code")}</h2><p class="lead">${L.code.lead}</p><div class="codebox"><button class="btn copy" type="button" data-copy="realcode">${BC.icon.copy} Copy</button><pre><code id="realcode">${esc(L.code.src)}</code></pre></div><ul class="plain">${L.code.notes.map(t=>`<li>${t}</li>`).join("")}</ul></section>
<section id="challenges" class="sec"><h2>Challenges</h2><ul class="chal" id="chal"></ul></section>
<section id="quiz" class="sec"><h2>Quick quiz</h2><div class="quiz" id="qz"></div></section>
<section id="history" class="sec"><h2>A bit of history</h2><ol class="time">${L.history.map(([y,t])=>`<li><b>${esc(y)}</b><span>${esc(t)}</span></li>`).join("")}</ol></section>
<section id="more" class="sec"><h2>Learn more</h2><p class="lead">Free and in English. Pick one and spend 15 minutes.</p><div class="links">${L.links.map(([t,u,d])=>`<a href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b><span>${esc(d)}</span><small>${esc(u.replace(/^https:\/\//,""))}</small></a>`).join("")}</div></section>
<section id="words" class="sec"><h2>New words</h2><div class="words">${L.words.map(([w,d])=>`<div><b>${esc(w)}</b><span>${esc(d)}</span></div>`).join("")}</div></section>
<section id="guide" class="sec"><details class="card"><summary><h2>Session guide (${L.guideMin||60} minutes)</h2></summary><ol class="guide">${L.guide.map(([b,t])=>`<li><b>${esc(b)}</b><span>${esc(t)}</span></li>`).join("")}</ol></details></section>
<p class="foot">${nextL?`Next: Lesson ${nextL.n}, ${esc(nextL.title)}. ${esc(nextL.short)}.<br><a class="next" href="../${nextL.n}/">Go to lesson ${nextL.n} ${BC.icon.next}</a>`:`You finished the course. <a class="next" href="../../">Back to all lessons ${BC.icon.next}</a>`}</p>
</div></main>`;
document.title=`Lesson ${n}: ${L.title}`;
const $=id=>document.getElementById(id);
const ctx={state,DEF,$,flags,fig:$("fig"),hud:$("hud"),L};
let mode=BC.store.get("bc-codemode",BC.coarse?"tap":"text");
let openKey=null;

function line(p){return`${p.code} = ${p.kind==="choice"?`"${state[p.key]}"`:BC.fmt(p,state[p.key])}`}
function toText(){return P.map(p=>(p.gap?"\n":"")+line(p)).join("\n")}
function renderControls(){if(!P.length)return;$("ctrls").innerHTML=P.filter(p=>!p.codeOnly).map(p=>{if(p.kind==="range")return`<div class="row"><label for="c-${p.key}">${esc(p.label||p.key)}</label><input type="range" id="c-${p.key}" data-k="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}"><output id="o-${p.key}"></output></div>`;if(p.kind==="bool")return`<label class="check"><input type="checkbox" id="c-${p.key}" data-k="${p.key}"> ${esc(p.label||p.key)}</label>`;return`<div class="choice"><span>${esc(p.label||p.key)}</span><div class="chips" data-k="${p.key}">${opts(p).map(o=>`<button type="button" data-v="${esc(o)}" aria-pressed="false">${TYPES[o]?`<i class="sw" style="background:${esc(TYPES[o].color)}"></i>`:""}${esc(o)}</button>`).join("")}</div></div>`}).join("")}
function syncControls(){P.filter(p=>!p.codeOnly).forEach(p=>{if(p.kind==="range"){$("c-"+p.key).value=state[p.key];$("o-"+p.key).textContent=BC.fmt(p,state[p.key])}else if(p.kind==="bool")$("c-"+p.key).checked=state[p.key];else document.querySelectorAll(`.chips[data-k="${p.key}"] button`).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(state[p.key]))))})}
function renderCode(){if(!P.length)return;$("mode").textContent=mode==="tap"?"Type the code":"Tap mode";$("codehint").textContent=mode==="tap"?"Tap a value in the code to change it.":"Type here. Change a value, then tap outside or wait a second.";
if(mode==="text"){if(!$("code")){$("codewrap").innerHTML=`<textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Lesson code"></textarea>`;$("code").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(runText,800)});$("code").addEventListener("blur",()=>{clearTimeout(timer);runText()})}if(document.activeElement!==$("code"))$("code").value=toText();return}
$("codewrap").innerHTML=`<div class="codeview" role="group" aria-label="Lesson code">${P.map(p=>`${p.gap?'<div class="gap"></div>':""}<div class="ln"><span class="k">${esc(p.code)}</span> = <button type="button" class="val${openKey===p.key?" on":""}" data-k="${p.key}">${p.kind==="choice"?`"${esc(state[p.key])}"`:esc(BC.fmt(p,state[p.key]))}</button>${openKey===p.key?stepper(p):""}</div>`).join("")}</div>`}
function stepper(p){if(p.kind==="range")return`<div class="stepper"><button type="button" data-step="-1" aria-label="Less">−</button><input type="range" data-sk="${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${state[p.key]}" aria-label="${esc(p.code)}"><button type="button" data-step="1" aria-label="More">+</button></div>`;if(p.kind==="choice")return`<div class="stepper">${opts(p).map(o=>`<button type="button" class="opt" data-opt="${esc(o)}" aria-pressed="${o===state[p.key]}">"${esc(o)}"</button>`).join("")}</div>`;return""}
let timer;
function setMsg(t,c){if(!$("msg"))return;$("msg").textContent=t;$("msg").className="msg"+(c?" "+c:"")}
function parse(src){const next={...state};const lines=src.split("\n");const byCode={};P.forEach(p=>byCode[p.code]=p);for(let i=0;i<lines.length;i++){const t=lines[i].trim();if(!t)continue;const m=t.match(/^([\w.]+)\s*=\s*(.+?);?$/);if(!m)return`Line ${i+1}: I expected something like  name = value`;const p=byCode[m[1]];if(!p)return`Line ${i+1}: I don't know "${m[1]}". Check the spelling. Big and small letters matter.`;let v=m[2].trim();if(p.kind==="choice"){v=v.replace(/^["']|["']$/g,"");if(!opts(p).includes(v))return`Line ${i+1}: "${v}" is not allowed. Try: ${opts(p).join(", ")}.`;next[p.key]=v}else if(p.kind==="bool"){if(v!=="true"&&v!=="false")return`Line ${i+1}: ${p.code} must be true or false.`;next[p.key]=v==="true"}else{const x=Number(v);if(v===""||!isFinite(x))return`Line ${i+1}: ${p.code} needs a number, like ${p.def}`;if(x<p.min||x>p.max)return`Line ${i+1}: ${p.code} must be between ${p.min} and ${p.max}.`;next[p.key]=p.int?Math.round(x):x}}Object.assign(state,next);return null}
function runText(){const err=parse($("code").value);if(err)setMsg(err,"bad");else{setMsg("Code works. The world is updated.","good");apply("code")}}
const tick=BC.icon.check;
function drawChal(){$("chal").innerHTML=L.challenges.map(c=>`<li class="${done.has(c.id)?"done":""}"><span class="box">${tick}</span><span>${c.t}</span></li>`).join("")}
function save(){BC.store.set("bc-l"+n,{state,done:[...done],flags:[...flags]});if(L.challenges.every(c=>done.has(c.id))){const pr=BC.progress();if(!pr[n]){pr[n]=new Date().toISOString();BC.store.set("bc-progress",pr);document.querySelector(`.steps a[href="../${n}/"]`)?.classList.add("done")}}}
function checkChal(src){let changed=false;L.challenges.forEach(c=>{if(!done.has(c.id)){let ok=false;try{ok=c.ok(state,src,flags,ctx)}catch(e){}if(ok){done.add(c.id);changed=true}}});if(changed||src==="load")drawChal();save()}
ctx.flag=name=>{if(flags.has(name))return;flags.add(name);checkChal("flag")};
ctx.check=()=>checkChal("flag");
let update=()=>{};
function apply(src,key){if(P.length){syncControls();renderCode()}update(state,src,key);checkChal(src)}
ctx.apply=apply;ctx.refresh=()=>{if(P.length){renderControls();apply("ui")}};
ctx.set=(k,v,src="ui")=>{state[k]=v;apply(src,k)};
if(P.length){renderControls();
$("ctrls").addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;const p=P.find(q=>q.key===k);state[k]=p.kind==="bool"?e.target.checked:p.int?Math.round(+e.target.value):Math.round(+e.target.value*1000)/1000;setMsg("");apply("ui",k)});
$("ctrls").addEventListener("click",e=>{const b=e.target.closest(".chips button");if(!b)return;const k=b.parentElement.dataset.k;state[k]=b.dataset.v;apply("ui",k)});
$("reset").addEventListener("click",()=>{Object.assign(state,DEF);openKey=null;setMsg("");apply("ui")});
$("mode").addEventListener("click",()=>{mode=mode==="tap"?"text":"tap";BC.store.set("bc-codemode",mode);openKey=null;$("codewrap").innerHTML="";renderCode()});
$("codewrap").addEventListener("click",e=>{const v=e.target.closest(".val");if(v){const p=P.find(q=>q.key===v.dataset.k);if(p.kind==="bool"){state[p.key]=!state[p.key];openKey=null;apply("code",p.key);return}openKey=openKey===p.key?null:p.key;renderCode();return}
const st=e.target.closest("[data-step]");if(st&&openKey){const p=P.find(q=>q.key===openKey);let x=Math.round((state[p.key]+(+st.dataset.step)*p.step)*1000)/1000;x=Math.max(p.min,Math.min(p.max,x));state[p.key]=x;apply("code",p.key);return}
const op=e.target.closest("[data-opt]");if(op&&openKey){state[openKey]=op.dataset.opt;apply("code",openKey)}});
$("codewrap").addEventListener("input",e=>{const k=e.target.dataset.sk;if(!k)return;const p=P.find(q=>q.key===k);state[k]=p.int?Math.round(+e.target.value):Math.round(+e.target.value*1000)/1000;syncControls();document.querySelector(`.val[data-k="${k}"]`).textContent=BC.fmt(p,state[k]);update(state,"code",k);checkChal("code")});
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(!b)return;const t=$(b.dataset.copy);BC.copy(t.value!==undefined&&t.tagName!=="CODE"?t.value:t.textContent,b)});
$("qz").innerHTML=L.quiz.map((q,i)=>`<div class="q" data-i="${i}"><p>${i+1}. ${esc(q.q)}</p><div class="chips">${q.o.map(o=>`<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="fb" aria-live="polite"></div></div>`).join("");
$("qz").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const box=b.closest(".q");const q=L.quiz[box.dataset.i];const ok=b.dataset.o===q.a;b.dataset.r=ok?"ok":"no";box.querySelector(".fb").textContent=ok?"Correct. "+q.w:"Not yet. Try again.";if(ok){flags.add("quiz"+box.dataset.i);if(L.quiz.every((_,j)=>flags.has("quiz"+j)))ctx.flag("quiz")}});
if(L.fn){const F=L.fn;const fsaved=BC.store.get("bc-fn"+n,null);$("fncode").value=fsaved||F.template;let hintN=0;
$("fncode").addEventListener("input",()=>BC.store.set("bc-fn"+n,$("fncode").value));
$("fncode").addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const t=e.target,s=t.selectionStart;t.value=t.value.slice(0,s)+"  "+t.value.slice(t.selectionEnd);t.selectionStart=t.selectionEnd=s+2}});
const fmsg=(t,c)=>{$("fnmsg").textContent=t;$("fnmsg").className="msg"+(c?" "+c:"")};
const run=()=>{const r=BC.compile($("fncode").value,F.name);if(r.error){fmsg(r.error,"bad");return}let res;try{res=F.run(r.fn,ctx)}catch(e){res={ok:false,msg:"Your code crashed: "+BC.niceError(e)}}fmsg(res.msg,res.ok?"good":"bad");if(res.ok)ctx.flag("fn")};
$("fnrun").addEventListener("click",run);
$("fnhint").addEventListener("click",()=>{if(hintN<F.hints.length){$("fnhints").insertAdjacentHTML("beforeend",`<li>${F.hints[hintN]}</li>`);hintN++}if(hintN>=F.hints.length)$("fnhint").disabled=true});
$("fnreset").addEventListener("click",()=>{$("fncode").value=F.template;BC.store.set("bc-fn"+n,null);fmsg("")});
ctx.runFn=run;ctx.fnSource=()=>$("fncode").value;}
update=L.init(ctx)||update;
apply("load");
if(L.fn&&L.fn.autorun)ctx.runFn();
return ctx};

BC.niceError=e=>{const m=String(e&&e.message||e);if(/is not defined/.test(m))return m.replace(/(\w+) is not defined/,'"$1" is not defined. Check the spelling.');if(/Unexpected token|Unexpected end|missing/.test(m))return"Something is missing, like a ) or a }. Check each line.";return m};
BC.compile=(src,name)=>{const g=src.replace(/\b(for|while)\s*\(([^)]*)\)\s*\{/g,(m,k,c)=>`${k}(${c}){if(++__loops>200000)throw new Error("Your loop runs too long. Check that it can stop.");`).replace(/\bdo\s*\{/g,'do{if(++__loops>200000)throw new Error("Your loop runs too long.");');try{const make=new Function(`"use strict";let __loops=0;${g}\n;return typeof ${name}==="function"?${name}:null;`);const fn=make();if(!fn)return{error:`I can't find a function called ${name}. Keep the first line: function ${name}(...)`};return{fn:(...a)=>{return fn(...a)}}}catch(e){return{error:"Your code has a mistake: "+BC.niceError(e)}}};
BC.copy=async(text,btn)=>{let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){try{const t=document.createElement("textarea");t.value=text;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove()}catch(e2){}}if(btn){const old=btn.innerHTML;btn.textContent=ok?"Copied":"Select and copy";setTimeout(()=>btn.innerHTML=old,1600)}return ok};
})();
