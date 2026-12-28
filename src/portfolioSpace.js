import {
  BoxGeometry, CanvasTexture, CylinderGeometry, RepeatWrapping, RingGeometry, Vector3, Color, DoubleSide, Mesh, MeshBasicMaterial,
  Fog, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer
} from "three"
import {CSS3DObject, CSS3DRenderer} from "three/addons/renderers/CSS3DRenderer.js"
import {galleryBiplane} from "./galleryBiplane"

// Share one perspective camera between WebGL geometry and sharp, accessible DOM content.
function space(host, elements){
  const camera=new PerspectiveCamera(50,1,1,18000)
  const scene=new Scene()
  const css=new CSS3DRenderer()
  const canvas=document.createElement("canvas")
  const context=canvas.getContext("webgl2",{alpha:true,antialias:true})
  const gl=context && new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  gl?.setPixelRatio(Math.min(devicePixelRatio,1.6))
  const objects=elements.map(element=>{
    const obj=new CSS3DObject(element)
    scene.add(obj)
    return obj
  })
  host.append(canvas,css.domElement)
  let width,height
  function size(){
    if(width!==host.clientWidth||height!==host.clientHeight){
      width=host.clientWidth
      height=host.clientHeight
      camera.aspect=width/height
      css.setSize(width,height)
      gl?.setSize(width,height)
    }
    return {width,height}
  }
  // Mount every object in source order before culling off-camera items.
  size()
  css.render(scene,camera)
  function render(){
    camera.updateProjectionMatrix()
    gl?.render(scene,camera)
    css.render(scene,camera)
  }
  function dispose(){
    host.append(...elements)
    canvas.remove()
    css.domElement.remove()
    scene.traverse(node=>{
      if(!node.isMesh)return
      node.geometry.dispose()
      node.material.map?.dispose()
      node.material.dispose()
    })
    gl?.dispose()
  }
  return {camera,scene,objects,gl,size,render,dispose}
}

// The visitor travels tangent to two concentric walls. All artworks stay fixed.
const inner=5100,outer=6050,track=5500
const turn=Math.PI*2
export const outerCount=72,innerCount=60
const stride=turn/outerCount
export function hanging(i){
  const inside=i>=outerCount
  const count=inside?innerCount:outerCount
  const angle=(i%count)*turn/count+(inside ? .144 : .139)
  return {angle,inside,count}
}

function architecture(scene){
  const bottom=-357,top=494
  function surface(geometry,stops,repeat){
    const tile=document.createElement("canvas")
    tile.width=256
    tile.height=512
    const ctx=tile.getContext("2d")
    const gradient=ctx.createLinearGradient(0,0,0,512)
    stops.forEach(([at,color])=>gradient.addColorStop(at,color))
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,256,512)
    if(repeat){
      const pool=ctx.createRadialGradient(128,165,10,128,165,190)
      pool.addColorStop(0,"#fffef778")
      pool.addColorStop(1,"#fffef700")
      ctx.fillStyle=pool
      ctx.fillRect(0,0,256,512)
    }
    const map=new CanvasTexture(tile)
    map.colorSpace=SRGBColorSpace
    if(repeat){map.wrapS=RepeatWrapping;map.repeat.x=repeat}
    const mesh=new Mesh(geometry,new MeshBasicMaterial({map,side:DoubleSide}))
    scene.add(mesh)
    return mesh
  }
  for(const radius of [inner,outer]){
    const wall=surface(new CylinderGeometry(radius,radius,top-bottom,512,1,true),
      radius===inner?[[0,"#f1e4ce"],[.2,"#fffaf1"],[.76,"#fffbf3"],[.98,"#f9f1e2"],[1,"#eadcc4"]]:
        [[0,"#ebdcc3"],[.18,"#fbf3e2"],[.72,"#fbf5e9"],[.98,"#f5ebda"],[1,"#e4d3b7"]],36)
    wall.position.y=(bottom+top)/2
  }
  function ring(y,stops){
    const geo=new RingGeometry(inner-2,outer+2,512,1)
    const {position,uv}=geo.attributes
    for(let i=0;i<position.count;i++){
      const r=Math.hypot(position.getX(i),position.getY(i))
      uv.setXY(i,.5,(r-inner+2)/(outer-inner+4))
    }
    const mesh=surface(geo,stops)
    mesh.rotation.x=-Math.PI/2
    mesh.position.y=y
  }
  ring(bottom,[[0,"#cdbb9e"],[.035,"#e9d8bf"],[.32,"#f3e6d0"],[.68,"#f7ebd9"],[.965,"#f0e2cd"],[1,"#d7c6ad"]])
  ring(top,[[0,"#e2d1b4"],[.12,"#f3e8d3"],[.8,"#f9efdd"],[1,"#e9dbc3"]])
}

