import { CaseStudyContent } from "./components/CaseStudyContent";
import "./graphic-exhibit.css"
import { whenNearby } from "./useUpcomingMedia"
import "./portfolio-refinements.css"
import featuredStudies from "./data/featuredStudies.json";
import CelestialChart from './CelestialChart';
import HeroNavigation from "./HeroNavigation";
import SkillFlight,{useProgress} from "./Flight";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { featured } from "./projects";
import { graphicWorks } from "./components/graphicWorks";
import { graphicThumbnail } from "./components/graphicImages";
import { arrivalQuote, startArrival } from "./vivere";

import WorkflowAnatomy from "./WorkflowAnatomy";
import SceneHeading from "./SceneHeading";
import { bindOpening } from "./openingMotion";
import { PortfolioFooter } from "./PortfolioEnd";
import ProjectShowcase from "./ProjectShowcase";
import "./base.css";
import "./still.css";
import "./hero-flight.css";
import "./transitions.css";

const email = "mailto:sahusahil500@gmail.com";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let played = false;

const menuLinks=[
  ["Work","featured"],
  ["Process","workflow"],
  ["About","about"],
  ["Playground","graphic-design"],
  ["Services","services"],
  ["Contact","contact"],
];
const heroLinks = menuLinks.filter(([, section]) => section !== "contact");

function Landscape({arrival}){
  const art=useRef(null);
  useLayoutEffect(()=>{
    const layer=art.current;
    const visibility=new IntersectionObserver(([entry])=>{
      layer.toggleAttribute("data-outside",!entry.isIntersecting);
    });
    visibility.observe(layer);
    return ()=>visibility.disconnect();
  },[]);

  return <section className="vista" data-arrival={arrival}>
    <div className="hero-flight-art" ref={art}>
      <picture className="skyline">
        <img fetchPriority="high" src="/assets/hero-sky-1600.webp"
          srcSet="/assets/hero-sky-1600.webp 1600w, /assets/hero-sky-3840.webp 3840w"
          sizes="(max-aspect-ratio: 1/1) 178vh, 100vw" width="3840" height="2160"
          alt="Towering evening clouds in a blue and peach sky."/>
      </picture>
      <div className="hero-clouds" aria-hidden="true"/>
      <div className="hero-aircraft">
        <div className="hero-exhaust" aria-hidden="true">
          {Array.from({length:5},(_,i)=><i key={i} style={{"--puff":i}}/>)}
        </div>
        <img src="/assets/hero-aircraft.webp" width="1120" height="452" alt="A vintage blue propeller plane in flight."/>
      </div>
    </div>
    <h1 aria-label="Further Still."><span className="vista-title">Fur<span className="vista-title-accent">ther</span> Still.</span></h1>
    <div className="vista-copy"><div><strong>I make complex ideas<br/>feel like second nature.</strong>
      <a href="#featured">Explore work ↘</a></div>
      <div><b>Sahil Sahu</b>  /  Product Designer<p>I notice the second tap, the step someone retraces, the pause after pressing Save.</p></div>
    </div>
  </section>
}

const legacyWorks = [
  ["talio","Workplace software","Keeping team decisions close to the work.","I put projects, people and decisions in one shared workspace.","#538cff","#8df0ff","#ffceab"],
  ["canact","Civic engagement","Giving neighbors a say in local decisions.","I designed a mobile polling experience around the places people use every day.","#f58160","#fff3ac","#efb1df"],
  ["dtps","Nutrition care","From a client’s history to their next meal plan.","I brought records, appointments and meal planning into a dietitian’s workspace.","#58b796","#d6f99a","#ffc491"],
  ["mwfuturetech","Studio website","Introducing a studio through its experiments.","I paired a chrome portrait with the studio’s work in adaptive systems.","#8986c5","#d2ecff","#dbc3ac"],
  ["teamio","People operations","Making the team’s mood easier to read.","I turned daily check-ins into a shared view of how the week feels.","#ffa941","#fff0b3","#d7aeff"],
  ["algae-tree","Clean technology","Showing how algae can clean the air.","I built the digital exhibit around a close look inside the reactor.","#41ba88","#b9ff90","#80d3ff"]
].map(([slug,type,title,note,a,b,c])=>({
  item:featured.find(p=>p.slug===slug),type,title,note,
  colors:{"--a":a,"--b":b,"--c":c},
  images:["/orbital-screens/"+slug+"-1440.webp",...["studio","cover","display"].map(k=>"/assets/projects/"+slug+"-"+k+".jpg")]
}));


