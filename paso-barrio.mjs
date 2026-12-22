import {gait as base,mix,step as baseStep,pelvis as basePelvis,curve} from './estudio/marcha.mjs'
export {mix}
// En la marcha, el avance del cuerpo equivale al recorrido del pie de apoyo.
export function gait(speed){
 const g=base(speed),w=1-g.run
 const hz=mix(1.265,1.63,g.run)
 const support=mix(.51,.321,g.run)
 const sweep=g.sweep+.367*w*g.motion
 return {...g,hz,support,sweep,velocity:hz*sweep/support*mix(1,1.35,g.run)}
}
export function step(p,g){
 const s=baseStep(p,g),w=g.motion*(1-g.run)
 if(!w)return s
 s.z+=.128*w
 // Adelantar el giro sobre la punta compensando la posición del tobillo.
 if(s.contact){
  const u=p/g.support
  const lift=.57*w*(curve(.49,1,u)-curve(.655,1,u))
  const a=s.pitch,b=a+lift
  s.z+=.396*(Math.sin(b)-Math.sin(a))+.72*(Math.cos(a)-Math.cos(b))
  s.pitch=b
 }else{
  const u=(p-g.support)/(1-g.support)
  s.air+=.058*w*Math.sin(Math.PI*u)**2*(1+.45*Math.cos(Math.PI*u))
 }
 return s
}
export function pelvis(c,g){
 return basePelvis(c,g)-.022*g.motion*(1-g.run)
}

// El pie retrocede a velocidad constante durante el apoyo lateral.
// Al levantarlo, una curva cúbica enlaza las dos posiciones sin saltos.
export function apoyoLateral(p,g){
 const span=.64*g.motion
 if(p<g.support)return span*(.5-p/g.support)
 const u=(p-g.support)/(1-g.support)
 return span*(u*u*(3-2*u)-.5-u*(1-u)*(1-2*u)*(1-g.support)/g.support)
}
export function avanceOblicuo(g,lateral,pace=1){
 const side=.64*g.motion*pace*g.hz/g.support
 return mix(g.velocity,side,lateral*lateral)
}
