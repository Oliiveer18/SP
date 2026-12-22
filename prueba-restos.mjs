import {Scene,Group} from 'three'
import {restos,recargaVisual} from './restos.js'
import assert from 'node:assert/strict'
for(const index of [1,2])for(const rate of [.25,.5,1]){
 const scene=new Scene(),mount=new Group(),part=new Group()
 mount.position.y=1.35;mount.add(part);mount.updateMatrixWorld(true)
 part.userData.base=0
 const events=[]
 const sound=(kind,x,id,bounce)=>{
  events.push(kind);assert.equal(id,index)
  if(kind==='mag'||kind==='case'){
   const body=scene.children[kind==='case'?0:2]
   assert(Math.abs(body.position.y-(kind==='case'?.013:.037))<1e-6)
   assert(bounce===0||bounce===1)
  }
 }
 const fx=restos(scene,sound)
 fx.emit(mount,index,0)
 let prev=0
 for(let i=1;i<=360/rate;i++){
  const t=Math.min(1,i*rate/120)
  recargaVisual(part,t,prev,mount,index,0,fx,sound)
  if(t>.14&&t<.2)assert(part.visible&&part.position.y<0)
  if(prev<.2&&t>=.2){
   const falling=scene.children[2]
   assert(!part.visible&&falling.visible)
   assert(falling.children[0].position.length()<1e-8)
   assert(Math.abs(falling.position.y-mount.position.y-part.position.y)<1e-8)
  }
  prev=t
  fx.tick(rate/60)
 }
 assert.deepEqual(events.filter(x=>x.startsWith('rel')),['rel1','rel2','rel3'])
 for(const k of ['case','mag'])assert.equal(events.filter(x=>x===k).length,2)
 assert(part.visible&&part.position.y===0)
 assert(scene.children.every(x=>!x.visible))
 for(let i=0;i<80;i++)fx.emit(mount,index,0)
 assert.equal(scene.children.length,36)
}
console.log('OK · caída, sonido de contacto, rebote y reciclaje en ambos modelos a tres velocidades')
