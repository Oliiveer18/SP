import {postura,impulso} from './secuencia-brazos.js'
import {restos,recargaVisual,hideReserve} from './restos.js'
import {animarEquipo} from './pose-visor.js'
import {mirillas} from './mirillas.js'
import * as T from 'three'
export const modelos=[
 {nombre:'Puños',clase:'Cuerpo a cuerpo'},
 {nombre:'KX-45',clase:'Pistola',color:0xff9a52,accent:0xb74a27,coste:26,pausa:.39,puntos:36,sonido:'brasa'},
 {nombre:'VÝPER-9',clase:'Subfusil',color:0x84e7d2,accent:0x377c79,coste:12,pausa:.153,puntos:16,sonido:'marea'}
]
const $=s=>document.getElementById(s)
export function arsenal(api,actor){
 const {scene,B,C,group,at,batchParts,lit,sign,mesh,V,sound}=api
 const mount=group(0,0,0,scene),front=V(),origin=V(),goal=V(),pivot=V(),axis=V(0,0,1)
 const art=coleccion(api,mount),fx=restos(scene,sound),{m}=actor
 if(m.mira)mirillas(art)
 const practice=document.documentElement.hasAttribute('data-practica')
 const capacity=[0,6,12],rounds=capacity.slice()
 let pending=null
 let reload=0
 const trace=mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),0,0,0,scene)
 trace.castShadow=trace.receiveShadow=trace.visible=false
 const sparks=mesh(new T.OctahedronGeometry(.089),lit(0xffe6a3),0,0,0,scene)
 sparks.castShadow=sparks.receiveShadow=sparks.visible=false
 let index=0,energy=100,cool=0,flash=0,draw=0,lift=0,raise=0,lock=false,manual=false,delay=0,queued=0,swap=0,trigger=false
 const cards=Array.from($('slots').children)
 cards.forEach((b,i)=>b.onclick=()=>select(i))
 function select(i){
  if(i===index&&draw)return
  if(art[index]){const part=art[index].userData.insert;part.visible=true;part.position.y=part.userData.base}
  pending=null;reload=0;index=i;draw=1;queued=0;trigger=false;swap=.185
  cards.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  art.forEach((obj,j)=>{if(obj)obj.visible=i===j})
  mount.visible=i!==0
  $('energy').hidden=!i
  $('slots').style.setProperty('--tone',i===2?'#8ce2d2':'#ffa56f')
  if(i)sound('equip',0,i)
  else sound('ui')
 }
 select(practice?1:0)
 let alertness=0,intensity=0
 function controls(input,dt,enabled,pressure=false){
  if(input.swap&&enabled)select((index+1)%3)
  if(input.slot!==null&&enabled)select(input.slot)
  if((input.fire||input.aim)&&enabled&&!index)select(1)
  if(practice&&input.refill&&enabled&&index&&!reload&&rounds[index]<capacity[index]){
   reload=.001;queued=0
  }
  if(input.fire&&enabled&&!reload){queued=.46;delay=.113;pending=input.cursor?{hit:input.cursor.hit,point:input.cursor.point.clone()}:null}
  delay-=dt
  queued=Math.max(0,queued-dt);cool-=dt;swap-=dt
  if(!queued)pending=null
  trigger=enabled&&!!index&&(queued>0||index===2&&input.auto)
  manual=enabled&&!!index&&(input.aim||trigger||input.look!==null)
  raise=T.MathUtils.damp(raise,manual||cool>0?1:0,19,dt)
  const engaged=enabled&&index&&(manual||cool>0)
  alertness=T.MathUtils.damp(alertness,enabled&&index&&pressure&&!engaged?1:0,m.guardia?5:9,dt)
  m.equipado=!!index
  // El cuerpo entra en guardia con la pieza. Sin guardia propia, solo cambia el tronco.
  m.alerta=m.guardia&&index?alertness*alertness*(3-2*alertness):0
  intensity=T.MathUtils.damp(intensity,engaged?1:0,11,dt)
  if(practice){
   lock=!!index&&!rounds[index]
   energy=index?100*rounds[index]/capacity[index]:100
   const label=modelos[index].nombre+(index?' · '+rounds[index]+' / '+capacity[index]:'')
   if($('rounds').textContent!==label)$('rounds').textContent=label
  }else{
  if(cool<-.28)energy=Math.min(100,energy+dt*36)
  if(energy>=45)lock=false
  }
  $('energyFill').style.transform='scaleX('+energy/100+')'
  $('energy').classList.toggle('low',lock)
 }
 function shot(facing,d,valid,enabled,alcance=7){
  if(!index||!enabled||!trigger||cool>0||swap>0||delay>0||lock||reload)return 0
  const def=modelos[index]
  if(!practice&&energy<def.coste){lock=true;reload=.001;queued=0;return 0}
  if(practice)rounds[index]--
  else energy-=def.coste
  cool=def.pausa;queued=0;flash=.101;lift=1
  const hit=valid&&d<alcance&&(pending?pending.hit:facing>.965)
  sound(def.sonido)
  if(hit)sound('spark',Math.sin(actor.root.rotation.y)*d)
  return hit?def.puntos:0
 }
 let cursor
 function pose(dt,target,visible,boxes,connected,mouse){
  cursor=mouse
  const root=actor.root,p=root.position,yaw=root.rotation.y
  draw=Math.max(0,draw-dt*(index===2?3.5:4.85));lift*=Math.exp(-dt*17)
  mount.visible=!!index&&visible
  $('sight').hidden=!mount.visible||raise<.45
  fx.tick(dt)
  if(!mount.visible){
   hideReserve(m)
   // Apuntar baja la cabeza hasta la mirilla. Al soltar la pieza vuelve a su sitio.
   if(m.cuello)m.head.position.copy(m.cuello)
  }
  if(mount.visible){
   const prev=reload
   if(reload)reload=Math.min(1,reload+dt/(index===1?1.45:1.65))
   const charge=postura(reload)
   animarEquipo(actor,index,mount,raise*(1-charge),draw,lift,charge,impulso(reload),alertness,intensity,reload)
   recargaVisual(art[index].userData.insert,reload,prev,mount,index,p.y,fx,sound,actor)
   if(reload===1){if(practice)rounds[index]=capacity[index];reload=0}
   if(flash===.101)fx.emit(mount,index,p.y)
   origin.set(0,.24,index===1?.64:.97).multiplyScalar(.405).applyMatrix4(mount.matrixWorld)
   goal.copy(p);goal.y+=1.38;goal.x+=Math.sin(yaw)*3;goal.z+=Math.cos(yaw)*3
   if(flash===.101&&pending)goal.copy(pending.point)
   else if(cursor)goal.copy(cursor.point)
   else if(connected){goal.copy(target);goal.y+=1.28}
   if(flash===.101){
    front.subVectors(goal,origin)
    trace.position.lerpVectors(origin,goal,.5);trace.scale.set(.016,.016,front.length())
    trace.quaternion.setFromUnitVectors(axis,front.normalize());trace.material.color.setHex(modelos[index].color)
    sparks.position.copy(origin)
   }
  }
  trace.visible=flash>0&&mount.visible;sparks.visible=trace.visible&&flash>.049
  if(trace.visible){trace.material.opacity=.8*flash/.101;boxes.push([trace.position.x,1.49,trace.position.z,4,.87,4])}
  flash=Math.max(0,flash-dt)
 }
 function marker(camera){
  if($('sight').hidden)return
  if(cursor){
   $('sight').style.transform='translate('+(cursor.x-12)+'px,'+(cursor.y-12)+'px)'
   return
  }
  pivot.copy(goal).project(camera)
  $('sight').style.transform='translate('+((pivot.x+1)*innerWidth/2-12)+'px,'+((1-pivot.y)*innerHeight/2-12)+'px)'
 }
 return {controls,pose,marker,shot,get lift(){return lift},get index(){return index},get aiming(){return manual||cool>0},get alert(){return alertness>.5},get reloading(){return reload>0},get locked(){return lock},mount,get active(){return mount.visible}}
}

