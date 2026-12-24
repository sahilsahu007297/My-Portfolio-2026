// Isometric geometry adapted from the supplied project-scene.html.
const C=Math.cos(Math.PI/6),S=.5;
const P=(x,y,z)=>[(x-y)*C,(x+y)*S-z];
const f1=v=>v.toFixed(1);
const pts=a=>a.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const inout=value=>value*value*(3-2*value);

/* Paper model tones: [top, left, right, edge]. */
const BASE=['#f5f5ef','#e6e7de','#f7f7f1','#747974'];
const BODY=['#fafaf5','#eeefe8','#dfe2d8','#252c28'];
const LIT =['#fffefa','#f0f1e9','#e3e7dc','#3e4540'];
let ACC=['#fffefa','#f0f1e9','#e3e7dc','#697817'];
const INK='#252c28',FAINT='#747974',WHITE='#3e4540';

let parts, anchors, level;

// Preserve the reference geometry while Scroll controls each part's lift and reveal.
function part(markup) {
  parts.push(`<g class="workline-part" style="--part:${parts.length};--level:${level}">${markup}</g>`);
}

function layer(height, draw) {
  const previous = level;
  level = height;
  draw();
  level = previous;
}

function label(x, y, z) {
  anchors.push({ point: P(x, y, z), level });
}

