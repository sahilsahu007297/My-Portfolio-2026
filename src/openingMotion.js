const clamp = value => Math.max(0, Math.min(1, value));

export function bindOpening(root) {
  const intro = root.querySelector("#about");
  const panel = intro.firstElementChild;
  const reading = intro.querySelector(".reading");
  const story = root.querySelector("#work-statement");

  function measureLines() {
    const lineHeight = Number.parseFloat(getComputedStyle(reading).lineHeight);
    let lineTop = -Infinity;
    let line = -1;
    for (const phrase of reading.children) {
      if (phrase.offsetTop > lineTop + lineHeight / 2) {
        lineTop = phrase.offsetTop;
        line++;
      }
      phrase.style.setProperty("--line", line);
    }
    reading.style.setProperty("--last-line", Math.max(1, line));
  }

  const observer = new ResizeObserver(measureLines);
  observer.observe(reading);
  measureLines();

  function update(motion) {
    const height = panel.offsetHeight;
    const scroll = -intro.getBoundingClientRect().top / height;
    const arrival = 1 - story.getBoundingClientRect().top / height;
    const phase = clamp((scroll - 1.48) / 1.67);
    const portal = clamp(arrival / .67);
    const aperture = portal * portal * (3 - 2 * portal);
    const opening = motion && arrival > 0 && arrival < 1;

    intro.style.setProperty("--fill", clamp((scroll - .12) / 1.22));
    intro.style.setProperty("--line-read", clamp((scroll - .58) / .82));
    intro.style.setProperty("--phase", phase);
    intro.style.setProperty("--burst", aperture);
    story.toggleAttribute("data-opening", opening);
    story.style.setProperty("--portal", aperture);
    story.style.setProperty("--daylight", Math.sin(Math.PI * portal));
    story.style.setProperty("--heading-in", motion ? clamp((arrival - .69) / .31) : 1);
    panel.style.visibility = motion && arrival >= 1 ? "hidden" : "";
  }

  return { update, dispose: () => observer.disconnect() };
}
