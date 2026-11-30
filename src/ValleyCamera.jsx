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
        varying vec2 uv; uniform vec2 crop; uniform float travel; uniform sampler2D photo;
        void main(){
          vec2 point=(uv-.5)*crop+.5;
          float terrain=smoothstep(.45,.98,point.y);
          float cliffs=smoothstep(.19,.50,abs(point.x-.5))*smoothstep(.18,.64,point.y);
          float depth=max(terrain,cliffs*.85);
          vec2 pivot=vec2(.5,.48);
          vec2 sampleAt=pivot+(point-pivot)/(1.+travel*(.065+.145*depth));
          sampleAt.y-=travel*.008*depth;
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
    function render(){
      frame=0;
      const t=progress.current;
      canvas.style.opacity=ready && t>0 ? "1":"0";
      if(!ready || !t || canvas.getBoundingClientRect().bottom<=0) return;
      const w=Math.round(canvas.clientWidth*devicePixelRatio), h=Math.round(canvas.clientHeight*devicePixelRatio);
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h); gl.uniform2f(crop,Math.min(1,w/h/ratio),Math.min(1,ratio*h/w));
      gl.uniform1f(travel,t*t*(3-2*t)); gl.drawArrays(gl.TRIANGLES,0,3);
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(render)};
    function load(){
      if(photo)photo.onload=null;
      ready=false;canvas.style.opacity="0";photo=new Image();
      photo.onload=()=>{ratio=photo.width/photo.height;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,photo);ready=true;queue()};
      photo.src=document.documentElement.dataset.theme==="light"?"/assets/eclipse-valley-day.webp":"/assets/eclipse-valley.webp";
    }
    load(); const observer=new MutationObserver(load);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
    canvas.addEventListener("camera-update",queue);addEventListener("resize",queue);
    return ()=>{observer.disconnect();photo.onload=null;cancelAnimationFrame(frame);canvas.removeEventListener("camera-update",queue);removeEventListener("resize",queue);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s))};
  }, [progress]);
  return <canvas ref={ref} className="valley-camera" aria-hidden="true"/>;
}
