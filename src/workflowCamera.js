const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const time = clamp(value);
  return time * time * (3 - 2 * time);
};
const mix = (from, to, progress) => from + (to - from) * progress;
const wide = { x: 0, y: 0, zoom: 1, roll: 0 };
const shotStops = [[], [], [], [.30, .53], [], [.47]];
const shotRoll = [[-2], [2], [-2.5], [-1.8, 1.8, 0], [2], [-1, 1.25]];
const svgNS = "http://www.w3.org/2000/svg";

function blend(from, to, progress) {
  return {
    x: mix(from.x, to.x, progress),
    y: mix(from.y, to.y, progress),
    zoom: mix(from.zoom, to.zoom, progress),
    roll: mix(from.roll, to.roll, progress),
  };
}

function rotate([x, y], degrees) {
  const angle = degrees * Math.PI / 180;
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
}

function fit(shot, roll, area) {
  const [focusX, focusY, width, height] = shot.box;
  const zoom = Math.max(1, Math.min(4.8, area.width * .78 / (width * area.scale), (area.bottom - area.top) / (height * area.scale)));
  const [x, y] = rotate([focusX, focusY], roll);
  return {
    x: (area.width / 2 - area.centerX) / area.scale - zoom * x,
    y: ((area.top + area.bottom) / 2 - area.centerY) / area.scale - zoom * y,
    zoom,
    roll,
  };
}

