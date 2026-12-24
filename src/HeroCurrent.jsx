import {useLayoutEffect,useRef} from "react"

// The red and green channels encode horizontal and vertical displacement.
// Only the displaced hero is painted, never the map itself.
function makeLens(){
  const surface=document.createElement("canvas")
  surface.width=surface.height=96
  const ctx=surface.getContext("2d")
  const pixels=ctx.createImageData(96,96)
  for(let i=0;i<96*96;i++){
    const x=(i%96-47.5)/48,y=(Math.floor(i/96)-47.5)/48
    const r=Math.hypot(x,y)
    const a=3*r+Math.atan2(y,x)
    pixels.data.set([128-220*x+36*Math.sin(a)*r,128-220*y-36*Math.cos(a)*r,128,
      255*Math.max(0,1-r*r)**2],4*i)
  }
  ctx.putImageData(pixels,0,0)
  return surface.toDataURL()
}

const steps=Array.from({length:10},(_,i)=>i)
export default function HeroCurrent(){
  const filter=useRef(null)
  useLayoutEffect(()=>{
    const node=filter.current
    const hero=node.closest(".vista")
    const lenses=[...node.querySelectorAll("feImage")]
    const enabled=matchMedia("(any-pointer:fine) and (prefers-reduced-motion:no-preference)")
    const points=lenses.map(()=>({x:0,y:0}))
    let frame=0,previous=0,lastMove=0,x=0,y=0,src
    function clear(){
      cancelAnimationFrame(frame)
      frame=0
      hero.style.removeProperty("filter")
    }
    function draw(now){
      const age=Math.max(0,now-lastMove)
      if(age>650||hero.querySelector("dialog[open]"))return clear()
      const dt=Math.min(42,Math.max(1,now-previous))
      previous=now
      const decay=Math.min(1,(650-age)/500)
      let target={x,y}
      points.forEach((point,i)=>{
        const follow=1-Math.exp(-dt/(i?33:17))
        point.x+=(target.x-point.x)*follow
        point.y+=(target.y-point.y)*follow
        const size=(146-10*i)*decay
        const lens=lenses[points.length-1-i]
        lens.setAttribute("x",point.x-size/2)
        lens.setAttribute("y",point.y-size/2)
        lens.setAttribute("width",size)
        lens.setAttribute("height",size)
        target=point
      })
      node.lastElementChild.setAttribute("scale",38*decay)
      frame=requestAnimationFrame(draw)
    }
    function move(event){
      if(!enabled.matches||event.pointerType==="touch"||hero.dataset.arrival==="loading"||hero.querySelector("dialog[open]"))return
      const rect=hero.getBoundingClientRect()
      x=event.clientX-rect.left
      y=event.clientY-rect.top
      lastMove=performance.now()
      if(frame)return
      if(!src){
        src=makeLens()
        lenses.forEach(lens=>lens.setAttribute("href",src))
      }
      points.forEach(point=>Object.assign(point,{x,y}))
      previous=lastMove
      draw(lastMove)
      hero.style.filter="url(#hero-current)"
    }
    hero.addEventListener("pointermove",move)
    hero.addEventListener("pointerleave",clear)
    enabled.addEventListener("change",clear)
    window.addEventListener("blur",clear)
    return ()=>{
      clear()
      hero.removeEventListener("pointermove",move)
      hero.removeEventListener("pointerleave",clear)
      enabled.removeEventListener("change",clear)
      window.removeEventListener("blur",clear)
    }
  },[])
  return <svg width="0" height="0" style={{position:"absolute",pointerEvents:"none"}} aria-hidden="true">
    <defs><filter ref={filter} id="hero-current" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
      <feFlood floodColor="#808080" result="neutral"/>
      {steps.map(i=><feImage key={i} result={"lens"+i}/>)}
      <feMerge result="flow">
        <feMergeNode in="neutral"/>
        {steps.map(i=><feMergeNode key={i} in={"lens"+i}/>)}
      </feMerge>
      <feDisplacementMap in="SourceGraphic" in2="flow" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs>
  </svg>
}
