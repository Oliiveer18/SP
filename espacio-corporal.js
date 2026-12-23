import {Vector3,Quaternion} from 'three'
// Espacio local del torso. Los volúmenes siguen los huesos y el bolsillo
// incluso al girar el tronco independientemente de las piernas.
const v=()=>new Vector3(),q=()=>new Quaternion()
const elbow=v(),wrist=v(),point=v(),hip=v(),leg=v(),bag=v(),axis=v(),delta=q(),fore=q(),hand=q()
const inv=q(),invBag=q(),zAxis=v().set(0,0,1)
const {abs,max,min,sqrt}=Math
function oval(x,y,z,a,b,c,r){
 const d=x*x/((a+r)**2)+y*y/((b+r)**2)+z*z/((c+r)**2)
 return d>=1?0:(1-sqrt(d))*(max(a,b,c)+r)
}
function overlap(m,l,p,r){
 const {x,y,z}=p
 // El hombro comparte costura con la manga. Solo se comprueba desde la manga hacia fuera.
 let depth=0
 if(y>-.03-r&&y<1.88+r){
  const w=y>1.55?.88:y>1?.89:.82
  depth=oval(x,y-min(1.48,max(.28,y)),z,w,.39,z>0?.555:.51,r)
 }
 hip.copy(p).multiply(m.torso.scale).applyQuaternion(m.torso.quaternion).add(m.torso.position)
 if(hip.y>.29+r)return depth
 depth=max(depth,oval(hip.x,hip.y+.105,hip.z,.77,.245,.44,r))
 leg.subVectors(hip,l.thigh.position).applyQuaternion(inv)
 depth=max(depth,oval(leg.x,leg.y-min(-.035,max(-.85,leg.y)),leg.z,.394,.36,.434,r))
 if(l.pouch?.visible){
  bag.subVectors(leg,l.pouch.position).applyQuaternion(invBag)
  const dx=max(0,abs(bag.x)-.214),dy=max(0,abs(bag.y)-.236),dz=max(0,abs(bag.z-.048)-.116)
  depth=max(depth,r-sqrt(dx*dx+dy*dy+dz*dz))
 }
 return depth
}
function probe(m,l,origin,rot,x,y,z,r){
 point.set(x,y,z).applyQuaternion(rot).add(origin)
 return overlap(m,l,point,r+.043)
}
function depthOf(m,l,pos,rot){
 const {arm}=l
 elbow.copy(l.fore.position).applyQuaternion(arm.quaternion).add(arm.position)
 fore.multiplyQuaternions(arm.quaternion,l.fore.quaternion)
 wrist.copy(l.hand.position).applyQuaternion(fore).add(elbow)
 hand.multiplyQuaternions(fore,l.hand.quaternion)
 let d=max(probe(m,l,elbow,fore,0,0,0,.235),
  probe(m,l,elbow,fore,0,-.24,0,.227),
  probe(m,l,elbow,fore,0,-.49,0,.217),
  probe(m,l,wrist,hand,0,0,0,.19),
  probe(m,l,wrist,hand,0,-.23,0,.194),
  probe(m,l,wrist,hand,0,-.34,0,.143))
 if(pos){
  // Envolvente redondeada de la silueta KX, incluida la parte más baja.
  for(let i=0;i<6;i++)d=max(d,probe(m,l,pos,rot,0,.30,-.18+i*.18,.255))
  d=max(d,probe(m,l,pos,rot,0,-.092,-.041,.213))
 }
 return d
}
export function separarBrazo(m,l,pos,rot,ease=0){
 if(!l.thigh||ease===1)return
 inv.copy(l.thigh.quaternion).invert()
 if(l.pouch?.visible)invBag.copy(l.pouch.quaternion).invert()
 // Una rotación común mantiene la longitud de los huesos, la muñeca y el contacto.
 for(let i=0;i<6;i++){
  const d=depthOf(m,l,pos,rot)
  if(d<.0002)break
  axis.copy(zAxis)
  axis.y=Math.max(-.95,Math.min(.95,(elbow.z+wrist.z)*.62))
  axis.normalize()
  delta.setFromAxisAngle(axis,l.s*min(.18,d*.76)*(1-ease**8))
  l.arm.quaternion.premultiply(delta)
  if(pos){
   pos.sub(l.arm.position).applyQuaternion(delta).add(l.arm.position)
   rot.premultiply(delta)
  }
 }
}
// Un personaje puede declarar bultos propios en m.bultos, como un bolso cruzado.
// Cada uno es una caja en el espacio del torso: centro x,y,z y medio tamaño a,b,c.
// El brazo pasa por delante, y la pieza de la mano lo acompaña.
function bulto(m,p,r){
 let d=0
 for(const {x,y,z,a,b,c} of m.bultos){
  const dx=max(0,abs(p.x-x)-a),dy=max(0,abs(p.y-y)-b),dz=max(0,abs(p.z-z)-c)
  d=max(d,r-sqrt(dx*dx+dy*dy+dz*dz))
 }
 return d
}
const roce=(m,o,rot,y,z,r)=>bulto(m,point.set(0,y,z).applyQuaternion(rot).add(o),r)
export function salvarBultos(m,l,pos,rot){
 if(!m.bultos)return
 for(let i=0;i<8;i++){
  elbow.copy(l.fore.position).applyQuaternion(l.arm.quaternion).add(l.arm.position)
  fore.multiplyQuaternions(l.arm.quaternion,l.fore.quaternion)
  wrist.copy(l.hand.position).applyQuaternion(fore).add(elbow)
  hand.multiplyQuaternions(fore,l.hand.quaternion)
  let d=max(roce(m,elbow,fore,-.3,0,.18),roce(m,elbow,fore,-.55,0,.17),roce(m,wrist,hand,-.12,0,.15),roce(m,wrist,hand,-.3,0,.13))
  if(pos){
   for(let k=0;k<6;k++)d=max(d,roce(m,pos,rot,.3,-.18+k*.18,.17))
   d=max(d,roce(m,pos,rot,-.05,-.03,.15))
  }
  if(d<.0002)return
  delta.setFromAxisAngle(axis.set(-1,0,0),min(.16,d*.72))
  l.arm.quaternion.premultiply(delta)
  if(pos){
   pos.sub(l.arm.position).applyQuaternion(delta).add(l.arm.position)
   rot.premultiply(delta)
  }
 }
}
export function separarLibres(m){
 for(const l of m.limbs)separarBrazo(m,l)
}
