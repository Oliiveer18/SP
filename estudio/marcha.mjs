// Cada ciclo empieza al tocar el suelo. +Z es la dirección de avance.
const {sin,cos,PI}=Math
export const mix=(a,b,t)=>a+(b-a)*t
export function curve(a,b,x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
export function gait(speed){
 const run=curve(1,2,speed),motion=curve(0,1,speed)
 const hz=mix(1,1.63,run),support=mix(.612,.321,run)
 const sweep=mix(1.57,1.824,run)*motion
 return {run,motion,hz,support,sweep,velocity:hz*sweep/support}
}
function cubic(a,b,da,db,u){
 return mix(a,b,u*u*(3-2*u))+u*(1-u)*((1-u)*da-u*db)
}
export function step(p,g){
 const {run,motion,support,sweep}=g
 const start=mix(.62,.485,run)*motion,end=start-sweep
 const heel=mix(-.238,-.074,run)*motion,toe=mix(.57,.84,run)*motion
 const advance=pitch=>.396*sin(pitch)+(pitch<0?-.38:.72)*(1-cos(pitch))
 let z,pitch,air=0
 if(p<support){
  const u=p/support
  pitch=heel*(1-curve(0,.204,u))+toe*curve(mix(.655,.448,run),1,u)
  z=mix(start,end,u)+advance(pitch)
 }else{
  const u=(p-support)/(1-support),rate=-sweep*(1-support)/support
  // El talón recoge hacia atrás. La tibia se despliega antes de volver a apoyar.
  const back=end+advance(toe),front=start+advance(heel)
  const early=mix(.18,.192,run),late=mix(.82,.87,run)
  const low=back+rate*early*.43,high=front-rate*(1-late)*.47
  z=u<early?cubic(back,low,rate*early,0,u/early):
   u<late?cubic(low,high,0,0,(u-early)/(late-early)):
   cubic(high,front,0,rate*(1-late),(u-late)/(1-late))
  pitch=mix(toe,mix(.68,1.13,run)*motion,curve(0,.18,u))
  pitch=mix(pitch,heel,curve(.18,.795,u))
  air=motion*(mix(.134,.462,run)*sin(PI*u)**2+mix(.024,.09,run)*sin(2*PI*u)*sin(PI*u))
  air+=motion*run*(.166*sin(PI*u)+.038*sin(PI*u)**.7+.065*sin(2*PI*u)**2);air=Math.max(air,motion*.055*sin(PI*u)**2)
 }
 return {z,pitch,air,contact:p<support}
}
export function pelvis(c,g){
 const {motion,run}=g
 const angle=c*PI*2
 const walk=2.112-.047*cos(2*angle-.58)
 const sprint=2.109-.105*cos(2*angle-1.426)
 return mix(2.139,mix(walk,sprint,run)-.037*sin(PI*run),motion)
}
