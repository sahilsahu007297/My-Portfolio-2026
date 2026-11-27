import { useEffect, useRef } from 'react';

export default function WaterName({ hero, water, reduced }) {
  const canvas=useRef();
  useEffect(()=>{
    let disposed=false;
    function draw(){
      if(disposed) return;
      const w=hero.current.clientWidth,h=hero.current.clientHeight;
      const c=canvas.current, d=Math.min(devicePixelRatio,2);
      c.width=w*d;c.height=h*d;
      const ctx=c.getContext('2d');ctx.scale(d,d);
      ctx.font=`400 ${w*.25}px Display`;
      const m=ctx.measureText('SAHIL SAHU');
      const sy=h*(w<700?.34:.46)/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
      ctx.save();ctx.translate(w*.018,h*.585-m.actualBoundingBoxDescent*sy);
      ctx.scale(w*.964/m.width,sy);const ink=ctx.createLinearGradient(0,-m.actualBoundingBoxAscent,0,0);ink.addColorStop(0,'#142a35');ink.addColorStop(.8,'#19343e');ink.addColorStop(1,'#31535c');ctx.fillStyle=ink;
      ctx.fillText('SAHIL SAHU',0,0);ctx.restore();
      // The bottom edge meets the same live water surface, rather than a separate fill.
      ctx.globalCompositeOperation='destination-in';
      const edge=ctx.createLinearGradient(0,h*.578,0,h*.5855);
      edge.addColorStop(0,'#fff');edge.addColorStop(1,'transparent');
      ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);

    }
    const observer=new ResizeObserver(draw);observer.observe(hero.current);
    document.fonts.load('100px Display').then(draw);
    return()=>{disposed=true;observer.disconnect();};
  },[hero,water,reduced]);
  return <h1 id="name" className="water-name" aria-label="Sahil Sahu"><canvas ref={canvas} aria-hidden="true"/></h1>;
}
