import * as T from 'three'
import {piel} from './piel-volumen.js'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
import {tejidos} from './tejidos.js'
for(const crear of [retrato,nicoReal]){
 const actor=crear(),base=actor.m.torso.children.find(o=>o.userData.kind==='shell').material
 const before=new Map()
 actor.root.traverse(o=>{if(o.isMesh)before.set(o,[o.material,o.geometry])})
 tejidos(actor,crear===retrato)
 let mangas=0
 for(const [o,[mat,g]] of before){
  if(mat===o.material)continue
  assert.equal(mat,base)
  assert.deepEqual(o.geometry.attributes.position.array,g.attributes.position.array)
  assert(o.geometry.attributes.color.array.every(Number.isFinite))
  assert.equal(o.geometry.attributes.tensionTela.count,g.attributes.position.count)
  if(o.isSkinnedMesh)mangas++
 }
 assert.equal(mangas,2)
 for(const pace of [0,1,2])actor.pose(.016,pace,.5)
 console.log('OK ·',crear.name,'· tejido aislado, dos mangas y geometría intacta')
}
