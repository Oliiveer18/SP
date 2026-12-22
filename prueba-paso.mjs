import {gait,mix,step,pelvis} from './paso-barrio.mjs'
import {Vector3,Quaternion,Euler} from 'three'
import assert from 'node:assert/strict'
for(const speed of [0,.5,1,1.25,1.5,1.75,2]){
 let g=gait(speed),w=g.motion,r=g.run,max=0,cmax=0,flight=0,dbl=0,minB=180,maxB=0,peak=0
 for(let i=0;i<1000;i++){
 const c=i/1000,a=c*Math.PI*2,y=pelvis(c,g),roll=w*mix(.042,.027,r)*Math.sin(a-.21),yaw=w*mix(.116,.175,r)*Math.cos(a+.06)
 let support=0
 for(let s of [-1,1]){
 let t=step((c+(s===1?.5:0))%1,g)
 if(t.contact)support++
 let h=.402*Math.cos(t.pitch)+(t.pitch<0?-.38:.72)*Math.sin(t.pitch)
 let ankle=new Vector3(s*mix(.568,mix(.352,.305,r),w)+w*mix(.094,.042,r)*Math.sin(a-.18),h+t.air-y,t.z+.041*s*(1-w))
 ankle.applyQuaternion(new Quaternion().setFromEuler(new Euler(0,yaw,roll,'YXZ')).invert()).sub(new Vector3(s*.411,-.085,0))
 let l=ankle.length(),bend=360/Math.PI*Math.acos(Math.min(1,l/1.696));minB=Math.min(minB,bend);maxB=Math.max(maxB,bend)
 if(l-1.696>max){max=l-1.696;peak=i/1000}
 if(t.contact)cmax=Math.max(cmax,l-1.696)
 }
 if(!support)flight++
 if(support===2)dbl++
 }
 console.log(speed,Math.round(120*g.hz),'pasos/min; vuelo',flight/10,'% doble apoyo',dbl/10,'%; exceso',max.toFixed(3),'en',peak,'en apoyo',cmax.toFixed(3),'rodilla',Math.round(minB),Math.round(maxB))
 assert(max<.001);assert(minB>7);if(speed===1)assert.equal(flight,0)
 if(speed===2)assert(flight>200&&dbl===0)
}
const walk=gait(1),run=gait(2)
const previousStep=1.57/.575*1.35/2
const previousSpeed=2*1.22*previousStep
assert(walk.velocity>previousSpeed&&walk.velocity<1.10*previousSpeed)
assert(walk.velocity/2/walk.hz>previousStep)
assert(Math.abs(run.velocity-1.63*1.824/.321*1.35)<1e-8)
for(let i=0;i<500;i++){
 const p=i/500*walk.support
 const {pitch,z}=step(p,walk)
 const ankle=.396*Math.sin(pitch)+(pitch<0?-.38:.72)*(1-Math.cos(pitch))
 assert(Math.abs(z-ankle+p*walk.velocity/walk.hz-step(0,walk).z+
 (.396*Math.sin(-.238)-.38*(1-Math.cos(-.238))))<1e-8)
}
import {apoyoLateral,avanceOblicuo} from './paso-barrio.mjs'
for(const speed of [.5,1,1.5,2]){
 const g=gait(speed)
 assert.equal(avanceOblicuo(g,0),g.velocity)
 for(let i=0;i<1000;i++){
  const p=i/1000
  if(p<g.support){
   const drift=apoyoLateral(p,g)-apoyoLateral(0,g)+avanceOblicuo(g,1)*p/g.hz
   assert(Math.abs(drift)<1e-8)
  }
  for(const side of [.25,.5,.75,1]){
   const width=mix(.568,mix(.352,.305,g.run),g.motion)+.355*g.motion*side*side
   assert(width-Math.abs(apoyoLateral(p,g)*side)>.18)
  }
 }
}
console.log('OK · avance frontal intacto, apoyo lateral y separación de tobillos')
