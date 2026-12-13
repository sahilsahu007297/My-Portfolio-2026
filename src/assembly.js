export function mountLine(root){

const NS='http://www.w3.org/2000/svg',$=id=>root.querySelector('#'+id),svg=$('svg');
const S=1600,DECK=610,D=1.5,M=1,STEP=D+M,TOTAL=6*D+5*M;
const clamp=t=>t<0?0:t>1?1:t,lerp=(a,b,t)=>a+(b-a)*t,k=(u,a,b)=>clamp((u-a)/(b-a));
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,E=(u,a,b)=>ease(k(u,a,b));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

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
function box3(g,x0,x1,y0,y1,z0,z1){
 path(g,poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)]));
 path(g,poly([P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0)]));
 path(g,poly([P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0)]));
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
const defs=el('defs',{},svg),grad=el('linearGradient',{id:'metal',x1:0,y1:0,x2:0,y2:1},defs);
for(const [o,c] of [[0,'#ffffff'],[.6,'#f4f2ef'],[1,'#d8d4cf']])el('stop',{offset:o,'stop-color':c},grad);
const clip=el('clipPath',{id:'skinclip'},defs),clipR=el('rect',{x:-420,y:200,width:0,height:500},clip);
const world=G(svg);
const backL=G(world),convL=G(world),stBack=[],prodL=G(world),frontL=G(world),stFront=[],callL=G(world);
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
path(belt,`M${X0},706L${X0+92},614H${X1+92}L${X1},706Z`);
const slats=path(belt,'','s n faint');
path(belt,`M${X0},706H${X1}V762H${X0}Z`);
path(belt,`M${X0},712H${X1}M${X0},756H${X1}`,'s n');
const rollers=[];
for(let x=X0+40;x<X1;x+=130){const w=wheel(convL,x,734,18);rollers.push([x,w])}
const ticks=path(convL,'','s n');
for(let x=X0+170;x<X1;x+=520){path(convL,`M${x-10},762V872M${x+10},762V872M${x-10},800L${x+10},830M${x+10},800L${x-10},830`,'s n')}
const drives=[];
for(let i=0;i<6;i++){
 const g=G(convL,{transform:`translate(${i*S},0)`}),cx=-380;
 rect(g,cx-42,782,190,86);
 path(g,`M${cx-28},816L${cx-18},734M${cx+28},816L${cx+18},734`,'s n');
 const a=wheel(g,cx,734,18),b=wheel(g,cx,822,28),c=gear(g,cx+58,822,27,12),d=gear(g,cx+112,822,23,10);
 drives.push({a,b,c,d});
}

/* ---------- the product on its pallet ---------- */
const prod=G(prodL);
const slab=G(prod);
for(const x of [-340,-40,260])box3(slab,x,x+80,-50,-34,-118,118);
box3(slab,-390,390,-34,0,-130,130);
for(let x=-355;x<=355;x+=64.5){const q=P(x,-17,-130);circ(slab,q[0],q[1],8)}
for(const z of [-100,-50,0,50,100])for(let x=-360;x<=360;x+=48){const q=P(x,0,z);oval(slab,q[0],q[1],4,2.6)}

