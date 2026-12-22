import assert from 'node:assert/strict'
import {nueva,en,cambiar,recoger,perder,guardar} from './patrimonio.mjs'
let s=nueva(),caja=en(s,'caja')[0],r=en(s,'rival')[0]
assert(recoger(s,r.num));assert(!recoger(s,r.num));assert(!cambiar(s,r.num))
const {o,dinero}=perder(s,()=>0)
assert.equal(o.lugar,'rival');assert.equal(dinero,240);assert.equal(s.banco,2400)
assert.equal(r.lugar,'rival');assert.equal(caja.lugar,'caja');assert.equal(s.bolsa,0)
assert(recoger(s,o.num));assert(guardar(s));assert(!guardar(s))
assert.deepEqual(o.historial,['Nico','Darío','Nico']);assert.equal(s.banco,2640)
assert(cambiar(s,o.num));assert(recoger(s,r.num));assert(guardar(s));assert(cambiar(s,r.num))
assert.equal(o.lugar,'caja');assert.equal(r.lugar,'puesto')
for(const a of en(s,'puesto'))cambiar(s,a.num)
assert(!perder(s).o)
for(let i=0;i<60;i++){
 s=JSON.parse(JSON.stringify(s))
 assert(recoger(s,en(s,'rival')[0].num));assert(guardar(s))
 assert.equal(new Set(s.objetos.map(a=>a.num)).size,s.objetos.length)
}
console.log('OK · pérdida, protección, recuperación, historial, sustitución y 60 entregas')
