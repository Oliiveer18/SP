import {origenFunda,giroFunda} from './funda.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js' 
// Objetos visuales reutilizables. La misma escala temporal controla la caída y el sonido.
export function restos(scene,sound){
 const brass=new T.MeshStandardMaterial({color:0xe9b86a,roughness:.31,metalness:.4})
 const shell=new T.CylinderGeometry(.013,.013,.047,8)
 const pool=[],shadowGeo=new T.CircleGeometry(1,12)
 const shadowMat=new T.MeshBasicMaterial({color:0x101419,opacity:.36,transparent:true,depthWrite:false})
 let cursor=0
 function emit(mount,index,floor,part){
  let e=pool[cursor]
  if(!e){
   const shade=new T.Mesh(shadowGeo,shadowMat);shade.rotation.x=-Math.PI/2
   const body=new T.Group();scene.add(body,shade)
   e=pool[cursor]={body,shade,v:new T.Vector3(),models:[]}
  }
  cursor=(cursor+1)%18
  const {body,shade,v}=e,key=part?index:0
  if(!e.models[key]){
   const model=part?part.clone():new T.Mesh(shell,brass)
   if(part){model.position.set(0,0,0);model.scale.setScalar(.405)}
   e.models[key]=model;body.add(model)
  }
  for(const child of body.children)child.visible=child===e.models[key]
  body.visible=true;shade.visible=false
  e.age=0;e.bounces=0;e.floor=floor;e.key=key;e.index=index
  body.scale.setScalar(1)
  if(part){part.getWorldPosition(body.position);part.getWorldQuaternion(body.quaternion)}
  else{body.position.set(.058,.096,.04).applyMatrix4(mount.matrixWorld);body.rotation.set(.7,.5,1.3)}
  v.set(part?.61:1.04+Math.random()*.39,part?-.46:1.03+Math.random()*.65,part?.16:(Math.random()-.5)*.8)
  const yaw=Math.atan2(mount.matrixWorld.elements[8],mount.matrixWorld.elements[10])
  v.applyAxisAngle(up,yaw)
  e.turn=part?yaw+.63:Math.random()*6.28;e.spin=part?6:19+Math.random()*8
 }
 const up=new T.Vector3(0,1,0),flat=new T.Quaternion(),angles=new T.Euler()
 function tick(dt,silent=false){
  for(const e of pool){
   const {body,shade,v,key}=e
   if(!body.visible||!dt)continue
   e.age+=dt
   if(e.age>4){body.visible=shade.visible=false;continue}
   const size=Math.min(1,(4-e.age)*3)
   body.scale.setScalar(size)
   const h=(key?.037:.013)*size
   if(e.bounces<3){
    v.y-=9.81*dt;body.position.addScaledVector(v,dt)
    body.rotateX(e.spin*dt);body.rotateZ(.61*e.spin*dt)
    if(body.position.y<=e.floor+h&&v.y<0){
     body.position.y=e.floor+h
     if(!silent&&e.bounces<2)sound(key?'mag':'case',v.x*.36,e.index,e.bounces)
     e.bounces++;v.y*=-.29;v.x*=.45;v.z*=.45;e.spin*=.38
    }
   }else body.position.y=e.floor+h
   if(e.bounces){
    flat.setFromEuler(angles.set(0,e.turn,Math.PI/2,'YXZ'))
    body.quaternion.slerp(flat,1-Math.exp(-dt*26))
   }
   shade.visible=body.position.y-e.floor<.19
   shade.position.set(body.position.x,e.floor+.003,body.position.z)
   shade.scale.setScalar((key?.084:.031)*size)
  }
 }
 return {emit,tick,clear(){for(const e of pool)e.body.visible=e.shade.visible=false}}
}
export function recargaVisual(part,x,previous,mount,index,floor,fx,sound,actor){
 // Separación progresiva antes del relevo a la copia que cae.
 const base=part.userData.base??0
 const exit=T.MathUtils.smoothstep(x,.137,.2)*(x<.6?1:0)
 part.position.y=base-exit*(index===2?.285:.185)
 if(previous<.2&&x>=.2){sound('rel1',0,index);fx.emit(mount,index,floor,part)}
 if(previous<.6&&x>=.6)sound('rel2',0,index)
 if(previous<.79&&x>=.79)sound('rel3',0,index)
 part.visible=x<.2||x>=.6
 if(!actor)return
 const {m}=actor
 const group=reserve(m,index,part)
 group.visible=true
 const spare=group.children[1]
 spare.visible=x<.60
 if(x>.3&&x<.60&&m.carry){
  spare.position.copy(m.carry.position)
  spare.quaternion.copy(m.carry.quaternion)
 }else{
  spare.position.copy(origenFunda)
  spare.quaternion.copy(giroFunda)
 }
}
const reserves=new WeakMap()
export function hideReserve(m){
 const group=reserves.get(m)
 if(group)group.visible=false
}
function reserve(m,index,part){
 let group=reserves.get(m)
 if(!group){
  group=new T.Group()
  const pocket=new T.Group()
  const cloth=new T.MeshStandardMaterial({color:m.funda?.tela??0x263645,roughness:.88})
  const trim=new T.MeshStandardMaterial({color:m.funda?.ribete??0x45596b,roughness:.7})
  const panels=[]
  function panel(x,y,z,w,h,d,mat){
   const geo=new RoundedBoxGeometry(w,h,d,1,.012).translate(x,y,z)
   const colors=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)mat.color.toArray(colors,i)
   geo.setAttribute('color',new T.BufferAttribute(colors,3));panels.push(geo)
  }
  panel(0,0,-.157,.316,.38,.085,cloth)
  panel(0,-.02,.16,.316,.34,.05,cloth)
  for(const s of [-1,1])panel(s*.15,-.02,0,.041,.34,.32,cloth)
  panel(0,.11,.19,.328,.05,.024,trim)
  panel(0,-.077,.19,.075,.172,.022,trim)
  panel(0,-.117,.206,.038,.036,.014,{color:new T.Color(0xc79757)})
  panel(0,-.168,0,.32,.045,.36,cloth)
  // Base cosida al bajo de la chaqueta. Se fusiona con el resto de la funda.
  panel(0,.01,-.32,.345,.39,.29,cloth)
  for(const s of [-1,1])panel(s*.106,.147,-.32,.064,.175,.34,trim)
  cloth.vertexColors=true;cloth.color.set(0xffffff)
  pocket.add(new T.Mesh(mergeGeometries(panels),cloth))
  panels.forEach(g=>g.dispose());trim.dispose()
  pocket.scale.set(.93,.68,.78);pocket.position.copy(origenFunda);pocket.position.y-=.118;pocket.rotation.set(.04,-.64,.08,'YXZ')
  group.add(pocket);m.torso.add(group);reserves.set(m,group)
 }
 if(group.userData.source!==part){
  if(group.children[1])group.remove(group.children[1])
  const spare=part.clone();spare.position.set(0,0,0);spare.scale.setScalar(.405/.32)
  group.add(spare);group.userData.source=part
 }
 return group
}
