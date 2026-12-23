import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {caracter} from './caracter.js'
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(o,k)=>o[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
Math.random=()=>.5
const huesos=m=>[m.hips,m.torso,m.head,...m.limbs.flatMap(l=>[l.arm,l.fore,l.hand,l.thigh,l.knee,l.foot])]
const a=new T.Vector3(),b=new T.Vector3()
for(const crear of [nicoReal,retrato]){
 const oli=crear===retrato,x=crear(),y=caracter(crear(),oli)
 const hx=huesos(x.m),hy=huesos(y.m),dt=1/60
 let patina=0,giro=0,donde='',distinto=0,marcha=0
 const previo=hy.map(o=>o.quaternion.clone()),previoX=hx.map(o=>o.quaternion.clone())
 let baseMax=0
 // Reposo largo con todos los gestos, marcha, parada, carrera y parada.
 for(let i=0;i<60*75;i++){
  const t=i*dt,v=t<32?0:t<42?1:t<46?0:t<54?2:t<58?0:Math.floor(t)%2
  x.pose(dt,v,t);y.pose(dt,v,t)
  x.root.updateMatrixWorld(true);y.root.updateMatrixWorld(true)
  y.m.limbs.forEach((l,k)=>{
   l.foot.getWorldPosition(a);x.m.limbs[k].foot.getWorldPosition(b)
   const abre=oli?0:l.s*.045*(1-y.m.motion)*y.m.body.scale.x
   patina=Math.max(patina,Math.hypot(a.x-b.x-abre,a.y-b.y,a.z-b.z))
  })
  hy.forEach((o,k)=>{
   assert(o.quaternion.toArray().every(Number.isFinite))
   const gx=hx[k].quaternion.angleTo(previoX[k]);previoX[k].copy(hx[k].quaternion)
   if(i>5)baseMax=Math.max(baseMax,gx)
   // Solo cuenta lo que añade la capa sobre el movimiento base.
   const g=o.quaternion.angleTo(previo[k])-gx;if(i>5&&g>giro){giro=g;donde=k+' en '+t.toFixed(2)}
   previo[k].copy(o.quaternion)
   const f=o.quaternion.angleTo(hx[k].quaternion)
   if(t<32)distinto=Math.max(distinto,f)
   if(t>36&&t<42)marcha=Math.max(marcha,f)
  })
 }
 console.log(crear.name,'pies',patina.toFixed(4),'base',baseMax.toFixed(3),'giro añadido por fotograma',giro.toFixed(3),donde,'reposo',distinto.toFixed(2),'marcha',marcha.toFixed(4))
 assert(patina<.012,'los pies patinan')
 assert(giro<.09,'hay un tirón')
 assert(distinto>.25)
 if(oli)assert(marcha>.1)
 else assert(marcha<.002,'la marcha aprobada de Nico no cambia')
 // Las sisas siguen cosidas con el brazo levantado y en todos los gestos.
 {
  const z=crear();tejidos(z,oli);const costuras=coser(z,oli);caracter(z,oli)
  const torso=z.m.torso.children.find(o=>o.userData.kind==='shell')
  let hueco=0
  for(let i=0;i<60*28;i++){
   z.pose(dt,0,i*dt)
   if(i%6)continue
   z.root.updateMatrixWorld(true)
   for(const {manga,seam} of costuras)for(const [n,k] of seam){
    manga.getVertexPosition(n,a).applyMatrix4(manga.matrixWorld);torso.getVertexPosition(k,b).applyMatrix4(torso.matrixWorld)
    hueco=Math.max(hueco,a.distanceTo(b))
   }
  }
  assert(hueco<1e-5,'la sisa se abre')
 }
 // Al parar, la cabeza se para con el cuerpo. Los gestos llegan después.
 {
  const s=crear(),n=caracter(crear(),oli),dif=[]
  for(let i=0;i<60*11;i++){
   const t=i*dt,v=t<8?1:0
   s.pose(dt,v,t);n.pose(dt,v,t)
   if(t>9.3)dif.push(n.m.head.rotation.x-s.m.head.rotation.x)
  }
  const vaiven=Math.max(...dif)-Math.min(...dif)
  console.log(crear.name,'vaivén de cabeza al parar',vaiven.toFixed(4))
  assert(vaiven<.012,'la cabeza sigue moviéndose al parar')
 }
 // La partida puede apagarlo por completo.
 y.m.caracter=0
 for(let i=0;i<240;i++){x.pose(dt,0,75+i*dt);y.pose(dt,0,75+i*dt)}
 hy.forEach((o,k)=>assert(o.quaternion.angleTo(hx[k].quaternion)<.002,'no se apaga'))
}
