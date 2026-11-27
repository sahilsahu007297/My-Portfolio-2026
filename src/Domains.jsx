import { useRef } from "react";
import useSeen from "./useSeen";
import { featured } from "./projects";
import "./domains.css";

const industrySymbols = {
  canact: <><path d="m17 13 7-8 10 8-7 8zM11 23l-5 6v13h34V29l-5-6M6 29h34M16 22h15"/><path d="m23 13 2 2 4-4"/></>,
  dtps: <><path d="M5 25h37c-1 9-8 15-18 15S7 34 5 25Zm11 17h15M23 24c0-8 3-12 10-17"/><path d="M24 19C23 11 29 5 40 5c-1 10-7 15-16 14Zm-5 2c-7 0-11-5-12-12 8 0 14 4 12 12Z"/></>,
  talio: <><rect x="5" y="8" width="38" height="29" rx="2"/><path d="M5 15h38M12 12h1m4 0h1M12 21h10v10H12zM27 21h10m-10 5h7M19 42h11m-5-5v5"/></>,
  mwfuturetech: <><path d="m24 4 15 9v18l-15 9-15-9V13zM9 13l15 9 15-9M24 22v18"/><path d="m17 13 7-4 7 4-7 4zM5 33l5 3m29-29 4-3"/></>,
  teamio: <><circle cx="24" cy="11" r="5"/><path d="M14 25c0-5 4-8 10-8s10 3 10 8M24 26v5m-14 5v-5h28v5"/><circle cx="10" cy="40" r="3"/><circle cx="24" cy="40" r="3"/><circle cx="38" cy="40" r="3"/></>,
  "algae-tree": <><path d="M23 42V17m0 12-8-7m8 2 8-9M19 41h9"/><path d="M23 31c-9 2-16-3-15-12 0-4 2-7 6-9 1-5 6-7 11-5 4-2 9 1 10 6 6 3 7 9 4 14-3 5-9 7-16 6Z"/></>
};

export default function Domains() {
  const directory = useRef(null);
  const visible = useSeen(directory, "0px");
  return <section className="domains" id="domains" aria-labelledby="domains-title">
    <img className="port-panorama" src="/assets/fjord-port.webp" loading="lazy" decoding="async"
      width="1672" height="941" alt="An amber ring rises behind the mountain port, reflecting across the water beside the red-lit harbor tower."/>
    <div className="port-directory" ref={directory} data-visible={visible}>
      <h2 id="domains-title"><strong>Areas</strong> <span>I’ve<br/> worked in.</span></h2>
      <ul>{featured.map((project, i) => <li key={project.id} style={{"--row":Math.floor(i/2)}}>
        <a href={`?project=${project.slug}`}>
          <svg className="industry-symbol" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{industrySymbols[project.slug]}</svg>
          <span className="industry-name">{project.category}</span>
          <small>{project.title} <span aria-hidden="true">↗</span></small>
        </a>
      </li>)}</ul>
    </div>
  </section>;
}
