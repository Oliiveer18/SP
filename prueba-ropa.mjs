import {readFileSync} from 'node:fs'
import {Group,Vector3,Quaternion,Euler} from 'three'
import {gait,mix,step,pelvis} from './paso-barrio.mjs'
import {animarEquipo} from './pose-visor.js'
import {separarLibres} from './espacio-corporal.js'
import assert from 'node:assert/strict'
const source=readFileSync('estudio/main.js','utf8')
const move=source.slice(source.indexOf('function locomotion(m)'),source.indexOf('heroModel.pivot.updateMatrixWorld(true)',source.indexOf('function locomotion(m)')))
.replace('const {pitch,air,z}=track','const {air,z}=track,pitch=track.pitch*Math.cos(direction)')
.replace('localAnkle.set(x,sole+air,z+', 'localAnkle.set(x+z*Math.sin(direction)*.83,sole+air,z*Math.cos(direction)+')
const animate=Function('gait','mix','step','pelvis','Vector3','Quaternion','Euler',`
const pi=Math.PI,jointQ=new Quaternion(),legQ=new Quaternion(),footQ=new Quaternion(),localAnkle=new Vector3(),euler=new Euler()
return (m,speed,phase,clock,direction)=>{${move};locomotion(m)}`)(gait,mix,step,pelvis,Vector3,Quaternion,Euler)
const node=(parent,x=0,y=0,z=0)=>{const a=new Group();parent?.add(a);a.position.set(x,y,z);return a}
const hips=node(),torso=node(hips),head=node(torso),mount=node()
const limbs=[-1,1].map(s=>{
 const arm=node(torso,s*.802,1.528),fore=node(arm,0,-.8),hand=node(fore,0,-.718),thigh=node(hips,s*.411,-.085),knee=node(thigh,0,-.848),foot=node(knee,0,-.848),pouch=node(thigh,s*.287,-.428,.236)
 pouch.rotation.y=s*.76
 return {s,arm,fore,hand,thigh,knee,foot,pouch,b:.848,sole:[{y:-.402,z:-.38},{y:-.402,z:.72}],digits:{fingers:[],thumb:node(),end:node()}}
})
const m={hips,torso,head,limbs},p=new Vector3(),end=new Vector3(),last=new Vector3()
const lp=new Vector3(),lv=new Vector3(),dv=new Vector3();let jitter=0;let kd,gd;let gaps=[1,1,1,1,1,1],forward=1;let prev=new Vector3(),vel=new Vector3(),peak=0,peakStep=0,peakPose,peakAll=0;let worst,fast;let gap=1,coat=1,travel=0,frames=0,kneeGap=1
const up=new Vector3(0,1,0),corners=[]
for(const [x,y,z,dx,dy,dz] of [[0,.25,.18,.12,.14,.38],[0,.24,.591,.11,.11,.055],[0,0,-.025,.09,.17,.12]]){
 for(const a of [-1,0,1])for(const b of [-1,0,1])for(let i=-5;i<=5;i++)corners.push(new Vector3(x+a*dx,y+b*dy,z+i*.2*dz).multiplyScalar(.405))
}
for(const action of [0,1,2,3,4,5])for(const model of [0,1,2])for(const speed of [0,.5,1,1.5,2])for(let dir=0;dir<8;dir++)for(let i=0;i<120;i++){
 const phase=i*Math.PI/60,t=i/60,g=gait(speed)
 animate(m,speed,phase,t,dir*Math.PI/4)
 torso.rotation.y+=.114*(1-g.motion)
 torso.rotation.x+=.022*(1-g.motion)
 m.direction=dir*Math.PI/4;m.stepPhase=phase;m.poseTime=t;m.motion=g.motion;m.running=g.run
 const a=.5-.5*Math.cos(phase)
 if(model)animarEquipo({m},model,mount,action===1||action===5?a:0,action===2?a:0,0,action===3?a:0,action===4?a:0,action===5?a:0,action===3?i/120:0)
 else separarLibres(m)
 hips.updateMatrixWorld(true)
 for(const l of limbs){
  for(const y of [0,-.21,-.45,-.69]){
   p.set(0,y,0).applyMatrix4(l.fore.matrixWorld)
   torso.worldToLocal(p)
   if(p.y>0&&p.y<1.6){const d=Math.hypot(p.x/(.82+.19),p.z/(.51+.19))-1;if(d<coat){coat=d;worst={action,model,speed,i,s:l.s,y,p:p.toArray()}}}
  }
 }
 if(model===1){
  if(!action&&!dir){
   limbs[0].hand.getWorldPosition(p)
   hips.worldToLocal(p)
   dv.subVectors(p,lp)
   if(i>1)jitter=Math.max(jitter,dv.distanceTo(lv))
   lp.copy(p);lv.copy(dv)
  }
  const l=limbs[1]
  end.set(0,.24,.64).multiplyScalar(.405).applyMatrix4(mount.matrixWorld)
  hips.worldToLocal(end)
  if(i&&end.distanceTo(last)>travel){travel=end.distanceTo(last);fast={action,speed,dir,i}}
  vel.subVectors(end,last)
  if(i>1){
   const jump=vel.distanceTo(prev)
   peakAll=Math.max(peakAll,jump)
   if(!action&&!dir&&jump>peak){peak=jump;peakPose=[speed,i]}
   if(!action&&!dir&&speed===1)peakStep=Math.max(peakStep,jump)
  }
  prev.copy(vel)
  last.copy(end)
  for(const v of corners){
   p.copy(v).applyMatrix4(mount.matrixWorld);l.thigh.worldToLocal(p)
   const k=Math.hypot(p.x,Math.min(0,p.y+.85)+Math.max(0,p.y),p.z)-.39;if(k<kneeGap){kneeGap=k;kd=[action,speed,dir,i]}
   p.sub(l.pouch.position).applyAxisAngle(up,-.76)
   const distance=Math.max(Math.abs(p.x)-.214,Math.abs(p.y)-.236,Math.abs(p.z-.048)-.116);if(distance<gap){gap=distance;gd=[action,speed,dir,i]};gaps[action]=Math.min(gaps[action],distance);if(!dir&&!action)forward=Math.min(forward,distance)
  }
 }
 frames++
}
// Cambio de desplazamiento entre muestras consecutivas de un ciclo de 120 pasos.
console.log({frames,gap,kneeGap,coat,peakStep,jitter})
assert(peak<.008&&jitter<.009, 'Cambio brusco en el balanceo natural')
assert(gap>0&&kneeGap>0&&coat>0)
