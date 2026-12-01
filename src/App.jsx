import { useEffect, useLayoutEffect, useRef, useState } from "react";

import Gallery from "./WarehouseGallery";
import { featured, passion, projects } from "./projects";

import { ValleyHero, FlightJournal } from "./ValleyFlight";


import { PersonalStatement, ContactFooter } from "./ClosingSections";
import PortfolioCollections from "./PortfolioCollections";
import "./base.css";
import "./style.css";
import "./ocean.css";
import "./journey.css";
import "./sea-scene.css";
import Domains from "./Domains";
import "./beyond.css";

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
function Detail({ project, back }) {
  const featuredProject = project.kind === "featured";
  const title = featuredProject ? "Featured Work" : "Independent Projects";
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
  const curtainOrigin = useRef(null);
  const dialog = useRef(null);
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
      const sheet = dialog.current;
      sheet.showModal();
      const origin = curtainOrigin.current;
      const bounds = sheet.getBoundingClientRect();
      if (origin && !reduced) {
        sheet.animate([
          {transformOrigin:"top left", transform:`translate(${origin.left-bounds.left}px,${origin.top-bounds.top}px) scale(${origin.width/bounds.width},${origin.height/bounds.height}) rotate(-3deg)`},
          {transformOrigin:"top left", transform:"none"}
        ],{duration:780,easing:"cubic-bezier(.2,.7,.2,1)"});
      }
      return () => sheet.close();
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
    curtainOrigin.current = event.currentTarget.getBoundingClientRect();
    const galleryReturn = {
      y: scrollY,
      id: event.currentTarget.id,
      left: 0,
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
      <svg aria-hidden="true" width="0" height="0" style={{position:"absolute"}}>
        <defs>
          <filter id="night-red-correction" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            {/* Select crimson highlights while excluding amber lamps and neutral surfaces. */}
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 -12 0 0 0" result="crimson"/>
            <feColorMatrix in="SourceGraphic" type="matrix" values=".17 .41 .09 0 .008  .30 .63 .12 0 .014  .38 .73 .19 0 .025  0 0 0 1 0"/>
            <feComposite in2="crimson" operator="in"/>
            <feComposite in2="SourceGraphic" operator="over"/>
          </filter>
        </defs>
      </svg>
      <a className="skip-link" href={project ? "#detail-content" : "#about"}>
        Skip to content
      </a>
      {project && (
        <dialog ref={dialog} className="curtain-dialog" id="detail-content" aria-label={project.title+" project description"} onCancel={back} onClick={e=>{if(e.target===dialog.current)back(e)}}>
          <Detail project={project} back={back} />
        </dialog>
      )}
        <main inert={Boolean(project)}>
          <ValleyHero reduced={reduced} />
          <FlightJournal reduced={reduced} />
          <Domains />
          <div className="warehouse-sequence">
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

          </div>
          <PortfolioCollections />
          <PersonalStatement />
          <ContactFooter />
        </main>

    </div>
  );
}
