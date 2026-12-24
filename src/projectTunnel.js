import * as THREE from "three"

export function mountTunnel(stage, state){
  const canvas=stage.querySelector("canvas")
  const links=[...stage.querySelectorAll(".orbit-card")]
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(50,1,.1,100)
  const pointer=new THREE.Vector2()
  const highlightTarget=new THREE.Vector2(.5,.5)
  const loader=new THREE.TextureLoader()
  let previous=0
  const cards=[]
  let renderer,frame,visible=false,position=state.position,hover=-1
  let picked=null,focus=0
  let x=0,y=0,width,height,unit,elapsed=0
  const damp=THREE.MathUtils.damp

  function resize(){
    width=stage.clientWidth
    height=stage.clientHeight
    unit=Math.min(width,height)
    camera.aspect=width/height
    camera.fov=2*Math.atan(height/(2*unit))*180/Math.PI
    camera.updateProjectionMatrix()
    renderer?.setSize(width,height,false)
  }

  function setup(){
    const context=canvas.getContext("webgl2",{alpha:true,antialias:true})
    if(!context)return
    renderer=new THREE.WebGLRenderer({canvas,context,alpha:true})
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    links.forEach((link,i)=>{
      const map=loader.load(link.dataset.src,texture=>{
        const image=texture.image
        const fitted=document.createElement("canvas")
        fitted.width=1024
        fitted.height=Math.round(fitted.width*.66)
        const ctx=fitted.getContext("2d")
        if(!ctx)return
        const scale=Math.min(fitted.width/image.width,fitted.height/image.height)
        const width=image.width*scale
        const height=image.height*scale
        ctx.fillStyle="#14151a"
        ctx.fillRect(0,0,fitted.width,fitted.height)
        ctx.drawImage(image,(fitted.width-width)/2,(fitted.height-height)/2,width,height)
        texture.image=fitted
        texture.needsUpdate=true
      })
      map.colorSpace=THREE.SRGBColorSpace
      map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
      const geometry=new THREE.PlaneGeometry(1,1,32,12)
      const material=new THREE.MeshBasicMaterial({map,transparent:true,side:THREE.DoubleSide,depthWrite:false})
      const reflection={value:0}
      const highlight={value:new THREE.Vector2(.5,.5)}
      material.onBeforeCompile=shader=>{
        shader.uniforms.reflection=reflection
        shader.uniforms.highlight=highlight
        shader.fragmentShader="uniform float reflection; uniform vec2 highlight;\n"+shader.fragmentShader
        shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>", `
          vec2 delta=vMapUv-highlight;
          float band=exp(-pow((delta.x + delta.y*.56)*6.8,2.0));
          float falloff=exp(-dot(delta,delta)*5.0);
          float gloss=reflection*(.27*band*falloff+.025);
          outgoingLight=mix(outgoingLight,vec3(1.0),gloss);
          #include <opaque_fragment>
        `)
      }
      const mesh=new THREE.Mesh(geometry,material)
      mesh.renderOrder=links.length-i
      scene.add(mesh)
      cards.push({mesh,amount:0,reflection,highlight})
    })
    stage.classList.add("webgl")
  }

  function render(){
    const now=performance.now()
    const dt=Math.min(.05,(now-previous)/1000)
    previous=now
    elapsed+=dt
    position=damp(position,state.position,11,dt)
    if(Math.abs(state.position-position)<.002)position=state.position
    x=damp(x,pointer.x,5,dt)
    y=damp(y,pointer.y,5,dt)
    if(state.selected!=null)picked=state.selected
    focus=damp(focus,state.selected==null?0:1,7.5,dt)
    if(focus<.001&&state.selected==null)picked=null
    const speed=THREE.MathUtils.clamp(state.position-position,-.8,.8)
    const entry=state.entry
    const mobile=width<=740||width<=height
    links.forEach((link,i)=>{
      const d=i-position
      const flatten=i===picked?focus:0
      // Let the closest meshes pass the camera first, then clear the far turn.
      const exitDelay=Math.min(.42,Math.max(0,d)*.044)
      const departure=THREE.MathUtils.smoothstep(state.depart,exitDelay,.55+exitDelay)
      const alpha=departure===1?0:flatten+(1-focus)*THREE.MathUtils.clamp(Math.min(1+d,(11-d)/4,entry*2-d*.055),0,1)
      const card=cards[i]
      if(card)card.mesh.visible=alpha>0
      if(alpha<=0){
        link.style.visibility="hidden"
        return
      }
      const base=2.53+d*.79+(1-entry)*1.3
      const angle=base-.55*departure+.04*Math.sin(elapsed*.68+i*.36)+x*.095+.12*speed
      const amount=card?card.amount=damp(card.amount,hover===i&&state.selected==null?1:0,9,dt):0
      // A helix receding down the camera axis. Each turn gets further away.
      const depth=THREE.MathUtils.lerp(5*Math.exp(.145*d)*(1-.15*amount)/(.05+.95*entry),.42,departure)
      const radius=mobile?1.62:2.11
      const rise=mobile?2.43:radius
      const cx=radius*Math.cos(angle)+x*(.24-.022*d)
      const cy=rise*Math.sin(angle)+y*(.23-.02*d)+.045*Math.sin(elapsed*1.6+i)
      // Keep the link stable during idle float and hover deformation.
      const scale=unit/THREE.MathUtils.lerp(5*Math.exp(.145*d)/(.05+.95*entry),.42,departure)
      const hitX=radius*Math.cos(base),hitY=rise*Math.sin(base)
      const w=(mobile?1.9:2.15)*(1-.13*Math.min(1,Math.max(0,d)))
      const h=w*.66
      const box=`left:${width/2+hitX*scale}px;top:${height/2-hitY*scale}px;width:${w*scale}px;height:${h*scale}px;z-index:${links.length-i};opacity:${alpha};`
      if(link.dataset.box!==box){
        link.style.cssText=box
        link.dataset.box=box
      }
      link.style.visibility=""
      if(!card)return
      const {mesh}=card
      const loose=1-flatten
      const size=Math.min(width*(mobile?.86:.52),height*(mobile?.49:1.01))
      const targetDepth=w*unit/size
      const pixelX=mobile?0:-width*.205
      const pixelY=mobile?height*.22:0
      mesh.position.set(cx*loose+pixelX*targetDepth/unit*flatten,
        cy*loose+pixelY*targetDepth/unit*flatten,-(depth*loose+targetDepth*flatten))
      mesh.rotation.set((-.21*Math.sin(angle)+y*.13)*loose,
        (.27*Math.cos(angle)+x*.17)*loose,(-.29*Math.sin(angle)+.14*speed)*loose)
      mesh.renderOrder=i===picked?100:links.length-i
      mesh.material.opacity=alpha
      card.reflection.value=amount*loose
      if(hover===i)card.highlight.value.lerp(highlightTarget,1-Math.exp(-dt*12))
      const uv=mesh.geometry.attributes.uv
      const vertices=mesh.geometry.attributes.position
      for(let j=0;j<vertices.count;j++){
        const u=uv.getX(j)-.5,v=uv.getY(j)-.5
        const wave=loose*Math.sin(4*u+elapsed*1.6-i+v)*(.027+.08*departure+.055*amount+.11*Math.abs(speed))
        const curl=loose*u*u*(.88+.2*Math.cos(elapsed+i)+.36*Math.abs(speed))
        vertices.setXYZ(j,u*w,v*h+curl*.49*Math.sin(angle)+wave*.45,curl+wave+loose*u*v*.25)
      }
      vertices.needsUpdate=true
    })
    renderer?.render(scene,camera)
    frame=requestAnimationFrame(render)
  }

  function move(event){
    const rect=stage.getBoundingClientRect()
    pointer.set((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2)
    const link=event.target.closest(".orbit-card")
    hover=links.indexOf(link)
    if(hover>=0){
      const bounds=link.getBoundingClientRect()
      highlightTarget.set((event.clientX-bounds.left)/bounds.width,1-(event.clientY-bounds.top)/bounds.height)
    }
  }
  function leave(){pointer.set(0,0);hover=-1}
  function start(){
    cancelAnimationFrame(frame)
    if(!visible||state.still||document.hidden)return
    resize()
    if(!cards.length&&!stage.dataset.initialized){
      stage.dataset.initialized="true"
      setup()
      resize()
    }
    position=state.position
    previous=performance.now()
    render()
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()})
  observer.observe(stage)
  const size=new ResizeObserver(resize)
  size.observe(stage)
  document.addEventListener("visibilitychange",start)
  stage.addEventListener("pointermove",move)
  stage.addEventListener("pointerleave",leave)
  return {start,dispose(){
    observer.disconnect()
    size.disconnect()
    cancelAnimationFrame(frame)
    document.removeEventListener("visibilitychange",start)
    stage.removeEventListener("pointermove",move)
    stage.removeEventListener("pointerleave",leave)
    for(const {mesh} of cards){
      mesh.geometry.dispose()
      mesh.material.map.dispose()
      mesh.material.dispose()
    }
    renderer?.dispose()
    delete stage.dataset.initialized
    stage.classList.remove("webgl")
  }}
}
