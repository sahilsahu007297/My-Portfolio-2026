import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import studies from "./data/caseStudies.json";
import { passion, projects } from "./projects";
import resume from "./Sahil-Sahu-Resume-2026.pdf";
import ProjectDetail from "./ProjectDetail";
import ThemeSwitch from "./components/ThemeSwitch";
import OrbitalCarousel from "./OrbitalCarousel";
import Scenery from "./OrbitalScenery";
import { FlightMap } from "./OrbitalWorkflow";
import { useHandoffs } from "./useOrbitalHandoffs";
import { StationLights, ArrivalSeal } from "./OrbitalArrival";
import OrbitalIndustries from "./OrbitalIndustries";
import "./base.css";
import "./style.css";
import "./warehouse.css";
import "./orbital.css";
import "./orbital-industries.css";

const art = "/orbital-art/";
function Chapter({id, label, children, handoff, alias, footer = false}) {
  const Tag = footer ? "footer" : "section";
  return <Tag id={id} className="orb-slot" aria-labelledby={label} data-handoff={handoff}>
    {alias && <span className="orb-alias" id={alias} aria-hidden="true"/>}
    <div className="orb-pin"><div className="orb-slide">{children}</div></div>
  </Tag>;
}

// The two contours of the hero's Bodoni MT capital O, in hundredths of an em.
const oOuter = "M35.4 1.51C26.94 1.51 19.75 -2.03 13.84 -9.13S4.98 -23.81 4.98 -31.88C4.98 -41.59 8.08 -49.86 14.28 -56.71S27.69 -66.99 35.89 -66.99C43.6 -66.99 50.52 -63.51 56.64 -56.54S65.82 -41.67 65.82 -32.81C65.82 -23.7 62.75 -15.7 56.62 -8.81S43.41 1.51 35.4 1.51Z";
const oCounter = "M35.6 -64.5C32.01 -64.5 28.8 -63.68 25.95 -62.04S21.17 -57.54 20.14 -53.47S18.6 -42.3 18.6 -32.18C18.6 -25.18 18.9 -19.6 19.48 -15.43S21.56 -7.81 23.95 -5.08S30.09 -.98 35.21 -.98C38.33 -.98 41.46 -1.81 44.6 -3.47S49.8 -8.39 50.76 -13.26S52.2 -25.6 52.2 -35.69C52.2 -44.84 51.6 -51.16 50.42 -54.64S47.32 -60.64 44.7 -62.18S39.05 -64.5 35.6 -64.5Z";

function Hero() {
  return <div className="orbital-scene orb-hero">
    <div className="orb-board"><Scenery name="hero" priority alt="A monumental iron-red orbital station arches over a lone figure on the landing strip." />
      <StationLights/>
      <img className="orb-hero-ship" src={art+"ship.webp"} width="239" height="90" alt=""/>
    </div>
    <header className="orb-header"><a href="#top">Sahil Sahu</a><a className="orb-action" href={resume} download>Résumé <span aria-hidden="true">↗</span></a></header>
    <div className="orb-hero-type">
      <p className="orb-kicker">Product designer</p>
      <h1 id="orb-title" aria-label="Out of the Ordinary"><span>Out of the</span><strong>
        <span className="orb-o-anchor"><svg data-from="window" viewBox="0 -68 70.8 70" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={oOuter + oCounter}/></svg></span><span className="orb-letter">rdinary</span>
      </strong></h1>
      <p className="orb-hero-line">I make complex ideas feel like second nature.</p>
      <Link className="orb-action" to="#featured">Explore work <span aria-hidden="true">↓</span></Link>
    </div>
  </div>;
}

function Introduction() {
  return <div className="orbital-scene orb-intro">
    <div className="orb-board"><Scenery name="intro" alt="A lone person looks across the hangar toward a docked ship."/>
      <svg width="0" height="0" aria-hidden="true"><defs><clipPath id="orb-o-opening"><path d={oCounter}/></clipPath></defs></svg>
    </div>
    <img className="orb-guide orb-scout" data-from="light" src={art+"ship.webp"} alt=""/>
    <div className="orb-intro-copy"><h2 id="intro-title">Between the <br/>tap and the <br/>doubt.</h2>
      <p>I’m Sahil, a product designer. I notice the second tap, the step someone retraces, the pause after pressing Save. I design the small responses that let people carry on with confidence.</p>
    </div>
  </div>;
}

