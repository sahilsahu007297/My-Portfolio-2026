import RevealWords from "./RevealWords";
import SceneSky from "./SceneSky";
import { useLayoutEffect, useRef, useState } from "react";
import ValleyCamera from "./ValleyCamera";
import resume from "./Sahil-Sahu-Resume-2026.pdf";
import "./valley-flight.css";

const clamp = x => Math.max(0, Math.min(1, x));

function useStageProgress(root, update, reduced) {
  useLayoutEffect(() => {
    const stage = root.current;
    let frame = 0;
    function draw() {
      frame = 0;
      const bounds = stage.getBoundingClientRect();
      const travel = bounds.height - stage.firstElementChild.offsetHeight;
      update(clamp(-bounds.top / Math.max(1, travel)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [reduced]);
}

export function ValleyHero({ reduced }) {
  const root = useRef(null);
  const cameraProgress = useRef(0);
  const [phase, setPhase] = useState(0);
  const [ready,setReady] = useState(() => !document.getElementById("arrival"));
  useLayoutEffect(() => {
    const reveal = () => setReady(true);
    addEventListener("portfolio-ready",reveal);
    dispatchEvent(new Event("hero-mounted"));
    return () => removeEventListener("portfolio-ready",reveal);
  }, []);
  useStageProgress(root, p => {
    root.current.style.setProperty("--words",reduced?1:clamp((p-.35)/.14));
    const slide = clamp(p / .36);
    const dock = reduced ? Number(slide === 1) : slide*slide*(3-2*slide);
    root.current.style.setProperty("--dock", dock);
    root.current.style.setProperty("--chrome", 1-clamp(p/.2));
    setPhase(p < .36 ? 0 : p < .83 ? 1 : 2);
    const zoom = reduced ? 0 : clamp((p - .81) / .19);
    root.current.style.setProperty("--zoom", zoom);
    cameraProgress.current = zoom;
    root.current.querySelector("canvas")?.dispatchEvent(new Event("camera-update"));
  }, reduced);
  return <section className="valley-scroll" id="top" ref={root} data-phase={phase} data-ready={ready}>
    <div className="valley-still">
      <div className="valley-image" />{!reduced && <ValleyCamera progress={cameraProgress} />}
      <div className="valley-exposure" aria-hidden="true"/><div className="valley-night-air" aria-hidden="true"/><SceneSky/><div className="valley-cover" inert={phase !== 0}>
        <div className="valley-nav"><a href="#top">Sahil Sahu</a><a className="valley-pill" href={resume} download>Resume</a></div>
        <span className="valley-role valley-pill"><i />Product designer</span>
        
        <footer><div><a className="valley-pill" href="#featured">Explore work ↗</a><small>Based in India</small></div><a href="#about" aria-label="Scroll to introduction">↓</a></footer>
      </div>
      <div className="title-dock"><h1><small>Out of the</small>Ordinary</h1></div>
      <div className="valley-intro" inert={phase !== 1}>
        <div><h2><RevealWords text="Between the tap and the doubt."/></h2>
        <p><span>I’m Sahil, a product designer. I notice the second tap, the step someone retraces,</span> <span>the pause after pressing Save. I design the small responses that let people carry on with confidence.</span></p></div>
      </div>
    </div><span id="about" tabIndex={-1} />
  </section>;
}

const notes = [
  ["Listen", "The workaround", "I ask people to walk me through the last time they did the job. The spreadsheet they open halfway through often tells me more than the feature they ask for.", "Observed behaviour", "Underlying need"],
  ["Trace", "Follow the cost", "I trace that workaround through support, operations and the business model. Who pays for the friction, how often, and what changes if we remove it?", "Customer effort", "Business cost"],
  ["Frame", "Choose the bet", "With the team, I narrow the opportunity to one audience and one behaviour we want to change. We name a success measure and the trade-off we can live with.", "Opportunity", "Decision"],
  ["Explore", "Draw the alternatives", "I sketch competing ways to deliver the outcome, including a change to the service itself. Engineering and operations help expose the hidden cost of each.", "Possible paths", "Constraints"],
  ["Test", "Find the weak link", "I prototype the assumption most likely to undo the idea. Watching someone attempt a real task tells us where to revise, proceed or stop.", "Assumption", "Evidence"],
  ["Resolve", "Design the recovery", "I work through permissions, interruptions and failed payments alongside the happy path. The language and system behaviour should agree on what happens next.", "Interruption", "Recovery"],
  ["Release", "Ship a small promise", "Engineering and I choose a release small enough to observe. We agree on quality checks, instrument the critical moments and give support a way to flag surprises.", "Release slice", "Signals"],
  ["Learn", "Read what changed", "I compare the outcome with our baseline and speak with people who dropped out. That evidence shapes the next decision, whether we expand, adjust or retire the idea.", "Baseline", "Next decision"]
];
const routeY = x => 48 + 5 * Math.sin(x / 106);
const stopX = i => 140 + i * 143;
const route = Array.from({length:241}, (_,i) => (i ? "L" : "M") + i*5 + " " + routeY(i*5)).join(" ");

function Paper({ note, index }) {
  return <article className="flight-paper"><small>FIELD NOTES　/　{String(index + 1).padStart(2,"0")}</small>
    <h3><RevealWords text={note[1]}/></h3><p>{note[2]}</p>
    <div className="paper-sketch"><span>{note[3]}</span><b aria-hidden="true">⤵</b><span>{note[4]}</span></div>
  </article>;
}

export function FlightJournal({ reduced }) {
  const root = useRef(null);
  const plane = useRef(null);
  const [index, setIndex] = useState(-1);
  useStageProgress(root, p => {
    if (reduced) return;
    root.current.style.setProperty("--words",clamp(.17+p/.052));
    const position = clamp((p - .08) / .87) * 7;
    const noteIndex=Math.round(position);
    root.current.style.setProperty("--note-words",clamp(.24+(position-noteIndex+.5)*3));
    const x = p < .08 ? 54 + 86 * p / .08 : stopX(position);
    const stage = root.current.firstElementChild;
    const world = plane.current.parentElement;
    const approach = clamp(p/.12);
    world.style.width = stage.clientWidth*(1+.8*approach)+"px";
    root.current.style.setProperty("--approach",approach);
    root.current.dataset.paper = x < 600 ? "right" : "left";
    const offset = stage.clientWidth*.5 - world.clientWidth*x/1200;
    world.style.transform = "translateX("+Math.min(0,Math.max(stage.clientWidth-world.clientWidth,offset))+"px)";
    plane.current.style.left = x / 12 + "%";
    plane.current.style.top = routeY(x) + "%";
    plane.current.style.rotate = (Math.cos(x/106) * 9) + "deg";
    setIndex(p < .075 ? -1 : Math.round(position));
  }, reduced);
  return <section className={'flight-journal' + (reduced ? ' flight-static' : '')} ref={root} id="workflow" aria-label="How I design">
    <div className="flight-stage"><div className="flight-world"><SceneSky birdsOnly/>
      <svg className="flight-route" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path d={route} /></svg>
      {notes.map(([label],i)=><div key={label} className="flight-marker" data-current={index===i} style={{left:stopX(i)/12+"%",top:routeY(stopX(i))+"%"}}><i/>{label}</div>)}
      <img className="flight-plane" ref={plane} src="/assets/journal-biplane.webp" alt="" />
    </div>
    <div className="flight-mast"><small>Out of the<br/><strong>Ordinary</strong></small><a href="#featured">Explore the work ↗</a></div>
    {(index<0 || reduced) && <div className="flight-heading"><h2><RevealWords text="How ideas take flight"/></h2>{!reduced && <p>Scroll to follow the flight ↓</p>}</div>}
    {!reduced && index>=0 && <div className={'flight-note '+(index%2?'right':'')} key={index}><Paper note={notes[index]} index={index}/></div>}
    </div>
    {reduced && <div className="journey-accessible flight-notes">{notes.map((note,i)=><Paper key={note[0]} note={note} index={i}/>)}</div>}
  </section>;
}
