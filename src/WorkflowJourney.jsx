import { useLayoutEffect, useRef, useState } from 'react';
import { lazy, Suspense } from 'react';
import useSeen from "./useSeen";
const Ocean = lazy(() => import('./Ocean'));

export const journeySteps = [
  { title: 'Understand the business', copy: 'Connect customer needs to the business model, constraints, and opportunity.' },
  { title: 'Choose the right problem', copy: 'Turn research into a product strategy with clear priorities and measures of success.' },
  { title: 'Validate the direction', copy: 'Test assumptions early. Use evidence to commit to a direction.' },
  { title: 'Design with intent', copy: 'Prototype the experience, test usability, and refine the details with the team.' },
  { title: 'Build and launch', copy: 'Work closely with engineering to ship a coherent, useful product.' },
  { title: 'Learn and grow', copy: 'Measure adoption, retention, and business impact. Let the learning shape what comes next.' },
];
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

function DeckMarshaller() {
  return <svg className="deck-marshaller" viewBox="-26 -24 52 48" aria-hidden="true">
    <g fill="#20282d" stroke="#12181b" strokeWidth="1">
      <ellipse cx="-2" cy="5" rx="3" ry="5"/><ellipse cx="3" cy="6" rx="3" ry="4"/>
    </g>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <g className="marshaller-arm">
        <path d="M3 0 Q8 2 10 -3 L13 -9" fill="none" stroke="#e8ac28" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="13" cy="-9" r="2" fill="#343536"/>
        <path d="M13 -10l3 -7" stroke="#ff7a23" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M13 -10l3 -7" stroke="#ffe3a2" strokeWidth=".8"/>
      </g>
    </g>)}
    <ellipse cy="1" rx="6" ry="4.5" fill="#e2a32b"/>
    <path d="M-4 1h8" stroke="#eae5c8" strokeWidth="1.5"/>
    <ellipse cy="-1" rx="3.4" ry="3.8" fill="#f6c23c" stroke="#8e601d" strokeWidth=".7"/>
    <path d="M-3 -1q3 -3 6 0" stroke="#443d31" fill="none"/>
  </svg>;
}

