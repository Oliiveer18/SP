import {Vector3,Quaternion,MathUtils} from 'three'
const down=new Vector3(0,-1,0),dir=new Vector3(),pole=new Vector3(),elbow=new Vector3(),tmp=new Vector3()
const joint=new Quaternion(),hinge=new Quaternion(),mix=MathUtils.lerp,curl=[.87,1,1,.91]
// Flexión en el plano XZ, conservando el giro longitudinal del antebrazo.
const maxSwing=Math.sin(41*Math.PI/180),minTwist=Math.cos(41*Math.PI/180)
function limitWrist(q){
 const swing=q.x*q.x+q.z*q.z
 if(swing<=maxSwing*maxSwing)return
 const k=maxSwing/Math.sqrt(swing),t=Math.hypot(q.w,q.y)
 if(t<1e-7)q.set(q.x*k,0,q.z*k,minTwist)
 else q.set(q.x*k,q.y*minTwist/t,q.z*k,q.w*minTwist/t)
}
// Dos segmentos, sin búsquedas iterativas. Todo se calcula en coordenadas
// locales del torso para que la animación respete la escala de cada personaje.
export function solve(l,target,rotation,width,grip=1,blendPole=0,poleZ=width>1?1.26:-.28+1.6*blendPole){
 const {arm,fore,hand,digits,s}=l
 const a=fore.position.length(),b=hand.position.length()
 dir.subVectors(target,arm.position)
 const d=MathUtils.clamp(dir.length(),Math.max(Math.abs(a-b)+.002,.225*(a+b)),a+b-.002)
 dir.normalize()
 const along=(a*a+d*d-b*b)/(2*d)
 pole.set(s*(width+1.25*blendPole),-1,poleZ)
 pole.addScaledVector(dir,-pole.dot(dir))
 if(pole.lengthSq()<1e-8)pole.set(0,0,1).cross(dir)
 pole.normalize()
 elbow.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
 // Limitar la elevación del hombro eligiendo otro punto del círculo del codo.
 if(elbow.y>a*.26){
  tmp.set(0,-1,0).addScaledVector(dir,dir.y).normalize()
  pole.lerp(tmp,MathUtils.smoothstep(elbow.y/a,.26,.56)).normalize()
  elbow.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
 }
 arm.quaternion.setFromUnitVectors(down,tmp.copy(elbow).normalize())
 joint.setFromUnitVectors(down,tmp.copy(dir).multiplyScalar(d).sub(elbow).normalize())
 // Con l.bisagra el codo dobla desde el brazo. Evita el giro del antebrazo al subir la mano.
 if(l.bisagra>0)joint.slerp(hinge.setFromUnitVectors(elbow.normalize(),tmp).multiply(arm.quaternion),l.bisagra)
 fore.quaternion.copy(arm.quaternion).invert().multiply(joint)
 hand.quaternion.copy(joint).invert().multiply(rotation)
 limitWrist(hand.quaternion)
 for(const {finger,mid,tip,j} of digits.fingers){
  const u=curl[j]
  const w=MathUtils.smoothstep(grip,0,.91+.03*j)
  finger.rotation.x=mix(finger.rotation.x,(1.5-j)*.033,w)
  finger.rotation.z=mix(finger.rotation.z,-s*.55*u,w)
  mid.rotation.z=mix(mid.rotation.z,-s*1.14*u,w)
  tip.rotation.z=mix(tip.rotation.z,-s*.92*u,w)
 }
 digits.thumb.rotation.x=mix(digits.thumb.rotation.x,-.29,grip)
 digits.thumb.rotation.z=mix(digits.thumb.rotation.z,-s*.95,grip)
 digits.end.rotation.z=mix(digits.end.rotation.z,-s*.78,grip)
}
