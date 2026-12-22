import { useEffect, useRef } from "react"

export default function FooterFluidCursor({children}) {
  const layer = useRef(null)

  useEffect(() => {
    const fluid = layer.current
    const surface = fluid.parentElement
    const pointer = matchMedia("(hover: hover) and (pointer: fine)")
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let active = false
    let x = 0, y = 0, targetX = 0, targetY = 0
    let radius = 90

    function draw() {
      frame = 0
      x += (targetX - x) * .31
      y += (targetY - y) * .31
      const dx = targetX - x
      const dy = targetY - y
      const angle = Math.atan2(dy,dx)
      const pull = motion.matches?0:Math.min(.65,Math.hypot(dx,dy)/115)
      const points = Array.from({length:12},(_,index)=>{
        const phase = index * Math.PI / 6
        const ripple = 1 + .065 * Math.sin(phase*3 + angle)
        const horizontal = Math.cos(phase)*radius*ripple*(1 + pull)
        const vertical = Math.sin(phase)*radius*ripple*(1 - pull*.27)
        return [x+horizontal*Math.cos(angle)-vertical*Math.sin(angle),
          y+horizontal*Math.sin(angle)+vertical*Math.cos(angle)]
      })
      const mid = (a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2].map(value=>value.toFixed(1)).join(" ")
      let path = "M"+mid(points.at(-1),points[0])
      points.forEach((point,index)=>{
        path += "Q"+point.map(value=>value.toFixed(1)).join(" ")+" "+mid(point,points[(index+1)%points.length])
      })
      fluid.style.clipPath = 'path("' + path + 'Z")'

      if (active && Math.hypot(targetX - x, targetY - y) > .25) {
        frame = requestAnimationFrame(draw)
      }
    }

    function move(event) {
      if (event.pointerType !== "mouse" || !pointer.matches) return
      const bounds = surface.getBoundingClientRect()
      radius = Math.max(65,Math.min(136,bounds.width*.08))
      targetX = event.clientX - bounds.left
      targetY = event.clientY - bounds.top
      if (!active || motion.matches) {
        x = targetX
        y = targetY
      }
      active = true
      fluid.dataset.active = ""
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function leave() {
      active = false
      delete fluid.dataset.active
      cancelAnimationFrame(frame)
      frame = 0
    }

    surface.addEventListener("pointermove", move, { passive: true })
    surface.addEventListener("pointerleave", leave)
    window.addEventListener("blur", leave)
    pointer.addEventListener("change", leave)
    return () => {
      leave()
      surface.removeEventListener("pointermove", move)
      surface.removeEventListener("pointerleave", leave)
      window.removeEventListener("blur", leave)
      pointer.removeEventListener("change", leave)
    }
  }, [])

  return <div className="footer-color-mask" ref={layer} aria-hidden="true" inert>
    <svg className="footer-color-filter" width="0" height="0">
      <filter id="footer-crimson-ink" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values=".094 .315 .031 0 .54  .187 .629 .064 0 .02  .155 .521 .053 0 .09  0 0 0 1 0"/>
      </filter>
    </svg>
    {children}
  </div>
}