/* wings: three routes share one point layout so they can morph */
const N=14;
function planform(fn){const lead=[],trail=[];for(let i=0;i<N;i++){const t=i/(N-1),[xl,xt,z]=fn(t);lead.push([xl,z]);trail.push([xt,z])}return lead.concat(trail.reverse())}
const WINGS=[
 planform(t=>[36-130*t,-66-80*t-(1-t)*4,34+226*t]),
 planform(t=>[26-4*t,-72+4*t,34+196*t]),
 planform(t=>{const c=98*Math.sqrt(1-.93*t*t),xl=22-30*t-(98-c)*.3;return [xl,xl-c,34+266*t]})
];
const mixW=m=>{const i=Math.min(1,Math.floor(m)),t=ease(clamp(m-i));return WINGS[i].map((p,j)=>[lerp(p[0],WINGS[i+1][j][0],t),lerp(p[1],WINGS[i+1][j][1],t)])};
function mkWing(g){const under=path(g,'','s metal'),top=path(g,'','s metal'),ribs=path(g,'','s n');return {under,top,ribs}}
function setWing(w,pl,side,dy,dz){
 const at=(p,h)=>P(p[0],h+dy,side*(p[1]+dz));
 w.under.setAttribute('d',poly(pl.map(p=>at(p,118))));
 w.top.setAttribute('d',poly(pl.map(p=>at(p,126))));
 let d='';for(const i of [3,6,9])d+=line([at(pl[i],126),at(pl[2*N-1-i],126)]);w.ribs.setAttribute('d',d);
}
/* cradle: forked support that holds a wing until the arms take it */
function cradle(g,z){const c=G(g);box3(c,-52,-6,0,9,z-14,z+14);box3(c,-37,-21,9,60,z-6,z+6);const jaw=G(c);box3(jaw,-52,-6,60,69,z-7,z+7);return jaw}
const farCr=G(prod),farCradle=cradle(farCr,112);
const farW=G(prod),wingF=mkWing(farW);
/* rocket fin behind the body */
const finBack=G(prod);
/* fuselage */
const PROF=[[-330,7],[-250,22],[-175,33],[-100,47],[-30,58],[35,54],[80,38],[108,11]];
const RIBS=PROF.slice(1,7);
const posts=G(prod);
for(const x of [-190,30]){box3(posts,x-30,x+30,0,10,-26,26);box3(posts,x-11,x+11,10,38,-11,11)}
box3(posts,-276,104,38,52,-13,13);
for(let x=-255;x<=85;x+=34){const q=P(x,45,-13);circ(posts,q[0],q[1],3)}
/* a longeron is a bar: an ink stroke with a paper stroke inside it */
function bar(g,pts,heavy){const d=line(pts);path(g,d,'bo'+(heavy?' hv':''));path(g,d,'bi'+(heavy?' hv':''))}
const along=(t,m=.94)=>{const pts=[];for(let i=0;i<PROF.length-1;i++)for(let j=0;j<6;j++){const p0=PROF[Math.max(0,i-1)],p1=PROF[i],p2=PROF[i+1],p3=PROF[Math.min(PROF.length-1,i+2)],q=j/6,
 cr=(a,b,c,d)=>.5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q),x=lerp(p1[0],p2[0],q),r=cr(p0[1],p1[1],p2[1],p3[1])*m;pts.push(P(x-4,130+r*Math.cos(t),r*Math.sin(t)))}
 pts.push(P(PROF[7][0]-4,130+PROF[7][1]*m*Math.cos(t),PROF[7][1]*m*Math.sin(t)));return pts};
const spineBack=G(prod);
bar(spineBack,along(1.571));bar(spineBack,along(3.1416));
const ringPts=(x,r,n=48)=>Array.from({length:n+1},(_,i)=>{const t=6.2832*i/n;return P(x,130+r*Math.cos(t),r*Math.sin(t))});
const ribsG=G(prod),ribEls=RIBS.map(([x,r])=>{
 const g=G(ribsG),hole=r>30?.68:.56,face=dx=>line(ringPts(x+dx,r))+'Z'+line(ringPts(x+dx,r*hole))+'Z';
 for(const dx of [-11,0])path(g,face(dx)).setAttribute('fill-rule','evenodd');
 for(const t of [.4,3.54]){const a=P(x-11,130+r*Math.cos(t),r*Math.sin(t)),b=P(x,130+r*Math.cos(t),r*Math.sin(t));path(g,line([a,b]),'s n')}
 const n=r>40?8:r>28?6:4;for(let i=0;i<n;i++){const t=6.2832*(i+.5)/n,m=r*(1+hole)/2,q=P(x,130+m*Math.cos(t),m*Math.sin(t));circ(g,q[0],q[1],r>40?3:2.2)}
 const tr_=path(g,line(ringPts(x,r)),'s n o');tr_.setAttribute('pathLength',100);tr_.style.strokeWidth=3;return tr_});
