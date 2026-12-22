import {Group,Vector3} from 'three'
import {animarEquipo} from './pose-visor.js'
import assert from 'node:assert/strict'
const torso=new Group(),mount=new Group(),head=new Group()
const limbs=[-1,1].map(s=>{
 const arm=new Group(),fore=new Group(),hand=new Group()
 torso.add(arm);arm.add(fore);fore.add(hand)
 arm.position.set(.802*s,1.528,0);fore.position.y=-.8;hand.position.y=-.718
 return {s,arm,fore,hand,digits:{fingers:[],thumb:new Group(),end:new Group()}}
})
const m={torso,head,limbs},p=new Vector3()
let worst=0,n=0
for(const model of [1,2])for(const speed of [0,1,2])for(let i=0;i<720;i++){
 torso.rotation.set(.16*speed,Math.sin(i*.05),0)
 torso.scale.set(.32,.34,.31)
 m.stepPhase=i*.09;m.poseTime=i/60;m.motion=Number(speed>0);m.running=Number(speed===2)
 animarEquipo({m},model,mount,(1+Math.sin(i*.026))/2,Math.max(0,1-i%83/23))
 for(const {hand,s} of limbs){
  if(model===1&&s<0)continue
  mount.worldToLocal(hand.getWorldPosition(p)).divideScalar(.32)
  worst=Math.max(worst,p.distanceTo(s<0?new Vector3(-.155,.008,.16):new Vector3(.145,.012,-.245)))
  n++
 }
}
console.log(n,'contactos de muñeca, desviación máxima',worst)
assert(worst<.00001)

// La pose natural no debe volver a forzar la articulación al mover el brazo.
let maxBend=0
for(const speed of [0,1,2])for(let i=0;i<240;i++){
 torso.rotation.set(0,0,0)
 m.stepPhase=i*Math.PI/120;m.poseTime=i/60;m.motion=Number(speed>0);m.running=Number(speed===2)
 animarEquipo({m},1,mount)
 const hand=limbs[1].hand
 const axis=new Vector3(0,-1,0)
 maxBend=Math.max(maxBend,axis.angleTo(axis.clone().applyQuaternion(hand.quaternion)))
 mount.worldToLocal(hand.getWorldPosition(p)).divideScalar(.32)
 assert(p.distanceTo(new Vector3(.145,.012,-.245))<.00001)
}
console.log('Flexión máxima en Natural:',(maxBend*180/Math.PI).toFixed(2),'grados')
assert(maxBend<.14)

// Continuidad de la mano libre y del objeto transportado en las dos animaciones.
const support=limbs[0],finger=new Group(),mid=new Group(),tip=new Group()
support.digits.fingers=[{finger,mid,tip,j:1}]
const palm=new Vector3(-.145,-.028,-.203)
let drift=0,jump=0
for(const model of [1,2])for(const speed of [0,1,2]){
 let lastCurl
 for(let frame=0;frame<=480;frame++){
  const x=frame/480
  torso.rotation.set(0,0,0);torso.scale.setScalar(.32)
  m.stepPhase=x*15;m.poseTime=x*2;m.motion=Number(speed>0);m.running=Number(speed===2)
  for(const l of limbs){
   l.arm.rotation.set(.1,0,l.s*.2);l.fore.rotation.set(-.42,0,0);l.hand.rotation.set(0,0,0)
  }
  const ramp=(a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
  animarEquipo({m},model,mount,0,0,0,ramp(.03,.32)*(1-ramp(.7,.98)),0,0,0,x)
  if(x>=.325&&x<=.60){
   const target=p.copy(palm).setY(palm.y-(model===2?.035*ramp(.325,.6):.155*ramp(.46,.595))).addScaledVector(new Vector3(-.158,.227,-.055),1-ramp(.422,.54)).addScaledVector(new Vector3(-.043,0,0),model===1?ramp(.422,.54):0).applyQuaternion(m.carry.quaternion).add(m.carry.position)
   const actual=torso.worldToLocal(support.hand.getWorldPosition(new Vector3()))
   drift=Math.max(drift,target.distanceTo(actual))
  }
  finger.rotation.set(.03,0,.16);mid.rotation.z=.25;tip.rotation.z=.13
  torso.rotation.set(0,0,0)
  const ready=1-ramp(0,1)
  animarEquipo({m},model,mount,ready,0,0,0,0,0,ready)
  if(frame)jump=Math.max(jump,Math.abs(lastCurl-mid.rotation.z))
  lastCurl=mid.rotation.z
 }
}
console.log({drift,jump})
assert(drift<.001&&jump<.04)
