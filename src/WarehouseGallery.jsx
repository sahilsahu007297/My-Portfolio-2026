import { useRef, useState } from "react";
import ScreenRibbon from "./ScreenRibbon";
import "./warehouse.css";
import "./project-orbit.css";

export default function Gallery({kind, items, reduced, openProject}) {
  const [position,setPosition]=useState(kind==="featured" ? items.findIndex(project=>project.slug==="talio") : 0);
  const link=useRef(null);
  const index=((position%items.length)+items.length)%items.length;
  const item=items[index];
  return <section id={kind} className="work-reel" aria-labelledby={kind+"-title"} aria-roledescription="carousel"
    onKeyDown={e=>{
      if(e.key!=="ArrowLeft" && e.key!=="ArrowRight")return;
      e.preventDefault();setPosition(p=>p+(e.key==="ArrowRight"?1:-1));
    }}>
    <div className="work-topline">
      <div><h2 id={kind+"-title"}>{kind==="featured"?"Flight log":"Test flights"}</h2>
      <p>{kind==="featured"?"Six products, what I changed, what happened next.":"Things I built because I was curious, not because anyone asked."}</p></div>
      <div className="work-paging"><button aria-label="Previous project" onClick={()=>setPosition(p=>p-1)}>←</button>
        <span>{item.number} / {String(items.length).padStart(2,"0")}</span>
        <button aria-label="Next project" onClick={()=>setPosition(p=>p+1)}>→</button></div>
    </div>
    <div className="work-stage">
      <ScreenRibbon items={items} position={position} reduced={reduced} onSelect={setPosition} onOpen={()=>link.current?.click()}/>
    </div>
    <div className="work-caption" aria-live="polite" aria-atomic="true">
      <h3><a ref={link} id={item.id} className="project-link" href={"?project="+item.slug}
        onClick={event=>openProject(event,item)}>{item.title}</a></h3>
      <p>{item.galleryDescription}</p>
    </div>
  </section>;
}