/* the workaround: a strip of tape someone added to a frame */
const patch=G(prod);{const [x,r]=RIBS[3];path(patch,poly([P(x-22,130+r+3,-6),P(x+16,130+r+10,-6),P(x+20,130+r-7,-6),P(x-18,130+r-14,-6)]),'s o');path(patch,line([P(x-15,130+r-8,-6),P(x+12,130+r+6,-6)]),'s n o')}
/* one saddle holds each frame on the rail; they let go at release */
const saddles=G(prod);
for(const [x,r] of RIBS){const low=130-r*1.085,[cx,cy]=P(x-5,low);box3(saddles,x-8,x-2,52,low-7,-4,4);
 path(saddles,`M${cx-15},${cy-6}L${cx-8},${cy-1}H${cx+8}L${cx+15},${cy-6}V${cy+8}H${cx-15}Z`)}
const spine=G(prod);
bar(spine,along(-1.571),true);bar(spine,along(.12),true);
/* cockpit bows and nose block */
{const top=(x,h,z)=>P(x,h,z);
 bar(spine,[top(-24,184,-16),top(-4,204,-10),top(26,212,-8),top(56,201,-10),top(80,166,-14)]);
 bar(spine,[top(26,212,-8),top(32,190,-44)]);
 const a=P(80,130+40,8),b=P(80,130-40,-8),t=P(132,130,0);
 path(spine,`M${f(a)}Q${f(P(124,162,0))} ${f(t)}Q${f(P(124,98,0))} ${f(b)}Q${f(P(96,130,-20))} ${f(a)}Z`);
 path(spine,`M${f(a)}Q${f(P(66,130,20))} ${f(b)}`,'s n');circ(spine,...P(110,130,-10),4)}
const skin=G(prod,{'clip-path':'url(#skinclip)'});
{
 const up=PROF.map(([x,r])=>P(x+r*.19,130+r*.92,r*.39)),lo=PROF.map(([x,r])=>P(x-r*.19,130-r*.92,-r*.39)).reverse();
 const pts=up.concat([P(118,130,0)],lo);
 let d='M'+f(pts[0]);for(let i=0;i<pts.length;i++){const a=pts[(i-1+pts.length)%pts.length],b=pts[i],c=pts[(i+1)%pts.length],e=pts[(i+2)%pts.length];d+=`C${f([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6])} ${f([c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6])} ${f(c)}`}
 path(skin,d+'Z','s metal');
 const cy=P(0,130,0)[1];
 path(skin,`M-10,${cy-54}C8,${cy-82} 62,${cy-74} 82,${cy-37}C50,${cy-30} 14,${cy-35} -10,${cy-54}Z`);
 path(skin,`M28,${cy-70}L38,${cy-33}`,'s n');
 path(skin,line([P(-318,130,-6),P(-200,126,-20),P(-60,120,-44),P(40,120,-42),P(100,128,-12)]),'s n o');
}
const tail=G(prod);
function plane(g,side){
 const half=h=>poly([P(-290,h,0),P(-306,h,side*46),P(-316,h,side*82),P(-328,h,side*90),P(-341,h,side*84),P(-352,h,0)]);
 path(g,half(238),'s metal');path(g,half(245),'s metal');path(g,line([P(-330,245,side*4),P(-331,245,side*80)]),'s n');
}
plane(tail,1);
path(tail,poly([P(-332,134),P(-343,236),P(-338,243),P(-306,243),P(-296,236),P(-244,144)]),'s metal');
const finCuts=G(tail);
path(finCuts,poly([P(-320,150),P(-323,184),P(-292,184),P(-268,150)]));
path(finCuts,poly([P(-325,194),P(-328,228),P(-314,228),P(-294,194)]));
path(tail,line([P(-326,140),P(-334,234)]),'s n');
plane(tail,-1);
/* rocket */
const RX=270;
function cyl(g,y0,y1,r0,r1=r0,x=RX){
 const b=DECK-y0,t=DECK-y1,q=r0*.28,p=r1*.28;
 path(g,`M${x-r1},${t}L${x-r0},${b}A${r0},${q} 0 0 0 ${x+r0},${b}L${x+r1},${t}A${r1},${p} 0 0 0 ${x-r1},${t}Z`,'s metal');
 oval(g,x,t,r1,p,'s metal');
}
const stand=G(prod);
for(const [x,z] of [[-58,34],[58,34]])box3(stand,RX+x-7,RX+x+7,0,44,z-7,z+7);
const engine=G(prod);cyl(engine,8,30,28,20);
const stage1=G(prod);cyl(stage1,30,112,34);
const stack=G(prod);cyl(stack,112,200,34);cyl(stack,200,286,34);oval(stack,RX,DECK-240,9,9);
const fins=[-1,1].map(s=>{const g=G(prod);path(g,poly([[RX+s*34,DECK-118],[RX+s*68,DECK-48],[RX+s*68,DECK-18],[RX+s*34,DECK-36]]),'s metal');return g});
const finF=G(prod);path(finF,poly([[RX-4,DECK-106],[RX+4,DECK-106],[RX+6,DECK-24],[RX-6,DECK-24]]),'s metal');
const standF=G(prod);
for(const x of [-52,52]){box3(standF,RX+x-15,RX+x+15,0,8,-52,-28);box3(standF,RX+x-7,RX+x+7,8,44,-47,-33)}
const nose=G(prod);
{const b=DECK-286;path(nose,`M${RX-34},${b}C${RX-34},${b-44} ${RX-14},${b-84} ${RX},${b-96}C${RX+14},${b-84} ${RX+34},${b-44} ${RX+34},${b}A34,9.5 0 0 1 ${RX-34},${b}Z`,'s metal');path(nose,`M${RX-29},${b-34}Q${RX},${b-24} ${RX+29},${b-34}`,'s n')}
const nearCr=G(prod),nearCradle=cradle(nearCr,-112);
const nearW=G(prod),wingN=mkWing(nearW);
/* parts that leave the pallet at release travel in these groups */
const gliderParts=[farW,skin,tail,nearW,ribsG,spine,spineBack],rocketParts=[engine,stage1,stack,...fins,finF,nose,finBack];
const flameG=G(prod),smoke=Array.from({length:16},()=>circ(flameG,0,0,8,'s faint')),flame=path(flameG,'','s o'),flame2=path(flameG,'','s f o');
prod.insertBefore(flameG,engine);

