import {catalogo,inicial,montar} from './accesorios.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {gait,mix,step,pelvis} from './paso-barrio.mjs'
const $=s=>document.getElementById(s),pi=Math.PI,{sin,cos}=Math,vec=(...a)=>new T.Vector3(...a),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
const lamp=(x,y,z,c,i)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
scene.add(new T.HemisphereLight(0xfff6eb,0xb6b8cf,1.25));lamp(-4,7,4,0xffeddb,2.39);lamp(5,2,2,0xa8dfff,.74);lamp(2,4,-4,0xffc477,3)
/* LUZ */
const sharedCloth=new Map(),sharedPaint=new Map()
const profiles=[
 {name:'NICO',role:'ORIGINAL',beard:.993,eyes:.142,tilt:.082,jaw:1,width:1,pace:1},
 {name:'RAFA',role:'A / TALLER SUR',tan:0xa75b38,tomato:0x27625e,burnt:0x153739,coral:0xdf752e,slate:0x48524f,pants:0x303a3b,teal:0x754028,honey:0xf7a641,beard:1,eyes:.151,tilt:.034,jaw:1.057,width:1.108,pace:.93},
 {name:'DARÍO',role:'B / CANCHA',tan:0x753e29,tomato:0x8e2630,burnt:0x46152a,coral:0xffae56,slate:0x526179,pants:0x1e2b43,teal:0x9e2b2a,honey:0xffd789,beard:.28,eyes:.148,tilt:.118,jaw:.984,width:1.04,pace:1.065},
 {name:'VEGA',role:'C / RADIO 91.3',tan:0xce8056,tomato:0x594467,burnt:0x35283f,coral:0xe79172,slate:0x756861,pants:0x544e4c,teal:0x524460,honey:0xe8a669,beard:0,eyes:.151,tilt:.154,jaw:.954,width:.928,pace:1.025}]
