import {useEffect,useRef} from "react"
import {useNavigate} from "react-router"
import {RibbonLayers} from "./SceneHeading"

const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))

// Stay mounted across route changes so the new page can settle behind the cover.
export default function NavigationCurtain(){
  const veil=useRef(null)
  const navigate=useNavigate()
  useEffect(()=>{
    const panel=veil.current
    let busy=false,animations=[]
    async function switchPage(event){
      const link=event.target.closest?.(".hero-nav a[href],a.section-return")
      if(!link||link.hasAttribute("download")||link.target||event.button!==0||
        event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.defaultPrevented||
        matchMedia("(prefers-reduced-motion: reduce)").matches)return
      event.preventDefault()
      if(busy)return
      busy=true
      const destination=link.pathname+link.hash
      panel.dataset.tone=/services|contact/.test(destination)?"night":/featured|graphic-design/.test(destination)?"sky":"forest"
      panel.hidden=false
      const layers=[...panel.children]
      const stops=[
        {transform:"translateY(70%)",offset:0,easing:"cubic-bezier(.6,0,.18,1)"},
        {transform:"translateY(-22%)",offset:.72,easing:"ease-out"},
        {transform:"translateY(-14%)",offset:.87,easing:"ease-in-out"},
        {transform:"translateY(-18%)",offset:1}
      ]
      try{
        animations=layers.map((layer,i)=>layer.animate(stops,{duration:640,delay:i*85,fill:"both"}))
        await Promise.all(animations.map(a=>a.finished))
        await navigate(destination)
        await nextPaint()
        await nextPaint()
        // Reverse the stacking order too, so each color remains visible on the return.
        animations.forEach(a=>a.cancel())
        animations=layers.map((layer,i)=>layer.animate([
          {transform:"translateY(-18%)",offset:0,easing:"ease-out"},
          {transform:"translateY(-21%)",offset:.14,easing:"cubic-bezier(.55,.03,.25,1)"},
          {transform:"translateY(70%)",offset:1}
        ],{duration:560,delay:(layers.length-1-i)*90,fill:"both"}))
        await Promise.all(animations.map(a=>a.finished))
      }catch(error){
        if(error.name!=="AbortError")throw error
      }finally{
        panel.hidden=true
        animations.forEach(a=>a.cancel())
        busy=false
      }
    }
    document.addEventListener("click",switchPage,true)
    return ()=>{
      document.removeEventListener("click",switchPage,true)
      animations.forEach(a=>a.cancel())
    }
  },[navigate])
  return <div className="nav-curtain" ref={veil} hidden aria-hidden="true"><RibbonLayers/></div>
}
