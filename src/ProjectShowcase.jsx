import {projectFlight} from "./portfolioSpace";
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
const stepHeight = 95;
const firstStop = .72;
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
  const space = useRef(null);
  const pose = useRef([0,0]);
  const pendingFocus = useRef(null);
  const count = projects.length;

  const root = useProgress((element, progress, reduced) => {
    const stage = element.firstElementChild;
    const position = Math.max(0, Math.min(count - 1, progress * (count + .52) - firstStop));
    const index = Math.floor(position);
    const part = position - index;
    const camera = index + ease((part - .24) / .76);
    const entry = ease(1 - element.getBoundingClientRect().top / stage.offsetHeight);
    stage.style.setProperty("--entry", entry);
    stage.style.setProperty("--camera", camera);
    pose.current = [camera, entry];
    space.current?.draw(camera, entry);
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

  useLayoutEffect(() => {
    if (still || !nearby) return;
    const host = root.current.querySelector(".workline-scene");
    const scene = projectFlight(host, projects.map(({item}) => projectAccent(item.slug)));
    space.current = scene;
    scene.draw(...pose.current);
    return () => {
      space.current = null;
      scene.dispose();
    };
  }, [root, still, nearby, projects]);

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
        {!still && nearby && projects.map(({ item }, index) =>
          <div className="model-anchor" key={item.slug}>
            <Model slug={item.slug} index={index} />
          </div>)}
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
