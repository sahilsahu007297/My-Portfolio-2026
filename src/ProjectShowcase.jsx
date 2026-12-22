import {useEffect,useLayoutEffect,useRef,useState} from "react"
import {Link} from "react-router"
import {useProgress} from "./Flight"
import "./project-showcase.css"
import {whenNearby,warmImage} from "./useUpcomingMedia"

const mobileProjects = {
  "aangan-studio": {ratio: "430 / 1000"},
  meridian: {ratio: "390 / 844"},
  canact: {ratio: "240 / 488", screen: "/assets/projects/canact-screen.png"},
}

function projectBackdrop(work){
  return work.item.slug==="aangan-studio"
    ? "/assets/projects/courtyard.jpg"
    : "/assets/projects/backdrops/"+work.item.slug+".jpg"
}

function projectScreen(work){
  return mobileProjects[work.item.slug]?.screen ?? work.images[0]
}

function projectPath(work){
  return "/projects/"+work.item.slug
}

function smooth(t){
  const a=Math.max(0,Math.min(1,t))
  return a*a*(3-2*a)
}

export default function ProjectShowcase({projects}){
  const [active,select]=useState(0)
  const [reduced,setReduced]=useState(false)
  const [selected,setSelected]=useState(null)
  const dialog=useRef(null)
  const n=projects.length
  const project=selected===null?null:projects[selected%n]
  const backdrop=projects[active]
  const [readyBackdrop,setReadyBackdrop]=useState("")
  const [nearby,setNearby]=useState(false)
  function preview(event,index){
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return
    event.preventDefault()
    setSelected(index)
  }
  useLayoutEffect(()=>{
    if(selected!==null)dialog.current.showModal()
  },[selected])
  function close(){
    dialog.current.close()
    setSelected(null)
  }
  const root=useProgress((el,p,still)=>{
    const scene=el.firstElementChild
    setReduced(still)
    const t=p*(n+2.35)
    const raw=Math.min(n-1,Math.max(0,t-2))
    const position=raw
    const opening=smooth((t-.85)/.76)
    scene.style.setProperty("--enter",smooth((t-1.22)/.78))
    scene.style.setProperty("--intro",smooth((t-.16)/.62))
    scene.style.setProperty("--label",smooth((t-1.66)/.34))
    select(still?0:Math.round(position))
    scene.style.setProperty("--fade",smooth((t-.15)/.51))
    scene.style.setProperty("--opening",opening)
    scene.style.setProperty("--title",smooth((t-.37)/.35)*(1-smooth((t-n-1.18)/.85)))
    scene.style.setProperty("--position",position)
    scene.style.setProperty("--show",smooth((t-1.22)/.4)*(1-smooth((t-n-1.18)/.85)))
    scene.toggleAttribute("inert",!still&&(t<1.45||t>n+1.9))
  },n)
  useEffect(()=>whenNearby(root.current,()=>setNearby(true)),[root])
  useEffect(()=>{
    if(!nearby||reduced)return
    let latest=true
    const image=new Image()
    image.src=projectBackdrop(projects[active])
    image.decode().then(()=>{
      if(latest)setReadyBackdrop(image.src)
    },()=>{})
    for(const index of [active-1,active+1,active+2]){
      const next=projects[index]
      if(next){
        warmImage(projectBackdrop(next))
        warmImage(projectScreen(next))
      }
    }
    return ()=>{latest=false}
  },[active,nearby,projects,reduced])
  useLayoutEffect(()=>{
    const scene=root.current.firstElementChild
    function horizontalWheel(event){
      if(reduced||scene.hasAttribute("inert")||event.ctrlKey||Math.abs(event.deltaX)<=Math.abs(event.deltaY))return
      event.preventDefault()
      const unit=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1
      window.scrollBy({top:event.deltaX*unit,behavior:"instant"})
    }
    scene.addEventListener("wheel",horizontalWheel,{passive:false})
    return ()=>scene.removeEventListener("wheel",horizontalWheel)
  },[reduced])
  function jump(i,focusCard=false){
    root.current.querySelectorAll(".stack-stop")[i]?.scrollIntoView({behavior:focusCard?"instant":"smooth",block:"start",inline:"nearest"})
    if(focusCard)root.current.querySelectorAll(".orbit-card")[i]?.focus({preventScroll:true})
  }
  return <section ref={root} id="more-projects" aria-label="More projects I’ve worked on" style={{"--n":n}}>
    <div className="orbit-stage">
      <h2 className="reel-title" aria-label="Projects I’ve worked on"><span className="reel-prefix"><small>More</small>Pr</span><span className="reel-o" aria-hidden="true">O</span><span className="reel-suffix">jects <small>I’ve worked on</small></span></h2>
      <div className="orbit-panel" style={backdrop.colors} onKeyDown={event=>{
        if(reduced||!["ArrowLeft","ArrowRight"].includes(event.key))return
        event.preventDefault()
        jump(Math.max(0,Math.min(n-1,active+(event.key==="ArrowRight"?1:-1))),true)
      }}>
        {readyBackdrop&&<img className="orbit-bg" src={readyBackdrop} alt="" decoding="async"/>}
        <div className="orbit-depth">
          {projects.map(({item,images},i)=>{
            const mobile=mobileProjects[item.slug]
            const src=mobile?.screen ?? images[0]
            return <Link key={i} className="orbit-card" onClick={event=>preview(event,i)} style={{...projects[i].colors,"--index":i}} aria-current={i===active?"true":undefined} aria-label={item.title} to={projectPath(projects[i])}
              tabIndex={reduced||i===active?0:-1}>
              <div className={mobile?"orbit-screen orbit-phone":"orbit-screen orbit-desktop"} style={mobile?{"--screen-ratio":mobile.ratio}:undefined}>
                <img src={src} alt="" loading="lazy" decoding="async"/>
              </div>
              <span>{item.title}</span>
              {reduced&&<small className="orbit-card-note">{projects[i].note}</small>}
            </Link>
          })}
        </div>
        <Link className="orbit-name" onClick={event=>preview(event,active)} to={projectPath(projects[active])}>
          <span style={{color:["#f2fa4a","#ffb3a6","#91edfa","#c9c2ff"][active%4]}}>{projects[active].item.title}</span></Link>
        <p className="orbit-description" aria-live="polite">{backdrop.note}</p>
      </div>
    </div>
    <dialog ref={dialog} className="project-peek" aria-labelledby="peek-title"
      onCancel={event=>{event.preventDefault();close()}}>
      {project&&<>
        <button className="peek-back" onClick={close}>← Back</button>
        <img src={project.images[0]} alt={project.item.title+" interface"} style={{viewTransitionName:"showcase-"+project.item.slug}}/>
        <div style={project.colors}>
          <small>{project.type}</small>
          <h3 id="peek-title">{project.item.title}</h3>
          <p>{project.note}</p>
          <Link to={projectPath(project)} viewTransition>See more <span>↗</span></Link>
        </div>
      </>}
    </dialog>
    {projects.map(({item},i)=><div className="stack-stop" key={item.slug} id={item.id} style={{top:(i+2)*52+"svh"}}/>)}
  </section>
}
