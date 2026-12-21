// The exported camera and anchor transforms are the shared coordinate system.
function DeveloperAvatar(T,model,animations){
 const mixer=new T.AnimationMixer(model)
 const action=n=>mixer.clipAction(T.AnimationClip.findByName(animations,n)).play()
 const work=action('Work'),wave=action('Greeting')
 wave.paused=true
 let blend=0
 return dt=>{
  const hello=selection?.id==='About'
  blend=reduced?Number(hello):T.MathUtils.clamp(blend+dt*(hello?3:-3),0,1)
  wave.time=reduced?2.1:hello?Math.min(3.2,wave.time+dt):Math.max(0,wave.time-2*dt)
  if(!hello&&!blend)wave.time=0
  const weight=T.MathUtils.smoothstep(blend,0,1)
  work.paused=hello||reduced;work.setEffectiveWeight(1-weight);wave.setEffectiveWeight(weight)
  mixer.update(dt)
 }
}
function CameraController(T,camera,controls,objects){
 const V=T.Vector3
 const home=camera.position.clone(),center=home.clone().addScaledVector(camera.getWorldDirection(new V()),10.65)
 const baseSpan=camera.top-camera.bottom
 controls.target.copy(center);controls.enablePan=false;controls.enableDamping=!reduced
 controls.dampingFactor=.11;controls.minZoom=.83;controls.maxZoom=2.55
 controls.minAzimuthAngle=.035;controls.maxAzimuthAngle=1.49
 controls.minPolarAngle=.48;controls.maxPolarAngle=1.52
 controls.update()
 let saved,flight,dir=1
 const state=()=>({p:camera.position.clone(),t:controls.target.clone(),z:camera.zoom,n:camera.near})
 function fly(end,restore){
  controls.enabled=false;controls.autoRotate=false
  flight={start:state(),end,elapsed:0,restore}
 }
 function focus(s){
  if(!s){if(saved)fly(saved,true);return}
  if(!saved)saved=state()
  const target=objects.get(s.id).center.clone()
  if(s.id==='About')target.set(1.61,1.126,-1.30)
  if(s.id==='Skills')target.copy(objects.get(s.id).anchor).add(new V(.46,-.06,-.1))
  const p=target.clone().addScaledVector(new V(...s.view).normalize(),5)
  fly({p,t:target,z:baseSpan/s.span,n:s.id==='About'?3.6:4.48},false)
 }
 function reset(){saved=null;fly({p:home,t:center,z:1,n:.1},true)}
 function tick(dt){
  if(flight){
   const f=flight,{start:a,end:b}=f
   f.elapsed+=dt
   const t=reduced?1:T.MathUtils.smootherstep(f.elapsed/1.12,0,1)
   camera.position.lerpVectors(a.p,b.p,t);controls.target.lerpVectors(a.t,b.t,t)
   camera.lookAt(controls.target);camera.zoom=T.MathUtils.lerp(a.z,b.z,t)
   camera.near=T.MathUtils.lerp(a.n,b.n,t);camera.updateProjectionMatrix()
   if(t>=1){if(f.restore){controls.enabled=true;saved=null}flight=null}
  }else if(controls.enabled){
   const a=controls.getAzimuthalAngle()
   if(a<=.09)dir=-1
   if(a>=1.42)dir=1
   controls.autoRotate=auto;controls.autoRotateSpeed=.65*dir;controls.update(dt)
  }
  camera.updateMatrixWorld()
 }
 controls.addEventListener('start',()=>setOrbit(false))
 return {focus,reset,tick}
}
function skyline(T,glass){
 const c=document.createElement('canvas');c.width=512;c.height=640
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 const box=new T.Box3().setFromObject(glass),size=box.getSize(new T.Vector3())
 const plane=new T.Mesh(new T.PlaneGeometry(size.z,size.y),new T.MeshBasicMaterial({map,toneMapped:false}))
 plane.rotation.y=Math.PI/2;plane.position.copy(box.getCenter(new T.Vector3()));plane.position.x+=.006
 glass.parent.add(plane);plane.userData.section='DayNight'
 let last=-1
 return day=>{
  if(Math.abs(day-last)<.015)return
  last=day
  const gradient=ctx.createLinearGradient(0,0,0,480)
  gradient.addColorStop(0,'rgb('+[10+104*day,18+136*day,58+149*day].map(Math.round).join(',')+')');gradient.addColorStop(1,'rgb('+[108+132*day,54+147*day,180+60*day].map(Math.round).join(',')+')')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,512,640)
  for(let i=0;i<21;i++){
   const y=320+Math.sin(i*37)*95
   ctx.fillStyle='rgb('+[12+89*day,15+113*day,48+112*day].map(Math.round).join(',')+')';ctx.fillRect(i*26,y,26,350)
   ctx.fillStyle='rgba(116,224,255,'+(.82-.7*day)+')'
   for(let j=0;j<32;j++)if(Math.sin(i*63+j*32)>.03)ctx.fillRect(i*26+4+j%3*7,y+8+j*10,4,4)
  }
  map.needsUpdate=true
 }
}
function EnvironmentController(T,scene,model,glass,weak){
 const shade=model.getObjectByName?.('Roller_shade'),hem=model.getObjectByName?.('Hem')
 const sky=model.getObjectByName?.('Window_sky')?()=>{}:skyline(T,glass)
 const ambient=new T.HemisphereLight(0xcccaff,0x483762,.7)
 const sun=new T.DirectionalLight(0xbfd4ff,2.25)
 sun.position.set(4,5,2);sun.target.position.set(1.5,1,-1.2);sun.castShadow=!weak
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.1,far:10})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.003
 scene.add(sun,sun.target,ambient)
 const lamps=[[2.35,1.5,-1.12],[1.26,1.21,-1.66],[.78,.6,-1.18],[1.52,1.8,-1.66]].slice(0,weak?2:4).map(p=>{
  const l=new T.PointLight(0xffffff,1,1.75);l.position.set(...p);scene.add(l);return l
 })
 const windowLight=new T.PointLight(0xffffff,1,2.4)
 windowLight.position.set(.29,1.26,-.91);scene.add(windowLight)
 const mats=new Set()
 model.traverseVisible(o=>{if(o.isMesh&&o.material.emissive)mats.add(o.material)})
 const lights=[],outside=[]
 for(const m of mats){
  if(/^Window (sky|city|pixels)/.test(m.name)){
   outside.push({m,night:m.emissive.clone(),day:new T.Color(m.name==='Window sky'?0x9eddff:m.name==='Window city 0'?0x839fb9:0x506780),power:m.emissiveIntensity})
  }
  const kind=/^(Editor|Neon helmets|Syntax|Black LCD)/.test(m.name)?'monitors':/^(Window LED|Spectrum|Frosted edge|Ice blue|Key lume)/.test(m.name)?'strips':/^(Tube |Violet|Ultraviolet|Neon$|Honey|Tangerine)/.test(m.name)?'accent':null
  if(kind)lights.push({m,kind,strength:m.emissiveIntensity,second:/Window LED 1|SUMIT|Frosted|Violet$|Spectrum.[0-3]|Neon$/.test(m.name)})
 }
 let day=0
 const primary=new T.Color(),secondary=new T.Color(),skyWhite=new T.Color(0xfff9ed)
 return dt=>{
  day=T.MathUtils.damp(day,Number(settings.day),4,reduced?10:dt)
  const power=settings.intensity*(1-.71*day)
  primary.set(settings.primary);secondary.set(settings.secondary)
  ambient.intensity=settings.ambient*(.69+1.28*day)
  sun.intensity=2.2+day*1.7;sun.color.setRGB(.54+.46*day,.65+.28*day,1-.2*day)
  sun.position.x=4-5*day
  if(settings.primary===settings.secondary){
   sun.color.copy(primary);ambient.color.copy(primary);ambient.groundColor?.copy(primary)
  }else{
   ambient.color.set(0xcccaff);ambient.groundColor?.set(0x483762)
  }
  lamps.forEach((l,i)=>{l.color.copy(i%2?secondary:primary);l.intensity=power*[1.2,.62,.75,.7][i]*(i===1?settings.monitors:1)})
  for(const {m,kind,strength,second} of lights){
   if(kind!=='monitors')m.emissive.copy(second?secondary:primary)
   m.emissiveIntensity=strength*(kind==='monitors'?settings.monitors*(1-.35*day):power*(kind==='strips'?settings.strips:1))
  }
  if(shade&&hem){
   shade.scale.y=1-.84*day;shade.position.y=1.762+.30324*day;hem.position.y=1.403+.60648*day
  }
  if(outside.length){
   windowLight.color.copy(primary).lerp(skyWhite,day)
   windowLight.intensity=(1-day)*settings.strips*power*1.2+day*4.2
   if(day>0){sun.color.lerp(skyWhite,day);ambient.color.lerp(skyWhite,day)}
   for(const {m,night,day:bright,power:strength} of outside){
    m.emissive.copy(night).lerp(bright,day)
    m.color.copy(m.emissive)
    m.emissiveIntensity=strength*(m.name==='Window sky'?1+2.2*day:1-.9*day)
   }
  }
  sky(day)
 }
}
function batchMeshes(T,model,merge){
 const groups=new Map()
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isMesh)return
  o.receiveShadow=true;o.castShadow=!o.material.transparent&&o.name!=='Cyclorama'
  if(o.isSkinnedMesh){o.frustumCulled=false;return}
  if(o.material.transparent||Array.isArray(o.material)||['Wheel','Mouse','Cyclorama','Roller_shade','Hem'].includes(o.name)||o.matrixWorld.determinant()<0)return
  const k=[o.userData.section,o.material.uuid,!!o.geometry.index,...Object.keys(o.geometry.attributes).sort()].join(',')
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(o)
 })
 for(const batch of groups.values()){
  if(batch.length<3)continue
  const copies=batch.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld))
  const geo=merge(copies);copies.forEach(g=>g.dispose())
  if(!geo)continue
  const combined=new T.Mesh(geo,batch[0].material)
  combined.userData.section=batch[0].userData.section;combined.castShadow=combined.receiveShadow=true
  batch.forEach(o=>o.visible=false);model.add(combined)
 }
}
async function RoomScene(){
 const canvas=document.createElement('canvas')
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))throw Error('WebGL unavailable')
 const [T,{GLTFLoader},{OrbitControls},{mergeGeometries},{RoomEnvironment}]=await Promise.all([
  import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js'),import('three/addons/utils/BufferGeometryUtils.js'),import('three/addons/environments/RoomEnvironment.js')
 ])
 const weak=innerWidth<760||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25
 renderer.shadowMap.enabled=!weak;renderer.shadowMap.type=T.PCFSoftShadowMap
 const loader=new GLTFLoader()
 const gltf=window.studioBytes?await loader.parseAsync(window.studioBytes(),''):await loader.loadAsync('portfolio.glb',event=>{
  LoadingScreen(event.total?'Loading room · '+Math.round(100*event.loaded/event.total)+'%':'Loading room · '+Math.round(event.loaded/1024)+' KB')
 })
 LoadingScreen('Preparing materials?')
 const {scene:model,animations,cameras}=gltf, scene=new T.Scene(),camera=cameras[0]
 camera.manual=true;scene.add(model);scene.updateMatrixWorld(true)
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 scene.environment=pm.fromScene(env).texture;scene.environmentIntensity=.32
 env.dispose();pm.dispose()
 const names=new Map(),objects=new Map()
 model.traverse(o=>{
  const n=gltf.parser.associations.get(o)?.nodes
  const name=gltf.parser.json.nodes[n]?.name||o.userData.name||o.name
  names.set(name,o)
  if(/^Window (LED|lights|buildings|sky)/.test(name))o.userData.section='DayNight'
  const id=sections.find(s=>s.match.test(name))?.id||o.parent?.userData.section
  if(id)o.userData.section=id
 })
 for(const s of sections){
  const mesh=names.get(s.mesh)
  if(!mesh)throw Error('Missing '+s.mesh)
  const bounds=new T.Box3().setFromObject(mesh),center=bounds.getCenter(new T.Vector3())
  const anchor=names.get('Anchor_'+s.id)?.getWorldPosition(new T.Vector3())||center.clone().setY(bounds.max.y+.05)
  objects.set(s.id,{anchor,center})
 }
 batchMeshes(T,model,mergeGeometries)
 
 const avatar=DeveloperAvatar(T,model,animations)
 const controls=new OrbitControls(camera,canvas)
 const controller=CameraController(T,camera,controls,objects)
 const pickables=[],highlights=[]
 model.traverseVisible(o=>{
  if(!o.isMesh||o.name==='Cyclorama')return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  pickables.push(o)
  if(o.userData.section&&o.material.emissive){
   o.material=o.material.clone()
   highlights.push({mesh:o,base:o.material.emissive.clone(),color:o.material.color.clone()})
  }
 })
 const lighting=EnvironmentController(T,scene,model,names.get('Reflective glass'),weak)
 // Store a separate tint in base color so animated emissive settings remain independent.
 let hover=null
 function highlight(id){
  hover=id;canvas.style.cursor=id?'pointer':'grab'
  pins.forEach(({b},i)=>b.classList.toggle('active',sections[i].id===id))
 }
 const ray=new T.Raycaster(),pointer=new T.Vector2()
 function hit(e){
  const b=canvas.getBoundingClientRect()
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
  ray.setFromCamera(pointer,camera)
  for(const o of pickables)if(o.isSkinnedMesh)o.computeBoundingSphere()
  const intersections=ray.intersectObjects(pickables,false)
  return intersections.find(h=>!h.object.material.transparent||h.object.userData.section)?.object.userData.section
 }
 let down=null
 canvas.addEventListener('pointerdown',e=>{down=e.isPrimary?[e.clientX,e.clientY]:null})
 canvas.addEventListener('pointerup',e=>{
  if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6&&!selection){
   const id=hit(e);if(id)PortfolioPanel(id)
  }
  down=null
 })
 canvas.addEventListener('pointermove',e=>{if(!e.buttons&&!selection)highlight(hit(e))})
 canvas.addEventListener('pointerleave',()=>highlight(null))
 const obstruction=pickables.filter(o=>!o.material.transparent&&!o.isSkinnedMesh&&(o.geometry.boundingSphere?.radius||0)>.3)
 let prior='',lastLabels=0
 function labels(now){
  if(!headers||selection||now-lastLabels<32)return
  const sig=camera.matrixWorld.elements.join(',')+camera.zoom+stage.clientWidth
  if(sig===prior)return
  prior=sig;lastLabels=now
  arrange(sections.map(({id})=>{
   const a=objects.get(id).anchor,p=a.clone().project(camera)
   if(Math.abs(p.z)>1)return null
   ray.setFromCamera(pointer.set(p.x,p.y),camera)
   const block=ray.intersectObjects(obstruction,false)[0]
   if(block&&block.object.userData.section!==id&&block.distance+.55<ray.ray.origin.distanceTo(a))return null
   return {x:p.x/2+.5,y:.5-p.y/2}
  }))
 }
 el('viewport').append(canvas)
 let dpr=Math.min(devicePixelRatio,weak?1.15:1.7),slow=0
 function resize(){
  renderer.setPixelRatio(dpr);renderer.setSize(stage.clientWidth,stage.clientWidth,false)
  prior=''
 }
 resize();new ResizeObserver(resize).observe(stage)
 let previous=performance.now(),stopped=false
 function tick(){
  if(document.hidden||stopped)return
  const now=performance.now(),dt=Math.min(.07,(now-previous)/1000)
  previous=now
  if(dt>.044)slow++;else slow=Math.max(0,slow-1)
  if(slow>30&&dpr>.85){dpr=Math.max(.85,dpr-.25);resize();slow=0}
  controller.tick(dt);avatar(dt);lighting(dt)
  for(const {mesh,color} of highlights){
   const on=(selection?.id||hover)===mesh.userData.section
   mesh.material.color.copy(color)
   if(on)mesh.material.color.lerp(tint,selection?.id==='About' ? .025 : .14)
  }
  renderer.render(scene,camera);labels(now)
 }
 const tint=new T.Color(0x9962ff)
 tick()
 canvas.addEventListener('webglcontextlost',()=>{stopped=true;renderer.setAnimationLoop(null);fallback()})
 // A native loop also supports viewers with Three.js but no React CDN access.
 renderer.setAnimationLoop(tick)
 async function reactLoop(){
  const [React,Fiber]=await Promise.all([import('react'),import('@react-three/fiber')])
  if(stopped)return
  const root=Fiber.createRoot(canvas)
  function StudioFrame(){
   Fiber.useFrame(tick,1)
   React.useLayoutEffect(()=>{
    renderer.setAnimationLoop(null);resize()
    return ()=>{if(!stopped)renderer.setAnimationLoop(tick)}
   },[])
   return null
  }
  root.configure({gl:renderer,scene,camera,frameloop:'always',dpr,shadows:!weak,size:{width:stage.clientWidth,height:stage.clientHeight,top:0,left:0}})
  root.render(React.createElement(StudioFrame))
 }
 reactLoop().catch(()=>renderer.setAnimationLoop(tick))
 return {...controller,highlight}
}
