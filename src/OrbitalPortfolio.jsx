import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import studies from "./data/caseStudies.json";
import { passion, projects } from "./projects";
import resume from "./Sahil-Sahu-Resume-1.pdf";
import ProjectDetail from "./ProjectDetail";
import ThemeSwitch from "./components/ThemeSwitch";
import OrbitalCarousel from "./OrbitalCarousel";
import Scenery from "./OrbitalScenery";
import { FlightMap } from "./OrbitalWorkflow";
import { useHandoffs } from "./useOrbitalHandoffs";
import AboutMe from "./AboutMe";
import HeroLandscape from "./HeroLandscape";
import "./further-still.css";
import OrbitalIndustries from "./OrbitalIndustries";
import "./base.css";
import "./style.css";
import "./warehouse.css";
import "./orbital.css";
import "./orbital-industries.css";

import FooterStream from "./FooterStream";
import useSceneInteraction from "./useSceneInteraction";
import "./orbital-atmosphere.css";
import "./station.css";

const art = "/orbital-art/";
function Chapter({id, label, children, handoff, alias, footer = false}) {
  const Tag = footer ? "footer" : "section";
  return <Tag id={id} className="orb-slot" aria-labelledby={label} data-handoff={handoff}>
    {alias && <span className="orb-alias" id={alias} aria-hidden="true"/>}
    <div className="orb-pin"><div className="orb-slide">{children}</div></div>
  </Tag>;
}

function Hero() {
  return <div className="further-hero">
    <HeroLandscape/>
    <header className="further-header">
      <h1 id="orb-title">Further Still.</h1>
      <a className="further-resume" href={resume} download>Résumé <span aria-hidden="true">↗</span></a>
    </header>
    <div className="further-copy">
      <div><p className="further-statement">I make complex ideas<br/> feel like second nature.</p>
        <Link className="further-explore" to="/#featured">Explore work <span aria-hidden="true">↘</span></Link>
      </div>
      <div className="further-bio"><p><strong>Sahil Sahu</strong>  /  Product Designer & UX Researcher</p>
        <p>I notice the second tap, the step someone retraces, the pause after pressing Save.</p>
      </div>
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
      <ul>{studies.map((study,index)=><li key={study.id}>
        <Link className="study-index-link" to={"/case-studies/"+study.id}>{study.title}<span aria-hidden="true">→</span></Link>
        <i data-to={index === 0 ? "baseline" : undefined} data-from={index === studies.length - 1 ? "edge" : undefined} aria-hidden="true"/>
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

function Footer({focused}) {
  return <div className="orbital-scene orb-footer">
    <div className="orb-board"><Scenery name="footer" alt="A rider crosses an engraved lunar plain beneath a red moon and a passing starship."/>
      <i className="orb-engraved-trail" data-to="trail" aria-hidden="true"/>
    </div>
    <div className="orb-footer-grid"><div><h2 id="footer-title"><a href={focused ? "/" : "#top"}>Sahil Sahu</a></h2><p>Product designer and UX researcher based in India.</p><FooterStream/></div>
      <nav aria-label="Work"><h3>Work</h3><a href={focused ? "/sections/featured" : "#featured"}>Featured works</a><a href={focused ? "/sections/passion" : "#passion"}>Independent projects</a><a href={focused ? "/sections/case-studies" : "#case-studies"}>Case studies</a><a href="/graphic-design">Graphic design</a></nav>
      <nav aria-label="About"><h3>About</h3><a href={focused ? "/sections/about" : "#about"}>Introduction</a><a href={focused ? "/sections/workflow" : "#workflow"}>How I design</a><a href={focused ? "/sections/planes" : "#planes"}>Love for planes</a><a href={resume} download>Résumé ↗</a></nav>
      <nav aria-label="Contact"><h3>Contact</h3><a href="mailto:sahusahil500@gmail.com">Email me ↗</a><a href="tel:+917999740033">+91 79997 40033</a></nav>
    </div>
    <div className="orb-colophon"><div><ThemeSwitch showHint={false}/><a href={focused ? "/" : "#top"}>Back to top ↑</a></div></div>
  </div>;
}

export default function OrbitalPortfolio() {
  const {section} = useParams();
  const focused = Boolean(section);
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
  useSceneInteraction(root);
  useHandoffs(root,overlay,reduced,focused);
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
      history.replaceState(history.state,"",location.pathname+"#"+id);
      setSlug(null);
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:"instant"}));
    }
  }
  return <div className="orbital-home">
    <a className="orb-skip" href={focused ? "#"+section : "#about"}>Skip to content</a>
    {project && <dialog ref={dialog} className="curtain-dialog" id="detail-content" aria-label={project.title+" project description"} onCancel={back} onClick={e=>{if(e.target===dialog.current)back(e);}}>
      <ProjectDetail project={project} back={back}/>
    </dialog>}
    <main ref={root} className="orb-sequence" inert={Boolean(project)}>
      {(!focused || section === "top") && <Chapter id="top" label="orb-title"><Hero/></Chapter>}
      {(!focused || section === "about") && <Chapter id="about" label="intro-title"><AboutMe/></Chapter>}
      {(!focused || section === "workflow") && <Chapter id="workflow" label="workflow-title" handoff="capture"><FlightMap reduced={reduced}/></Chapter>}
      {(!focused || section === "domains") && <Chapter id="domains" label="domains-title" handoff="launch"><OrbitalIndustries/></Chapter>}
      {(!focused || section === "featured") && <Chapter id="featured" alias="projects" label="featured-title"><OrbitalCarousel openProject={openProject} reduced={reduced}/></Chapter>}
      {(!focused || section === "passion") && <Chapter id="passion" alias="independent-projects" label="passion-title" handoff="baseline"><Independent openProject={openProject}/></Chapter>}
      {(!focused || section === "case-studies") && <Chapter id="case-studies" label="cases-title" handoff="edge"><CaseIndex/></Chapter>}
      {(!focused || section === "graphic-design") && <Chapter id="graphic-design" label="graphics-title" handoff="model"><Graphics/></Chapter>}
      {(!focused || section === "planes") && <Chapter id="planes" label="planes-title" handoff="trail"><Planes/></Chapter>}
      {(!focused || section === "contact") && <Chapter id="contact" label="footer-title" footer><Footer focused={focused}/></Chapter>}
    </main>
    <div ref={overlay} className="orb-handoff" aria-hidden="true">
      <div className="orb-prop"><div className="orb-prop-face"/></div>
      <svg className="orb-light-path"><path fill="none" stroke="currentColor" strokeWidth="1" pathLength="1"/></svg>
    </div>
  </div>;
}

