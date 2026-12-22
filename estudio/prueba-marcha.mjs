import {gait,mix,step,pelvis} from './marcha.mjs'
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
