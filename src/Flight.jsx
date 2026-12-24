import Takeoff from "./Takeoff"
import SceneHeading from "./SceneHeading"
﻿import {useId,useLayoutEffect,useRef} from "react"
import "./flight.css"

export function useProgress(draw, count=1){
  const root=useRef(null)
  useLayoutEffect(()=>{
    const el=root.current, motion=matchMedia("(prefers-reduced-motion: reduce)")
    let frame
    function update(){
      frame=0
      const {top,height}=el.getBoundingClientRect()
      const h=el.firstElementChild.offsetHeight
      draw(el,motion.matches?1:Math.max(0,Math.min(1,-top/(height-h))),motion.matches)
    }
    function schedule(){frame ||= requestAnimationFrame(update)}
    update()
    addEventListener("scroll",schedule)
    addEventListener("resize",schedule)
    motion.addEventListener("change",schedule)
    return ()=>{
      cancelAnimationFrame(frame)
      removeEventListener("scroll",schedule)
      removeEventListener("resize",schedule)
      motion.removeEventListener("change",schedule)
    }
  },[count])
  return root
}
const skills=["UX research","Product design","Project management","User interviews","Journey mapping","Wireframing","Prototyping","Usability testing","Design systems","Visual identity","Feature prioritization","Design strategy"]
// Orthographic projection with the north pole tilted toward the viewer.
function arc(latitude,angle){
  return Array.from({length:101},(_,i)=>{
    const a=latitude?i*Math.PI*2/100:angle
    const b=latitude?angle:i*Math.PI/100
    const x=Math.sin(b)*Math.cos(a),z=Math.sin(b)*Math.sin(a),y=Math.cos(b)
    return (i?"L":"M")+(500+480*x).toFixed(2)+" "+(500-480*(.84*y-.543*z)).toFixed(2)
  }).join("")
}
const grid=[...Array.from({length:18},(_,i)=>arc(false,i*Math.PI/9)),
  ...Array.from({length:9},(_,i)=>arc(true,(i+1)*Math.PI/10))]
const orbitSteps=120
const routes=skills.map((_,index)=>{
  const tilt=(index*31-65)*Math.PI/180
  const phase=index*2.39996
  const points=Array.from({length:orbitSteps+1},(_,step)=>{
    const angle=phase+step/orbitSteps*2*Math.PI
    const x=470*Math.cos(angle)
    const y=(120+index%4*72)*Math.sin(angle)
    return [500+x*Math.cos(tilt)-y*Math.sin(tilt),500+x*Math.sin(tilt)+y*Math.cos(tilt)]
  })
  return {points,path:points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2)).join("")}
})

function flight(el,p){
  const range=(start,end)=>Math.min(1,Math.max(0,(p-start)/(end-start)))
  el.style.setProperty("--heading-exit",range(.09,.25))
  const approach=Math.max(0,1-el.getBoundingClientRect().top/innerHeight)
  el.style.setProperty("--heading-entry",Math.min(1,approach*1.4))
  el.style.setProperty("--tool-ink",Math.min(1,approach*.7+range(0,.075)*.3))
  el.querySelectorAll("[data-wire]").forEach((line,i)=>{
    const start=.12+i*.006
    line.style.strokeDashoffset=1-range(start,start+.18)
  })
  const labels=el.querySelectorAll(".skill-label")
  const reveals=el.querySelectorAll(".route-reveal")
  el.querySelectorAll(".skill-route").forEach((route,i)=>{
    const start=.36+i*.024
    const travel=range(start,start+.27)
    const step=Math.min(orbitSteps-1,Math.floor(travel*orbitSteps))
    const fraction=travel*orbitSteps-step
    const [x,y]=routes[i].points[step]
    const [nextX,nextY]=routes[i].points[step+1]
    const heading=Math.atan2(nextY-y,nextX-x)*180/Math.PI
    route.style.opacity=range(start,start+.035)
    route.querySelector(".jet").setAttribute("transform",
      "translate("+(x+(nextX-x)*fraction)+" "+(y+(nextY-y)*fraction)+") rotate("+heading+")")
    reveals[i].style.strokeDashoffset=1-travel
    labels[i].style.setProperty("--pop",range(start+.15,start+.23))
  })
}

export default function Flight(){
  const root=useProgress(flight)
  const maskId=useId()
  return <>
    <section className="ascent"  ref={root}>
      <div>
        <SceneHeading className="skills-title" lead="Design has many" title="flight paths.">
          <svg className="skills-tool" viewBox="0 0 180 144" aria-hidden="true" fill="none" stroke="currentColor">
            <path className="tool-guide" pathLength="1" d="M14 114 73 49m33 29 60-60"/>
            <path className="tool-curve" pathLength="1" d="M14 114C73 49 106 78 166 18"/>
            <path className="tool-nib" pathLength="1" d="m82 94 13-40 28-12 14 14-12 28-43 10Zm0 0 24-24m17-28 8-8 14 14-8 8M109 67a3 3 0 1 0 0 .1Z"/>
            <g className="tool-points" fill="#09090d">
              <rect x="10" y="110" width="8" height="8" rx="1"/>
              <rect x="162" y="14" width="8" height="8" rx="1"/>
              <circle cx="73" cy="49" r="3"/>
              <circle cx="106" cy="78" r="3"/>
            </g>
          </svg>
        </SceneHeading>
        <svg className="globe" viewBox="0 0 1000 1000" fill="none" stroke="white" aria-hidden="true">
          <defs>{routes.map(({path},i)=><mask key={i} id={maskId+i} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
            <path className="route-reveal" d={path} pathLength="1" strokeWidth="10"/>
          </mask>)}</defs>
          <circle data-wire="" cx="500" cy="500" r="480" pathLength="1" strokeWidth="2.5"/>
          {grid.map((d,i)=><path data-wire="" key={i} d={d} pathLength="1" strokeWidth={i<18?1.4:2}/>)}
          {routes.map(({path},i)=><g className="skill-route" key={i}>
            <path d={path} mask={"url(#"+maskId+i+")"} strokeDasharray="4 9" strokeWidth="2.7"/>
            <path className="jet" strokeWidth="2.4" fill="#09090d" d="M16 0 Q14 -3 6 -3 L-4 -15 H-8 L-4 -3 L-12 -2 L-15 -6 H-17 L-15 0 L-17 6 H-15 L-12 2 L-4 3 L-8 15 H-4 L6 3 Q14 3 16 0Z"/>
          </g>)}
        </svg>
        <ul>{skills.map((skill,index)=><li key={skill} style={{"--angle":(-90+index*30)+"deg"}}>
          <span className="skill-label">{skill}</span>
        </li>)}</ul>
      </div>
      <span id="services"/>
    </section>
    <Takeoff useProgress={useProgress}/>
  </>
}
