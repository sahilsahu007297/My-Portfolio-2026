import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";
import { featured, passion, projects } from "./projects";
import RepairSparks from "./RepairSparks";
import LaunchTitle from "./LaunchTitle";
import WorkflowJourney from "./WorkflowJourney";


import { PersonalStatement, ContactFooter } from "./ClosingSections";
import PortfolioCollections from "./PortfolioCollections";
import "./base.css";
import "./style.css";
import "./ocean.css";
import "./journey.css";
import "./sea-scene.css";
import Domains from "./Domains";
import { BeyondMark, Manifesto } from "./Beyond";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
function useMedia(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}
function useScrollFrame(callback, dependencies = []) {
  useLayoutEffect(() => {
    let frame;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        callback();
      });
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, dependencies);
}
function Hero({ reduced }) {
  const ref = useRef();
  const title = useRef(null);
  const layer = useRef(null);
  const [titleHost] = useState(() => document.createElement("div"));
  const lastTravel = useRef(-1);
  useLayoutEffect(() => {
    titleHost.className = "title-host";
    layer.current.append(titleHost);
    return () => titleHost.remove();
  }, [titleHost]);
  const [introduced, setIntroduced] = useState(false);
  const [launched, setLaunched] = useState(() => !document.querySelector("#arrival"));
  useLayoutEffect(() => {
    const launch = () => setLaunched(true);
    window.addEventListener("portfolio-ready", launch);
    window.dispatchEvent(new Event("hero-mounted"));
    return () => window.removeEventListener("portfolio-ready", launch);
  }, []);

  useScrollFrame(
    () => {
      const hero = ref.current;
      const height = innerHeight;
      const travel = clamp(scrollY / height, 0, 1.3);
      const hostParent = travel >= .74 ? document.body : layer.current;
      if (titleHost.parentNode !== hostParent) {
        if (hostParent.moveBefore) hostParent.moveBefore(titleHost, null);
        else hostParent.append(titleHost);
      }
      // Once the title is parked, scrolling later sections needs no hero updates.
      if (travel === 1.3 && lastTravel.current === travel) return;
      lastTravel.current = travel;
      const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
      const dock = reduced ? Number(travel >= .74) : smooth(travel / .74);
      const portrait = innerHeight > innerWidth;
      const startHeight = portrait ? height * .62 : height;
      const startTop = portrait ? height * .16 : 0;
      const shrinkX = 1 + (175 / document.documentElement.clientWidth - 1) * dock;
      const shrinkY = 1 + (62 / startHeight - 1) * dock;
      const top = startTop * (1 - dock) - 3 * dock;
      title.current.style.transform = dock === 1 ? "none" :
        `translate3d(0,${top}px,0) scale(${shrinkX},${shrinkY})`;
      title.current.dataset.docked = dock === 1;
      title.current.dataset.adaptive = travel >= .9;
      setIntroduced(reduced || travel >= .91);
      hero.style.setProperty("--shade", reduced ? 0 : smooth((travel - .4) / .5));
      hero.style.setProperty("--scroll", reduced ? 0 : Math.min(travel, 1) * height * .13);
      hero.style.setProperty("--dive", dock);
    },
    [reduced],
  );
  return (
    <div className={`hero-scroll ${reduced ? "hero-scroll-reduced" : ""}`}><section ref={ref} className="hero scene-ready" id="top" aria-labelledby="name">

      <div className="hero-landscape" data-ready={launched} inert={!reduced && introduced}>
      <div className="hero-corners">
        <a href="#top">Sahil Sahu</a>
        <button className="resume-glass" type="button" disabled>Resume</button>
      </div>
      <div className="valley-panorama" role="img" aria-label="A jet above a river city framed by Alpine peaks."/>
      <p className="role">Product designer</p>
      <div className="hero-title-layer" ref={layer} />
      {createPortal(<LaunchTitle titleRef={title} launched={launched}/>, titleHost)}
      <div className="hero-bottom">
        <div>
          <a className="explore" href="#featured">
            Explore work <span>↗</span>
          </a>
          <p className="location">Based in India</p>
        </div>
        <a
          className="scroll-cue"
          href="#about"
          aria-label="Scroll to introduction"
        >
          <span className="mouse" />↓
        </a>
      </div>
      </div>
      {!reduced && <Manifesto entered={introduced} />}
    </section>
    {reduced ? <Manifesto entered anchor /> : <span id="about" className="manifesto-anchor" tabIndex={-1} aria-label="Portfolio introduction" />}
    </div>
  );
}
const raptorLanes = [
  { y: -25, size: 14, drift: 5, delay: .03 },
  { y: -17, size: 17, drift: 6, delay: .11 },
  { y: -4, size: 21, drift: 9, delay: .16 },
  { y: 8, size: 24, drift: 10, delay: .24 },
  { y: 23, size: 30, drift: 15, delay: .30 },
];

