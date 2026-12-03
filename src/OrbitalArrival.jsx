import { useEffect, useState } from "react";
import "./orbital-arrival.css";

let arrived = false;

export function ArrivalSeal({reduced}) {
  const [phase, setPhase] = useState(() =>
    reduced || arrived || (location.hash && location.hash !== "#top") || location.search || scrollY > 8 ? "done" : "sealed"
  );

  useEffect(() => {
    arrived = true;
    if (phase === "done") return;
    if (reduced) { setPhase("done"); return; }
    const dismiss = () => setPhase("done");
    window.addEventListener("keydown", dismiss);
    window.addEventListener("wheel", dismiss, {passive:true});
    window.addEventListener("touchmove", dismiss, {passive:true});
    let active = true;
    let timer;
    let hold;
    if (phase === "sealed") {
      const plate = document.querySelector(".orb-hero .orb-scenery");
      const ready = Promise.allSettled([plate?.decode(), document.fonts.load("64px ArrivalScript")]);
      const minimumHold = new Promise(resolve => { hold = setTimeout(resolve, 950); });
      const open = () => { if (active) setPhase("opening"); };
      Promise.all([ready, minimumHold]).then(open);
      timer = setTimeout(open, 2500);
    } else {
      timer = setTimeout(dismiss, 1850);
    }
    return () => {
      active = false;
      clearTimeout(timer);
      clearTimeout(hold);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchmove", dismiss);
    };
  }, [phase, reduced]);

  if (phase === "done" || reduced) return null;
  return <div className="orb-arrival" data-phase={phase} role="status" aria-label="Opening Sahil Sahu’s portfolio">
    <div className="orb-arrival-port" aria-hidden="true" onAnimationEnd={() => setPhase("done")}/>
    <div className="orb-arrival-seal" aria-hidden="true"><span>Sahil Sahu</span></div>
  </div>;
}

export function StationLights() {
  return <svg className="orb-station-lights" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
    <path className="orb-rim-signal" pathLength="100" d="M327 266C367 167 529 71 732 57S1057 82 1133 152"/>
    <g transform="translate(892 764)"><g className="orb-ground-crew">
      <path fill="#30241e" stroke="#9b7150" strokeWidth=".6" d="M0 1h16l2 3v2H-1V3zm4 0 1-3h5l2 3z"/>
      <path fill="#ffe1a1" d="M0 3h2v1H0zm1 1-14 2h13z"/>
      <path fill="#130e0c" d="M1 6h4v2H1zm10 0h4v2h-4z"/>
      <circle className="orb-crew-lamp" cx="8" cy="-2.8" r=".9" fill="#ffb565"/>
    </g></g>
    <g className="orb-runway-lights">
      {[[649,777,783],[608,826,800],[546,893,826],[457,993,860],[337,1125,899]].map(([left,right,y],i) =>
        <g key={y} style={{animationDelay:(i*.31-1.4)+"s"}}>
          <ellipse cx={left} cy={y} rx={1.4+i*.43} ry={.65+i*.15}/>
          <ellipse cx={right} cy={y} rx={1.4+i*.43} ry={.65+i*.15}/>
        </g>
      )}
    </g>
  </svg>;
}
