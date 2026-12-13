import { useEffect, useRef } from "react";

const words = ["Product design", "Graphic design", "Motion studies"];
export default function FooterStream() {
  const track = useRef(null);
  useEffect(() => {
    const node = track.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = scrollY, speed = 1, direction = 1, visible = false;
    const reel = node.animate([{transform:"translateY(0)"},{transform:"translateY(-50%)"}],{duration:6800,iterations:Infinity});
    function sync() {
      if (visible && !motion.matches) reel.play();
      else reel.pause();
    }
    const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; sync(); });
    observer.observe(node.parentElement);
    let timer;
    function scroll() {
      const delta=scrollY-previous;
      previous=scrollY;
      if (!delta || !visible || motion.matches) return;
      direction=Math.sign(delta);
      speed=direction*(1+Math.min(3,Math.abs(delta)/20));
      if (direction<0 && reel.currentTime<6800) reel.currentTime+=6800*1000;
      reel.updatePlaybackRate(speed);
      clearTimeout(timer);
      timer=setTimeout(()=>reel.updatePlaybackRate(direction),160);
    }
    sync();
    motion.addEventListener("change",sync);
    window.addEventListener("scroll",scroll,{passive:true});
    return ()=>{ clearTimeout(timer); observer.disconnect(); reel.cancel(); motion.removeEventListener("change",sync); window.removeEventListener("scroll",scroll); };
  },[]);
  return <div className="orb-reel" aria-hidden="true"><div ref={track}>{[...words,...words].map((word,i)=><div key={i}>{word}</div>)}</div></div>;
}
