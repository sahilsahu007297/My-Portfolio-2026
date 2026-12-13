import { useEffect } from "react";

export default function useProjectSettle(list, reduced) {
  useEffect(() => {
    if (reduced) return;
    const gallery = list.current;
    let start = null, timer = 0, restingY = scrollY;
    function begin() {
      if (start === null) start = restingY;
    }
    function cancel() {
      clearTimeout(timer);
      start = null;
    }
    function settle() {
      if (start === null) return;
      const travel = scrollY - start;
      cancel();
      const frames = Array.from(gallery.children);
      const tops = frames.map(frame => frame.getBoundingClientRect().top);
      if (tops[0] > 0 || tops.at(-1) < -2 || document.querySelector("dialog[open]")) return;
      const next = tops.findIndex(top => top >= 0);
      if (next < 1 || Math.abs(travel) < 2) return;
      const previous = next - 1;
      // A deliberate short stroke can advance a frame. Tiny nudges settle nearby.
      const threshold = Math.min(100, innerHeight * .11);
      let target = Math.abs(tops[previous]) < tops[next] ? previous : next;
      if (travel > threshold && -tops[previous] > threshold) target = next;
      if (travel < -threshold && tops[next] > threshold) target = previous;
      if (Math.abs(tops[target]) > 2) scrollBy({top:tops[target], behavior:"smooth"});
    }
    function scroll() {
      restingY = scrollY;
      if (start === null) return;
      clearTimeout(timer);
      timer = setTimeout(settle, 220);
    }
    gallery.addEventListener("wheel", begin, {passive:true});
    gallery.addEventListener("touchstart", begin, {passive:true});
    window.addEventListener("scroll", scroll, {passive:true});
    window.addEventListener("keydown", cancel);
    return () => {
      cancel();
      gallery.removeEventListener("wheel", begin);
      gallery.removeEventListener("touchstart", begin);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", cancel);
    };
  }, [reduced]);
}
