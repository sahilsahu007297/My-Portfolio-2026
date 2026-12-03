import { useLayoutEffect, useRef } from "react";

// The distant ridgeline is the pivot. The valley floor and flanking rock faces
// approach the viewer at different rates as the camera enters the landscape.
export default function ValleyCamera({ progress }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const program = gl.createProgram();
    const shaders = [
      [gl.VERTEX_SHADER, "attribute vec2 pos; varying vec2 uv; void main(){uv=pos*vec2(.5,-.5)+.5;gl_Position=vec4(pos,0.,1.);}"],
      [gl.FRAGMENT_SHADER, `precision highp float;
        varying vec2 uv; uniform vec2 crop; uniform float travel, clock; uniform vec2 look; uniform sampler2D photo;
        void main(){
          vec2 point=(uv-.5)*crop+.5;
          float terrain=smoothstep(.45,.98,point.y);
          float cliffs=smoothstep(.19,.50,abs(point.x-.5))*smoothstep(.18,.64,point.y);
          float depth=max(terrain,cliffs*.85);
          vec2 pivot=vec2(.5,.48);
          vec2 sampleAt=pivot+(point-pivot)/(1.+travel*(.065+.145*depth));
          sampleAt.y-=travel*.008*depth;
          float ridge=.43-.24*pow(abs(point.x-.5)*2.,2.);
          float cloudBand=1.-smoothstep(ridge-.10,ridge-.015,point.y);
          float phase=clock*0.22439948; // One full drift every 28 seconds.
          sampleAt=.5+(sampleAt-.5)*.979+look*(.0013+depth*.0072);
          sampleAt+=cloudBand*vec2(.0055*sin(phase+point.y*5.),.0012*cos(phase+point.x*4.));
          gl_FragColor=texture2D(photo,1.-abs(mod(sampleAt,2.)-1.));
        }`]
    ].map(([kind, source]) => {
      const shader=gl.createShader(kind); gl.shaderSource(shader,source); gl.compileShader(shader);
      gl.attachShader(program,shader); return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,"pos");
    gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const crop=gl.getUniformLocation(program,"crop"), travel=gl.getUniformLocation(program,"travel");
    let frame=0, ready=false, ratio=2, photo;
    const look=gl.getUniformLocation(program,"look"), clock=gl.getUniformLocation(program,"clock");
    const scene=canvas.parentElement;
    let x=0,y=0,targetX=0,targetY=0,visible=true;
    function aim(event){
      if(event.pointerType==="touch")return;
      const bounds=scene.getBoundingClientRect();
      targetX=2*(event.clientX-bounds.left)/bounds.width-1;
      targetY=2*(event.clientY-bounds.top)/bounds.height-1;
    }
    function center(){targetX=0;targetY=0}
    scene.addEventListener("pointermove",aim);scene.addEventListener("pointerleave",center);
    function render(now){
      frame=0;
      const t=progress.current;
      canvas.style.opacity=ready ? "1":"0";
      if(!ready || !visible || document.hidden) return;
      x+=(targetX-x)*.085;y+=(targetY-y)*.085;
      gl.uniform2f(look,x,y);gl.uniform1f(clock,now*.001);
      const density=Math.min(2,devicePixelRatio);
      const w=Math.round(canvas.clientWidth*density), h=Math.round(canvas.clientHeight*density);
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h); gl.uniform2f(crop,Math.min(1,w/h/ratio),Math.min(1,ratio*h/w));
      gl.uniform1f(travel,t*t*(3-2*t)); gl.drawArrays(gl.TRIANGLES,0,3);queue();
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(render)};
    function load(){
      if(photo) photo.onload=null;
      ready=false;canvas.style.opacity="0";photo=new Image();
      photo.onload=()=>{if(Math.max(photo.width,photo.height)>gl.getParameter(gl.MAX_TEXTURE_SIZE))return;ratio=photo.width/photo.height;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo);ready=true;queue()};
      photo.src=document.documentElement.dataset.theme === "light" ? "/assets/riverbend-day.png" : "/assets/riverbend-port.jpg";
    }
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()});
    visibility.observe(canvas);document.addEventListener("visibilitychange",queue);
    const themeChanges = new MutationObserver(load);
    themeChanges.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    load();
    canvas.addEventListener("camera-update",queue);addEventListener("resize",queue);
    return ()=>{themeChanges.disconnect();visibility.disconnect();document.removeEventListener("visibilitychange",queue);scene.removeEventListener("pointermove",aim);scene.removeEventListener("pointerleave",center);photo.onload=null;cancelAnimationFrame(frame);canvas.removeEventListener("camera-update",queue);removeEventListener("resize",queue);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s))};
  }, [progress]);
  return <canvas ref={ref} className="valley-camera" aria-hidden="true"/>;
}
