import { useEffect } from "react";

const objects = ".traffic-hauler,.traffic-worker,.traffic-lift,.traffic-lamp,.orb-runway-lights g,.orb-radar,.orb-ground-crew,.orb-technician,.orb-hero-ship,.orb-scout,.orb-sill-plane,.orb-desk-plane";

export default function useSceneInteraction(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = null, animations = [], frame = 0, release;
    let depthScene = null;
    function clearDepth() {
      if (!depthScene) return;
      for (const property of ["--far-x","--far-y","--near-x","--near-y"]) depthScene.style.removeProperty(property);
      depthScene = null;
    }
    function reset() {
      clearTimeout(release);
      cancelAnimationFrame(frame);
      active?.removeAttribute("data-awake");
      animations.forEach(animation => animation.updatePlaybackRate(1));
      active = null;
      animations = [];
    }
    function sense(event) {
      if (reduced.matches) return;
      const scene = event.target.closest(".orbital-scene,.orbit-reel");
      if (!scene) { clearDepth(); reset(); return; }
      const {clientX:x,clientY:y,pointerType} = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (depthScene !== scene) clearDepth();
        if (pointerType === "mouse") {
          depthScene = scene;
          const bounds = scene.getBoundingClientRect();
          const xRatio = (x - bounds.left) / bounds.width - .5;
          const yRatio = (y - bounds.top) / bounds.height - .5;
          for (const [layer, amount] of [["far",-7],["near",13]]) {
            scene.style.setProperty("--"+layer+"-x", xRatio * amount + "px");
            scene.style.setProperty("--"+layer+"-y", yRatio * amount + "px");
          }
        }
        let nearby = null, best = pointerType === "touch" ? 110 : 82;
        for (const node of scene.querySelectorAll(objects)) {
          const r = node.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          const distance = Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
          if (distance < best) { nearby=node; best=distance; }
        }
        if (active !== nearby) {
          reset();
          active = nearby;
          if (active) {
            active.setAttribute("data-awake","");
            animations = active.getAnimations({subtree:true}).filter(a => a instanceof CSSAnimation);
            animations.forEach(animation => animation.updatePlaybackRate(2.4));
          }
        }
        if (pointerType === "touch") { clearTimeout(release); release=setTimeout(reset,1100); }
      });
    }
    const leave = event => { if (event.pointerType !== "touch") {clearDepth(); reset();} };
    root.addEventListener("pointermove",sense,{passive:true});
    root.addEventListener("pointerdown",sense,{passive:true});
    root.addEventListener("pointerleave",leave);
    root.addEventListener("pointercancel",reset);
    window.addEventListener("scroll",reset,{passive:true});
    reduced.addEventListener("change",reset);
    return () => {
      clearDepth(); reset();
      root.removeEventListener("pointermove",sense);
      root.removeEventListener("pointerdown",sense);
      root.removeEventListener("pointerleave",leave);
      root.removeEventListener("pointercancel",reset);
      window.removeEventListener("scroll",reset);
      reduced.removeEventListener("change",reset);
    };
  },[rootRef]);
}