const poly=(a,fill,edge,w=1)=>`<polygon pathLength="1" points="${pts(a)}" fill="${fill}" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`;
const stroke=(a,c=INK,w=1,dash)=>`<path ${dash?`stroke-dasharray="${dash}"`:'pathLength="1"'} d="M${a.map(p=>{const q=P(...p);return f1(q[0])+' '+f1(q[1])}).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(p,r,c=INK,fill)=>{const q=P(...p);return `<circle pathLength="1" cx="${f1(q[0])}" cy="${f1(q[1])}" r="${r}" fill="${fill||c}" stroke="${c}" stroke-width="1"/>`};

function boxS(x,y,z,w,d,h,c=BODY){
  return poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[1],c[3])+
   poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],c[2],c[3])+
   poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[0],c[3]);
}
function box(...a){part(boxS(...a));}
/* box with inset bevel and corner screws */
function slab(x,y,z,w,d,h,c=BODY){
  const i=Math.min(5,w/6,d/6),t=z+h;
  box(x,y,z,w,d,h,c);
  let s=poly([P(x+i,y+i,t),P(x+w-i,y+i,t),P(x+w-i,y+d-i,t),P(x+i,y+d-i,t)],'none',FAINT,.8);
  for(const [a,b] of [[x+i*2,y+i*2],[x+w-i*2,y+i*2],[x+i*2,y+d-i*2],[x+w-i*2,y+d-i*2]])s+=dot([a,b,t],2,c[3],'none')+dot([a,b,t],.7,c[3]);
  part(s);
}
function cylS(x,y,z,r,h,c=BODY){
  const [cx,cy]=P(x,y,z),rx=f1(r*1.2247),ry=f1(r*.7071),t=cy-h,L=cx-r*1.2247,R=cx+r*1.2247;
  return `<path pathLength="1" d="M${f1(L)} ${f1(t)}V${f1(cy)}A${rx} ${ry} 0 0 0 ${f1(R)} ${f1(cy)}V${f1(t)}Z" fill="${c[1]}" stroke="${c[3]}"/>`+
   `<ellipse pathLength="1" cx="${f1(cx)}" cy="${f1(t)}" rx="${rx}" ry="${ry}" fill="${c[0]}" stroke="${c[3]}"/>`+
   `<ellipse pathLength="1" cx="${f1(cx)}" cy="${f1(t)}" rx="${f1(r*.9)}" ry="${f1(r*.52)}" fill="none" stroke="${FAINT}" stroke-width=".8"/>`;
}
function cyl(...a){part(cylS(...a));}
/* half ring on the front of a cylinder */
function ringS(x,y,z,r,c=FAINT){const [cx,cy]=P(x,y,z),rx=r*1.2247;return `<path pathLength="1" d="M${f1(cx-rx)} ${f1(cy)}A${f1(rx)} ${f1(r*.7071)} 0 0 0 ${f1(cx+rx)} ${f1(cy)}" fill="none" stroke="${c}"/>`;}
function glass(x,y,z,r,h){
  let s=cylS(x,y,z,r,h,['#ffffff08','#ffffff06','#0000',LIT[3]]);
  const [cx,cy]=P(x,y,z);
  [-.75,-.55,.82].forEach(k=>s+=`<path pathLength="1" d="M${f1(cx+k*r)} ${f1(cy-6)}v${-(h-12)}" stroke="${WHITE}" stroke-opacity=".35" fill="none"/>`);
  for(let i=1;i<10;i++)s+=`<path pathLength="1" d="M${f1(cx-r*1.2247)} ${f1(cy-h*i/10)}h${i%5?5:10}" stroke="${INK}" fill="none"/>`;
  return s;
}
/* tube drawn as two parallel edges */
function pipeS(a,w=7,c=INK){return stroke(a,c,w)+stroke(a,'#dfe2d8',w-2);}
function pipe(a,w,c){part(pipeS(a,w,c)+dot(a[0],w*.55,c||INK,'#eeefe8')+dot(a[a.length-1],w*.55,c||INK,'#eeefe8'));}
/* flat details on the two visible faces */
const faceL=(y,x1,z1,x2,z2,fill,edge=FAINT)=>poly([P(x1,y,z1),P(x2,y,z1),P(x2,y,z2),P(x1,y,z2)],fill,edge,.8);
const faceR=(x,y1,z1,y2,z2,fill,edge=FAINT)=>poly([P(x,y1,z1),P(x,y2,z1),P(x,y2,z2),P(x,y1,z2)],fill,edge,.8);
function ventsR(x,y1,y2,z,count,gap=5){let s='';for(let i=0;i<count;i++)s+=stroke([[x,y1,z+i*gap],[x,y2,z+i*gap]],FAINT);part(s);}
function ventsL(y,x1,x2,z,count,gap=5){let s='';for(let i=0;i<count;i++)s+=stroke([[x1,y,z+i*gap],[x2,y,z+i*gap]],FAINT);part(s);}
function ladder(x,y,z1,z2,wid=12){let s=stroke([[x,y,z1],[x,y,z2]],INK,1.4)+stroke([[x+wid,y,z1],[x+wid,y,z2]],INK,1.4);
  for(let z=z1+6;z<z2;z+=8)s+=stroke([[x,y,z],[x+wid,y,z]],INK);part(s);}
function lattice(x,y,z1,z2,w=16,step=20){let s=stroke([[x,y,z1],[x,y,z2]],WHITE,1.6)+stroke([[x+w,y,z1],[x+w,y,z2]],WHITE,1.6)+stroke([[x+w,y-w,z1],[x+w,y-w,z2]],INK,1.2);
  for(let z=z1;z<z2-1;z+=step)s+=stroke([[x,y,z],[x+w,y,z+step],[x+w,y,z],[x,y,z+step]],INK,.8)+stroke([[x+w,y,z],[x+w,y-w,z+step],[x+w,y-w,z],[x+w,y,z]],FAINT,.8);
  part(s);}
/* gear or wheel standing in the x–z plane */
function wheel(x,y,z,r,teeth,a,c=BODY,depth=11){
  const ring=(rad,yy,rot,t)=>{const q=[],N=t?t*4:40;for(let i=0;i<N;i++){const g=i/N*Math.PI*2+rot,R=t&&(i%4>1)?rad*.84:rad;q.push(P(x+Math.cos(g)*R,yy,z+Math.sin(g)*R));}return q;};
  let s=poly(ring(r,y,a,teeth),c[2],c[3])+poly(ring(r,y+depth,a,teeth),c[1],c[3]);
  s+=poly(ring(r*.68,y+depth,0),'none',FAINT,.8)+poly(ring(r*.24,y+depth,0),c[0],c[3]);
  for(let k=0;k<5;k++){const g=a+k*1.2566;s+=stroke([[x+Math.cos(g)*r*.24,y+depth,z+Math.sin(g)*r*.24],[x+Math.cos(g)*r*.68,y+depth,z+Math.sin(g)*r*.68]],c[3],2);
    s+=dot([x+Math.cos(g+.63)*r*.45,y+depth,z+Math.sin(g+.63)*r*.45],r*.07,FAINT,'#f7f7f1');}
  return s+dot([x,y+depth,z],2.5,c[3]);
}
/* plinth with feet, rim screws and a ruled edge */
function base(){
  [[-126,96],[114,96],[114,-106]].forEach(([x,y])=>cyl(x+6,y,-34,9,8,BASE));
  slab(-135,-115,-26,270,230,12,BASE);
  slab(-126,-106,-14,252,212,14,BASE);
  let s='';for(let i=0;i<=48;i++){const x=-108+i*4.5;s+=stroke([[x,115,-15],[x,115,i%5?-18:-21]],i%5?FAINT:INK,.8);}part(s);
}

const M={
 diet(t){
  layer(0,()=>{slab(-112,-92,0,62,52,6);});
  layer(1,()=>{box(-108,-88,6,54,44,104);
    [14,46,78].forEach(z=>part(faceL(-44,-103,z,-59,z+28,'#dfe2d8',INK)+faceL(-44,-93,z+17,-69,z+22,'none',WHITE)+dot([-81,-44,z+9],1.6)));
    ventsR(-54,-80,-52,88,4);label(-81,-44,100);});
  layer(2,()=>{slab(-112,-92,110,62,52,6,LIT);[0,1,2,3,4].forEach(i=>box(-104+i*10,-80,116,7,30,20+(i%3)*4,i===2?ACC:BODY));});
  layer(0,()=>{cyl(35,-35,0,30,8);cyl(35,-35,8,20,6);part(dot([35,-15,8],2));});
  layer(1,()=>{cyl(35,-35,14,7,96,LIT);[40,70,100].forEach(z=>part(ringS(35,-35,z,7,INK)));});
  layer(2,()=>{const s=Math.sin(t*1.3)*12;
    pipe([[-30,-35,112+s],[35,-35,112],[100,-35,112-s]],6,WHITE);
    part(dot([35,-35,114],9,ACC[3],'#eeefe8')+dot([35,-35,114],3,ACC[3])+stroke([[35,-35,114],[35-s*.5,-35,142]],ACC[3],1.4));
    let a='';for(let i=-4;i<=4;i++){const g=i*.13;a+=stroke([[35+Math.sin(g)*30,-35,114+Math.cos(g)*30],[35+Math.sin(g)*35,-35,114+Math.cos(g)*35]],i?INK:WHITE,.8);}part(a);
    [[-30,s],[100,-s]].forEach(([x,d],k)=>{const z=58+d;
      part(stroke([[x,-35,112+d],[x-24,-35,z+5]])+stroke([[x,-35,112+d],[x+24,-35,z+5]])+stroke([[x,-35,112+d],[x,-59,z+5]],FAINT)+cylS(x,-35,z,28,5,LIT)
        +cylS(x-9,-38,z+5,8,9,k?ACC:BODY)+cylS(x+8,-31,z+5,7,13,k?ACC:BODY)+cylS(x+4,-46,z+5,6,6));});
    label(100,-35,58-s);});
  layer(0,()=>{cyl(10,55,0,42,5);cyl(10,55,5,34,3,LIT);
    part(stroke([[10,55,9],[10,21,9]],INK)+stroke([[10,55,9],[40,72,9]],INK)+stroke([[10,55,9],[-20,72,9]],INK));
    cyl(-6,45,8,9,8,ACC);cyl(24,46,8,7,11);cyl(12,73,8,10,6);
    pipe([[-44,35,3],[-44,82,3]],4);pipe([[62,35,3],[62,82,3]],4);label(10,89,5);});
  layer(1,()=>{slab(72,15,0,42,52,26);part(faceL(67,78,6,108,18,'#f7f7f1',INK));});
  layer(2,()=>{slab(72,15,26,42,52,6,LIT);for(let i=0;i<9;i++)box(77+(i%3)*11,23+Math.floor(i/3)*13,32,8,9,3,i===4?ACC:BODY);label(93,15,35);});
 },
 room(t){
  layer(0,()=>{let s='';for(let y=-70;y<=85;y+=22)s+=stroke([[-108,y,1],[105,y,1]],FAINT,.8);part(s);});
  layer(1,()=>{box(-118,-104,0,226,10,126);box(-118,-94,0,10,186,126);
    box(-108,-94,0,216,3,8,LIT);box(-108,-91,0,3,183,8,LIT);});
  layer(2,()=>{part(faceL(-93,42,54,100,108,'#f7f7f1',WHITE)+faceL(-93,46,58,96,104,'#e7ece8',INK)+stroke([[71,-93,58],[71,-93,104]])+stroke([[46,-93,81],[96,-93,81]])
      +stroke([[52,-93,66],[66,-93,76]],FAINT)+stroke([[76,-93,88],[90,-93,98]],FAINT));
    part(faceR(-108,-40,62,10,100,'#f7f7f1',INK)+stroke([[-108,-34,68],[-108,-18,86],[-108,-6,76],[-108,4,90]],ACC[3],1.2));label(70,-93,108);});
  layer(1,()=>{[[-78,-84],[34,-84],[-78,-50],[34,-50]].forEach(([x,y])=>cyl(x,y,0,3,8));
    box(-84,-90,8,124,46,16);box(-84,-90,24,124,14,34);
    box(-84,-76,24,14,32,16,LIT);box(26,-76,24,14,32,16,LIT);
    box(-69,-76,24,46,30,10);box(-22,-76,24,47,30,10);
    box(-64,-76,34,28,8,18,ACC);part(stroke([[-21,-45,9],[-21,-45,23]],FAINT));label(-62,-50,58);});
  layer(1,()=>{cyl(78,-62,0,15,4);pipe([[78,-62,4],[78,-62,86]],5,WHITE);part(stroke([[70,-62,3],[60,-30,1],[40,-40,1]],INK));});
  layer(2,()=>{part(`<g>${cylS(78,-62,84,22,26,ACC)}${ringS(78,-62,89,22,INK)}</g>`+stroke([[92,-52,84],[92,-52,66]])+dot([92,-52,64],2));label(78,-62,112);});
  layer(1,()=>{[[-38,-14],[34,-14],[-38,22],[34,22]].forEach(([x,y])=>cyl(x,y,0,3,18));
    slab(-44,-20,18,86,50,5,LIT);box(-30,-12,23,26,18,4);box(-28,-11,27,22,16,3,ACC);cyl(22,6,23,8,11);part(stroke([[22,6,34],[26,2,48]])+stroke([[22,6,34],[16,4,46]])+dot([26,2,48],3)+dot([16,4,46],3));});
  layer(3,()=>{const u=inout((Math.sin(t*.8)+1)/2),x=55-u*14,y=24+u*30;
    part(stroke([[40,22,1],[98,22,1],[98,98,1],[40,98,1],[40,22,1]],ACC[3],1.2,'5 5'));
    [[x+3,y+3],[x+31,y+3],[x+3,y+29],[x+31,y+29]].forEach(([a,b])=>cyl(a,b,6,2.5,12));
    box(x,y,18,34,32,12,ACC);box(x+27,y,30,7,32,32,ACC);box(x,y,30,27,5,11);box(x,y+27,30,27,5,11);label(x+34,y+32,40);});
 },
 tower(t){
  layer(0,()=>{slab(-100,-84,0,120,108,8);[-90,10].forEach(x=>[-74,14].forEach(y=>cyl(x,y,8,4,4)));label(-100,24,6);});
  for(let i=0;i<5;i++)layer(i*.55+.3,()=>{const z=8+i*31;
    box(-84,-68,z,86,76,24);
    let s='';[-77,-52,-27].forEach((x,k)=>{s+=faceL(8,x,z+5,x+19,z+20,(i+k)%4===1?'#c5cf92':'#f4f5ee',INK)+stroke([[x+9.5,8,z+5],[x+9.5,8,z+20]],FAINT);});
    [-60,-35,-10].forEach(y=>s+=faceR(2,y,z+5,y+17,z+20,'#f4f5ee',INK));part(s);
    slab(-90,-74,z+24,98,88,7,i===4?LIT:BODY);
    let r=stroke([[-90,14,z+39],[8,14,z+39],[8,-74,z+39]],INK,.8);for(let x=-90;x<=8;x+=14)r+=stroke([[x,14,z+31],[x,14,z+39]],INK,.8);part(r);
    if(i===3)label(-90,14,z+28);});
  layer(3.4,()=>{box(-60,-45,163,30,26,16);ventsL(-19,-55,-35,167,3,4);cyl(-12,-40,163,9,14,ACC);pipe([[-12,-20,163],[-12,-20,184],[2,-20,184]],4);});
  layer(0,()=>{slab(58,-60,0,40,34,10);});
  layer(1,()=>{lattice(70,-36,10,206,16,22);ladder(74,-35,10,190,8);});
  layer(2,()=>{box(64,-52,206,28,26,10,LIT);box(96,-48,192,24,20,20);part(faceL(-28,99,197,116,208,'#e7ece8',WHITE));
    pipe([[-58,-36,218],[124,-44,218]],5,WHITE);let s=stroke([[-58,-36,230],[124,-44,230]],INK);
    for(let x=-58;x<124;x+=14)s+=stroke([[x,-40,218],[x+7,-40,230],[x+14,-40,218]],INK,.8);part(s);
    pipe([[78,-44,230],[78,-44,258]],4);part(stroke([[-50,-37,230],[78,-44,258],[118,-44,230]],FAINT));box(108,-54,200,20,18,16,ACC);label(124,-44,230);
    const x=-30+Math.sin(t*.6)*14,z=184+Math.sin(t)*16;
    part(boxS(x-8,-46,212,16,12,7,LIT)+stroke([[x,-36,212],[x,-36,z+10]])+dot([x,-36,z+8],3,WHITE,'#dfe2d8')+stroke([[x-22,-46,z-8],[x,-36,z+6],[x+22,-28,z-8]],INK)+boxS(x-24,-50,z-18,48,26,8,ACC));});
  layer(1,()=>{box(30,50,0,48,38,30);part(faceL(88,36,0,50,20,'#f7f7f1',INK)+faceL(88,57,9,72,22,'#e7ece8',INK));
    part(poly([P(26,46,30),P(82,46,30),P(54,69,54)],LIT[0],LIT[3])+poly([P(26,92,30),P(82,92,30),P(54,69,54)],LIT[1],LIT[3])+poly([P(82,46,30),P(82,92,30),P(54,69,54)],LIT[2],LIT[3]));label(82,92,30);});
 },
 port(t){
  layer(0,()=>{let s=poly([P(-124,0,1),P(124,0,1),P(124,104,1),P(-124,104,1)],'#e6ebe8',FAINT);
    for(let y=10;y<104;y+=12)for(let x=-116;x<110;x+=34){const o=Math.sin(t*1.5+y)*4;s+=stroke([[x+o,y,2],[x+10+o,y-3,2],[x+20+o,y,2]],FAINT,.8);}part(s);
    for(let x=-110;x<=110;x+=36)cyl(x,-8,0,3,9,LIT);label(-124,104,2);});
  layer(1,()=>{[0,1,2].forEach(i=>{const x=-108+i*52;for(let j=0;j<2;j++){const z=j*26,c=(i+j)%3===1?ACC:BODY;box(x,-92,z,46,28,26,c);let s='';for(let k=6;k<46;k+=7)s+=stroke([[x+k,-64,z+3],[x+k,-64,z+23]],FAINT,.8);s+=stroke([[x+46,-78,z+2],[x+46,-78,z+24]],INK,.8)+dot([x+46,-74,z+12],1.2)+dot([x+46,-82,z+12],1.2);part(s);}});label(-108,-64,52);});
  layer(0,()=>{[[-26,-40],[70,-40]].forEach(([x,y])=>{box(x-10,y-8,0,20,16,8);part(dot([x-5,y+8,4],3)+dot([x+5,y+8,4],3));lattice(x-5,y,8,152,10,18);});});
  layer(1,()=>{box(-98,32,2,196,54,28);part(poly([P(98,32,2),P(128,59,22),P(98,86,2)],BODY[1],BODY[3])+poly([P(98,32,30),P(128,59,22),P(98,86,30)],BODY[0],BODY[3]));
    let s=stroke([[-98,86,12],[98,86,12]],INK);for(let x=-84;x<90;x+=18)s+=dot([x,86,21],2.6,INK,'#f7f7f1');part(s);
    slab(-94,36,30,186,46,4,LIT);[[-82,ACC],[-44,BODY]].forEach(([x,c])=>{box(x,44,34,34,30,20,c);box(x,44,54,34,30,18);});
    box(56,40,34,32,38,40,LIT);[62,74].forEach(x=>part(faceL(78,x,58,x+9,68,'#e7ece8',WHITE)));part(faceR(88,46,58,72,68,'#e7ece8',WHITE));
    cyl(68,58,74,6,20,ACC);pipe([[80,50,74],[80,50,108]],2);part(dot([80,50,110],2.5,ACC[3]));label(88,78,60);});
  layer(1,()=>{[[-26,80],[70,80]].forEach(([x,y])=>{box(x-10,y-8,0,20,16,8);part(dot([x-5,y+8,4],3)+dot([x+5,y+8,4],3));lattice(x-5,y,8,152,10,18);});});
  layer(2.4,()=>{pipe([[-26,-40,152],[-26,80,152]],7,WHITE);pipe([[70,-40,152],[70,80,152]],7,WHITE);
    const y=20+Math.sin(t*.8)*34,z=98+Math.cos(t*1.6)*12;
    pipe([[-26,y,158],[70,y,158]],6);box(6,y-12,154,32,22,14,LIT);part(wheel(22,y+9,162,8,0,t*3,BODY,3));
    part(stroke([[10,y,154],[2,y,z+22]])+stroke([[34,y,154],[42,y,z+22]])+boxS(0,y-12,z+19,44,24,5,LIT)+boxS(1,y-13,z-8,42,26,27,ACC));
    let s='';for(let k=8;k<42;k+=7)s+=stroke([[1+k,y+13,z-5],[1+k,y+13,z+16]],FAINT,.8);part(s);label(22,y,170);});
 },
 cold(t){
  layer(0,()=>{slab(-118,-98,0,176,116,8);label(-118,18,4);});
  layer(1,()=>{box(-110,-90,8,160,100,66);
    let s='';for(let x=-96;x<50;x+=16)s+=stroke([[x,10,8],[x,10,74]],FAINT,.8);for(let y=-74;y<10;y+=16)s+=stroke([[50,y,8],[50,y,74]],FAINT,.8);part(s);
    [-98,-52,-6].forEach((x,i)=>{part(faceL(10,x,8,x+38,58,'#f7f7f1',INK));let d='';for(let z=16;z<(i===1?30:56);z+=6)d+=stroke([[x+3,10,z],[x+35,10,z]],INK,.8);part(d+dot([x+19,10,65],3,i===1?ACC[3]:INK));box(x-2,10,8,3,5,8,ACC);box(x+37,10,8,3,5,8,ACC);});label(-33,10,58);});
  layer(2,()=>{slab(-116,-96,74,172,112,8,LIT);label(-116,16,80);});
  layer(3.2,()=>{[-78,-24].forEach(x=>{cyl(x,-45,82,23,18);const p=P(x,-45,100);let s='';
      for(let k=0;k<5;k++){const a=t*4+k*1.2566;s+=`<path pathLength="1" d="M${f1(p[0])} ${f1(p[1])}q${f1(Math.cos(a)*14)} ${f1(Math.sin(a)*8)} ${f1(Math.cos(a+.6)*23)} ${f1(Math.sin(a+.6)*13)}" fill="none" stroke="${WHITE}" stroke-width="2"/>`;}
      s+=ringS(x,-45,100,14,INK)+dot([x,-45,100],3.5,ACC[3]);part(s);});
    pipe([[-60,-70,82],[-60,-70,100],[-6,-70,100],[-6,-70,82]],5);box(8,-82,82,36,30,20);ventsL(-52,12,40,86,3);label(-24,-45,104);});
  layer(1,()=>{const y=40+inout((Math.sin(t*.7)+1)/2)*20;
    [y+10,y+48].forEach(yy=>part(wheel(-45,yy,9,9,0,t,BODY,5)));
    box(-52,y,12,44,44,44,LIT);let s='';for(let k=8;k<44;k+=8)s+=stroke([[-8,y+k,16],[-8,y+k,52]],FAINT,.8);part(s);
    box(-48,y-6,48,30,6,14);part(ringS(-33,y-3,58,5,INK));
    box(-52,y+46,12,44,24,32,ACC);part(faceL(y+70,-48,28,-14,41,'#e7ece8',WHITE)+faceR(-8,y+50,28,y+66,41,'#e7ece8',WHITE)+dot([-44,y+70,18],2.2,WHITE)+dot([-18,y+70,18],2.2,WHITE));
    [y+10,y+58].forEach(yy=>{part(wheel(-7,yy,9,10,0,t*2,BODY,6));});label(-8,y+70,30);});
  layer(1,()=>{cyl(92,-64,0,8,6);pipe([[92,-64,6],[92,-64,108]],6,WHITE);[30,60,90].forEach(z=>part(ringS(92,-64,z,4,INK)));part(dot([92,-64,114],8,ACC[3],Math.sin(t*4)>0?ACC[3]:'#eeefe8'));
    [[66,22,0,28],[72,62,0,22],[68,24,28,22]].forEach(([x,y,z,s])=>{box(x,y,z,s,s,s);part(stroke([[x+s/2,y,z+s],[x+s/2,y+s,z+s],[x+s/2,y+s,z]],INK,.8));});});
 },
 coins(t){
  layer(0,()=>{slab(-112,-42,0,36,44,10);box(-105,-32,10,22,24,118);ladder(-102,-7,14,122,10);ventsR(-83,-28,-12,30,6);});
  layer(2.6,()=>{let s='';for(let k=0;k<=8;k++){const x=-94+k*7.4,z=132+k*3.8;s+=stroke([[x,-28,z],[x,-10,z]],INK,.8);}
    part(stroke([[-94,-28,132],[-34,-28,163]],WHITE,2)+s+stroke([[-94,-10,132],[-34,-10,163]],WHITE,2));label(-94,-10,132);
    for(let i=0;i<4;i++){const u=(t*.45+i*.25)%1;part(cylS(-94+u*66,-19,134+u*34,9,5,ACC));}});
  layer(2,()=>{cyl(-10,0,118,18,12);cyl(-10,0,130,40,28,LIT);part(ringS(-10,0,138,40,INK)+ringS(-10,0,150,40,INK)+dot([10,34,144],3,ACC[3]));label(30,0,156);
    let s='';for(let i=0;i<4;i++){const u=(t*.6+i*i*.19)%1;s+=cylS(-10,0,108-u*55,10,4,ACC);}part(s);});
  layer(0,()=>{cyl(-10,0,0,50,9);[0,1,2,3].forEach(i=>part(dot([-10+Math.cos(i*1.2)*44,Math.sin(i*1.2)*44,9],2.4)));});
  layer(1,()=>{const h=34+Math.sin(t*.9)*12;let s='';for(let z=9;z<9+h;z+=6)s+=cylS(-10,0,z,32,6,ACC);part(s);part(glass(-10,0,9,42,94));label(-52,42,60);});
  layer(1,()=>{pipe([[24,18,18],[50,18,18],[50,2,18],[62,2,18]],10,WHITE);part(wheel(44,20,32,11,8,t*1.5,ACC,4));});
  layer(0,()=>{box(56,-18,0,62,38,6);box(56,-18,6,62,4,8);box(56,16,6,62,4,8);let s='';for(let x=64;x<116;x+=9)s+=stroke([[x,-12,6],[x,14,6]],FAINT);part(s);
    for(let i=0;i<3;i++){const x=62+((t*16+i*20)%56);part(cylS(x,1,8,9,4,ACC));}label(118,20,8);});
  layer(1,()=>{for(let i=0;i<4;i++){const x=-70+i*36,h=[18,42,26,58][i];slab(x,60,0,28,28,6);for(let j=0;j<h/8;j++)cyl(x+14,74,6+j*7,10,6,i===3?ACC:BODY);}});
 },
 profit(t){
  [[-86,0],[-28,2],[30,4]].forEach(([x,o],i)=>{const h=44+Math.sin(t+o)*20+i*12;
    layer(0,()=>{cyl(x,-55,0,28,10);[0,1,2,3].forEach(k=>part(dot([x+Math.cos(k*1.57+.4)*24,-55+Math.sin(k*1.57+.4)*24,10],2)));});
    layer(1,()=>{let s=cylS(x,-55,10,20,h,i===2?ACC:LIT);for(let z=20;z<10+h;z+=10)s+=ringS(x,-55,z,20,FAINT);part(s);part(glass(x,-55,10,24,116));});
    layer(2,()=>{cyl(x,-55,126,26,10);cyl(x,-55,136,9,10);part(wheel(x,-49,150,9,8,t*(i+1)*.5,ACC,3));pipe([[x,-55,146],[x,-55,170],[-28,-4,170]],7);});
    if(i===0)layer(1,()=>label(x-24,-55,90));});
  layer(2,()=>{cyl(-28,-4,160,11,16,LIT);pipe([[-28,-4,160],[-28,10,148],[-28,34,92]],9,WHITE);label(-28,-4,178);});
  layer(0,()=>{slab(-86,18,0,116,66,10);box(-78,24,10,102,52,68);ventsR(24,34,66,22,7,6);
    part(faceL(76,-70,20,16,70,'#e8ebe3',WHITE));
    let s='';for(let z=30;z<70;z+=10)s+=stroke([[-70,76,z],[16,76,z]],FAINT,.6);
    const v=[0,1,2,3,4,5,6].map(k=>[-64+k*12.5,76,32+k*4+Math.sin(t*2+k*1.7)*6]);
    s+=stroke(v,ACC[3],1.8)+dot(v[6],2.6,ACC[3]);[0,1,2,3,4].forEach(k=>s+=faceL(76,-64+k*16,22,-54+k*16,28+((k*7)%11),'#e5eae7',INK));part(s);
    [0,1,2].forEach(k=>cyl(-58+k*22,30,78,6,6,k===1?ACC:BODY));label(-70,76,70);});
  layer(1,()=>{cyl(80,46,0,28,8);box(68,34,8,24,12,20);});
  layer(2,()=>{part(wheel(80,40,58,36,0,0,LIT,10));let s='';for(let k=0;k<=12;k++){const g=Math.PI*(1.15-k*.108);s+=stroke([[80+Math.cos(g)*24,51,58+Math.sin(g)*24],[80+Math.cos(g)*(k%4?28:30),51,58+Math.sin(g)*(k%4?28:30)]],INK,.9);}
    const a=1.6+Math.sin(t*.9);s+=stroke([[80,52,58],[80+Math.cos(a)*25,52,58+Math.sin(a)*25]],ACC[3],2)+dot([80,52,58],3.5,WHITE);part(s);label(80,50,94);});
 },
 belt(t){
  layer(0,()=>{[-108,-30,48,98].forEach(x=>{[-24,20].forEach(y=>{cyl(x+4,y+2,0,7,3);box(x,y,3,8,6,27);});part(stroke([[x+4,-18,10],[x+4,20,24]],INK));});});
  layer(1,()=>{box(-118,-28,30,230,6,14);for(let x=-108;x<110;x+=17)part(wheel(x,-22,37,6,0,t*3,BODY,44));box(-118,22,30,230,6,14);
    let s='';for(let x=-108;x<110;x+=26)s+=dot([x,28,37],2.2);part(s);label(-118,28,37);});
  layer(2.2,()=>{for(let i=0;i<3;i++){const x=-108+((t*24+i*72)%196);const c=i===1?ACC:BODY;part(boxS(x,-18,44,30,32,24,c)+stroke([[x+15,-18,68],[x+15,14,68],[x+15,14,44]],INK,.9)+faceL(14,x+4,50,x+12,58,'#f7f7f1',INK));if(i===1)label(x+30,14,62);}});
  layer(1,()=>{box(-48,-44,0,10,10,118);});
  layer(3,()=>{box(-48,-44,118,10,90,9,LIT);box(-52,-12,108,18,22,10);part(stroke([[-43,-1,108],[-43,-1,84]],ACC[3],1,'3 4'));cyl(-43,0,127,6,6);part(dot([-43,0,140],8,ACC[3],Math.sin(t*4)>0?ACC[3]:'#eeefe8'));label(-43,0,142);});
  layer(1,()=>{box(-48,36,0,10,10,118);pipe([[-43,46,100],[-43,60,70],[-43,60,0]],3);});
  layer(1,()=>{slab(24,-96,0,54,44,8);box(28,-92,8,46,36,54);part(faceL(-56,34,30,68,54,'#e8ebe3',WHITE)+stroke([[38,-56,36],[46,-56,44],[54,-56,40],[64,-56,50]],ACC[3],1.2));ventsR(74,-88,-64,16,5);box(36,-56,8,30,14,5,LIT);});
  layer(0,()=>{pipe([[-96,70,4],[64,70,4]],4);for(let i=0;i<4;i++){const x=-88+i*46,h=14+i*11;cyl(x,70,0,17,5);cyl(x,70,5,13,h,i===3?ACC:BODY);part(ringS(x,70,5+h*.6,13,INK)+dot([x,70,5+h],3,WHITE));}label(50,86,6);});
 },
 clock(t){
  layer(0,()=>{slab(-80,-68,0,128,62,10);});
  layer(1,()=>{box(-70,-62,10,108,48,122);
    const p=P(-16,-14,98),m=`matrix(.866 .5 0 1 ${f1(p[0])} ${f1(p[1])})`;let s=`<g transform="${m}"><circle pathLength="1" r="29" fill="#f4f5ee" stroke="${WHITE}" stroke-width="2"/><circle pathLength="1" r="25" fill="none" stroke="${FAINT}"/>`;
    for(let i=0;i<60;i+=1){const a=i*Math.PI/30,r=i%5?22:19;s+=`<path pathLength="1" d="M${f1(Math.sin(a)*r)} ${f1(-Math.cos(a)*r)}L${f1(Math.sin(a)*24)} ${f1(-Math.cos(a)*24)}" stroke="${i%5?FAINT:INK}" stroke-width=".8"/>`;}
    s+=`<path pathLength="1" d="M0 0L${f1(Math.sin(t)*19)} ${f1(-Math.cos(t)*19)}" stroke="${ACC[3]}" stroke-width="1.6"/><path pathLength="1" d="M0 0L${f1(Math.sin(t/8)*13)} ${f1(-Math.cos(t/8)*13)}" stroke="${WHITE}" stroke-width="2.6"/><circle pathLength="1" r="2.5" fill="${WHITE}"/></g>`;part(s);
    part(faceL(-14,-46,42,16,56,'#e8ebe3',INK)+faceL(-14,-40,47,10,50,'none',ACC[3]));
    let k='';for(let i=0;i<9;i++)k+=dot([-42+(i%3)*9,-14,34-Math.floor(i/3)*7],2.2,INK,'#f7f7f1');part(k+dot([4,-14,28],6,WHITE,'#eeefe8')+ringS(4,-14,28,3,INK));
    ventsR(38,-54,-26,24,8,6);label(-46,-14,118);});
  layer(2,()=>{slab(-76,-68,132,120,60,10,ACC);[-52,20].forEach(x=>{cyl(x,-38,142,12,6);part(dot([x,-38,156],7,WHITE,'#eeefe8'));});label(-76,-8,140);});
  layer(1.4,()=>{const u=inout((Math.sin(t*1.4)+1)/2),y=-12+u*26;box(-36,y,66,40,24,2,LIT);part(stroke([[-30,y+8,68],[-2,y+8,68]],INK)+stroke([[-30,y+15,68],[-12,y+15,68]],INK)+dot([-28,y+20,68],1.6,ACC[3]));label(4,y+24,68);});
  layer(0,()=>{slab(58,-58,0,44,86,8);box(62,-54,8,4,78,26);[0,1,2,3,4].forEach(i=>{box(68,-50+i*15,8,28,4,34+(i%3)*7,i===2?ACC:BODY);part(faceL(-46+i*15,74,30,90,36,'none',INK));});label(102,28,8);});
  [[-78,46],[-26,62],[30,48]].forEach(([x,y],i)=>layer(1,()=>{const b=Math.sin(t*2+i*2)*2;cyl(x,y,0,19,5);cyl(x,y,5,6,12);cyl(x,y,17,13,22,i===1?LIT:BODY);part(ringS(x,y,29,13,INK)+dot([x,y,52+b],10,WHITE,'#eeefe8')+dot([x-3,y+4,52+b],1.3)+dot([x+4,y+3,52+b],1.3));}));
 },
 gears(t){
  layer(0,()=>{slab(-112,-58,0,226,48,14);let s='';for(let x=-100;x<104;x+=12)s+=stroke([[x,-10,3],[x+6,-10,11]],FAINT);part(s);});
  layer(0,()=>{[[-60,78],[24,56],[60,128]].forEach(([x,h])=>{box(x,-48,14,14,16,h);part(dot([x+7,-32,24],2.6)+stroke([[x+3,-32,34],[x+3,-32,h-6]],FAINT));});});
  layer(1,()=>{[[-53,92],[31,70],[67,142]].forEach(([x,z])=>pipe([[x,-40,z],[x,-6,z]],9,WHITE));});
  layer(1.6,()=>{part(wheel(-53,-24,92,52,16,t*.5,BODY));label(-90,-12,128);});
  layer(2.4,()=>{part(wheel(31,-18,70,36,11,-t*.73+.16,ACC));label(46,-6,40);});
  layer(3.2,()=>{part(wheel(67,-22,142,32,10,t*.8,LIT));label(84,-10,170);});
  layer(1,()=>{[[-53,92],[31,70],[67,142]].forEach(([x,z])=>part(dot([x,-2,z],7,WHITE,'#eeefe8')+dot([x,-2,z],2,WHITE)));});
  [[-84,44],[-26,56],[34,44]].forEach(([x,y],i)=>layer(.6,()=>{const u=Math.max(0,Math.sin(t*1.5-i*1.4))*10;slab(x,y,0,46,38,12);cyl(x+23,y+19,12,5,u+4);slab(x+3,y+3,16+u,40,32,6,i===2?ACC:LIT);part(stroke([[x+9,y+14,22+u],[x+36,y+14,22+u]],INK)+stroke([[x+9,y+24,22+u],[x+26,y+24,22+u]],INK));if(i===0)label(x,y+38,20);}));
 },
 poll(t){
  [[-106,-78,44,0],[52,-88,66,1],[82,24,40,2]].forEach(([x,y,h,i])=>layer(1,()=>{slab(x-3,y-3,0,46,46,5);box(x,y,5,40,40,h);
    let s='';for(let z=12;z<h-4;z+=14)s+=faceL(y+40,x+6,z,x+15,z+8,'#f4f5ee',INK)+faceL(y+40,x+23,z,x+32,z+8,'#f4f5ee',INK)+faceR(x+40,y+10,z,y+30,z+8,'#f4f5ee',INK);part(s);slab(x-2,y-2,h+5,44,44,5,LIT);
    const z=h+44+Math.sin(t*2+i*2)*6;part(stroke([[x+20,y+20,h+12],[x+20,y+20,z-10]],ACC[3],1,'3 3')+dot([x+20,y+20,z],11,ACC[3],'#eeefe8')+dot([x+20,y+20,z],4,ACC[3]));if(i===1)label(x+20,y+20,z+12);}));
  layer(0,()=>{slab(-48,-28,0,86,46,10);part(dot([-32,18,5],2.5)+dot([22,18,5],2.5));});
  layer(1,()=>{box(-38,-17,10,66,16,146,LIT);part(faceL(-1,-32,22,22,146,'#e8ebe3',WHITE)+faceL(-1,-16,139,6,143,'#f7f7f1',INK)+stroke([[28,-9,100],[28,-9,126]],INK,3));ventsL(-1,-18,8,14,2,3);label(-38,-1,150);});
  layer(1,()=>{});
  [0,1,2].forEach(i=>layer(1,()=>{}));
  layer(1,()=>{let s='';[0,1,2].forEach(i=>{const z=96-i*28,v=12+34*(.5+.5*Math.sin(t+i*2));s+=faceL(-1,-27,z,17,z+20,'none',INK)+faceL(-1,-27,z,-27+v,z+20,i===1?'#bdc887':'#ecf1ef',i===1?ACC[3]:INK)+dot([11,-1,z+10],3,WHITE,'none');});
    s+=stroke([[-25,-1,130],[4,-1,130]],WHITE,2)+stroke([[-25,-1,123],[-6,-1,123]],INK)+faceL(-1,-22,30,12,40,ACC[3],ACC[3]);part(s);label(17,-1,88);});
  layer(1.4,()=>{box(-44,44,0,66,48,34);part(faceL(92,-36,8,14,26,'#dfe2d8',INK)+dot([-11,92,17],2.4));slab(-46,42,34,70,52,6,LIT);part(faceL(94,0,0,0,0,'none')+poly([P(-28,62,40),P(6,62,40),P(6,70,40),P(-28,70,40)],'#e8ebe3',WHITE));
    const u=(t*.55)%1;part(cylS(-11,66,44+(1-u)*44,9,4,ACC));label(-46,94,38);});
 },
 robot(t){
  const ring=(z,R,tilt,front)=>{const a=[];for(let i=0;i<=30;i++){const g=(front?-Math.PI/4:Math.PI*.75)+i/30*Math.PI;a.push([Math.cos(g)*R,Math.sin(g)*R,z+Math.cos(g)*tilt]);}return a;};
  const orbit=front=>{let s=stroke(ring(100,84,20,front),WHITE,1.4)+stroke(ring(100,91,22,front),FAINT,1);
    [0,1,2].forEach(k=>{const g=t*.8+k*2.094;if((Math.sin(g+Math.PI/4)>0)===front){const p=[Math.cos(g)*84,Math.sin(g)*84,100+Math.cos(g)*20];s+=dot(p,8,ACC[3],'#eeefe8')+dot(p,3,ACC[3]);}});return s;};
  layer(0,()=>{cyl(0,0,0,74,8);cyl(0,0,8,62,8,LIT);for(let k=0;k<12;k++)part(dot([Math.cos(k*.5236)*68,Math.sin(k*.5236)*68,8],1.8));cyl(0,0,16,44,12);});
  layer(.8,()=>{part(orbit(false));});
  layer(1,()=>{cyl(0,0,28,18,28);[34,40,46].forEach(z=>part(ringS(0,0,z,18,INK)));pipe([[-12,16,28],[-24,24,44],[-18,22,62]],4);pipe([[12,16,28],[24,24,44],[18,22,62]],4);label(18,14,40);});
  layer(1.8,()=>{cyl(0,0,56,22,18);cyl(0,0,74,34,44,LIT);part(ringS(0,0,82,34,INK)+ringS(0,0,108,34,INK)+stroke([[0,34,74],[0,34,118]],FAINT));
    part(faceL(34,-20,92,-5,101,'#e8ebe3',WHITE)+faceL(34,7,92,22,101,'#e8ebe3',WHITE)+dot([-12,34,96],2.6,ACC[3])+dot([14,34,96],2.6,ACC[3])+stroke([[1,35,94],[5,37,82],[0,35,80]],INK)+stroke([[-9,35,72],[9,35,72]],INK));
    cyl(34,0,86,8,18);part(dot([42,3,95],3));label(-24,30,96);});
  layer(3,()=>{cyl(0,0,118,36,8);cyl(0,0,126,30,14,LIT);for(let i=0;i<5;i++)pipe([[-20+i*10,8,140],[-20+i*10,-4,152],[-20+i*10,-18,142]],3);part(wheel(0,6,158,14,10,t,ACC,4));label(0,6,174);});
  layer(.8,()=>{part(orbit(true));label(Math.cos(.2)*84,Math.sin(.2)*84,119);});
  [[-108,48],[74,-98]].forEach(([x,y])=>layer(1,()=>{slab(x,y,0,36,36,8);box(x+4,y+4,8,28,28,36);ventsL(y+32,x+8,x+28,16,4);part(dot([x+18,y+18,52],5,ACC[3],'#eeefe8'));}));
 },
 algae(t){
  layer(0,()=>{slab(-112,-88,0,56,56,8);box(-106,-82,8,44,44,68);part(dot([-84,-38,56],11,WHITE,'#f4f5ee')+stroke([[-84,-38,56],[-84+Math.sin(t)*7,-38,63]],ACC[3],1.4));ventsR(-62,-74,-48,20,6);label(-106,-38,70);});
  layer(1,()=>{pipe([[-84,-60,76],[-84,-60,194],[-6,-6,194],[-6,-6,176]],9);part(wheel(-84,-54,132,11,8,t*.7,ACC,4));});
  layer(0,()=>{cyl(0,0,0,62,10);cyl(0,0,10,54,10,LIT);for(let k=0;k<10;k++)part(dot([Math.cos(k*.628)*58,Math.sin(k*.628)*58,10],2));label(44,44,6);});
  layer(1,()=>{const col=['#d6ebd6','#c3dfcc','#adcfba','#487833'];part(cylS(0,0,20,44,98,col));
    let s='';for(let i=0;i<18;i++){const u=(t*.18+i*.056)%1,p=P(Math.sin(i*2.4)*24+20,Math.cos(i*1.7)*24+20,24+u*88);s+=`<circle pathLength="1" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${1.4+i%3}" fill="none" stroke="#82ab72"/>`;}part(s);
    pipe([[0,0,20],[0,0,140]],4,WHITE);[46,70,94].forEach(z=>part(stroke([[-14,6,z],[14,-6,z]],WHITE,1.6)));part(glass(0,0,20,49,132));label(-50,50,100);});
  layer(2,()=>{cyl(0,0,152,57,10,LIT);for(let k=0;k<10;k++)part(dot([Math.cos(k*.628+.3)*50,Math.sin(k*.628+.3)*50,162],2.4));cyl(0,0,162,28,8);cyl(0,0,170,9,12,ACC);label(0,0,184);});
  layer(1,()=>{pipe([[40,26,30],[72,44,30],[95,50,30],[95,50,55]],8);box(80,36,0,32,32,12);box(82,38,12,28,28,48);part(faceL(66,86,32,106,52,'#e8ebe3',INK)+stroke([[88,66,38],[94,66,46],[98,66,42],[104,66,48]],'#487833',1.2)+dot([96,66,20],3,'#487833'));label(112,66,50);});
  [[-66,66],[-18,86]].forEach(([x,y])=>layer(1.2,()=>{cyl(x,y,0,17,7);part(cylS(x,y,7,11,18,['#d6ebd6','#c3dfcc','#adcfba','#487833'])+glass(x,y,7,13,36));cyl(x,y,43,15,6,LIT);}));
 }
};

