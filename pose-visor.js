import {solve} from './brazo-ik.js'
import {pista} from './secuencia-brazos.js'
import {origenFunda,giroFunda} from './funda.js'
import {separarBrazo,salvarBultos} from './espacio-corporal.js'
import {Vector3,Quaternion,Euler,Matrix4,MathUtils} from 'three'
const dir=new Vector3(),tmp=new Vector3(),wrist=new Vector3()
const relaxed=new Quaternion(),tmpRotation=new Quaternion(),offset=new Vector3(.145,.012,-.245)
const joint=new Quaternion(),bend=new Quaternion(),orientation=new Quaternion(),q=new Quaternion()
const pos=new Vector3(),scale=new Vector3().setScalar(1/.32),euler=new Euler(),matrix=new Matrix4()
const {sin,cos,PI}=Math
const mix=MathUtils.lerp
export function animarEquipo(actor,index,mount,raise=0,draw=0,lift=0,charge=0,pulse=0,alertness=0,intensity=0,cycle=0){
 const {m}=actor,{torso,head,limbs}=m
 const long=index===2,phase=m.stepPhase||0,t=m.poseTime||0,motion=m.motion||0,run=m.running||0
 const f=raise*raise*(3-2*raise),u=draw*draw*(3-2*draw)
 // La postura cambia la expresión corporal sin alterar el ciclo de los pies.
 // Con guardia propia, la alerta es una postura a dos manos. Sin ella, la común.
 const guardia=m.guardia?.[index],vigila=guardia?MathUtils.smootherstep(alertness*(1-f)*(1-u)*(1-charge),0,1):0
 const alert=guardia?0:alertness*(1-f)*(1-u)*(1-charge),focus=intensity*f
 const inspect=pista(cycle,'mirada')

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
 // Sitio para la mejilla, según el ancho de la cara de cada personaje.
 if(long&&m.mejilla){pos.x+=m.mejilla*f;pos.y-=.3*m.mejilla*f}
 else pos.z-=.16*f
 // Gesto de recarga de energía del visor.
 torso.rotation.y+=charge*(long?.19:.28)
 head.rotation.x+=.23*charge-.045*pulse
 pos.y+=(long?.15:.59)*charge+.055*pulse
 pos.z+=(long?-.05:.53)*charge
 pos.x-=(long?.04:.54)*charge
 // Acento corto compartido por la silueta y los dos brazos.
 const accent=pista(cycle,'hombros')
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
 if(vigila>0){
  pos.lerp(tmp.fromArray(guardia.pos),vigila)
  pos.y+=vigila*(.012*breath+.018*step);pos.x+=vigila*.02*swing
  orientation.slerp(bend.setFromEuler(euler.set(...guardia.giro,'YXZ')),vigila)
 }
 // Separar el volumen posterior del pecho antes de resolver los dos brazos.
 if(long){
  const z=tmp.set(0,0,1).applyQuaternion(bend.copy(orientation).invert())
  const back=.13*Math.abs(z.x)+.20*Math.abs(z.y)-.197*z.y+.727*z.z
  const gap=.56+back-pos.z
  pos.z+=.5*(gap+Math.sqrt(gap*gap+.0004))
 }
 if(m.mira&&f>0)mirar(m,index,f,lift,breath,swing)
 // La malla y ambos contactos comparten la misma transformación en todo el ciclo.
 // Resolver primero el brazo que fija la transformación final del objeto.
 const transfer=pista(cycle,'apoyo')
 for(let k=limbs.length-1;k>=0;k--){
  const l=limbs[k]
  if(m.mira)l.bisagra=l.s<0&&!long?1-charge:Math.max(f,vigila)
  if(l.s<0&&!long){
   l.arm.rotation.z-=.135+.011*f
   l.arm.rotation.x=mix(l.arm.rotation.x,-.54+.13*swing,.75*f)
   l.fore.rotation.x=mix(l.fore.rotation.x,-1.23,.81*f)
   l.arm.rotation.y+=.39*f
   // Mezclar hacia una postura de reposo en alerta sin acumular el giro de carrera.
   if(alert>0){
    l.arm.rotation.x=mix(l.arm.rotation.x,-.14+.09*swing,.56*alert)
    l.fore.rotation.x=mix(l.fore.rotation.x,-1.03-.13*run+.045*breath,alert)
   }
   l.fore.rotation.x-=.11*focus
   separarBrazo(m,l,undefined,undefined,1-f)
   if(transfer===1){
    animateCarry(m,l,cycle,false,transfer,charge)
    continue
   }
   const sujeta=1-(1-f)*(1-vigila)
   if(sujeta>.00001){
    // En guardia la mano de apoyo entra más despacio que al apuntar.
    const calma=vigila/(vigila+f)
    const influence=MathUtils.smoothstep(sujeta,0,mix(.62,1,calma))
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
    separarBrazo(m,l,undefined,undefined,vigila)
    const relax=1-MathUtils.smoothstep(influence,0,mix(.45,1,calma))
    l.arm.quaternion.slerp(saved[0],relax)
    l.fore.quaternion.slerp(saved[1],relax)
    l.hand.quaternion.slerp(saved[2],relax)
   }
   if(transfer>0)animateCarry(m,l,cycle,false,transfer,charge)
   continue
  }
  const left=l.s<0
  wrist.set(left?-.155:.145,left?.008:.012,(left?.405-(m.apoyo||0)*f:0)-.245).applyQuaternion(orientation).add(pos)

  q.copy(orientation).multiply(bend.setFromEuler(euler.set(-PI/2-.075,left?.13:-.09,0,'YXZ')))
  // En reposo la mano prolonga el antebrazo. El objeto sigue el arco de
  // la muñeca, conservando el mismo contacto al mezclar las animaciones.
  if(left&&transfer>0){
   // El apoyo de dos manos ya tiene un destino en el torso. Mezclar antes de IK.
   support.copy(wrist)
   supportQ.copy(q)
   animateCarry(m,l,cycle,true,transfer,charge)
   continue
  }
  const ease=long?0:(1-f)*(1-u)*(1-charge)*(1-vigila)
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
  if(!long){
   separarBrazo(m,l,pos,orientation,Math.max(ease,MathUtils.smoothstep(charge,0,.85)))
   salvarBultos(m,l,pos,orientation)
  }
 }
 torso.updateWorldMatrix(true,false)
 mount.matrixAutoUpdate=false
 matrix.compose(pos,orientation,scale)
 mount.matrix.multiplyMatrices(torso.matrixWorld,matrix)
 mount.matrixWorldNeedsUpdate=true
 mount.updateMatrixWorld(true)
}

