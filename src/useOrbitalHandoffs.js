import { useLayoutEffect } from "react";
import { notes, stops } from "./flightNotes";
import { pacePortfolioScroll } from "./portfolioScroll";

const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { const t=clamp(n); return t*t*(3-2*t); };
const mix = (a,b,t) => a+(b-a)*t;
const flightHandoffs=new Set(["light","capture","launch"]);
function box(node) {
  const r=node.getBoundingClientRect();
  return {x:r.x,y:r.y,w:r.width,h:r.height};
}
function pose(element,x,y,w,h,angle=0) {
  Object.assign(element.style,{width:w+"px",height:h+"px",transform:"translate3d("+x+"px,"+y+"px,0) rotate("+angle+"deg)"});
}
function coverEllipse(x,y,w,h,progress) {
  const radius=Math.hypot(innerWidth,innerHeight);
  return "ellipse("+mix(w/2,radius,progress)+"px "+mix(h/2,radius,progress)+"px at "+x+"px "+y+"px)";
}

function prepareHero(outgoing,incoming,source) {
  const anchor=source.parentElement;
  const origin=box(anchor);
  const center={x:origin.x+origin.w/2,y:origin.y+origin.h/2};
  const copy=Array.from(outgoing.slide.querySelectorAll(".orb-header a,.orb-kicker,.orb-hero-line,h1>span,.orb-letter,.orb-hero-type .orb-action"),node=>{
    const r=box(node);
    const dx=center.x-r.x-r.w/2, dy=center.y-r.y-r.h/2;
    return {node,dx,dy,width:r.w,height:r.h,word:node.classList.contains("orb-letter"),header:!!node.closest("header")};
  });
  return {anchor,copy,opening:incoming.slide.querySelector("#orb-o-opening path"),
    ship:outgoing.slide.querySelector(".orb-hero-ship")};
}

function drawHero({source,incoming,hero},flyby,p) {
  const a=box(hero.anchor);
  const startX=a.x+a.w/2, startY=a.y+a.h/2;
  const slide=incoming.slide.getBoundingClientRect();
  const center=ease((p-.25)/.50);
  const cx=mix(startX,slide.left+slide.width/2,center);
  const cy=startY;
  const centeredScale=Math.max(1,Math.min(slide.width*.44/a.w,innerHeight*.34/a.h));
  // This central rectangle fits inside the counter, including its curved corners.
  const coverScale=Math.max(centeredScale,slide.width/(a.w*.38),innerHeight/(a.h*.54));
  const scale=mix(1,centeredScale,ease(p/.46))*Math.pow(coverScale/centeredScale,ease((p-.74)/.26));
  // Feed the lettering behind the ink at its original size. The local clip
  // follows the near stroke, so the opening stays clear as the rows arrive.
  for(const {node,dx,dy,width,height,word,header} of hero.copy){
    const gather=word ? ease((p-.16)/.46) : header ? ease(p/.32) : ease((p-.035)/.37);
    const tx=word ? (dx-width/2)*gather : (dx+cx-startX)*Math.sin(gather*Math.PI/2);
    const ty=word ? 0 : (dy+Math.sign(dy)*height/2)*gather;
    node.style.transform=`translate(${tx}px,${ty}px)`;
    if(word){
      const inset=clamp((cx-startX+dx-tx+a.w*scale*.33)/width+.5)*100;
      node.style.clipPath=`inset(0 0 0 ${inset}%)`;
    }else{
      const inset=clamp(.5+(a.h*scale*.46-Math.sign(dy)*(dy-ty))/height)*100;
      node.style.clipPath=dy>0 ? `inset(0 0 ${inset}% 0)` : `inset(${inset}% 0 0)`;
    }
  }

  const launch=box(hero.ship),flight=ease(p/.64);
  hero.ship.style.opacity="0";
  pose(flyby,mix(launch.x,a.x+a.w*1.35,flight),mix(launch.y,a.y+a.h*.36,flight)-Math.sin(flight*Math.PI)*a.h*.45,
    mix(launch.w,a.w*.55,flight),mix(launch.h,a.h*.24,flight));
  flyby.style.opacity=String(1-ease((p-.35)/.25));

  source.style.transform=`translateX(${cx-startX}px) scale(${scale})`;
  // Map the glyph's viewBox into the incoming slide so its opening tracks the ink exactly.
  const unit=a.w/source.viewBox.baseVal.width*scale;
  hero.opening.setAttribute("transform",`translate(${cx-slide.left} ${cy-slide.top}) scale(${unit}) translate(-35.4 33)`);
  incoming.slide.style.clipPath="url(#orb-o-opening)";
  incoming.slide.style.opacity=String(ease((p-.54)/.2));
}

