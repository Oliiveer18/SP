import {postura,impulso} from './secuencia-brazos.js'
import {Group,Vector3,MathUtils} from 'three'
import {origenFunda,giroFunda} from './funda.js'
import {Quaternion,Euler} from 'three'
const inv=new Quaternion().setFromEuler(new Euler(.04,-.64,.08,'YXZ')).invert()
const base=origenFunda.clone();base.y-=.118
const v=new Vector3()
function distance(x,y,z){return Math.hypot(Math.max(0,x),Math.max(0,y),Math.max(0,z))+Math.min(0,Math.max(x,y,z))}
import {animarEquipo} from './pose-visor.js'
import assert from 'node:assert/strict'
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
for(const model of [1,2]){
 const bones=limbs.flatMap(l=>[l.arm,l.fore,l.hand,l.digits.fingers[2].mid])
 const prior=bones.map(()=>new Quaternion()),peak=bones.map(()=>0),when=peak.slice()
 const bends=[0,0,0,0,0,0,0,0]
 let edge=10,hit,spare=10,clip
 let digitsGap=10,crossing,gap=10,closest,min=10,worst,max=0,at,drift=0
 for(const game of [false,true,"compartida"])for(const speed of [0,1,2])for(const phase of [0,1.57,3.14,4.71])for(let i=0;i<=480;i++){
  const x=i/480,r=(a,b)=>MathUtils.smoothstep(x,a,b)
  torso.rotation.set(0,0,0);head.rotation.set(0,0,0)
  m.stepPhase=x*16+phase;m.poseTime=x*2;m.motion=Number(speed>0);m.running=Number(speed===2)
  for(const l of limbs){
   for(const a of l.probes)a.bone.rotation.set(0,0,0)
   l.arm.rotation.set(.1+.42*m.motion*Math.cos(x*16+phase),0,l.s*.2);l.fore.rotation.set(-.42-.75*m.running,0,0);l.hand.rotation.set(0,0,0)
  }
  const c=game==="compartida"?postura(x):game?r(0,.2)*(1-r(.77,1)):r(.03,.32)*(1-r(.7,.98))
  animarEquipo({m},model,mount,0,0,0,c,impulso(x),0,0,x)
  bones.forEach((b,k)=>{
   bends[k]=Math.max(bends[k],Math.hypot(b.quaternion.x,b.quaternion.z))
   const angle=prior[k].angleTo(b.quaternion)
   if(x>.63&&angle>peak[k]){peak[k]=angle;when[k]=[x,speed,game]}
   prior[k].copy(b.quaternion)
  })
  const {fore,hand}=limbs[0]
  torso.updateMatrixWorld(true)
  for(const l of limbs)for(const a of l.probes)a.p.set(0,a.y,0).applyMatrix4(a.bone.matrixWorld)
  for(const a of limbs[0].probes)for(const b of limbs[1].probes){
   const space=a.p.distanceTo(b.p)-a.r-b.r
   if(space<digitsGap){digitsGap=space;crossing=[x,limbs[0].probes.indexOf(a),limbs[1].probes.indexOf(b)]}
  }
  for(const [j,a] of limbs[0].probes.entries()){
   torso.worldToLocal(v.copy(a.p)).sub(base).applyQuaternion(inv)
   const d=distance(Math.abs(v.x)-.16,Math.abs(v.y)-.13,Math.abs(v.z+.102)-.263)-a.r
   if(d<edge){edge=d;hit=[x,speed,j,...v.toArray()]}
   if(x<.42){
    const moving=x>.3
    torso.worldToLocal(v.copy(a.p)).sub(moving?m.carry.position:origenFunda).applyQuaternion(new Quaternion().copy(moving?m.carry.quaternion:giroFunda).invert())
    const b=distance(Math.abs(v.x)-.106,Math.abs(v.y-.09)-(model===2?.27:.11),Math.abs(v.z)-.13)-a.r
    if(b<spare){spare=b;clip=[x,speed,j,...v.toArray()]}
   }
  }
  const centers=limbs.map(l=>torso.worldToLocal(l.hand.localToWorld(new Vector3(0,-.15,0))))
  const dist=centers[0].distanceTo(centers[1])
  if(dist<gap){gap=dist;closest=[x,speed,game,phase]}
  for(const segment of limbs)for(let k=0;k<=24;k++){
   p.set(0,-.718*k/24,0);torso.worldToLocal(segment.fore.localToWorld(p))
   const d=Math.hypot(p.x/1.065,p.z/.755)-1
   if(d<min){min=d;worst=[segment.s,speed,x,k,game,...p.toArray()]}
  }
  torso.worldToLocal(hand.getWorldPosition(p))
  if(i&&p.distanceTo(last)>max){max=p.distanceTo(last);at=[speed,x,game]}
  last.copy(p)
  if(x>=.325&&x<=.6){
   p.set(-.145,-.028-(model===2?.035*r(.325,.6):.155*r(.46,.595)),-.203).addScaledVector(new Vector3(-.158,.227,-.055),1-r(.422,.54)).addScaledVector(new Vector3(-.043,0,0),model===1?r(.422,.54):0).applyQuaternion(m.carry.quaternion).add(m.carry.position)
   drift=Math.max(drift,p.distanceTo(last))
  }
 }
 // A 480 intervalos por ciclo, limitar también la velocidad de giro de las articulaciones.
 for(const [k,angle] of peak.entries())assert(angle<.045,JSON.stringify({model,k,angle,at:when[k]}))
 for(const i of [0,4]){
  assert(bends[i]<Math.sin(53*Math.PI/180))
  assert(bends[i+1]<Math.sin(78*Math.PI/180))
  assert(bends[i+2]<=Math.sin(41*Math.PI/180)+1e-6)
 }
 assert(edge>0&&spare>0,JSON.stringify({model,edge,hit,spare,clip}))
 assert(digitsGap>0,JSON.stringify({model,digitsGap,crossing}))
 assert(gap>.395,JSON.stringify({model,gap,closest}))
 assert(min>0,JSON.stringify({model,min,worst}))
 assert(max<.05,JSON.stringify({model,max,at}))
 assert(drift<.001,'La mano se separa del objeto durante el recorrido')
 console.log('OK · modelo',model,'· 4 fases de paso, 481 muestras por ciclo, antebrazos, palmas y contacto')
}
