{
const BLOCKS=["grass","stone","wood","sand","diamond","brick","leaves"];
const PATTERNS={
solid:()=>false,
checker:(x,z)=>(x+z)%2===1,
stripes:x=>x%2===1,
border:(x,z,n)=>x===0||z===0||x===n-1||z===n-1,
cross:(x,z,n)=>x===Math.floor(n/2)||z===Math.floor(n/2),
diagonal:(x,z)=>x===z
};
BC.lesson({
n:2,title:"A floor",
intro:"One block is nice. A world needs thousands. Nobody places them one by one: a loop does it. Today you build a floor and watch the loop work, block by block.",
controlsHint:"Change the floor. Slow down the build speed to watch the loop.",
params:[
{key:"size",code:"floor.size",kind:"range",min:2,max:24,step:1,int:true,def:16,label:"size"},
{key:"type",code:"floor.type",kind:"choice",options:BLOCKS,def:"grass",label:"type"},
{key:"pattern",code:"floor.pattern",kind:"choice",options:Object.keys(PATTERNS),def:"solid",label:"pattern",gap:true},
{key:"type2",code:"floor.type2",kind:"choice",options:BLOCKS,def:"stone",label:"type2"},
{key:"speed",code:"buildSpeed",kind:"range",min:1,max:40,step:1,int:true,def:8,label:"build speed",gap:true},
{key:"show",code:"showLoop",kind:"bool",def:true,label:"show the loop"}
],
how:{lead:"A floor is a grid: rows and columns. Two loops, one inside the other, visit every square of the grid.",items:[
["Grid","A 16 × 16 floor has 16 rows and 16 columns. Every square has an x and a z number, from 0 to 15."],
["Outer loop","The first loop goes over x: 0, 1, 2 … 15. For each x, it starts the second loop."],
["Inner loop","The second loop goes over z: 0, 1, 2 … 15. It places one block each time. Turn on show the loop and watch x and z in the corner."],
["Counting","16 × 16 = 256 blocks. Make the floor 24 and the computer places 576 blocks. It does not get tired."],
["Patterns","Each block can ask a question: is x + z odd? Then use type2. The sign % gives the remainder, so (x + z) % 2 is 1 for odd numbers. That makes a chessboard."]],
note:"Games use the same trick for everything: trees in a forest, enemies in a level, letters on this page. Write the rule once, the loop repeats it."},
code:{lead:"This is the real loop behind the floor, made simpler. Find the two loops and the pattern question.",src:`for (let x = 0; x < floor.size; x++) {
  for (let z = 0; z < floor.size; z++) {
    let type = floor.type;
    if ((x + z) % 2 === 1) {
      type = floor.type2;
    }
    place(x, 0, z, type);
  }
}`,notes:["<code>let x = 0</code> starts the counter at 0. <code>x &lt; floor.size</code> says when to stop. <code>x++</code> adds 1 each time.","The second <code>for</code> is <b>nested</b>: it runs completely for every single x.","<code>%</code> gives the remainder of a division. 7 % 2 is 1, 8 % 2 is 0.","<code>===</code> asks: are these two things exactly equal?"]},
challenges:[
{id:"big",t:"Build the biggest floor: size 24. How many blocks is that?",ok:s=>s.size===24},
{id:"chess",t:"Make a chessboard with the checker pattern and two different block types.",ok:s=>s.pattern==="checker"&&s.type!==s.type2},
{id:"frame",t:"Make a picture frame: border pattern with diamond on the border.",ok:s=>s.pattern==="border"&&s.type2==="diamond"},
{id:"slow",t:"Set build speed to 1 and watch the loop place every block of a full floor.",ok:(s,src,f)=>f.has("slowbuild")},
{id:"code",t:"In the Code panel, make a 5 × 5 floor with the diagonal pattern.",ok:(s,src)=>src==="code"&&s.size===5&&s.pattern==="diagonal"}],
quiz:[
{q:"How many blocks are in a 10 × 10 floor?",o:["20","100","1,000"],a:"100",w:"10 rows × 10 columns = 100."},
{q:"What does x++ do?",o:["Adds 1 to x","Doubles x","Makes x positive"],a:"Adds 1 to x",w:"x++ is short for x = x + 1."},
{q:"What is 9 % 2?",o:["0","1","4.5"],a:"1",w:"9 divided by 2 is 4, and 1 is left over. % gives what is left over."},
{q:"With size 3, how many times does the inner loop place a block?",o:["3","6","9"],a:"9",w:"The inner loop runs 3 times for each of the 3 values of x: 3 × 3 = 9."},
{q:"In the checker pattern, which block goes at x = 2, z = 3?",o:["type","type2"],a:"type2",w:"2 + 3 = 5, and 5 % 2 = 1, so it is type2."}],
history:[
["1843","Ada Lovelace publishes notes on a machine that was never built. Her Note G shows steps that repeat to calculate numbers. Many people call it the first computer program."],
["1957","A team at IBM led by John Backus releases FORTRAN. Its DO loop lets programmers repeat work with one line."],
["1972","Dennis Ritchie creates the C language at Bell Labs. Its for loop looks almost the same as the one in this lesson."],
["1995","Brendan Eich creates JavaScript at Netscape in about ten days. It is the language of this course and of almost every web page."]],
links:[
["MDN: Loops and iteration","https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration","The official guide to for, while and other loops in JavaScript, with small examples."],
["W3Schools: JavaScript for loop","https://www.w3schools.com/js/js_loop_for.asp","Short pages with a Try it yourself button: change the loop and run it right away."]],
words:[["loop","code that repeats again and again"],["nested","one thing inside another, like a loop inside a loop"],["grid","squares in rows and columns"],["row","a line of squares from left to right"],["column","a line of squares from top to bottom"],["counter","a number that goes up by 1 each time"],["remainder","what is left after you divide; the % sign"],["pattern","a rule that repeats, like a chessboard"],["odd / even","odd numbers end in 1, 3, 5, 7, 9; even numbers end in 0, 2, 4, 6, 8"],["repeat","to do something again"]],
guide:[
["10 min · Play","The student changes size, type and pattern freely. Ask the student to predict the number of blocks before each change."],
["15 min · Watch the loop","Build speed 1 with show the loop on. Point at x and z in the corner while the floor grows: x changes slowly, z changes fast. That is the nested loop."],
["15 min · Challenges","All five. For the chessboard, ask the student to explain why (x + z) % 2 makes it."],
["10 min · Quiz and words","The student reads the code box out loud in English: for, let, if, place."],
["10 min · Paper","Draw a 4 × 4 grid on paper and run the loop by hand, writing x and z in each square."]],
init(ctx){
const w=BC.world(ctx.fig,{dist:22,pitch:.7,yaw:.7,target:[0,0,0]});
const inst=BC.instanced(w.scene,64);
const mark=new THREE.Mesh(new THREE.BoxGeometry(1.08,1.08,1.08),new THREE.MeshBasicMaterial({color:0xffe14d,wireframe:true}));w.scene.add(mark);
let list=[],k=0,s0=null,watched=false;
const build=s=>{const n=s.size,f=PATTERNS[s.pattern],o=(n-1)/2;list=[];for(let x=0;x<n;x++)for(let z=0;z<n;z++)list.push({x:x-o,y:0,z:z-o,gx:x,gz:z,type:f(x,z,n)?s.type2:s.type});k=0;watched=s.speed===1;w.orbit.dist=n*1.15+5;w.place()};
let acc=0;
w.onTick(dt=>{if(!s0)return;if(k<list.length){acc+=s0.speed*dt*30;const add=Math.floor(acc);if(add>0){acc-=add;k=Math.min(list.length,k+add);inst.set(list.slice(0,k));if(s0.speed!==1)watched=false;if(k===list.length&&watched&&list.length>=16)ctx.flag("slowbuild")}}
const b=list[Math.max(0,k-1)];mark.visible=s0.show&&k>0;if(b){mark.position.set(b.x,b.y,b.z);ctx.hud.textContent=s0.show?`x ${b.gx} · z ${b.gz} · blocks ${k} / ${list.length}`:`blocks ${k} / ${list.length}`}});
return(s,src,key)=>{const rebuild=!s0||["size","type","type2","pattern"].includes(key)||key===undefined;s0=s;if(rebuild)build(s);if(key==="speed"&&s.speed===1){watched=true;k=0;inst.set([])}}}
});
}