export function useHandoffs(rootRef,overlayRef,reduced) {
  useLayoutEffect(()=>pacePortfolioScroll(rootRef.current,reduced),[rootRef,reduced]);
  useLayoutEffect(()=>{
    if(reduced) return;
    const root=rootRef.current, overlay=overlayRef.current;
    const chapters=Array.from(root.children,slot=>({
      slot,pin:slot.querySelector(".orb-pin"),slide:slot.querySelector(".orb-slide")
    }));
    const prop=overlay.querySelector(".orb-prop"),face=overlay.querySelector(".orb-prop-face");
    const ship=overlay.querySelector(".orb-flyby");
    const lightPath=overlay.querySelector("path");
    let motion=false, frame=0, disposed=false, stage=-1, current=null;
    const workflow=chapters.find(ch=>ch.slot.id==="workflow");
    const route=workflow.slot.querySelector(".orb-route-active");
    const guide=workflow.slot.querySelector(".orb-chart-guide");
    const routeLength=route.getTotalLength();
    const media=matchMedia("(min-width:701px) and (min-height:480px) and (min-aspect-ratio: 6/5)");
    function reset() {
      if(!current) return;
      const {source,destination,outgoing,incoming,details}=current;
      if(current.hero){
        source.style.removeProperty("transform");
        current.hero.opening.removeAttribute("transform");
        current.hero.ship.style.removeProperty("opacity");
        for(const {node} of current.hero.copy){
          node.style.removeProperty("transform");node.style.removeProperty("clip-path");
        }
      }
      if(current.berths) current.berths.forEach(row=>row.style.removeProperty("--berth-ink"));
      source.style.removeProperty("animation-play-state");
      source.style.removeProperty("opacity"); destination.style.removeProperty("opacity");
      details.forEach(n=>n.style.removeProperty("opacity"));
      incoming.slide.style.removeProperty("clip-path");
      overlay.removeAttribute("data-kind");prop.removeAttribute("style");
      face.replaceChildren();face.removeAttribute("style");
      current=null;
    }
    function begin(kind,outgoing,incoming,source,destination){
      reset();
      const inkSelector="header,.orb-intro-copy,.orb-map,.orb-graphics-copy,.orb-case-copy,.orb-planes h2,.orb-footer-grid,.orb-colophon,#featured-title,.orbit-caption,.orbit-paging,.orb-more-prints";
      const oldInk=[...outgoing.slide.querySelectorAll(inkSelector)];
      const newInk=[...incoming.slide.querySelectorAll(inkSelector)];
      if(kind==="capture") oldInk.push(outgoing.slide.querySelector(".orb-note"));
      if(kind==="light") newInk.push(incoming.slide.querySelector(".orb-note"));

      current={kind,outgoing,incoming,source,destination,oldInk,newInk,details:[...oldInk,...newInk]};
      overlay.dataset.kind=kind;
      if(kind==="capture" || kind==="launch"){
        const dock=kind==="capture" ? incoming : outgoing;
        current.berths=[...dock.slide.querySelectorAll(".orb-industries li")];
      }
      if(kind==="light") source.style.animationPlayState="paused";
      if(kind==="model") face.style.backgroundImage="url("+source.currentSrc+")";
      if(kind==="window") current.hero=prepareHero(outgoing,incoming,source);
    }
    function handoff(outgoing,incoming,p){
      const kind=outgoing.slot.dataset.handoff;
      const source=kind && outgoing.slot.querySelector('[data-from="'+kind+'"]');
      const destination=kind==="window" ? incoming.slide.firstElementChild : kind && incoming.slot.querySelector('[data-to="'+kind+'"]');
      if(!source || !destination){reset();return;}
      if(!current || current.source!==source || current.destination!==destination) begin(kind,outgoing,incoming,source,destination);
      if(kind==="window"){
        overlay.style.opacity="1";
        current.newInk.forEach(el=>el.style.opacity=String(ease((p-.7)/.3)));
        drawHero(current,ship,p);
        return;
      }
      const a=box(source), b=box(destination), t=ease(p);
      let x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),w=mix(a.w,b.w,t),h=mix(a.h,b.h,t),angle=0;
      const slideBounds=incoming.slide.getBoundingClientRect();
      const cx=x+w/2-slideBounds.left,cy=y+h/2-slideBounds.top;
      const layered=motion || flightHandoffs.has(kind);
      if(layered){
        current.oldInk.forEach(el=>el.style.opacity=String(1-ease(p/.38)));
        current.newInk.forEach(el=>el.style.opacity=String(ease((p-.56)/.44)));
      }
      source.style.opacity=layered ? "0" : String(1-ease(p/.12));
      if(kind!=="launch") destination.style.opacity=layered ? "0" : String(ease((p-.88)/.12));
      overlay.style.opacity=String(layered ? 1 : Math.min(ease(p/.12),ease((1-p)/.12)));
      if(kind==="light"){
        w=source.offsetWidth;h=source.offsetHeight;
        const start={x:a.x+a.w/2,y:a.y+a.h/2},end={x:b.x+b.w/2,y:b.y+b.h/2};
        const c1={x:start.x-(start.x-end.x)*.18,y:start.y-innerHeight*.24};
        const c2={x:end.x+(start.x-end.x)*.36,y:end.y+innerHeight*.06};
        const k=1-t;
        x=k*k*k*start.x+3*k*k*t*c1.x+3*k*t*t*c2.x+t*t*t*end.x-w/2;
        y=k*k*k*start.y+3*k*k*t*c1.y+3*k*t*t*c2.y+t*t*t*end.y-h/2;
        lightPath.setAttribute("d",`M${start.x} ${start.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`);
        lightPath.style.strokeDasharray="1";lightPath.style.strokeDashoffset=String(1-t);
        lightPath.style.opacity=String(Math.sin(Math.PI*p)*.72);
        incoming.slide.style.opacity="1";
        const radius=mix(2,Math.hypot(slideBounds.width,slideBounds.height),ease((p-.13)/.87));
        incoming.slide.style.clipPath=`circle(${radius}px at ${x+w/2-slideBounds.left}px ${y+h/2-slideBounds.top}px)`;
      }else if(kind==="capture"){
        // The guide leaves the last route marker as three hangar levels open in sequence.
        w=source.offsetWidth;h=source.offsetHeight;
        x=mix(a.x+a.w/2,b.x+b.w/2,t)-w/2;
        y=mix(a.y+a.h/2,b.y+b.h/2,t)-h/2-Math.sin(t*Math.PI)*innerHeight*.075;
        prop.style.opacity=String(1-ease((p-.79)/.21));
        const edges=current.berths.map((row,i)=>{
          const reach=ease((p-i*.11)/.78);
          row.style.setProperty("--berth-ink",String(ease((p-.26-i*.12)/.46)));
          return (1-reach)*100+"%";
        });
        incoming.slide.style.opacity="1";
        incoming.slide.style.clipPath=`polygon(${edges[0]} 0,100% 0,100% 100%,${edges[2]} 100%,${edges[2]} 68%,${edges[1]} 68%,${edges[1]} 51%,${edges[0]} 51%)`;
      }else if(kind==="launch"){
        // Catcher lights release in reverse order. The final light opens the projection bay.
        current.berths.forEach((row,i)=>row.style.setProperty("--berth-ink",String(1-ease((p-(2-i)*.09)/.47))));
        const move=ease(p/.65),open=ease((p-.22)/.78);
        const centerX=mix(a.x+a.w/2,b.x+b.w/2,move),centerY=mix(a.y+a.h/2,b.y+b.h/2,move);
        w=mix(6,slideBounds.width*2,open);
        h=mix(3,slideBounds.height*2,ease((p-.42)/.58));
        x=centerX-w/2;y=centerY-h/2;
        prop.style.opacity=String(Math.sin(Math.PI*p));
        incoming.slide.style.opacity="1";
        incoming.slide.style.clipPath=`inset(${Math.max(0,y-slideBounds.top)}px ${Math.max(0,slideBounds.right-x-w)}px ${Math.max(0,slideBounds.bottom-y-h)}px ${Math.max(0,x-slideBounds.left)}px)`;
      }else if(kind==="model"){
        y-=Math.sin(Math.PI*p)*innerHeight*.035;
        if(motion){
          incoming.slide.style.clipPath=coverEllipse(cx,cy,w,h,ease(p));
          incoming.slide.style.opacity=String(ease(p/.4));
        }
      }else if(kind==="baseline" && motion){
        const band=ease(p)*slideBounds.height;
        incoming.slide.style.opacity="1";
        incoming.slide.style.clipPath=`inset(${Math.max(0,cy-band)}px 0 ${Math.max(0,slideBounds.height-cy-band)}px 0)`;
      }else if(kind==="edge" && motion){
        incoming.slide.style.opacity="1";
        const reveal=mix(slideBounds.height,Math.max(0,cy),ease(p/.45))*(1-ease((p-.42)/.58));
        incoming.slide.style.clipPath="inset("+reveal+"px 0 0)";
      }else if(kind==="trail"){
        angle=mix(-73,-9,t);prop.style.transformOrigin="center";
        prop.style.background="linear-gradient(90deg,transparent,#ffead1)";
        if(motion){
          incoming.slide.style.opacity="1";
          const band=t*1.48*slideBounds.height;
          incoming.slide.style.clipPath=`polygon(0 ${cy+.13*slideBounds.width-band}px,100% ${cy-.09*slideBounds.width-band}px,100% ${cy-.09*slideBounds.width+band}px,0 ${cy+.13*slideBounds.width+band}px)`;
        }
        w=mix(source.offsetWidth,destination.offsetWidth,t);h=mix(source.offsetHeight,destination.offsetHeight,t);
        x=mix(a.x+a.w/2,b.x+b.w/2,t)-w/2;y=mix(a.y+a.h/2,b.y+b.h/2,t)-h/2;
      }
      pose(prop,x,y,w,h,angle);
    }
    function draw(){
      const y=window.scrollY,H=innerHeight;
      let crossing=null;
      for(let i=0;i<chapters.length;i++){
        const ch=chapters[i],top=ch.start-y;
        if(i===0) continue;
        const exit=chapters[i-1].slot.dataset.handoff;
        const pinned=motion || exit==="window" || flightHandoffs.has(exit);
        const p=pinned ? 1-top/ch.duration : (y-ch.nativeStart)/(H*.56);
        if(pinned){
          ch.slide.style.setProperty("--arrival-y",top>0 && top<=ch.duration ? -top+"px":"0px");
          ch.slide.style.opacity=top>0 ? String(ease(p)) : "";
          ch.pin.style.pointerEvents=top>0 && p<.76 ? "none" : "auto";
        }else{
          ch.pin.style.removeProperty("pointer-events");
          ch.slide.style.removeProperty("--arrival-y");
          ch.slide.style.removeProperty("opacity");
        }
        // Browser scroll positions round to pixels while chapter boundaries can be fractional.
        if(p>0 && p<1 && !(pinned && top<.5)) crossing={out:chapters[i-1],next:ch,p};
      }
      const distance=Number(workflow.slot.dataset.journeyLength);
      if(distance){
        const progress=clamp((y-workflow.start)/distance)*(notes.length-1);
        const next=Math.round(progress);
        const start=Math.floor(progress);
        const fraction=mix(stops[start],stops[Math.min(start+1,stops.length-1)],progress-start);
        route.style.strokeDashoffset=String(1-fraction);
        const point=route.getPointAtLength(fraction*routeLength);
        guide.style.left=point.x+"%";guide.style.top=point.y+"%";
        if(stage!==next){stage=next;workflow.slot.dispatchEvent(new CustomEvent("orbital-stage",{detail:next}));}
      }
      if(crossing) handoff(crossing.out,crossing.next,crossing.p);
      else reset();
    }
    function queueMeasure(){
      if(!disposed && !frame) frame=requestAnimationFrame(()=>{frame=0;measure();});
    }
    function measure(){
      if(disposed) return;
      reset();
      motion=media.matches;
      if(!motion) route.style.removeProperty("stroke-dashoffset");
      const H=innerHeight;
      root.toggleAttribute("data-motion",motion);
      root.setAttribute("data-hero-motion","");
      root.style.setProperty("--view",H+"px");
      // Set the resting title on the horizontal travel axis before measuring the animation.
      const hero=chapters[0].slide;
      hero.style.removeProperty("--title-align");
      const restingO=box(hero.querySelector(".orb-o-anchor"));
      const restingMid=restingO.y+restingO.h/2-box(hero).y;
      hero.style.setProperty("--title-align",(hero.offsetHeight-H/2-restingMid)+"px");
      for(const ch of chapters){
        const h=ch.slide.offsetHeight;
        const journey=ch===workflow ? Math.max(H*1.85,980) : 0;
        ch.slot.dataset.journeyLength=String(journey);
        const dwell=journey || H*(ch.slot.id==="top" ? .08 : .63);
        const d=H*(ch.slot.id==="top" ? 1.72 : flightHandoffs.has(ch.slot.dataset.handoff) ? .94 : ch.slot.dataset.handoff ? .70:.52);
        ch.slot.style.setProperty("--pin-top",Math.min(0,H-h)+"px");
        ch.slot.style.setProperty("--slot-height",h+dwell+d+"px");
        ch.exitDuration=d;
      }
      chapters.forEach((ch,i)=>{
        ch.start=ch.slot.getBoundingClientRect().top+scrollY;
        ch.duration=chapters[i-1]?.exitDuration || 1;
        if(i>0) ch.nativeStart=Math.max(ch.start-H*.67,chapters[i-1].start+Math.min(chapters[i-1].slide.offsetHeight,H)*.22);
      });
      draw();
    }
    const resize=new ResizeObserver(queueMeasure);
    chapters.forEach(ch=>resize.observe(ch.slide));
    // Restore focus to an actual reading area when tabbing ahead across overlapping scenes.
    let tabbing=false;
    const rememberKey=e=>{tabbing=e.key==="Tab";};
    const rememberPointer=()=>{tabbing=false;};
    function focus(e){
      if(!tabbing) return;
      const slot=e.target.closest(".orb-slot");
      const ch=chapters.find(s=>s.slot===slot);
      if(motion && ch && (scrollY<ch.start-3 || scrollY>ch.start+ch.slot.offsetHeight-H+2)){
        scrollTo({top:ch.start,behavior:"instant"});draw();
      }
    }
    root.addEventListener("focusin",focus);
    document.addEventListener("keydown",rememberKey,true);
    document.addEventListener("pointerdown",rememberPointer,true);
    root.addEventListener("load",queueMeasure,true);
    addEventListener("scroll",draw,{passive:true});addEventListener("resize",queueMeasure);
    addEventListener("pageshow",measure);document.fonts.ready.then(measure);
    measure();
    return ()=>{
      disposed=true;reset();resize.disconnect();cancelAnimationFrame(frame);
      root.removeEventListener("load",queueMeasure,true);root.removeEventListener("focusin",focus);
      workflow.slot.querySelector(".orb-route-active").style.removeProperty("stroke-dashoffset");
      document.removeEventListener("keydown",rememberKey,true);document.removeEventListener("pointerdown",rememberPointer,true);
      removeEventListener("scroll",draw);removeEventListener("resize",queueMeasure);removeEventListener("pageshow",measure);
      root.removeAttribute("data-motion");
      root.removeAttribute("data-hero-motion");
      chapters[0].slide.style.removeProperty("--title-align");
      chapters.forEach(ch=>{ch.slide.style.removeProperty("opacity");ch.slide.style.removeProperty("--arrival-y");ch.pin.style.removeProperty("pointer-events");delete ch.slot.dataset.journeyLength;});
    };
  },[rootRef,overlayRef,reduced]);
}

