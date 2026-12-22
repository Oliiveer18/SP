import {origenFunda,giroFunda} from './funda.js'
import {separarBrazo} from './espacio-corporal.js'
import {Vector3,Quaternion,Euler,Matrix4,MathUtils} from 'three'
const down=new Vector3(0,-1,0),dir=new Vector3(),pole=new Vector3(),elbow=new Vector3(),tmp=new Vector3(),wrist=new Vector3()
const relaxed=new Quaternion(),tmpRotation=new Quaternion(),offset=new Vector3(.145,.012,-.245)
const joint=new Quaternion(),bend=new Quaternion(),orientation=new Quaternion(),q=new Quaternion()
const pos=new Vector3(),scale=new Vector3().setScalar(1/.32),euler=new Euler(),matrix=new Matrix4()
const {sin,cos,PI}=Math
const mix=MathUtils.lerp, curl=[.87,1,1,.91]
// Dos segmentos, sin búsquedas iterativas. Todo se calcula en coordenadas
// locales del torso para que la animación respete la escala de cada personaje.
function solve(l,target,rotation,width,grip=1,blendPole=0){
 const {arm,fore,hand,digits,s}=l
 const a=fore.position.length(),b=hand.position.length()
 dir.subVectors(target,arm.position)
 const d=MathUtils.clamp(dir.length(),Math.abs(a-b)+.002,a+b-.002)
 dir.normalize()
 const along=(a*a+d*d-b*b)/(2*d)
 pole.set(s*(width+1.25*blendPole),-1,width>1?1.26:-.28+1.6*blendPole)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 elbow.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
 arm.quaternion.setFromUnitVectors(down,tmp.copy(elbow).normalize())
 joint.setFromUnitVectors(down,tmp.copy(dir).multiplyScalar(d).sub(elbow).normalize())
 fore.quaternion.copy(arm.quaternion).invert().multiply(joint)
 hand.quaternion.copy(joint).invert().multiply(rotation)
 for(const {finger,mid,tip,j} of digits.fingers){
  const u=curl[j]
  const w=MathUtils.smoothstep(grip,0,.91+.03*j)
  finger.rotation.x=mix(finger.rotation.x,(1.5-j)*.033,w)
  finger.rotation.z=mix(finger.rotation.z,-s*.55*u,w)
  mid.rotation.z=mix(mid.rotation.z,-s*1.14*u,w)
  tip.rotation.z=mix(tip.rotation.z,-s*.92*u,w)
 }
 digits.thumb.rotation.x=mix(digits.thumb.rotation.x,-.29,grip)
 digits.thumb.rotation.z=mix(digits.thumb.rotation.z,-s*.95,grip)
 digits.end.rotation.z=mix(digits.end.rotation.z,-s*.78,grip)
}
export function animarEquipo(actor,index,mount,raise=0,draw=0,lift=0,charge=0,pulse=0,alertness=0,intensity=0,cycle=0){
 const {m}=actor,{torso,head,limbs}=m
 const long=index===2,phase=m.stepPhase||0,t=m.poseTime||0,motion=m.motion||0,run=m.running||0
 const f=raise*raise*(3-2*raise),u=draw*draw*(3-2*draw)
 // La postura cambia la expresión corporal sin alterar el ciclo de los pies.
 const alert=alertness*(1-f)*(1-u)*(1-charge),focus=intensity*f
 const inspect=MathUtils.smoothstep(cycle,.07,.29)*(1-MathUtils.smoothstep(cycle,.65,.89))

 const scan=sin(t*1.72+.38*sin(t*.71))
 torso.rotation.x+=.086*alert+.052*focus+.072*f-.056*lift
 torso.rotation.y+=.038*alert*scan+.021*focus*motion*sin(phase-.24)
 head.rotation.y+=.162*alert*scan-.025*focus*sin(phase)
 head.rotation.x-=.085*alert+.064*focus
 head.rotation.z+=.045*alert*sin(t*1.2)+(long?-.155:.105)*f+.065*inspect
 head.rotation.x+=.16*f+.12*inspect+.035*lift
 const swing=sin(phase)*motion,step=cos(2*phase-.49)*motion,breath=sin(t*2.35)
 const weight=(long?.55:1)*(1-.55*f)
 const tilt=long?.93:1.24
 const snap=lift*(long?.075:.145)
 const blend=sin(PI*u)
 torso.rotation.y+=long?-.115+.805*f:-.055-.072*f
 torso.rotation.x+=.035*f+.049*run-.025*lift
 head.rotation.y+=(long?-.729:.104)*f
 head.rotation.x-=.057*f+.029*run
 const sway=weight*(.062*swing+.014*sin(t*1.36))
 if(long){
  pos.set(.018+.045*f+.025*u+sway,.87+.519*f-.018*u+.033*step+.016*breath,.845+.142*f+.046*u-.058*lift-.055*run)
 }else{
  pos.set(.54-.254*f+.147*u+sway,.525+.763*f-.10*u+.057*step+.019*breath,.79+.681*f-.26*u-.107*lift-.108*run)
 }
 pos.y+=(long?.555:.72)*f+.053*lift+.12*inspect
 pos.x-=(long?.01:.21)*f
 if(long)pos.y+=.31*alert+.025*focus*step
 else pos.z-=.16*f
 // Gesto de recarga de energía del visor.
 torso.rotation.y+=charge*(long?.19:.28)
 head.rotation.x+=.23*charge-.045*pulse
 pos.y+=(long?.15:.59)*charge+.055*pulse
 pos.z+=(long?-.05:.53)*charge
 pos.x-=(long?.04:.54)*charge
 // Acento corto compartido por la silueta y los dos brazos.
 const flick=MathUtils.smoothstep(cycle,.115,.2)*(1-MathUtils.smoothstep(cycle,.2,.31))
 const prep=MathUtils.smoothstep(cycle,.045,.135)*(1-MathUtils.smoothstep(cycle,.135,.205))
 const accent=flick-.52*prep
 torso.rotation.y+=.105*accent
 torso.rotation.z-=.054*accent
 head.rotation.y-=.068*accent
 pos.x+=.105*accent
 pos.y+=.115*accent
 pos.z+=.045*accent
 const rx=-.14*f-(long?.38:0)*alert-charge*(long?.48:.73)-.09*pulse+tilt*(1-f)+(long?.3:.44)*u-snap+.013*breath+.054*step*weight+.053*run
 const ry=long?-.87+.18*f+.033*swing:-.21*(1-f)+.12*f+.068*swing*weight+.19*blend
 const rz=-.185*accent+charge*(long?.34:-.48)+.09*pulse+(long?-.14:.08)*(1-f)+.052*swing*weight-.24*blend-.03*lift
 orientation.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
 // Separar el volumen posterior del pecho antes de resolver los dos brazos.
 if(long){
  const z=tmp.set(0,0,1).applyQuaternion(bend.copy(orientation).invert())
  const back=.13*Math.abs(z.x)+.20*Math.abs(z.y)-.197*z.y+.727*z.z
  const gap=.56+back-pos.z
  pos.z+=.5*(gap+Math.sqrt(gap*gap+.0004))
 }
 // La malla y ambos contactos comparten la misma transformación en todo el ciclo.
 // Resolver primero el brazo que fija la transformación final del objeto.
 for(let k=limbs.length-1;k>=0;k--){
  const l=limbs[k]
  if(l.s<0&&!long){
   l.arm.rotation.z-=.135+.011*f
   l.arm.rotation.x=mix(l.arm.rotation.x,-.54+.13*swing,.75*f)
   l.fore.rotation.x=mix(l.fore.rotation.x,-1.23,.81*f)
   l.arm.rotation.y+=.39*f
   l.fore.rotation.x-=.89*alert+.11*focus
   separarBrazo(m,l,undefined,undefined,1-f)
   if(f>.00001){
    const influence=MathUtils.smoothstep(f,0,.62)
    joint.multiplyQuaternions(l.arm.quaternion,l.fore.quaternion)
    const home=tmp.copy(l.fore.position).applyQuaternion(l.arm.quaternion).add(l.arm.position)
    home.add(dir.copy(l.hand.position).applyQuaternion(joint))
    relaxed.copy(joint).multiply(l.hand.quaternion)
    wrist.set(-.164,-.055-.17*charge,-.18).applyQuaternion(orientation).add(pos)

    wrist.lerp(home,1-influence)
    wrist.z+=.62*sin(Math.PI*influence)
    wrist.x-=.22*sin(Math.PI*influence)
    q.copy(orientation).multiply(bend.setFromEuler(euler.set(-1.59,.18,-.21))).slerp(relaxed,1-influence)
    const saved=m.freeArm??=[new Quaternion(),new Quaternion(),new Quaternion()]
    saved[0].copy(l.arm.quaternion);saved[1].copy(l.fore.quaternion);saved[2].copy(l.hand.quaternion)
    solve(l,wrist,q,1.52,influence)
    separarBrazo(m,l)
    const relax=1-MathUtils.smoothstep(influence,0,.45)
    l.arm.quaternion.slerp(saved[0],relax)
    l.fore.quaternion.slerp(saved[1],relax)
    l.hand.quaternion.slerp(saved[2],relax)
   }
   continue
  }
  const left=l.s<0
  wrist.set(left?-.155:.145,left?.008:.012,(left?.405:0)-.245).applyQuaternion(orientation).add(pos)

  q.copy(orientation).multiply(bend.setFromEuler(euler.set(-PI/2-.075,left?.13:-.09,0,'YXZ')))
  // En reposo la mano prolonga el antebrazo. El objeto sigue el arco de
  // la muñeca, conservando el mismo contacto al mezclar las animaciones.
  const ease=long?0:(1-f)*(1-u)*(1-charge)
  solve(l,wrist,q,long?(left?2.45:1.55):.51,1,charge)
  if(ease>0){
   // La marcha nace del hombro y sigue el mismo compás que el brazo libre.
   const swingArm=cos(phase-.07)*motion
   const spread=.367+.018*motion+.097*motion*(1-Math.max(0,cos(m.direction||0)))
   const upper=tmpRotation.setFromEuler(euler.set(-.018-.44*alert-.19*swingArm*(1-.5*alert)+.016*breath,0,spread))
   l.arm.quaternion.slerp(upper,ease)
   l.fore.quaternion.slerp(relaxed.setFromEuler(euler.set(-.29-.63*alert-.18*run-.048*swingArm,0,-.074)),ease)
   l.hand.quaternion.slerp(relaxed.setFromEuler(euler.set(.065,-.14,.035)),ease)
   joint.multiplyQuaternions(l.arm.quaternion,l.fore.quaternion)
   wrist.copy(l.fore.position).applyQuaternion(l.arm.quaternion).add(l.arm.position)
   wrist.add(tmp.copy(l.hand.position).applyQuaternion(joint))
   orientation.copy(joint).multiply(l.hand.quaternion).multiply(bend.invert())
   pos.copy(wrist).sub(tmp.copy(offset).applyQuaternion(orientation))
  }
  if(!long)separarBrazo(m,l,pos,orientation,Math.max(ease,MathUtils.smoothstep(charge,0,.85)))
 }
 const transfer=MathUtils.smoothstep(cycle,.01,.30)*(1-MathUtils.smoothstep(cycle,.64,.99))
 if(transfer>0)animateCarry(m,limbs[0],cycle,long,transfer)
 torso.updateWorldMatrix(true,false)
 mount.matrixAutoUpdate=false
 matrix.compose(pos,orientation,scale)
 mount.matrix.multiplyMatrices(torso.matrixWorld,matrix)
 mount.matrixWorldNeedsUpdate=true
 mount.updateMatrixWorld(true)
}

