{
BC.lesson({
n:3,title:"Terrain",
intro:"A flat floor is boring. Real block worlds have hills, valleys, beaches and lakes, and nobody draws them by hand. A small formula called noise makes them from one number: the seed.",
controlsHint:"Change the seed to get a new world. Watch FPS in the corner when the world gets big.",
params:[
{key:"seed",code:"world.seed",kind:"range",min:1,max:9999,step:1,int:true,def:42,label:"seed"},
{key:"scale",code:"world.scale",kind:"range",min:3,max:40,step:1,int:true,def:14,label:"scale"},
{key:"height",code:"world.height",kind:"range",min:2,max:20,step:1,int:true,def:10,label:"height"},
{key:"water",code:"world.water",kind:"range",min:0,max:12,step:1,int:true,def:3,label:"water level"},
{key:"size",code:"world.size",kind:"range",min:16,max:64,step:8,int:true,def:BC.coarse?32:48,label:"world size",gap:true},
{key:"map",code:"showHeightMap",kind:"bool",def:false,label:"show height map"}
],
how:{lead:"If every block were random, the world would look like TV static. Noise is smooth randomness: neighbors get similar numbers, so you get hills instead of chaos.",items:[
["Noise","For every x and z, noise gives a number between 0 and 1. Close points get close numbers. Turn on the height map: white is high, dark is low."],
["Seed","The seed is the starting number for the noise. Same seed, same world, on every computer in the world. That is how friends share a world with one number."],
["Height","The noise number times world.height gives how tall each column is. Bigger height, bigger mountains."],
["Scale","Scale stretches the noise. Big scale: long soft hills. Small scale: sharp spikes."],
["Layers","Grass on top, dirt under it, stone deeper. Low land next to water becomes sand. High peaks become stone."]],
note:"Look at FPS (frames per second) in the corner. Your computer does three jobs: the CPU calculates the blocks, the RAM keeps them in memory, and the GPU draws the triangles. A bigger world asks more from all three. A phone has less power than a gaming PC, so this page makes the world smaller on phones. That is why computer parts matter so much for games."},
code:{lead:"This is how the terrain is made, simplified. It is the floor loop from lesson 2 with one new loop inside for the height.",src:`for (let x = 0; x < world.size; x++) {
  for (let z = 0; z < world.size; z++) {
    let n = noise(x / world.scale, z / world.scale, world.seed);
    let h = Math.floor(n * world.height);
    for (let y = 0; y <= h; y++) {
      let type = y === h ? "grass" : "dirt";
      place(x, y, z, type);
    }
  }
}`,notes:["<code>noise(…)</code> is a <b>function</b>: you give it numbers, it gives you back a number.","<code>Math.floor</code> cuts off the decimals: 7.8 becomes 7. Blocks need whole numbers.","<code>y === h ? \"grass\" : \"dirt\"</code> is a short if: if y is the top, use grass, if not, use dirt.","Now there are three loops: x, z and y. That is why big worlds cost so much."]},
challenges:[
{id:"seed",t:"Type a new seed in the Code panel, for example your birthday like 1402.",ok:(s,src,f)=>f.has("codeseed")},
{id:"island",t:"Make an island: water level 7 or more, with land in the middle of the sea.",ok:(s,src,f)=>f.has("island")},
{id:"spikes",t:"Make spiky mountains: scale 5 or less and height 15 or more.",ok:s=>s.scale<=5&&s.height>=15},
{id:"map",t:"Turn on the height map and find the highest mountain on it.",ok:s=>s.map},
{id:"big",t:"Make the biggest world (size 64) and read the FPS and the triangles in the corner.",ok:s=>s.size===64}],
quiz:[
{q:"Two friends use the same seed. What happens?",o:["They get different worlds","They get the same world","The game crashes"],a:"They get the same world",w:"The seed decides everything, so the same seed gives the same world."},
{q:"Why use noise and not plain random numbers?",o:["Noise is faster","Noise makes smooth hills","Random numbers are illegal"],a:"Noise makes smooth hills",w:"With noise, close points get close heights, so the land looks natural."},
{q:"A world of size 32 has how many columns?",o:["64","320","1,024"],a:"1,024",w:"32 × 32 = 1,024 columns, and each column has many blocks."},
{q:"Which part of the computer draws the triangles?",o:["CPU","GPU","Keyboard"],a:"GPU",w:"The GPU, the graphics card, is made to draw millions of triangles."},
{q:"What does Math.floor(7.8) give?",o:["7","8","7.8"],a:"7",w:"Math.floor cuts the decimals and goes down."}],
history:[
["1980","Rogue creates a new dungeon every time you play, using rules and random numbers. Games like it are still called roguelikes."],
["1983","Ken Perlin invents Perlin noise after working on the movie Tron. In 1997 he receives an Academy Award for it."],
["1984","Elite fits whole galaxies of planets into a tiny home computer by making them from a few starting numbers."],
["2009","Minecraft generates its worlds with noise and a seed. Players share seeds online to visit the same world."]],
links:[
["Red Blob Games: Making maps with noise","https://www.redblobgames.com/maps/terrain-from-noise/","An interactive article: move sliders and see how noise becomes islands, mountains and biomes."],
["MDN: Math.random","https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random","How JavaScript makes random numbers, with examples you can run."]],
words:[["noise","smooth random numbers; close points get close values"],["seed","the starting number that decides the whole world"],["height map","a picture where bright means high and dark means low"],["scale","how stretched something is"],["generate","to make something with a rule, not by hand"],["CPU","the main chip; it does the calculations"],["RAM","memory; it keeps data while the computer works"],["FPS","frames per second; higher is smoother"],["function","a piece of code with a name; you give it input and it gives output"],["column","here: one stack of blocks from the bottom to the top"]],
guide:[
["10 min · Explore","The student tries 10 seeds and picks their favorite world. Write the seed down."],
["15 min · How it works","Turn on the height map and compare it with the 3D world. Read the five parts out loud."],
["15 min · Challenges","All five. During the big world, compare FPS on the phone and on the computer if you have both."],
["10 min · Cost","Read the note about CPU, RAM and GPU. Ask: if you had money for one part, which would make this faster?"],
["10 min · Quiz and words","Quiz, then the student explains seed and noise to you in English in two sentences."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:60,pitch:.65,yaw:.75,target:[0,4,0],max:160});
const inst=BC.instanced(w.scene,512);
const mapCv=document.createElement("canvas");mapCv.width=mapCv.height=128;Object.assign(mapCv.style,{position:"absolute",left:"auto",bottom:"auto",right:"12px",top:"12px",width:"112px",height:"112px",borderRadius:"8px",border:"2px solid rgba(255,255,255,.8)",imageRendering:"pixelated"});ctx.fig.appendChild(mapCv);
let total=0;
const gen=s=>{const N=s.size,o=(N-1)/2,H=[];for(let x=0;x<N;x++){H[x]=[];for(let z=0;z<N;z++){const n=Math.max(0,Math.min(1,(BC.fbm(x/s.scale,z/s.scale,s.seed,4)-.22)/.56));H[x][z]=Math.floor(n*s.height)}}
const list=[];let land=0,sea=0;const hAt=(x,z)=>x<0||z<0||x>=N||z>=N?-1:H[x][z];
for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H[x][z];if(h<s.water)sea++;else land++;const low=Math.min(hAt(x-1,z),hAt(x+1,z),hAt(x,z-1),hAt(x,z+1),h-1);for(let y=Math.max(0,low+1);y<=h;y++){let t;if(y===h){t=h<=s.water&&s.water>0?"sand":h>=s.height*.8&&s.height>5?"stone":"grass"}else t=h-y<=2?(h<=s.water?"sand":"dirt"):"stone";list.push({x:x-o,y,z:z-o,type:t})}if(h<s.water)list.push({x:x-o,y:s.water,z:z-o,type:"water"})}
inst.set(list);total=list.length;
const g=mapCv.getContext("2d"),img=g.createImageData(N,N);for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=H[x][z],i=(z*N+x)*4,v=Math.round(h/Math.max(1,s.height)*255);if(h<s.water){img.data[i]=40;img.data[i+1]=110;img.data[i+2]=230}else{img.data[i]=v;img.data[i+1]=v;img.data[i+2]=v}img.data[i+3]=255}const tmp=document.createElement("canvas");tmp.width=tmp.height=N;tmp.getContext("2d").putImageData(img,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,128,128);g.drawImage(tmp,0,0,128,128);
if(s.water>=7&&land>N*N*.05&&sea>N*N*.5)ctx.flag("island");
w.orbit.target.set(0,s.height*.35,0);w.orbit.dist=N*1.25+10;w.place()};
w.onTick(()=>{ctx.hud.textContent=`FPS ${w.fps} · blocks ${total.toLocaleString("en-US")} · triangles ${(total*12).toLocaleString("en-US")}`});
let last={};
return(s,src,key)=>{mapCv.style.display=s.map?"block":"none";const sig=[s.seed,s.scale,s.height,s.water,s.size].join();if(sig!==last.sig){gen(s);last.sig=sig}if(src==="code"&&key===undefined&&last.seed!==undefined&&s.seed!==last.seed)ctx.flag("codeseed");if(src==="code"&&key==="seed")ctx.flag("codeseed");last.seed=s.seed}}
});
}