/* ---------- station tools ---------- */
/* 01 Observe: scanning arm and a log board */
const t1=stFront[0],scanG=G(t1);rect(scanG,-112,150,64,18);
const scan=arm(scanG,135,135);const laser=path(scanG,'','s n o'),spot=circ(scanG,0,0,4,'s f o');
rect(scan.hand,-20,-8,40,38,'s',4);circ(scan.hand,0,10,10,'s o');circ(scan.hand,0,10,4);path(scan.hand,'M-7,30L-4,40H4L7,30Z');
const logG=G(stBack[0]);rect(logG,-488,610-250,0,0);
const board1=G(stBack[0]);rect(board1,402,330,92,128);const logMarks=RIBS.map((_,i)=>{path(board1,`M428,${348+i*19}H478`,'s n faint');return circ(board1,416,348+i*19,5)});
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
const hoodB=G(stBack[4]),hoodF=G(stFront[4]),airB=G(stBack[4]),airF=G(stFront[4]);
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

/* ---------- station copy and track ---------- */
const INFO=[
 ['Observe','I follow the work until I find the workaround.','A scanner walks the frame one rib at a time and stops at the strip of tape someone added.'],
 ['Frame','I decide which constraint the design has to solve.','The keel drops in, the rocket body stacks, and two screw clamps close on one rib.'],
 ['Explore','I compare what each route asks of people and the team.','Three wing shapes take turns. The gauges show what each one costs.'],
 ['Prototype','I build the part that carries the most uncertainty.','Orange arms fit the wing roots, the skin closes and the nose seats.'],
 ['Validate','I watch where the real behavior departs from the plan.','A wind tunnel lowers over the line. The dashed path is the plan and the orange one is what happens.'],
 ['Release','I follow what changes after the product goes live.','The clamps open, the glider takes off and the rocket launches.']];

