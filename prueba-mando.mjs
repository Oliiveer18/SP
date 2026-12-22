import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('partida.js','utf8')
const controls=Function(`
 const keys=new Set(),tapped=new Set(),practice=true,api={sound:{tick(){}}}
 let prev={},menu='',mode='reto',padMode=false
 const near=()=>false
 ${src.slice(src.indexOf('function controls(dt,pad)'),src.indexOf('function turn(actor'))}
 return controls
`)()
const tick=(held=[],axes=[0,0,0,0])=>controls(1/60,{axes,buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i)}))})
const shot=tick([6,7],[0,0,1,0])
assert.equal(shot.look,Math.PI/2)
assert.ok(shot.aim&&shot.fire)
assert.equal(tick([6,7]).fire,false)
assert.ok(tick([2]).refill)
assert.ok(tick([15]).swap)
assert.equal(controls(1/60,null).look,null)
console.log('OK · stick derecho, L2, R2, cuadrado, cruceta y desconexión simulada')