const newWorks=featuredStudies.map(study=>{
  const slug=study.id==="teamio-workspace"?"teamio":study.id;
  return {
    item:{slug,id:"featured-"+slug,title:study.title,category:study.category,url:study.app},
    study,
    title:study.title,
    type:study.category,
    note:study.overview,
    images:[study.image],
    colors:{"--a":study.color,"--b":"#e3eee9","--c":"#f7e6d7"}
  };
});
const works=[
  legacyWorks.find(({item})=>item.slug==="dtps"),
  ...newWorks,
  ...legacyWorks.filter(({item})=>!["dtps","teamio"].includes(item.slug))
];

function WorkFlight(){
  const flight=useProgress((el,p,calm)=>{
    const time=calm?0:p;
    el.style.setProperty("--taxi",easeBetween(time,.06,.31));
    el.style.setProperty("--climb",easeBetween(time,.18,.63));
    el.parentElement.style.setProperty("--sky-zoom",easeBetween(time,.11,.88));
    el.style.setProperty("--terrain-out",easeBetween(time,.34,.87));
  });
  return <div ref={flight} className="story-universe" id="work-statement">
    <div className="work-flight">
      <h3 aria-label="Selected work">
        <span>Selected</span>{" "}<span>work<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M17 0h6c0 13 4 17 17 17v6c-13 0-17 4-17 17h-6c0-13-4-17-17-17v-6C13 17 17 13 17 0Z" fill="currentColor"/></svg></span>
      </h3>
      <div className="work-land" aria-hidden="true">
        <img className="work-meadow" src="/assets/work-meadow.webp" alt=""/>
        <div className="work-plane-shadow"/>
        <img className="work-plane" src="/assets/work-plane.webp" alt=""/>
      </div>
      <span className="work-method">I ask why. I test early. I build with you.</span>
      <div className="work-daylight" aria-hidden="true"/>
    </div>
  </div>;
}

function easeBetween(value,start,end){
  const time=Math.min(1,Math.max(0,(value-start)/(end-start)));
  return time*time*(3-2*time);
}

function WorkflowIntro(){
  const heading=useProgress((el,_,calm)=>{
    const entry=1-el.getBoundingClientRect().top/innerHeight;
    el.style.setProperty("--heading-entry",calm?1:easeBetween(entry,.12,.86));
  });
  return <section className="process-intro" ref={heading}>
    <div className="process-intro-frame">
      <SceneHeading className="process-title" lead="From insight" title="to liftoff.">
        <svg className="process-heading-art" viewBox="0 0 220 128" aria-hidden="true" fill="none" stroke="currentColor">
          <path pathLength="1" opacity=".35" d="M7 119h130M70 125 193 8"/>
          <path pathLength="1" d="M9 108c57 0 89-21 103-43s38-37 86-55m-18-2 21 1-13 16"/>
          <path pathLength="1" d="M89 90l8 10M113 64l12 6M147 35l8 12"/>
          <circle cx="112" cy="65" r="4" fill="#22363b"/>
        </svg>
      </SceneHeading>
    </div>
  </section>;
}