export function mountWorkflowCamera(root, artwork, manualStep, select) {
  const { workflowShots: shots, workflowTasks: tasks, workflowPoint: project } = artwork;
  const stage = root.firstElementChild;
  const machine = stage.querySelector(".workflow-machine");
  const drawing = machine.firstElementChild;
  const svg = drawing.firstElementChild;
  const heading = stage.querySelector(".workflow-heading");
  const controls = stage.querySelector(".workflow-controls");
  const pointers = stage.querySelector(".workflow-pointers");
  const labels = [...pointers.querySelectorAll("span")];
  const pointerGraphic = pointers.querySelector("g");
  const parts = new Map([...svg.querySelectorAll("[data-part]")].map(node => [node.dataset.part, node]));
  const turbines = [...svg.querySelectorAll(".spin")].map(node => ({
    node, bay: node.closest('[data-part^="bay"]')?.dataset.part,
  }));
  const airflow = [...parts.get("bay4").querySelectorAll(".wind")];
  const scans = [...svg.querySelectorAll(".laser,.burn")].map(node => ({
    node, bay: node.closest('[data-part^="bay"]')?.dataset.part,
  }));
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let active = -1;
  let frame = 0;
  let settleTimer = 0;
  let inView = false;
  let area;
  let progressDrawn;
  let tagShot;
  let tagSizes = [];
  const styles = new WeakMap();

  const marks = labels.map(() => {
    const line = document.createElementNS(svgNS, "line");
    const dot = document.createElementNS(svgNS, "circle");
    dot.setAttribute("r", "3.5");
    pointerGraphic.append(line, dot);
    return { line, dot };
  });

  function style(part, property, value) {
    const node = parts.get(part);
    if (!node) return;
    let applied = styles.get(node);
    if (!applied) styles.set(node, applied = {});
    if (applied[property] === value) return;
    applied[property] = value;
    node.style[property] = value;
  }
  const show = (part, visible) => style(part, "display", visible ? "" : "none");
  const opacity = (part, value) => style(part, "opacity", String(value));
  const transform = (part, value) => style(part, "transform", value);
  const move = (part, x, y) => transform(part, `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`);

  function arm(side, index, time) {
    const id = "r" + index + (side < 0 ? "l" : "r");
    const [baseX, baseY] = project([510 * side, 20, 103]);
    const phase = time * 7.7 + index + side;
    const amount = .5 + .5 * Math.sin(phase);
    const targetX = (side < 0 ? -243 + 120 * amount : 168 + 42 * amount) - baseX;
    const targetY = (side < 0 ? -17 + 18 * amount : [46, -85, -105, -163][index]) - baseY;
    const x = targetX + side * (89 + 22 * Math.cos(phase));
    const y = targetY - 99 - 17 * Math.sin(2 * phase);
    const upper = 202;
    const lower = 209;
    const distance = Math.max(8, Math.min(410, Math.hypot(x, y)));
    const angle = Math.atan2(y, x) + side * Math.acos((upper * upper + distance * distance - lower * lower) / (2 * upper * distance));
    const elbowX = upper * Math.cos(angle);
    const elbowY = upper * Math.sin(angle);
    const bend = Math.atan2(y - elbowY, x - elbowX);
    const wristX = elbowX + lower * Math.cos(bend);
    const wristY = elbowY + lower * Math.sin(bend);
    transform(id + "u", `rotate(${angle}rad)`);
    transform(id + "v", `translate(${elbowX}px, ${elbowY}px) rotate(${bend}rad)`);
    move(id + "e", elbowX, elbowY);
    move(id + "w", wristX, wristY);
    move(id + "a", -amount * 5, 0);
    move(id + "b", amount * 5, 0);
    transform(id + "beam", `matrix(1,0,${targetX - wristX},${targetY - wristY - 47},${wristX},${wristY + 47})`);
  }

  function drawTags(shot, pose, area) {
    const tags = area.width < 560 ? [] : shot?.tags ?? [];
    if (tagShot !== shot) {
      tagShot = shot;
      labels.forEach((label, index) => {
        const tag = tags[index];
        label.hidden = !tag;
        marks[index].line.style.display = marks[index].dot.style.display = tag ? "" : "none";
        if (tag) label.textContent = tag[2];
      });
      tagSizes = tags.map((_, index) => [labels[index].offsetWidth, labels[index].offsetHeight]);
    }
    labels.forEach((label, index) => {
      const tag = tags[index];
      const { line, dot } = marks[index];
      if (!tag) return;
      const [point, side] = tag;
      const [x, y] = rotate(point, pose.roll);
      const anchorX = area.centerX + (pose.x + x * pose.zoom) * area.scale;
      const anchorY = area.centerY + (pose.y + y * pose.zoom) * area.scale;
      const [reach, height] = tagSizes[index];
      const left = Math.max(18, Math.min(area.width - reach - 18, anchorX + (side > 0 ? 70 : -reach - 70)));
      const top = Math.max(area.top, Math.min(area.bottom - height, anchorY - 32 - (index % 2) * 14));
      label.style.translate = `${left}px ${top}px`;
      line.setAttribute("x1", anchorX);
      line.setAttribute("y1", anchorY);
      line.setAttribute("x2", side > 0 ? left : left + reach);
      line.setAttribute("y2", top + height - 1);
      dot.setAttribute("cx", anchorX);
      dot.setAttribute("cy", anchorY);
    });
  }

  function measure() {
    const base = stage.getBoundingClientRect();
    const bounds = drawing.getBoundingClientRect();
    area = {
      width: base.width,
      height: base.height,
      scale: bounds.width / 1440,
      centerX: bounds.left - base.left + bounds.width / 2,
      centerY: bounds.top - base.top + bounds.height / 2,
      top: heading.getBoundingClientRect().bottom - base.top + 12,
      bottom: controls.getBoundingClientRect().top - base.top - 12,
    };
    machine.style.setProperty("--safe-top", area.top + "px");
    machine.style.setProperty("--safe-bottom", area.bottom + "px");
    progressDrawn = undefined;
    tagShot = undefined;
    schedule();
  }

  function update() {
    frame = 0;
    const rect = root.getBoundingClientRect();
    if (rect.top > innerHeight * 1.5 || rect.bottom < -innerHeight * .5) return;
    const calm = media.matches;
    const progress = calm ? manualStep.current : Math.min(5.999, clamp(-rect.top / Math.max(1, rect.height - area.height)) * shots.length);
    if (progress === progressDrawn) return;
    progressDrawn = progress;
    const index = Math.floor(progress);
    const local = progress - index;
    if (active !== index) {
      active = index;
      select(index);
    }

    const stops = shotStops[index];
    const shotIndex = stops.filter(stop => local >= stop).length;
    const current = shots[index][shotIndex];
    let pose = wide;
    if (!calm) {
      const target = fit(current, shotRoll[index][shotIndex], area);
      const from = shotIndex ? fit(shots[index][shotIndex - 1], shotRoll[index][shotIndex - 1], area) : wide;
      const start = shotIndex ? stops[shotIndex - 1] : .015;
      pose = blend(from, target, ease((local - start) / (shotIndex ? .12 : .20)));
      if (index < shots.length - 1) pose = blend(pose, wide, ease((local - .69) / .16));
    }
    // The SVG is rasterized at twice the scene size so the compositor has detail to zoom into.
    svg.style.transform = `translate(${(pose.x * area.scale).toFixed(2)}px, ${(pose.y * area.scale).toFixed(2)}px) scale(${(pose.zoom / 2).toFixed(4)}) rotate(${pose.roll.toFixed(3)}deg)`;
    machine.classList.toggle("workflow-closeup", pose.zoom > 1.05);
    const subject = pose.zoom > 1.05 ? current.focus : "wide";
    if (machine.dataset.subject !== subject) machine.dataset.subject = subject;

    const travel = !calm && index < shots.length - 1 ? ease((local - .78) / .22) : 0;
    const station = index + travel;
    const rotation = calm ? "" : `rotate(${(progress * 900).toFixed(2)}deg)`;
    const beam = calm ? "" : (.56 + .4 * Math.cos(progress * 25)).toFixed(2);
    turbines.forEach(({ node, bay }) => {
      if (!bay || Math.abs(Number(bay.slice(3)) - station) < .94) node.style.transform = rotation;
    });
    scans.forEach(({ node, bay }) => {
      if (!bay || Math.abs(Number(bay.slice(3)) - station) < .94) node.style.opacity = beam;
    });
    if (Math.abs(4 - station) < .94) airflow.forEach(node => { node.style.strokeDashoffset = calm ? "" : (-progress * 280).toFixed(2); });
    const spacing = Math.max(950, area.height / area.scale);
    for (let bay = 0; bay < shots.length; bay++) {
      const distance = bay - station;
      const visible = Math.abs(distance) < .94;
      show("bay" + bay, visible);
      if (!visible) continue;
      move("bay" + bay, 0, distance * spacing);
      if (bay < 4) {
        arm(-1, bay, calm ? .4 : progress);
        arm(1, bay, calm ? .4 : progress);
      }
    }
    move("rollers", 0, (station * 552) % 23);
    move("load", 0, calm ? 0 : Math.sin(travel * Math.PI * 2) * 36);
    const seated = ease((local - .03) / .13) * (1 - ease((local - .69) / .15));
    const previousShot = shotIndex ? stops[shotIndex - 1] : 0;
    const nextShot = stops[shotIndex] ?? .74;
    const detail = {
      cockpitInside: index === 0,
      tankInside: index === 1,
      farRibs: index === 2,
      nearRibs: index === 3 && shotIndex === 0,
      noseInside: index === 3 && shotIndex === 1,
      finInside: index === 3 && shotIndex === 2,
      farCore: false,
      nearCore: index === 4,
      cutaway: index === 5,
    };
    for (const [part, visible] of Object.entries(detail)) {
      show(part, visible);
      opacity(part, calm ? Number(visible) : visible ? seated : 0);
    }

    for (const [part, bay, x, y, , distance] of tasks) {
      const pieceShot = part === "nose" ? 1 : part === "fins" ? 2 : 0;
      const toolActive = !calm && bay === index && pieceShot === shotIndex && local < .76;
      const timing = clamp((local - previousShot) / Math.max(.15, nextShot - previousShot));
      const action = bay < index || (bay === index && (calm || pieceShot < shotIndex)) ? 1 : toolActive ? timing : 0;
      const down = .78 * ease((action - .12) / .23) + .16 * ease((action - .35) / .15) + .06 * ease((action - .5) / .08);
      const align = (1 - ease((action - .35) / .15)) * Math.sin(action * 32) * 3 * ease(action / .12);
      const height = -(1 - down) * distance;
      show(part, bay <= index);
      opacity(part, action === 1 ? 1 : ease(action / .12));
      move(part, align, height);
      show("tool" + part, toolActive);
      if (!toolActive) continue;
      const top = -291 + .129 * x;
      const reach = y - top + height - ease((action - .92) / .08) * (y - top - 54);
      const grip = ease(action / .12) - ease((action - .86) / .09);
      opacity("tool" + part, seated);
      move("jaw" + part, align, reach);
      transform("rope" + part, `scale(1,${Math.max(2, reach - 27)})`);
      move(part + "a", -10 * (1 - grip), 0);
      move(part + "b", 10 * (1 - grip), 0);
      const torque = ease((action - .65) / .05) - ease((action - .8) / .05);
      move("driver" + part, 0, 12 * torque);
      transform("socket" + part, `rotate(${ease((action - .66) / .14) * 1080}deg)`);
      opacity("lamp" + part, action > .81 ? 1 : .25);
    }
    show("jetTest", false);
    opacity("flame", 0);
    drawTags(!calm && pose.zoom > 1.08 && local > previousShot + .16 && (local < .77 || index === 5) ? current : null, pose, area);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function onScroll() {
    if (!inView) return;
    if (!media.matches) {
      if (!settleTimer) machine.setAttribute("data-camera-moving", "");
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        settleTimer = 0;
        machine.removeAttribute("data-camera-moving");
      }, 120);
    }
    schedule();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(heading);
  observer.observe(drawing);
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) schedule();
  });
  visibility.observe(stage);
  addEventListener("scroll", onScroll, { passive: true });
  media.addEventListener("change", measure);
  measure();
  return {
    update: schedule,
    dispose() {
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      observer.disconnect();
      visibility.disconnect();
      removeEventListener("scroll", onScroll);
      media.removeEventListener("change", measure);
    },
  };
}