export function galleryRoom(host,cards){
  const world=space(host,cards)
  const {camera,scene,objects,gl}=world
  architecture(scene)
  const biplane=gl&&galleryBiplane(scene)
  if(gl)scene.fog=new Fog(0xfff4e1,0,1)
  const frames=objects.map((obj,i)=>{
    const {angle,inside}=hanging(i)
    const radius=inside?inner+12:outer-12
    const frame=new Mesh(new BoxGeometry(254,337,15),new MeshBasicMaterial({color:0xb69871}))
    scene.add(frame)
    frame.position.set(radius*Math.cos(angle),0,-radius*Math.sin(angle))
    frame.rotation.y=angle+(inside?1:-1)*Math.PI/2
    obj.position.copy(frame.position)
    obj.rotation.copy(frame.rotation)
    obj.translateZ(8)
    const img=cards[i].querySelector("img")
    const print=new Mesh(new PlaneGeometry(250,333),new MeshBasicMaterial())
    frame.add(print)
    print.position.z=7.6
    print.visible=false
    function load(){
      if(!gl||!img.naturalWidth||print.material.map)return
      const map=new CanvasTexture(img)
      map.colorSpace=SRGBColorSpace
      const ratio=img.naturalWidth/img.naturalHeight/.75
      map.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio))
      map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2)
      map.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy())
      print.material.map=map
      print.material.needsUpdate=true
      print.visible=true
      img.style.opacity=0
      world.render()
    }
    img.addEventListener("load",load)
    return {frame,print,img,load,angle,inside,button:cards[i].querySelector("button")}
  })
  const local=new Vector3()
  function draw(position,zoom,side,flight,reveal){
    const {width,height}=world.size()
    const narrow=width<height
    const focal=(narrow ? .56 : .96)+zoom*(narrow ? .18 : .11)
    camera.fov=2*Math.atan(.5/focal)*180/Math.PI
    camera.setViewOffset(width,height,0,height*(narrow ? .05 : .112),width,height)
    const close=Math.min(850,333*focal/Math.min(.443,width/height*.85))
    const radius=track+zoom*((side>0?inner+20+close:outer-20-close)-track)
    const angle=position*stride
    camera.position.set(radius*Math.cos(angle),0,-radius*Math.sin(angle))
    camera.rotation.y=angle+side*zoom*Math.PI/2+(narrow ? .245 : 0)*(1-zoom)
    camera.updateMatrixWorld()
    if(biplane){
      // Keep the aircraft sharp while the walls and artwork emerge behind it.
      scene.fog.near=18000*reveal**2
      scene.fog.far=scene.fog.near+1+6000*reveal
      const {aircraft,propeller}=biplane
      const distance=118+3700*flight**1.58
      const bank=Math.sin(Math.PI*Math.min(1,flight*1.2))
      const planeAngle=angle+distance/track
      const planeRadius=track-(narrow?139:42)*Math.sin(planeAngle-angle)*2-24*bank
      aircraft.position.set(
        planeRadius*Math.cos(planeAngle),
        -12-114*(1-flight)**5+24*bank,
        -planeRadius*Math.sin(planeAngle)
      )
      aircraft.rotation.set(.12*(1-flight),planeAngle+.14*bank,-.38*bank,"YXZ")
      aircraft.scale.setScalar(Math.min(1,width/height*1.7)*(1-zoom))
      aircraft.visible=zoom<.98&&flight<.99
      propeller.rotation.z=flight*210
    }
    const horizon=Math.acos(inner/radius)
    const outerHorizon=horizon+Math.acos(inner/outer)
    let best=Infinity,central
    objects.forEach((obj,i)=>{
      const {frame,print,img,load,angle:wallAngle,inside,button}=frames[i]
      const delta=Math.acos(Math.cos(wallAngle-angle))
      local.copy(frame.position).applyMatrix4(camera.matrixWorldInverse)
      const depth=-local.z
      // Retire distant GPU textures as the visitor rounds the bend.
      if(delta>1.35&&print.material.map){
        print.material.map.dispose()
        print.material.map=null
        print.visible=false
        img.style.opacity=""
      }
      const clear=delta<(inside?horizon:outerHorizon)
      const onScreen=clear&&depth>40&&Math.abs(local.x)<depth*camera.aspect/(2*focal)+180
      obj.visible=frame.visible=onScreen
      if(!onScreen)return
      button.tabIndex=-1
      const distance=Math.abs(local.x)/depth
      if(distance<best){central=button;best=distance}
      if(!img.hasAttribute("src"))img.src=img.dataset.src
      else if(img.complete)load()
    })
    if(central)central.tabIndex=0
    world.render()
  }
  return {draw,dispose(){
    frames.forEach(({img,load})=>{img.removeEventListener("load",load);img.style.opacity=""})
    world.dispose()
  }}
}

