// Keep the incoming story pinned to the viewport while the pressure front
// follows scroll with a critically damped spring.
export function bindShockwave(root){
  const intro=root.querySelector("#about");
  const panel=intro.firstElementChild;
  const story=root.querySelector("#work-statement");
  const ring=root.querySelector(".pressure-ring");
  const scene=panel.querySelector(".spark-scene");
  let progress=0,target=0,velocity=0,frame=0,lastTime=0;
  let height=0,width=0;

  function draw(now){
    frame=0;
    const dt=Math.min(.05,(now-lastTime)/1000);
    lastTime=now;
    const delta=progress-target;
    const impulse=velocity+32*delta;
    const decay=Math.exp(-32*dt);
    progress=target+(delta+impulse*dt)*decay;
    velocity=(velocity-32*impulse*dt)*decay;
    const radius=Math.hypot(width,height)*.63*(1-(1-progress)**1.4);
    const strength=Math.sin(progress*Math.PI);
    story.style.setProperty("--radius",radius+"px");
    ring.style.transform="translate3d(-50%,-50%,0) scale("+radius/210+")";
    ring.style.opacity=Math.min(1,strength*1.6);
    scene.style.setProperty("--burst",Math.min(1,progress*6));
    if(Math.abs(progress-target)>.0002 || Math.abs(velocity)>.005){
      frame=requestAnimationFrame(draw);
    }
  }

  function update(motion){
    height=panel.offsetHeight;
    width=root.clientWidth;
    const remaining=story.getBoundingClientRect().top;
    target=motion ? 1-remaining/height : 0;
    const phase=Math.max(0,Math.min(1,1+target/1.65));
    scene.style.setProperty("--phase",phase);
    scene.style.visibility=motion && phase>0 && target<1?"visible":"hidden";
    if(target<=0)scene.style.setProperty("--burst",0);
    panel.style.visibility=target>=1?"hidden":"";
    // Prepare the incoming artwork behind the introduction before the wave starts.
    if(motion && target<=0 && target>-.9){
      cancelAnimationFrame(frame);
      frame=0;
      progress=velocity=0;
      story.dataset.wave="ready";
      story.style.removeProperty("--radius");
      ring.style.opacity=0;
      return;
    }
    if(target<=0 || target>=1){
      if(story.dataset.wave){
        cancelAnimationFrame(frame);
        frame=0;
        story.removeAttribute("data-wave");
        ring.style.opacity=0;
      }
      progress=target>=1?1:0;
      velocity=0;
      return;
    }
    if(story.dataset.wave!=="active"){
      story.dataset.wave="active";
      lastTime=performance.now();
      if(Math.abs(target-progress)>.35)progress=target;
    }
    if(!frame)draw(performance.now());
  }
  return {update,dispose:()=>cancelAnimationFrame(frame)};
}
