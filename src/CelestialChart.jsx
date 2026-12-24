const constellations = [
  [[-191,-305],[-151,-332],[-118,-306],[-99,-350]],
  [[132,-317],[169,-325],[163,-293],[219,-310]],
  [[-366,-141],[-335,-161],[-347,-189],[-292,-204]],
  [[353,-145],[327,-191],[364,-216],[344,-248]],
  [[-347,136],[-306,148],[-292,185],[-247,164]],
  [[183,282],[200,244],[234,250],[271,222]],
  [[-143,294],[-126,333],[-86,344],[-49,321]],
  [[325,63],[365,78],[382,45],[400,61]],
]

function polar(radius, angle) {
  return [Math.cos(angle)*radius,Math.sin(angle)*radius]
}

export default function CelestialChart(){
  return <svg viewBox="-500 -500 1000 1000" fill="none" className="du-chart">
    <g stroke="currentColor">
      <circle r="497" strokeWidth="1.4"/>
      {[344,355,366,449,482].map(radius=><circle key={radius} r={radius} opacity=".62" strokeWidth=".7"/>)}
      {[156,219,290,408].map(radius=><circle key={radius} r={radius} opacity=".56" strokeDasharray="2 4"/>)}
      {Array.from({length:360},(_,i)=>{
        const [x1,y1]=polar(i%10===0?474:i%5===0?480:486,i*Math.PI/180)
        const [x2,y2]=polar(497,i*Math.PI/180)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} opacity={i%5===0?.9:.55} strokeWidth={i%10===0?1.2:.65}/>
      })}
      {Array.from({length:12},(_,i)=>{
        const angle=i*Math.PI/6
        const [x1,y1]=polar(155,angle)
        const [x2,y2]=polar(469,angle)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} opacity=".48" strokeDasharray="2 4"/>
      })}
      {constellations.map((points,i)=><g key={i}>
        <polyline points={points.map(point=>point.join(",")).join(" ")} strokeDasharray="2 2" opacity=".75"/>
        {points.map(([x,y],j)=><path key={j} d="M-4 0H4M0-4V4M-2-2l4 4m0-4-4 4" transform={`translate(${x} ${y}) scale(${j===1?1.2:.7})`}/>)}
      </g>)}
      <g transform="translate(0 -428) scale(1.25)">
        <circle r="14"/><circle r="18" opacity=".7"/>
        {Array.from({length:20},(_,i)=><path key={i} d={i%2===0?"M0-19Q-4-26 0-33Q1-25 3-20":"M0-19L0-26"} transform={`rotate(${i*18})`}/>)}
        <path d="M-8 -3q3 -2 6 0m4 0q3-2 6 0M0-2l-2 6h3m-5 3q4 3 8 0" strokeLinecap="round"/>
      </g>
      <g transform="translate(317 -222) rotate(-15)">
        <path d="M-10-23A24 24 0 1 1-10 23A25 25 0 0 0-10-23Z" fill="currentColor" fillOpacity=".16"/>
        <path d="M1-20A22 22 0 0 1 1 20" opacity=".55"/>
      </g>
    </g>
    <g fill="currentColor" opacity=".49">
      {Array.from({length:140},(_,i)=>{
        const [cx,cy]=polar(70+((i*193)%391),i*2.399963)
        return <circle key={i} cx={cx} cy={cy} r={i%9===0?1.5:.75}/>
      })}
    </g>
  </svg>
}
