import {postura,impulso} from './secuencia-brazos.js'
import {mezcla} from './mezcla.js'
import {restos,recargaVisual,hideReserve} from './restos.js'
import {separarBrazo} from './espacio-corporal.js'
import {modelos,coleccion,posarModelo} from './arsenal.js'
const outfits=inicial,actors=[],rack=new T.Group(),mount=new T.Group(),stage=new T.Group()
scene.add(stage);stage.add(rack,mount)
let parent=rack
const materials=new Map()
function mesh(g,c,x,y,z){
 if(!c.isMaterial&&!materials.has(c)){
  const satin=[0x637179,0x869296,0x53636b].includes(c),dark=c===0x151d22||c===0x0b1216
  materials.set(c,new T.MeshStandardMaterial({color:c,roughness:satin?.35:dark?.71:.48,metalness:satin?.44:dark?.09:.27}))
 }
 const o=new T.Mesh(g,c.isMaterial?c:materials.get(c));o.position.set(x,y,z);parent.add(o);return o
}
const parts=coleccion({
 group(x,y,z,p){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o},
 at(p,fn){const prev=parent;parent=p;try{fn()}finally{parent=prev}},
 B:(x,y,z,w,h,d,c,r)=>mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z),
 C:(x,y,z,r,h,c,n)=>mesh(new T.CylinderGeometry(r,r,h,n),c,x,y,z),
 lit:color=>new T.MeshBasicMaterial({color}),
 batchParts(p){
  const sets=new Map()
  for(const o of [...p.children]){
   if(!o.isMesh||o.material.map)continue
   o.updateMatrix();o.geometry.applyMatrix4(o.matrix)
   if(!sets.has(o.material))sets.set(o.material,[])
   sets.get(o.material).push(o.geometry);p.remove(o)
  }
  for(const [mat,gs] of sets){
   const flat=gs.map(g=>g.index?g.toNonIndexed():g)
   p.add(new T.Mesh(mergeGeometries(flat),mat))
   for(const g of new Set([...gs,...flat]))g.dispose()
  }
 }
},rack)
const anchors=parts.map(o=>o&&new T.Box3().setFromObject(o).getCenter(vec()))
const sizes=parts.map(o=>o&&new T.Box3().setFromObject(o).getSize(vec()))
let transition=0,selected=1,person=false,id=0,detail=false,spin=false,angle=1.07,pitch=.23,zoom=1,dirty=true,paused=false,drag,t=0,last=0,changed=true
const pivot=vec(),cards=[],aim=vec(),direction=vec()
function view(center,span,ratio,yaw,tilt){
 Object.assign(camera,{top:span*.5,bottom:-span*.5,left:-span*ratio*.5,right:span*ratio*.5})
 direction.set(-sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
 camera.position.copy(center).addScaledVector(direction,18);camera.lookAt(center);camera.updateProjectionMatrix()
}
renderer.setDrawingBufferSize(360,156,1)
for(let i=1;i<parts.length;i++){
 const def=modelos[i],b=document.createElement('button')
 b.className='card';b.innerHTML='<canvas width="360" height="156"></canvas><div><small>'+def.clase+'</small><strong>'+def.nombre+'</strong></div>'
 b.onclick=()=>choose(i);$('cards').append(b);cards[i]=b
 parts.forEach((o,j)=>{if(o)o.visible=j===i})
 view(anchors[i],Math.max(sizes[i].y*1.17,sizes[i].z*.5),360/156,1.34,.14)
 renderer.render(scene,camera);b.firstChild.getContext('2d').drawImage(canvas,0,0)
}
let elapsed=0,loop=true,action=0,swapped=false
const restPose=Array.from({length:2},()=>[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()])
const timeBar=$('progress'),rate=$('rate')
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const flash=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffe6aa}))
const sound=mezcla(/* AUDIO */),fx=restos(scene,sound)
mount.add(flash)
flash.visible=false
const seek=$('seek')
let scrub=null
seek.oninput=()=>{
 if(!paused)$('pause').click()
 scrub=Number(seek.value)/1000
 fx.clear()
 changed=dirty=true
}
function restart(){
 scrub=null
 seek.hidden=action!==3
 elapsed=0;swapped=false;changed=dirty=true
 if(paused)$('pause').click()
}
$('again').onclick=restart
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop)}
function choose(n,internal=false){
 if(!internal&&person&&n!==selected){
  restart();sound('equip',0,n)
  if(action===2||action===3)transition=0
 }
 if(person&&selected!==n&&!internal&&action!==2&&action!==3)transition=1
 selected=n;const def=modelos[n]
 document.body.style.setProperty('--accent',n===1?'#ff8b54':'#80dfcc')
 $('kind').textContent=def.clase;$('name').textContent=def.nombre
 $('counter').innerHTML='0'+n+' <span>/ 0'+(parts.length-1)+'</span>'
 for(let j=1;j<parts.length;j++){
  cards[j].setAttribute('aria-pressed',j===n);parts[j].visible=j===n
  ;if(!person)parts[j].scale.setScalar(.405)
  ;(person?mount:rack).add(parts[j])
 }
 dirty=changed=true
}
function showCharacter(){
 fx.clear();flash.visible=false
 for(const part of parts)if(part){const prop=part.userData.insert;prop.visible=true;prop.position.y=prop.userData.base}
 for(const a of actors)if(a){hideReserve(a.m);a.root.visible=false}
 if(person){
  if(!actors[id]){
   const actor=create(profiles[id],id);actors[id]=actor
   actor.root.scale.multiplyScalar(.32)
  }
  actors[id].root.visible=true
 }
 mount.visible=person;rack.visible=!person
 document.body.classList.toggle('person',person);$('actors').hidden=!person
 Array.from($('mode').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(person)))
 choose(selected)
}
function rotate(on){spin=on;$('auto').setAttribute('aria-pressed',spin);dirty=true}
function reset(){rotate(false);angle=person?(selected===1?-.92:.78):1.07;pitch=person?.085:.23;zoom=1;dirty=true}
Array.from($('mode').children).forEach((b,i)=>b.onclick=()=>{person=!!i;showCharacter();reset()})
$('who').onchange=e=>{id=e.target.selectedIndex;showCharacter()}
$('stance').onchange=()=>{action=[0,7,8,1,2,3,4,5,6][$('stance').selectedIndex];transition=0;restart()}
$('motion').onchange=()=>{if(paused)$('pause').click();dirty=true}
$('detail').onclick=()=>{detail=!detail;$('detail').setAttribute('aria-pressed',detail);zoom=1;dirty=true}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Reanudar':'Pausa');dirty=true}
$('auto').onclick=()=>rotate(!spin)
$('home').onclick=reset
$('side').onclick=()=>{rotate(false);angle=person&&selected===1?-pi/2:pi/2;pitch=0}
function magnify(mult){zoom=T.MathUtils.clamp(zoom*mult,.55,3.8);dirty=true}
$('in').onclick=()=>magnify(1.2);$('out').onclick=()=>magnify(1/1.2)
function cycle(d){choose(1+(selected-1+d+parts.length-1)%(parts.length-1))}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1)
canvas.onpointerdown=e=>{rotate(false);drag=[e.clientX,e.clientY,angle,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;angle=drag[2]+(e.clientX-drag[0])*.009;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.008,-1.47,1.47);dirty=true}
canvas.onpointercancel=canvas.onpointerup=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0017))}
onkeydown=e=>{if(e.target.tagName==='SELECT'||e.target===seek)return
 if(e.key==='ArrowRight')cycle(1)
 if(e.key==='ArrowLeft')cycle(-1)
 if(e.key==='Escape')reset()
 if(e.key===' '&&person&&e.target.tagName!=='BUTTON'){e.preventDefault();$('pause').click()}
}
function resize(){renderer.setDrawingBufferSize(canvas.clientWidth,canvas.clientHeight,devicePixelRatio);dirty=true}
new ResizeObserver(resize).observe(canvas)
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(document.hidden)return
 if(renderer.getPixelRatio()!==devicePixelRatio)resize()
 if(!dirty&&!spin&&(!person||paused))return
 if(spin)angle+=dt*.48
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h
 let span
 if(person){
  const a=actors[id]
  if(!paused||changed){
   const delta=paused?0:dt*Number(rate.value)
   t+=delta
   a.pose(delta,$('motion').selectedIndex,t)
   const duration=action===6?1.5:action===3?(selected===1?1.85:2.24):action===2?(selected===1?1.55:1.9):action>=4&&action<=6?1.12:3
   const seeking=scrub!==null
   if(scrub!==null){elapsed=scrub*duration;scrub=null}else elapsed+=delta
   if(!paused&&elapsed>=duration){
    if(loop){elapsed%=duration;swapped=false}
    else{elapsed=duration;if(!paused)$('pause').click()}
   }
   const x=elapsed/duration,previous=(elapsed-delta)/duration
   if(action===3)seek.value=Math.round(x*1000)
   timeBar.style.transform='scaleX('+x+')'
   if(action===6&&x>=.5&&!swapped){swapped=true;choose(3-selected,true)}
   const long=selected===2
   transition=Math.max(0,transition-delta*(long?2.55:3.25))
   const target=action===1?1:action===8?.68:action===2?smooth(0,.27,x)*(1-smooth(.69,.98,x)):0
   a.ready=T.MathUtils.damp(a.ready??0,target,14,delta)
   a.alertness=T.MathUtils.damp(a.alertness??0,action===7?1:0,9,delta)
   a.intensity=T.MathUtils.damp(a.intensity??0,action===8||action===2?1:0,11,delta)
   const charge=action===3?postura(x):0
   const pulse=action===3?impulso(x):0
   let kick=0,light=0,shotNow=false
   if(action===2){
    for(let i=0;i<(long?3:1);i++){
     const age=elapsed-duration*(long?.34+i*.103:.4)
     if(age>=0&&age<delta)shotNow=true
     if(age>=0){
      kick+=Math.sin(Math.min(1,age/(long?.08:.11))*pi*.5)*Math.exp(-age*(long?13:9))*2.2
      light=Math.max(light,1-age/.082)
     }
    }
   }
   let draw=transition
   if(action===4)draw=1-smooth(.04,.65,x)+(loop?smooth(.78,1,x):0)
   if(action===5)draw=smooth(.04,.65,x)-(loop?smooth(.78,1,x):0)
   if(action===6)draw=smooth(.08,.48,x)*(1-smooth(.52,.92,x))
   const release=smooth(.76,1,draw)
   mount.visible=draw<.999
   if(release>0)for(let i=0;i<2;i++){
    const l=a.m.limbs[i],r=restPose[i]
    r[0].copy(l.arm.quaternion);r[1].copy(l.fore.quaternion);r[2].copy(l.hand.quaternion)
   }
   if(seeking&&action===3&&x>=.2){
    // Reconstruir la salida en su pose original al arrastrar, sin repetir audio.
    posarModelo(a,selected,mount,a.ready,0,0,postura(.2),0,a.alertness,a.intensity,.2)
    recargaVisual(parts[selected].userData.insert,.2,0,mount,selected,0,fx,()=>{})
    for(let age=(x-.2)*duration;age>0;age-=1/120)fx.tick(Math.min(age,1/120),true)
    a.pose(0,$('motion').selectedIndex,t)
   }
   posarModelo(a,selected,mount,a.ready,draw,kick,charge,pulse,a.alertness,a.intensity,action===3?x:0)
   if(release>0)for(let i=0;i<2;i++){
    const l=a.m.limbs[i],r=restPose[i]
    l.arm.quaternion.slerp(r[0],release);l.fore.quaternion.slerp(r[1],release);l.hand.quaternion.slerp(r[2],release)
    separarBrazo(a.m,l)
   }
   parts[selected].scale.setScalar(.405*(1-smooth(.43,.76,draw)))
   flash.visible=light>0
   if(flash.visible){
    flash.position.set(0,.097,long?.405:.268)
    flash.scale.set(.052*light,.055*light,.126*light)
   }
   const insert=parts[selected].userData.insert
   recargaVisual(insert,action===3?x:0,previous,mount,selected,0,fx,sound,a)
   if(shotNow){sound(modelos[selected].sonido);fx.emit(mount,selected,0)}
   if(action>=4&&action<=6&&previous<.5&&x>=.5)sound('equip',0,selected)
   if(delta&&Math.floor(a.m.stepPhase/pi)!==a.lastStep){
    if(a.lastStep!==undefined&&a.m.motion>.3)sound('step',0,.67)
    a.lastStep=Math.floor(a.m.stepPhase/pi)
   }
   fx.tick(delta);sound.tick()

  }
  if(detail){
   aim.set(.075,.84+.51*(a.ready||0)+.23*(a.alertness||0)+(selected===2?.14:0),.24)
   span=Math.max(1.58,1.72/ratio)
  }else{
   aim.set(0,1.015,.08);span=Math.max(w<=850?3.23:2.7,2.1/ratio)
  }
 }else{
  aim.copy(anchors[selected])
  const s=sizes[selected]
  span=Math.max(s.y*1.96,s.z*1.48/ratio,s.z*(.7+Math.abs(sin(pitch))*.78))
 }
 span/=zoom
 view(aim,span,ratio,angle,pitch)
 const offset=(person?(w<=850?-25:0):Math.min(14,h*.025))*span/h
 camera.top+=offset;camera.bottom+=offset;camera.updateProjectionMatrix()
 renderer.render(scene,camera);dirty=changed=false
}
showCharacter();resize();requestAnimationFrame(frame)