function Independent({openProject}) {
  return <div className="orbital-scene orb-independent">
    <div className="orb-board"><Scenery name="independent"/></div>
    <header><h2 id="passion-title">Independent projects</h2><p>Self-directed experiments in type, motion and form.</p></header>
    <div className="orb-frames">{passion.slice(0,3).map(item=>
      <a className="orb-print" key={item.slug} href={"?project="+item.slug} id={item.id} onClick={e=>openProject(e,item)}>
        <img src={art+item.slug+".webp"} width="356" height="407" alt={item.alt} loading="lazy"/>
        <span>{item.title}</span>
      </a>)}</div>
    <div className="orb-more-prints"><details><summary>More experiments</summary><div>{passion.slice(3).map(item=>
      <a key={item.slug} id={item.id} href={"?project="+item.slug} onClick={e=>openProject(e,item)}>{item.title} ↗</a>)}</div></details></div>
    <i className="orb-baseline" data-from="baseline" aria-hidden="true"/>
  </div>;
}

function CaseIndex() {
  return <div className="orbital-scene orb-cases">
    <div className="orb-board"><Scenery name="cases" alt="A copper observation window overlooks the lunar surface."/></div>
    <div className="orb-case-copy"><h2 id="cases-title">Case studies</h2>
      <ul>{studies.slice(1).map((study,index)=><li key={study.id}>
        <Link className="study-index-link" to={"/case-studies/"+study.id}>{study.title}<span aria-hidden="true">→</span></Link>
        <i data-to={index === 0 ? "baseline" : undefined} data-from={index === 3 ? "edge" : undefined} aria-hidden="true"/>
      </li>)}</ul>
    </div>
  </div>;
}

function Graphics() {
  return <div className="orbital-scene orb-graphics">
    <div className="orb-board"><Scenery name="graphics" alt="Four identities on the shipyard desk. Walter’s navy stationery, the Midnight Run poster, The Private’s embossed red cover and Mobbs’ cream monogram sheet."/>
      <i className="orb-desk-edge" data-to="edge" aria-hidden="true"/>
      <img className="orb-desk-plane" src={art+"brass-model.webp"} data-from="model" alt="" loading="lazy"/>
    </div>
    <div className="orb-graphics-copy"><h2 id="graphics-title">Graphic design</h2>
      <p>Brand identities, posters and campaigns explored through type, colour and composition.</p>
      <Link to="/graphic-design" className="orb-text-link collection-link">View the gallery <span aria-hidden="true">↗</span></Link>
    </div>
  </div>;
}

function Planes() {
  return <div className="orbital-scene orb-planes">
    <div className="orb-board"><Scenery name="planes" alt="A ship launches beyond a warmly lit windowsill overlooking the station."/>
      <img className="orb-sill-plane" src={art+"brass-model.webp"} data-to="model" alt="A brass propeller airplane on its display stand" loading="lazy"/>
      <i className="orb-launch-trail" data-from="trail" aria-hidden="true"/>
    </div>
    <h2 id="planes-title">The point of this website,<em>to showcase myself and my love for planes.</em></h2>
  </div>;
}