function WorkStories(){
  const build=useProgress((el,_,calm)=>{
    const entry=calm?1.5:1-el.getBoundingClientRect().top/innerHeight;
    el.style.setProperty("--building",easeBetween(entry,.07,.48));
    el.style.setProperty("--brand",easeBetween(entry,.14,.59));
    el.style.setProperty("--description",easeBetween(entry,.22,.71));
    el.style.setProperty("--circle",easeBetween(entry,.41,1.26));
    el.style.setProperty("--phone",easeBetween(entry,.62,1.43));
  });
  return <section id="featured" aria-label="Portfolio projects">
    <div className="featured-sky-sequence">
      <div className="featured-sky" aria-hidden="true"/>
      <WorkFlight/>
      <article id="dearuniverse">
        <div className="du-sequence" ref={build}>
          <div className="du-scene">
            <header className="du-heading">
              <p className="du-status">In active development</p>
              <h2>
                <span className="du-building">Building</span>
                <span className="du-brand"><img src="/dearuniverse-logo.svg" width="1545" height="1660" alt=""/><span>DearUniverse</span></span>
              </h2>
              <p className="du-description">An astrology app for exploring career questions through your birth chart.</p>
            </header>
            <div className="du-art">
              <div className="du-circle" aria-hidden="true"><CelestialChart/></div>
              <figure className="du-phone"><img src="/dear-mobile.webp" fetchPriority="low" decoding="async" width="780" height="1688" alt="DearUniverse mobile homepage in Hindi" /></figure>
            </div>
          </div>
        </div>
        <div className="du-editorial">
          <div>
            <h3>What I’m building</h3>
            <p>DearUniverse helps people use their birth chart to explore career decisions, from whether to change jobs to when to start a business.</p>
          </div>
          <div>
            <h3>What’s live today</h3>
            <p>Visitors can start with a career question and download a personalized PDF report in Hindi or English.</p>
          </div>
        </div>
        <div className="du-data">
          <dl className="universe-stats"><div><dt>Visitors</dt><dd>1 lakh+</dd></div><div><dt>PDF reports sold</dt><dd>100+</dd></div></dl>
          <a href="https://dearuniverse.co/">Visit DearUniverse &#8599;</a>
        </div>
      </article>
      <ProjectShowcase projects={works}/>
    </div>
  </section>;
}

export function Project(){
  const {projectId}=useParams();
  const work=works.find(w=>w.item.slug===projectId);
  if(!work)return <Navigate to="/#featured" replace/>;
  const {item,title,note,images,colors,study}=work;
  const next=works[(works.indexOf(work)+1)%works.length].item;
  return <main className="folio feature" style={colors}>
    <nav><Link to={"/#"+item.id}>← All projects</Link><a href={item.url} target="_blank" rel="noreferrer">Visit {item.title} ↗</a></nav>
    <header><div>{item.title}　 /　 {item.category}</div><h1>{title}</h1><p>{note}</p></header>
    <a href={item.screen||images[0]}><img className="feature-preview" src={images[0]} alt={study?.imageAlt||item.title+" interface"}/></a>
    {!study && <section><h2>{item.headline}</h2><p>{item.galleryDescription}</p></section>}
    {images.length>1&&<div className="pair">{images.slice(1,3).map((url,i)=><img key={url} src={url} alt={item.title+(i?" cover":" device study")}/>)}</div>}
    {study && <CaseStudyContent study={study}/>}
    <nav><Link to={"/#"+item.id}>← All projects</Link><Link to={"/projects/"+next.slug}>Next　{next.title} ↗</Link></nav>
  </main>
}

