import {Group,Vector3} from 'three'
import {animarEquipo as antes} from './archivo/brazos-base-16dic/pose-visor.js'
import {animarEquipo as ahora} from './pose-visor.js'
import {postura,impulso} from './secuencia-brazos.js'
const node=(parent,x=0,y=0,z=0)=>{const a=new Group();parent?.add(a);a.position.set(x,y,z);return a}
const torso=node(),head=node(torso),mount=node()
const limbs=[-1,1].map(s=>{
 const arm=node(torso,s*.802,1.528),fore=node(arm,0,-.8),hand=node(fore,0,-.718),thigh=node(null,s*.411,-.085)
 const thumb=node(hand,-s*.095,-.103,.153),end=node(thumb,0,-.139)
 const probes=[]
 const sample=(bone,y,r)=>probes.push({bone,y,r,p:new Vector3()})
 sample(hand,-.12,.135);sample(thumb,-.062,.07);sample(end,-.049,.063)
 const fingers=[.227,.282,.302,.272].map((len,j)=>{
  const finger=node(hand,s*.053,-.204-.019*Math.sin(j/3*Math.PI),(j-1.5)*.099)
  const mid=node(finger,0,-len*.43),tip=node(mid,0,-len*.29)
  sample(finger,-len*.215,.05);sample(mid,-len*.145,.047);sample(tip,-len*.14,.044)
  return {finger,mid,tip,j}
 })
 return {s,arm,fore,hand,thigh,probes,digits:{fingers,thumb,end}}
})
const m={torso,head,limbs},p=new Vector3(),last=new Vector3()

const actor={m}
function medir(fn){
 const n=12000,start=performance.now()
 for(let i=0;i<n;i++){
  const t=(i%120)/120
  torso.rotation.set(0,0,0);head.rotation.set(0,0,0)
  m.stepPhase=i*.16;m.motion=1;m.running=(i>>8)&1;m.poseTime=i/60
  for(const l of limbs){
   l.arm.rotation.set(.1+.42*Math.cos(m.stepPhase),0,l.s*.2)
   l.fore.rotation.set(-.42-.75*m.running,0,0)
   l.hand.rotation.set(0,0,0)
  }
  fn(actor,1+(Math.floor(i/120)%2),mount,0,0,0,postura(t),impulso(t),0,0,t)
 }
 return (performance.now()-start)*1000/n
}
const samples=[[],[]],fns=[antes,ahora]
for(let i=0;i<10;i++)for(let j=0;j<2;j++){
 const k=(i+j)%2,value=medir(fns[k])
 if(i>0)samples[k].push(value)
}
console.log('Mediana en microsegundos por pose, anterior y nueva',samples.map(s=>s.sort((a,b)=>a-b)[4]))
