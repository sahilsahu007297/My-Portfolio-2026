import {useEffect,useRef} from "react"

export default function FooterParticles(){
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    const image=new Image();
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const points=[];
    let visible=false,frame=0,width=0,height=0;
    let seed=37891;
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    function paint(now){
      frame=0;
      ctx.clearRect(0,0,width,height);
      const scale=Math.min(width/380,height/246);
      const left=(width-380*scale)/2,top=(height-246*scale)/2;
      const time=reduced.matches?0:now*.001;
      for(const point of points){
        const wave=Math.sin(time*1.6+point.phase);
        const curl=Math.sin(time*1.3+point.x*.023-point.y*.031)*point.flex;
        const x=left+(point.x+wave*point.drift+curl*.6)*scale;
        const y=top+(point.y+Math.cos(time+point.phase)*point.drift+curl)*scale;
        const size=Math.max(.55,point.size*Math.min(scale,1.55));
        ctx.globalAlpha=point.opacity*(.79+.21*wave);
        ctx.fillRect(x,y,size,size);
      }
      if(visible&&!reduced.matches)frame=requestAnimationFrame(paint);
    }
    function refresh(){
      cancelAnimationFrame(frame);
      if(visible||reduced.matches)paint(performance.now());
    }
    function resize(){
      const box=canvas.getBoundingClientRect();
      width=box.width;
      height=box.height;
      const dpr=Math.min(1.75,devicePixelRatio);
      canvas.width=Math.round(width*dpr);
      canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.fillStyle="#fafafa";
      refresh();
    }
    image.onload=()=>{
      const sample=document.createElement("canvas");
      sample.width=380;
      sample.height=246;
      const source=sample.getContext("2d",{willReadFrequently:true});
      source.drawImage(image,0,0,380,246);
      const {data}=source.getImageData(0,0,380,246);
      for(let y=0;y<246;y+=1.8)for(let x=0;x<380;x+=1.8){
        const brightness=data[(Math.floor(y)*380+Math.floor(x))*4]/255;
        if(brightness<.055)continue;
        const luminance=Math.pow(brightness,.64);
        if(random()>luminance*.96)continue;
        points.push({x:x+random()*.8,y:y+random()*.8,opacity:.23+luminance*.77,
          phase:random()*6.28,drift:.25+random()*.7,
          flex:x>190&&y>87?2.6:1.0,size:.55+random()*.65});
      }
      for(let i=0;i<550;i++){
        const angle=random()*Math.PI*2,radius=35+random()*145;
        points.push({x:190+Math.cos(angle)*radius,y:107+Math.sin(angle)*radius*.64,
          opacity:.08+random()*.4,phase:random()*6.28,drift:1+random()*5,flex:0,size:.5+random()*.75});
      }
      canvas.dataset.ready="true";
      refresh();
    };
    image.src="/assets/footer-hand.png";
    const sizeObserver=new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});
    observer.observe(canvas);
    reduced.addEventListener("change",refresh);
    return ()=>{
      cancelAnimationFrame(frame);
      image.onload=null;
      sizeObserver.disconnect();
      observer.disconnect();
      reduced.removeEventListener("change",refresh);
    };
  },[]);
  return <div className="footer-particles" aria-hidden="true">
    <img src="/assets/footer-hand.png" alt="" loading="lazy"/>
    <canvas ref={ref}/>
  </div>;
}