const models = {
  "dtps": [M.diet, "#697817", ['Records', 'Appointments', 'Meal planning', 'Daily schedule']],
  "aangan-studio": [M.room, "#a44e58", ['Window', 'The sofa you own', 'Room light', 'New piece']],
  "bhoomiiq": [M.tower, "#176f75", ['Foundation', 'Floors', 'Site crane', 'First home']],
  "logiflow": [M.port, "#6a53a0", ['Water route', 'Stored cargo', 'Vessel bridge', 'Recovery trolley']],
  "looma": [M.cold, "#697817", ['Cold floor', 'Dock doors', 'Insulated roof', 'Cooling fans', 'Response truck']],
  "meridian": [M.coins, "#a44e58", ['Income chute', 'Income hopper', 'Reserve jar', 'Outflow']],
  "profitline": [M.profit, "#176f75", ['Revenue tanks', 'One manifold', 'Profit screen', 'Marketing']],
  "relay-crm": [M.belt, "#6a53a0", ['Pipeline', 'Active deal', 'Stall beacon', 'Renewal stages']],
  "teamio": [M.clock, "#697817", ['Time clock', 'Attendance', 'Request slip', 'HR files']],
  "talio": [M.gears, "#a44e58", ['Projects', 'People', 'Decisions', 'Shared workspace']],
  "canact": [M.poll, "#176f75", ['Familiar places', 'Phone', 'Live results', 'Vote box']],
  "mwfuturetech": [M.robot, "#6a53a0", ['Cabling', 'Portrait head', 'Processor', 'Orbit']],
  "algae-tree": [M.algae, "#697817", ['Pump', 'Reactor base', 'Culture vessel', 'Vessel cap', 'Sensor box']],
};

