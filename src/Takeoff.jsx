import {SceneSwitch} from "./SceneHeading"
﻿import "./takeoff.css"

function drawTakeoff(section, progress, reduced){
  const phase=(start,end)=>Math.min(1,Math.max(0,(progress-start)/(end-start)))
  section.style.setProperty("--takeoff-copy",phase(.04,.42))
  const flight=phase(.26,.88)
  const trail=section.querySelector(".takeoff-trail")
  const plane=section.querySelector(".takeoff-plane")
  const length=trail.getTotalLength()
  const distance=length*flight
  const point=trail.getPointAtLength(distance)
  const before=trail.getPointAtLength(Math.max(0,distance-2))
  const angle=Math.atan2(point.y-before.y,point.x-before.x)*180/Math.PI
  trail.style.strokeDashoffset=1-flight
  plane.style.opacity=reduced?1:phase(.26,.36)
  plane.setAttribute("transform",`translate(${point.x} ${point.y}) rotate(${angle})`)
}

export default function Takeoff({useProgress}){
  const root=useProgress(drawTakeoff)
  return <section className="takeoff" ref={root} aria-labelledby="takeoff-title">
    <div className="takeoff-page">
      <div className="takeoff-content">
        <h3>A little about me</h3>
        <h2 id="takeoff-title">
          <span className="takeoff-row">I look up</span>
          <span className="takeoff-row">at every <svg className="takeoff-fan" viewBox="-50 -50 100 100" aria-hidden="true">
            {Array.from({length:16},(_,i)=><path key={i} fill="currentColor" transform={`rotate(${i*22.5})`} d="M0 0C19-11 23-30 16-46L7-49C17-25 10-11 0 0Z"/>)}
            <circle r="3" fill="currentColor"/>
          </svg></span>
          <span className="takeoff-row takeoff-last">single <strong>takeoff.</strong></span>
        </h2>
        <p>I am a multidisciplinary designer. I love planes and rockets for the same reason I love design. Hundreds of small decisions come together in one effortless moment.</p>
      </div>
      <svg className="takeoff-course" viewBox="0 0 800 340" fill="none" aria-hidden="true">
        <path className="takeoff-trail" pathLength="1" d="M12 296C145 281 221 342 351 305C455 275 542 187 481 156C422 124 333 184 349 233C372 310 559 348 756 68"/>
        <g className="takeoff-plane">
          <path fill="currentColor" d="M49 0C45-5 36-6 28-6L10-6-12-41h-7l8 36-21 1-9-12h-6l4 13-7 3 7 3-4 13h6l9-12 21 1-8 36h7L10 6h18c8 0 17-1 21-6Z"/>
          <path stroke="#fff5df" strokeWidth="1.2" d="M-37 0H39M27-4l6 1m-6 7 6-1"/>
        </g>
      </svg>
    </div>
    <SceneSwitch/>
  </section>
}
