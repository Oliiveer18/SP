import * as T from 'three'
import {piel} from './piel-viva.js'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {tatuajes} from './tatuajes.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
for(const make of [nicoReal,retrato]){
 const a=make(),b=make(),cabeza=o=>o.root.getObjectByName('Rostro y cuello')
 const pieles=[]
 b.root.traverse(o=>{if(o.isMesh&&o.material?.bumpMap&&o.material.bumpScale===.016)pieles.push(o)})
 const antes=pieles.map(o=>Array.from(o.geometry.attributes.position.array))
 assert(pieles.includes(cabeza(b))&&pieles.length>3)
 piel(b.root,make===nicoReal)
 assert.equal(cabeza(a).geometry.attributes.zonaPiel,undefined,'la piel no debe afectar a otra copia')
 const mapas=new Set()
 pieles.forEach((o,i)=>{
  assert.deepEqual(Array.from(o.geometry.attributes.position.array),antes[i],'la forma aprobada no cambia')
  const zona=o.geometry.attributes.zonaPiel.array
  assert(zona.every(v=>Number.isFinite(v)&&v>=0&&v<=1.001))
  assert(o.geometry.attributes.reposoPiel.array.every(Number.isFinite))
  mapas.add(o.material.map)
  const shader={...T.ShaderLib.standard,uniforms:{}}
  o.material.onBeforeCompile(shader)
  for(const s of ['pesoP','bajoPiel','bordeP','directSpecular*vec3'])assert(shader.fragmentShader.includes(s),s)
  // Un nombre declarado dos veces dejaría la cabeza sin dibujar.
  const cuerpo=shader.fragmentShader.slice(shader.fragmentShader.indexOf('void main'))
  const nombres=[...cuerpo.matchAll(/^\s*(?:float|vec[234]) (\w+)\s*=/gm)].map(m=>m[1])
  assert.equal(nombres.filter(n=>/P$|^grano$|^densidad$/.test(n)&&nombres.filter(m=>m===n).length>1).length,0)
 })
 assert.equal(mapas.size,1,'un solo mapa para toda la piel')
 console.log(make.name,pieles.length,'pieles')
 b.pose(.016,0,0)
}
// La piel definitiva se aplica después de la tinta y debe conservarla.
const vacio=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='createImageData'?(x,y)=>({data:new Uint8ClampedArray(x*y*4)}):()=>vacio,set:(o,k,v)=>(o[k]=v,true)})
globalThis.document={createElementNS:()=>({getContext:()=>vacio}),createElement:()=>({getContext:()=>vacio})}
for(const make of [nicoReal,retrato]){
 const actor=make(),oli=make===retrato
 const {piel:brazo,pielCuello}=tatuajes(actor,oli)
 const clave=brazo.material.customProgramCacheKey()
 piel(actor.root,!oli)
 const compilar=o=>{const s={...T.ShaderLib.standard,uniforms:{}};o.material.onBeforeCompile(s);return s}
 const b=compilar(brazo)
 assert(b.uniforms.mapaTinta&&b.fragmentShader.includes('grafito')&&b.fragmentShader.includes('bajoPiel'))
 assert.notEqual(brazo.material.customProgramCacheKey(),clave)
 if(oli){
  const c=compilar(pielCuello)
  assert(c.uniforms.mapaV&&c.fragmentShader.includes('rojoV')&&c.fragmentShader.includes('densidad'))
 }
 console.log(make.name,'piel y tinta juntas')
}