const posters=[33,5,70,18,38,7,34,56,40,62,12,36,22,65,35,43,6,41];
function Graphics(){
  const carousel=useRef(null);
  useLayoutEffect(()=>{
    const row=carousel.current;
    const cards=[...row.children];
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,previous=0,position=2,visible=false;
    const prepare=card=>{
      if(!card.style.backgroundImage)card.style.backgroundImage="url("+card.dataset.art+")";
    };
    const stopWarming=whenNearby(row,()=>cards.slice(0,7).forEach(prepare));

    function draw(now){
      if(previous)position=(position+Math.min(now-previous,48)/6200)%cards.length;
      previous=now;
      cards.forEach((card,index)=>{
        const offset=((index-position+cards.length*1.5)%cards.length)-cards.length/2;
        const distance=Math.abs(offset);
        card.style.setProperty("--offset",offset);
        card.style.setProperty("--distance",Math.min(distance,3));
        card.style.zIndex=String(10-Math.round(distance));
        if(distance<5)prepare(card);
        card.style.visibility=distance<4?"visible":"hidden";
      });
      frame=requestAnimationFrame(draw);
    }

    function update(){
      cancelAnimationFrame(frame);
      previous=0;
      const moving=visible&&!motion.matches;
      row.toggleAttribute("data-moving",moving);
      if(moving)frame=requestAnimationFrame(draw);
      else cards.forEach((card,index)=>{
        card.style.visibility="";
        card.style.setProperty("--offset",index-2);
        card.style.setProperty("--distance",Math.abs(index-2));
      });
    }

    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      update();
    });
    observer.observe(row);
    motion.addEventListener("change",update);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      stopWarming();
      motion.removeEventListener("change",update);
    };
  },[]);
  return <section id="graphic-design"><div className="exhibit">
    <div className="exhibit-copy">
      <h2>My graphic side.</h2>
      <Link to="/graphic-design">Explore the gallery <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="exhibit-stage">
      <div className="arc" ref={carousel}>
        {posters.map((number,index)=>{
          const work=graphicWorks[number-1];
          return <figure key={work.id} data-art={graphicThumbnail(work)} style={{"--offset":index-2,"--distance":Math.abs(index-2),}}>
            <figcaption>{work.title}</figcaption>
          </figure>;
        })}
      </div>
    </div>
  </div></section>
}

function Flight(){
  const route="M4 80C92 85 155 5 185 43S133 94 146 54S244 84 323 24";
  return <svg className="flight" viewBox="0 0 366 108" aria-hidden="true">
    <path d={route} pathLength="1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="calc(1 - var(--flight))"/>
    <g style={{offsetPath:'path("'+route+'")',offsetDistance:"calc(var(--flight)*100%)"}}>
      <g transform="rotate(19)">
        <path fill="#ff8045" d="M-30-10L32-22L-8 25L-12 4Z"/>
        <path fill="#ffcc97" d="M-12 4L32-22L-5 10L-8 25Z"/>
        <path fill="#ff9e62" d="M-5 10L32-22L11 26Z"/>
      </g>
    </g>
    <path fill="#ffbc76" d="M85 9q0 12 11 12-11 0-11 12 0-12-11-12 11 0 11-12M267 74q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8"/>
  </svg>
}

