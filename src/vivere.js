
// Each coordinate is interpolated from the solid initial block.
// Units are fractions of cap height. No fonts or remote libraries required.
const widths={V:1.2,I:.276,E:.995,R:1.11,S:1.09,T:1.13,M:1.43,L:.92,A:1.24,O:1.36,F:.98,G:1.22,H:1.12};
const text=['VIVERE EST MILITARE','TO LIVE IS TO FIGHT'];
const clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
// The second title is drawn in flared capitals. Metrics are in cap-height units.
// Marcus Aurelius, Meditations 5.20 (Gregory Hays).
const capitals={
 W:[142,'M0 0 H27 Q23 3 26 12 L43 70 L65 0 H78 L100 70 L117 12 Q120 3 116 0 H142 Q138 3 135 12 L108 100 H93 L71 32 L49 100 H34 L7 12 Q4 3 0 0Z'],
 H:[90,'M0 0H25Q21 3 21 11V41H69V11Q69 3 65 0H90Q86 3 86 11V89Q86 97 90 100H65Q69 97 69 89V56H21V89Q21 97 25 100H0Q4 97 4 89V11Q4 3 0 0Z'],
 A:[101,'M0 100Q5 96 9 86L46 0H56L94 88Q97 96 101 100H76Q79 98 76 90L71 77H30L25 90Q22 98 25 100Z M36 62H65L50 27Z'],
 T:[85,'M0 0H85V19Q82 15 72 15H51V89Q51 97 55 100H30Q34 97 34 89V15H13Q3 15 0 19Z'],
 S:[77,'M70 3L72 23C61 13 22 8 22 26C22 44 76 36 76 71C76 97 47 108 6 97L3 76C20 90 58 91 58 74C58 54 4 63 4 28Q4 -9 70 3Z'],
 N:[95,'M0 0H20L74 69V10Q74 3 70 0H95Q91 3 91 11V100H76L21 31V89Q21 97 25 100H0Q4 97 4 89V11Q4 3 0 0Z'],
 D:[97,'M0 0H40C114 0 114 100 40 100H0Q4 97 4 89V11Q4 3 0 0Z M21 15V85H40C91 85 91 15 40 15Z'],
 I:[25,'M0 0H25Q21 3 21 11V89Q21 97 25 100H0Q4 97 4 89V11Q4 3 0 0Z'],
 E:[75,'M0 0H71L72 19Q68 15 60 15H21V41H62V56H21V85H60Q70 85 75 79L72 100H0Q4 97 4 89V11Q4 3 0 0Z'],
 Y:[96,'M0 0H28Q24 3 29 11L48 41L67 11Q72 3 68 0H96L57 57V89Q57 97 61 100H35Q39 97 39 89V57Z'],
 B:[85,'M0 0H47C82 0 89 33 68 47C96 58 87 100 48 100H0Q4 97 4 89V11Q4 3 0 0Z M21 15V41H46C66 41 66 15 46 15Z M21 55V85H47C72 85 72 55 47 55Z'],
 C:[96,'M91 7L93 29C68 5 20 11 20 50C20 89 68 95 93 71L91 93C49 114 2 94 2 50C2 6 49 -14 91 7Z'],
 M:[116,'M0 0H22L58 64L94 0H116Q112 3 112 11V89Q112 97 116 100H91Q95 97 95 89V30L61 89H55L21 30V89Q21 97 25 100H0Q4 97 4 89V11Q4 3 0 0Z'],
 O:[106], ' ':[34], '.':[22,'M11 82 A9 9 0 1 0 11 100 A9 9 0 1 0 11 82']
};
for(const item of Object.values(capitals))if(item[1])item[1]=new Path2D(item[1]);
const lines=['WHAT','STANDS','IN THE WAY','BECOMES','THE WAY.'].map(line=>{
 let x=0;const letters=Array.from(line,k=>{let [w,path]=capitals[k],pos=x+w/2;x+=w+2;return {k,w,path,pos}});
 return {letters,width:x-2}
});
const paper='#f5f1ee',ink='#040305';
function sweep(c,t,w,h,hero){
 const p=(a,b)=>smooth((t-a)/(b-a)),out=(a,b)=>1-(1-clamp((t-a)/(b-a)))**4;
 const negative=t>=3.23, light=t>=5.76;
 const bg=negative&&!light?ink:paper,fg=negative&&!light?paper:ink;
 c.save();c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.translate(w/2,h/2);
 const compact=Math.min(.145*h,.113*w),large=Math.min(w*.964/(lines[1].width/100),h*.373);
 const size=negative?compact*(1+.41*(1-out(3.23,3.75))):large*(1+.065*(1-out(2.62,3.22)));
 const close=p(5.11,5.92),pad=1.222*size;
 let ring;
 if(t<5.93)lines.forEach(({letters,width},j)=>{
   if(!negative&&j>1)return;
   const base=negative?(j-2)*pad:(j-.5)*pad;
   const shift=negative?0:(j===0?1:-1)*w*.142*(1-out(2.67,3.21))-w*(1-out(2.54,2.86));
   letters.forEach(({k,w:gw,pos,path})=>{
     let x=(pos-width/2)*size/100+shift,y=base;
     if(k==='O'){
       const s=mix(size,.275*Math.min(w*992/1586,h),close);
       ring=[x*(1-close),y*(1-close),s*mix(1.025,1.36,close),s,mix(.675,.5,close)];return;
     }
     if(!path)return;
     const u=clamp((Math.abs(j-2)*.24+Math.abs(pos/width-.5)));
     const fold=p(5.05+.13*(1-u),5.72+.11*(1-u));
     if(fold>=1)return;
     c.save();c.translate(x*(1-fold),y*(1-fold));c.scale(size/100*(1-fold),size/100*(1-fold));c.translate(-gw/2,-50);
     c.fill(path,'evenodd');c.restore();
   });
 });
 // Keep one continuous path from the letter counter to the image frame.
 const pageScale=Math.min(w/1586,h/992);
 const card={x:0,y:hero.top/2,w:w-hero.gutter*2,h:h-hero.top};
 const rest=.275*992*pageScale;
 if(t>=5.92)ring=[0,0,1.36*rest,rest,.5];
 if(ring){
   const [x,y,a,b,f]=ring;
   const open=clamp((t-5.96)/1.45);
   // Fast middle, soft landing. The vertical axis leads the horizontal slightly.
   const ease=u=>u*u/(u*u+1.65*(1-u)**3);
   const growth=ease(open),tall=ease(open+.24*open*(1-open));
   const rx=mix(x,card.x,growth),ry=mix(y,card.y,tall);
   const iw=mix(a-b+b*f,card.w,growth),ih=mix(b*f,card.h,tall);
   const edge=b*(1-f)/2*(1-growth)**1.45;
   const rounding=p(6.11,7.39);
   const rTop=mix(ih/2,32*pageScale,rounding),rBase=mix(ih/2,0,rounding);
   const shape=d=>{
     c.beginPath();
     c.roundRect(rx-iw/2-d,ry-ih/2-d,iw+2*d,ih+2*d,[rTop+d,rTop+d,rBase+d,rBase+d]);
   };
   const scene=p(5.54,5.805);
   const header=p(6.82,7.48);
   if(edge>.001){shape(edge);c.fillStyle=fg;c.fill();}
   // Open the letter directly onto the live landscape.
   c.globalCompositeOperation='destination-out';
   c.globalAlpha=scene;
   shape(0);c.fill();
   c.globalAlpha=header;
   c.fillRect(-w/2,-h/2,w,h);
 }
 c.restore();
}
const duration=8.01;
function capsule(c,x,y,w,h,r=h/2){
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill();
}
function oval(c,x,y,w,h,m){
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,m*h/2);
 if(m>0)c.roundRect(x-w*.285*m,y-h*.25*m,w*.57*m,h*.50*m,h*.25*m);
 c.fill('evenodd');
}
function glyph(c,k,m){
 const a=1-m,b=.26*m,d=1-b;
 c.beginPath();
 function poly(...pts){c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath()}
 switch(k){
 case 'I':c.rect(0,0,1,1);break;
 case 'V':poly(0,0,.267,0,.5,.699*m,.733,0,1,0,1-.348*m,1,.348*m,1);break;
 case 'A':poly(0,1,.349*m,0,1-.349*m,0,1,1,.754,1,.685,1-.163*m,.315,1-.163*m,.246,1);
 poly(.5,.46-.202*m,.5+.112*m,.46+.155*m,.5-.112*m,.46+.155*m);break;
 case 'M':poly(0,1,0,0,.3,0,.5,.578*m,.7,0,1,0,1,1,.812,1,.812,1-.592*m,.59,1,.41,1,.188,1-.592*m,.188,1);break;
 case 'T':poly(0,0,1,0,1,d-.49*m,1-.376*m,d-.49*m,1-.376*m,1,.376*m,1,.376*m,d-.49*m,0,d-.49*m);break;
 case 'H':poly(0,0,.245,0,.245,.368*m,.755,.368*m,.755,0,1,0,1,1,.755,1,.755,1-.368*m,.245,1-.368*m,.245,1,0,1);break;
 case 'L':poly(0,0,1-.695*m,0,1-.695*m,.744,1,.744,1,1,0,1);break;
 case 'E':case 'F':{
 let l=1-.72*m,r=1-.104*m;
 poly(0,0,1,0,1,.236,l,.236,l,.388,r,.388,r,.604,l,.604,l,.764,k==='E'?1:l,.764,k==='E'?1:l,1,0,1);break}
 case 'R':{
 let l=1-.746*m;
 c.moveTo(0,0);c.lineTo(1-.38*m,0);c.quadraticCurveTo(1,0,1,.336*m);
 c.quadraticCurveTo(1,.492,1-.193*m,.62);c.lineTo(1,1);c.lineTo(.691,1);
 c.lineTo(.506,1-.31*m);c.lineTo(.254,1-.31*m);c.lineTo(.254,1);c.lineTo(0,1);c.closePath();
 c.moveTo(.49-.236*m,.347-.116*m);c.lineTo(.49+.082*m,.347-.116*m);
 c.bezierCurveTo(.49+.29*m,.347-.116*m,.49+.29*m,.347+.116*m,.49+.082*m,.347+.116*m);
 c.lineTo(.49-.236*m,.347+.116*m);c.closePath();break}
 case 'S':{
 const C=(x,y,x2,y2,x3,y3)=>c.bezierCurveTo(x,y,x2,y2,x3,y3);
 c.moveTo(1,.31);c.lineTo(1-.28*m,.31);
 C(1-.29*m,.17,1-.695*m,.18,1-.695*m,.284);
 C(1-.695*m,.413,1,.288,1,.667);
 C(1,.92+.08*a,1-.175*m,1,1-.5*m,1);
 C(.18*m,1,0,1-.11*m,0,.665);c.lineTo(.28*m,.665);
 C(.305*m,.826,.72*m,.814,.72*m,.705);
 C(.72*m,.574,.03*m,.707,.03*m,.32);
 C(.03*m,.09*m,.215*m,0,.511*m,0);
 C(1-.18*m,0,1-.018*m,.09*m,1,.31);break}
 case 'G':{
 c.moveTo(1,.337);c.lineTo(1-.252*m,.337);
 c.bezierCurveTo(1-.32*m,.17,1-.766*m,.188,1-.766*m,.5);
 c.bezierCurveTo(1-.766*m,.847,1-.28*m,.819,1-.24*m,.627);
 c.lineTo(1-.488*m,.627);c.lineTo(1-.488*m,.44);c.lineTo(1,.44);
 c.lineTo(1,.526);c.bezierCurveTo(1,1-.15*m,1-.178*m,1,1-.49*m,1);
 c.bezierCurveTo(.184*m,1,0,1-.173*m,0,.5);
 c.bezierCurveTo(0,.171*m,.18*m,0,.51*m,0);
 c.bezierCurveTo(1-.21*m,0,1-.049*m,.12*m,1,.337);break}
 }
 c.fill('evenodd');
}
function timeline(c){
 const rows=text.map((line,j)=>{
   let pen=0,letters=[];
   for(let k of line){
     if(k===' '){pen+=.43;continue}
     let width=widths[k];letters.push({k,width,pos:pen+width/2});pen+=width+.063;
   }
   return {letters,width:pen-.063+(j?.31:.71)};
 });
 return function draw(t,w,h,hero){
 const p=(a,b)=>smooth((t-a)/(b-a)),ease=(a,b)=>1-(1-clamp((t-a)/(b-a)))**3;
 if(t>=2.94)return sweep(c,t-.40,w,h,hero);
 const W=Math.min(w*.952,h*2.42),H=W/rows[0].width;
 const cx=w/2,cy=h/2,fold=0;
 c.save();c.fillStyle=paper;c.fillRect(0,0,w,h);c.translate(cx,cy);c.fillStyle=ink;c.translate(w*1.05*clamp((t-2.585)/.355)**3,0);
 const rings=[];
 rows.forEach(({letters,width},j)=>{
    const step=W/letters.length,base=(j?1:-1)*.634*H;
    letters.forEach(({k,pos,width:gw},i)=>{
      const u=i/(letters.length-1),rise=ease(.59*u+j*.089,.59*u+j*.089+.48);
      if(!rise)return;
      const m=p(.934+u*.142+j*.044,1.454+u*.142+j*.044);
      let x=mix(-W/2+step*(i+.5),H*(pos-width/2),m);
      let y=base+H*(1-rise)/2;
      let gwpx=mix(step*.927,gw*H,m),gh=H*rise;
      if(k==='O'){
        const merge=0;
        rings.push([mix(x,0,merge),y,mix(gwpx,1.36*.275*h,merge),mix(gh,.275*h,merge),m]);
        return;
      }
      const shrink=1;
      c.save();c.translate(x,y);c.scale(gwpx*shrink,gh*shrink);c.translate(-.5,-.5);glyph(c,k,m);c.restore();
    });
    let punct=p(1.344,1.611);
    if(punct>0){
      const x=H*(width/2-(j?.135:.276))*(1-fold);
      if(j)capsule(c,x,base+.373*H,.254*H*punct,.254*H*punct);
      else capsule(c,x,base,.52*H*punct,.187*H*punct,0);
    }
 });
 for(let r of rings)oval(c,...r); c.restore();
 };
}

