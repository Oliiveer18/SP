import * as T from 'three'
import {pcfNativo} from './rendimiento.js'
import assert from 'node:assert/strict'
const light=new T.DirectionalLight();light.shadow.mapSize.set(2048,2048)
pcfNativo({shadowMap:{type:T.PCFShadowMap}},light)
assert(T.ShaderChunk.shadowmap_pars_fragment.includes('4.0*center+3.0*(east+north)+2.0*corner'))
for(const x of [0,.01,.499,.5,.75])for(const y of [0,.01,.499,.5,.85]){
 const taps=Array(9).fill(0)
 for(let j of [-1,0,1])for(let i of [-1,0,1]){taps[4+3*j+i]++;if(i||j)taps[4+3*Math.floor(y+j*.5)+Math.floor(x+i*.5)]++}
 const a=x>=.5?1:-1,b=y>=.5?3:-3,arr=Array(9).fill(1)
 arr[4]=4;arr[4+a]=arr[4+b]=3;arr[4+a+b]=2;assert.deepEqual(arr,taps)
}
console.log("PCF: 25/25")
