const scenes = {
  intro: { flight:[931,567,71,-14], crew:[986,728], lamps:[[343,746],[612,729],[785,711],[954,328]] },
  workflow: { flight:[523,361,47,-27], lamps:[[475,418],[549,239],[981,291],[945,648]] },
  industries: { flight:[410,254,70,-12], lamps:[[613,364],[613,530],[613,691]], lift:[1107,303] },
  featured: { crew:[1054,695], lamps:[[284,210],[721,215],[1139,211]] },
  independent: { crew:[1082,700], lamps:[[281,211],[724,211],[1135,209]] },
  cases: { flight:[1322,422,27,-10], lamps:[[1085,282],[1194,233]] },
  graphics: { lift:[1176,84], lamps:[[1190,138],[1263,142]] },
  planes: { flight:[991,430,74,-24], crew:[761,570], lamps:[[1048,503],[1102,484]] },
  footer: { flight:[1068,441,36,-11] }
};

// Locations in the portrait art, measured in a 900 by 1708 frame.
const portraitScenes = {
  intro:{flight:[555,1220,58,-8],crew:[398,1460],lamps:[[285,903],[450,881],[710,854],[105,1484]]},
  industries:{height:1672,width:941,flight:[538,299,49,-12],lamps:[[454,764],[446,997],[449,1264]],lift:[850,794]},
  featured:{crew:[651,1445],lamps:[[185,422],[452,423],[713,423]]},
  independent:{crew:[677,1440],lamps:[[217,577],[455,576],[685,577]]},
  cases:{flight:[703,1362,39,-13],lamps:[[356,1192],[467,1164],[678,1118]]},
  graphics:{lift:[690,327],lamps:[[626,87],[546,129],[680,428]]},
  planes:{flight:[546,960,54,-24],lamps:[[368,1080],[642,1046],[65,988]]},
  footer:{flight:[680,1080,51,-12],lamps:[[464,1446],[512,1443]]}
};

function Hauler({ flight:[x,y,width,angle] }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}><g className="traffic-hauler">
    <path d={`M3 -1 l-${width*.6} 3  ${width*.6} -1`} fill="#e7aa70" opacity=".68"/>
    <image href="/orbital-art/ship.webp" x="0" y={-width*.19} width={width} height={width*.38}/>
  </g></g>;
}
function Worker({ position:[x,y] }) {
  return <g transform={`translate(${x} ${y})`}><g className="traffic-worker">
    <circle cy="-9" r="1.8" fill="#c29874"/><path d="M0 -7v4l3 1" fill="none" stroke="#976749" strokeWidth="2.6"/>
    <path className="traffic-boots" d="M0 -3l-1.8 4m2-4 1.7 4" stroke="#453326" strokeWidth="1.5"/>
    <circle cx="3" cy="-3" r=".8" fill="#ffda99"/>
  </g></g>;
}
function TrafficLayer({data,portrait,hasPortrait}) {
  return <svg className={"scene-traffic "+(portrait?"traffic-portrait":hasPortrait?"traffic-wide":"")} viewBox={portrait ? `0 0 ${data.width||900} ${data.height||1708}` : "0 0 1672 941"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g transform={portrait ? undefined : "scale(1.16111 1.04556)"}>
    {data.flight && <Hauler flight={data.flight}/>}
    {data.crew && <Worker position={data.crew}/>}
    {data.lamps?.map(([x,y],i)=><g key={x} transform={`translate(${x} ${y})`}>
      <g className="traffic-lamp" style={{animationDelay:(-i*1.43)+"s"}}><ellipse rx="7" ry="2.6" fill="#ffbc73" opacity=".18"/><rect x="-3" y="-1" width="6" height="2" rx="1" fill="#ffdaa4"/></g>
    </g>)}
    {data.dish && <g transform={`translate(${data.dish.join(" ")})`}><path d="M-6 3h13L1 -12Z" fill="#39271d" stroke="#986848"/>
      <g className="traffic-dish"><path d="M-19 -19Q-1 3 18 -19Q0 -10 -19 -19Z" fill="#a77a56" stroke="#e1b081"/><path d="M-11 -15l12 -14 9 15" fill="none" stroke="#caa17a" strokeWidth="1.4"/></g></g>}
    {data.lift && <g transform={`translate(${data.lift.join(" ")})`}><path d="M0 0v116m10 -116v116" stroke="#6f5140" fill="none"/>
      <g className="traffic-lift"><rect x="-4" width="18" height="12" fill="#443024" stroke="#a8734c"/><path d="M-1 3h12" stroke="#f5c58e"/></g></g>}
  </g></svg>;
}


export default function SceneTraffic({scene}) {
  if(!scenes[scene]) return null;
  const portrait=portraitScenes[scene];
  return <><TrafficLayer data={scenes[scene]} hasPortrait={!!portrait}/>
    {portrait && <TrafficLayer data={portrait} portrait/>}</>;
}