// Identidad de la colección. Se dibuja una vez por modelo y se comparte
// entre ambas caras. En el barrio se conservan los lotes por color de vértice.
function insignia(def){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=224
 const c=canvas.getContext('2d'),accent='#'+def.color.toString(16).padStart(6,'0')
 const bg=c.createLinearGradient(0,0,0,224)
 bg.addColorStop(0,'#2c373b');bg.addColorStop(1,'#11191e')
 c.fillStyle=bg;c.fillRect(0,0,768,224)
 c.strokeStyle='#647074';c.lineWidth=5;c.strokeRect(4,4,760,216)
 c.fillStyle=accent
 for(let k=0;k<3;k++){
  c.beginPath();c.moveTo(30+k*29,147);c.lineTo(57+k*29,52);c.lineTo(77+k*29,52);c.lineTo(50+k*29,147);c.fill()
 }
 c.textBaseline='middle';c.textAlign='center';c.fillStyle='#efe9d8'
 c.font='italic 1000 140px Arial';c.fillText(def.nombre,438,100,552)
 c.fillStyle=accent;c.fillRect(32,177,106,7);c.fillRect(528,177,202,7)
 c.font='bold 34px monospace';c.fillText('SANTA PALMA  /  13',335,182,345)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
export function coleccion({group,at,B,C,lit,batchParts},mount){
 const black=0x151d22,carbon=0x303b42,metal=0x637179,edge=0x869296,shadow=0x0b1216
 return modelos.map((def,i)=>{
  if(!i)return null
  const obj=group(0,0,0,mount),long=i===2,lamp=lit(def.color),badge=insignia(def)
  const insert=group(0,long?-.034:-.122,long?.34:-.043,obj)
  insert.userData.base=insert.position.y
  obj.userData.insert=insert
  at(obj,()=>{
   B(0,.026,-.014,.158,.355,.195,black,.038).rotation.x=.22

   B(0,.223,long?.232:.17,long?.254:.211,long?.244:.189,long?.99:.744,carbon,.041)
   B(0,.304,long?.237:.18,long?.276:.224,.138,long?.94:.757,long?0x53636b:metal,.029)
   B(0,.381,.02,.119,.021,.294,black,.008)
   B(0,.392,.11,.048,.013,.081,lamp)
   if(long){
    B(0,.194,-.319,.182,.153,.356,black,.034)
    B(0,.156,-.522,.205,.317,.103,metal,.023)
    B(0,.15,.661,.292,.286,.455,black,.052)


    B(0,.419,.03,.203,.081,.271,carbon,.018)
   }
   // Filetes de luz, paneles satinados y marcas de la serie.
   const wall=long?.138:.112
   for(const side of [-1,1]){
    const x=side*wall
    B(x,.336,long?.23:.175,.004,.006,long?.888:.694,edge)
    B(side*(long?.128:.106),.218,.09,.005,.009,long?.645:.538,shadow)
    B(x,.292,.098,.009,.093,.301,shadow,.004)
    B(x,.297,-.114,.012,.067,.111,shadow,.005)
    B(side*(long?.129:.106),.166,.101,.006,.008,.342,edge)
    for(let n=0;n<3;n++)B(side*(long?.143:.123),.198,.219+n*.019,.004,.024,.008,shadow).rotation.x=.29
    for(const z of [-.138,long?.396:.326]){
     C(side*(long?.129:.106),.175,z,.016,.009,shadow,10).rotation.z=Math.PI/2
     C(side*(long?.134:.111),.175,z,.009,.004,metal,8).rotation.z=Math.PI/2
    }
    B(side*.08,.018,-.015,.009,.22,.155,shadow,.004).rotation.x=.22

    if(long){
     B(side*.146,.148,.669,.009,.171,.344,carbon,.004)
     B(side*.152,.161,.672,.005,.123,.306,shadow)
     for(let k=0;k<5;k++)B(side*.156,.161,.569+.051*k,.008,.092,.019,carbon).rotation.x=-.27
     B(side*.153,.077,.665,.006,.009,.273,def.accent)
     B(side*.104,.156,-.522,.007,.232,.054,carbon)
     B(side*.092,.188,-.344,.007,.024,.206,def.accent)
     B(side*.102,.416,.028,.007,.024,.19,shadow)


    }
    for(let k=0;k<4;k++)B(side*.084,-.085+k*.05,-.015+k*.011,.012,.017,.127,metal,.003).rotation.x=.18
    for(let k=0;k<(long?6:3);k++)B(side*(long?.14:.112),.294,(long?.311:.32)+k*.055,.017,.101,.027,black,.004).rotation.x=-.27
    B(side*(long?.133:.113),.198,.099,.016,.026,.354,def.accent,.005)
    B(side*(long?.149:.122),.297,-.114,.009,.031,.078,lamp,.005)
    const plate=new T.Mesh(new T.PlaneGeometry(.29,.084),badge)
    plate.position.set(side*(wall+.006),.292,.098)
    obj.add(plate)
    plate.rotation.y=side*Math.PI/2
   }
   const end=long?.916:.58
   for(const [z,r,c] of [[end-.021,.105,black],[end+.011,.086,def.accent],[end+.034,.057,black],[end+.051,.032,lamp]])C(0,.24,z,r,.038,c,24).rotation.x=Math.PI/2
  })
  batchParts(obj)
  at(insert,()=>{
   B(0,long?.074:.071,long?-.015:.004,.167,long?.425:.173,.204,carbon,.019).rotation.x=long?-.19:.22
   B(0,long?-.12:-.017,long?.028:0,.18,.058,.226,def.accent,.012)
   if(long)for(const side of [-1,1]){
    B(side*.085,-.003,.001,.007,.126,.136,shadow).rotation.x=-.19
    B(side*.09,-.038,.008,.005,.015,.122,def.accent).rotation.x=-.19
   }
  })
  batchParts(insert);obj.scale.setScalar(.405);return obj
 })
}
export {animarEquipo as posarModelo}
