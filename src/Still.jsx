import { useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { featured } from "./projects";
import { graphicWorks } from "./components/graphicWorks";
import { graphicThumbnail } from "./components/graphicImages";
import resume from "./Sahil-Sahu-Resume-2026.pdf";
import { startArrival } from "./vivere";

import { mountLine } from "./assembly";
import "./base.css";
import "./still.css";

const email = "mailto:sahusahil500@gmail.com";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let played = false;

function Header(){
  const [open,setOpen]=useState(false);
  const toggle=useRef(null);
  useLayoutEffect(()=>{
    if(!open)return;
    const nav=toggle.current.closest("nav");
    const dismiss=e=>{if(!nav.contains(e.target))setOpen(false)};
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[open]);
  const links=[["Work","#featured"],["Process","#workflow"],["About","#about"],["Playground","#graphic-design"],["Résumé",resume],["Let’s talk",email]];
  return <header className="mast" onKeyDown={e=>{
    if(e.key==="Escape" && open){setOpen(false);toggle.current.focus()}
  }}>
    <nav aria-label="Portfolio" data-open={open} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
      <div className="mast-row">
        <a className="signature" href="#top" onClick={()=>setOpen(false)}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="17" cy="19" r="11" fill="currentColor"/>
            <ellipse cx="17" cy="19" rx="18" ry="4" transform="rotate(-32 17 19)" fill="none" stroke="#101b1e" strokeWidth="3"/>
            <path d="M2 27Q3 34 24 19T27 8M28 1Q28 7 34 7Q28 7 28 13Q28 7 22 7Q28 7 28 1" fill="none" stroke="currentColor" strokeWidth="1.8"/>
          </svg>Sahil Sahu
        </a>
        <button ref={toggle} className="toggle" aria-controls="portfolio-links" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} onClick={()=>{toggle.current.focus();setOpen(!open)}}><i/><i/></button>
      </div>
      <div id="portfolio-links" className="navlinks" inert={!open}>
        {links.map(([name,url],i)=><a key={name} href={url} download={url===resume?"Sahil-Sahu-Resume.pdf":undefined}
          style={{"--i":i}} onClick={()=>setOpen(false)}>
          <span className="menu-label">{name}</span><small aria-hidden="true">{url===resume?"↓":url===email?"↗":"↘"}</small>
        </a>)}
      </div>
    </nav>
  </header>
}

function Landscape(){
  return <section className="vista">
    <picture className="skyline">
      <source media="(min-aspect-ratio:19/10)" srcSet="/orbital-art/further-panorama.webp"/>
      <source media="(max-aspect-ratio:1/1)" srcSet="/orbital-art/further-portrait.webp"/>
      <img fetchPriority="high" src="/orbital-art/further-still.webp" srcSet="/orbital-art/further-still.webp 1672w, /orbital-art/further-still-3840.webp 3840w" alt="A lone observer watches a rocket rise over a moonlit meadow."/></picture>
    <picture className="grass"><source media="(max-aspect-ratio:1/1)" srcSet="/orbital-art/landscape/grass-portrait.webp"/>
      <img src="/orbital-art/landscape/grass.webp" alt=""/></picture>
    <i className="comet"/><i className="comet second"/>
    <Header/>
    <h1 aria-label="Further Still.">Fur<span>ther</span> Still.</h1>
    <div className="vista-copy"><div><strong>I make complex ideas<br/>feel like second nature.</strong>
      <a href="#featured">Explore work ↘</a></div>
      <div><b>Sahil Sahu</b>  /  Product Designer<p>I notice the second tap, the step someone retraces, the pause after pressing Save.</p></div>
    </div>
  </section>
}

const works = [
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

// The lens stays still while the track moves behind it.
function GlassLens(){
  const ref=useRef();
  useLayoutEffect(()=>{
    const map=document.createElement("canvas");
    map.width=1536;map.height=256;
    const ctx=map.getContext("2d");
    const pixels=ctx.createImageData(map.width,map.height);
    function resize(){
      const {width,height}=ref.current.parentElement.getBoundingClientRect();
      const mobile=width<=760 || height>=width;
      const scale=height*(mobile?.25:.42);
      for(let x=0;x<map.width;x++){
        const u=2*x/(map.width-1)-1;
        const band=mobile?.17:.34;
        const edge=Math.max(0,(Math.abs(u)-1+band)/band);
        const stretch=(mobile?.22:.38)*edge**2;
        const dx=-Math.sign(u)*edge**2*width*band*.155;
        for(let y=0;y<map.height;y++){
          const dy=(.5-y/(map.height-1))*height*stretch;
          pixels.data.set([128+255*dx/scale,128+255*dy/scale,0,255],4*(map.width*y+x));
        }
      }
      ctx.putImageData(pixels,0,0);
      ref.current.querySelector("feImage").setAttribute("href",map.toDataURL());
      ref.current.querySelector("feDisplacementMap").setAttribute("scale",scale);
    }
    resize();
    window.addEventListener("resize",resize);
    return ()=>window.removeEventListener("resize",resize);
  },[]);
  return <svg ref={ref} width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
    <defs><filter id="project-glass" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
      <feImage preserveAspectRatio="none" result="rim"/>
      <feDisplacementMap in="SourceGraphic" in2="rim" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs>
  </svg>
}

function ProjectRail(){
  const rail=useRef();
  useLayoutEffect(()=>{
    const node=rail.current;
    const stage=node.querySelector(".project-stage");
    const track=node.querySelector(".project-track");
    const anchors=[...node.querySelectorAll(".project-stop")];
    const cards=[...track.children];
    let startX,startY,origin;
    function position(){
      const step=anchors[1].offsetTop;
      const progress=Math.min(cards.length-1,Math.max(0,-node.getBoundingClientRect().top/step));
      track.style.transform="translate3d("+(-progress*cards[1].offsetLeft)+"px,0,0)";
      cards.forEach((card,i)=>{
        const distance=Math.abs(i-progress);
        card.inert=distance>.69;
        card.style.transform="scale("+ (1-.065*Math.min(1,distance)) +")";
      });
    }
    function pan(delta){
      const top=node.getBoundingClientRect().top;
      if(top>1 || -top>anchors.at(-1).offsetTop+1)return;
      window.scrollBy({top:delta*anchors[1].offsetTop/cards[1].offsetLeft,behavior:"instant"});
    }
    function key(e){
      if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
      e.preventDefault();
      const i=Math.round(-node.getBoundingClientRect().top/anchors[1].offsetTop);
      anchors[i+(e.key==="ArrowRight"?1:-1)]?.scrollIntoView({behavior:reduced()?"instant":"smooth"});
    }
    function wheel(e){
      if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){e.preventDefault();pan(e.deltaX)}
    }
    function begin(e){startX=e.touches[0].clientX;startY=e.touches[0].clientY;origin=scrollY}
    function touch(e){
      const dx=startX-e.touches[0].clientX;
      if(e.touches.length===1 && Math.abs(dx)>Math.abs(startY-e.touches[0].clientY)){
        window.scrollTo({top:origin+dx*anchors[1].offsetTop/cards[1].offsetLeft,behavior:"instant"});
      }
    }
    stage.addEventListener("keydown",key);
    stage.addEventListener("wheel",wheel,{passive:false});
    stage.addEventListener("touchstart",begin,{passive:true});
    stage.addEventListener("touchmove",touch,{passive:true});
    window.addEventListener("scroll",position,{passive:true});
    window.addEventListener("resize",position);
    position();
    return ()=>{
      stage.removeEventListener("keydown",key);
      stage.removeEventListener("wheel",wheel);
      stage.removeEventListener("touchstart",begin);
      stage.removeEventListener("touchmove",touch);
      window.removeEventListener("scroll",position);
      window.removeEventListener("resize",position);
    };
  },[]);
  return <div className="project-list" ref={rail} style={{"--count":works.length}}>
    {works.map(({item},i)=><div className="project-stop" id={item.id} key={item.slug} style={{top:i*100+"svh"}}/>)}
    <div className="project-stage" tabIndex={0} role="region" aria-label="Selected projects. Use left and right arrows to browse.">
      <GlassLens/>
      <div className="project-lens"><div className="project-track">
        {works.map(work=><Card key={work.item.slug} work={work}/>)}
      </div></div>
    </div>
  </div>
}

function Card({work}){
  const {item,type,title,note,colors,images}=work;
  const [index,select]=useState(0);
  return <article className="project" style={colors}>
    <div className="spread">
      <div className="brief"><div><b>{item.title}</b> {type}</div>
        <div><h3>{title}</h3>Product design　 /　 {item.slug==="canact"?"Mobile":item.slug==="talio"||item.slug==="teamio"?"B2B SaaS":"Web"}</div>
        <div className="outcome"><p>{note}</p><Link to={"/projects/"+item.slug}>View project ↗</Link></div>
      </div>
      <div className="showcase">
        <Link to={"/projects/"+item.slug}><img key={index} loading="lazy" src={images[index]} alt={item.title+" project view "+(index+1)}/></Link>
        <div className="proofs">{images.map((url,i)=><button key={url} aria-label={item.title+" preview "+(i+1)} aria-pressed={i===index} onClick={()=>select(i)}>
          <img src={url} loading="lazy" alt=""/></button>)}</div>
      </div>
    </div>
  </article>
}

export function Project(){
  const {projectId}=useParams();
  const work=works.find(w=>w.item.slug===projectId);
  if(!work)return <Navigate to="/#featured" replace/>;
  const {item,title,note,images,colors}=work;
  const next=works[(works.indexOf(work)+1)%works.length].item;
  return <main className="folio feature" style={colors}>
    <nav><Link to={"/#"+item.id}>← All projects</Link><a href={item.url} target="_blank" rel="noreferrer">Visit {item.title} ↗</a></nav>
    <header><div>{item.title}　 /　 {item.category}</div><h1>{title}</h1><p>{note}</p></header>
    <a href={item.screen||images[0]}><img src={images[0]} alt={item.title+" interface"}/></a>
    <section><h2>{item.headline}</h2><p>{item.galleryDescription}</p></section>
    <div className="pair">{images.slice(1,3).map((url,i)=><img key={url} src={url} alt={item.title+(i?" cover":" device study")}/>)}</div>
    <nav><Link to={"/#"+item.id}>← All projects</Link><Link to={"/projects/"+next.slug}>Next　{next.title} ↗</Link></nav>
  </main>
}

function Factory(){
  const root=useRef();
  useLayoutEffect(()=>mountLine(root.current),[]);
  return <section id="workflow" ref={root} aria-label="How I work">
    <div className="factory">
      <div id="copies"/>
      <svg id="svg" role="img" aria-label="A glider and a rocket travel through six assembly stations."/>
      <nav aria-label="Stations"><ol id="track"/><button id="run">Run line</button></nav>
    </div>
  </section>
}

const posters=[33,5,70,18,38,7,34,56,40,62,12,36,22,65,35,43,6,41,59,32,4,74,27,37,8,44,55,67,46,24,48,39,64,3,1,20,42];
function Graphics(){
  return <section id="graphic-design"><div className="exhibit">
    <div><small>Graphic design　 /　 Bhopal, IN</small>
      <h2>Identity, <span>with room to breathe.</span></h2>
      <p>Brand identities, posters and campaigns explored through type, colour and composition.</p>
      <Link to="/graphic-design">View the gallery　↗</Link><a id="contact" href={email}>Let’s talk</a>
    </div>
    <div className="arc" aria-hidden="true">{posters.map(n=><img key={n} alt="" loading="lazy" src={graphicThumbnail(graphicWorks[n-1])}/>)}</div>
    <a className="return" href="#top">Back to top ↑</a>
  </div></section>
}

function Flight({projects}){
  const route="M4 80C92 85 155 5 185 43S133 94 146 54S244 84 323 24";
  return <svg className="flight" viewBox="0 0 366 108" aria-hidden="true">
    <path d={route} pathLength="1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="calc(1 - var(--flight))"/>
    <g style={{offsetPath:'path("'+route+'")',offsetDistance:"calc(var(--flight)*100%)"}}>
      {projects?<g transform="scale(1.2)">
        <path fill="#ff7439" d="M-5-7Q-12-17-23-15L-14-5V5L-23 15Q-12 17-5 7Z"/>
        <path fill="#fff3dd" d="M-15-6Q4-17 23 0Q4 17-15 6Z"/>
        <circle cx="5" r="4.5" fill="#063231"/><path fill="#ffc45a" d="M-18-4L-32 0L-18 4Z"/>
      </g>:<g transform="rotate(19)">
        <path fill="#ff8045" d="M-30-10L32-22L-8 25L-12 4Z"/>
        <path fill="#ffcc97" d="M-12 4L32-22L-5 10L-8 25Z"/>
        <path fill="#ff9e62" d="M-5 10L32-22L11 26Z"/>
      </g>}
    </g>
    <path fill="#ffbc76" d="M85 9q0 12 11 12-11 0-11 12 0-12-11-12 11 0 11-12M267 74q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8"/>
  </svg>
}

function Reveal({text,projects=false}){
  return <h2 aria-label={text}><Flight projects={projects}/>
    <span className="reading" aria-hidden="true">{text.split(" ").map((word,i,words)=>
      <span key={i} className="phrase" style={{"--cue":i/words.length}}>
        <span className={["doubt,","moment","confidence.","projects"].includes(word)?"accent":""}>{word}</span>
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
  const intro=root.querySelector("#about"), heading=root.querySelector(".work-title");
  const projects=root.querySelector(".project-list");
  const gallery=root.querySelector("#graphic-design"), posters=gallery.querySelectorAll("img");
  const clamp=x=>Math.min(1,Math.max(0,x));
  const cover=root.querySelector(".process-cover");
  const workflow=root.querySelector("#workflow");
  let raf;
  function update(){
    raf=0;
    const h=innerHeight,w=root.clientWidth;
    const move=reduced()?0:1;
    vista.style.setProperty("--rise",-clamp(scrollY/h)*h*.125*move+"px");
    for(const section of [intro,heading]){
      const y=section.getBoundingClientRect().top/h;
      section.style.setProperty("--read",move?clamp((.81-y)/.81):1);
    }
    const entry=move*clamp(1-cover.getBoundingClientRect().top/h);
    const turn=move*clamp(1-workflow.getBoundingClientRect().top/h);
    projects.style.setProperty("--retreat",entry);
    cover.style.setProperty("--entry",entry);
    cover.style.setProperty("--turn-page",turn);
    workflow.style.setProperty("--curl",Math.sin(Math.PI*turn));
    const box=gallery.getBoundingClientRect();
    if(box.top<h && box.bottom>0){
      gallery.style.setProperty("--curve",clamp(box.top/h)*move);
      const p=clamp(-box.top/Math.max(1,box.height-h))*move;
      const unit=Math.max(w*.034,25);
      // Project both vertical edges separately to keep adjacent prints on one curve.
      const point=t=>unit*5*Math.sinh(t/5);
      posters.forEach((img,i)=>{
        const t=i-10-p*16;
        const x=point(t-.46),right=point(t+.46);
        const height=u=>unit*(w<700?2.6+.15*u*u+.004*u**4:1.25+.023*u*u+.0012*u**4);
        const a=height(t-.46),b=height(t+.46);
        img.style.visibility=x>w/2||right<-w/2?"hidden":"visible";
        if(img.style.visibility==="hidden")return;
        const ratio=a/b;
        img.style.transform="translateX("+x+"px) matrix3d("+[(right-x)*ratio/100,0,0,(ratio-1)/100,0,a/100,0,0,0,0,1,0,0,0,0,1].join(",")+")";
      });
    }
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(update)}
  update();
  addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
  return ()=>{cancelAnimationFrame(raf);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)};
}

export default function Still(){
  const root=useRef(),canvas=useRef();
  const [loading,setLoading]=useState(()=>!played && (!location.hash || location.hash==="#top") && !reduced());
  useLayoutEffect(()=>bindMotion(root.current),[]);
  useLayoutEffect(()=>{
    if(!loading)return;
    played=true;
    return startArrival(canvas.current,root.current.querySelector(".vista"),()=>setLoading(false));
  },[loading]);
  return <main id="top" className="folio" ref={root}>
    {loading&&<canvas ref={canvas} aria-label="Vivere est militare. Click or press Escape to skip."/>}
    <div className="opening">
      <Landscape/>
      <section id="about"><div><Reveal text="Between the tap and the doubt, there’s a moment when people wonder if it worked. I design the small responses that let them carry on with confidence."/></div></section>
    </div>
    <section id="featured">
      <div className="work-title"><Reveal projects text="Selected projects"/></div>
      <ProjectRail/>
    </section>
    <div className="process-cover" aria-hidden="true">
      <div className="process-sheet">
        <div className="process-type">
          <Flight projects/>
          How I <em>work</em>
        </div>
      </div>
    </div>
    <Factory/><Graphics/>
  </main>
}