// Apuntar por la mirilla. El cañón sigue el frente del personaje aunque el torso se mueva,
// la cabeza se alinea con él y la pieza sube hasta la línea exacta del ojo.
// m.mira: ojo en el espacio de la cabeza, inclina, y por pieza alto de la mirilla, lejos, torso y cuello.
const frente=new Quaternion(),cabeza=new Quaternion(),ojo=new Vector3(),sitio=new Vector3()
function mirar(m,index,f,lift,breath,swing){
 const {torso,head,hips}=m,a=m.mira,p=a[index]
 torso.rotation.y=mix(torso.rotation.y,p.torso,f)
 // El tronco se yergue lo justo para que los dos brazos lleguen a la altura del ojo.
 torso.rotation.x=mix(torso.rotation.x,Math.min(torso.rotation.x,.17),f);torso.rotation.z*=1-.6*f
 frente.copy(hips.quaternion).multiply(torso.quaternion).invert()
 cabeza.copy(frente).multiply(bend.setFromEuler(euler.set(-.012*lift,0,a.inclina)))
 head.quaternion.slerp(cabeza,f)
 const base=m.cuello??=head.position.clone()
 head.position.copy(base);head.position.y-=p.cuello*f
 ojo.fromArray(a.ojo).multiply(head.scale).applyQuaternion(cabeza).add(head.position)
 // El balanceo mueve la mirilla sin separarla del ojo.
 sitio.set(.004*swing,-p.alto+.004*breath+.03*lift,p.lejos-.07*lift).applyQuaternion(frente).add(ojo)
 // Si un brazo no llega, bajan juntas la cabeza y la pieza. El ojo no pierde la mirilla.
 for(let n=0;n<3;n++)for(const l of m.limbs){
  const izq=l.s>0,corta=index===1
  tmp.set(izq?.145:corta?-.164:-.155,izq?.012:corta?-.055:.008,izq?-.245:corta?-.18:.16-(m.apoyo||0)).applyQuaternion(frente).add(sitio)
  dir.subVectors(l.arm.position,tmp)
  const d=dir.length(),sobra=d-.965*(l.fore.position.length()+l.hand.position.length())
  if(sobra>0){dir.multiplyScalar(sobra/d);sitio.add(dir);head.position.addScaledVector(dir,f)}
 }
 pos.lerp(sitio,f)
 orientation.slerp(bend.copy(frente).multiply(tmpRotation.setFromEuler(euler.set(-lift*(index===2?.05:.11),0,0))),f)
 // Las pupilas van a la mirilla y el otro ojo se entorna.
 for(const {eye,iris,s} of head.userData.eyes||[]){
  iris.position.x*=1-f;iris.position.y*=1-f
  if(s<0)eye.scale.y*=1-.5*f
 }
}

