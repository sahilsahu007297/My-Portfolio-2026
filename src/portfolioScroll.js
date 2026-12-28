// Pace the document itself so sticky panels, links, and scroll-driven artwork
// all read the same position. A trackpad's momentum tail shares its gesture budget.
export function pacePortfolioScroll(root, reduced) {
  const home = root.closest(".orbital-home") || root;
  let target = scrollY, written = scrollY, frame = 0, lastFrame = 0;
  let direction = 0, lastInput = -Infinity;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    direction = 0;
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
  function advance(delta) {
    if (Math.abs(scrollY - written) > 1) target = written = scrollY;
    if (!frame) lastFrame = performance.now();
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    // Cap queued travel so sustained wheel input cannot rush past a section reveal.
    const queuedDistance = innerHeight * .24;
    const next = Math.max(scrollY - queuedDistance, Math.min(scrollY + queuedDistance, target + delta));
    target = Math.round(Math.max(0, Math.min(max, next)));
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
    if(direction && direction!==Math.sign(delta)) stop();
    direction=Math.sign(delta);
    event.preventDefault();
    const now=performance.now();
    const limit=Math.min(innerHeight*.176, Math.max(8, (now-lastInput)*1.45));
    lastInput=now;
    advance(Math.sign(delta)*Math.min(Math.abs(delta)*(home.matches(".folio") ? .72 : 1),limit));
  }
  if(reduced) return;
  home.addEventListener("wheel",wheel,{passive:false});
  window.addEventListener("pointerdown",stop,true);
  window.addEventListener("keydown",stop,true);
  window.addEventListener("hashchange",stop);
  return () => {
    stop();
    home.removeEventListener("wheel",wheel);
    window.removeEventListener("pointerdown",stop,true);
    window.removeEventListener("keydown",stop,true);
    window.removeEventListener("hashchange",stop);
  };
}
