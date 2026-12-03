import Detail from './ProjectDetail';
import { createSceneCaptures } from "./sceneCaptures";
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
export default function App() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const [slug, setSlug] = useState(() =>
    new URLSearchParams(location.search).get("project"),
  );
  const project = projects.find((item) => item.slug === slug);
  const main = useRef(null);
  const echoes = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const gaps = [...main.current.querySelectorAll(":scope > .scene-gap")];
    const scenes = gaps.map(gap => ({gap, panel: gap.previousElementSibling}));
    const canvas = echoes.current;
    const context = canvas.getContext("2d");
    const captures = createSceneCaptures(schedule);
    const footer = main.current.querySelector(":scope > footer");
    const panels = [...scenes.map(scene => scene.panel), footer];
    const smooth = t => t*t*(3-2*t);
    let viewport = 0;
    let footerHeight = 0;
    let frame = 0;
    const timeline = typeof ScrollTimeline === "function"
      ? new ScrollTimeline({source: document.scrollingElement, axis: "block"}) : null;
    const arrivals = [];
    function arrivalPose(t, height, panelHeight, rest) {
      const reveal = smooth(t);
      const inset = (1-reveal)/2;
      const top = viewport - (viewport-rest)*t;
      return {
        scale: String(.92 + .08*reveal),
        translate: "0 " + (-top + rest*reveal + (viewport-height)*inset) + "px",
        transformOrigin: "50% " + height/2 + "px",
        clipPath: `inset(${height*inset}px ${100*inset}% ${panelHeight-height+height*inset}px)`
      };
    }
    function measure() {
      const height = document.documentElement.clientHeight;
      viewport = height;
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth*density);
      canvas.height = Math.round(canvas.clientHeight*density);
      context?.setTransform(density, 0, 0, density, 0, 0);
      footerHeight = footer.offsetHeight;
      for (const scene of scenes) {
        const size = scene.panel.offsetHeight;
        const pin = Math.min(0, height - size);
        scene.end = size + pin;
        scene.centerOffset = (height - scene.end) / 2;
        scene.clipTop = size - scene.end;
        scene.travel = height * .68;
        scene.panel.style.setProperty("--scene-pin", pin + "px");
        scene.space = scene.travel + height - scene.end;
        scene.gap.style.height = scene.space + "px";
      }
      arrivals.splice(0).forEach(animation => animation.cancel());
      if (timeline) {
        // Let the compositor cancel the page's natural scroll in the same frame it occurs.
        for (const [i, scene] of scenes.entries()) {
          const panel = panels[i+1];
          const height = Math.min(viewport, panel.offsetHeight);
          const rest = panel === footer ? viewport-height : 0;
          const end = scene.gap.getBoundingClientRect().bottom + scrollY;
          const poses = Array.from({length:33}, (_, step) =>
            arrivalPose(step/32, height, panel.offsetHeight, rest));
          arrivals.push(panel.animate(poses, {
            timeline, rangeStart: (end-viewport)+"px", rangeEnd: (end-rest)+"px"
          }));
        }
      }
      schedule();
    }
    function drawTrail(entry, scale, panelHeight, centerY, remaining) {
      if (!context || !entry?.bitmap) return;
      const width = canvas.clientWidth;
      context.clearRect(0, 0, width, canvas.clientHeight);
      for (let index = 1; index <= 24; index++) {
        const depth = index/25;
        const copyScale = scale + (1-scale)*(1-depth)*remaining;
        const w = width*copyScale, h = panelHeight*copyScale;
        const x = (width-w)/2, y = centerY-h/2;
        // The rim and glow are baked once, so each echo costs one image draw.
        const padX = entry.padding*w/entry.contentWidth;
        const padY = entry.padding*h/entry.contentHeight;
        context.drawImage(entry.bitmap, x-padX, y-padY, w+2*padX, h+2*padY);
      }
    }
    function draw() {
      frame = 0;
      const tops = scenes.map(scene => scene.gap.getBoundingClientRect().top);
      let showEchoes = false;
      panels.forEach((panel, i) => {
        const scene = scenes[i];
        const previous = scenes[i-1];
        const incomingTop = previous ? tops[i-1] + previous.space : 0;
        const visibleHeight = scene?.end ?? Math.min(viewport, footerHeight);
        const arrivalTop = scene ? 0 : Math.max(0, viewport-footerHeight);
        if (scene && tops[i]>scene.end && tops[i]<scene.end+viewport*.45) {
          scene.capture = captures.get(panel, visibleHeight);
        }
        const entering = previous && incomingTop > arrivalTop && incomingTop <= viewport;
        const exit = scene ? clamp((scene.end-tops[i])/scene.travel) : 0;
        const departing = exit > 0;
        let scale = 1, translate = 0, clip = "", origin = "";
        panel.toggleAttribute("data-entering", Boolean(entering));
        panel.toggleAttribute("data-exiting", departing);
        panel.toggleAttribute("data-retired", Boolean(scene && tops[i]+scene.space <= 0));
        if (entering) {
          const t = clamp((viewport-incomingTop)/(viewport-arrivalTop));
          if (!timeline) {
            Object.assign(panel.style, arrivalPose(t,visibleHeight,panel.offsetHeight,arrivalTop));
            return;
          }
        } else if (departing) {
          const eased = smooth(exit);
          const nextTop = tops[i]+scene.space;
          const nextRest = i === scenes.length-1 ? Math.max(0,viewport-footerHeight) : 0;
          const handoff = smooth(clamp((viewport-nextTop)/(viewport-nextRest)));
          scale = (1-.84*eased)*(1-handoff);
          const nextHeight = scenes[i+1]?.end ?? Math.min(viewport,footerHeight);
          const nextCenter = nextRest + nextHeight/2;
          translate = scene.centerOffset*eased + (nextCenter-viewport/2)*handoff;
          origin = "50% " + (scene.clipTop + scene.end/2) + "px";
          if (scene.clipTop) clip = "inset(" + scene.clipTop + "px 0 0)";
          if (handoff < 1) {
            // Use the departing image for the entire stack while the next page covers it.
            scene.capture ??= captures.get(panel, visibleHeight);
            showEchoes = Boolean(scene.capture?.bitmap);
            drawTrail(scene.capture, scale, scene.end, scene.end/2+translate, 1-handoff);
          }
        } else if (scene && tops[i] >= scene.end+viewport*.45) {
          scene.capture = null;
        }
        panel.style.scale = scale===1 || panel.hasAttribute("data-retired") ? "" : String(scale);
        panel.style.translate = translate ? "0 " + translate + "px" : "";
        panel.style.clipPath = clip;
        panel.style.transformOrigin = origin;
      });
      canvas.toggleAttribute("data-active", showEchoes);
    }
    function schedule() { if (!frame) frame=requestAnimationFrame(draw); }
    const observer=new ResizeObserver(measure);
    scenes.forEach(({panel})=>observer.observe(panel));
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",measure);
    observer.observe(footer);
    measure();
    return ()=>{
      arrivals.forEach(animation => animation.cancel());
      captures.dispose();
      canvas.removeAttribute("data-active");
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",measure);
      scenes.forEach(({gap})=>{gap.style.height="";});
      panels.forEach(panel=>{
        for(const prop of ["scale","translate","opacity","clip-path","transform-origin","--scene-pin"])panel.style.removeProperty(prop);
        panel.removeAttribute("data-exiting"); panel.removeAttribute("data-retired"); panel.removeAttribute("data-entering");
      });
    };
  }, [reduced]);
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
        <main ref={main} className="scene-sequence" inert={Boolean(project)}>
          <canvas className="scene-echoes" ref={echoes} aria-hidden="true"/>
          <ValleyHero reduced={reduced} />
          <div className="scene-gap" aria-hidden="true"/>
          <FlightJournal reduced={reduced} />
          <div className="scene-gap" aria-hidden="true"/>
          <Domains />
          <div className="scene-gap" aria-hidden="true"/>
          <Gallery
            kind="featured"
            items={featured}
            reduced={reduced}
            openProject={openProject}
          />
          <div className="scene-gap" aria-hidden="true"/>
          <Gallery
            kind="passion"
            items={passion}
            reduced={reduced}
            openProject={openProject}
          />

          <div className="scene-gap" aria-hidden="true"/>
          <PortfolioCollections />
          <div className="scene-gap" aria-hidden="true"/>
          <PersonalStatement />
          <div className="scene-gap" aria-hidden="true"/>
          <ContactFooter />
        </main>

    </div>
  );
}
