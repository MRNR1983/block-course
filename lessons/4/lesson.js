{
const N=BC.coarse?24:32;
const DEFAULT_FALL=(v,g,t)=>v-g*t;
BC.lesson({
n:4,title:"Walk",
intro:"Now you go inside the world. To walk, jump and land on blocks, the game needs physics: gravity pulls you down and collisions stop you from falling through the ground.",
controlsHint:"Change the physics, then play. On a phone: joystick on the left, drag on the right to look, button to jump.",
params:[
{key:"gravity",code:"physics.gravity",kind:"range",min:1,max:60,step:1,int:true,def:20,label:"gravity"},
{key:"jump",code:"physics.jump",kind:"range",min:2,max:20,step:1,int:true,def:8,label:"jump"},
{key:"speed",code:"player.speed",kind:"range",min:1,max:12,step:1,int:true,def:5,label:"walk speed"},
{key:"view",code:"camera.view",kind:"choice",options:["first person","from outside"],def:"first person",label:"view",gap:true},
{key:"hitbox",code:"showHitbox",kind:"bool",def:false,label:"show hitbox"}
],
figExtra:`<div class="cross" id="cross"></div><div class="pad" id="pad"><div class="joy" id="joy"><i id="knob"></i></div><button class="jump" id="jumpb" type="button">Jump</button></div><div class="start" id="start"><div><p style="margin:0 0 12px">${BC.coarse?"Joystick to walk, drag to look, Jump to jump.":"W A S D or arrows to walk, drag the mouse to look, Space to jump."}</p><button class="next" id="go" type="button">${BC.icon.play} Play</button></div></div><button class="stopb" id="stopb" type="button" hidden>Stop</button>`,
fn:{title:"Your code: the fall function",name:"fall",intro:"Every frame, this function decides your new speed up or down. <code>velocity</code> is your speed (minus means down), <code>gravity</code> is how strong the pull is, <code>time</code> is the time of one frame. Change it, press Run, then jump.",template:`function fall(velocity, gravity, time) {
  return velocity - gravity * time;
}`,hints:["Slow motion: divide the pull by 4. Try <code>return velocity - gravity * time / 4;</code>","Feather fall: never fall faster than 3. Try <code>return Math.max(velocity - gravity * time, -3);</code> Math.max picks the bigger number.","Crazy mode: change the minus to a plus and see what happens. If you fly away, the game puts you back."],
run(fn,ctx){const a=fn(0,20,.1),b=fn(-10,20,.1);if(typeof a!=="number"||!isFinite(a)||typeof b!=="number"||!isFinite(b))return{ok:false,msg:"Your function must return a number. Check the return line."};ctx.setFall(fn);if(b>=-4)ctx.flag("feather");return{ok:true,msg:`Your fall function is running. Test: fall(0, 20, 0.1) = ${Math.round(a*100)/100}. Now jump.`}}},
how:{lead:"Physics in games is a few simple rules that run every frame.",items:[
["Position","The player has x, y and z, like the block in lesson 1. Walking changes x and z. Falling changes y."],
["Velocity","Velocity is speed with a direction. Up is plus, down is minus. Jumping sets it to physics.jump."],
["Gravity","Every frame, gravity makes the velocity a bit more negative. That is why you slow down, stop in the air and come back down."],
["Collision","Before moving, the game asks: would the player be inside a block? If yes, it does not move. That is a collision."],
["Hitbox","The game does not see your body. It sees a box of 0.6 × 1.7 blocks: the hitbox. Switch to from outside and show hitbox."]],
note:"Real gravity on Earth is 9.8 meters per second squared. Games often use stronger gravity because it feels better to play. Game physics is about fun, not about being correct."},
code:{lead:"This runs 60 times per second while you play, made simpler. Find where your fall function is used.",src:`function update(time) {
  player.velocity = fall(player.velocity, physics.gravity, time);
  if (jumpPressed && player.onGround) {
    player.velocity = physics.jump;
  }
  let newY = player.y + player.velocity * time;
  if (hitsBlock(player.x, newY, player.z)) {
    player.velocity = 0;
    player.onGround = true;
  } else {
    player.y = newY;
    player.onGround = false;
  }
}`,notes:["<code>&amp;&amp;</code> means and: you can only jump if you press jump and you are on the ground.","<code>hitsBlock</code> checks every block that touches the hitbox.","Walking left and right works the same way, with x and z."]},
challenges:[
{id:"walk",t:"Walk 15 blocks.",ok:(s,src,f)=>f.has("walk")},
{id:"climb",t:"Jump up onto a block 2 or more blocks higher than where you started.",ok:(s,src,f)=>f.has("climb")},
{id:"moon",t:"Moon mode: gravity 4 or less, then jump.",ok:(s,src,f)=>f.has("moon")},
{id:"jupiter",t:"Jupiter mode: gravity 50 or more, then try to jump.",ok:(s,src,f)=>f.has("jupiter")},
{id:"fn",t:"Change the fall function and press Run my code.",ok:(s,src,f)=>f.has("fn")},
{id:"feather",t:"Make a feather fall: you can never fall faster than 4.",ok:(s,src,f)=>f.has("feather")}],
quiz:[
{q:"You jump. What is your velocity at the very top of the jump?",o:["Very big","Zero","Minus 100"],a:"Zero",w:"At the top you stop going up and start going down, so the velocity is 0 for a moment."},
{q:"What does a hitbox do?",o:["Makes the player look nice","Lets the game check collisions","Plays music"],a:"Lets the game check collisions",w:"The game uses a simple box to check if you touch blocks."},
{q:"Velocity is -5. Where is the player going?",o:["Up","Down","Nowhere"],a:"Down",w:"Minus means down."},
{q:"With less gravity, a jump is…",o:["Higher and slower","Shorter","The same"],a:"Higher and slower",w:"Less pull down, so you go higher and stay longer in the air."},
{q:"What does Math.max(-8, -3) give?",o:["-8","-3","-11"],a:"-3",w:"Math.max picks the bigger number. -3 is bigger than -8."}],
history:[
["1687","Isaac Newton publishes his laws of motion and gravity. Game physics still uses his ideas every frame."],
["1958","Tennis for Two runs on an oscilloscope. The ball falls with gravity, one of the first games with physics."],
["1985","Super Mario Bros. becomes famous for how its jump feels. Developers still study it."],
["2000","Havok releases its physics engine. Big games start to use ready-made physics instead of writing it all themselves."]],
links:[
["MDN: 3D collision detection","https://developer.mozilla.org/en-US/docs/Games/Techniques/3D_collision_detection","How games check if boxes and spheres touch, with pictures."],
["MDN: Game development","https://developer.mozilla.org/en-US/docs/Games","Free guides to make games for the web, from the first loop to controls."]],
words:[["physics","the rules of how things move"],["gravity","the force that pulls things down"],["velocity","speed with a direction"],["collision","when two things touch or hit"],["hitbox","the invisible box the game uses to check collisions"],["jump","to push yourself up into the air"],["first person","you see the world from the player's eyes"],["joystick","a stick or circle you push to move"],["ground","the surface you stand on"],["return","what a function gives back"]],
guide:[
["10 min · Play","The student walks and jumps with normal physics. Ask: why don't you fall through the ground?"],
["10 min · Hitbox","Switch to from outside with show hitbox. Walk into a wall and watch the box stop."],
["15 min · Change physics","Moon and Jupiter. Ask the student to guess before they jump."],
["15 min · Your code","The student edits the fall function with the hints. Read the code out loud in English: return, velocity, gravity, time."],
["10 min · Quiz and words","Quiz, words, and one sentence: what is gravity in a game?"]],
init(ctx){
const w=BC.world(ctx.fig,{orbit:false,fov:70});
const H=[];for(let x=0;x<N;x++){H[x]=[];for(let z=0;z<N;z++){const n=Math.max(0,Math.min(1,(BC.fbm(x/9,z/9,7,3)-.25)/.5));H[x][z]=1+Math.floor(n*6)}}
const list=[];for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H[x][z];for(let y=0;y<=h;y++)list.push({x:x+.5,y:y+.5,z:z+.5,type:y===h?"grass":h-y<=2?"dirt":"stone"})}
BC.instanced(w.scene,512).set(list);
w.scene.background=null;
const solid=(i,j,k)=>{if(j<0)return true;if(i<0||k<0||i>=N||k>=N)return j<40;return j<=H[i][k]};
const pl={x:N/2,y:0,z:N/2,vy:0,yaw:.8,pitch:-.1,ground:false};
const spawn=()=>{pl.x=N/2+.5;pl.z=N/2+.5;pl.y=H[N/2][N/2]+1.01;pl.vy=0;startY=pl.y};let startY=0;spawn();
const body=new THREE.Mesh(new THREE.BoxGeometry(.6,1.7,.6),new THREE.MeshLambertMaterial({color:0x3d7bff}));w.scene.add(body);
const hb=new THREE.Mesh(new THREE.BoxGeometry(.62,1.72,.62),new THREE.MeshBasicMaterial({color:0xffe14d,wireframe:true}));w.scene.add(hb);
const under=new THREE.Mesh(new THREE.BoxGeometry(1.03,1.03,1.03),new THREE.MeshBasicMaterial({color:0xffe14d,wireframe:true}));w.scene.add(under);
let fallFn=DEFAULT_FALL;ctx.setFall=f=>{fallFn=f};
const hits=(x,y,z)=>{const r=.3;for(let i=Math.floor(x-r);i<=Math.floor(x+r);i++)for(let k=Math.floor(z-r);k<=Math.floor(z+r);k++)for(let j=Math.floor(y);j<=Math.floor(y+1.69);j++)if(solid(i,j,k))return true;return false};
const keys=new Set();let jumpReq=false,playing=false,walked=0;
const input={x:0,z:0};
const start=ctx.$("start"),go=ctx.$("go");
const stopPlay=()=>{playing=false;keys.clear();jumpReq=false;input.x=0;input.z=0;start.hidden=false;ctx.$("stopb").hidden=true};
go.addEventListener("click",()=>{start.hidden=true;playing=true;ctx.$("stopb").hidden=false});
ctx.$("stopb").addEventListener("click",stopPlay);
new IntersectionObserver(es=>{if(!es[0].isIntersecting&&playing)stopPlay()},{threshold:.35}).observe(ctx.fig);
const KEYMAP={KeyW:"f",ArrowUp:"f",KeyS:"b",ArrowDown:"b",KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r"};
const typing=e=>{const t=e.target;return t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))};
addEventListener("keydown",e=>{if(!playing||typing(e))return;if(e.code==="Escape"){stopPlay();return}if(KEYMAP[e.code]){keys.add(KEYMAP[e.code]);e.preventDefault()}if(e.code==="Space"){jumpReq=true;e.preventDefault()}});
addEventListener("keyup",e=>{if(KEYMAP[e.code])keys.delete(KEYMAP[e.code])});
addEventListener("blur",()=>keys.clear());
let look=null;
w.canvas.addEventListener("pointerdown",e=>{if(!playing)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};(()=>{try{w.canvas.setPointerCapture(e.pointerId)}catch(_){}})()});
w.canvas.addEventListener("pointermove",e=>{if(!look||e.pointerId!==look.id)return;pl.yaw-=(e.clientX-look.x)*.006;pl.pitch=Math.max(-1.4,Math.min(1.4,pl.pitch-(e.clientY-look.y)*.006));look.x=e.clientX;look.y=e.clientY});
const endLook=e=>{if(look&&e.pointerId===look.id)look=null};w.canvas.addEventListener("pointerup",endLook);w.canvas.addEventListener("pointercancel",endLook);
const joy=ctx.$("joy"),knob=ctx.$("knob");let jid=null;
const joyMove=e=>{const r=joy.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}input.x=dx;input.z=dy;knob.style.transform=`translate(${dx*34}px,${dy*34}px)`};
joy.addEventListener("pointerdown",e=>{jid=e.pointerId;(()=>{try{joy.setPointerCapture(jid)}catch(_){}})();joyMove(e);e.preventDefault()});
joy.addEventListener("pointermove",e=>{if(e.pointerId===jid)joyMove(e)});
const joyEnd=e=>{if(e.pointerId!==jid)return;jid=null;input.x=0;input.z=0;knob.style.transform=""};joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
ctx.$("jumpb").addEventListener("pointerdown",e=>{e.preventDefault();jumpReq=true});
ctx.$("pad").style.display=BC.coarse?"block":"none";if(BC.coarse)Object.assign(ctx.hud.style,{top:"12px",bottom:"auto"});
let S=null,fnErr=false;
w.onTick(dt=>{if(!S)return;
let fx=0,fz=0;if(playing){if(keys.has("f"))fz-=1;if(keys.has("b"))fz+=1;if(keys.has("l"))fx-=1;if(keys.has("r"))fx+=1;fx+=input.x;fz+=input.z}
const m=Math.hypot(fx,fz);if(m>1){fx/=m;fz/=m}
const sin=Math.sin(pl.yaw),cos=Math.cos(pl.yaw);const mx=(fx*cos+fz*sin)*S.speed*dt,mz=(-fx*sin+fz*cos)*S.speed*dt;
let nv;try{nv=fallFn(pl.vy,S.gravity,dt);if(typeof nv!=="number"||!isFinite(nv))throw new Error("not a number")}catch(e){nv=DEFAULT_FALL(pl.vy,S.gravity,dt);if(!fnErr){fnErr=true;fallFn=DEFAULT_FALL;const fm=ctx.$("fnmsg");fm.textContent="Your fall function stopped working while playing, so the game uses the normal one again. Check it and run it again.";fm.className="msg bad"}}
pl.vy=Math.max(-60,Math.min(60,nv));
if(jumpReq&&pl.ground&&playing){pl.vy=S.jump;if(S.gravity<=4)ctx.flag("moon");if(S.gravity>=50)ctx.flag("jupiter")}jumpReq=false;
const steps=Math.max(1,Math.ceil(Math.max(Math.abs(mx),Math.abs(mz),Math.abs(pl.vy*dt))/.25));
const px=pl.x,pz=pl.z;pl.ground=false;
for(let i=0;i<steps;i++){const nx=pl.x+mx/steps;if(!hits(nx,pl.y,pl.z))pl.x=nx;const nz=pl.z+mz/steps;if(!hits(pl.x,pl.y,nz))pl.z=nz;const ny=pl.y+pl.vy*dt/steps;if(hits(pl.x,ny,pl.z)){if(pl.vy<0){pl.ground=true;pl.y=Math.floor(ny)+1+.001}pl.vy=0}else pl.y=ny}
walked+=Math.hypot(pl.x-px,pl.z-pz);if(walked>=15)ctx.flag("walk");
if(pl.ground&&pl.y>=startY+2)ctx.flag("climb");
if(pl.y<-10||pl.y>80)spawn();
body.position.set(pl.x,pl.y+.85,pl.z);body.rotation.y=pl.yaw;hb.position.copy(body.position);
const out=S.view==="from outside";body.visible=out;hb.visible=S.hitbox;under.visible=S.hitbox&&pl.ground;under.position.set(Math.floor(pl.x)+.5,Math.floor(pl.y-.5)+.5,Math.floor(pl.z)+.5);
const eye=new THREE.Vector3(pl.x,pl.y+1.55,pl.z);const dir=new THREE.Vector3(-Math.sin(pl.yaw)*Math.cos(pl.pitch),Math.sin(pl.pitch),-Math.cos(pl.yaw)*Math.cos(pl.pitch));
if(out){w.cam.position.copy(eye).addScaledVector(dir,-4.5).add(new THREE.Vector3(0,1.2,0));w.cam.lookAt(eye)}else{w.cam.position.copy(eye);w.cam.lookAt(eye.clone().add(dir))}
ctx.$("cross").style.display=out?"none":"block";
ctx.hud.textContent=`y ${pl.y.toFixed(1)} · velocity ${pl.vy.toFixed(1)} · ${pl.ground?"on ground":"in the air"}`});
return s=>{S=s;fnErr=false}}
});
}