function create(look,id){
 const items={}
 let clock=0,speed=0,phase=0
 /* MODELO */
 const m=heroModel
 const star=new T.Group();parent=star
 for(let j=0;j<4;j++)B(0,-.508,.332,.021,.194,.017,0xc1cccd,.006).rotation.z=j*pi/4
 S(0,-.508,.352,.039,.039,.016,0x0d817c);bake(star)
 const gear=montar(items,star)
 m.chain=gear.mount
 gear.apply(outfits[id])
 m.pivot.scale.y=[1,.966,1.066,.952][id]
 m.head.scale.y/=m.pivot.scale.y
 m.body.scale.z=[1,1.086,.963,.955][id]
 shadow(m.pivot).position.y=.016
 const ao=shadow(m.pivot);ao.position.y=.008;ao.scale.set(1.13,1.78,1);ao.material.opacity=.82
 m.body.scale.x=look.width
 m.head.scale.x/=look.width
 return {root:m.pivot,equip:gear.apply,pose(dt,want,t){
  clock+=dt;speed+=(want-speed)*(1-Math.exp(-dt*(want>speed?10:8)))
  const g=gait(speed)
  phase+=dt*2*pi*g.hz*look.pace*(1+.013*sin(t*1.72+id))
  m.stepPhase=phase;m.poseTime=clock;m.motion=g.motion;m.running=g.run
  locomotion(m);personality(m,dt,0)
  if(id){
   const rest=1-Math.min(1,speed),u=t*.77+id*2.7
   const settle=rest*.074*Math.tanh(sin(u)*2.1)
   m.torso.rotation.z+=settle*.41;m.head.rotation.z-=settle*.3
   m.head.rotation.y+=rest*.19*sin(u*.81)*Math.pow(.5+.5*cos(u*.92),2)
   for(let limb of m.limbs)limb.arm.rotation.z+=limb.s*(id===1?.066:.018)+settle*.36
  }
 }}
}
const cast=[],outfits=inicial.map(p=>p.slice()),storageKey='la13.reparto.equipo.1'
try{
 const saved=JSON.parse(localStorage.getItem(storageKey))
 outfits.forEach((pair,i)=>Object.values(catalogo).forEach((list,j)=>{
  if(list.some(([key])=>key===saved?.[i]?.[j]))pair[j]=saved[i][j]
 }))
}catch{}
const actorSelect=$('persona')
function sync(){
 const id=+actorSelect.value
 for(const [j,key] of ['cadena','reloj'].entries())$(key).value=outfits[id][j]
}
function apply(){
 const i=+actorSelect.value
 outfits[i]=[$('cadena').value,$('reloj').value]
 cast[i]?.equip(outfits[i]);dirty=true
 try{localStorage.setItem(storageKey,JSON.stringify(outfits))}catch{}
}
for(const [key,list] of Object.entries(catalogo)){
 for(const [id,name] of list)$(key).add(new Option(name,id))
 $(key).onchange=apply
}
profiles.forEach(({name},i)=>actorSelect.add(new Option(name,i)))
actorSelect.onchange=()=>{if(selection&&+actorSelect.value)selection=+actorSelect.value;sync();layout()}
$('restore').onclick=()=>{const i=+actorSelect.value;outfits[i]=inicial[i].slice();sync();apply()}
sync()
let selection=innerWidth<850?1:0,crop=0,turn=0,desired=0,mode=0,paused=false,dirty=true,last=0,time=0,ids=[]
function buttons(name,active){[...$(name).children].forEach((el,i)=>el.setAttribute('aria-pressed',i===active))}
function layout(){
 ids=selection?[0,selection]:[0,1,2,3]
 const w=canvas.clientWidth,h=canvas.clientHeight,r=w/h
 renderer.setDrawingBufferSize(w,h,devicePixelRatio)
 const span=Math.max([8.47,3.85,2.5,4.62][crop],[3.72,2.3,2.35,3.19][crop]*ids.length/r),width=r*span
 const center=[3.3,5.04,.72,2.97][crop]-span*Math.min(.087,31/h)
 Object.assign(camera,{left:-width/2,right:width/2,top:span/2,bottom:-span/2})
 camera.position.set(0,center+.83,20);camera.lookAt(0,center,0);camera.updateProjectionMatrix()
 $('labels').innerHTML=ids.map(i=>'<article><small>'+profiles[i].role+'</small><strong>'+profiles[i].name+'</strong></article>').join('')
 cast.forEach(({root},i)=>{root.visible=ids.includes(i);root.position.x=width*((ids.indexOf(i)+.5)/ids.length-.5)})
 buttons('cast',selection);buttons('crop',crop);buttons('move',paused?3:mode);dirty=true
}
for(const name of ['cast','crop','angle','move'])Array.from($(name).children).forEach((b,i)=>b.onclick=()=>{
 if(name==='cast'){selection=i;actorSelect.value=i;sync()}
 if(name==='crop')crop=i
 if(name==='angle'){desired=[0,.68,pi/2,pi][i];buttons(name,i)}
 if(name==='move'){if(i===3)paused=!paused;else{mode=i;paused=false}}
 layout()
})
let start
canvas.onpointerdown=e=>{start=[e.clientX,turn];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(start){desired=turn=start[1]+(e.clientX-start[0])*.012;dirty=true;buttons('angle',-1)}}
canvas.onpointerup=canvas.onpointercancel=()=>start=null
function frame(t){
 requestAnimationFrame(frame)
 const dt=Math.min(.06,(t-last)*.001);last=t
 if(!dirty&&paused&&Math.abs(desired-turn)<.0001)return
 if(!paused)time+=dt
 turn+=(desired-turn)*(1-Math.exp(-dt*12))
 for(let i of ids){const actor=cast[i];actor.root.rotation.y=turn;if(!paused)actor.pose(dt,mode,time)}
 renderer.render(scene,camera);dirty=false
}
async function boot(){
 for(let i=0;i<4;i++){
  $('loading').textContent='Preparando a '+profiles[i].name+' · '+(i+1)+' / 4'
  await new Promise(resolve=>requestAnimationFrame(resolve))
  const actor=create(profiles[i],i);actor.pose(0,0,0);cast.push(actor)
 }
 $('loading').hidden=true;buttons('angle',0);actorSelect.value=selection;sync();layout();onresize=layout;requestAnimationFrame(frame)
}
boot()
