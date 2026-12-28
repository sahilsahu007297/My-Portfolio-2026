import {galleryRoom,hanging,outerCount,innerCount} from "./portfolioSpace"
import {useLayoutEffect,useRef,useState} from "react"
import {Link} from "react-router"
import {graphicWorks} from "./components/graphicWorks"
import {graphicThumbnail} from "./components/graphicImages"
import "./graphic-exhibit.css"

const featured=[33,5,70,18,38,7,34,56,40,62,12,36,22,65,35,43,6,41]
const order=[...featured.map(n=>graphicWorks[n-1]),...graphicWorks.filter((_,i)=>!featured.includes(i+1))]
const prints=Array.from({length:outerCount+innerCount},(_,i)=>order[i%order.length])
const clamp=value=>Math.max(0,Math.min(1,value))
const smooth=value=>{ const t=clamp(value); return t*t*(3-2*t) }

export default function Graphics(){
  const root=useRef(), controls=useRef(), dialog=useRef()
  const [work,select]=useState(null)
  useLayoutEffect(()=>{
    const section=root.current, cards=[...section.querySelectorAll("figure")]
    const calm=matchMedia("(prefers-reduced-motion: reduce)")
    const takeoff=section.previousElementSibling?.matches(".takeoff") ? section.previousElementSibling : null
    let target=0, position=0, zoom=0, focused=false, frame=0, last=0, drag, moved=false
    let room, lastProgress=0, travel=0, visible=false
    let side=-1, selected=-1, walkPosition=0
    let flight=0, roomReveal=1
    function resume(){
      if(focused)target=walkPosition
      focused=false
    }
    function focusPrint(i){
      if(!focused)walkPosition=target
      const wall=hanging(i)
      const stop=wall.angle*outerCount/(Math.PI*2)
      target=stop+outerCount*Math.round((target-stop)/outerCount)
      side=wall.inside?1:-1
      selected=i
      focused=true
    }
    function render(now){
      frame=0
      const dt=Math.min(50,now-last)
      last=now
      const ease=calm.matches||drag ? 1 : 1-Math.exp(-dt/(focused?220:125))
      position+=(target-position)*ease
      zoom+=(Number(focused)-zoom)*ease
      if(Math.abs(position-target)<.001)position=target
      if(Math.abs(zoom-Number(focused))<.001)zoom=Number(focused)
      room??=galleryRoom(section.querySelector(".arc"),cards)
      room.draw(position,zoom,side,flight,roomReveal)
      if(target!==position||zoom!==Number(focused))schedule()
    }
    function schedule(){
      if(!frame&&visible)frame=requestAnimationFrame(render)
    }
    function scroll(){
      if(!visible)return
      const rect=section.getBoundingClientRect()
      const viewport=section.firstElementChild.offsetHeight
      const overlap=takeoff&&!calm.matches?viewport:0
      const entrance=overlap?clamp(-rect.top/overlap):1
      roomReveal=smooth((entrance-.34)/.55)
      const progress=calm.matches?0:clamp((-rect.top-overlap)/Math.max(1,rect.height-viewport-overlap))
      takeoff?.style.setProperty("--takeoff-fade",smooth(entrance/.51))
      takeoff?.style.setProperty("--takeoff-hold",entrance*overlap+"px")
      section.style.setProperty("--gallery-reveal",smooth((entrance-.24)/.64))
      section.style.setProperty("--gallery-copy",smooth((entrance-.71)/.29))
      section.style.setProperty("--gallery-room",roomReveal)
      flight=calm.matches ? .28 : Math.min(1,entrance*.26+progress)
      const next=Math.min(1,progress/.8)*10
      if(progress!==lastProgress){
        if(progress>.82&&lastProgress<=.82){
          focusPrint(((Math.round(target)+2)%outerCount+outerCount)%outerCount)
        }else if(progress<=.82){
          resume()
          target+=next-travel
        }
        travel=next
        lastProgress=progress
      }
      schedule()
    }
    controls.current={
      step(n){
        if(focused){
          const {count,inside}=hanging(selected)
          const offset=inside?outerCount:0
          focusPrint(offset+(selected-offset+side*n+count)%count)
        }else target+=n
        schedule()
      },
      choose(i){
        if(moved){moved=false;return}
        if(focused&&selected===i){select(prints[i]);dialog.current.showModal();return}
        focusPrint(i)
        schedule()
      },
      start(e){moved=false;drag={x:e.clientX,start:target}},
      move(e){
        if(!drag)return
        const dx=drag.x-e.clientX
        if(Math.abs(dx)>6){
          moved=true
          e.currentTarget.setPointerCapture(e.pointerId)
          target=drag.start+dx*(focused?side:-1)/(innerWidth*(focused ? .4 : .16))
          schedule()
        }
      },
      end(){
        if(drag&&moved&&focused){
          const {count,inside}=hanging(selected)
          const offset=inside?outerCount:0
          const steps=Math.round((target-drag.start)*count/outerCount)
          focusPrint(offset+((selected-offset+steps)%count+count)%count)
        }
        drag=null
        schedule()
      },
      reset(){resume();schedule()},
      background(){if(!moved){resume();schedule()}}
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;scroll()},{rootMargin:"25% 0px"})
    observer.observe(section)
    addEventListener('scroll',scroll)
    addEventListener('resize',scroll)
    calm.addEventListener('change',scroll)
    return ()=>{
      observer.disconnect();room?.dispose();cancelAnimationFrame(frame)
      removeEventListener('scroll',scroll);removeEventListener('resize',scroll)
      calm.removeEventListener('change',scroll)
      takeoff?.style.removeProperty("--takeoff-fade")
      takeoff?.style.removeProperty("--takeoff-hold")
    }
  },[])
  return <section id="graphic-design" ref={root}>
    <div className="exhibit" onKeyDown={e=>{
      if(e.key==='Escape')controls.current.reset()
      if(['ArrowLeft','ArrowRight'].includes(e.key))controls.current.step(e.key==='ArrowLeft'?-1:1)
    }}>
      <div className="arc" onClick={e=>{if(!e.target.closest("figure"))controls.current.background()}} onPointerDown={e=>controls.current.start(e)} onPointerMove={e=>controls.current.move(e)}
        onPointerUp={()=>controls.current.end()} onLostPointerCapture={()=>controls.current.end()} onPointerCancel={()=>controls.current.end()}>
        {prints.map((item,i)=><figure key={i}>
          <button aria-label={'View '+item.title} onClick={()=>controls.current.choose(i)}>
            <img data-src={graphicThumbnail(item,800)} draggable="false" alt={item.title}/><span>View work</span>
          </button>
          <figcaption>{item.title}<small>{item.category}</small></figcaption>
        </figure>)}
      </div>
      <div className="exhibit-copy"><h2>My graphic side.</h2><Link to="/graphic-design">Explore the gallery</Link></div>
    </div>
    <dialog ref={dialog} className="print-detail" aria-label="Print details">
      <button onClick={()=>dialog.current.close()} aria-label="Close details">×</button>
      {work&&<><img src={work.src} alt={work.title}/><div><small>{work.category} / {work.id}</small><h3>{work.title}</h3><p>Sahil Sahu</p><Link to="/graphic-design">Explore the gallery</Link></div></>}
    </dialog>
  </section>
}
