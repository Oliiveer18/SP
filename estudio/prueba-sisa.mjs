import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
for(const crear of [nicoReal,retrato]){
 const actor=crear(),oli=crear===retrato
 tejidos(actor,oli)
 const seams=coser(actor,oli)
 const torso=actor.m.torso.children.find(o=>o.userData.kind==='shell')
 const a=new T.Vector3(),b=new T.Vector3()
 let gap=0
 assert.equal(seams.length,2)
 for(let frame=0;frame<180;frame++){
  actor.pose(1/60,Math.floor(frame/60),frame/60)
  actor.root.updateMatrixWorld(true)
  for(const {manga,seam} of seams){
   assert.equal(new Set(seam.map(pair=>pair[1])).size,30)
   for(const [i,k] of seam){
    manga.getVertexPosition(i,a).applyMatrix4(manga.matrixWorld)
    torso.getVertexPosition(k,b).applyMatrix4(torso.matrixWorld)
    gap=Math.max(gap,a.distanceTo(b))
   }
  }
 }
 console.log(crear.name,'máxima separación',gap)
 assert(gap<1e-5)
}
