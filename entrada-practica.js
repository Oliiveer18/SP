// Cada contacto conserva su lado incluso al cruzar el centro.
export function entrada(canvas,posture,keys,press){
 const state={x:0,z:0,run:false,aim:false}
 let left,right
 const pos={x:0,y:0}
 function mouse(e){
  pos.x=e.clientX;pos.y=e.clientY;state.mouse=pos
 }
 const start=()=>document.documentElement.classList.add('started')
 function clear(){
  left=right=null;state.mouse=state.click=null
  Object.assign(state,{x:0,z:0,run:false,aim:false})
  keys.delete('KeyJ')
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  start()
  if(e.pointerType==='mouse'){
   mouse(e)
   if(e.button===2)state.aim=true
   if(e.button===0){state.click={...pos};keys.add('KeyJ');press('KeyJ')}
  }else{
   state.mouse=state.click=null
   const point={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,moved:false}
   if(e.clientX<innerWidth*.5){if(left)return;left=point}
   else{if(right)return;right=point;state.aim=true}
  }
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(e.pointerType==='mouse'){
   mouse(e)
   if((e.buttons&1)&&!keys.has('KeyJ')){keys.add('KeyJ');press('KeyJ')}
   if(!(e.buttons&1))keys.delete('KeyJ')
   state.aim=!!(e.buttons&2)
   return
  }
  const p=e.pointerId===left?.id?left:e.pointerId===right?.id?right:null
  if(!p)return
  const dx=e.clientX-p.x,dz=e.clientY-p.y,d=Math.hypot(dx,dz)
  if(d>10)p.moved=true
  if(p===left){
   const scale=Math.min(1,Math.max(0,(d-7)/37))/Math.max(1,d)
   state.x=dx*scale;state.z=dz*scale;state.run=d>68
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const ok=e.type==='pointerup'
  if(e.pointerType==='mouse'){
   mouse(e);state.aim=false;keys.delete('KeyJ');return}
  if(left?.id===e.pointerId){
   if(ok&&!left.moved&&e.timeStamp-left.t<320)posture()
   left=null;state.x=state.z=0;state.run=false
  }
  if(right?.id===e.pointerId){
   const dx=e.clientX-right.x,dy=e.clientY-right.y
   if(ok){
    if(dy>44&&dy>Math.abs(dx))press('KeyR')
    else if(dy< -44&&-dy>Math.abs(dx))press('KeyV')
    else if(!right.moved)press('KeyJ')
   }
   right=null;state.aim=false
  }
 }
 window.addEventListener('blur',clear)
 window.addEventListener('resize',clear)
 return Object.assign(state,{start,clear})
}
