// Reglas de la vuelta corta: aviso, ir a por el paquete, volver y guardarlo. Sin gráficos.
// Por zona: cuánto sube el pago y cuántas piezas puestas se arriesgan.
export const RIESGO={la13:[1,1],playa:[1,1],centro:[1.15,0],neon:[1.4,2],puerto:[1.5,2],colinas:[1.8,3]}
export const pago=(metros,zona,racha=0)=>Math.round((70+metros*1.5)*(RIESGO[zona]?.[0]??1)*(1+Math.min(.5,racha*.1))/10)*10
export function encargos({sitios,azar=Math.random}){
 const e={fase:'espera',cuenta:4,sitio:null,metros:0,valor:0,reloj:0,limite:0,racha:0,hechos:0}
 const espera=t=>{e.fase='espera';e.cuenta=t;e.valor=0}
 return Object.assign(e,{
  // Devuelve true cuando llega un aviso nuevo. El primero es el más cercano.
  tick(dt){
   if(e.fase==='volver')e.reloj+=dt
   if(e.fase!=='espera'||(e.cuenta-=dt)>0)return false
   const otros=sitios.filter(s=>s!==e.sitio),cerca=[...otros].sort((a,b)=>a.metros-b.metros)
   e.sitio=e.sitio?otros[Math.min(otros.length-1,Math.floor(azar()*otros.length))]:cerca[0]
   e.metros=e.sitio.metros;e.valor=pago(e.metros,e.sitio.zona,e.racha);e.fase='ir';return true
  },
  coge(){if(e.fase!=='ir')return false;e.fase='volver';e.reloj=0;e.limite=Math.round(14+e.metros*.45);return true},
  // Llegar dentro del plazo paga una cuarta parte más.
  entrega(){
   if(e.fase!=='volver')return null
   const extra=e.reloj<=e.limite?Math.round(e.valor*.25/10)*10:0,r={valor:e.valor,extra,total:e.valor+extra}
   e.racha++;e.hechos++;espera(6);return r
  },
  cae(){const perdido=e.fase==='volver'?e.valor:0;e.racha=0;if(perdido)espera(5);return perdido}
 })
}
// Rumbo de quien persigue: directo si puede y, si no, el desvío libre más pequeño.
export function rumbo(libre,x,z,angulo,lado=1){
 for(const d of [0,.45,-.45,.9,-.9,1.4,-1.4,1.95,-1.95,2.6,-2.6]){
  const a=angulo+d*lado,s=Math.sin(a),c=Math.cos(a)
  if(libre(x+s*.45,z+c*.45)&&libre(x+s*1.1,z+c*1.1))return [a,d]
 }
 return [angulo,0]
}