function RaptorFlyover({ section, measurement, reduced }) {
  const overlay = useRef(null);
  useScrollFrame(() => {
    const next = section.current.nextElementSibling;
    const top = next.getBoundingClientRect().top;
    const p = clamp(-top / innerHeight);
    if (!reduced) next.style.setProperty("--sweep-edge", (100 * (1 - p)) + "%");
    const flying = !reduced && p > 0 && p < 1;
    overlay.current.style.visibility = flying ? "visible" : "hidden";
    if (flying) {
      raptorLanes.forEach(({y, size, drift, delay}, i) => {
        const t = clamp((p-delay)/(.87-delay*.7));
        const x = 50 + size - t*(100 + 2*size);
        const altitude = y + drift*(.5-t) + 2*Math.sin(t*Math.PI);
        const bank = Math.sin(2*Math.PI*t)*3;
        overlay.current.children[i].style.transform =
          `translate3d(calc(${x}vw - 50%),calc(${altitude}vh - 50%),0) rotate(${bank}deg) scale(${.90+t*.16})`;
      });
    }
  }, [reduced]);
  return createPortal(<div ref={overlay} className="c17-flyover raptor-flyover" aria-hidden="true">
    {raptorLanes.map(({size}, i) => <div key={i} className="flyby-aircraft" style={{width: size+"vw", opacity: .88+i*.03}}>
      <img loading="lazy" src="/assets/f22.webp" alt="" width="1536" height="1024"/>
    </div>)}
  </div>, document.body);
}

