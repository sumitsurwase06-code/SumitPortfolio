const el=id=>document.getElementById(id)
const settings={...defaults}, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const studio=el('studio'),stage=el('stage'),menu=el('menu'),panel=el('panel'),content=el('content')
let selection=null,live=false,api=null,lastFocus,auto=false,headers=true
const paths={
 reset:'M4 10a8 8 0 1 1 2 8 M4 4v6h6',
 tags:'M3 4h10l8 8-9 9-9-9Z M8 8h.2',
 orbit:'M3 12a9 5 0 1 0 18 0a9 5 0 1 0-18 0 M12 4v16 M18 8l3 4 2-4',
 lights:'M9 17h6m-5 4h4M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
}
function StudioControls(){
 const items={reset:'Reset camera',tags:'Toggle labels',orbit:'Auto-orbit',lights:'Lighting settings',full:'Full screen'}
 if(!document.fullscreenEnabled)delete items.full
 el('dock').innerHTML=Object.entries(items).map(([key,name])=>'<button id="'+key+'" aria-label="'+name+'" title="'+name+'"><svg viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg></button>').join('')
 el('orbit').disabled=true
 el('tags').setAttribute('aria-pressed','true')
 el('tags').onclick=()=>{headers=!headers;el('tags').setAttribute('aria-pressed',headers);studio.classList.toggle('quiet',!headers);el('labels').inert=!headers}
 el('lights').onclick=()=>PortfolioPanel('Lighting')
 el('orbit').onclick=()=>setOrbit(!auto)
 el('brand').onclick=el('reset').onclick=()=>{setOrbit(false);api?.reset();toggleMenu(false)}
 if(items.full)el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('hint').textContent='Fullscreen unavailable'}}
}
function setOrbit(value){auto=value;el('orbit').setAttribute('aria-pressed',value)}
function toggleMenu(state){menu.hidden=!state;el('menuButton').setAttribute('aria-expanded',state);if(state)menu.querySelector('button').focus()}
function PortfolioPanel(id){
 if(id==='DayNight'){
  settings.day=!settings.day
  if(!live)el('still').src=settings.day?'day.png':'room.png'
  studio.classList.toggle('daylight',settings.day)
  if(!menu.hidden){toggleMenu(false);el('menuButton').focus()}
  for(const b of [pins.find(({b})=>b.dataset.open==='DayNight')?.b,menu.querySelector('[data-open="DayNight"]')]){
   if(b)b.setAttribute('aria-pressed',String(settings.day))
  }
  return
 }
 const next=sections.find(s=>s.id===id)
 if(!selection)lastFocus=menu.hidden?document.activeElement:el('menuButton')
 toggleMenu(false)
 selection=next
 panel.hidden=false;studio.classList.add('open');studio.inert=true
 el('title').textContent=next.title
 content.innerHTML=panels[id]()
 el('scroll').scrollTop=0
 el('close').focus({preventScroll:true})

 if(id==='About'&&!live)el('still').src='hello.png'
 else el('still').src=settings.day?'day.png':'room.png'
 api?.focus(next)
}
function closePanel(){
 selection=null;panel.hidden=true;studio.inert=false;studio.classList.remove('open')
 el('still').src=settings.day?'day.png':'room.png';api?.focus(null)
 ;(lastFocus?.offsetWidth?lastFocus:el('menuButton')).focus({preventScroll:true})
}
function refreshPanel(selector){
 content.innerHTML=panels[selection.id]()
 content.querySelector(selector)?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!menu.hidden&&!menu.contains(e.target)&&!el('menuButton').contains(e.target))toggleMenu(false)
 if(!b)return
 const d=b.dataset
 if(d.open)PortfolioPanel(d.open)
 if(d.filter){content.innerHTML=SkillsPanel(d.filter);content.querySelector('[aria-pressed=true]').focus()}
 if(d.tech){
  b.closest('section').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))
  b.parentElement.nextElementSibling.textContent=roles[d.tech]
 }
 if(d.room){settings.primary=settings.secondary=d.room;refreshPanel('[data-room="'+d.room+'"]')}
 if(d.preset){[settings.primary,settings.secondary]=presets[d.preset];refreshPanel('[data-preset="'+d.preset+'"]')}
 if(d.day){settings.day=d.day==='1';refreshPanel('[aria-pressed=true]')}
 if(b.id==='defaults'){Object.assign(settings,defaults,{day:settings.day});refreshPanel('#defaults')}
})
content.oninput=e=>{const k=e.target.dataset.light;if(k)settings[k]=e.target.type==='range'?+e.target.value:e.target.value}
content.onsubmit=e=>{
 e.preventDefault()
 const f=new FormData(e.target)
 location.href='mailto:'+profile.email+'?subject='+encodeURIComponent(f.get('subject'))+'&body='+encodeURIComponent(f.get('message')+'\n\n'+f.get('sender')+' · '+f.get('email'))
}
el('close').onclick=el('back').onclick=closePanel
el('menuButton').onclick=()=>toggleMenu(menu.hidden)
menu.innerHTML=sections.map(s=>go(s.id,s.title)).join('')
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(selection)closePanel();else{toggleMenu(false);el('menuButton').focus()}}
 if(e.key==='Tab'&&(selection||!menu.hidden)){
  const nodes=[...(selection?panel:menu).querySelectorAll('button,a,summary,input,textarea,iframe')].filter(n=>n.offsetWidth)
  if(document.activeElement===nodes[e.shiftKey?0:nodes.length-1]){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()}
 }
})
function InteractiveHotspot(s){
 const b=document.createElement('button');b.className='hot';b.dataset.open=s.id;b.textContent=s.title
 el('labels').append(b)
 b.onpointerenter=()=>api?.highlight(s.id);b.onpointerleave=()=>api?.highlight(null)
 return {b}
}
const pins=sections.map(InteractiveHotspot)
// Project each badge onto its object, moving only enough to clear nearby badges.
const shifts={About:[0,-1],Projects:[.5,-1],Skills:[0,-1],Stack:[-.45,0],Education:[-.45,-.3],GitHub:[.45,0],Resume:[-.35,1],Contact:[.3,1],Lighting:[.4,.65],DayNight:[0,0]}
function arrange(points){
 const w=stage.clientWidth,h=stage.clientHeight||w
 if(!w||selection)return
 const boxes=[],gap=5
 for(const [i,{b}] of pins.entries()){
  const p=points[i]
  b.hidden=!p||p.x<0||p.x>1||p.y<0||p.y>1
  if(b.hidden)continue
  const a=b.offsetWidth/2,d=b.offsetHeight/2
  const [dx,dy]=shifts[sections[i].id]
  const x0=p.x*w+dx*a*2,y0=p.y*h+dy*d*2
  const left=a+4,right=w-left,top=d+(h>450?64:4),bottom=h-d-(h>450?76:4)
  const xs=[x0],ys=[y0]
  for(const t of boxes){
   xs.push(t.x-t.a-a-gap,t.x+t.a+a+gap)
   ys.push(t.y-t.d-d-gap,t.y+t.d+d+gap)
  }
  let best,score=Infinity
  for(const u of xs)for(const v of ys){
   const x=Math.min(right,Math.max(left,u)),y=Math.min(bottom,Math.max(top,v))
   const cost=(x-x0)**2+(y-y0)**2
   if(cost>=score||boxes.some(t=>Math.abs(x-t.x)<a+t.a+gap-.01&&Math.abs(y-t.y)<d+t.d+gap-.01))continue
   best={x,y,a,d};score=cost
  }
  if(!best){b.hidden=true;continue}
  boxes.push(best)
  b.style.left=best.x+'px';b.style.top=best.y+'px'
 }
}
function staticLabels(){
 if(!live)arrange(sections.map(s=>{
  const [x,y,z]=anchorData['Anchor_'+s.id].translation.map((v,i)=>v-[7.56,4.612,6.96][i])
  const w=stage.clientWidth,h=stage.clientHeight||w,d=Math.min(w,h)
  return {x:.5+d/w*(.7957*x-.6057*z)/4.225,y:.5-d/h*(-.1955*x+.9465*y-.2568*z)/4.225}
 }))
}
function LoadingScreen(message){
 el('hint').textContent=message
 if(el('progress'))el('progress').textContent=message
}
function revealRoom(){
 const welcome=el('welcome')
 if(!welcome||welcome.classList.contains('leaving'))return
 welcome.classList.add('leaving')
 studio.inert=!!selection
 setTimeout(()=>welcome.remove(),650)
}
function fallback(){
 live=false;api=null;studio.classList.remove('live');el('viewport').replaceChildren();el('orbit').disabled=true
 LoadingScreen('Still view · Choose a label or Explore');staticLabels()
}
StudioControls();staticLabels()
new ResizeObserver(staticLabels).observe(stage)
requestAnimationFrame(()=>{
 const minimum=new Promise(resolve=>setTimeout(resolve,reduced?0:2400))
 const timeout=setTimeout(()=>{if(!live)fallback();revealRoom()},15000)
 const ready=RoomScene().then(controller=>{
 api=controller;live=true;studio.classList.add('live');el('orbit').disabled=reduced
 LoadingScreen('Drag to orbit · Scroll or pinch to zoom')
 if(selection){api.focus(selection);if(['Lighting','DayNight'].includes(selection.id))refreshPanel('button')}
 }).catch(error=>{console.error(error);fallback()})
 Promise.all([minimum,ready]).then(()=>{clearTimeout(timeout);revealRoom()})
})
