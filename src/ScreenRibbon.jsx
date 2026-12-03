import { useEffect, useRef } from "react";

const wrap = (value, length) => ((value % length) + length) % length;

export default function ScreenRibbon({ items, position, reduced, onSelect, onOpen }) {
  const ref = useRef(null);
  const target = useRef(position);
  const current = useRef(position);
  const requestDraw = useRef(null);
  const pointer = useRef(null);
  const geometry = useRef({ pitch: 1, width: 1 });
  useEffect(() => {
    target.current = position;
    requestDraw.current?.();
  }, [position]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let visible = false;
    let last = 0;
    const prismTextures = new WeakMap();
    function glassChannels(image) {
      if (prismTextures.has(image)) return prismTextures.get(image);
      const width = Math.min(800, image.naturalWidth);
      const channels = ["#f00", "#0f0", "#00f"].map(color => {
        const layer = document.createElement("canvas");
        layer.width = width;
        layer.height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
        const brush = layer.getContext("2d");
        brush.drawImage(image, 0, 0, layer.width, layer.height);
        brush.globalCompositeOperation = "multiply";
        brush.fillStyle = color;
        brush.fillRect(0, 0, layer.width, layer.height);
        return layer;
      });
      prismTextures.set(image, channels);
      return channels;
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const images = items.map(item => {
      const image = new Image();
      image.onload = schedule;
      image.src = item.screen || (item.kind === "featured"
        ? "/assets/projects/" + item.slug + "-screen.png" : "/assets/projects/" + item.slug + ".png");
      return image;
    });

    function draw(now) {
      frame = 0;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const density = window.devicePixelRatio || 1;
      const w = Math.round(width*density), h = Math.round(height*density);
      if (canvas.width !== w || canvas.height !== h) {canvas.width=w; canvas.height=h;}
      ctx.setTransform(density,0,0,density,0,0);
      ctx.clearRect(0,0,width,height);
      const card = Math.min(width * (width < 700 ? .72 : .467), height * 1.55);
      const pitch = card + width * .009;
      geometry.current = {pitch,width};
      const diff = target.current-current.current;
      const dt = Math.min(50,now-last || 16);
      last=now;
      current.current += reduced || Math.abs(diff)<.001 ? diff : diff*(1-Math.exp(-dt/(pointer.current ? 40 : 115)));
      const center = current.current;
      const cardHeight = card/1.87;
      const bottom = height-3;
      const lift = Math.min(height*.065, width*.021);
      const flat = card/width;
      const bendAt = x => Math.max(0,(Math.abs(2*x/width-1)-flat)/(1-flat))**1.85;
      const extent = Math.ceil(width/(2*pitch))+1;
      for(let slot=Math.floor(center)-extent;slot<=Math.ceil(center)+extent;slot++){
        const img=images[wrap(slot,items.length)];
        if (!img.complete || !img.naturalWidth) continue;
        if(slot===Math.round(center)) canvas.dataset.painted=items[wrap(slot,items.length)].slug;
        const left=width/2+(slot-center)*pitch-card/2;
        if(left>=width || left+card<=0) continue;
        // Stretch the outer columns upward around a flat central reading area.
        const portrait=img.naturalHeight>img.naturalWidth;
        const fit=portrait ? cardHeight/img.naturalHeight : Math.max(card/img.naturalWidth,cardHeight/img.naturalHeight);
        const imageWidth=img.naturalWidth*fit;
        const offset=(card-imageWidth)/2;
        const sourceHeight=cardHeight/fit;
        const sourceTop=(img.naturalHeight-sourceHeight)/2;
        function paint(u, span, bend) {
          const size=cardHeight+bend*(height-cardHeight-9);
          const top=bottom-lift*(1-bend)-size;
          if(portrait){
            ctx.fillStyle="#152330";
            ctx.fillRect(left+u,top,span,size);
          }
          const start=Math.max(u,offset);
          const end=Math.min(u+span,offset+imageWidth);
          if(end<=start)return;
          // The bevel refracts a thin strip of the screen along the exposed edges.
          const distance=Math.min(u, card-u);
          const rim=Math.max(0, 1-distance/10)*Math.min(1,Math.abs(slot-center));
          const shift=(u<card/2 ? 1 : -1)*rim*6;
          const sourceX=Math.max(0,Math.min(img.naturalWidth-(end-start)/fit,(start-offset+shift)/fit));
          const lens = Math.min(1, Math.max(0, (Math.abs(2*(left+u)/width-1)-.67)/.33));
          if (bend>0 && lens>.01) {
            const channels = glassChannels(img);
            ctx.save();
            channels.forEach((layer, channel) => {
              const ratio = layer.width/img.naturalWidth;
              const sampleWidth = (end-start)/fit*ratio;
              const dispersion = (channel-1)*Math.sign(left+u-width/2)*9*lens*lens;
              const sampleX = Math.max(0, Math.min(layer.width-sampleWidth, sourceX*ratio+dispersion));
              const stretch = 1+(2-channel)*.024*lens*lens;
              if (channel) ctx.globalCompositeOperation = "screen";
              const sampleHeight = sourceHeight/img.naturalHeight*layer.height/stretch;
              ctx.drawImage(layer, sampleX, (layer.height-sampleHeight)/2, sampleWidth, sampleHeight,
                left+start, top, end-start+.04, size);
            });
            ctx.restore();
            return;
          }
          ctx.drawImage(img,sourceX,sourceTop,(end-start)/fit,sourceHeight,
            left+start,top,end-start,size);
        }
        if(Math.abs(slot-center)<.001){
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(left,bottom-lift-cardHeight,card,cardHeight,Math.max(3,width*.004));
          ctx.clip();
          paint(0,card,0);
          const reflection = ctx.createLinearGradient(left,bottom-lift-cardHeight,left+card,bottom-lift);
          reflection.addColorStop(0,"#eaffff25");
          reflection.addColorStop(.34,"#cceaff00");
          reflection.addColorStop(1,"#a2caff0b");
          ctx.fillStyle=reflection;
          ctx.fill();
          ctx.strokeStyle="#d4eeffe0";
          ctx.lineWidth=2;
          ctx.stroke();
          ctx.restore();
        } else {
          for(let u=Math.max(0,Math.floor(-left));u<card && left+u<width;u+=2){
            const bend=bendAt(left+u);
            paint(u,Math.min(2.45,card-u),bend);
          }
        }
        const strength=Math.min(1,Math.abs(slot-center));
        if(strength>.02){
          ctx.save();
          ctx.globalAlpha=strength;
          const outline=new Path2D();
          function contour(lower){
            const segments=64;
            for(let j=0;j<=segments;j++){
              const u=lower ? 1-j/segments : j/segments;
              const x=left+card*u;
              const bend=bendAt(x);
              const base=bottom-lift*(1-bend);
              const y=lower ? base : base-cardHeight-bend*(height-cardHeight-9);
              if(!lower && j===0)outline.moveTo(x,y); else outline.lineTo(x,y);
            }
          }
          contour(false);
          contour(true);
          outline.closePath();
          ctx.clip(outline);
          const sheen=ctx.createLinearGradient(left,0,left+card,0);
          for(const [stop,color] of [
            [0,"#ddf8fff0"],[.006,"#7bb8dca6"],[.013,"#42598488"],[.025,"#8fcded33"],
            [.085,"#aad7ff08"],[.5,"#abcdef00"],[.915,"#aacdff08"],[.975,"#8fcded33"],
            [.987,"#465b8d88"],[.994,"#7bb8dca6"],[1,"#ddf8fff0"]
          ])sheen.addColorStop(stop,color);
          ctx.fillStyle=sheen;
          ctx.fill(outline);
          ctx.lineWidth=7;
          ctx.strokeStyle="#a4ceff38";
          ctx.stroke(outline);
          ctx.lineWidth=2.5;
          ctx.strokeStyle="#e2f8ffc4";
          ctx.stroke(outline);
          ctx.restore();
        }

      }
      if (Math.abs(current.current-target.current)>.001) schedule();
    }
    function prepareEcho() {
      if (!frame) draw(performance.now());
    }
    canvas.addEventListener("prepare-echo",prepareEcho);
    requestDraw.current=schedule;
    const resize=new ResizeObserver(schedule);
    resize.observe(canvas);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();});
    visibility.observe(canvas);
    return ()=>{canvas.removeEventListener("prepare-echo",prepareEcho);requestDraw.current=null;resize.disconnect();visibility.disconnect();cancelAnimationFrame(frame);images.forEach(img=>{img.onload=null;});};
  },[items,reduced]);

  function release(event) {
    const start=pointer.current;
    if(!start || start.id!==event.pointerId)return;
    pointer.current=null;
    if(event.type==="pointercancel"){target.current=position;requestDraw.current?.();return;}
    const dx=start.x-event.clientX;
    const {pitch,width}=geometry.current;
    if(Math.abs(dx)>7){
      const distance=dx/pitch;
      const settled=Math.round(start.from+(Math.abs(distance)>.15 && Math.abs(distance)<.5 ? Math.sign(distance):distance));
      target.current=settled;
      onSelect(settled);
    } else {
      const local=event.clientX-ref.current.getBoundingClientRect().left;
      const clicked=Math.round(current.current+(local-width/2)/pitch);
      target.current=clicked;
      if(clicked===position)onOpen();else onSelect(clicked);
    }
    requestDraw.current?.();
  }
  return <canvas ref={ref} className="work-ribbon" role="img" aria-label={items[wrap(position,items.length)].title+" project screen"}
    onPointerDown={e=>{
      if(e.button!==0 || !e.isPrimary)return;
      pointer.current={id:e.pointerId,x:e.clientX,from:current.current};
      ref.current.setPointerCapture(e.pointerId);
    }}
    onPointerMove={e=>{
      const p=pointer.current;
      if(!p || p.id!==e.pointerId)return;
      target.current=p.from+(p.x-e.clientX)/geometry.current.pitch;
      requestDraw.current?.();
    }}
    onPointerUp={release} onPointerCancel={release}/>;
}