function halo(color){
  const canvas=document.createElement("canvas")
  canvas.width=canvas.height=128
  const ctx=canvas.getContext("2d")
  const fade=ctx.createRadialGradient(64,64,0,64,64,64)
  fade.addColorStop(0,"#fff")
  fade.addColorStop(.38,"#ffffff88")
  fade.addColorStop(1,"#ffffff00")
  ctx.fillStyle=fade
  ctx.fillRect(0,0,128,128)
  return new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({
    color:new Color(color),map:new CanvasTexture(canvas),transparent:true,depthWrite:false,side:DoubleSide
  }))
}

export function projectFlight(host,colors){
  const world=space(host,[...host.querySelectorAll(".model-anchor")])
  const {camera,scene,objects}=world
  const pools=colors.map(color=>{
    const glow=halo(color),light=halo("#fffefa"),shadow=halo("#363932")
    scene.add(glow,light,shadow)
    for(const mesh of [glow,light,shadow])mesh.rotation.x=-Math.PI/2
    return {glow,light,shadow}
  })
  function draw(progress,entry){
    const {width,height}=world.size()
    const mobile=width/height<.93
    const gap=1190
    const transit=Math.sin(Math.PI*(progress%1))**2
    const retreat=1-entry
    camera.position.set(0,700+retreat*300-transit*75,1060-progress*gap+retreat*620)
    camera.rotation.x=-(mobile ? .554 : .355)-transit*.04
    objects.forEach((obj,i)=>{
      const delta=i-progress
      const {glow,light,shadow}=pools[i]
      const alpha=Math.max(0,Math.min(1,(delta+.59)*3,(.95-delta)*1.5))
      obj.visible=glow.visible=shadow.visible=light.visible=alpha>0
      if(!obj.visible)return
      const scale=Math.min(1.46,width/height*(mobile?1.82:1.05))
      const x=mobile?0:145
      const z=-gap*i
      obj.position.set(x,115*scale,z)
      obj.rotation.x=camera.rotation.x
      obj.scale.setScalar(scale)
      obj.element.style.opacity=alpha
      glow.position.set(x,0,z)
      glow.scale.set(1320*scale,1040*scale,1)
      glow.material.opacity=alpha*.26
      light.position.set(x,1,z+45)
      light.scale.set(1020*scale,780*scale,1)
      light.material.opacity=alpha*.95
      shadow.position.set(x,2,z+100*scale)
      shadow.scale.set(570*scale,285*scale,1)
      shadow.material.opacity=alpha*.32
    })
    world.render()
  }
  return {draw,dispose:world.dispose}
}
