import {useLayoutEffect,useRef,useState} from "react";
import "./warehouse.css";

const clamp = x => Math.max(0,Math.min(1,x));
const ease = x => {const t=clamp(x);return t*t*(3-2*t)};
const pigments=["#d8bd8a","#a7b7a1","#acb9cf","#c6b7ae","#d6b7a3","#abbf99"];
function Print({item,index,independent}){
  return <div className={"hangar-print print-"+item.slug} style={{"--paper-tone":pigments[index]}}>
    {independent ? <div className="study-art" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{"--i":i}}>{item.slug==="type-play"?"Aa":null}</i>)}</div> :
    <><div className="print-pattern" aria-hidden="true"/>
    <div className={'print-device '+(!item.screen?'phone-photo':'')}><img src={item.screen || '/assets/projects/canact-handset.webp'} alt={item.title+" product interface"}/></div></>}
  </div>
}
export default function Gallery({kind,items,reduced,openProject}){
  const root=useRef(null);
  const prints=useRef([]);
  const [active,setActive]=useState(()=>Math.max(0,items.findIndex(p=>p.id===history.state?.galleryReturn?.id)));
  const [visible,setVisible]=useState(reduced);
  const independent=kind==="passion";
  useLayoutEffect(()=>{
    if(reduced){setVisible(true);return}
    let frame=0;
    const stage=root.current;
    let progress, lastTime;
    function draw(){
      frame=0;
      const rect=stage.getBoundingClientRect(), height=stage.firstElementChild.offsetHeight;
      const target=clamp(-rect.top/(rect.height-height));
      const now=performance.now();
      if(progress===undefined || rect.bottom<=0 || rect.top>=innerHeight) progress=target;
      const dt=Math.min(64,now-(lastTime??now));
      progress+=(target-progress)*(1-Math.exp(-dt/175));
      lastTime=now;
      if(Math.abs(progress-target)>.00008) schedule(); else progress=target;
      const t=progress;
      if(independent) stage.style.visibility = rect.top > 0 ? "hidden" : "visible";
      const door=Math.min(ease((t-.025)/.16),independent?1:ease((.975-t)/.15));
      const camera=Math.min(ease((t-.07)/.16),independent?1:ease((.97-t)/.17));
      stage.style.setProperty("--door",(door*-101)+"%");
      stage.style.setProperty("--camera",1+camera*(independent?.22:.49));
      stage.style.setProperty("--cloth",Math.max(.002,ease((t-.125)/.095)));
      stage.style.setProperty("--show",Math.min(ease((t-.12)/.1),independent?1:ease((.95-t)/.095)));
      setVisible(door>.65);
      const position=clamp((t-.23)/.55)*(items.length-1);
      prints.current.forEach((layer,i)=>{
        const reveal=i===0?1:ease((position-i+.78)/.61);
        layer.style.setProperty("--ink-edge",(reveal*116-8)+"%");
      });
      setActive(Math.min(items.length-1,Math.floor(position+.48)));
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};
    draw();addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
    return ()=>{cancelAnimationFrame(frame);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)}
  },[items,independent,reduced]);
  function select(i){
    if(reduced){setActive(i);return}
    const stage=root.current,travel=stage.offsetHeight-stage.firstElementChild.offsetHeight;
    scrollTo({top:scrollY+stage.getBoundingClientRect().top+travel*(.23+.55*i/(items.length-1)),behavior:"smooth"});
  }
  const item=items[active];
  return <section ref={root} id={kind} className={'warehouse '+(independent?'independent ':'')+(reduced?'still':'')} aria-label={independent?'Independent projects':'Featured works'}>
    <div className="warehouse-stage"><div className="warehouse-camera"><div className="shutter-aperture"><div className="shutter-sheet"/></div></div>
      <div className="warehouse-exhibit" inert={!visible}>
        <h2>{independent?'Independent projects':<>Featured <br/>works</>}</h2>
        <div className="hanging-frame">{!independent && <svg className="curtain-cords" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[2.5,20.5,36,50.3,65,79.5,97.6].map((x,i)=>{
            const y=i===0||i===6?3.4:4.9;
            const pull=(i-3)*2.1;
            return <path key={x} d={`M ${x+pull} -62 Q ${x+pull*.25+1.4} -19 ${x} ${y} q -.45 .5 -.7 -.15`}/>;
          })}
        </svg>}<a className="hanging-print" id={item.id+"-cloth"} href={"?project="+item.slug} aria-label={"Open "+item.title+" project description"} onClick={event=>openProject(event,item)}>
          {items.map((p,i)=><div key={p.slug} className="print-layer" ref={el=>{prints.current[i]=el}} style={reduced?{clipPath:i<=active?'inset(0 0 0 0)':'inset(0 100% 0 0)'}:undefined} aria-hidden={i!==active}><Print item={p} index={i} independent={independent}/></div>)}
          {!independent && <div className="cloth-hem" aria-hidden="true"/>}
        </a></div>
        <div className="warehouse-caption" key={item.slug}><h3>{item.title}</h3><p>{independent?item.intro:item.category}</p>
          <a className="project-link" id={item.id} href={'?project='+item.slug} onClick={e=>openProject(e,item)}>{independent?'View experiment':'View project'} ↗</a></div>
        <div className="warehouse-index" aria-label="Choose a project">{items.map((p,i)=><button type="button" aria-current={i===active?'true':undefined} key={p.slug} onClick={()=>select(i)}>{p.number}　{p.title}</button>)}</div>
      </div>
    </div>
  </section>
}

