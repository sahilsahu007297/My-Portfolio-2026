import { useEffect, useRef } from "react";
import "./DistortionPointer.css";

// React Bits Ripple Distortion brush and swirl, encoded as an RG displacement
// map so the source can be live text, canvas or imagery beneath the pointer.
function makeBrush() {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext("2d");
  const image=ctx.createImageData(96,96);
  const edge=Math.exp(-5);
  for(let y=0;y<96;y++) for(let x=0;x<96;x++){
    const radius=Math.hypot((x-47.5)/47.5,(y-47.5)/47.5);
    const brush=Math.max(0,(Math.exp(-5*radius*radius)-edge)/(1-edge))*(.55+.45*Math.cos(radius*Math.PI*2*.5));
    const angle=brush*Math.PI*2;
    const i=(y*96+x)*4;
    image.data[i]=128+127*Math.sin(angle)*brush;
    image.data[i+1]=128+127*Math.cos(angle)*brush;
    image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  return canvas.toDataURL();
}

export default function DistortionPointer(){
  const root=useRef(null),map=useRef(null),displacement=useRef(null);
  useEffect(()=>{
    const layer=root.current, media=matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const stamps=[...layer.querySelectorAll(".distortion-stamp")];
    let next=0,lastX=-100,lastY=-100;
    function reset(){
      for(const stamp of stamps) stamp.getAnimations().forEach(animation=>animation.cancel());
      lastX=lastY=-100;
    }
    function move(e){
      if(e.target.closest?.(".further-hero,.about-scene") || !media.matches || e.pointerType!=="mouse" || document.querySelector("dialog[open],[data-native-cursor]"))return;
      if(Math.hypot(e.clientX-lastX,e.clientY-lastY)<15)return;
      if(!map.current.hasAttribute("href"))map.current.setAttribute("href",makeBrush());
      const size=44*Math.min(1,Math.max(.5,innerWidth/1280));
      displacement.current.setAttribute("scale",size*.075);
      const stamp=stamps[next];next=(next+1)%stamps.length;
      stamp.getAnimations().forEach(animation=>animation.cancel());
      Object.assign(stamp.style,{left:e.clientX+"px",top:e.clientY+"px",width:size+"px",height:size+"px"});
      stamp.animate([{opacity:.55,transform:"translate(-50%,-50%) scale(1)"},{opacity:0,transform:"translate(-50%,-50%) scale(1.65)"}],{duration:360,easing:"ease-out"});
      lastX=e.clientX;lastY=e.clientY;
    }
    window.addEventListener("pointermove",move,{passive:true});window.addEventListener("blur",reset);
    media.addEventListener("change",reset);
    return ()=>{window.removeEventListener("pointermove",move);window.removeEventListener("blur",reset);media.removeEventListener("change",reset);reset()};
  },[]);
  return <div ref={root} className="distortion-pointer" aria-hidden="true">
    <svg width="0" height="0"><defs><filter id="rb-live-brush" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage ref={map} x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="brush"/>
      <feDisplacementMap ref={displacement} in="SourceGraphic" in2="brush" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs></svg>
    {Array.from({length:10},(_,i)=><i className="distortion-stamp" key={i}/>)}
  </div>;
}
