import * as T from 'three'
import {piel} from './piel-volumen.js'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {tatuajes} from './tatuajes.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
for(const make of [nicoReal,retrato]){
 const a=make(),b=make()
 const head=o=>o.root.getObjectByName('Rostro y cuello')
 assert.notEqual(head(a).geometry,head(b).geometry)
 piel(b.root,make===nicoReal)
 assert.equal(head(a).material.roughness,.67)
 assert.equal(head(b).material.roughness,.76)
 let count=0
 b.root.traverse(o=>{
  if(o.material?.bumpScale!==.008)return
  const shader={...T.ShaderLib.standard,uniforms:{}}
  o.material.onBeforeCompile(shader)
  assert(shader.fragmentShader.includes('vec3 poro='))
  assert(shader.fragmentShader.includes('float pielVisible='))
  if(o===head(b))assert(shader.fragmentShader.includes('float densidad='))
  assert(shader.fragmentShader.includes('float wrapSkin='))
  assert(o.geometry.attributes.zonaPiel.array.every(Number.isFinite))
  if(o===head(b)){
   const m=o.geometry.attributes.zonaPiel
   const c=o.geometry.attributes.color,prev=head(a).geometry.attributes.color
   const values=Array.from({length:m.count},(_,i)=>m.getX(i))
   const delta=Array.from({length:m.count},(_,i)=>c.getY(i)/prev.getY(i)-1)
   console.log('Rugosidad',Math.min(...values),Math.max(...values),'Cambio verde',Math.min(...delta),Math.max(...delta))
   assert(Math.min(...values)<.65 && Math.min(...delta)<-.20)
  }
  count++
 })
 console.log(make.name,count)
 for(const o of [a,b])o.pose(.016,0,0)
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
 assert(b.uniforms.mapaTinta&&b.fragmentShader.includes('grafito')&&b.fragmentShader.includes('wrapSkin'))
 assert.notEqual(brazo.material.customProgramCacheKey(),clave)
 if(oli){
  const c=compilar(pielCuello)
  assert(c.uniforms.mapaV&&c.fragmentShader.includes('rojoV')&&c.fragmentShader.includes('densidad'))
 }
 console.log(make.name,'piel y tinta juntas')
}
