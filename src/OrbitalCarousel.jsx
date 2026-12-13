import useProjectSettle from "./useProjectSettle";
import { useEffect, useRef } from "react";
import { featured } from "./projects";

function ProjectFrame({ item, openProject, reduced, first }) {
  const frame = useRef(null);
  const photo = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    if (reduced) return;
    const panel = frame.current;
    const surface = canvas.current;
    const context = surface.getContext("2d");
    if (!context) return;
    let visible = false, animation = 0, previous = scrollY, bend = 0, impulse = 0;
    function paint() {
      animation = 0;
      bend += (impulse - bend) * .18;
      impulse *= .83;
      if (!visible || Math.abs(bend) + Math.abs(impulse) < .001) {
        surface.hidden = true;
        bend = impulse = 0;
        return;
      }
      const img = photo.current;
      if (!img.naturalWidth) return;
      const w = img.clientWidth, h = img.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(w * ratio), height = Math.round(h * ratio);
      if (surface.width !== width || surface.height !== height) {
        surface.width = width;
        surface.height = height;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, w, h);
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const left = (img.naturalWidth - w / scale) / 2;
      const top = (img.naturalHeight - h / scale) / 2;
      // Compress each vertical slice toward the midline, most strongly at the center.
      for (let x = 0; x < w; x += 4) {
        const slice = Math.min(4, w - x);
        const inset = Math.sin(Math.PI * x / w) ** 2 * h * .045 * bend;
        context.drawImage(img, left + x / scale, top, slice / scale, h / scale,
          x, inset, slice + .35, h - 2 * inset);
      }
      surface.hidden = false;
      animation = requestAnimationFrame(paint);
    }
    function scroll() {
      const delta = Math.abs(scrollY - previous);
      previous = scrollY;
      if (!visible || !delta) return;
      impulse = Math.min(1, delta / 38);
      if (!animation) animation = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(panel);
    addEventListener("scroll", scroll, { passive: true });
    return () => { observer.disconnect(); removeEventListener("scroll", scroll); cancelAnimationFrame(animation); surface.hidden = true; };
  }, [reduced]);
  return <article ref={frame} className="project-frame">
    <img ref={photo} src={`/orbital-screens/${item.slug}-1440.webp`} srcSet={`/orbital-screens/${item.slug}-640.webp 640w, /orbital-screens/${item.slug}-1440.webp 1440w`} sizes="(max-width:700px) 100vw, 69vw" alt={item.title+" interface mockup"} loading="lazy" width="1440" height="672"/>
    <canvas ref={canvas} hidden aria-hidden="true"/>
    <div className="frame-meta" data-to={first ? "launch" : undefined}>{first ? <h2 id="featured-title">Featured works</h2> : <span>Featured works</span>}<span>{item.number} / 06</span></div>
    <div className="frame-copy"><small>{item.category}</small><h3>{item.title}</h3><p>{item.galleryDescription}</p>
      <a className="project-link" href={"?project="+item.slug} id={item.id} onClick={e=>openProject(e,item)}>Read project <span aria-hidden="true">↗</span></a>
    </div>
  </article>;
}

export default function ProjectFrames(props) {
  const list = useRef(null);
  useProjectSettle(list, props.reduced);
  return <div ref={list} className="project-frames">{featured.map((item,i)=>
    <ProjectFrame key={item.slug} item={item} first={i===0} {...props}/>)}</div>;
}
