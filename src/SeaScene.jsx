import { useEffect, useRef, useState, useId } from 'react';

export function useArrival(reduced) {
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let live=true;
    const image=new Image(); image.src='/assets/carrier-daylight.webp';
    const timer=new Promise(resolve=>setTimeout(resolve,reduced?0:850));
    Promise.all([timer,document.fonts.ready,image.decode().catch(()=>{})]).then(()=>{if(live)setReady(true)});
    const fallback=setTimeout(()=>{if(live)setReady(true)},6000);
    return()=>{live=false;clearTimeout(fallback)};
  },[reduced]);
  return ready;
}
export function Monogram(){
 const id=useId().replaceAll(':','');
 return <svg className="sahil-monogram signature-monogram" viewBox="27 5 51 85" aria-hidden="true">
  <defs>
   <linearGradient id={`${id}-ink`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#112c38"/><stop offset=".44" stopColor="#294b55"/><stop offset=".51" stopColor="#71898a"/><stop offset=".58" stopColor="#193641"/><stop offset="1" stopColor="#0d2632"/></linearGradient>
   <mask id={`${id}-cut`}><rect x="20" width="65" height="100" fill="white"/><path d="M27 50L78 39" stroke="black" strokeWidth=".65"/></mask>
  </defs>
  <path className="signature-s" fill={`url(#${id}-ink)`} mask={`url(#${id}-cut)`} d="M66 11H65L63 15C49 3 32 12 33 27C33 39 43 43 53 48C64 53 68 57 68 67C68 81 49 87 39 77C36 74 34 69 33 64L32 64L33 85H34L36 80C49 90 68 83 72 70C77 54 65 46 53 40C41 34 38 31 38 23C37 12 46 8 54 12C60 15 63 22 66 30L67 30Z"/>
 </svg>;
}
export function Preloader({ready}) {
 return <div className={`sea-preloader reference-loader ${ready?'is-ready':''}`} role="status" aria-label={ready?'Portfolio ready':'Loading Sahil Sahu portfolio'}>
  {['left','right'].map(side=><div key={side} aria-hidden="true" className={`curtain curtain-${side}`}><span>Sahil Sahu</span></div>)}
 </div>;
}
function Rig({x,y,scale}) {
 return <g transform={`translate(${x} ${y}) scale(${scale})`}><g fill="#324d56"><path d="M0 0h125v10H0zM10 10h7v44h-7zM104 10h7v44h-7zM13 30h95v4H13zM18-18h34V0H18zM83-12h27V0H83z"/><path d="M58 0l12-86h5L89 0h-6L72-70 64 0z"/></g><g stroke="#324d56" strokeWidth="2" fill="none"><path d="M61-10l23-17-20-13 16-14-12-12M8 12l102 39M109 12L14 51M0-4v-7h125V0M32-18v-12l70-26M32-30l67-19M98-51v28"/></g><path d="M-9 55h139" stroke="#dae8e5" opacity=".5"/></g>;
}
export function SeaDepth(){
 return <div className="sea-depth" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="none"><g opacity=".28"><Rig x={1340} y={512} scale={.22}/><Rig x={1430} y={513} scale={.15}/><Rig x={120} y={515} scale={.25}/></g><g fill="#637d86" opacity=".4"><path d="M325 525h34l-5 4h-24zM337 520h12v5h-12zM342 516h1v4h-1zM1180 524h23l-4 3h-16zM1189 520h8v4h-8z"/></g></svg><img className="escort escort-far" src="/assets/hero-ship.webp" alt=""/><img className="escort escort-near" src="/assets/hero-ship.webp" alt=""/></div>;
}
export function SurfaceContact({ready,reduced,paused,vessel}){
 const ref=useRef();
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d');let frame,start=performance.now(),last=start,t=0;
  function draw(now){
   const box=canvas.getBoundingClientRect(),w=box.width,h=box.height,d=Math.min(devicePixelRatio,1.5);
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
   if(!paused&&!document.hidden)t+=(now-last)/1000;last=now;
   const age=reduced?20:t;
   const ship=vessel.current?.getBoundingClientRect();
   function foam(left,y,width,strength){
    const time = reduced ? 0 : t;
    for (let i = 0; i < 340; i++) {
      const p = i / 339;
      const grain = Math.sin(i * 78.23) * .5 + .5;
      const swell = Math.sin(time * 1.4 + p * 32);
      const wash = Math.pow(1 - p, 2) + .7 * Math.pow(p, 8);
      const spread = width * (.004 + .014 * wash);
      const x = left + p * width + Math.sin(time + i) * spread * .15;
      const depth = grain * grain * spread + swell * spread * .15;
      ctx.fillStyle = 'rgba(242,253,255,' + strength * (.19 + grain * .48) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y + depth, width * (.0018 + grain * .0045), .45 + grain * spread * .14, -.03, 0, Math.PI * 2);
      ctx.fill();
    }
   }
   if(ship && ready) foam(ship.left-box.left+ship.width*.14, ship.top-box.top+ship.height*.83, ship.width*.72, 1);
   function splash(impact,left,y,width,power){
    const a=age-impact;if(a<0||a>3)return;
    const fade=Math.max(0,1-a/3);
    ctx.strokeStyle=`rgba(215,240,240,${fade*.35})`;ctx.lineWidth=1.5;
    for(let j=0;j<3;j++){ctx.beginPath();ctx.ellipse(left+width/2,y,width*(.5+a*.17)+j*9,2+a*4+j*1.5,0,0,Math.PI*2);ctx.stroke()}
    for(let i=0;i<150;i++){const seed=(Math.sin(i*51.7)*43758.5)%1;const p=i/149;const velocity=power*(.25+Math.abs(seed)*.75);const dy=-velocity*a+65*a*a;
     if(dy>6)continue;ctx.fillStyle=`rgba(230,247,246,${fade*.65})`;ctx.beginPath();ctx.ellipse(left+p*width+seed*a*30,y+dy,1+fade,1+fade*2,seed,0,Math.PI*2);ctx.fill();}
   }
   if(ready&&ship){splash(5.6,ship.left-box.left+ship.width*.65,ship.top-box.top+ship.height*.83,ship.width*.12,18)}
   frame=requestAnimationFrame(draw);
  }frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
 },[ready,reduced,paused,vessel]);
 return <canvas ref={ref} className="surface-contact" aria-hidden="true"/>;
}