// El menú nativo de algunos navegadores de Mac ignora el fondo de las opciones.
// Para el puntero se dibuja la lista en el visor. El teclado conserva el select.
const choices=document.createElement('div')
choices.id='choices';choices.hidden=true
document.body.append(choices)
function closeChoices(){choices.hidden=true}
document.addEventListener('pointerdown',e=>{if(!choices.contains(e.target))closeChoices()},true)
window.addEventListener('blur',closeChoices)
window.addEventListener('resize',closeChoices)
document.addEventListener('keydown',e=>{
 if(choices.hidden)return
 closeChoices()
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation()}
},true)
for(const field of document.querySelectorAll('select')){
 field.addEventListener('mousedown',e=>{
  if(e.button!==0)return
  e.preventDefault();field.focus()
  choices.replaceChildren()
  let group=''
  for(const opt of field.options){
   const label=opt.parentElement.label||''
   if(label&&label!==group){
    group=label
    const title=document.createElement('div');title.textContent=label;choices.append(title)
   }
   const item=document.createElement('button')
   item.textContent=opt.text;item.tabIndex=-1
   item.setAttribute('aria-pressed',String(opt.selected))
   item.onclick=()=>{
    closeChoices();field.focus()
    if(field.selectedIndex===opt.index)return
    field.selectedIndex=opt.index
    field.dispatchEvent(new Event('change',{bubbles:true}))
   }
   choices.append(item)
  }
  const r=field.getBoundingClientRect(),above=r.top>innerHeight/2
  choices.hidden=false
  choices.style.maxHeight=Math.max(50,(above?r.top:innerHeight-r.bottom)-14)+'px'
  choices.style.left=Math.max(6,Math.min(r.left,innerWidth-choices.offsetWidth-6))+'px'
  choices.style.top=(above?r.top-choices.offsetHeight-5:r.bottom+5)+'px'
  choices.scrollTop=0
 })
}
