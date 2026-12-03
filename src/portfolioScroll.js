// Pace the document itself so sticky panels, links, and scroll-driven artwork
// all read the same position. A trackpad's momentum tail shares its gesture budget.
export function pacePortfolioScroll(root, reduced) {
  const home = root.closest(".orbital-home");
  let target = scrollY, written = scrollY, frame = 0, lastFrame = 0;
  let lastWheel = -Infinity, wheelStart = 0, direction = 0, travelled = 0;
  let touch = null;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastWheel = -Infinity;
    target = written = scrollY;
  }
  function step(now) {
    frame = 0;
    // A hash, focus change, scrollbar drag or history restoration takes priority.
    if (Math.abs(scrollY - written) > 1) { stop(); return; }
    target = Math.min(target, Math.max(0, document.documentElement.scrollHeight - innerHeight));
    const elapsed = Math.min(40, now - lastFrame);
    lastFrame = now;
    const gap = target - scrollY;
    const amount = Math.sign(gap) * Math.max(1, Math.abs(gap) * (1 - Math.exp(-elapsed / 78)));
    const next = Math.abs(gap) <= Math.abs(amount) ? target : scrollY + amount;
    scrollTo({top:next, behavior:"instant"});
    written = scrollY;
    if (Math.abs(target - written) > .5) frame = requestAnimationFrame(step);
  }
  function advance(delta, budget) {
    const distance = Math.min(Math.abs(delta), Math.max(0, budget - travelled));
    travelled += distance;
    if (!distance) return;
    if (Math.abs(scrollY - written) > 1) target = written = scrollY;
    if (!frame) lastFrame = performance.now();
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    target = Math.max(0, Math.min(max, target + Math.sign(delta) * distance));
    if (reduced) { scrollTo({top:target, behavior:"instant"}); written = scrollY; }
    else if (!frame) frame = requestAnimationFrame(step);
  }
  function usesDocument(event) {
    if (event.defaultPrevented || !event.cancelable || root.inert || home.querySelector("dialog[open]")) return false;
    for (let el = event.target; el instanceof Element && el !== home; el = el.parentElement) {
      if (el.matches("textarea,select,[contenteditable=true]")) return false;
      if (el.scrollHeight > el.clientHeight + 1 && /^(auto|scroll)$/.test(getComputedStyle(el).overflowY)) return false;
    }
    return true;
  }
  function wheel(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || !usesDocument(event)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    const now = performance.now();
    if (now - lastWheel > 170 || direction !== Math.sign(delta)) {
      if (direction !== Math.sign(delta)) stop();
      travelled = 0;
      wheelStart = now;
    }
    direction = Math.sign(delta);
    lastWheel = now;
    event.preventDefault();
    // A sustained roll keeps moving after the initial flick, at a reading pace.
    const sustained = Math.max(0, now - wheelStart - 500) / 1000;
    advance(direction * Math.min(Math.abs(delta) * .53, innerHeight * .176), innerHeight * (.57 + sustained * .18));
  }
  function startTouch(event) {
    stop();
    touch = null;
    if (event.touches.length !== 1) return;
    const point = event.touches[0];
    touch = {x:point.clientX, y:point.clientY, last:point.clientY, vertical:false};
    travelled = 0;
    direction = 0;
  }
  function moveTouch(event) {
    if (!touch || event.touches.length !== 1 || !usesDocument(event)) { touch = null; return; }
    const point = event.touches[0];
    if (!touch.vertical) {
      const x = Math.abs(point.clientX - touch.x), y = Math.abs(point.clientY - touch.y);
      if (Math.max(x,y) < 3) return;
      if (x > y) { touch = null; return; }
      touch.vertical = true;
    }
    event.preventDefault();
    const delta = touch.last - point.clientY;
    touch.last = point.clientY;
    if (delta && Math.sign(delta) !== direction) { stop(); travelled = 0; direction = Math.sign(delta); }
    advance(delta * .90, innerHeight * .85);
  }
  const endTouch = () => { touch = null; };
  home.addEventListener("wheel",wheel,{passive:false});
  home.addEventListener("touchstart",startTouch,{passive:true});
  home.addEventListener("touchmove",moveTouch,{passive:false});
  home.addEventListener("touchend",endTouch);
  home.addEventListener("touchcancel",endTouch);
  window.addEventListener("pointerdown",stop,true);
  window.addEventListener("keydown",stop,true);
  window.addEventListener("hashchange",stop);
  return () => {
    stop();
    home.removeEventListener("wheel",wheel);
    home.removeEventListener("touchstart",startTouch);
    home.removeEventListener("touchmove",moveTouch);
    home.removeEventListener("touchend",endTouch);
    home.removeEventListener("touchcancel",endTouch);
    window.removeEventListener("pointerdown",stop,true);
    window.removeEventListener("keydown",stop,true);
    window.removeEventListener("hashchange",stop);
  };
}
