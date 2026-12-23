import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {caracter} from './caracter.js'
import {equipar,ajustes} from './equipo.js'
import assert from 'node:assert/strict'
// Uso: node estudio/prueba-equipo.mjs [nico|oli]. Sin argumento prueba a los dos.
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(o,k)=>o[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
Math.random=()=>.5
const NY=48,NA=72,v=new T.Vector3(),w=new T.Vector3(),inv=new T.Matrix4(),q=new T.Quaternion(),dt=1/60
// Silueta radial de un volumen. Sirve para saber cuánto se hunde una pieza en él.
function silueta(hueso,fuera,y0,y1){
 const R=new Float32Array(NY*NA)
 const celda=()=>{const y=Math.floor((v.y-y0)/(y1-y0)*NY);return y<0||y>=NY?-1:y*NA+Math.floor((Math.atan2(v.z,v.x)/Math.PI/2+.5)*NA)%NA}
 inv.copy(hueso.matrixWorld).invert()
 const mira=o=>{
  if(fuera.includes(o)||!o.visible)return
  if(o.isMesh)for(let i=0;i<o.geometry.attributes.position.count;i++){
   o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld).applyMatrix4(inv)
   const c=celda();if(c>=0)R[c]=Math.max(R[c],Math.hypot(v.x,v.z))
  }
  o.children.forEach(mira)
 }
 mira(hueso)
 return (puntos,matriz)=>{
  inv.copy(hueso.matrixWorld).invert().multiply(matriz);let peor=0
  for(const p of puntos){v.copy(p).applyMatrix4(inv);const c=celda();if(c>=0)peor=Math.max(peor,R[c]-Math.hypot(v.x,v.z))}
  return peor
 }
}
// Los puntos de cada pieza no cambian. Se toman una vez en su propio espacio.
function puntosDe(e,pieza){
 const vistos=new Map()
 e.mount.updateMatrixWorld(true);inv.copy(e.mount.matrixWorld).invert()
 e.piezas[pieza].traverse(o=>{if(o.isMesh)for(let i=0;i<o.geometry.attributes.position.count;i++){
  const p=new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv)
  vistos.set(p.toArray().map(x=>Math.round(x*40)).join(),p)
 }})
 return [...vistos.values()]
}
function montar(crear,oli,ajuste){
 const a=caracter(crear(),oli),g=new T.Group()
 a.root.scale.multiplyScalar(oli?1.32:1.26);g.add(a.root)
 a.pose(dt,0,0);g.updateMatrixWorld(true)
 const {m}=a,torso=silueta(m.torso,[m.head,...m.limbs.map(l=>l.arm)],0,1.75),cabeza=silueta(m.head,[],-.1,1.1)
 return {a,g,m,torso,cabeza,e:equipar(a,ajuste),t:0}
}
// Recorre todas las acciones en reposo, marcha y carrera.
function recorrer(k,pieza){
 const {a,g,m,e}=k,huesos=[m.torso,m.head,...m.limbs.flatMap(l=>[l.arm,l.fore,l.hand])]
 const previo=huesos.map(o=>o.quaternion.clone()),giros=[],r={torso:0,cabeza:0,agarre:0,apoyo:0,ojo:0,recto:1,giros}
 let punto
 e.usar(pieza,0)
 for(let i=0;i<90;i++){k.t+=dt;e.preparar(dt);a.pose(dt,0,k.t);e.pose(dt)}
 g.updateMatrixWorld(true);huesos.forEach((o,j)=>previo[j].copy(o.quaternion))
 const puntos=puntosDe(e,pieza)
 for(const paso of [0,1,2])for(let accion=0;accion<6;accion++){
  e.usar(pieza,accion)
  for(let i=0;i<132;i++){
   k.t+=dt;e.preparar(dt);a.pose(dt,paso,k.t);e.pose(dt);g.updateMatrixWorld(true)
   huesos.forEach((o,j)=>{
    assert(o.quaternion.toArray().every(Number.isFinite))
    giros.push(i<2?0:o.quaternion.angleTo(previo[j]));previo[j].copy(o.quaternion)
   })
   // La mano izquierda empuña siempre el mismo punto de la pieza.
   m.limbs[1].hand.getWorldPosition(w).applyMatrix4(inv.copy(e.mount.matrixWorld).invert())
   punto??=w.clone();r.agarre=Math.max(r.agarre,punto.distanceTo(w))
   // La derecha sostiene la VÝPER-9 por delante, salvo mientras cambia el cargador.
   if(pieza===2&&accion!==4){
    m.limbs[0].hand.getWorldPosition(w).applyMatrix4(inv)
    const f=T.MathUtils.lerp(.16,.16-(m.apoyo||0),k.e.listo**2*(3-2*k.e.listo))
    // En escala de la pieza. La muñeca va a la izquierda del cañón.
    r.apoyo=Math.max(r.apoyo,Math.hypot(w.x+.155*.32,w.y-.008*.32,w.z-f*.32)/.32)
   }
   // Al apuntar, la línea de la mirilla pasa por el ojo y la cabeza mira hacia donde va el cañón.
   if(m.mira&&(accion===2||accion===5)&&i>50){
    m.head.localToWorld(w.fromArray(m.mira.ojo)).applyMatrix4(inv)
    r.ojo=Math.max(r.ojo,Math.hypot(w.x,w.y-m.mira[pieza].alto*.32)/.32)
    v.set(0,0,1).transformDirection(e.mount.matrixWorld);w.set(0,0,1).transformDirection(m.head.matrixWorld)
    r.recto=Math.min(r.recto,v.dot(w))
   }
   if(i%6===0)for(const n of ['torso','cabeza'])r[n]=Math.max(r[n],k[n](puntos,e.mount.matrixWorld))
  }
 }
 return r
}
const solo=process.argv[2]
for(const oli of solo?[solo==='oli']:[false,true]){
 const crear=oli?retrato:nicoReal,sin=montar(crear,oli,{}),con=montar(crear,oli,ajustes[oli?'oli':'nico'])
 for(const pieza of [1,2]){
  const a=recorrer(sin,pieza),b=recorrer(con,pieza)
  let tiron=0,donde=0
  b.giros.forEach((x,i)=>{if(x-a.giros[i]>tiron){tiron=x-a.giros[i];donde=i}})
  const f=x=>'cuerpo '+x.torso.toFixed(3)+' cara '+x.cabeza.toFixed(3)
  console.log(oli?'Oli':'Nico',pieza===1?'KX-45':'VÝPER-9','| sin adaptar',f(a),'| adaptado',f(b),'| agarre',b.agarre.toFixed(4),'apoyo',a.apoyo.toFixed(3)+'>'+b.apoyo.toFixed(3),'| ojo-mirilla',b.ojo.toFixed(4),'paralelo',b.recto.toFixed(5),'| giro máx',Math.max(...a.giros).toFixed(2)+'>'+Math.max(...b.giros).toFixed(2),'| tirón añadido',tiron.toFixed(3),'hueso',donde%8,'acción',Math.floor(donde/8/132)%6,'paso',Math.floor(donde/8/132/6),'fotograma',Math.floor(donde/8)%132)
  assert(b.agarre<.002,'la mano izquierda se separa de la pieza')
  assert(b.apoyo<.07,'la mano derecha no llega a la pieza')
  assert(b.torso<.04,'la pieza entra en el cuerpo o en el bolso')
  assert(b.cabeza<.02,'la pieza entra en la cara')
  assert(b.ojo<.03,'el ojo no mira por la mirilla')
  assert(b.recto>.9999,'el cañón y la mirada no van paralelos')
  assert(Math.max(...b.giros)<1.1*Math.max(.8,...a.giros),'hay un tirón')
  // La marcha en Natural con la KX-45, aprobada en Nico, no cambia.
  if(!oli&&pieza===1)for(let i=(132*6+90)*8;i<132*7*8;i++)assert(Math.abs(a.giros[i]-b.giros[i])<1e-5)
 }
}
