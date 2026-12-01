import SceneSky from "./SceneSky";
import { featured } from "./projects";
import "./domains.css";

export default function Domains() {
  return <section className="domains" id="domains" aria-labelledby="domains-title">
    <div className="port-scene">
      <img className="port-panorama" src="/assets/fjord-port.webp" loading="lazy" decoding="async"
        width="1672" height="941" alt="A mountain harbor with an eclipse above ships, cranes and a control tower."/>
      <div className="port-sky"><SceneSky/></div>
    </div>
    <details className="port-directory">
      <summary><h2 id="domains-title">Where I design</h2></summary>
      <ul>{featured.map(project => <li key={project.slug}><a href={"?project="+project.slug}>{project.title} <small>{project.category}</small></a></li>)}</ul>
    </details>
    <ul className="port-areas" aria-label="Design areas">
      <li>B2B SaaS</li><li>E-commerce</li><li>AI automation<small>Software &amp; products</small></li>
    </ul>
  </section>;
}
