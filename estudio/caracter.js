import * as T from 'three'
import {solve} from '../brazo-ik.js'
// Personalidad de Nico y Oli sobre la marcha común. Se suma después de la pose base.
// actor.m.equipado retira los gestos que usan las manos. actor.m.agachado va de 0 a 1.
// actor.m.caracter va de 0 a 1. La partida lo baja a 0 al apuntar, pelear, recargar o caer.
const {sin,cos,PI,exp,max,min,tanh}=Math,{smoothstep:ss,lerp}=T.MathUtils
const vec=()=>new T.Vector3(),cuat=()=>new T.Quaternion()
const ejeA=vec(),ejeB=vec(),ejeC=vec(),ejeX=new T.Vector3(1,0,0),marco=new T.Matrix4(),p=vec(),q=cuat(),inv=cuat(),punta=vec(),palma=vec(),giro=cuat(),abajo=new T.Vector3(0,-1,0),muneca=new T.Euler(-.22,0,.12)
// La mirada al reloj de Nico se repite en cada ciclo. El resto de gestos se reparte alrededor.
const CICLO=2*PI/.52
// Campana suave de un gesto, con entrada, pausa y salida.
const gesto=(t,cada,desde,entra,pausa,sale)=>{
 const u=((t-desde)%cada+cada)%cada
 return ss(u,0,entra)*(1-ss(u,entra+pausa,entra+pausa+sale))
}
export function caracter(actor,oli){
 const {m}=actor,{hips,torso,head,limbs}=m,base=actor.pose
 const pies=limbs.map(()=>({pos:vec(),rot:cuat()})),brazo=limbs.find(l=>l.s===-1)
 const previo={arm:cuat(),fore:cuat(),hand:cuat()}
 let peso=1,calma=1,parado=0,alza=0,vel=0,muelle=0,impulso=0
 m.caracter=1
 function guardarPies(){
  limbs.forEach(({thigh,knee,foot},i)=>{
   const {pos,rot}=pies[i]
   pos.copy(foot.position).applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(thigh.quaternion).add(thigh.position).applyQuaternion(hips.quaternion).add(hips.position)
   rot.copy(hips.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).multiply(foot.quaternion)
  })
 }
 // La cadera se mueve y los pies siguen donde estaban, sin patinar.
 function apoyarPies(){
  inv.copy(hips.quaternion).invert()
  limbs.forEach(({thigh,knee,foot,b},i)=>{
   p.copy(pies[i].pos).sub(hips.position).applyQuaternion(inv).sub(thigh.position)
   const bajo=Math.hypot(p.x,p.y),half=Math.acos(min(.99994,Math.hypot(bajo,p.z)/(2*b)))
   thigh.rotation.set(-Math.atan2(p.z,bajo)-half,0,Math.atan2(p.x,-p.y),'ZXY')
   knee.rotation.x=2*half
   q.copy(hips.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert()
   foot.quaternion.copy(q).multiply(pies[i].rot)
  })
 }
 function gafas(e){
  if(e<.001)return
  const {arm,fore,hand}=brazo
  previo.arm.copy(arm.quaternion);previo.fore.copy(fore.quaternion);previo.hand.copy(hand.quaternion)
  // Punto de la montura, en la sien derecha, llevado al espacio del torso.
  punta.set(-.4,.475,.36).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position)
  palma.set(.34,.9,-.22).normalize()
  giro.setFromUnitVectors(abajo,palma)
  punta.addScaledVector(palma,-.47)
  solve(brazo,punta,giro,.8,.35*e)
  // El codo dobla como una bisagra. Así el dorso tatuado mira hacia fuera y nada se retuerce.
  ejeA.copy(abajo).applyQuaternion(arm.quaternion)
  ejeB.copy(abajo).applyQuaternion(fore.quaternion).applyQuaternion(arm.quaternion)
  const codo=Math.acos(T.MathUtils.clamp(ejeA.dot(ejeB),-1,1))
  ejeB.cross(ejeA).normalize();ejeA.negate()
  arm.quaternion.setFromRotationMatrix(marco.makeBasis(ejeB,ejeA,ejeC.crossVectors(ejeB,ejeA)))
  fore.quaternion.setFromAxisAngle(ejeX,-codo)
  hand.quaternion.setFromEuler(muneca)
  for(const [n,o] of [['arm',arm],['fore',fore],['hand',hand]])o.quaternion.copy(q.copy(previo[n]).slerp(o.quaternion,e))
 }
 actor.pose=(dt,quiere,t,...resto)=>{
  const salida=base(dt,quiere,t,...resto)
  peso+=(m.caracter-peso)*(1-exp(-dt*9))
  calma+=(1-m.motion-calma)*(1-exp(-dt*6))
  // Segundos desde que se detuvo. Los gestos esperan a que el cuerpo se asiente.
  if(m.motion<.02)parado+=dt
  else if(calma<.02)parado=0
  const k=peso,sereno=calma*k,w=m.motion,r=m.running,quieto=(1-w)*k,anda=w*(1-r)*k,c=m.poseTime,fase=m.stepPhase
  // Inercia al arrancar y frenar. El cuerpo se pasa un poco y vuelve.
  const antes=vel
  vel+=(quiere-vel)*(1-exp(-dt*(quiere>vel?10:8)))
  const empuje=dt?T.MathUtils.clamp((vel-antes)/dt,-7,7)*.016:0
  const pasos=max(1,Math.ceil(dt*120)),h=dt/pasos
  for(let i=0;i<pasos;i++){impulso+=h*(95*(empuje-muelle)-9.5*impulso);muelle+=h*impulso}
  const asiento=muelle*k
  guardarPies()
  if(oli){
   // Reposo. El peso descansa en una pierna y cambia de lado sin prisa.
   const lado=tanh(3.2*sin(c*.43+.9)),ritmo=sereno*gesto(parado,30,12,1.6,5.5,1.8)
   const golpe=(.5+.5*sin(c*9.2))**2
   hips.position.x=lerp(hips.position.x,.1*lado,quieto)
   hips.position.y-=quieto*(.05+.014*golpe*ritmo)
   hips.rotation.z=lerp(hips.rotation.z,.058*lado,quieto)
   hips.rotation.y+=quieto*.07*lado
   torso.rotation.z+=sereno*(-.118*lado)
   torso.rotation.x-=.035*sereno
   head.rotation.z+=sereno*.06*lado
   head.rotation.x+=ritmo*(.04*golpe-.013)
   // Marcha con vaivén. Hombros sueltos, cabeza que acompaña y brazos con retraso.
   hips.rotation.z+=anda*.03*sin(fase-.21)
   hips.position.x-=anda*.03*sin(fase-.18)
   torso.rotation.z+=anda*.062*sin(fase-.55)
   torso.rotation.y-=anda*.07*cos(fase-.45)
   torso.rotation.x-=anda*.05
   head.rotation.z-=anda*.045*sin(fase-.6)
   head.rotation.y+=anda*.055*cos(fase-.45)
   head.rotation.x+=anda*(.03+.036*cos(2*fase-.9))
   for(const {s,arm,fore,hand} of limbs){
    const onda=cos(fase+(s===1?PI:0)-.5)
    arm.rotation.x+=anda*((s<0?.13:-.09)*onda+.05)+sereno*.03*s
    arm.rotation.z+=s*(anda*.035*(1-onda)+sereno*(.02+.028*s*lado))
    fore.rotation.x-=anda*(.1+.11*max(0,-onda))+sereno*(s>0?.16:.05)
    hand.rotation.x+=anda*.13*sin(fase+(s===1?PI:0)-1.1)
   }
   // Oli no lleva reloj. Se retira esa mirada y en su lugar se coloca las gafas.
   const reloj=(1-min(1,vel))*max(0,sin(c*.52-1.85))**22*k
   head.rotation.x-=.31*reloj
   brazo.arm.rotation.x+=.48*reloj;brazo.arm.rotation.z+=.067*reloj
   brazo.fore.rotation.x+=1.42*reloj;brazo.fore.rotation.z-=.4*reloj
   // Si echa a andar a mitad del gesto, la mano baja sin prisa.
   const meta=m.motion<.3&&!m.equipado?gesto(parado,30,4,.75,.75,.85):0
   alza+=T.MathUtils.clamp(meta-alza,-2.1*dt,2.1*dt)
   const sube=alza*k,toque=sereno*gesto(parado,30,4.75,.16,.1,.4)
   head.rotation.x+=.09*sube-.13*toque
   head.rotation.z-=.05*sube
   gafas(sube)
  }else{
   // Reposo. Base ancha, pecho alto y atención a la calle.
   limbs.forEach(({s,contact},i)=>{
    pies[i].pos.x+=s*.045*quieto
    contact.position.x+=s*.045*quieto
   })
   const lado=tanh(2.2*sin(c*.3))
   hips.position.x=lerp(hips.position.x,.052*lado,quieto)
   hips.position.y-=quieto*.03
   hips.rotation.z*=1-.6*quieto
   torso.rotation.x-=.05*sereno
   torso.rotation.z*=1-.6*sereno
   head.rotation.x+=.055*sereno
   // Primero giran los ojos y la cabeza. El torso acompaña después.
   const atento=ss(parado,.7,1.6),calle=t0=>atento*(gesto(c+t0,CICLO,.8,.42,1.5,.6)-gesto(c+t0,CICLO,8.6,.42,1.1,.6))
   head.rotation.y+=sereno*.36*calle(0)
   torso.rotation.y+=sereno*.085*calle(-.22)
   for(const {iris} of head.userData.eyes)iris.position.x=T.MathUtils.clamp(iris.position.x+sereno*.013*(calle(.16)-.55*calle(0)),-.022,.022)
   // Suelta el cuello y los hombros.
   const u=((c-10.8)%(2*CICLO)+2*CICLO)%(2*CICLO),suelta=(m.equipado?0:1)*sereno*atento*ss(u,0,.35)*(1-ss(u,1.75,2.2)),vuelta=u*PI/1.1
   head.rotation.z+=suelta*.2*sin(vuelta)
   head.rotation.x+=suelta*.09*(1-cos(vuelta))
   torso.rotation.z-=suelta*.045*sin(vuelta-.4)
   for(const {s,arm,fore} of limbs){
    arm.rotation.z+=s*(.05*sereno+.05*suelta)
    arm.rotation.x+=.05*sereno-.1*suelta
    fore.rotation.x-=.1*sereno+.12*suelta
   }
  }
  // Alerta. Rodillas flexionadas, un pie adelantado y una mirada que barre la calle con pausas.
  // Primero van los ojos, luego la cabeza y al final el torso, que arrastra la pieza.
  const v=m.alerta||0
  if(v>.001){
   const cada=oli?7.4:6,lento=oli?.55:.34
   const barre=d=>gesto(c+d,cada,.4,lento,1.25,lento+.15)-gesto(c+d,cada,.4+cada/2,lento,1.05,lento+.15)
   const giro=barre(0)*(1-.45*w),cola=barre(-.28)*(1-.45*w)
   limbs.forEach(({s,contact},i)=>{
    const x=s*.07*v*(1-w),z=-s*(oli?.17:.1)*v*(1-w)
    pies[i].pos.x+=x;pies[i].pos.z+=z;contact.position.x+=x;contact.position.z+=z
   })
   hips.position.y-=v*(oli?.13:.2)*(1-.4*r)
   hips.rotation.y+=v*(oli?.12:0)*(1-w)
   torso.rotation.x+=v*(oli?.02:.13)
   torso.rotation.y+=v*((oli?.2:.05)+.2*cola)
   torso.rotation.z*=1-.6*v
   head.rotation.y+=v*((oli?-.3:-.05)+.42*giro)
   head.rotation.x+=v*(oli?-.03:-.04)
   head.rotation.z+=v*(oli?.06:0)
   for(const {iris} of head.userData.eyes)iris.position.x=T.MathUtils.clamp(iris.position.x+v*.02*(barre(.2)-.4*giro),-.024,.024)
  }
  const baja=m.agachado||0
  hips.position.y-=.79*baja;hips.position.z-=.23*baja
  torso.rotation.x+=.29*baja
  // En la partida la marcha ya baja el cuerpo con m.duck. Aquí solo se corrige la mirada.
  head.rotation.x-=.22*max(baja,m.duck||0)
  torso.rotation.x+=asiento
  head.rotation.x-=.62*asiento
  hips.position.y-=.32*Math.abs(asiento)
  for(const {arm,fore} of limbs){arm.rotation.x+=.9*asiento;fore.rotation.x-=.7*Math.abs(asiento)}
  apoyarPies()
  return salida
 }
 return actor
}
