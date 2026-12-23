import * as T from 'three'
import {retrato} from './oli-fundido.js'
import {nicoReal} from './nico-fundido.js'
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
import {oro} from './oro.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(obj,k)=>obj[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
const caja=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.clone()}
for(const crear of [retrato,nicoReal]){
 const actor=crear(),oli=crear===retrato
 tejidos(actor,oli);coser(actor,oli)
 const antes=new Map()
 let tri=0,luego=0
 const cuenta=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3
 actor.root.traverse(o=>{if(o.isMesh){antes.set(o,[o.material,o.geometry,caja(o)]);tri+=cuenta(o)}})
 const metal=new Set(oro(actor))
 for(const [o,[mat,g,b]] of antes){
  luego+=cuenta(o)
  if(!metal.has(o)){assert.equal(o.material,mat);assert.equal(o.geometry,g);continue}
  const a=o.geometry.attributes
  for(const k of ['position','normal','color'])assert(a[k].array.every(Number.isFinite),k)
  if(o.geometry.index)assert(o.geometry.index.array.every(i=>i<a.position.count))
  // Las piezas nuevas ocupan el mismo sitio que las aprobadas.
  const c=caja(o)
  assert(c.min.distanceTo(b.min)<.012&&c.max.distanceTo(b.max)<.012,'pieza desplazada')
 }
 for(const pace of [0,1,2])actor.pose(.016,pace,.5)
 assert(luego-tri<16000)
 console.log('OK ·',crear.name,'·',metal.size,'piezas de metal · triángulos añadidos',luego-tri)
}
