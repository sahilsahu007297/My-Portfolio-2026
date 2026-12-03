import { useState } from "react";
import SceneSky from "./SceneSky";
import { featured } from "./projects";
import "./domains.css";

const areas = [
  ["B2B SaaS","Tools teams live in all day."],
  ["E-commerce","Where one confusing step costs a sale."],
  ["AI automation","Making smart software feel trustworthy."]
];

export default function Domains() {
  const [active,setActive]=useState(0);
  return <section className="domains" id="domains" aria-labelledby="domains-title">
    <div className="port-scene">
      <img className="port-panorama" src="/assets/fjord-port.webp" loading="lazy" decoding="async"
        width="1672" height="941" alt="A mountain harbor with an eclipse above ships, cranes and a control tower."/>
      <div className="port-sky"><SceneSky/></div>
    </div>
    <details className="port-directory">
      <summary><h2 id="domains-title">Where I <em>fly</em></h2></summary>
      <div className="port-projects"><p>In Talio, teams keep decisions beside the projects they belong to.</p>
        <ul>{featured.map(project => <li key={project.slug}><a href={"?project="+project.slug}>{project.title} <small>{project.category}</small></a></li>)}</ul>
      </div>
    </details>
    <ul className="port-areas" aria-label="Design areas">
      {areas.map(([name,detail],i)=><li key={name}>
        <button aria-expanded={active===i} aria-controls={"area-"+i} onClick={()=>setActive(active===i?-1:i)}>{name}</button>
        <p id={"area-"+i} hidden={active!==i}>{detail}</p>
      </li>)}
    </ul>
  </section>;
}
