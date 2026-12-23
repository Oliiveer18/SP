import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
import {oro} from './oro.js'
import {cristales} from './cristales.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
const caja=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.clone()}
for(const crear of [retrato,nicoReal]){
 const actor=crear(),oli=crear===retrato
 tejidos(actor,oli);coser(actor,oli);oro(actor)
 const antes=new Map()
 actor.root.traverse(o=>{if(o.isMesh)antes.set(o,[o.material,o.geometry,caja(o)])})
 const {lentes,esferas,gemas}=cristales(actor)
 assert.deepEqual([lentes.length,esferas.length,gemas.length],oli?[2,0,0]:[0,2,2])
 const nuevos=new Set([...lentes,...esferas,...gemas])
 for(const [o,[mat,g,b]] of antes){
  if(!nuevos.has(o)){assert.equal(o.material,mat);assert.equal(o.geometry,g);continue}
  for(const k of ['position','normal'])assert(o.geometry.attributes[k].array.every(Number.isFinite),k)
  // Misma silueta que la pieza aprobada, vista de frente.
  const c=caja(o)
  for(const eje of ['x','y'])for(const l of ['min','max'])assert(Math.abs(c[l][eje]-b[l][eje])<(esferas.includes(o)?.02:.004),'silueta distinta')
 }
 for(const lente of lentes)assert(caja(lente).max.z===0,'la lente taparía el brillo del ojo')
 for(const pace of [0,1,2])actor.pose(.016,pace,.5)
 console.log('OK ·',crear.name,'· lentes',lentes.length,'· relojes',esferas.length,'· gemas',gemas.length)
}
