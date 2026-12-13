import SceneTraffic from "./SceneTraffic";
import Scenery from "./OrbitalScenery";

const sectors = [
  ["B2B SaaS","Tools teams live in all day."],
  ["E-commerce","Where one confusing step costs a sale."],
  ["AI automation","Making smart software feel trustworthy."]
];

export default function OrbitalIndustries(){
  return <div className="orbital-scene orb-industries">
    <div className="orb-board"><picture>
      <source media="(max-width:700px)" srcSet="/orbital-art/industries-portrait.webp"/>
      <Scenery name="industries" alt="Three numbered rocket catchers extend from the station above the lunar surface."/>
    </picture><SceneTraffic scene="industries"/>{[0,1,2].map(i=><i key={i} className="orb-technician" style={{"--deck":i}} aria-hidden="true"/>)}</div>
    <header><p className="orb-kicker">Industries</p><h2 id="domains-title">Where I fly</h2></header>
    <ul>{sectors.map(([title,detail],i)=><li key={title} style={{"--berth":i}}>
      <div><h3>{title}</h3><p>{detail}</p></div>
      <span className="orb-tether" aria-hidden="true"><i data-to={i===0?"capture":undefined} data-from={i===2?"launch":undefined}/></span>
    </li>)}</ul>
  </div>;
}
