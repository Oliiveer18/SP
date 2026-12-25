import * as T from 'three'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {buildSync} from 'esbuild'
import {rmSync} from 'node:fs'
import {lucesJustas,pcfNativo} from './rendimiento.js'
// La malla ligera no se separa de la original, medida aquí con otro método, y llega igual desde el código minificado.
const ctx=new Proxy({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)})},{get:(o,k)=>o[k]||(()=>ctx)})
globalThis.Path2D=class{constructor(){return ctx}}
globalThis.document={createElementNS:()=>ctx,createElement:()=>({getContext:()=>ctx})}
Math.random=()=>.5
const {personaje}=await import('./personajes.js')
buildSync({entryPoints:['aligerar.js'],bundle:true,minify:true,format:'esm',platform:'node',outfile:'_aligerar.min.mjs'})
const {ligeros}=await import('./_aligerar.min.mjs').finally(()=>rmSync('_aligerar.min.mjs'))
// Obrero falso: ejecuta el mismo texto que recibiría el navegador, sin nada más a mano.
const crear=codigo=>{const o={terminate(){},postMessage(d){setImmediate(()=>c.onmessage({data:d}))}},c=vm.createContext({postMessage:d=>o.onmessage({data:d}),Float32Array,Int32Array,Uint8Array,Uint16Array,Uint32Array});vm.runInContext(codigo,c);return o}
const tri=new T.Triangle(),p=new T.Vector3(),q=new T.Vector3()
function aparta(g,desde,hasta,paso){
 const P=g.attributes.position,b=hasta.array,cajas=[];let peor=0
 for(let i=0;i<b.length;i+=3){tri.setFromAttributeAndIndices(P,b[i],b[i+1],b[i+2]);cajas.push([tri.clone(),new T.Box3().setFromPoints([tri.a,tri.b,tri.c])])}
 for(let i=0;i<desde.array.length;i+=paso){p.fromBufferAttribute(P,desde.array[i]);let m=Infinity;for(const [t,c] of cajas)if(c.distanceToPoint(p)<m){t.closestPointToPoint(p,q);m=Math.min(m,q.distanceTo(p))}peor=Math.max(peor,m)}
 return peor
}
for(const nombre of ['oli','nico']){
 const a=personaje(nombre,null),mallas=new Map();a.root.traverse(o=>{if(o.isMesh&&o.geometry.index)mallas.set(o.geometry,[o,o.geometry.index])})
 const estado=ligeros([a.root],crear);while(estado.pendientes)await new Promise(k=>setImmediate(k));assert(!estado.fallo)
 a.root.updateMatrixWorld(true)
 estado.elige({x:9,z:0});let antes=0,luego=0,sombra=0,n=0,peor=0
 for(const [g,[o,lleno]] of mallas){
  const cerca=g.index,e=o.getWorldScale(p).x;antes+=lleno.count/3;luego+=cerca.count/3
  if(o.castShadow){o.onBeforeShadow();sombra+=g.index.count/3;o.onAfterShadow();assert.equal(g.index,cerca)}
  if(cerca!==lleno&&n++%4===0){const d=aparta(g,lleno,cerca,Math.max(1,lleno.count/250|0))*e;peor=Math.max(peor,d);assert(d<.00102,`${nombre} se separa ${d*1000} mm`)}
 }
 estado.elige({x:0,z:0});for(const [g,[,lleno]] of mallas)assert.equal(g.index,lleno,'De cerca vuelve la malla completa')
 assert(luego<antes*.7&&sombra<antes*.2)
 console.log(`${nombre}: ${Math.round(antes)} triángulos, ${Math.round(luego)} a distancia de juego y ${Math.round(sombra)} en la sombra. Separación máxima ${(peor*1000).toFixed(2)} mm`)
}
// Los recortes de luz siguen encajando con esta versión de Three.js.
const luz=new T.DirectionalLight();luz.shadow.mapSize.set(2048,2048);pcfNativo({shadowMap:{type:T.PCFShadowMap}},luz,true)
assert(lucesJustas());assert(T.ShaderChunk.shadowmap_pars_fragment.includes('if(true&&(todos<.5||todos>4.5))'))
assert.equal(T.ShaderChunk.lights_fragment_begin.split('if ( directLight.visible ) RE_Direct(').length,2)
console.log('OK · luces y sombras justas')