// Un solo recorrido visual para el brazo y el objeto. Espacio local del torso.
const carryP=new Vector3(),carryQ=new Quaternion(),palm=new Vector3(-.145,-.028,-.203)
const support=new Vector3(),supportQ=new Quaternion()
const before=[new Quaternion(),new Quaternion(),new Quaternion()]
function animateCarry(m,l,x,long,weight,charge){
 const {arm,fore,hand}=l
 const progress=pista(x,'traslado')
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
 wrist.x-=.158*pocket+(long?0:.043*(1-pocket))
 wrist.y+=.227*pocket
 wrist.z-=.055*pocket
 // Dejar sitio a los dedos también al soltar, sin desplazar el objeto.
 wrist.y-=long?.035*progress:.155*MathUtils.smoothstep(x,.46,.595)
 wrist.applyQuaternion(carryQ).add(home)
 q.copy(carryQ).multiply(bend.setFromEuler(euler.set(-1.54,.12,-.08)))
 const original=support
 if(long)relaxed.copy(supportQ)
 else if(weight<1){
  before[0].copy(arm.quaternion);before[1].copy(fore.quaternion);before[2].copy(hand.quaternion)
  joint.multiplyQuaternions(arm.quaternion,fore.quaternion)
  original.copy(fore.position).applyQuaternion(arm.quaternion).add(arm.position)
  original.add(dir.copy(hand.position).applyQuaternion(joint))
  relaxed.copy(joint).multiply(hand.quaternion)
 }
 // Soltar la referencia móvil antes de que el otro brazo baje.
 if(!long&&x>.64){
  const leave=pista(x,'salida')
  wrist.lerp(dir.set(-.64,.92,1.04),leave)
  q.slerp(bend.setFromEuler(euler.set(-1.04,.12,-.16)),leave)
 }
 if(!long)wrist.y-=.065*pista(x,'reposo')
 if(weight<1)wrist.lerp(original,1-weight)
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
 if(weight<1)q.slerp(relaxed,1-weight)
 const poleWidth=long?mix(2.45+1.25*charge,2.1,weight):2.1
 solve(l,wrist,q,poleWidth,long?1:weight)
 if(!long&&weight<1){
  const fade=1-MathUtils.smoothstep(weight,0,x>.64?.6:.24)
  arm.quaternion.slerp(before[0],fade)
  fore.quaternion.slerp(before[1],fade)
  hand.quaternion.slerp(before[2],fade)
  if(weight<.58)arm.rotation.z-=.115*sin(PI*weight/.58)**2
 }
 // El pulgar se recoge antes de abrir la palma al volver.
 const tuck=long?0:MathUtils.smoothstep(x,.42,.55)*(1-MathUtils.smoothstep(x,.72,.81))
 l.digits.thumb.rotation.x+=.7*tuck
 const reach=pocket*weight
 l.digits.thumb.rotation.z=mix(l.digits.thumb.rotation.z,.03,reach)
 l.digits.end.rotation.z=mix(l.digits.end.rotation.z,.06,reach)
 const grip=pista(x,'apertura')
 for(const {finger,mid,tip,j} of l.digits.fingers){
  const relax=weight*(1-grip)
  if(!long&&j===3){
   finger.rotation.z+=.14*tuck
   mid.rotation.z+=.12*tuck
  }
  finger.rotation.z*=1-.56*relax;mid.rotation.z*=1-.69*relax;tip.rotation.z*=1-.58*relax
 }
}
