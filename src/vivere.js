// Marcus Aurelius, Meditations 5.1, translated by George Long.
export const arrivalQuote = [
  "In the morning when thou risest unwillingly,",
  "let this thought be present,",
  "I am rising to the work of a human being."
];

const paper = "#f5f1ee", ink = "#040305";
const duration = 8.01;
const playbackRate = 1.68;
const clamp = value => Math.max(0, Math.min(1, value));
const mix = (from, to, amount) => from + (to - from) * amount;
function ease(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function timeline(context) {
  return function draw(time, width, height, hero) {
    const beat = Math.min(2, Math.floor(time / 2));
    const entrance = ease((time - beat * 2) / .36);
    const exit = 1 - ease((time - (beat * 2 + 1.76)) / .24);
    const dark = beat === 1;
    const quote = arrivalQuote[beat].toUpperCase();
    const font = size => `700 ${size}px Georgia, serif`;

    context.save();
    context.fillStyle = dark ? ink : paper;
    context.fillRect(0, 0, width, height);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = dark ? paper : ink;
    context.font = font(100);
    const size = Math.min(width * .9 / context.measureText(quote).width * 100, height * .11);
    context.font = font(size);
    const pivot = quote.indexOf("OF A");
    const letterX = pivot < 0 ? width/2 : width/2 - context.measureText(quote).width/2 + context.measureText(quote.slice(0,pivot)).width + context.measureText("O").width/2;
    const focus = ease((time-5.48)/.6);
    context.globalAlpha = entrance * exit;
    context.fillText(quote, width / 2, height / 2 + (1 - entrance) * size * .42);

    const x = mix(letterX,width/2,focus);
    if(time>=5.48 && time<6.55){
      context.globalAlpha = (1-exit)*(1-ease((time-6.12)/.36));
      context.font=font(size*(1+focus*2));
      context.fillText("O",x,height/2);
    }
    if (time >= 6.05) {
      const open = ease((time - 6.05) / 1.4);
      const fade = ease((time - 7.18) / .83);
      const scale = Math.min(width, height);
      const openingWidth = mix(size * 1.38, width - hero.gutter * 2, open);
      const openingHeight = mix(size * 1.38, height - 2*hero.top, open);
      const centerY = mix(height / 2, height / 2, open);
      const radius = mix(size * .69, hero.radius, open);

      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = ease((time - 6.05) / .1);
      context.beginPath();
      context.roundRect((width - openingWidth) / 2, centerY - openingHeight / 2,
        openingWidth, openingHeight, radius);
      context.fill();
      context.globalAlpha = fade;
      context.fillRect(0, 0, width, height);
    }
    context.restore();
  };
}

export function startArrival(surface, hero, done) {
 const context=surface.getContext('2d');
 if(!context){done();return ()=>{}}
 const draw=timeline(context);
 window.scrollTo({top:0,left:0,behavior:'instant'});
 const controller=new AbortController();
 const {signal}=controller;
 let frame, start, bounds, pausedAt;
 function resize(){
   const ratio=Math.min(devicePixelRatio,2,2200/innerWidth);
   surface.width=Math.round(innerWidth*ratio);
   surface.height=Math.round(innerHeight*ratio);
   const rect=hero.getBoundingClientRect();
   const radius=parseFloat(getComputedStyle(hero).borderTopLeftRadius);
   bounds={top:(rect.top+scrollY)*ratio,gutter:rect.left*ratio,radius:radius*ratio};
 }
 function tick(now){
   start??=now;
   const elapsed=(now-start)*playbackRate/1000;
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
 surface.addEventListener('click',finish,{signal});
 for(const name of ['wheel','touchmove'])addEventListener(name,event=>{
   if(event.cancelable)event.preventDefault();
   finish();
 },{signal,passive:false});
 visibility();
 return cleanup;
}
