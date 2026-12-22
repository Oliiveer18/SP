import * as T from 'three'
const {sin,cos,PI}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const blend=(a,b,f)=>a+(b-a)*f
export function gesto(actor,state,dt,t){
 const {body,torso,head,limbs,hips}=actor.m
 const {guard,charge,punch,side,flinch,block,fall,reach,evade}=state
 const f=ease(fall),kneel=sin(f*PI),breath=sin(t*3.1+(side>0?1:0))
 const twist=side*(charge*.41-punch*.65)
 body.rotation.set(-1.48*f,0,-.17*f+.07*flinch)
 body.position.set(0,.94*f,-.72*f)
 hips.position.y-=guard*.09+block*.14+reach*.77+kneel*.41+evade*.27
 hips.rotation.y+=twist*.42
 torso.rotation.x+=.13*guard+.14*punch+.17*block-.34*flinch+.62*reach+.28*evade-.12*f
 torso.rotation.z+=.042*guard*breath+.16*flinch-.15*charge*side+.09*evade
 torso.rotation.y+=twist*.73+flinch*.29
 head.rotation.x+=.11*guard-.39*flinch+.16*reach+.22*f
 head.rotation.y-=twist*.59+.33*flinch
 for(const l of limbs){
  const s=l.s,front=s===side,extension=front?punch:0,back=front?charge:0
  l.thigh.rotation.x-=.89*reach+.66*kneel+.17*evade+.064*guard
  l.knee.rotation.x+=1.61*reach+1.14*kneel+.33*evade+.135*guard
  l.foot.rotation.x-=.72*reach+.48*kneel+.16*evade+.071*guard
  l.arm.rotation.x=blend(l.arm.rotation.x,-.58+s*.09+breath*.033,guard)
  l.fore.rotation.x=blend(l.fore.rotation.x,-1.64+s*.12,guard)
  l.arm.rotation.x+=back*.56-extension*1.14-.52*block-.42*reach+.64*flinch
  l.arm.rotation.z+=s*(.13*guard+back*.39+.25*flinch-.15*block)
  l.arm.rotation.y+=s*(extension*.32+block*.28)
  l.fore.rotation.x=blend(l.fore.rotation.x,-.11,extension)-.24*block
  for(const finger of l.digits.fingers){
   finger.finger.rotation.z=blend(finger.finger.rotation.z,-s*.85,guard)
   finger.mid.rotation.z=blend(finger.mid.rotation.z,-s*1.21,guard)
   finger.tip.rotation.z=blend(finger.tip.rotation.z,-s*.87,guard)
  }
  l.thigh.rotation.x=blend(l.thigh.rotation.x,s===1?-.61:-.19,f)
  l.knee.rotation.x=blend(l.knee.rotation.x,s===1?1.12:.41,f)
  l.arm.rotation.z=blend(l.arm.rotation.z,s*(1.09+.18*s),f)
  l.arm.rotation.x=blend(l.arm.rotation.x,-.36,f)
  l.fore.rotation.x=blend(l.fore.rotation.x,-.46,f)
  l.contact.visible=f<.1
 }
}
export function impacto(scene){
 const n=14,xyz=new Float32Array(n*3),g=new T.BufferGeometry(),a=new T.BufferAttribute(xyz,3)
 g.setAttribute('position',a)
 const dust=new T.Points(g,new T.PointsMaterial({color:0xffe6c6,size:2.1,sizeAttenuation:false,transparent:true,opacity:.8,depthWrite:false}))
 dust.frustumCulled=false;dust.visible=false;scene.add(dust)
 let life=0,dx=0,dz=0,duration=0,amp=0
 return {
  shake:new T.Vector3(),freeze:0,
  trigger(from,to,force,pad){
   life=duration=.22;this.freeze=.032+.022*force;amp=force
   const angle=Math.atan2(to.x-from.x,to.z-from.z);dx=sin(angle);dz=cos(angle)
   dust.position.set(to.x-.18*dx,1.59,to.z-.18*dz)
   const motor=pad?.vibrationActuator
   if(motor?.playEffect)try{motor.playEffect('dual-rumble',{duration:Math.round(65+force*45),weakMagnitude:Math.min(.94,force*.82),strongMagnitude:Math.min(.78,force*.54)}).catch(()=>{})}catch{}
  },
  tick(dt){
   life=Math.max(0,life-dt);this.freeze=Math.max(0,this.freeze-dt)
   dust.visible=life>0
   if(!life){this.shake.setScalar(0);return}
   const u=1-life/duration,pulse=amp*(1-u)**2*sin(u*15)
   this.shake.set(dx*.069*pulse,.037*pulse,dz*.069*pulse)
   for(let j=0;j<n;j++){
    const l=u*(.23+.085*(j%5)),w=cos(j*2.4)*l
    xyz[j*3]=dx*l+dz*w;xyz[j*3+1]=l*(.6+sin(j*2.4))-.54*u*u;xyz[j*3+2]=dz*l-dx*w
   }
   a.needsUpdate=true;dust.material.opacity=.85*(1-u)
  }
 }
}