export function startArrival(surface, hero, done) {
 const draw=timeline(surface.getContext('2d'));
 const controller=new AbortController();
 const {signal}=controller;
 let frame, start, bounds, pausedAt;
 function resize(){
   const ratio=Math.min(devicePixelRatio,2,2200/innerWidth);
   surface.width=Math.round(innerWidth*ratio);
   surface.height=Math.round(innerHeight*ratio);
   bounds={top:hero.offsetTop*ratio,gutter:hero.offsetLeft*ratio};
 }
 function tick(now){
   start??=now;
   const elapsed=(now-start)/1000;
   if(elapsed>=duration)return finish();
   draw(elapsed,surface.width,surface.height,bounds);
   frame=requestAnimationFrame(tick);
 }
 function cleanup(){controller.abort();cancelAnimationFrame(frame)}
 function finish(){cleanup();done()}
 function visibility(){
   if(document.hidden){
     pausedAt=performance.now();
     cancelAnimationFrame(frame);
   }else{
     if(start!=null && pausedAt!=null)start+=performance.now()-pausedAt;
     pausedAt=null;
     frame=requestAnimationFrame(tick);
   }
 }
 resize();
 draw(0,surface.width,surface.height,bounds);
 document.addEventListener('visibilitychange',visibility,{signal});
 addEventListener('resize',resize,{signal});
 addEventListener('keydown',e=>{if(['Escape','Enter',' ','ArrowDown','PageDown','Tab'].includes(e.key))finish()},{signal});
 for(const name of ['click','wheel','touchmove'])addEventListener(name,finish,{signal,passive:true});
 visibility();
 return cleanup;
}
