import "./graphic-exhibit.css"
import { useUpcomingMedia, whenNearby } from "./useUpcomingMedia"
import "./portfolio-refinements.css"
import featuredStudies from "./data/featuredStudies.json";
import CelestialChart from './CelestialChart';
import Statement from "./Statement";
import RippleCursor from "./components/RippleCursor"
import SkillFlight,{useProgress} from "./Flight";
import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { featured } from "./projects";
import { graphicWorks } from "./components/graphicWorks";
import { graphicThumbnail } from "./components/graphicImages";
import resume from "./Sahil-Sahu-Resume-1.pdf";
import { arrivalQuote, startArrival } from "./vivere";

import { mountLine } from "./assembly";
import { bindShockwave } from "./Shockwave";
import { PortfolioFooter } from "./PortfolioEnd";
import ProjectShowcase from "./ProjectShowcase";
import "./base.css";
import "./still.css";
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
const menuDestination = section => section === "contact" ? "/#contact" : "/sections/" + section;

function Header(){
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const menu=useRef(null);
  const toggle=useRef(null);
  const closeButton=useRef(null);
  const expanding=useRef(false);
  const closing=useRef(false);

  function openMenu(){
    toggle.current.focus({preventScroll:true});
    const dialog=menu.current;
    const bounds=toggle.current.getBoundingClientRect();
    dialog.style.setProperty("--pill-top",bounds.top+"px");
    dialog.style.setProperty("--pill-bottom",innerHeight-bounds.bottom+"px");
    dialog.showModal();
    closeButton.current.focus({preventScroll:true});
    setOpen(true);
  }

  async function closeMenu(){
    if(expanding.current || closing.current)return;
    closing.current=true;
    const dialog=menu.current;
    const animations=dialog.getAnimations({subtree:true}).filter(animation=>
      ["stretch-menu","menu-arrive"].includes(animation.animationName) && animation.currentTime > 0);
    for(const animation of animations){
      animation.playbackRate=-1.24;
      animation.play();
    }
    await Promise.allSettled(animations.map(animation=>animation.finished));
    dialog.close();
    closing.current=false;
    setOpen(false);
  }

  async function openSection(event,section){
    if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    if(expanding.current || closing.current)return;
    const destination=menuDestination(section);
    const tile=event.currentTarget;
    if(reduced()){
      menu.current.close();
      setOpen(false);
      await navigate(destination);
      return;
    }

    expanding.current=true;
    const dialog=menu.current;
    const {top,left,width,height}=tile.getBoundingClientRect();
    const title=tile.querySelector(".menu-preview");
    const curtain=title.cloneNode(true);
    curtain.className="section-expansion";
    curtain.setAttribute("aria-hidden","true");
    const tileStyle=getComputedStyle(tile);
    curtain.style.background=tileStyle.backgroundImage;
    curtain.style.filter=tileStyle.filter;
    dialog.dataset.expanding="true";
    dialog.append(curtain);
    try {
      const easing="cubic-bezier(.76,0,.2,1)";
      await curtain.animate([
        {top:top+"px",left:left+"px",width:width+"px",height:height+"px",fontSize:getComputedStyle(title).fontSize,borderRadius:tileStyle.borderRadius},
        {top:"0px",left:"0px",width:"100%",height:"100%",fontSize:"min(13vw,24vh)",borderRadius:"0px"}
      ],{duration:650,easing,fill:"forwards"}).finished;
      if(!dialog.isConnected)return;
      document.body.append(curtain);
      dialog.close();
      setOpen(false);
      await navigate(destination,{flushSync:true});
      if(section !== "contact") window.scrollTo({top:0,behavior:"instant"});
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await curtain.animate([
        {transform:"translateY(0)"},
        {transform:"translateY(-101%)"}
      ],{duration:780,easing,fill:"forwards"}).finished;
    } finally {
      curtain.remove();
      delete dialog.dataset.expanding;
      expanding.current=false;
    }
  }

  return <header className="mast">
    <button ref={toggle} className="mast-row toggle" type="button" aria-controls="portfolio-menu" aria-haspopup="dialog"
      aria-expanded={open} onClick={openMenu}>Menu <span className="menu-dots" aria-hidden="true"/></button>
    <dialog ref={menu} className="mast-menu" id="portfolio-menu" aria-label="Portfolio menu"
      onCancel={event=>{event.preventDefault();closeMenu()}}>
      <nav className="navlinks" aria-label="Portfolio">
        {menuLinks.map(([name,section])=><Link key={section} to={menuDestination(section)} onClick={event=>openSection(event,section)}>
          <span className="menu-preview">{name}</span>
          <span className="menu-arrow" aria-hidden="true">&#8599;</span>
        </Link>)}
      </nav>
      <div className="mast-menu-dock">
        <a href={resume} download>Résumé <span aria-hidden="true">↓</span></a>
        <button ref={closeButton} className="menu-close" type="button" aria-label="Close menu" onClick={closeMenu}>Close <span aria-hidden="true">×</span></button>
      </div>
    </dialog>
  </header>;
}

