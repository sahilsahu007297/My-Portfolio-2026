import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { notes, stops } from "./flightNotes";
import Scenery from "./OrbitalScenery";

const flightPath = "M 5 78 C 10 62 19 61 24 60 S 39 57 45 48 S 59 36 65 36 S 84 34 95 7";
// Parametric distances keep every marker on the drawn Bézier, including at narrow widths.
const frameCopy = "With the team, I narrow the opportunity to one audience and one behaviour we want to change.";

export function FlightMap({reduced}) {
  const root=useRef(null), path=useRef(null), markers=useRef([]);
  const [index,setIndex]=useState(0);
  const [stage,title,body]=notes[index];
  useLayoutEffect(()=>{
    if(!reduced && root.current.closest("[data-hero-motion]")) return;
    const point=path.current.getPointAtLength(stops[index]*path.current.getTotalLength());
    const guide=root.current.querySelector(".orb-guide");
    guide.style.left=point.x+"%";guide.style.top=point.y+"%";
  },[index,reduced]);
  useLayoutEffect(()=>{
    const length=path.current.getTotalLength();
    markers.current.forEach((button,i)=>{
      const point=path.current.getPointAtLength(stops[i]*length);
      button.style.left=point.x+"%";
      button.style.top=point.y+"%";
    });
  },[]);
  useEffect(()=>{
    const slot=root.current.closest(".orb-slot");
    const sync=e=>setIndex(e.detail);
    slot.addEventListener("orbital-stage",sync);
    return ()=>slot.removeEventListener("orbital-stage",sync);
  },[]);
  function select(i,focus=false) {
    const next=(i+notes.length)%notes.length;
    if (!reduced && root.current.closest("[data-hero-motion]")) {
      const slot=root.current.closest(".orb-slot");
      const start=slot.getBoundingClientRect().top+scrollY;
      const travel=Number(slot.dataset.journeyLength);
      if (travel>0) scrollTo({top:start+travel*(next/(notes.length-1)),behavior:"instant"});
    }
    setIndex(next);
    if(focus) markers.current[next].focus({preventScroll:true});
  }
  return <div ref={root} className="orbital-scene orb-workflow">
    <div className="orb-board"><Scenery name="workflow" alt="Overhead view of the orbital station and its flight chart."/></div>
    <header><p className="orb-kicker">Process</p><h2 id="workflow-title">How ideas <br/>take flight</h2></header>
    <div className="orb-map" role="group" aria-label="Workflow stages" onKeyDown={e=>{
      if(["ArrowRight","ArrowLeft","Home","End"].includes(e.key)){
        e.preventDefault();
        select(e.key==="Home"?0:e.key==="End"?notes.length-1:index+(e.key==="ArrowRight"?1:-1),true);
      }
    }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={flightPath} className="orb-route-base"/>
        <path ref={path} d={flightPath} pathLength="1" strokeDasharray="1" strokeDashoffset={1-stops[index]} className="orb-route-active"/>
      </svg>
      {notes.map(([label],i)=><button type="button" key={label} ref={node=>{markers.current[i]=node;}}
        className={"orb-marker "+([4,5,7].includes(i)?"minor":"")} aria-label={label} aria-pressed={i===index} aria-controls="field-note-copy" onClick={()=>select(i)}>
        <i aria-hidden="true"/><span>{label}</span></button>)}
      <img className="orb-guide orb-chart-guide" src="/orbital-art/ship.webp" alt="" data-to="light" data-from="capture"/>
    </div>
    <article className="orb-note">
      <div id="field-note-copy" aria-live="polite"><small>{String(index+1).padStart(2,"0")} / 08 · {stage}</small>
        <h3>{stage==="Frame"?"Choose the bet":title}</h3><p>{stage==="Frame"?frameCopy:body}</p>
      </div>
      <div className="orb-note-controls"><button aria-label="Previous field note" onClick={()=>select(index-1)}>←</button>
        <button aria-label="Next field note" onClick={()=>select(index+1)}>→</button></div>
    </article>
  </div>;
}

