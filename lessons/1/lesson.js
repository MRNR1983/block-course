{
const BLOCKS=["grass","stone","wood","sand","diamond"];
BC.lesson({
n:1,title:"One block",
intro:"Every world in a block game starts with one cube. Today you learn how a computer draws a 3D cube on a flat screen. You control one with sliders and with code, and you see where all of this came from.",
controlsHint:"Move the sliders. Drag the picture to look around.",
params:[
{key:"type",code:"block.type",kind:"choice",options:BLOCKS,def:"grass",label:"type"},
{key:"size",code:"block.size",kind:"range",min:.2,max:3,step:.1,def:1,label:"size"},
{key:"speed",code:"block.speed",kind:"range",min:-5,max:5,step:.1,def:1,label:"speed"},
{key:"x",code:"block.x",kind:"range",min:-3,max:3,step:.1,def:0,label:"x",gap:true},
{key:"y",code:"block.y",kind:"range",min:-2,max:2,step:.1,def:0,label:"y"},
{key:"z",code:"block.z",kind:"range",min:-3,max:3,step:.1,def:0,label:"z"},
{key:"axes",code:"showAxes",kind:"bool",def:false,label:"show axes",gap:true},
{key:"tris",code:"showTriangles",kind:"bool",def:false,label:"show triangles"}
],
how:{lead:"Your screen is flat. It only has pixels in rows and columns. 3D is a trick, and it has five parts.",items:[
["Points","Every corner of the cube is a point with three numbers: x, y and z. A cube has 8 corners."],
["Triangles","The computer cannot draw a square face. It draws triangles. Each face is 2 triangles, so a cube is 12 triangles. Turn on show triangles and look."],
["Camera","A virtual camera looks at the points. Things far away become smaller on the screen. This is called perspective. Drag the picture to move the camera."],
["Light","A virtual sun shines on the cube. Faces that look at the sun are brighter. That is why the cube looks solid."],
["Texture","Each face gets a tiny picture of 16 × 16 pixels. That is 256 pixels. Small pixels, big style."]],
note:"Your graphics card (GPU) does this millions of times per second. A big game world is the same idea with many more triangles."},
code:{title:"The game loop",lead:"Every game has a loop that repeats about 60 times per second. Each time is called a frame. This is the heart of this page, made simpler:",src:`function frame() {
  block.rotation += block.speed * time;
  draw(block);
  requestAnimationFrame(frame);
}`,notes:["<code>block.speed</code> is a <b>variable</b>: a box with a name that keeps a value. When you move the slider, you change the value in the box.","<code>time</code> is how much time passed since the last frame. It keeps the speed the same on fast and slow computers.","<code>requestAnimationFrame</code> asks the browser: call me again for the next frame. That makes the loop."]},
challenges:[
{id:"giant",t:"Make the block giant: size bigger than 2.5.",ok:s=>s.size>2.5},
{id:"stop",t:"Stop the block: speed 0.",ok:s=>s.speed===0},
{id:"back",t:"Make it spin the other way. Hint: negative numbers.",ok:s=>s.speed<0},
{id:"up",t:"Turn on the axes and move the block up on the y axis (y = 1 or more).",ok:s=>s.axes&&s.y>=1},
{id:"code",t:"Change the type to diamond in the Code panel, not with the buttons.",ok:(s,src)=>src==="code"&&s.type==="diamond"},
{id:"tris",t:"Turn on the triangles in the Code panel and count them.",ok:(s,src)=>src==="code"&&s.tris}],
quiz:[
{q:"How many triangles make one cube?",o:["6","8","12","24"],a:"12",w:"6 faces × 2 triangles = 12."},
{q:"Which axis goes up and down?",o:["x","y","z"],a:"y",w:"y is up and down. x is left and right, z is near and far."},
{q:"What happens with speed = -2?",o:["It stops","It spins the other way, faster","It gets bigger"],a:"It spins the other way, faster",w:"Minus changes the direction, and 2 is faster than 1."},
{q:"A texture is 16 × 16 pixels. How many pixels is that?",o:["32","160","256"],a:"256",w:"16 × 16 = 256."},
{q:"About how many frames per second does a game loop usually run?",o:["1","60","1,000,000"],a:"60",w:"About 60 frames per second looks smooth to our eyes."}],
history:[
["1963","Ivan Sutherland creates Sketchpad, one of the first programs to draw on a screen. You draw with a light pen."],
["1972","Ed Catmull and Fred Parke make a 3D animated hand, one of the first 3D animations."],
["1975","Martin Newell builds a 3D teapot. 3D programmers still use it to test their code."],
["1993","Doom shows fast 3D-looking worlds on home computers. The maps are really flat, with a clever height trick."],
["1996","Quake has real 3D worlds and 3D models on home computers."],
["2009","Markus Persson publishes the first version of Minecraft, written in Java. The whole world is made of blocks."],
["2010","Ricardo Cabello releases three.js, the free library this course uses to draw 3D in the browser."],
["2011","WebGL 1.0 arrives: web browsers can use the graphics card. That is why this page works with no install."]],
links:[
["three.js examples","https://threejs.org/examples/","Hundreds of 3D demos that run in the browser. Open one and look for numbers to change."],
["Pixar in a Box","https://pixar.com/pixar-in-a-box","How animated movies use math: perspective, light and textures."],
["MDN: Learn web development","https://developer.mozilla.org/en-US/docs/Learn","The reference for HTML, CSS and JavaScript, the languages of this course."],
["The Coding Train","https://thecodingtrain.com","Fun video lessons about coding games, art and simulations."]],
words:[["block","a cube, the smallest piece of the world"],["size","how big something is"],["speed","how fast it turns; minus means the other direction"],["axis / axes","a line to measure position; x, y and z are three axes"],["rotate","to turn around a point"],["texture","the picture painted on each face"],["point","a place in space, with x, y and z numbers"],["triangle","a shape with 3 corners; 3D worlds are made of them"],["perspective","far things look smaller"],["pixel","one tiny square of color on the screen"],["frame","one picture of the game; about 60 every second"],["variable","a box with a name that keeps a value"],["GPU","the graphics card; it draws the triangles very fast"],["library","code that other people wrote, free for you to use"]],
guide:[
["10 min · Play","Let the student move every slider with no explanation. Ask: what does each one do?"],
["15 min · How it works","Read the five parts together. Turn on triangles and count to 12. Turn on axes and point at x, y and z in the room."],
["15 min · Challenges","The student does all six. The last two must be done in the Code panel."],
["10 min · Quiz and words","The student reads the words out loud in English and answers the quiz."],
["10 min · History","Read the timeline. Ask: what game would you make with blocks? Write the answer down for lesson 7."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:6.2,pitch:.4,yaw:.6,target:[0,.3,0]});
const cube=new THREE.Mesh(BC.box,BC.mats("grass"));w.scene.add(cube);
const wire=new THREE.Mesh(new THREE.BoxGeometry(1.004,1.004,1.004),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));cube.add(wire);
const ground=new THREE.Mesh(new THREE.CircleGeometry(4,48),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.12}));ground.rotation.x=-Math.PI/2;ground.position.y=-2.2;w.scene.add(ground);
const axes=new THREE.Group();
const label=(t,c)=>{const cv=document.createElement("canvas");cv.width=cv.height=64;const g=cv.getContext("2d");g.fillStyle=c;g.font="bold 44px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(t,32,34);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));s.scale.set(.6,.6,.6);return s};
[["x",0xff6b4a,"#ff6b4a",[1,0,0]],["y",0x2fd36b,"#1f9e4c",[0,1,0]],["z",0x3d7bff,"#3d7bff",[0,0,1]]].forEach(([nm,c,cs,d])=>{axes.add(new THREE.ArrowHelper(new THREE.Vector3(...d),new THREE.Vector3(...d.map(k=>-k*3)),6,c,.3,.18));const l=label(nm,cs);l.position.set(...d.map(k=>k*3.4));axes.add(l)});
w.scene.add(axes);
let speed=1;
w.onTick(dt=>{const k=BC.reduce.matches?.3:1;cube.rotation.y+=speed*dt*k;cube.rotation.x+=speed*dt*.35*k});
return s=>{cube.material=BC.mats(s.type);cube.scale.setScalar(s.size);cube.position.set(s.x,s.y,s.z);axes.visible=s.axes;wire.visible=s.tris;speed=s.speed;ctx.hud.textContent=`x ${BC.fmt({kind:"range",step:.1},s.x)} · y ${BC.fmt({kind:"range",step:.1},s.y)} · z ${BC.fmt({kind:"range",step:.1},s.z)}`}}
});
}
