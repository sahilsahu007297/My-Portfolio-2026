import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useProgress } from "./Flight";
import { projectAccent, projectModel } from "./projectModels";
import { warmImage } from "./useUpcomingMedia";
import "./project-showcase.css";

const narrowScreens = {
  "aangan-studio": true,
  meridian: true,
  canact: true,
};
const stepHeight = 63;
const firstStop = .72;
const stationGap = 580;
const railSegment = "M-216 26L15 160 216 44";
const railLink = "L246 26 279 44 320 8 343 16 364 -1";
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const time = clamp(value);
  return time * time * (3 - 2 * time);
};

function projectScreen({ item, images }) {
  return item.slug === "canact" ? "/assets/projects/canact-screen.png" : images[0];
}

function projectPath({ item }) {
  return "/projects/" + item.slug;
}

const Model = memo(function Model({ slug, index }) {
  return <svg className="workline-model" style={{ "--index": index }} viewBox="-327 -310 654 486" aria-hidden="true">
    <g dangerouslySetInnerHTML={{ __html: projectModel(slug) }} />
  </svg>;
});

export default function ProjectShowcase({ projects }) {
  const [active, select] = useState(0);
  const [still, setStill] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [nearby, setNearby] = useState(false);
  const pendingFocus = useRef(null);
  const count = projects.length;

  const root = useProgress((element, progress, reduced) => {
    const stage = element.firstElementChild;
    const position = Math.max(0, Math.min(count - 1, progress * (count + .52) - firstStop));
    const index = Math.floor(position);
    const part = position - index;
    const pan = ease((part - .6) / .4);
    const camera = index + pan;
    const entry = ease(1 - element.getBoundingClientRect().top / stage.offsetHeight);
    stage.style.setProperty("--entry", entry);
    stage.style.setProperty("--camera", camera);
    stage.style.setProperty("--advance", Math.sin(pan * Math.PI));
    stage.style.setProperty("--wash-shift", Math.sin(position * .7));
    stage.style.setProperty("--station-progress", position);
    stage.style.setProperty("--exploded", ease((part - .09) / .22) * (1 - ease((part - .43) / .19)));
    stage.style.setProperty("--charge", ease((entry - .16) / .7));
    stage.style.setProperty("--copy-in", ease((entry - .47) / .53));
    select(reduced ? 0 : Math.round(camera));
    setStill(reduced);
  }, count);

  useEffect(() => {
    if (still) return;
    const element = root.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "75% 0px" });
    const stage = element.firstElementChild;
    const visibility = new IntersectionObserver(([entry]) => stage.toggleAttribute("data-visible", entry.isIntersecting));
    observer.observe(stage);
    visibility.observe(stage);
    return () => {
      observer.disconnect();
      visibility.disconnect();
    };
  }, [root, still]);

  useEffect(() => {
    if (still || !nearby) return;
    for (const index of [active - 1, active, active + 1]) {
      if (projects[index]) warmImage(projectScreen(projects[index]));
    }
  }, [active, nearby, projects, still]);

  useEffect(() => {
    if (still) return;
    const stage = root.current.firstElementChild;
    function panWithTrackpad(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      window.scrollBy({ top: event.deltaX * unit, behavior: "instant" });
    }
    stage.addEventListener("wheel", panWithTrackpad, { passive: false });
    return () => stage.removeEventListener("wheel", panWithTrackpad);
  }, [root, still]);

  useLayoutEffect(() => {
    if (pendingFocus.current !== active) return;
    pendingFocus.current = null;
    root.current.querySelectorAll(".workline-screen")[active]?.focus({ preventScroll: true });
  }, [active, root]);

  function jump(index, focus = false) {
    if (focus && index !== active) pendingFocus.current = index;
    root.current.querySelectorAll(".workline-stop")[index]?.scrollIntoView({
      behavior: focus ? "instant" : "smooth",
      block: "start",
    });
  }

  function navigateWithArrows(event) {
    if (still || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    jump(Math.max(0, Math.min(count - 1, active + (event.key === "ArrowRight" ? 1 : -1))), true);
  }

  return <section id="more-projects" aria-labelledby="workline-title" ref={root}
    style={{ "--travel": (count + .52) * stepHeight + "svh" }}>
    <div className="workline-stage" style={{ "--accent": projectAccent(projects[active].item.slug) }} onKeyDown={navigateWithArrows}>
      <div className="workline-field" aria-hidden="true" />
      <div className="workline-scene" aria-hidden="true">
        <div className="workline-floor" />
        <svg className="workline-rail" viewBox="-327 -310 654 486" aria-hidden="true">
          {projects.map(({ item }, index) => <g key={item.slug} transform={`translate(${index * stationGap} 0)`}
            style={{ "--index": index, "--rail-accent": projectAccent(item.slug) }}>
            <g className="workline-rail-station">
              <path className="workline-rail-base" d={railSegment + (index < count - 1 ? railLink : "")} />
              <path className="workline-rail-trace" pathLength="1" d={railSegment} />
              <path className="workline-rail-growth" pathLength="1" d={railSegment + (index < count - 1 ? railLink : "")} />
              <path className="workline-rail-signal" pathLength="1" d={railSegment + (index < count - 1 ? railLink : "")} />
            </g>
          </g>)}
        </svg>
        <div className="workline-models">
          {!still && nearby && projects.map(({ item }, index) => Math.abs(index - active) <= 1 &&
            <Model key={item.slug} slug={item.slug} index={index} />)}
        </div>
      </div>
      <h2 id="workline-title">Projects I’ve worked on</h2>
      <div className="workline-cards">
        {projects.map((work, index) => {
          const current = index === active;
          const { item } = work;
          return <article key={item.slug} id={still ? item.id : undefined}
            className="workline-card" data-active={current} data-long={item.title.length > 10}
            inert={!still && !current} aria-hidden={!still && !current}
            style={{ "--index": index, "--card-accent": projectAccent(item.slug) }}>
            <div className="workline-copy">
              <h3>{item.title}</h3>
              <div>
                <p className="workline-category">{work.type}</p>
                <p className="workline-note">{work.note}</p>
              </div>
            </div>
            <Link className="workline-screen" data-device={narrowScreens[item.slug] ? "phone" : "desktop"}
              aria-label={"View whole case study: " + item.title} to={projectPath(work)}>
              <div className="workline-display">
                <img src={projectScreen(work)} alt={work.study?.imageAlt ?? item.title + " interface"}
                  decoding="async" loading="lazy" />
              </div>
              <span className="workline-preview">View whole case study <span aria-hidden="true">↗</span></span>
            </Link>
            <a className="workline-visit" href={item.url} target="_blank" rel="noreferrer"
              aria-label={"Visit " + item.title + " project"}>
              Visit project <span aria-hidden="true">↗</span>
            </a>
          </article>;
        })}
      </div>
    </div>
    {!still && projects.map(({ item }, index) => <div className="workline-stop" key={item.slug}
      id={item.id} style={{ top: (index + firstStop) * stepHeight + "svh" }} />)}
  </section>;
}
