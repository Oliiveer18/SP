export const modelos={
 'palma-07':['Palma 07','Cadena',6800,'Épica','Heredada'],
 'estrella-sur':['Estrella del Sur','Cadena',9400,'Legendaria','Joyería del Puerto'],
 meridiano:['Meridiano Oro','Reloj',12500,'Legendario','Joyería del Puerto'],
 marea:['Marea Acero','Reloj',4300,'Raro','Relojería Central'],
 sello:['Sello de La 13','Anillo',3200,'Raro','Taller Sur'],
 onix:['Ónix de Palma','Anillo',5800,'Épico','Club del Puerto']
}
export function nueva(titular='Nico'){
 const s={titular,serie:81,objetos:[],efectivo:800,banco:2400,bolsa:0,victorias:0}
 for(const [id,lugar] of [['palma-07','puesto'],['meridiano','puesto'],['sello','caja']])alta(s,id,lugar)
 reponer(s);return s
}
function alta(s,id,lugar){
 const [nombre,tipo,valor,rareza,origen]=modelos[id]
 s.objetos.push({id,lugar,nombre,tipo,valor,rareza,origen,num:++s.serie,estado:96,historial:[lugar==='rival'?'Darío':s.titular||'Nico']})
}
export function reponer(s){
 for(const id of ['estrella-sur','marea','onix'])if(!s.objetos.some(o=>o.lugar==='rival'&&o.tipo===modelos[id][1]))alta(s,id,'rival')
}
export const en=(s,l)=>s.objetos.filter(o=>o.lugar===l)
export function cambiar(s,num){
 const o=s.objetos.find(o=>o.num===num)
 if(!o||!['puesto','caja'].includes(o.lugar))return false
 if(o.lugar==='puesto')o.lugar='caja'
 else{
  for(const a of en(s,'puesto'))if(a.tipo===o.tipo)a.lugar='caja'
  o.lugar='puesto'
 }
 return true
}
export function recoger(s,num){
 const o=en(s,'rival').find(a=>a.num===num)
 if(!o||en(s,'botín').length)return false
 o.lugar='botín';s.bolsa=240
 return true
}
export function guardar(s){
 const [o]=en(s,'botín');if(!o)return false
 o.lugar='caja';const yo=s.titular||'Nico';if(o.historial.at(-1)!==yo)o.historial.push(yo)
 s.banco+=s.bolsa;s.bolsa=0;s.victorias++;reponer(s)
 return true
}
// El paquete viaja sin proteger. Solo cuenta al dejarlo en la caja.
export function depositar(s,extra=0){
 const total=(s.paquete||0)+extra;if(!s.paquete)return 0
 s.banco+=total;s.paquete=0;s.victorias++;return total
}
// Piezas puestas que se pierden, según la zona. Una en La 13.
export function perder(s,azar=Math.random,piezas=1){
 const arr=en(s,'puesto'),lista=[]
 while(lista.length<piezas&&arr.length)lista.push(...arr.splice(Math.floor(azar()*arr.length),1))
 const o=lista[0]
 const dinero=Math.ceil(s.efectivo*.3);s.efectivo-=dinero;s.bolsa=0;s.paquete=0
 for(const a of en(s,'botín'))a.lugar='rival'
 for(const a of lista){a.lugar='rival';a.historial.push('Darío')}
 return {dinero,o,lista}
}