function Footer() {
  return <div className="orbital-scene orb-footer">
    <div className="orb-board"><Scenery name="footer" alt="A rider crosses an engraved lunar plain beneath a red moon and a passing starship."/>
      <i className="orb-engraved-trail" data-to="trail" aria-hidden="true"/>
    </div>
    <div className="orb-footer-grid"><div><h2 id="footer-title"><a href="#top">Sahil Sahu</a></h2><p>Product and graphic designer based in India.</p></div>
      <nav aria-label="Work"><h3>Work</h3><a href="#featured">Featured works</a><a href="#passion">Independent projects</a><a href="#case-studies">Case studies</a><a href="/graphic-design">Graphic design</a></nav>
      <nav aria-label="About"><h3>About</h3><a href="#about">Introduction</a><a href="#workflow">How I design</a><a href="#planes">Love for planes</a><a href={resume} download>Résumé ↗</a></nav>
      <nav aria-label="Contact"><h3>Contact</h3><a href="mailto:sahusahil500@gmail.com">Email me ↗</a><a href="tel:+917999740033">+91 79997 40033</a></nav>
    </div>
    <div className="orb-colophon"><Link to={"/case-studies/"+studies[0].id} className="study-index-link">{studies[0].title} ↗</Link><div><ThemeSwitch showHint={false}/><a href="#top">Back to top ↑</a></div></div>
  </div>;
}

export default function OrbitalPortfolio() {
  const root = useRef(null), overlay = useRef(null), dialog = useRef(null), returnTo = useRef(null);
  const [slug,setSlug] = useState(()=>new URLSearchParams(location.search).get("project"));
  const [reduced,setReduced] = useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const project = projects.find(item=>item.slug===slug);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>setReduced(media.matches);
    const pop=()=>setSlug(new URLSearchParams(location.search).get("project"));
    media.addEventListener("change",change); window.addEventListener("popstate",pop);
    return ()=>{media.removeEventListener("change",change);window.removeEventListener("popstate",pop);};
  },[]);
  useHandoffs(root,overlay,reduced);
  useLayoutEffect(()=>{
    if (!project) {
      if (returnTo.current?.isConnected) returnTo.current.focus({preventScroll:true});
      return;
    }
    const sheet=dialog.current;
    sheet.showModal();
    return ()=>sheet.close();
  },[project]);
  function openProject(event,item) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    returnTo.current=event.currentTarget;
    history.pushState({...history.state, orbitalProject:true}, "", "?project="+item.slug);
    setSlug(item.slug);
  }
  function back(event) {
    event.preventDefault();
    if (history.state?.orbitalProject) history.back();
    else {
      const id=project.kind;
      history.replaceState(history.state,"","/#"+id);
      setSlug(null);
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:"instant"}));
    }
  }
  return <div className="orbital-home">
    <ArrivalSeal reduced={reduced}/>
    <a className="orb-skip" href="#about">Skip to introduction</a>
    {project && <dialog ref={dialog} className="curtain-dialog" id="detail-content" aria-label={project.title+" project description"} onCancel={back} onClick={e=>{if(e.target===dialog.current)back(e);}}>
      <ProjectDetail project={project} back={back}/>
    </dialog>}
    <main ref={root} className="orb-sequence" inert={Boolean(project)}>
      <Chapter id="top" label="orb-title" handoff="window"><Hero/></Chapter>
      <Chapter id="about" label="intro-title" handoff="light"><Introduction/></Chapter>
      <Chapter id="workflow" label="workflow-title" handoff="capture"><FlightMap reduced={reduced}/></Chapter>
      <Chapter id="domains" label="domains-title" handoff="launch"><OrbitalIndustries/></Chapter>
      <Chapter id="featured" alias="projects" label="featured-title"><OrbitalCarousel openProject={openProject} reduced={reduced}/></Chapter>
      <Chapter id="passion" alias="independent-projects" label="passion-title" handoff="baseline"><Independent openProject={openProject}/></Chapter>
      <Chapter id="case-studies" label="cases-title" handoff="edge"><CaseIndex/></Chapter>
      <Chapter id="graphic-design" label="graphics-title" handoff="model"><Graphics/></Chapter>
      <Chapter id="planes" label="planes-title" handoff="trail"><Planes/></Chapter>
      <Chapter id="contact" label="footer-title" footer><Footer/></Chapter>
    </main>
    <div ref={overlay} className="orb-handoff" aria-hidden="true">
      <div className="orb-prop"><div className="orb-prop-face"/></div>
      <img className="orb-flyby" src={art+"ship.webp"} alt=""/>
      <svg className="orb-light-path"><path fill="none" stroke="currentColor" strokeWidth="1" pathLength="1"/></svg>
    </div>
  </div>;
}