const cache = new Map();

export function projectAccent(slug) {
  return models[slug]?.[1] ?? "#526b79";
}

export function projectModel(slug) {
  if (cache.has(slug)) return cache.get(slug);
  const [draw, accent, labels] = models[slug] ?? [null, projectAccent(slug), []];
  parts = [];
  anchors = [];
  level = 0;
  ACC = [`color-mix(in srgb, ${accent} 46%, #fffefa)`,`color-mix(in srgb, ${accent} 28%, #f0f1e9)`,`color-mix(in srgb, ${accent} 38%, #e3e7dc)`,accent];
  base();
  draw?.(1);

  const sides = [[], []];
  anchors.forEach(({ point, level }, index) => {
    const [x, y] = point;
    if (labels[index]) sides[Number(x >= 0)].push({ x, y, level, label: labels[index] });
  });
  const callouts = sides.flatMap((side, index) => {
    const edge = index ? 218 : -218;
    const turn = index ? 200 : -200;
    let last = -Infinity;
    side.sort((a, b) => a.y - b.y);
    return side.map(({ x, y, level, label }) => {
      last = Math.max(y - 9, last + 22);
      return `<g class="workline-callout" style="--level:${level}"><path d="M${f1(x)} ${f1(y)}L${turn} ${f1(last)}H${edge}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.4"/><text x="${edge + (index ? 6 : -6)}" y="${f1(last + 3)}" text-anchor="${index ? 'start' : 'end'}">${label}</text></g>`;
    });
  });
  const result = parts.join('') + callouts.join('');
  cache.set(slug, result);
  return result;
}