function Reveal({text}){
  return <h2 aria-label={text}><Flight/>
    <span className="reading" aria-hidden="true">{text.split(" ").map((word,i,words)=>
      <span key={i} className="phrase" style={{"--cue":i/words.length}}>
        <span className={["doubt,","moment","confidence."].includes(word)?"accent":""}>{word}</span>
        {word==="tap"&&<svg className="pop" viewBox="0 0 48 48">
          <path stroke="#ffb077" strokeWidth="3" strokeLinecap="round" d="M15 2v6M3 14h6M6 5l4 4M25 5l-4 4M6 24l4-4"/>
          <path fill="#ff763a" stroke="#fff3dd" strokeWidth="2" strokeLinejoin="round" d="M15 14l28 12-12 3 9 11-6 5-9-12-6 10Z"/>
        </svg>}
        {word==="worked."&&<svg className="pop" viewBox="0 0 48 48">
          <path fill="#ff803e" d="M24 0l6 5 8-1 2 8 7 4-2 8 2 8-7 4-2 8-8-1-6 5-6-5-8 1-2-8-7-4 2-8-2-8 7-4 2-8 8 1Z"/>
          <path fill="none" stroke="#092620" strokeWidth="4" strokeLinecap="round" d="M13 24l7 7 15-15"/>
        </svg>}
        {i===words.length-1&&<svg className="swash" viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M3 16Q85-2 196 9Q135 6 69 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" pathLength="1"/></svg>}
      </span>)}</span>
  </h2>
}

function bindMotion(root){
  const vista=root.querySelector(".vista");
  const intro=root.querySelector("#about");
  const stories=root.querySelectorAll(".work-story");
  const clamp=x=>Math.min(1,Math.max(0,x));
  const services=root.querySelector(".portfolio-services[data-flyover]");
  const servicesAnchor=services?.querySelector("#services");
  const opening=vista && bindOpening(root);
  const motion=matchMedia("(prefers-reduced-motion: no-preference)");
  let raf;
  function update(){
    raf=0;
    const h=innerHeight;
    const move=motion.matches;
    if(intro){
      const y=intro.getBoundingClientRect().top/h;
      intro.style.setProperty("--read",move?clamp((.81-y)/.81):1);
    }
    opening?.update(move);
    for(const story of stories){
      const rect=story.getBoundingClientRect();
      const center=(rect.top+rect.height/2)/h;
      const offset=(clamp(center)-.5)*move;
      story.style.setProperty("--story-drift",-72*offset+"px");
      story.style.setProperty("--story-tilt",offset*4+"deg");
    }
    if(services && move){
      const distance=servicesAnchor.offsetTop;
      const travel=clamp(-services.getBoundingClientRect().top/Math.max(1,distance));
      const flight=clamp((travel-.04)/.88);
      services.style.setProperty("--flight",flight);
      services.style.setProperty("--arrival-hold",`${travel*distance}px`);
      services.style.setProperty("--color-position",`${100*(1-clamp((flight-.18)/.62))}%`);
      services.style.setProperty("--cloud-opacity",Math.sin(flight*Math.PI)*.4);
      services.style.setProperty("--cloud-x",`${18-36*flight}vw`);
      services.style.setProperty("--cloud-y",`${-12*flight}svh`);
    }

  }
  function schedule(){if(!raf)raf=requestAnimationFrame(update)}
  update();
  addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
  motion.addEventListener("change",schedule);
  return ()=>{
    opening?.dispose();
    cancelAnimationFrame(raf);
    removeEventListener("scroll",schedule);
    removeEventListener("resize",schedule);
    motion.removeEventListener("change",schedule);
  };
}

function Introduction({spark=false}){
  return <section id="about"><div><div className="intro-surface"><Reveal text="Between the tap and the doubt, there’s a moment when people wonder if it worked. I design the small responses that let them carry on with confidence."/></div>
    {spark && <div className="spark-scene" aria-hidden="true">
      <div className="spark-line">
        <span>Everything</span> <span>starts</span> <span>with</span> <span>a</span>
      </div>
      <div className="spark-glass"><span>Spark</span><i>✳</i></div>
    </div>}
  </div></section>;
}

export function SectionPage(){
  const {section}=useParams();
  const root=useRef(null);
  useLayoutEffect(()=>{
    const page=root.current;
    if(!page)return;
    page.focus({preventScroll:true});
    return bindMotion(page);
  },[section]);
  const content={
    featured:<WorkStories/>, workflow:<><WorkflowIntro/><WorkflowAnatomy/></>, about:<Introduction/>,
    "graphic-design":<Graphics/>, services:<SkillFlight/>,
  };
  if(!Object.hasOwn(content,section))return <Navigate to={"/#"+section} replace/>;
  return <main className="folio section-page" aria-label={menuLinks.find(([,id])=>id===section)?.[0]}
    ref={root} tabIndex={-1}>
    {content[section]}
    <Link className="section-return" to="/">← Home</Link>
  </main>;
}

export default function Still(){
  const root=useRef(),canvas=useRef();
  const [arrival,setArrival]=useState(()=>!played && (!location.hash || location.hash==="#top") && !reduced() ? "loading" : "idle");
  const loading=arrival==="loading";
  useLayoutEffect(()=>bindMotion(root.current),[]);
  useLayoutEffect(()=>{
    if(!loading)return;
    played=true;
    return startArrival(canvas.current,root.current.querySelector(".vista"),()=>setArrival("revealing"));
  },[loading]);
  return <><main id="top" className="folio" ref={root}>
    {loading&&<canvas ref={canvas} aria-label={arrivalQuote.join(" ") + " Marcus Aurelius, Meditations 5.1. Click or press Escape to skip."}/>}
    <HeroNavigation links={heroLinks} loading={loading}/>
    <div className="opening">
      <Landscape arrival={arrival}/>
      <Introduction spark/>
    </div>
    <WorkStories/>
    <WorkflowIntro/>
    <WorkflowAnatomy/>
    <SkillFlight/>
    <Graphics/>
  </main><PortfolioFooter email={email}/></>
}