export default function WorkflowJourney({ reduced, paused }) {
  const root = useRef(), camera = useRef(), vessel = useRef(), jet = useRef(), cable = useRef();
  const river = useRef(null);
  const near = useSeen(root, "400px");
  const oceanView = useRef([0, 0, 1]);
  const [active, setActive] = useState(-1);
  useLayoutEffect(() => {
    let frame;
    function update() {
      const bounds = root.current.getBoundingClientRect();
      if (bounds.top > innerHeight || bounds.bottom < 0) return;
      const local = -bounds.top / innerHeight;
      const position = reduced ? 0 : Math.max(0, local / .85);
      const step = Math.max(-1, Math.min(5, Math.floor(position) - 1));
      setActive(step);
      root.current.dataset.step = String(step + 1);
      const jetPositions = [430, 430, 490, 590, 790, 1120, 1570];
      const index = Math.min(6, Math.floor(position));
      const next = Math.min(6, index + 1);
      const t = ease(clamp(position - index));
      const jetX = jetPositions[index] + (jetPositions[next] - jetPositions[index]) * t;
      camera.current.style.setProperty('--crew-x', Math.min(940, 480 + (jetX - 430) * .72) + 'px');
      camera.current.style.setProperty('--crew-signal', (position < 4 ? -12 + 27 * Math.sin(position * Math.PI * 3) : 42) + 'deg');
      const focus = ease(clamp(position));
      const zoom = 1 + focus * (1.05 + Math.min(position, 6) * .055);
      const base = Math.min(innerWidth / 1672, innerHeight / 941) * .93;
      const mobile = innerWidth < 700;
      const overviewScale = mobile ? .62 : .26;
      const scale = base * (overviewScale + (1 - overviewScale) * focus) * zoom * (mobile ? 1 + focus * .85 : 1);
      const focusX = 836 + (Math.max(590, Math.min(jetX, 1180)) - 836) * focus;
      const focusY = 470 + 65 * focus;
      const approach = reduced ? 0 : 1 - ease(clamp((local + 1) / 1.22));
      const x = innerWidth * (.5 - approach * 1.15) - focusX * scale;
      const y = innerHeight * .46 - focusY * scale;
      camera.current.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      // The terrain follows the camera, while the ship enters along the channel independently.
      const terrainScale = Math.max(innerWidth / 1672, innerHeight / 941, scale * 4.5);
      const terrainWidth = terrainScale * 1672;
      const terrainHeight = terrainScale * 941;
      const terrainX = Math.max(innerWidth - terrainWidth, Math.min(0,
        innerWidth * .5 + (836 - focusX) * scale - terrainWidth * .5));
      const terrainY = Math.max(innerHeight - terrainHeight, Math.min(0,
        y + 445 * scale - terrainHeight * .505));
      river.current.style.transform = `translate3d(${terrainX}px,${terrainY}px,0) scale(${terrainScale})`;
      root.current.style.setProperty('--river-top', (terrainY + terrainHeight * .405) + 'px');
      root.current.style.setProperty('--river-bottom', (innerHeight - terrainY - terrainHeight * .60) + 'px');
      camera.current.style.setProperty('--caption-x', `${focusX - (mobile ? 225 : 310)}px`);
      camera.current.dataset.overview = String(step < 0);
      const liftOff = clamp((position - 6.15) / .75);
      const departure = liftOff*liftOff*(innerWidth/scale+400);
      jet.current.style.left = `${jetX+departure}px`;
      jet.current.style.transform = 'translate(-50%,-50%)';
      root.current.dataset.airborne = liftOff===1 ? 'departed' : liftOff>0 ? 'departing' : 'deck';
      jet.current.style.filter = `drop-shadow(${-4-liftOff*18}px ${8+liftOff*30}px ${4+liftOff*10}px #00131c88)`;
      const release = clamp((position - 3) / .35);
      cable.current.setAttribute('d', `M 320 567 Q ${365-release*30} ${540+release*55} ${jetX-53-(jetX-350)*release} ${510+release*68}`);
      cable.current.style.opacity = 1 - release * .8;
      root.current.dataset.cable = position >= 3 ? 'released' : 'attached';
      root.current.style.setProperty('--engine', reduced ? 0 : clamp((position - 4) / .25));
      root.current.dataset.boost = position >= 4 ? 'on' : 'off';
      oceanView.current = [(focusX - 836) * .7, 0, zoom];
    }
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    update();
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); };
  }, [reduced]);

  return <section ref={root} className={`journey ${reduced ? 'journey-reduced' : ''}`} aria-label="About and product design journey">
    <div id="workflow" className="workflow-anchor"/>
    <div className="journey-stage">
      <div className="river-port" ref={river} aria-hidden="true"/>
      {near && <Suspense fallback={null}><Ocean aerial overhead paused={paused || reduced} view={oceanView} vessel={vessel}/></Suspense>}
      <div className="journey-camera" ref={camera}>
        <div className="carrier-motion">
          <img ref={vessel} className="overhead-carrier" loading="lazy" decoding="async" src="/assets/carrier-overhead-4k.webp" width="3840" height="2160" alt="A flat bird’s-eye view of an aircraft carrier’s flight deck"/>
      <div className="journey-caption" aria-live="polite">
        <p className="eyebrow">{active < 0 ? 'From understanding to impact' : 'How I Design'}</p>
        <h2>{active < 0 ? 'How I Design' : journeySteps[active].title}</h2>
        {active >= 0 && <p>{journeySteps[active].copy}</p>}
      </div>
          <DeckMarshaller/>
          <svg className="launch-cable" viewBox="0 0 1672 941" aria-hidden="true"><path ref={cable}/><circle cx="320" cy="567" r="5"/></svg>
          <div className="launch-jet" ref={jet} aria-hidden="true"><div className="engine-pair"><i/><i/></div><img loading="lazy" src="/assets/fighter-overhead.webp" width="1536" height="1024" alt=""/></div>
        </div>
      </div>
      <div className="journey-shade"/>

      <a className="journey-skip" href="#featured">Explore the work ↗</a>
    </div>
    {reduced && <div className="journey-accessible"><h2>How I Design</h2>{journeySteps.map(step=><article key={step.title}><h3>{step.title}</h3><p>{step.copy}</p></article>)}</div>}
  </section>;
}