const copies=INFO.map(([name,line],i)=>{
 const copy=document.createElement('div');
 copy.className='station-copy';
 copy.innerHTML=`<p>How I work <span>/ &nbsp; 0${i+1} of 06</span></p><h2 style="--letters:${name.length}">${name}</h2><div>${line}</div>`;
 $('copies').appendChild(copy);
 return copy;
});
const items=INFO.map(([n],i)=>{const li=document.createElement('li');li.innerHTML=`<button aria-label="Station ${i+1}, ${n}"><i></i><span>${n}</span></button>`;li.firstChild.onclick=()=>goTo(i);$('track').appendChild(li);return li});

/* ---------- layout ---------- */

let scale,vbW,vbH,vx,vy,unit;
const anchor=.5;
function layout(){
 const W=svg.clientWidth,H=svg.clientHeight;
 scale=Math.min(W/(W<H?1080:1580),H/900);
 vbW=W/scale;vbH=H/scale;
 vy=734-vbH*.695;
 for(const [n,w] of [['bi',4.6],['bih',7]]){
   svg.style.setProperty('--'+n,w+'px');
   svg.style.setProperty('--'+n.replace('i','o'),(w+2.7/scale)+'px');
 }
 unit=(root.offsetHeight-H)/TOTAL;
}
/* ---------- state from scroll ---------- */
const uu=[0,0,0,0,0,0];let departY=360,gliderAt=[0,480],rocketUp=0;
function position(t){
 const i=Math.min(5,Math.floor(t/STEP)),r=t-i*STEP;
 return i<5&&r>D?i+ease(clamp((r-D)/M)):i;
}
function render(t,time){
 for(let i=0;i<6;i++)uu[i]=clamp((t-i*STEP)/(i===5?D:D*.93));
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
  const [x,r]=RIBS[i],a=lerp(-1.25,1.25,ph),hit=P(x+2,130+r*Math.cos(a),r*Math.sin(a));
  const prev=RIBS[Math.max(0,i-1)],travel=E(ph,0,.3);
  const hx=lerp(i?prev[0]:x,x,travel)+8,hy=P(0,130+lerp(i?prev[1]:r,r,travel))[1]-78;
  const go=E(u1,0,.1),back=E(u1,.82,1),park=[-30,262];
  const head=[lerp(lerp(park[0],hx,go),park[0],back),lerp(lerp(park[1],hy,go),park[1],back)];
  const headPos=scan.set([-80,168],head,1);
  laser.setAttribute('d',on?`M${headPos[0]},${headPos[1]+40}L${f(hit)}`:'');show(spot,on);set(spot,{cx:hit[0],cy:hit[1],r:4+Math.sin(idle*9)*1.2});
  ribEls.forEach((e,j)=>{const v=clamp(sw-j);e.style.strokeDasharray=`${v*100} 100`;e.style.opacity=v<=0?0:u2>0?1-k(u2,0,.25):1});
  logMarks.forEach((m,j)=>m.setAttribute('class','s '+(sw>=j+1?(j===3?'f o':'k'):'')));
 }
 const found=k(u1,.56,.62)*(1-k(u2,.55,.65));patch.style.opacity=found;
 /* 02 frame */
 const keel=E(u2,.08,.5),stk=E(u2,.16,.62),lift=E(u2,.68,.92);
 for(const g of [spineBack,spine]){show(g,u2>0||pos>.999);tr(g,u2>0?0:S-px,-100*(1-keel))}
 stack.style.display=u2>0||pos>.999?'':'none';tr(stack,u2>0?0:S-px,-150*(1-stk));
 h1.set(lerp(DECK-212-100*(1-keel),188,lift),-110,u2<.68);
 h2.set(lerp(DECK-300-150*(1-stk),188,lift),RX,u2<.68);
 const grip=E(u2,.4,.72)*(1-E(u2,.88,1));clampBack(grip);clampFront(grip);
 /* 03 explore */
 const m=E(u3,.24,.34)+E(u3,.5,.6),solid=E(u3,.72,.86);
 const sel=m;minis.forEach((mn,i)=>{const a=(i-sel)*2.094+1.5708,x=-366+Math.cos(a)*80,y=276+Math.sin(a)*22,act=Math.abs(i-sel)<.5;mn.g.setAttribute('transform',`translate(${x},${y}) scale(${act?1.05:.78})`);mn.g.style.opacity=act?1:.65;if(act)car.appendChild(mn.g);for(const e of [mn.card,mn.p,mn.b])e.setAttribute('class','s '+(act?'o':''))});
 const H1=[[.78,.34],[.46,.56],[.36,.82]],i0=Math.min(1,Math.floor(m)),mt=m-i0;
 bars.forEach((b,j)=>{const v=lerp(H1[i0][j],H1[i0+1][j],mt)*E(u3,.04,.18),h=Math.max(2,v*114);set(b,{y:450-h,height:h})});
 /* 04 prototype */
 const fit=E(u4,.22,.58),reach=E(u4,0,.2),away=E(u4,.64,.86),drop=E(u4,.34,.68);
 const offY=-55*(1-fit),offZ=55*(1-fit);
 const visW=u3>.04,pl=u4>0||u3>=1?WINGS[2]:mixW(m);
 for(const [w,g,side] of [[wingF,farW,1],[wingN,nearW,-1]]){
  show(g,visW);if(visW)setWing(w,pl,side,offY,offZ);
  const trial=u4<=0&&solid<1;for(const e of [w.under,w.top,w.ribs]){e.classList.toggle('o',trial);e.classList.toggle('dash',trial);e.style.fill=trial?'none':''}
  w.under.style.opacity=trial?0:1;
 }
 const cup=visW||(pos>1.999&&u3>=0&&pos>=2);for(const g of [farCr,nearCr])show(g,cup||pos>1.5);
 tr(farCradle,0,u4>0?E(u4,.6,.75)*14:0);tr(nearCradle,0,u4>0?E(u4,.6,.75)*14:0);
 clipR.setAttribute('width',420*0+560*E(u4,.56,.86));show(skin,u4>.56);
 for(const g of [ribsG,spine,spineBack,patch,saddles])g.style.visibility=g!==saddles&&u4>.86?'hidden':'';show(finCuts,u4<.7);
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
  plan.setAttribute('d',curve(372));real.setAttribute('d',curve(372,dev));departY=flowY(92,372);
  set(depart,{cx:92,cy:departY,r:12+Math.sin(idle*5)*2.5});show(depart,u5>.5);
 }
 /* 06 release */
 const open=E(u6,.02,.22),go=k(u6,.24,.95),gl=ease(go),rk=clamp((u6-.3)/.66);
 beams.forEach(([L,R],i)=>{const o=i===5?open:0;tr(L,-290*o);tr(R,290*o);L.style.opacity=R.style.opacity=1});
 const gdx=-30*gl,gdy=-270*gl+(u6>.95&&!still?Math.sin(idle*1.6)*5:0),bank=-9*Math.sin(gl*Math.PI*.62);
 show(tail,u2>0||pos>.999);
 for(const g of gliderParts){if(g===spine||g===spineBack)continue;if(g===tail&&u6<=0){tr(g,u2>0?0:S-px,-100*(1-keel));continue}tr(g,gdx,gdy,` rotate(${bank.toFixed(2)} -110 480)`)}
 gliderAt=[-110+gdx,480+gdy];
 rocketUp=172*rk*rk;
 for(const g of rocketParts){if(g===stack){if(u6>0)tr(g,0,-rocketUp);continue}if(g===nose){if(u6>0)tr(g,0,-rocketUp);continue}if(g===fins[0]||g===fins[1]){if(u6>0)tr(g,0,-rocketUp);continue}tr(g,0,-rocketUp)}
 tr(saddles,0,open*7);
 prod.classList.toggle('lit',u6>.18);
 {
  const fire=k(u6,.24,.34);show(flameG,fire>0);
  const base=DECK-8-rocketUp,len=(46+46*rk+Math.sin(idle*31)*7)*fire,room=Math.max(8,Math.min(len,DECK-base+8));
  flame.setAttribute('d',`M${RX-18},${base}Q${RX-24},${base+room*.45} ${RX},${base+room}Q${RX+24},${base+room*.45} ${RX+18},${base}Z`);
  flame2.setAttribute('d',`M${RX-7},${base}Q${RX-9},${base+room*.25} ${RX},${base+room*.55}Q${RX+9},${base+room*.25} ${RX+7},${base}Z`);
  smoke.forEach((c,i)=>{const life=((i/16)+idle*.35+u6*1.5)%1,side=i%2?1:-1,y=Math.min(DECK-6,base+30+life*(rocketUp+60)),spread=life*life*(y>DECK-40?170:54);set(c,{cx:RX+side*(6+spread*(.4+(i%5)/6)),cy:y,r:(6+life*26)*fire});c.style.opacity=(1-life)*fire});
  lamps.forEach((c,i)=>c.setAttribute('class','s '+(u6>.05&&(still||Math.floor(idle*3+i)%2)?'f o':'')));
 }
 /* copy slides with the line */
 copies.forEach((s,i)=>{const dist=pos-i,o=clamp(1-Math.abs(dist)*2.4);s.style.opacity=o;s.style.visibility=o?'visible':'hidden';s.style.transform=`translateX(${(still?0:-dist*110).toFixed(1)}px)`});
 const at=Math.round(pos);items.forEach((li,i)=>{li.className=i===at?'on':i<at?'done':'';li.firstChild.setAttribute('aria-current',i===at?'step':'false')});

 root.style.setProperty('--turn',turn+'deg');
}
/* ---------- scrolling ---------- */
let cur=0,last=performance.now(),auto=false,tween=null;
const maxY=()=>TOTAL*unit;
const localY=()=>Math.max(0,Math.min(maxY(),-root.getBoundingClientRect().top));
const jump=y=>window.scrollTo({top:scrollY+root.getBoundingClientRect().top+y,behavior:'instant'});
function setAuto(v){auto=v;$('run').dataset.playing=v;$('run').textContent=v?'Pause':'Run line'}
function stop(){tween=null;setAuto(false)}
let autoY=0;
function goTo(i){
 stop();const y1=Math.min(maxY(),(i===5?TOTAL:i*STEP+D*.79)*unit),y0=localY();
 if(still){jump(y1);return}
 tween={y0,y1,t:0,dur:Math.min(3200,Math.max(900,Math.abs(y1-y0)/unit*520))};
}
$('run').onclick=()=>{if(auto){stop();return}tween=null;if(localY()>maxY()-4){jump(0);cur=0}autoY=localY();setAuto(true)};

