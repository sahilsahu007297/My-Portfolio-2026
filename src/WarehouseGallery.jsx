import { useLayoutEffect, useRef, useState } from "react";
import "./warehouse.css";
import "./screening-room.css";

export default function Gallery({ kind, items, reduced, openProject }) {
  const root = useRef(null);
  const [selected, setSelected] = useState(0);
  const [unrolled, setUnrolled] = useState(false);
  const item = items[selected];
  const title = kind === "featured" ? "Featured works" : "Independent projects";

  useLayoutEffect(() => {
    const section = root.current;
    const stage = section.firstElementChild;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setUnrolled(true);
      else setUnrolled(false);
    }, { threshold: 0.5 });
    observer.observe(stage);

    let frame = 0;
    function syncSelection() {
      frame = 0;
      if (reduced) return;
      const travel = section.offsetHeight - stage.offsetHeight;
      const progress = -section.getBoundingClientRect().top / Math.max(1, travel);
      setSelected(Math.min(items.length - 1, Math.max(0, Math.floor(progress * items.length))));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(syncSelection);
    }
    syncSelection();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items.length, reduced]);

  function select(index) {
    setSelected(index);
    if (reduced) return;
    const section = root.current;
    const travel = section.offsetHeight - section.firstElementChild.offsetHeight;
    window.scrollTo({ top: scrollY + section.getBoundingClientRect().top + travel * (index + 0.5) / items.length, behavior: "instant" });
  }

  return <section id={kind} ref={root} className="screening-room" data-still={reduced}
    style={{ "--projects": items.length }} aria-labelledby={kind + "-title"}>
    <div className="screening-stage">
      <div className="screening-layout">
        <h2 id={kind + "-title"}>{title}</h2>
        <div className="screening-index" aria-label={title}>
          {items.map((project, index) => <button type="button" key={project.slug}
            aria-pressed={selected === index} onClick={() => select(index)}>
            <span><strong>{project.title}</strong><small>{project.category}</small></span>
            <span aria-hidden="true">↗</span>
          </button>)}
          <a className="project-link screening-link" id={item.id} href={"?project=" + item.slug}
            aria-label={"View " + item.title + " project"} onClick={event => openProject(event, item)}>View project <span aria-hidden="true">↗</span></a>
        </div>
        <div className="screen-rig" data-open={unrolled || reduced}>
          <div className="screen-beam" aria-hidden="true" />
          <div className="screen-roller" aria-hidden="true" />
          <div className="screen-cloth">
            <figure key={item.slug}>
              <a className="screen-art-link" id={item.id + "-screen"} href={"?project=" + item.slug} onClick={event => openProject(event, item)} aria-label={"View " + item.title + " project"}>
                <img src={item.thumbnail} alt={item.headline + " " + item.alt} width={item.width} height={item.height} />
              </a>
              <figcaption>{item.intro}</figcaption>
            </figure>
          </div>
          <div className="screen-weight" aria-hidden="true" />
        </div>
      </div>
    </div>
  </section>;
}
