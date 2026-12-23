import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
import {oro} from './oro.js'
import {cristales} from './cristales.js'
import {tatuajes} from './tatuajes.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
for(const crear of [retrato,nicoReal]){
 const actor=crear(),oli=crear===retrato
 tejidos(actor,oli);coser(actor,oli);oro(actor);cristales(actor)
 const antes=new Map()
 actor.root.traverse(o=>{if(o.isMesh)antes.set(o,[o.material,o.geometry])})
 const {piel,mapa,pielCuello,mapaV}=tatuajes(actor,oli)
 assert.equal(!!pielCuello,oli,'la V roja es solo de Oli')
 for(const [o,[mat,g]] of antes){
  if(o===pielCuello){assert.equal(o.geometry,g);continue}
  if(o===piel){assert.notEqual(o.material,mat);assert.equal(o.geometry.attributes.position.count,g.attributes.position.count);continue}
  assert.equal(o.material,mat);assert.equal(o.geometry,g)
 }
 // Oli, brazo derecho con manga corta. Nico, brazo izquierdo.
 const lado=oli?-1:1
 assert.equal(actor.m.limbs.find(l=>l.hand===piel.parent).s,lado)
 if(oli)for(const {arm,s} of actor.m.limbs){
  const manga=arm.children.find(o=>o.isSkinnedMesh)
  assert.equal(manga.geometry.attributes.position.getY(0)>-1,s===lado,'la manga larga taparía el tatuaje')
 }
 const v=piel.geometry.attributes.tinta45
 let visibles=0
 const zona=[1,0,1,0]
 for(let i=0;i<v.count;i++){
  assert([v.getX(i),v.getY(i),v.getZ(i)].every(Number.isFinite))
  if(v.getZ(i)>.5&&v.getX(i)>0&&v.getX(i)<1&&v.getY(i)>0&&v.getY(i)<1){
   visibles++
   zona[0]=Math.min(zona[0],v.getX(i));zona[1]=Math.max(zona[1],v.getX(i))
   zona[2]=Math.min(zona[2],v.getY(i));zona[3]=Math.max(zona[3],v.getY(i))
  }
 }
 // El dibujo entero, de borde a borde, debe caer sobre la piel.
 assert(zona[0]<.1&&zona[1]>.9&&zona[2]<.1&&zona[3]>.9,'tatuaje recortado '+zona)
 // El material enlaza el dibujo. Evita perderlo al encadenar fases.
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
 piel.material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.mapaTinta.value,mapa)
 assert(shader.fragmentShader.includes('mapaTinta,vTinta'))
 if(oli){
  const s={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
  pielCuello.material.onBeforeCompile(s)
  assert.equal(s.uniforms.mapaV.value,mapaV)
  assert(s.uniforms.raiz&&s.fragmentShader.includes('densidad'),'la V no puede borrar el corte de pelo')
 }
 for(const pace of [0,1,2])actor.pose(.016,pace,.5)
 console.log('OK ·',crear.name,'· tatuaje sobre',visibles,'vértices')
}
assert(readFileSync(new URL('./tatuajes.py',import.meta.url),'utf8').includes('tatuajes(cast[1],!nico)'))