// Un solo recorrido visual para el brazo y el objeto. Espacio local del torso.
const carryP=new Vector3(),carryQ=new Quaternion(),palm=new Vector3(-.145,-.028,-.203)
const before=[new Quaternion(),new Quaternion(),new Quaternion()]
function animateCarry(m,l,x,long,weight){
 const {arm,fore,hand}=l
 const progress=MathUtils.smoothstep(x,.325,.60)
 const arc=sin(PI*progress)
 const anchor=m.carry??={position:new Vector3(),quaternion:new Quaternion()}
 const home=anchor.position.copy(origenFunda)
 carryP.set(0,long?-.034:-.122,long?.34:-.043).multiplyScalar(.405/.32).applyQuaternion(orientation).add(pos)
 // Al salir, ganar altura antes de iniciar el arco lateral.
 const lateral=progress*progress*(2-progress)
 home.x=mix(home.x,carryP.x,lateral)
 home.z=mix(home.z,carryP.z,lateral)
 home.y=mix(home.y,carryP.y,progress)
 home.x-=arc*progress*(long?.24:.19)
 home.y+=.23*arc
 home.z+=.29*arc*progress
 carryQ.copy(giroFunda).slerp(orientation,lateral)
 anchor.quaternion.copy(carryQ)
 const pocket=1-MathUtils.smoothstep(x,.422,.54)
 wrist.copy(palm)
 wrist.x-=.158*pocket
 wrist.y+=.227*pocket
 wrist.z-=.055*pocket
 // Dejar sitio a los dedos también al soltar, sin desplazar el objeto.
 wrist.y-=long?.035*progress:.155*MathUtils.smoothstep(x,.46,.595)
 wrist.applyQuaternion(carryQ).add(home)
 q.copy(carryQ).multiply(bend.setFromEuler(euler.set(-1.54,.12,-.08)))
 before[0].copy(arm.quaternion);before[1].copy(fore.quaternion);before[2].copy(hand.quaternion)
 // Interpolar el extremo en el espacio del torso, no cada hueso por separado.
 joint.multiplyQuaternions(arm.quaternion,fore.quaternion)
 const original=tmp.copy(fore.position).applyQuaternion(arm.quaternion).add(arm.position)
 original.add(dir.copy(hand.position).applyQuaternion(joint))
 relaxed.copy(joint).multiply(hand.quaternion)
 // Soltar la referencia móvil antes de que el otro brazo baje.
 if(!long&&x>.64){
  const leave=MathUtils.smoothstep(x,.64,.77)
  wrist.lerp(dir.set(-.64,.92,1.04),leave)
  q.slerp(bend.setFromEuler(euler.set(-1.04,.12,-.16)),leave)
 }
 if(!long)wrist.y-=.065*MathUtils.smoothstep(x,.6,.68)*(1-MathUtils.smoothstep(x,.7,.78))
 wrist.lerp(original,1-weight)
 const curve=sin(PI*weight)
 wrist.x-=curve*(long?.14:x>.64?.24:.39)
 wrist.z+=curve*(long?.10:x>.64?.27:.46)
 if(!long&&x>.64){
  const clearance=.04*curve*curve
  wrist.x-=.62*clearance
  wrist.z+=.79*clearance
 }
 if(!long&&x>.64){
  dir.subVectors(wrist,arm.position)
  const d=dir.length(),limit=fore.position.length()+hand.position.length()-.05
  const soft=.5*(d-limit+Math.sqrt((d-limit)**2+.0064))
  wrist.addScaledVector(dir,-soft*curve/d)
 }
 q.slerp(relaxed,1-weight)
 solve(l,wrist,q,2.1,weight)
 const fade=1-MathUtils.smoothstep(weight,0,!long&&x>.64?.6:.24)
 arm.quaternion.slerp(before[0],fade)
 fore.quaternion.slerp(before[1],fade)
 hand.quaternion.slerp(before[2],fade)
 if(!long&&weight<.58)arm.rotation.z-=.115*sin(PI*weight/.58)**2
 // El pulgar se recoge antes de abrir la palma al volver.
 const tuck=long?0:MathUtils.smoothstep(x,.42,.55)*(1-MathUtils.smoothstep(x,.72,.81))
 l.digits.thumb.rotation.x+=.7*tuck
 const reach=pocket*weight
 l.digits.thumb.rotation.z=mix(l.digits.thumb.rotation.z,.03,reach)
 l.digits.end.rotation.z=mix(l.digits.end.rotation.z,.06,reach)
 const grip=MathUtils.smoothstep(x,.24,.315)*(1-MathUtils.smoothstep(x,.61,.70))
 for(const {finger,mid,tip} of l.digits.fingers){
  const relax=weight*(1-grip)
  finger.rotation.z*=1-.56*relax;mid.rotation.z*=1-.69*relax;tip.rotation.z*=1-.58*relax
 }
}