const controller=new AbortController();
for(const name of ['wheel','touchstart','keydown'])addEventListener(name,stop,{signal:controller.signal,passive:true});
let raf;
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(auto){autoY=Math.min(maxY(),autoY+dt*unit*.62);jump(autoY);if(autoY>=maxY())setAuto(false)}
 if(tween){tween.t+=dt*1000;const q=clamp(tween.t/tween.dur);jump(lerp(tween.y0,tween.y1,q<.5?2*q*q:1-(-2*q+2)**2/2));if(q>=1)tween=null}
 const target=Math.min(TOTAL,localY()/unit);
 cur=still?target:cur+(target-cur)*(1-Math.exp(-dt*9));
 if(Math.abs(target-cur)<.0005)cur=target;
 render(cur,now);

 raf=requestAnimationFrame(frame);
}
const resize=new ResizeObserver(layout);
resize.observe(svg);
const observer=new IntersectionObserver(([entry])=>{
 cancelAnimationFrame(raf);
 if(entry.isIntersecting){layout();cur=localY()/unit;raf=requestAnimationFrame(frame)}
 else stop();
});
observer.observe(root);
return ()=>{
 controller.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(raf);
 svg.replaceChildren();$('copies').replaceChildren();$('track').replaceChildren();
 $('run').onclick=null;
};
}
