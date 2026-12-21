const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const b=fs.readFileSync('portfolio.glb'),len=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+len))
assert.equal(b.length,b.readUInt32LE(8))
assert.equal(g.skins[0].joints.length,51)
assert(g.nodes.some(n=>n.name==='Developer_Avatar'))
function read(i){
 const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type]
 assert.equal(a.componentType,5126)
 const start=28+len+(v.byteOffset||0)+(a.byteOffset||0)
 return Array.from({length:n*a.count},(_,j)=>b.readFloatLE(start+4*j))
}
for(const name of ['Work','Greeting']){
 const clip=g.animations.find(c=>c.name===name)
 const channels=new Set()
 for(const c of clip.channels){
  const target=c.target.node+'/'+c.target.path
  assert(!channels.has(target));channels.add(target)
  const s=clip.samplers[c.sampler],time=read(s.input),v=read(s.output)
  assert(time[0]===0&&time.every((t,j)=>!j||t>time[j-1]))
  assert(v.every(Number.isFinite))
  const n=v.length/time.length
  assert([3,4].includes(n))
  const delta=Math.max(...v.slice(0,n).map((x,i)=>Math.abs(v.at(i-n)-x)))
  assert(delta<.0001,target+' endpoint delta '+delta)
 }
 console.log(name,channels.size,'channels, loop endpoints OK')
}
const context={console,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},requestAnimationFrame(){},localStorage:{getItem(){},setItem(){}},AbortSignal}
const stub=()=>({dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},append(){},focus(){},querySelector:()=>stub(),offsetHeight:35,offsetWidth:90,clientWidth:600})
const els={}
context.document={getElementById:id=>els[id]??=stub(),createElement:stub,createElementNS:stub,addEventListener(){}}
const c=vm.createContext(context)
const run=x=>vm.runInContext(x,c)
run(fs.readFileSync('dist/studio.js','utf8'))
const sections=run('sections')
assert.equal(sections.length,10)
for(const s of sections){
 const a=g.nodes.find(n=>n.name==='Anchor_'+s.id)
 assert.deepEqual(a.translation,JSON.parse(run('JSON.stringify(anchorData.Anchor_'+s.id+'.translation)')))
 assert(g.nodes.some(n=>n.name===s.mesh&&s.match.test(n.name)))
 const html=run('panels.'+s.id+'()')
 assert(!html.includes('undefined'),s.id)
 if(s.id==='Contact'){
 const items=['mailto:sumitsurwase06@gmail.com','tel:9987422414','https://www.linkedin.com/in/sumit-surwase-9a331734b']
 const positions=items.map(t=>html.indexOf(t))
 assert(positions[0]>=0&&positions[1]>positions[0]&&positions[2]>positions[1]&&html.includes('Open email draft'))
 }
 if(s.id==='Resume')assert(!html.includes('download'))
 if(s.id==='DayNight'){
  run("PortfolioPanel('DayNight')")
  assert(run('settings.day && !selection'))
  run("PortfolioPanel('DayNight')")
  assert(run('!settings.day && !selection'))
 }else if(s.id!=='GitHub'){
  run("PortfolioPanel('"+s.id+"')")
  assert(!els.panel.hidden)
  run('closePanel()')
  assert(els.panel.hidden)
 }
}
for(const w of [290,320,360,390,448,520,640,770,900,1200]){
 els.stage.clientWidth=w
 const buttons=run('pins.map(p=>p.b)')
 buttons.forEach((btn,i)=>{btn.offsetWidth=sections[i].title.length*(w<480?7:8)+37;btn.offsetHeight=w<480?32:36})
 run('staticLabels()')
 buttons.forEach((btn,i)=>{
  assert(!btn.hidden,w+' '+sections[i].id)
  const x=parseFloat(btn.style.left),y=parseFloat(btn.style.top)
  assert(x>=btn.offsetWidth/2&&x<=w-btn.offsetWidth/2&&y>=btn.offsetHeight/2&&y<=w-btn.offsetHeight/2)
  for(const other of buttons.slice(0,i))assert(Math.abs(x-parseFloat(other.style.left))>=(btn.offsetWidth+other.offsetWidth)/2||Math.abs(y-parseFloat(other.style.top))>=btn.offsetHeight)
 })
}
assert(run('[...Object.values(skills).flat(),...Object.values(layers).flat()].every(t=>roles[t])'))
assert.equal(run('Object.keys(presets).length'),6)
for(const image of g.images)assert(g.bufferViews[image.bufferView].byteLength>0)
if(fs.existsSync('backup-studio/portfolio.glb')){
const old=fs.readFileSync('backup-studio/portfolio.glb'),original=JSON.parse(old.subarray(20,20+old.readUInt32LE(12)))
for(const node of original.nodes)assert(g.nodes.some(n=>n.name===node.name),node.name)
assert.equal(g.meshes.length,original.meshes.length+6)
}
for(const name of ['Window LED 0','Window LED 1','Window sky','Window buildings 0','Window buildings 1','Window lights'])assert(g.nodes.some(n=>n.name===name))
console.log('Ten targets, panel content, projected layout at ten widths, original node names and textures OK')
const githubHTML=run('GitHubPanel()')
assert(githubHTML.includes('href="https://github.com/sumitsurwase06-code"')&&githubHTML.includes('target="_blank"')&&!githubHTML.includes('HomeFix'))
assert.equal(githubHTML.split('<a ').length,2)
console.log('GitHub profile-only link OK')
// Exercise the same interpolation and light bindings used by the live controller.
class Vec {
 constructor(x=0,y=0,z=0){this.set(x,y,z)}
 set(x,y,z){Object.assign(this,{x,y,z});return this}
 clone(){return new Vec(this.x,this.y,this.z)}
 copy(q){return this.set(q.x,q.y,q.z)}
 add(q){return this.addScaledVector(q,1)}
 addScaledVector(q,k){return this.set(this.x+q.x*k,this.y+q.y*k,this.z+q.z*k)}
 normalize(){return this.copy(this.clone().addScaledVector(this,1/Math.hypot(this.x,this.y,this.z)-1))}
 lerpVectors(a,b,t){return this.copy(a).addScaledVector(b,t).addScaledVector(a,-t)}
}
const T={Vector3:Vec,MathUtils:{lerp:(a,b,t)=>a+(b-a)*t,smootherstep:t=>Math.min(1,t),damp:(a,b)=>b}}
const camera={position:new Vec(7,4,6),near:.1,top:2,bottom:-2,zoom:1,getWorldDirection:()=>new Vec(-.5,-.2,-.7),updateProjectionMatrix(){},lookAt(){},updateMatrixWorld(){}}
const controls={target:new Vec(),update(){},addEventListener(){},getAzimuthalAngle(){return .5}}
const targets=new Map(sections.map(s=>[s.id,{anchor:new Vec(),center:new Vec(1,1,1)}]))
const cam=run('CameraController')(T,camera,controls,targets)
for(const s of sections){
 cam.focus(s);cam.tick(.5);assert(camera.zoom>1)
 cam.tick(1);assert.equal(controls.enabled,false)
 cam.focus(null);cam.tick(2);assert.equal(controls.enabled,true);assert.equal(camera.zoom,1)
 assert(Math.abs(camera.position.x-7)<.0001)
}
class Color{set(v){this.v=v}copy(o){this.v=o.v}setRGB(){}}
class Lamp{constructor(){this.color=new Color();this.position=new Vec();this.target={position:new Vec()};this.shadow={mapSize:{set(){}},camera:{updateProjectionMatrix(){}}}}}
Object.assign(T,{Color,PointLight:Lamp,DirectionalLight:Lamp,HemisphereLight:Lamp})
const lights=[],materials=['Tube SUMIT','Violet.001','Editor','Frosted edge'].map(name=>({name,emissive:new Color(),emissiveIntensity:2}))
run('skyline=()=>()=>{}')
const env=run('EnvironmentController')(T,{add(...items){lights.push(...items)}},{traverseVisible(fn){materials.forEach(material=>fn({isMesh:true,material}))}},null,false)
const settings=run('settings')
for(const [primary,secondary] of Object.values(run('presets'))){
 Object.assign(settings,{primary,secondary,day:false});env(.1)
 assert.equal(materials[1].emissive.v,primary);assert.equal(materials[0].emissive.v,secondary)
 const night=lights[3].intensity;settings.day=true;env(.1);assert(lights[3].intensity<night)
}
settings.strips=0;settings.monitors=0;env(.1)
assert.equal(materials[3].emissiveIntensity,0);assert.equal(materials[2].emissiveIntensity,0)
console.log('Simulated camera return, day/night, six presets and emissive controls OK')
