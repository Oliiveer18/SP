import assert from 'node:assert/strict'
import {entrada} from './entrada-practica.js'
globalThis.innerWidth=844
globalThis.document={documentElement:{classList:{add(){}}}}
globalThis.window={addEventListener(){}}
const canvas={setPointerCapture(){}},keys=new Set(),actions=[]
const state=entrada(canvas,()=>actions.push('duck'),keys,k=>actions.push(k))
function event(type,id,x,y,extra={}){
 canvas['onpointer'+type]({type:'pointer'+type,pointerType:'touch',pointerId:id,clientX:x,clientY:y,timeStamp:100,...extra})
}
event('down',1,110,220)
event('move',1,190,220)
event('down',2,640,170)
assert(state.aim&&state.run&&state.x===1)
event('up',2,640,170)
assert(!state.aim&&state.run)
event('cancel',1,190,220)
assert.equal(state.x,0)
event('down',3,90,90);event('up',3,90,90)
for(const dy of [80,-80]){
 event('down',4,680,200);event('move',4,680,200+dy);event('up',4,680,200+dy)
}
event('down',5,700,140);event('cancel',5,700,140)
assert.deepEqual(actions,['KeyJ','duck','KeyR','KeyV'])
event('down',6,100,100,{pointerType:'mouse',button:2})
assert(state.aim)
event('up',6,100,100,{pointerType:'mouse'})
assert(!state.aim)
console.log('OK · dos dedos, carrera, postura, acciones, cancelación y ratón')
import {crearCursor} from './cursor-practica.js'
import {Vector3,OrthographicCamera} from 'three'
const project=crearCursor(),p=new Vector3(),r=new Vector3(3,0,0)
for(const angle of [0,.5,-.4]){
 const camera=new OrthographicCamera(-8,8,4,-4,.1,100)
 camera.position.set(angle*10,8,10);camera.lookAt(p);camera.updateMatrixWorld()
 for(const offset of [0,1,-1]){
  const a=new Vector3(3,1+offset*2.5,0).project(camera)
  const c=project({x:(1+a.x)*400,y:(1-a.y)*200},camera,p,r,800,400)
  assert.equal(c.hit,offset===0)
  const b=c.point.clone().project(camera)
  assert(Math.hypot(a.x-b.x,a.y-b.y)<1e-7)
 }
}
console.log('OK · proyección del cursor y clics fuera del rival')
const cam=new OrthographicCamera(-8,8,4,-4,.1,100)
cam.position.set(0,8,10);cam.lookAt(p);cam.updateMatrixWorld()
const click=(x,y)=>project({x,y},cam,p,r,800,400).hit
assert(click(690,161),'Darío entre Nico y el cursor')
assert(click(475,161),'cursor en la dirección de Darío')
assert(!click(240,161),'dirección contraria')
assert(!click(690,310),'fuera de trayectoria')
console.log('OK · trayectoria en pantalla')
