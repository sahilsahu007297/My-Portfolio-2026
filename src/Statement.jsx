import "./statement.css"

function Burst(){
  return <svg className="statement-burst" viewBox="-50 -50 100 100" aria-hidden="true">
    {Array.from({length:13},(_,i)=><path key={i} d="M0 0V-44" stroke="currentColor" strokeWidth="7" strokeLinecap="round" transform={"rotate("+i*360/13+")"}/>)}
  </svg>
}

function DrawnLine({children}){
  return <span className="statement-line">
    <span className="statement-outline" aria-hidden="true">{children}</span>
    <span className="statement-fill">{children}</span>
  </span>;
}

export default function Statement({sky=false}){
  return <div className={"statement "+(sky?"sky-note":"work-note")}>
    <div>
      <h3>{sky?"A little about me":"How I work"}</h3>
      <p>
        <DrawnLine>{sky&&<i><img alt="" src="/assets/c17-flyover.png"/></i>}{sky?"I look up":"I ask why."}</DrawnLine>{" "}
        <DrawnLine>{sky?"at every":"I test early."}<Burst/></DrawnLine>{" "}
        <DrawnLine>{sky?"single ":"I build "}<strong>{sky?"takeoff.":"with you."}</strong></DrawnLine>
      </p>
      {sky&&<div className="statement-copy">I’m Sahil, a multidisciplinary designer. I love planes and rockets for the same reason I love design. Hundreds of small decisions come together in one effortless moment.</div>}
    </div>
  </div>
}