function Landscape({arrival}){
  return <section className="vista" data-arrival={arrival}>
    <RippleCursor/>
    <picture className="skyline">
      <source media="(min-aspect-ratio:19/10)" srcSet="/orbital-art/further-panorama.webp"/>
      <source media="(max-aspect-ratio:1/1)" srcSet="/orbital-art/further-portrait.webp"/>
      <img fetchPriority="high" src="/orbital-art/further-hero.webp" srcSet="/orbital-art/further-hero.webp 1672w, /orbital-art/further-still-3840.webp 3840w" alt="A lone observer watches a rocket rise over a moonlit meadow."/></picture>
    <picture className="grass"><source media="(max-aspect-ratio:1/1)" srcSet="/orbital-art/landscape/grass-portrait.webp"/>
      <img src="/orbital-art/landscape/grass.webp" alt="" decoding="async"/></picture>
    <div className="hero-meteors" aria-hidden="true">
      <div className="meteor-sky">{Array.from({length:8},(_,i)=><i key={i}/>)}</div>
    </div>
    <Header/>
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

const dearMedia=["/dearuniverse-logo.svg","/dear-mobile.webp"]

function WorkStories(){
  const dearSection=useRef(null)
  useUpcomingMedia(dearSection,dearMedia)
  const tone=useProgress((el,p)=>el.style.setProperty("--tone",Math.min(1,p*1.4)))
  const build=useProgress((el,p)=>{
    const cue=(key,start,end)=>{
      const time=Math.min(1,Math.max(0,(p-start)/(end-start)))
      el.style.setProperty(key,time*time*(3-2*time))
    }
    cue("--building",0,.17)
    cue("--brand",.09,.3)
    cue("--circle",.29,.54)
    cue("--phone",.51,.84)
  })
  return <section id="featured" aria-label="Portfolio projects">
    <div ref={tone} className="story-universe" id="work-statement"><Statement/></div>
    <article id="dearuniverse" ref={dearSection}>
      <div className="du-sequence" ref={build}>
      <div className="du-scene">
        <p className="du-status">In active development</p>
        <h2>
          <span className="du-building">Building</span>
          <span className="du-brand"><img src="/dearuniverse-logo.svg" width="1545" height="1660" alt=""/><span>DearUniverse</span></span>
        </h2>
        <svg className="du-river" viewBox="0 0 1400 360" preserveAspectRatio="none" aria-hidden="true" fill="none">
          <defs>
            <linearGradient id="dear-river-ink" gradientUnits="userSpaceOnUse" x1="0" x2="950" y1="0" y2="140" spreadMethod="reflect">
              <stop stopColor="#e8bf75"/>
              <stop offset=".28" stopColor="#f3d797"/>
              <stop offset=".55" stopColor="#ce923e"/>
              <stop offset=".76" stopColor="#d4b2c5"/>
              <stop offset="1" stopColor="#efcfa0"/>
            </linearGradient>
            <linearGradient id="dear-river-moving" href="#dear-river-ink">
              <animateTransform attributeName="gradientTransform" type="translate" from="-1900 0" to="0 280" dur="24s" repeatCount="indefinite"/>
            </linearGradient>
          </defs>
          <g>
            <path d="M-60 145C185-14 334 125 504 170S776 277 962 156 1235 43 1460 105C1233 78 1141 124 968 219S717 291 494 219 222 85-60 180Z"/>
          </g>
        </svg>
        <div className="du-circle" aria-hidden="true"><CelestialChart/></div>
        <figure><img src="/dear-mobile.webp" loading="lazy" decoding="async" width="780" height="1688" alt="DearUniverse mobile homepage in Hindi"/></figure>
      </div>
      </div>
      <div className="du-editorial">
        <div>
          <h3>What I’m building</h3>
          <p>I’m designing and building DearUniverse, an astrology app that helps people explore career questions through their birth chart.</p>
        </div>
        <div>
          <h3>What?s live today</h3>
          <p>The website takes visitors from a career question to a personalized PDF report in Hindi or English.</p>
        </div>
      </div>
      <div className="du-data">
        <dl className="universe-stats"><div><dt>Visitors</dt><dd>1 lakh+</dd></div><div><dt>PDF reports sold</dt><dd>100+</dd></div></dl>
        <a href="https://dearuniverse.co/">Visit DearUniverse &#8599;</a>
      </div>
    </article>
    <ProjectShowcase projects={works}/>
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
    <a href={item.screen||images[0]}><img className="feature-preview" src={images[0]} alt={study?.imageAlt||item.title+" interface"}
      style={{viewTransitionName:"showcase-"+item.slug}}/></a>
    {study?<section>
      <h2>Case study</h2>
      <div className="feature-actions"><Link to={"/case-studies/"+study.id}>Read the full case study &#8599;</Link></div>
    </section>:<section><h2>{item.headline}</h2><p>{item.galleryDescription}</p></section>}
    {images.length>1&&<div className="pair">{images.slice(1,3).map((url,i)=><img key={url} src={url} alt={item.title+(i?" cover":" device study")}/>)}</div>}
    <nav><Link to={"/#"+item.id}>← All projects</Link><Link to={"/projects/"+next.slug}>Next　{next.title} ↗</Link></nav>
  </main>
}

function WorkflowIntro(){
  const root=useProgress((el,progress,reduced)=>{
    const arrival=Math.max(0,1-el.getBoundingClientRect().top/innerHeight)
    el.style.setProperty("--process-draw",reduced?1:Math.min(1,arrival*.78+progress*.7))
  })
  return <section className="workflow-intro" aria-labelledby="workflow-intro-heading" ref={root}>
    <div className="workflow-intro-frame">
      <h2 id="workflow-intro-heading">
        <span className="workflow-intro-lead">My design process</span>
        <span>From question</span>
        <strong>to takeoff.</strong>
      </h2>
      <svg className="workflow-tool" viewBox="0 0 260 180" fill="none" stroke="currentColor" aria-hidden="true">
        <path pathLength="1" d="M25 142h190a20 20 0 1 0 0-40H25a20 20 0 1 0 0 40Z"/>
        <path pathLength="1" d="M25 122h190M43 101V59h48v42m25 0V46l23-15 22 15v55m24 0V73l24-24 21 24v33"/>
        <path pathLength="1" d="m49 59 18-16 19 16m35-13h35m34 27h35M26 152v12m190-12v12M12 164h218"/>
        <circle r="4" fill="currentColor" stroke="none"><animateMotion dur="5s" repeatCount="indefinite" path="M25 122H215"/></circle>
      </svg>
    </div>
  </section>
}

function Factory({ flyover = false }){
  const root=useRef();
  useLayoutEffect(()=>mountLine(root.current, flyover),[flyover]);
  return <section id="workflow" ref={root} aria-label="Design process">
    <div className="factory">
      <div id="copies"/>
      <svg id="svg" role="img" aria-label="A C-17 and a rocket travel through six assembly stations. The rocket launches first, then the belt becomes a runway for the aircraft."/>
    </div>
  </section>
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
      <h2 data-title="My graphic side.">My graphic side.</h2>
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
  const workflow=root.querySelector("#workflow");
  const services=root.querySelector(".portfolio-services[data-flyover]");
  const servicesAnchor=services?.querySelector("#services");
  const wave=vista && bindShockwave(root);
  let raf;
  function update(){
    raf=0;
    const h=innerHeight;
    const move=reduced()?0:1;
    if(vista){
      const heroProgress=move*clamp(-vista.getBoundingClientRect().top/vista.offsetHeight);
      vista.style.setProperty("--hero-progress",heroProgress);
    }
    if(intro){
      const y=intro.getBoundingClientRect().top/h;
      intro.style.setProperty("--read",move?clamp((.81-y)/.81):1);
    }
    wave?.update(move);
    for(const story of stories){
      const rect=story.getBoundingClientRect();
      const center=(rect.top+rect.height/2)/h;
      const offset=(clamp(center)-.5)*move;
      story.style.setProperty("--story-drift",-72*offset+"px");
      story.style.setProperty("--story-tilt",offset*4+"deg");
    }
    if(workflow){
      const frameHeight=workflow.firstElementChild.offsetHeight || h;
      const entry=clamp(1-workflow.getBoundingClientRect().top/frameHeight);
      workflow.toggleAttribute("data-assembling",entry<1);
      workflow.style.setProperty("--approach",entry*entry*(3-2*entry));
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
  return ()=>{wave?.dispose();cancelAnimationFrame(raf);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)};
}

function Introduction({spark=false}){
  return <section id="about"><div><div className="intro-surface"><Reveal text="Between the tap and the doubt, there’s a moment when people wonder if it worked. I design the small responses that let them carry on with confidence."/></div>
    {spark && <div className="spark-scene" aria-hidden="true">
      <div className="spark-sky"/>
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
    featured:<WorkStories/>, workflow:<Factory/>, about:<Introduction/>,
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
    <div className="opening">
      <Landscape arrival={arrival}/>
      <Introduction spark/>
    </div>
    <WorkStories/>
    <div className="pressure-ring" aria-hidden="true"/>
    <WorkflowIntro/>
    <Factory flyover/>
    <SkillFlight/>
    <Graphics/>
  </main><PortfolioFooter email={email}/></>
}
