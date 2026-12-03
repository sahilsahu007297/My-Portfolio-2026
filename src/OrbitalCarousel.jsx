import { useState } from "react";
import WarpCarousel from "./components/ui/warp-carousel";
import { featured } from "./projects";
import "./orbital-carousel.css";

const first = featured.findIndex(project => project.slug === "talio");
const art = (item, size = 1440) => `/orbital-screens/${item.slug}-${size}.webp`;
const wrap = index => ((index % featured.length) + featured.length) % featured.length;
const screenAlts = {
  canact: "CANACT’s community dashboard on a phone",
  dtps: "DTPS dashboard with a dietitian’s daily schedule",
  talio: "Talio’s black and white “Keep work moving” workspace landing page",
  mwfuturetech: "MW Futuretech’s chrome portrait and studio homepage",
  teamio: "Team Pulse dashboard showing team check-ins",
  "algae-tree": "Algae Tree’s green reactor on a dark exhibition screen",
};

function returnIndex() {
  const id = history.state?.galleryReturn?.id;
  const saved = featured.findIndex(project => id === project.id || id === project.id + "-screen");
  return saved >= 0 ? saved : first;
}

const cards = featured.map(item => ({
  src:art(item), small:art(item,640), title:item.title, alt:screenAlts[item.slug],
  href:"?project="+item.slug, id:item.id
}));

export default function OrbitalCarousel({openProject,reduced}) {
  const [selected,setSelected]=useState(returnIndex);
  const item=featured[wrap(selected)];
  return <div className="orbital-scene featured-scene orbit-reel" role="group" aria-roledescription="carousel"
    aria-labelledby="featured-title" onKeyDown={event => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (step) { event.preventDefault(); setSelected(i=>i+step); }
    }}>
    <picture className="orbit-room" aria-hidden="true">
      <source media="(max-width: 700px)" srcSet="/orbital-art/featured-small.webp"/>
      <img src="/orbital-art/featured-wide.webp" loading="lazy" alt="" width="1672" height="941"/>
    </picture>
    <h2 id="featured-title">Featured works</h2>
    <div className="orbit-platform" data-to="launch">
      <WarpCarousel cards={cards} index={selected} reduced={reduced} onIndexChange={setSelected} onOpen={e=>openProject(e,item)}/>
    </div>
    <div className="orbit-caption" aria-live="polite" aria-atomic="true">
      <h3>{item.title}</h3>
      <p>{item.intro}</p>
      <a className="project-link orbit-detail" id={item.id} href={`?project=${item.slug}`}
        aria-label={`Read the ${item.title} project`} onClick={event => openProject(event, item)}>Read project <span aria-hidden="true">↗</span></a>
    </div>
    <div className="orbit-paging">
      <button type="button" aria-label="Previous project" onClick={() => setSelected(i=>i-1)}>←</button>
      <span aria-hidden="true">{item.number} / {String(featured.length).padStart(2,"0")}</span>
      <button type="button" aria-label="Next project" onClick={() => setSelected(i=>i+1)}>→</button>
    </div>
  </div>;
}