function Gallery({ kind, items, reduced, openProject }) {
  const section = useRef(),
    scene = useRef(),
    viewport = useRef(),
    track = useRef();
  const measurement = useRef({ travel: 0, stride: 0, arrival: 0 });
  const [active, setActive] = useState(0);
  const [launched, setLaunched] = useState(false);
  const previousOffset = useRef(0);
  const sparkTimer = useRef();
  useEffect(() => () => clearTimeout(sparkTimer.current), []);
  function signalMotion(offset) {
    if (reduced || !scene.current || Math.abs(offset - previousOffset.current) < 1) return;
    scene.current.dataset.direction = offset > previousOffset.current ? "forward" : "reverse";
    previousOffset.current = offset;
    clearTimeout(sparkTimer.current);
    sparkTimer.current = setTimeout(() => scene.current?.removeAttribute("data-direction"), 400);
  }
  const mobile = useMedia("(max-width: 700px)");
  const free = mobile || reduced;
  const angled = kind === "passion";
  const title = angled ? "Passion Projects" : "Featured Work";
  const update = () => {
    if (!section.current) return;
    const top = section.current.getBoundingClientRect().top;
    // The passion gallery is clipped during the preceding flyover. Start its
    // approach when the hull can actually be seen through the opening.
    if (reduced || top <= innerHeight * (angled ? -.52 : .32)) setLaunched(true);
    else if (top > innerHeight) setLaunched(false);
    if (free) return;
    const { travel, stride, arrival } = measurement.current;
    const progress = travel
      ? clamp((-top-arrival) / travel)
      : 0;
    signalMotion(travel * progress);
    track.current.style.transform = `translate3d(${-travel * progress}px,0,0)`;
    setActive(Math.round((travel * progress) / Math.max(1, stride)));
  };
  useLayoutEffect(() => {
    const measure = () => {
      if (!scene.current) return;
      const height = scene.current.clientHeight;
      const travel = Math.max(
        0,
        track.current.scrollWidth - viewport.current.clientWidth,
      );
      measurement.current = {
        travel,
        arrival: angled && !free ? innerHeight : 0,
        stride: track.current.firstElementChild?.offsetWidth || 1,
      };
      section.current.style.height = free
        ? (angled && !reduced ? (height + innerHeight) + "px" : "auto")
        : `${innerHeight + travel + measurement.current.arrival}px`;
      section.current.style.setProperty("--gallery-pin", Math.min(0, innerHeight - section.current.offsetHeight) + "px");
      if (free) track.current.style.transform = "";
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scene.current);
    observer.observe(viewport.current);
    observer.observe(track.current);
    document.fonts.ready.then(measure);
    const images = [...track.current.querySelectorAll("img")];
    images.forEach((image) => image.addEventListener("load", measure));
    measure();
    return () => {
      observer.disconnect();
      images.forEach((image) => image.removeEventListener("load", measure));
    };
  }, [free, items]);
  useScrollFrame(update, [free, items]);
  function focusProject(index) {
    if (free) return;
    if (index !== active) {
      const { stride, travel, arrival } = measurement.current;
      scrollTo({
        top: section.current.offsetTop + arrival + Math.min(index * stride, travel),
        behavior: "instant",
      });
      update();
    }
    requestAnimationFrame(() => {
      if (viewport.current) viewport.current.scrollLeft = 0;
    });
  }
  return (
    <section
      ref={section}
      id={kind}
      className={`gallery-section ${kind} ${free ? "free-gallery" : ""}`}
      aria-label={title}
    >
      {!angled && <RaptorFlyover section={section} measurement={measurement} reduced={reduced}/>}
      <div className="gallery-sticky">
        <div className={`gallery-scene ${launched ? "launched" : ""}`} ref={scene}>
          <picture>
            <source media="(max-width:700px) and (orientation:portrait)" srcSet="/assets/repair-bay-portrait.webp"/>
            <img
            className="scene-plate" loading="lazy" decoding="async"
            src="/assets/repair-bay.webp"
            alt=""
            width="1672" height="941"
          />
          </picture>
          <div className="gallery-heading">
            <h2>{title}</h2>
            <p>
              {angled
                ? "Independent explorations · Sample concepts"
                : "PRODUCTS, RESEARCH & PLATFORMS"}
              
            </p>
          </div>
          <div className="hull-gate">
          <div
            className="gallery-viewport"
            ref={viewport}
            onScroll={() => {
              if (!free) return;
              const offset = viewport.current.scrollLeft;
              signalMotion(offset);
              setActive(Math.round(offset / Math.max(1, measurement.current.stride)));
            }}
          >
            <div className="project-track" ref={track}>
              {items.map((project, i) => (
                <div className="project-slot" key={project.id}>
                  <a
                    className="project-link project-cover"
                    aria-label={`View ${project.title} project`}
                    id={project.id}
                    href={`?project=${project.slug}`}
                    onFocus={event => { if (event.currentTarget.matches(":focus-visible")) focusProject(i); }}
                    onClick={(event) => openProject(event, project)}
                  >
                    <img
                      src={project.thumbnail}
                      srcSet={project.thumbnailSmall ? `${project.thumbnailSmall} 600w, ${project.thumbnail} 1200w` : undefined}
                      sizes="(max-width: 700px) 92vw, 65vw"
                      alt={project.alt}
                      width={project.width}
                      height={project.height}
                      loading="lazy" decoding="async"
                    />
                  </a>
                </div>
              ))}
            </div>
          </div>
          </div>
          <RepairSparks reduced={reduced} />

        </div>
      </div>
    </section>
  );
}
function Detail({ project, back }) {
  const featuredProject = project.kind === "featured";
  const title = featuredProject ? "Featured Work" : "Passion Projects";
  useEffect(() => {
    document.title = `${project.title} — Sahil Sahu`;
    return () => {
      document.title = "Sahil Sahu — Product Designer";
    };
  }, [project]);
  return (
    <main className={`detail ${project.kind}-detail`}>
      <article className="editorial-page">
        <a className="back-link" href={`/#${project.kind}`} onClick={back}>
          ← Back to {title}
        </a>
        <p className="eyebrow">{project.category} · {featuredProject ? "Live project" : "Sample concept"}</p>
        <h1>{project.title}</h1>
        <h2 className="detail-question">{project.headline}</h2>
        <p className="detail-intro">{project.intro}</p>

        <img
          className="detail-cover"
          src={project.thumbnail}
          alt={project.alt}
          width={project.width}
          height={project.height}
        />
        {project.screen && <a href={project.screen} aria-label={`View original ${project.title} screenshot at full size`}>
          <img className="project-original" src={project.screen} alt={`${project.title} original interface screenshot`} loading="lazy" />
        </a>}
        {featuredProject ? (
          <a className="back-link" href={project.url} target="_blank" rel="noreferrer">Visit {project.title}</a>
        ) : (
          <>
            <h2>The question</h2>
            <p>{project.question}</p>
            <h2>The exploration</h2>
            <p>{project.made}</p>
            <div className="artifacts">
              {project.artifacts
                .filter((_, i) => i !== 1)
                .map((artifact) => (
                  <figure key={artifact.title}>
                    <img
                      src={artifact.image}
                      alt={`${project.title} ${artifact.title.toLowerCase()}`}
                      width={1200}
                      height={680}
                      loading="lazy"
                    />
                    <figcaption>{artifact.caption}</figcaption>
                  </figure>
                ))}
            </div>
          </>
        )}
        <a className="back-link" href={`/#${project.kind}`} onClick={back}>
          ← Back to {title}
        </a>
      </article>
    </main>
  );
}
export default function App() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const [slug, setSlug] = useState(() =>
    new URLSearchParams(location.search).get("project"),
  );
  const project = projects.find((item) => item.slug === slug);
  useLayoutEffect(() => {
    if (project || reduced) return;
    const panels = [...document.querySelectorAll(".ocean-portfolio main > :is(.hero-scroll,.journey,.domains,.portfolio-collection,.personal-statement,footer)")];
    let frame = 0;
    function update() {
      frame = 0;
      for (const panel of panels) {
        panel.style.setProperty("--panel-pin", Math.min(0, innerHeight - panel.offsetHeight) + "px");
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    const observer = new ResizeObserver(schedule);
    panels.forEach(panel => observer.observe(panel));
    addEventListener("resize", schedule);
    update();
    return () => { observer.disconnect(); removeEventListener("resize", schedule); cancelAnimationFrame(frame); };
  }, [project, reduced]);
  const restore = useRef(null);
  useScrollFrame(() => {
    const closing = !project && document.querySelector('.personal-statement')?.getBoundingClientRect().top < 75;
    document.body.classList.toggle('closing-page', Boolean(closing));
  }, [project]);
  useEffect(() => () => {
    document.body.classList.remove("closing-page", "paused");
  }, []);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const pop = () => {
      setSlug(new URLSearchParams(location.search).get("project"));
      restore.current = history.state?.galleryReturn;
    };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    const sync = () =>
      document.body.classList.toggle(
        "paused",
        reduced || document.hidden,
      );
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [reduced]);
  useLayoutEffect(() => {
    if (project) {
      scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const saved = restore.current;
    if (saved) {
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const target = document.getElementById(saved.id);
          const row = target?.closest(".gallery-viewport");
          if (row) row.scrollLeft = saved.left;
          scrollTo({ top: saved.y, behavior: "instant" });
          target?.focus({ preventScroll: true });
        });
      });
      restore.current = null;
      return () => cancelAnimationFrame(frame);
    } else if (location.hash)
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
  }, [project]);
  function openProject(event, item) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    const galleryReturn = {
      y: scrollY,
      id: item.id,
      left: event.currentTarget.closest(".gallery-viewport").scrollLeft,
    };
    history.replaceState(
      { ...history.state, galleryReturn },
      "",
      location.href,
    );
    history.pushState({ ...history.state, fromGallery: true }, "", `?project=${item.slug}`);
    setSlug(item.slug);
  }
  function back(event) {
    event.preventDefault();
    if (history.state?.fromGallery) history.back();
    else {
      history.replaceState(history.state, "", `/#${project?.kind || "featured"}`);
      setSlug(null);
    }
  }
  return (
    <div className="ocean-portfolio">
      {project && <BeyondMark />}
      <a className="skip-link" href={project ? "#detail-content" : "#about"}>
        Skip to content
      </a>
      {project ? (
        <div id="detail-content">
          <Detail project={project} back={back} />
        </div>
      ) : (
        <main>
          <Hero reduced={reduced} />
          <WorkflowJourney reduced={reduced} paused={reduced} />
          <Domains />
          <Gallery
            kind="featured"
            items={featured}
            reduced={reduced}
            openProject={openProject}
          />
          <Gallery
            kind="passion"
            items={passion}
            reduced={reduced}
            openProject={openProject}
          />

          <PortfolioCollections />
          <PersonalStatement />
          <ContactFooter reduced={reduced} />
        </main>
      )}

    </div>
  );
}
