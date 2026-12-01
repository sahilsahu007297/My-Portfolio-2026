import "./scene-sky.css";

const flights = [[3,11,16],[9,22,12],[23,3,19],[38,16,15],[45,27,11],[62,6,18],[70,15,14],[83,9,12],
  [14,36,9],[31,19,13],[51,4,11],[59,34,9],[74,29,13],[88,21,10],[94,2,12],[18,8,9],[47,41,10],[65,22,9],[29,58,4],[42,53,5],[54,65,3],[67,49,5],[78,61,4],[35,42,5]];
// Position, apparent depth, and timing of each pass across the sky.
const meteors = [
  {x:90,y:5,depth:1,period:10,delay:-1.4},
  {x:98,y:24,depth:.82,period:11,delay:-1.1},
  {x:105,y:40,depth:.66,period:12,delay:-1.6},
  {x:57,y:12,depth:.45,period:14,delay:-7},
  {x:74,y:49,depth:.32,period:15,delay:-9},
  {x:36,y:19,depth:.50,period:13,delay:-5},
  {x:27,y:7,depth:.36,period:11.5,delay:-9.2},
  {x:65,y:26,depth:.61,period:13.5,delay:-3.8},
  {x:83,y:14,depth:.42,period:12.5,delay:-10.4},
];
export default function SceneSky({birdsOnly = false}){
  return <><div className="scene-sky" aria-hidden="true">{!birdsOnly && Array.from({length:110},(_,i)=><i key={"star-"+i} className="sky-star" style={{left:((i*47.37+i*i*.17)%100)+"%",top:((i*31.71+i*i*.29)%98)+"%",opacity:.22+(i%6)*.10,width:i%7===0?2:1}}/>)}{flights.slice(0,14).map(([x,y,size],i)=>
    <div className={"sky-flight"+(size<6?" sky-distant":"")} key={x} style={{left:x+"%",top:y+"%", "--size":size+"px","--index":i,
      }}>
      <svg className="sky-bird" viewBox="0 0 40 14"><path d="M0 1Q8 2 14 6L19 8 22 7Q30 1 40 0L32 5 25 8 22 10 20 13 18 11 15 10 8 6Z"/></svg>
    </div>)}</div>{!birdsOnly && <div className="meteor-field" aria-hidden="true">{meteors.map(({x,y,depth,period,delay})=><i key={"meteor-"+x} className="sky-streak" style={{left:x+"%",top:y*.41+"%",
      "--trail":(18+depth*17)+"vmax","--distance":(88+depth*16)+"svh","--angle":(145-depth*3)+"deg",
      "--core":(2+depth*3)+"px","--thickness":(1.25+depth*1.5)+"px","--brightness":.73+depth*.27,"--period":period+"s","--delay":delay+"s"}}/>)}</div>}</>;
}
