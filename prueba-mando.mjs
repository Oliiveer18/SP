import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('partida.js','utf8')
const crear=Function('mundo',`
 const keys=new Set(),tapped=new Set(),practice=true,api={sound:{tick(){}}}
 let prev={},menu='',mode='reto',padMode=false
 const urbe=mundo
 const near=()=>false
 ${src.slice(src.indexOf('function controls(dt,pad'),src.indexOf('function turn(actor'))}
 return controls
`)
const paquete={cerca:false},controls=crear(paquete)
const tick=(held=[],axes=[0,0,0,0])=>controls(1/60,{axes,buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i)}))})
const shot=tick([6,7],[0,0,1,0])
assert.equal(shot.look,Math.PI/2)
assert.ok(shot.aim&&shot.fire)
assert.equal(tick([6,7]).fire,false)
assert.ok(tick([2]).refill)
tick();paquete.cerca=true;const coge=tick([2]);assert.ok(coge.using&&!coge.refill,'cuadrado coge el paquete sin recargar');paquete.cerca=false
assert.ok(tick([15]).swap)
assert.equal(controls(1/60,null).look,null)
tick()
const libre=held=>controls(1/60,{axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i)}))},true)
assert.ok(tick([1]).dodge);tick()
assert.ok(!libre([1]).dodge,'círculo ya no esquiva al hombro');libre([])
assert.ok(libre([3]).swap,'triángulo cambia de arma al hombro');assert.ok(!libre([3]).swap,'mantener no repite');libre([])
assert.ok(libre([0]).dodge,'✕ esquiva al hombro');libre([])
console.log('OK · stick derecho, L2, R2, cuadrado, cruceta y desconexión simulada')
