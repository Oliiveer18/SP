import * as T from 'three'
import assert from 'node:assert/strict'
// Nico y Oli tal como los monta la partida. Marcha en todas direcciones, agachado, anillos y enlace de posturas.
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(o,k)=>o[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
Math.random=()=>.5
const {personaje}=await import('../personajes.js')
const {transicion}=await import('../transicion.js')
const {animarEquipo}=await import('../pose-visor.js')
const {gesto}=await import('../gestos.js')
const dt=1/60,v=new T.Vector3()
for(const nombre of ['nico','oli']){
 const a=personaje(nombre,null),{m}=a
 assert.ok(m.mira&&m.guardia&&m.funda!==null,'faltan los ajustes de equipo')
 let t=0
 const anda=(n,quiere,dir=0)=>{let s;for(let i=0;i<n;i++)s=a.pose(dt,quiere,t+=dt,dir);return s}
 // La partida mueve al personaje con la velocidad que devuelve la marcha.
 for(const quiere of [.62,1,2])for(const dir of [0,.8,1.57,3.14,-1.57]){
  const s=anda(90,quiere,dir)
  assert.ok(s>.2&&s<5,nombre+' velocidad '+s)
  let suelo=9
  for(let i=0;i<60;i++){
   a.pose(dt,quiere,t+=dt,dir);a.root.updateMatrixWorld(true)
   for(const l of m.limbs)suelo=Math.min(suelo,l.foot.getWorldPosition(v).y)
  }
  assert.ok(suelo>.05&&suelo<.2,nombre+' pie a '+suelo)
 }
 // El agachado de la partida baja el cuerpo una sola vez.
 anda(120,0);const alto=m.hips.position.y
 m.duck=1;anda(120,0);const baja=alto-m.hips.position.y
 assert.ok(baja>.7&&baja<.88,nombre+' agachado '+baja)
 m.duck=0
 // Los anillos del inventario se ponen y se quitan.
 const visibles=()=>m.limbs.find(l=>l.s===1).digits.fingers[2].finger.children.filter(o=>o.isGroup&&o.visible&&o.children.length===2).length
 a.equip(['sello']);const con=visibles();a.equip([]);assert.equal(con-visibles(),1)
 // De una pieza a los puños y vuelta, ningún hueso salta.
 const enlazar=transicion(m),mount=new T.Group(),huesos=[m.torso,m.head,...m.limbs.flatMap(l=>[l.arm,l.fore,l.hand])]
 let previa=huesos.map(o=>o.quaternion.clone()),peor=0,agarre=0,ref
 const nada={charge:0,punch:0,side:1,flinch:0,block:0,fall:0,reach:0,evade:0}
 for(let i=0;i<240;i++){
  const pieza=[1,0,2,1,0,1][Math.floor(i/40)]
  m.equipado=!!pieza;m.caracter=0
  a.pose(dt,0,t+=dt);gesto(a,{...nada,guard:pieza?0:1},dt,t)
  if(pieza)animarEquipo(a,pieza,mount,i<40?1:0,0,0,0,0,i>=80?1:0,0,0)
  if(pieza){
   const l=m.limbs.find(l=>l.s===1);m.torso.updateWorldMatrix(true,true)
   ref=mount.matrix.clone().invert().multiply(l.hand.matrixWorld)
  }
  enlazar(dt,pieza,pieza?mount:null)
  if(pieza){
   const l=m.limbs.find(l=>l.s===1);m.torso.updateWorldMatrix(true,true)
   const ahora=mount.matrix.clone().invert().multiply(l.hand.matrixWorld)
   agarre=Math.max(agarre,...ahora.elements.map((x,k)=>Math.abs(x-ref.elements[k])))
  }
  if(i>1)huesos.forEach((o,k)=>{peor=Math.max(peor,o.quaternion.angleTo(previa[k])*57.3)})
  previa=huesos.map(o=>o.quaternion.clone())
 }
 assert.ok(peor<28,nombre+' salto de '+peor)
 assert.ok(agarre<1e-3,nombre+' la pieza se suelta '+agarre)
 console.log(nombre+': marcha, agachado, anillos y enlace correctos. Mayor giro por fotograma '+peor.toFixed(1)+'°')
}
// La luz del taller no debe aclarar tela, piel ni pelo en la calle.
{
 const T=await import('three'),{personaje}=await import('../personajes.js'),fuente=T.ShaderLib.physical
 for(const nombre of ['oli','nico']){
  const vistos=new Set();let telas=0
  personaje(nombre,null).root.traverse(o=>{
   const m=o.material
   if(!o.isMesh||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.metalness>.5||vistos.has(m)||!m.customProgramCacheKey().endsWith('-calle'))return
   vistos.add(m)
   const s={uniforms:{},vertexShader:fuente.vertexShader,fragmentShader:fuente.fragmentShader};m.onBeforeCompile(s,null)
   if(!s.fragmentShader.includes('iblIrradiance=vec3(0.);'))throw Error(nombre+': luz ambiental del taller en '+m.name)
   if(s.fragmentShader.includes('sqrt(max(totalDiffuse'))throw Error(nombre+': borde de tela sin ajustar')
   if(s.fragmentShader.includes('vec3 fibra=totalDiffuse;'))telas++
  })
  if(vistos.size<5||!telas)throw Error(nombre+': faltan materiales de calle')
  console.log(nombre+': luz de calle en '+vistos.size+' materiales, '+telas+' telas')
 }
}
