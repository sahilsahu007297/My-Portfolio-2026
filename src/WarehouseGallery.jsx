import {useLayoutEffect,useRef,useState} from "react";
import "./warehouse.css";
import RevealWords from "./RevealWords";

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
  const root=useRef(null), rail=useRef(null);
  const independent=kind==="passion";
  const [available,setAvailable]=useState(reduced);
  useLayoutEffect(()=>{
    const stage=root.current, track=rail.current;
    let frame=0,last=-1;
    function draw(){
      frame=0;
      const height=stage.firstElementChild.clientHeight;
      const t=clamp(-stage.getBoundingClientRect().top/Math.max(1,stage.offsetHeight-height));

      const phase=(start,end)=>reduced?1:ease((t-start)/(end-start));
      const heading=phase(.19,.28);
      const drop=phase(.27,.43)*(reduced?1:1-phase(.92,1));
      stage.style.setProperty("--camera",1+.16*phase(.03,.22));
      stage.style.setProperty("--door",(-101*phase(0,.12))+"%");
      stage.style.setProperty("--words",heading);
      stage.style.setProperty("--title-alpha",heading);
      stage.style.setProperty("--sparks",reduced?0:Math.sin(Math.PI*drop)*.6);
      stage.style.setProperty("--plate-y",(-100*(1-drop))+"%");
      setAvailable(drop>.92);
      const position=phase(.44,.86)*(track.scrollWidth-track.clientWidth);
      if(!reduced && position!==last) track.scrollLeft=position;
      last=position;
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(draw)};
    draw();addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
    return ()=>{cancelAnimationFrame(frame);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)};
  },[reduced,independent]);
  return <section ref={root} className={"warehouse plate-gallery "+(reduced?"still":"")} id={kind}>
    <div className="warehouse-stage">
      <div className="warehouse-room">
      <div className="shutter-aperture" aria-hidden="true"><div className="shutter-sheet"/></div>
      <div className="warehouse-bay">
      <div className="plate-rail" ref={rail} inert={!available} aria-label="Scroll through projects">
        {items.map((item,i)=><article className="plate-mount" key={item.slug}>
          <div className="steel-rod" aria-hidden="true"/>
          <a className="project-link metal-plate" id={item.id} href={"?project="+item.slug} onClick={e=>openProject(e,item)}>
            <div className="plate-window"><Print item={item} index={i} independent={independent}/></div>
            <div className="plate-label"><small>{item.number} / {item.category}</small><strong>{item.title}</strong><span aria-hidden="true">&#8599;</span></div>
          </a></article>)}
      </div>
      <div className="ceiling-sparks" aria-hidden="true">{[0,1,2].map(group=><div key={group}>{Array.from({length:16},(_,i)=><i key={i} style={{"--dx":((i*37%91)-45)+"px","--dy":(32+i*23%83)+"px","--delay":(-i*.083-group*.17)+"s","--duration":(.54+i*.033)+"s"}}/>)}</div>)}</div>
      </div>
      </div>
      <div className="plate-title"><h2><RevealWords text={independent?"Independent projects":"Featured works"} /></h2>
        <p><RevealWords offset={2} text={independent?"Self-directed experiments in type, motion and form.":"Product interfaces designed for real teams and communities."}/></p>
      </div>
    </div></section>;
}

