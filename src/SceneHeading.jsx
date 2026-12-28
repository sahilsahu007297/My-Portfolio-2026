import {useId,useLayoutEffect,useRef} from "react"
import letters from "./headingLetters.json"
import "./scene-heading.css"

export function formHeading(section,progress){
  if(section.dataset.formation===String(progress))return
  section.dataset.formation=progress
  section.style.setProperty("--heading-entry",progress)
  const plane=section.querySelector(".folded-plane")
  if(plane){
    const path=section.querySelector(".plane-track")
    const length=path.getTotalLength()
    const t=length*progress
    const point=path.getPointAtLength(t)
    const prev=path.getPointAtLength(t-1)
    const angle=Math.atan2(point.y-prev.y,point.x-prev.x)*180/Math.PI
    plane.setAttribute("transform","translate("+point.x+" "+point.y+") rotate("+angle+")")
  }
  for(const svg of section.querySelectorAll(".heading-main,.heading-lead")){
    svg.pauseAnimations()
    svg.setCurrentTime(progress)
  }
}

// Collapse each contour onto a curved baseline, keeping matching control points.
function folded(d){
  let index=0,x=0
  return d.replace(/[0-9.]+/g,value=>{
    if(index++%2===0){x=Number(value);return String(x+16)}
    return String(109-6*Math.sin(x/24))
  })
}

function Lettering({text,lead=false}){
  const id=useId()
  const ref=useRef()
  useLayoutEffect(()=>{ref.current.pauseAnimations()},[])
  const width=Array.from(text.toUpperCase()).reduce((sum,c)=>sum+(letters[c]?.[0]??28)+4,0)
  let cursor=0
  const paths=Array.from(text.toUpperCase(),(char,i)=>{
    const x=cursor
    const [advance,d]=letters[char]||[28]
    cursor+=advance+4
    return d&&<g key={i} transform={'translate('+x+' 0)'} >
      <linearGradient id={id+i} href={'#'+id} x1={-x} x2={width-x}/>
      <path d={d} fill={lead?"currentColor":'url(#'+id+i+')'} fillRule="evenodd">
        <animate attributeName="d" from={folded(d)} to={d} begin={(i/text.length*.43+(lead?0:.12))+'s'} dur=".45s" fill="freeze" calcMode="spline" keySplines=".2 .65 .3 1"/>
        {(lead&&i===0)?null:<set attributeName="visibility" to="hidden" begin="0s" dur={(i/text.length*.43+(lead?0:.12))+'s'}/>}
      </path>
    </g>
  })
  return <svg ref={ref} className={lead?"heading-lead":"heading-main"} viewBox={'0 36 '+width+' 77'} aria-hidden="true">
    <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x2={width}>
      <stop stopColor="var(--first)"/><stop offset=".6" stopColor="var(--middle)"/><stop offset="1" stopColor="var(--last)"/>
    </linearGradient></defs>
    {paths}
  </svg>
}

export function RibbonLayers(){
  return ["a","b","end"].map((tone,i)=>
    <svg key={tone} className="ribbon-layer" viewBox="0 0 1440 1500" preserveAspectRatio="none"
      style={{fill:"var(--ribbon-"+tone+")","--lag":i}}>
      <path d={i===1
        ?"M0 185C520 -180 910 350 1440 90V1390C980 1580 470 1200 0 1450Z"
        :"M0 160C530 286 890 -145 1440 122V1410C865 1140 540 1620 0 1350Z"}/>
    </svg>)
}

export function SceneSwitch(){
  const curtain = useRef(null)
  useLayoutEffect(()=>{
    const panel = curtain.current
    const previous = panel.parentElement.previousElementSibling
    const stage = previous?.querySelector(".workline-stage, .workflow-stage, .ascent > div:first-child")
    if(!stage)return
    let frame = 0
    let applied = -1
    function update(){
      frame = 0
      const height = panel.offsetHeight
      const top = panel.getBoundingClientRect().top
      const offset = Math.min(height, Math.max(0, height - top))
      if(offset === applied)return
      applied = offset
      stage.style.setProperty("--outgoing-hold",offset+"px")
    }
    function schedule(){
      if(!frame)frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll",schedule,{passive:true})
    window.addEventListener("resize",schedule)
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    motion.addEventListener("change",schedule)
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll",schedule)
      window.removeEventListener("resize",schedule)
      motion.removeEventListener("change",schedule)
      stage.style.removeProperty("--outgoing-hold")
    }
  },[])
  return <div ref={curtain} className="scene-switch" aria-hidden="true"><RibbonLayers/></div>
}

