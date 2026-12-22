export function mountLine(root, flyover){

const NS='http://www.w3.org/2000/svg',$=id=>root.querySelector('#'+id),svg=$('svg');
const S=1600,DECK=610,D=1.5,M=1,STEP=D+M,RELEASE=4,TOTAL=5*STEP+RELEASE;
const clamp=t=>t<0?0:t>1?1:t,lerp=(a,b,t)=>a+(b-a)*t,k=(u,a,b)=>clamp((u-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,E=(u,a,b)=>ease(k(u,a,b));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const handoff=flyover&&!still;

/* ---------- drawing kit ---------- */
function el(tag,a,parent){const e=document.createElementNS(NS,tag);for(const n in a)e.setAttribute(n,a[n]);parent&&parent.appendChild(e);return e}
const G=(p,a={})=>el('g',a,p);
const path=(g,d='',c='s')=>el('path',{d,class:c},g);
const oval=(g,cx,cy,rx,ry,c='s')=>el('ellipse',{cx,cy,rx,ry,class:c},g);
const circ=(g,cx,cy,r,c='s')=>el('circle',{cx,cy,r,class:c},g);
const rect=(g,x,y,w,h,c='s',rx=2)=>el('rect',{x,y,width:w,height:h,rx,class:c},g);
const set=(e,a)=>{for(const n in a)e.setAttribute(n,a[n])};
const tr=(g,x,y=0,extra='')=>g.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)})${extra}`);
const show=(g,v)=>{g.style.display=v?'':'none'};
/* oblique projection: x across, y up from the pallet deck, z away from the viewer */
const P=(x,y,z=0)=>[x+z*.5,DECK-y-z*.42];
const f=q=>q[0].toFixed(1)+','+q[1].toFixed(1);
const line=pts=>'M'+pts.map(f).join('L');
const poly=pts=>line(pts)+'Z';
function box3(g,x0,x1,y0,y1,z0,z1,faces=['s','s','s']){
 path(g,poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)]),faces[0]);
 path(g,poly([P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0)]),faces[1]);
 path(g,poly([P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0)]),faces[2]);
}
function capsule(a,b,wa,wb){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
 const p=(q,w,s)=>f([q[0]+nx*w*s,q[1]+ny*w*s]);
 return `M${p(a,wa,1)}L${p(b,wb,1)}A${wb},${wb} 0 0 0 ${p(b,wb,-1)}L${p(a,wa,-1)}A${wa},${wa} 0 0 0 ${p(a,wa,1)}Z`;
}
/* two-link arm solved with inverse kinematics */
function arm(g,L1,L2,color=''){
 const a=path(g,'','s '+color),b=path(g,'','s '+color),j=[0,1,2].map(()=>{const q=G(g);circ(q,0,0,13,'s '+color);circ(q,0,0,5,'s '+color);return q}),hand=G(g);
 return {hand,set(S0,W,pick){
  const dx=W[0]-S0[0],dy=W[1]-S0[1],real=Math.hypot(dx,dy)||1,d=Math.max(Math.abs(L1-L2)+1,Math.min(real,L1+L2-.01));
  const an=Math.atan2(dy,dx),bend=Math.acos(clamp(((L1*L1+d*d-L2*L2)/(2*L1*d)+1)/2)*2-1),th=an+pick*bend;
  const El=[S0[0]+L1*Math.cos(th),S0[1]+L1*Math.sin(th)],End=[S0[0]+Math.cos(an)*d,S0[1]+Math.sin(an)*d];
  a.setAttribute('d',capsule(S0,El,13,11));b.setAttribute('d',capsule(El,End,11,8));
  [S0,El,End].forEach((q,i)=>tr(j[i],q[0],q[1]));tr(hand,End[0],End[1]);return End}};
}
function gear(g,cx,cy,r,n){
 let d='';for(let i=0;i<n;i++){const st=6.2832/n;for(const [fr,rr] of [[0,r-4],[.18,r+4],[.5,r+4],[.68,r-4]]){const a=(i+fr)*st;d+=(d?'L':'M')+f([Math.cos(a)*rr,Math.sin(a)*rr])}}
 const o=G(g);path(o,d+'Z');circ(o,0,0,r*.52);circ(o,0,0,4);path(o,`M0,${-r*.52}V-4M0,4V${r*.52}M${-r*.52},0H-4M4,0H${r*.52}`,'s n');
 const spin=deg=>o.setAttribute('transform',`translate(${cx},${cy}) rotate(${deg%360})`);spin(0);return spin;
}
function wheel(g,cx,cy,r){
 const o=G(g);circ(o,0,0,r);circ(o,0,0,r-6);path(o,`M0,${-r+6}V${r-6}M${-r+6},0H${r-6}`,'s n');circ(o,0,0,4);
 const spin=deg=>o.setAttribute('transform',`translate(${cx},${cy}) rotate(${deg%360})`);spin(0);return spin;
}

/* ---------- world ---------- */
const defs=el('defs',{},svg);
function gradient(id,stops,horizontal=false){
 const grad=el('linearGradient',{id,x1:0,y1:0,x2:horizontal?1:0,y2:horizontal?0:1},defs);
 for(const [offset,color] of stops)el('stop',{offset,'stop-color':color},grad);
}
gradient('rocket-shell',[[0,'#547673'],[.26,'#aac1af'],[.48,'#f1e4c7'],[.72,'#b2bbaa'],[1,'#385757']],true);
gradient('rocket-band',[[0,'#502d20'],[.35,'#c66439'],[.61,'#f7a76e'],[1,'#75402d']],true);
gradient('jet-shell',[[0,'#d2dec5'],[.28,'#95afa2'],[.7,'#43716e'],[1,'#254748']]);
gradient('jet-glass',[[0,'#b6ddd0'],[.31,'#4a8d8d'],[.72,'#123b46'],[1,'#071f2c']]);
gradient('engine-flame',[[0,'#fff8cb'],[.32,'#ffb368'],[1,'#c85029']]);
const smokeFill=el('radialGradient',{id:'jet-wake'},defs);
for(const [offset,color,opacity] of [[0,'#edf0f4',.92],[.45,'#c7d1db',.55],[1,'#aab6c1',0]]){
 el('stop',{offset,'stop-color':color,'stop-opacity':opacity},smokeFill);
}
const world=G(svg);
const backL=G(world),convL=G(world),runway=G(world,{class:'factory-runway'}),stBack=[],prodL=G(world),frontL=G(world),stFront=[];
for(let i=0;i<6;i++){stBack[i]=G(backL,{transform:`translate(${i*S},0)`});}
for(let i=0;i<6;i++){stFront[i]=G(frontL,{transform:`translate(${i*S},0)`});}

/* floor and overhead line shaft, shared by every station */
const floorB=G(backL);path(floorB,`M-1600,872H${6*S+600}`,'s n');
for(let x=-1500;x<6*S+500;x+=90)path(floorB,`M${x},884l-14,12`,'s n faint');
const shaft=G(backL,{class:"gantry"}),shaftDash=[];
for(const y of [70,106])path(shaft,`M-520,${y}H${5*S-520}`,'s n');
shaftDash.push(path(shaft,`M-520,70H${5*S-520}`,'s n o dash'));
const pulleys=[];
for(let i=0;i<6;i++){pulleys.push(wheel(shaft,i*S-520,88,18));if(i<5){pulleys.push(wheel(shaft,i*S+520,88,18))}}

/* columns, beams and gearbox of each station */
const beams=[];
for(let i=0;i<6;i++){
 const g=G(stBack[i],{class:"gantry"});
 for(const x of [-520,520]){
  rect(g,x-14,106,28,766,'s',0);path(g,`M${x-6},106V872M${x+6},106V872`,'s n faint');
  for(const y of [190,330,470]){circ(g,x,y,3.5)}
  rect(g,x-30,858,60,14);
 }
 const L=G(g),R=G(g);
 rect(L,-506,128,506,22,'s',0);rect(R,0,128,506,22,'s',0);
 for(let x=-470;x<-20;x+=60)circ(L,x,139,4);for(let x=30;x<490;x+=60)circ(R,x,139,4);
 beams.push([L,R]);
}

/* conveyor: one belt for all six stations */
const X0=-2200,X1=5*S+2200;
const belt=G(convL);
path(belt,`M${X0},706L${X0+92},614H${X1+92}L${X1},706Z`,'s deck-top');
const slats=path(belt,'','s n faint');
path(belt,`M${X0},706H${X1}V762H${X0}Z`,'s deck-face');
path(belt,`M${X0},712H${X1}M${X0},756H${X1}`,'s n deck-edge');
const rollers=[];
const rollerRail=G(convL,{class:'deck-roller'});
for(let x=X0+40;x<X1;x+=130){const w=wheel(rollerRail,x,734,18);rollers.push([x,w])}
const ticks=path(convL,'','s n deck-edge');
for(let x=X0+170;x<X1;x+=520){path(convL,`M${x-10},762V872M${x+10},762V872M${x-10},800L${x+10},830M${x+10},800L${x-10},830`,'s n')}
const drives=[];
for(let i=0;i<6;i++){
 const g=G(convL,{transform:`translate(${i*S},0)`}),cx=-380;
 rect(g,cx-42,782,190,86);
 path(g,`M${cx-28},816L${cx-18},734M${cx+28},816L${cx+18},734`,'s n');
 const a=wheel(g,cx,734,18),b=wheel(g,cx,822,28),c=gear(g,cx+58,822,27,12),d=gear(g,cx+112,822,23,10);
 drives.push({a,b,c,d});
}

// The runway starts at conveyor depth. Its near edge unfolds toward the viewer.
const runwayApron=path(runway,'','runway-apron');
const runwaySurface=path(runway,'','s deck-face');
const runwayMarks=G(runway);
const runwayX=5*S;
path(runwayMarks,`M${X0},573H${X1}M${X0},679H${X1}`,'s n deck-edge');
const centerLine=path(runwayMarks,`M${X0},625H${X1}`,'s n');
centerLine.setAttribute('stroke-dasharray','49 39');
for(const y of [584,594,604,644,654,664]){
 rect(runwayMarks,runwayX-427,y,68,5,'runway-stripe',1);
}
for(let x=runwayX-1600;x<=runwayX+1800;x+=104){
 for(const y of [565,689]){
  circ(runwayMarks,x,y,8,'runway-halo');
  circ(runwayMarks,x,y,2.8,'runway-light');
 }
}

/* ---------- the product on its pallet ---------- */
const prod=G(prodL);
const slab=G(prod);
for(const x of [-340,-40,260])box3(slab,x,x+80,-50,-34,-118,118);
box3(slab,-390,390,-34,0,-130,130,['s pallet-top','s pallet-side','s pallet-front']);
for(let x=-355;x<=355;x+=64.5){const q=P(x,-17,-130);circ(slab,q[0],q[1],8)}
for(const z of [-100,-50,0,50,100])for(let x=-360;x<=360;x+=48){const q=P(x,0,z);oval(slab,q[0],q[1],4,2.6)}

/* wings: three routes share one point layout so they can morph */
const N=14;
function planform(fn){const lead=[],trail=[];for(let i=0;i<N;i++){const t=i/(N-1),[xl,xt,z]=fn(t);lead.push([xl,z]);trail.push([xt,z])}return lead.concat(trail.reverse())}
const WINGS=[
 planform(t=>[36-130*t,-66-80*t-(1-t)*4,34+226*t]),
 planform(t=>[26-4*t,-72+4*t,34+196*t]),
 planform(t=>[43-114*t,-47-109*t,34+244*t])
];
// Scan and frame the same fuselage that takes off at the release station.
const scanPoints=[[-209,-83],[-151,-74],[-83,-73],[-15,-77],[56,-79],[126,-68]];
const palletSupports=G(prod);
for(const x of [-195,30])box3(palletSupports,x-23,x+23,0,11,-24,24);
/* rocket */
const RX=270;
function cyl(g,y0,y1,r0,r1=r0,x=RX){
 const b=DECK-y0,t=DECK-y1,q=r0*.28,p=r1*.28;
 path(g,`M${x-r1},${t}L${x-r0},${b}A${r0},${q} 0 0 0 ${x+r0},${b}L${x+r1},${t}A${r1},${p} 0 0 0 ${x-r1},${t}Z`,'s rocket-shell');
 oval(g,x,t,r1,p,'s rocket-shell');
}
const stand=G(prod);
for(const [x,z] of [[-58,34],[58,34]])box3(stand,RX+x-7,RX+x+7,0,44,z-7,z+7);
const engine=G(prod);cyl(engine,8,30,28,20);
oval(engine,RX,DECK-7,24,6,'s jet-dark');
const stage1=G(prod);cyl(stage1,30,112,34);
const stack=G(prod);cyl(stack,112,200,34);cyl(stack,200,286,34);
for(const [g,y] of [[stage1,47],[stack,153],[stack,272]]){
 const b=DECK-y;
 path(g,`M${RX-34},${b}q34,13 68,0v11q-34,13 -68,0z`,'s rocket-band');
}
oval(stack,RX,DECK-236,14,17,'s rocket-band');
oval(stack,RX,DECK-236,9,11,'s jet-glass');
path(stack,`M${RX-4},${DECK-242}l5,-3M${RX-12},${DECK-180}h24m-24,5h16`,'s n deck-edge');
const fins=[-1,1].map(s=>{
 const g=G(prod);
 path(g,poly([[RX+s*29,DECK-115],[RX+s*72,DECK-50],[RX+s*68,DECK-20],[RX+s*24,DECK-39]]),'s rocket-band');
 path(g,line([[RX+s*34,DECK-97],[RX+s*65,DECK-49],[RX+s*64,DECK-28]]),'s n');
 return g;
});
const finF=G(prod);path(finF,poly([[RX-4,DECK-101],[RX+5,DECK-110],[RX+12,DECK-28],[RX-4,DECK-22]]),'s rocket-band');
const standF=G(prod);
for(const x of [-52,52]){box3(standF,RX+x-15,RX+x+15,0,8,-52,-28);box3(standF,RX+x-7,RX+x+7,8,44,-47,-33)}
const nose=G(prod);
{
 const b=DECK-286;
 path(nose,`M${RX-34},${b}C${RX-34},${b-44} ${RX-14},${b-84} ${RX},${b-96}C${RX+14},${b-84} ${RX+34},${b-44} ${RX+34},${b}A34,9.5 0 0 1 ${RX-34},${b}Z`,'s rocket-shell');
 path(nose,`M${RX-21},${b-56}Q${RX},${b-50} ${RX+21},${b-56}Q${RX+12},${b-80} ${RX},${b-96}Q${RX-12},${b-80} ${RX-21},${b-56}Z`,'s rocket-band');
}
const rocketParts=[engine,stage1,stack,...fins,finF,nose];
const flameG=G(prod),smoke=Array.from({length:16},()=>circ(flameG,0,0,8,'launch-smoke')),flame=path(flameG,'','launch-flame'),flame2=path(flameG,'','launch-core');
prod.insertBefore(flameG,engine);

// The high wing, T-tail and four nacelles carry through to the overhead pass.
const jetSmoke=G(prod,{class:'jet-smoke'});
const wake=Array.from({length:45},()=>oval(jetSmoke,0,0,0,0,'jet-smoke-puff'));
const jet=G(prod,{class:'factory-jet'});
const tail=G(jet),fuselage=G(jet),cockpit=G(jet),wing=G(jet),trim=G(jet);
path(tail,'M-137-85-202-168-177-173-98-95Z','s jet-shell');
path(tail,'M-175-158-242-179-217-184-161-171-111-156-136-151Z','s rocket-shell');
const gearSet=G(jet);
jet.insertBefore(gearSet,fuselage);
for(const [x,y,r] of [[-82,-49,14],[120,-48,10]]){
 path(gearSet,`M${x+12},${y}l-12,${-y-r}m0,-8 13,-15`,'s n');
 oval(gearSet,x,-r,r*.86,r,'s jet-dark');
 oval(gearSet,x,-r,r*.34,r*.4,'s rocket-shell');
}
function nacelle(parent,x,y,scale){
 const engine=G(parent,{transform:`translate(${x},${y}) scale(${scale})`});
 path(engine,'M-37,2Q-45,-7-33,-16L19,-19Q34,-17 32,-3L27,10L-28,12Z','s jet-shell');
 oval(engine,25,-4,8,13,'s jet-dark');
 oval(engine,25,-4,2.5,5,'s rocket-shell');
}
path(wing,'M-34-100-136-165-116-169 39-105Z','s jet-shell');
for(const [x,y] of [[-104,-132],[-59,-114]])nacelle(wing,x,y,.7);
path(fuselage,'M-230-87Q-193-98-156-99L111-109Q164-111 185-93Q221-73 188-56L127-50-117-51Q-169-58-205-72Z','s jet-shell');
path(fuselage,'M-205-72Q-172-68-117-64L140-65Q170-64 200-73Q199-60 183-55L127-50-117-51Q-169-58-205-72Z','s jet-dark');
path(cockpit,'M148-102Q171-100 185-89L178-85 151-89Z','s jet-glass');
path(cockpit,'M161-99L164-87M173-96L176-86','s n');
path(trim,'M43-96-40-82-155-16-112-20 25-67Z','s jet-shell');
path(trim,'M-155-16l-7-18 12-3 10 14-8 5Z','s rocket-shell');
path(trim,'M-139-20L-47-65 17-86M-185-80l46,8M119-102v38','s n');
for(const [x,y,scale] of [[-35,-56,1],[-94,-29,.91]])nacelle(trim,x,y,scale);

/* ---------- station tools ---------- */
/* 01 Observe: scanning arm and a log board */
const t1=stFront[0],scanG=G(t1);rect(scanG,-112,150,64,18);
const scan=arm(scanG,135,135);const laser=path(scanG,'','s n o'),spot=circ(scanG,0,0,4,'s f o');
rect(scan.hand,-20,-8,40,38,'s factory-tool',4);circ(scan.hand,0,10,10,'s o');circ(scan.hand,0,10,4,'s f');path(scan.hand,'M-7,30L-4,40H4L7,30Z');
const board1=G(stBack[0],{transform:'translate(-164,0)'});rect(board1,402,330,92,128);const logMarks=scanPoints.map((_,i)=>{path(board1,`M428,${348+i*19}H478`,'s n faint');return circ(board1,416,348+i*19,5)});
// Keep the entrance offset independent of each tool's SVG transform.
for(const [part,start] of [[backL,.22],[convL,.39],[prodL,.54],[frontL,.58],[board1,.62],[scanG,.68]]){
 part.classList.add("assembly-part");
 part.style.setProperty("--start",start);
}
/* 02 Frame: two hoists and two screw clamps */
function hoist(g,x){const c=path(g,'','s n'),tro=G(g);rect(tro,x-34,150,68,18);circ(tro,x-20,172,6);circ(tro,x+20,172,6);const hook=G(g);rect(hook,-58,0,116,10);return {c,hook,set(y,x2,live){c.setAttribute('d',`M${x-20},172L${x2-48},${y}M${x+20},172L${x2+48},${y}`);show(hook,live);rect0(hook,x2,y)}}}
function rect0(g,x,y){tr(g,x,y)}
const h1=hoist(stFront[1],-110),h2=hoist(stFront[1],RX);
path(h1.hook,'M-46,10L-58,46M46,10L56,26','s n');
function clampTool(g,side){
 const base=P(-100,0,side*255),post=G(g);
 rect(post,base[0]-12,P(0,130,side*255)[1],24,(side<0?872:706)-P(0,130,side*255)[1],'s',0);
 rect(post,base[0]-26,side<0?858:694,52,14);
 const rod=path(g,'','s'),thread=path(g,'','s n'),jaw=path(g,'','s f'),housing=G(g);const hq=P(-100,130,side*255);rect(housing,hq[0]-24,hq[1]-20,48,40,'s',4);const spin=wheel(housing,hq[0],hq[1],13);
 return u=>{
  const z=side*lerp(205,50,u),A=P(-100,130,side*255),B=P(-100,130,z);
  rod.setAttribute('d',capsule(A,B,8,8));
  let d='';const len=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let s=(u*90)%11;s<len-4;s+=11){const t=s/len,x=lerp(A[0],B[0],t),y=lerp(A[1],B[1],t);d+=`M${x-6},${y-4}L${x+6},${y+4}`}thread.setAttribute('d',d);
  jaw.setAttribute('d',poly([P(-122,158,z),P(-78,158,z),P(-78,148,z),P(-95,148,z),P(-95,112,z),P(-78,112,z),P(-78,102,z),P(-122,102,z),P(-122,112,z),P(-105,112,z),P(-105,148,z),P(-122,148,z)]));
  spin(side*u*540);
 };
}
const clampBack=clampTool(stBack[1],1),clampFront=clampTool(stFront[1],-1);
// Flank the Frame station with the two assembly tools from the reference.
for(const side of [-1,1]){
 const base=G(stBack[1],{transform:`translate(${side*620},0) scale(${-side*1.45},1.45)`});
 rect(base,-31,364,62,65);
 rect(base,-43,421,86,12);
 path(base,'M-18 364V341Q-80 305 -13 278L17 301V364Z');
 const tool=arm(base,116,85);
 tool.set([0,311],[124,242],-1);
 circ(base,0,311,20);circ(base,0,311,12);circ(base,0,311,5);
 path(tool.hand,'M9 -7L26 5L17 16L4 10Z','s f o');
 path(tool.hand,'M21 11L59 39','s n');
}
/* 03 Explore: turntable of routes and two effort gauges */
const car=G(stBack[2]);rect(car,-374,150,16,110,'s',0);
oval(car,-366,290,116,34);oval(car,-366,280,116,34);
const minis=[0,1,2].map(i=>{const g=G(car),card=rect(g,-31,-104,62,104,'s',5);
 const half=s=>poly(WINGS[i].map(([x,z])=>[x*.24+12,-50+s*(z-34)*.14]));const a=path(g,half(1)),b=path(g,half(-1));
 const t=el('text',{x:0,y:-84,'text-anchor':'middle'},g);t.textContent='ABC'[i];t.style.cssText='font:700 18px var(--font);fill:var(--ink)';return {g,card,p:a,b}});
const gauge=G(stBack[2]);rect(gauge,372,318,132,172,'s',4);
const bars=['People','Team'].map((n,i)=>{const x=390+i*68;rect(gauge,x,332,28,122,'s',2);const b=rect(gauge,x+4,400,20,50,'s f o',1);const t=el('text',{x:x+14,y:476,'text-anchor':'middle'},gauge);t.textContent=n;t.style.cssText='font:600 15px var(--font);fill:var(--ink)';return b});
/* 04 Prototype: two orange arms and a nose arm */
const t4b=stFront[3];
for(const [x,y] of [[-205,838]]){oval(t4b,x,y+22,46,12);rect(t4b,x-30,y-4,60,26,'s',2);oval(t4b,x,y-4,30,8)}
rect(t4b,96,150,70,18);rect(t4b,506,268,30,64);
const armN=arm(G(t4b),190,190,'o'),armF=arm(G(t4b),170,170,'o'),armNose=arm(G(t4b),150,140);
for(const a of [armN,armF]){rect(a.hand,-18,-9,36,12,'s o',3);path(a.hand,'M-14,-9V-20H-6V-9M6,-9V-20H14V-9','s o')}
rect(armNose.hand,-8,-24,14,48,'s',3);path(armNose.hand,'M-8,-18H-22M-8,18H-22','s n');
/* 05 Validate: hood, fan and airflow */
const hoodF=G(stFront[4]),airB=G(stBack[4]),airF=G(stFront[4]);
for(const x of [-462,462]){rect(hoodF,x-13,268,26,320,'s',0);circ(hoodF,x,300,4);circ(hoodF,x,556,4)}
path(hoodF,'M-475,268L-372,190H372L475,268V292L362,218H-362L-475,292Z');
for(let x=-300;x<=300;x+=75)path(hoodF,`M${x},218h46l-24,18h-46Z`);
const fan=G(airF);oval(fan,-428,420,30,104);oval(fan,-428,420,22,92);
const blades=[0,1,2,3].map(()=>path(fan,''));circ(fan,-428,420,9);
const flows=[262,300,338,430,474,518].map((y,i)=>{const p=path(airB,'','s n');p.setAttribute('stroke-dasharray','92 16');return {p,y}});
const plan=path(airF,'','s n dash'),real=path(airF,'','s n o'),depart=circ(airF,0,0,12,'s n o');real.style.strokeWidth=3;
const flowY=(x,y)=>y-(y<470?62:20)*Math.exp(-(((x+30)/190)**2));
/* 06 Release: exhaust deflector */
const pad=G(stFront[5]);rect(pad,RX-56,778,112,94,'s',4);for(let y=794;y<862;y+=14)path(pad,`M${RX-38},${y}H${RX+38}`,'s n');
const lamps=[RX-30,RX+30].map(x=>circ(pad,x,771,7));

/* ---------- station copy ---------- */
const INFO=[
 ['Observe','I follow the work until\nI find the workaround.'],
 ['Frame','I turn what I learn\ninto a problem we can solve.'],
 ['Explore','I sketch several routes\nand compare the trade-offs.'],
 ['Prototype','I build the interaction\nwe know least about.'],
 ['Validate','I watch people try it\nand see where they get stuck.'],
 ['Release','I check what ships\nand what still needs work.']];

const copies=INFO.map(([name,line],index)=>{
 const copy=document.createElement('div');
 copy.className='station-copy';
 copy.dataset.side=index%2?"left":"right";
 const heading=document.createElement('h2'),paragraph=document.createElement('p');
 heading.textContent=name;
 paragraph.textContent=line;
 copy.append(heading,paragraph);
 $('copies').appendChild(copy);
 return copy;
});

/* ---------- layout ---------- */

let scale,vbW,vbH,vx,vy,unit;
const anchor=.5;
function layout(){
 const W=svg.clientWidth,H=svg.clientHeight;
 if(!W||!H||root.offsetHeight<=H)return;
 scale=Math.min(W/(W<H?750:1300),H/1180);
 vbW=W/scale;vbH=H/scale;
 vy=872-vbH;
 unit=(root.offsetHeight-H)/TOTAL;
}
/* ---------- state from scroll ---------- */
const uu=[0,0,0,0,0,0];
function position(t){
 const i=Math.min(5,Math.floor(t/STEP)),r=t-i*STEP;
 return i<5&&r>D?i+ease(clamp((r-D)/M)):i;
}
function render(t,time){
 for(let i=0;i<6;i++)uu[i]=clamp((t-i*STEP)/(i===5?RELEASE:D*.93));
 const pos=position(t),px=pos*S,[u1,u2,u3,u4,u5,u6]=uu,idle=still?0:time/1000;
 /* camera follows the pallet, so the factory slides past it */
 vx=px-vbW*anchor;svg.setAttribute('viewBox',`${vx.toFixed(1)} ${vy.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
 tr(prod,px);
 /* drive train */
 const roll=px/18*57.3;
 for(const [x,w] of rollers)if(Math.abs(x-px)<vbW+200)w(roll);
 let d='',s='';for(let x=(px%46)-46*40;x<46*40;x+=46){const q=px+x;d+=`M${q},706v6`;s+=`M${q},706l92,-92`}
 ticks.setAttribute('d',d);slats.setAttribute('d',s);
 const turn=t*260+idle*25;
 for(const w of pulleys)w(turn);
 shaftDash[0].style.strokeDashoffset=-(t*220+idle*30);
 drives.forEach((g,i)=>{if(Math.abs(i-pos)<1.6){const a=turn+roll;g.a(a);g.b(a*.66);g.c(-a*.66);g.d(a*.66*1.2+14)}});
 for(let i=0;i<6;i++){const near=Math.abs(i-pos)<1.7;show(stBack[i],near);show(stFront[i],near)}

 /* 01 observe */
 {
  const sw=k(u1,.1,.82)*6,i=Math.min(5,Math.floor(sw)),ph=sw-i,done=u1>.82,on=u1>.08&&!done;
  const [x,y]=scanPoints[i],next=scanPoints[Math.min(scanPoints.length-1,i+1)];
  const hit=[-103+lerp(x,next[0],ph),DECK+lerp(y,next[1],ph)];
  const go=E(u1,0,.1),back=E(u1,.82,1),park=[-30,262];
  const head=[lerp(lerp(park[0],hit[0],go),park[0],back),lerp(lerp(park[1],hit[1]-100,go),park[1],back)];
  const headPos=scan.set([-80,168],head,1);
  laser.setAttribute('d',on?`M${headPos[0]},${headPos[1]+40}L${f(hit)}`:'');show(spot,on);set(spot,{cx:hit[0],cy:hit[1],r:4+Math.sin(idle*9)*1.2});
  logMarks.forEach((m,j)=>m.setAttribute('class','s '+(sw>=j+1?(j===3?'f o':'k'):'')));
 }
 /* 02 frame */
 const keel=E(u2,.08,.5),stk=E(u2,.16,.62),lift=E(u2,.68,.92);
 tr(tail,0,-80*E(u2,0,.1)*(1-keel));
 stack.style.display=u2>0||pos>.999?'':'none';tr(stack,u2>0?0:S-px,-150*(1-stk));
 h1.set(lerp(DECK-212-100*(1-keel),188,lift),-110,u2<.68);
 h2.set(lerp(DECK-300-150*(1-stk),188,lift),RX,u2<.68);
 const grip=E(u2,.4,.72)*(1-E(u2,.88,1));clampBack(grip);clampFront(grip);
 /* 03 explore */
 const m=E(u3,.24,.34)+E(u3,.5,.6);
 const sel=m;minis.forEach((mn,i)=>{const a=(i-sel)*2.094+1.5708,x=-366+Math.cos(a)*80,y=276+Math.sin(a)*22,act=Math.abs(i-sel)<.5;mn.g.setAttribute('transform',`translate(${x},${y}) scale(${act?1.05:.78})`);mn.g.style.opacity=act?1:.65;if(act)car.appendChild(mn.g);for(const e of [mn.card,mn.p,mn.b])e.setAttribute('class','s '+(act?'o':''))});
 const H1=[[.78,.34],[.46,.56],[.36,.82]],i0=Math.min(1,Math.floor(m)),mt=m-i0;
 bars.forEach((b,j)=>{const v=lerp(H1[i0][j],H1[i0+1][j],mt)*E(u3,.04,.18),h=Math.max(2,v*114);set(b,{y:450-h,height:h})});
 /* 04 prototype */
 const fit=E(u4,.22,.58),reach=E(u4,0,.2),away=E(u4,.64,.86),drop=E(u4,.34,.68);
 const offY=-55*(1-fit),offZ=55*(1-fit);
 const built=E(u4,.25,.78);
 fuselage.style.fillOpacity=.15+.85*built;
 tail.style.fillOpacity=.15+.85*built;
 cockpit.style.opacity=E(u4,.45,.7);
 wing.style.opacity=E(u3,.45,.72);
 wing.style.fillOpacity=.08+.92*built;
 tr(wing,0,offY);
 trim.style.opacity=E(u4,.66,.93);
 {
  const gn=P(-30,112+offY,-(150+offZ)),gf=P(-30,112+offY,150+offZ);
  const go=(rest,g)=>[lerp(lerp(rest[0],g[0],reach),rest[0],away),lerp(lerp(rest[1],g[1],reach),rest[1],away)];
  armN.set([-205,832],go([-400,650],[gn[0],gn[1]+12]),-1);
  armF.set([130,170],go([190,262],[gf[0],gf[1]+12]),1);
  const nh=[RX+56,DECK-316-150*(1-drop)];
  armNose.set([522,300],go([430,230],nh),1);
 }
 /* nose waits in the arm's reach at station 4, then rides the pallet */
 const hasNose=pos>2.0001;show(nose,hasNose);tr(nose,u4>0?0:3*S-px,-150*(1-drop));
 const hasFins=u4>.5;fins.forEach((g,i)=>{show(g,hasFins);tr(g,(i?1:-1)*46*(1-E(u4,.56,.8)),0)});show(finF,u4>.72);
 /* 05 validate */
 {
  const down=E(u5,0,.26)*(1-E(u5,.86,1)),hy=-560*(1-down);
  tr(hoodF,0,hy);show(hoodF,u5>0&&u5<1);
  const air=k(u5,.2,.34)*(1-k(u5,.82,.9));airB.style.opacity=airF.style.opacity=air;
  const spin=idle*11+u5*40;
  blades.forEach((b,i)=>{const a=spin+i*1.571,c=Math.cos(a),sn=Math.sin(a);b.setAttribute('d',`M-428,420Q${-428+c*23-sn*8},${420+sn*60+c*22} ${-428+c*19},${420+sn*86}Q${-428+c*4},${420+sn*60-c*22} -428,420Z`)});
  const curve=(y,extra)=>{let d='';for(let x=-398;x<=448;x+=14.1){d+=(d?'L':'M')+f([x,flowY(x,y)+(extra?extra(x):0)])}return d};
  flows.forEach((fl,i)=>{fl.p.setAttribute('d',curve(fl.y));fl.p.style.strokeDashoffset=-(idle*120+u5*600+i*30)});
  const amt=E(u5,.36,.62),dev=x=>x<92?0:amt*(clamp((x-92)/220)*56+Math.sin((x-92)/24-idle*7)*13*clamp((x-92)/120));
  plan.setAttribute('d',curve(372));real.setAttribute('d',curve(372,dev));const departY=flowY(92,372);
  set(depart,{cx:92,cy:departY,r:12+Math.sin(idle*5)*2.5});show(depart,u5>.5);
 }
 /* 06 release */
 const open=E(u6,0,.14),liftoff=k(u6,.12,.49),deploy=E(u6,.35,.58);
 const takeoffEnd=.94, rollStart=.56, climbStart=.76;
 const rocketUp=Math.max(680,DECK-vy+130)*liftoff**1.65;
 beams.forEach(([L,R],i)=>{const o=i===5?open:0;tr(L,-290*o);tr(R,290*o);L.style.opacity=R.style.opacity=1});
 const jetX=t=>-103+(vbW*.5+405)*k(t,rollStart,takeoffEnd)**2;
 const jetLift=t=>Math.max(vbH*.5,250)*k(t,climbStart,takeoffEnd)**1.35;
 const jetY=DECK+15*deploy-jetLift(u6);
 const pitch=-17*E(u6,.73,.86)+5*E(u6,.86,.94);
 show(jet,u6<takeoffEnd);
 tr(jet,jetX(u6),jetY,` rotate(${pitch.toFixed(2)} -82 0)`);
 const retract=E(u6,.8,.88);
 tr(gearSet,0,-19*retract);
 gearSet.style.opacity=E(u4,.55,.85)*(1-retract);
 show(jetSmoke,u6>rollStart);
 if(u6>rollStart)wake.forEach((puff,i)=>{
  const born=lerp(rollStart,.92,i/(wake.length-1));
  const age=k(u6,born,born+.23),lane=i%4;
  const radius=10+age*(36+lane*6);
  const drift=Math.sin(i*2.4+idle*1.6)*age*20;
  const x=jetX(born)-100-lane*31-age*145;
  const y=DECK+15-jetLift(born)-20-lane*13+age*26+drift;
  set(puff,{cx:x,cy:y,rx:radius*(1+age*.8),ry:radius*.68});
  puff.style.opacity=k(u6,born,born+.035)*(1-age)**1.35;
 });
 const blackout=handoff?E(u6,takeoffEnd,.985):0;
 world.style.opacity=1-blackout;
 world.style.translate="0 "+(blackout*65)+"%";
 root.style.setProperty('--factory-dark',E(u6,.66,.89));
 root.style.setProperty('--factory-copy',1-blackout);
 for(const g of rocketParts)if(u6>0||g===engine||g===stage1||g===finF)tr(g,0,-rocketUp);
 for(const g of [backL,convL,stand,standF,pad,slab,palletSupports])g.style.opacity=1-deploy;
 runway.style.opacity=deploy;
 runwayMarks.style.opacity=E(u6,.46,.58);
 const runwayTop=lerp(614,551,deploy);
 runwaySurface.setAttribute('d',`M${X0},706L${X0+92},${runwayTop}H${X1+92}L${X1},706Z`);
 runwayApron.setAttribute('d',`M${X0},706H${X1}V${lerp(706,872,deploy)}H${X0}Z`);
 {
  const fire=k(u6,.06,.16)*(1-k(u6,.47,.63));show(flameG,fire>0);
  const base=DECK-8-rocketUp,len=(46+72*liftoff+Math.sin(idle*31)*7)*fire,room=Math.max(8,Math.min(len,DECK-base+8));
  flame.setAttribute('d',`M${RX-18},${base}Q${RX-24},${base+room*.45} ${RX},${base+room}Q${RX+24},${base+room*.45} ${RX+18},${base}Z`);
  flame2.setAttribute('d',`M${RX-7},${base}Q${RX-9},${base+room*.25} ${RX},${base+room*.55}Q${RX+9},${base+room*.25} ${RX+7},${base}Z`);
  smoke.forEach((c,i)=>{const life=((i/16)+idle*.35+u6*1.5)%1,side=i%2?1:-1,y=Math.min(DECK-6,base+30+life*(rocketUp+60)),spread=life*life*(y>DECK-40?170:54);set(c,{cx:RX+side*(6+spread*(.4+(i%5)/6)),cy:y,r:(6+life*26)*fire});c.style.opacity=(1-life)*fire*.7});
  lamps.forEach((c,i)=>c.setAttribute('class','s '+(u6>.05&&(still||Math.floor(idle*3+i)%2)?'f o':'')));
 }
 /* copy slides with the line */
 copies.forEach((s,i)=>{const dist=pos-i,o=1-E(Math.abs(dist),.32,.5);s.style.setProperty('--copy-opacity',o);s.style.visibility=o?'visible':'hidden'});

}
/* ---------- scrolling ---------- */
let cur=0,last=performance.now(),inView=false;
let raf=0;
const maxY=()=>TOTAL*unit;
const localY=()=>Math.max(0,Math.min(maxY(),-root.getBoundingClientRect().top));
const controller=new AbortController();
function scheduleFrame(){
 if(!raf&&unit)raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=0;
 const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
 const target=Math.min(TOTAL,localY()/unit);
 cur=still?target:cur+(target-cur)*(1-Math.exp(-dt*9));
 if(Math.abs(target-cur)<.0005)cur=target;
 render(cur,now);

 if(inView)scheduleFrame();
}
const resize=new ResizeObserver(layout);
resize.observe(svg);
// A hash jump can enter the workflow before its intersection callback runs.
function wakeOnScroll(){
 if(raf)return;
 const {top,bottom}=root.getBoundingClientRect();
 if(top>=innerHeight||bottom<=0)return;
 inView=true;
 layout();
 if(unit){cur=localY()/unit;scheduleFrame()}
}
addEventListener('scroll',wakeOnScroll,{signal:controller.signal,passive:true});
const observer=new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting;
 if(inView)wakeOnScroll();
 else{
  cancelAnimationFrame(raf);raf=0;
 }
});
observer.observe(root);
return ()=>{
 controller.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(raf);
 svg.replaceChildren();$('copies').replaceChildren();
};
}
