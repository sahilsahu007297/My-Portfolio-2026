import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { whenNearby } from "./useUpcomingMedia";
import { mountWorkflowCamera } from "./workflowCamera";
import "./workflow-artwork.css";
import "./workflow-anatomy.css";

const chapters = [
  ["Observe", "I follow the work until I find the workaround."],
  ["Frame", "I turn what I learn into a problem we can solve."],
  ["Explore", "I sketch several routes and compare the trade-offs."],
  ["Prototype", "I build the interaction we know least about."],
  ["Validate", "I watch people try it and see where they get stuck."],
  ["Release", "I check what ships and what still needs work."],
];

const Drawing = memo(function Drawing({ markup }) {
  return <div className="workflow-drawing">
    <svg className="workflow-render" viewBox="0 0 1440 800" role="img"
      aria-label="Aircraft and rocket moving through six illustrated assembly stations"
      dangerouslySetInnerHTML={{ __html: markup }} />
  </div>;
});

export default function WorkflowAnatomy() {
  const root = useRef(null);
  const manualStep = useRef(0);
  const controller = useRef(null);
  const [active, select] = useState(0);
  const [artwork, setArtwork] = useState(null);
  const id = useId().replace(/[^\w-]/g, "");

  useEffect(() => {
    let mounted = true;
    const dispose = whenNearby(root.current, async () => {
      const module = await import("./workflowArtwork");
      if (!mounted) return;
      setArtwork({ markup: module.workflowDrawing("workflow-" + id), ...module });
    });
    return () => {
      mounted = false;
      dispose();
    };
  }, [id]);

  useLayoutEffect(() => {
    if (!artwork) return;
    controller.current = mountWorkflowCamera(root.current, artwork, manualStep, select);
    return () => {
      controller.current?.dispose();
      controller.current = null;
    };
  }, [artwork]);

  function go(index) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      manualStep.current = index;
      select(index);
      controller.current?.update();
      return;
    }
    const section = root.current;
    const distance = section.offsetHeight - section.firstElementChild.offsetHeight;
    const offset = (index + (index ? .24 : .02)) / chapters.length;
    window.scrollTo({ top: scrollY + section.getBoundingClientRect().top + distance * offset, behavior: "instant" });
  }

  return <section id="workflow" aria-label="Design process" ref={root}>
    <div className="workflow-stage">
      <header className="workflow-heading">
        <p className="workflow-label">Design process</p>
        <div className="workflow-caption" aria-live="polite">
          <h2>{chapters[active][0]}</h2>
          <p>{chapters[active][1]}</p>
        </div>
      </header>
      <div className="workflow-machine">
        {artwork && <Drawing markup={artwork.markup} />}
      </div>
      <div className="workflow-pointers" aria-hidden="true">
        <svg><g /></svg>
        <span/><span/><span/>
      </div>
      <div className="workflow-controls">
        <nav aria-label="Workflow steps">
          {chapters.map(([name], index) => <button key={name} type="button" aria-label={name}
            aria-current={index === active ? "step" : undefined} onClick={() => go(index)}>
            <span aria-hidden="true">{name}</span>
          </button>)}
        </nav>
        <button type="button" className="workflow-next" onClick={() => go((active + 1) % chapters.length)}>
          {active === chapters.length - 1 ? "Replay ↺" : "Next ↓"}
        </button>
      </div>
    </div>
  </section>;
}