function PaperFlight(){
  const id=useId()
  return <svg className="title-art paper-flight" viewBox="0 0 480 440" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="1" y2="1">
        <stop stopColor="#ffb477"/><stop offset=".65" stopColor="#f4562a"/><stop offset="1" stopColor="#c53214"/>
      </linearGradient>
    </defs>
    <g className="drawing-dial" fill="none" stroke="currentColor">
      <circle r="177" cx="240" cy="220" opacity=".19"/>
      <circle r="166" cx="240" cy="220" strokeDasharray="1 7.69" strokeWidth="6" opacity=".42"/>
      <path d="M240 21V419M40 220H440M105 355L375 85" opacity=".16"/>
      {Array.from({length:6},(_,i)=><g key={i} transform={'rotate('+i*60+' 240 220)'}>
        <circle r="6" cx="240" cy="43" fill="#fbfbfa"/>
        <circle r="2" cx="240" cy="43" fill="currentColor"/>
      </g>)}
    </g>
    <path className="plane-track" d="M-10 340C108 402 288 299 226 226C170 159 90 284 182 300C257 313 295 161 377 105"
      fill="none" stroke="#f35528" strokeWidth="3" strokeLinecap="round" pathLength="1"/>
    <g className="folded-plane">
      <g className="paper-fold">
        <path d="M88 0L-94 -71L-58 -9Z" fill={'url(#'+id+')'}/>
        <path d="M88 0L-58 -9L-65 55L-27 25Z" fill="#982b20"/>
        <path d="M88 0L-65 55L-41 11Z" fill="#ff996f"/>
        <path d="M88 0L-41 11L-12 86Z" fill={'url(#'+id+')'}/>
        <path d="M-58 -9L88 0L-41 11" stroke="#ffdab2" fill="none"/>
      </g>
    </g>
  </svg>
}

function OrbitStudy(){
  const id=useId()
  return <svg className="title-art orbit-study" viewBox="-240 -220 480 440" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1=".2" x2=".86" y2="1">
        <stop stopColor="#ffdfad"/><stop offset=".4" stopColor="#fec0ef"/><stop offset=".77" stopColor="#9686ff"/><stop offset="1" stopColor="#5455b1"/>
      </linearGradient>
    </defs>
    <g className="drawing-dial">
      <circle r="181" fill="none" stroke="#bdb8ec" strokeDasharray="1 7" opacity=".65"/>
      {Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+i*30+')'}>
        <circle cy="-181" r={i%3?2.5:5} fill="#fff2de"/>
      </g>)}
    </g>
    <g className="orbit-spin">
      {Array.from({length:14},(_,i)=><g key={i} transform={'rotate('+(i*12)+' 0 0)'}>
        <ellipse className="orbital-band" style={{"--n":i}} rx="66" ry="148" fill="none" stroke={'url(#'+id+')'} strokeWidth="5"/>
      </g>)}
    </g>
    <g transform="rotate(-29)">
      <path d="M-227 0C-227 90 227 90 227 0" fill="none" stroke="#e6ff77" strokeWidth="2"/>
      <circle cx="166" cy="45" r="12" fill="#e6ff77"/>
      <path d="M-227 0Q-226 -38 -121 -54M227 0Q226 -38 121 -54" fill="none" stroke="#e6ff77" strokeWidth="2"/>
    </g>
  </svg>
}

export default function SceneHeading({lead,title,className}){
  const process=className==="process-title"
  return <h2 className={"scene-heading "+className} aria-label={lead+" "+title}>
    <span className="title-words">
      <Lettering text={lead} lead/>
      <Lettering text={title}/>
    </span>
    {process?<PaperFlight/>:<OrbitStudy/>}
    <span className="title-caption" aria-hidden="true">
      {process?"Six steps from research to release":"Research, strategy and visual design"}
    </span>
  </h2>
}
