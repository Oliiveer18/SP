// Juega la vuelta corta completa sin gráficos: la partida, los encargos y la ciudad son los de verdad.
import assert from 'node:assert/strict'
import * as T from 'three'
import {build} from 'esbuild'
import {readFileSync,rmSync} from 'node:fs'
import {mundo} from './ciudad/mundo.js'
import {pago,encargos} from './encargos.mjs'
// Página simulada.
const elementos={}
class Nodo{constructor(){this.style={setProperty(){}};this.children=[];this.hidden=false;this.dataset={};this.clases=new Set();this.classList={toggle:(c,s)=>s?this.clases.add(c):this.clases.delete(c),add:c=>this.clases.add(c),remove:c=>this.clases.delete(c)};this._h=''}
 set innerHTML(h){this._h=h;this.children=[new Nodo(),new Nodo(),new Nodo()]}get innerHTML(){return this._h}
 append(...l){this.children.push(...l);for(const e of l)if(e.id)elementos[e.id]=e}replaceChildren(){this.children=[]}setAttribute(){}scrollIntoView(){}addEventListener(){}setPointerCapture(){}get parentElement(){return this._p??=new Nodo()}}
const raiz=new Nodo();raiz.hasAttribute=()=>true
const memoria={}
Object.assign(globalThis,{innerWidth:812,innerHeight:375,localStorage:{getItem:k=>memoria[k]??null,setItem:(k,v)=>{memoria[k]=v}},location:{search:'?mapa=ciudad',reload(){}},
 document:{documentElement:raiz,head:new Nodo(),body:new Nodo(),createElement:()=>new Nodo(),getElementById:id=>elementos[id]??=new Nodo(),querySelector:()=>({textContent:'OLI'})}})
// Lo que solo es animación o dibujo se sustituye; las reglas no.
globalThis.DISPARO=0
const nada={arsenal:`export const arsenal=()=>({controls(){},pose(){},marker(){},index:1,shot:(f,d,v,e,a)=>{const x=globalThis.DISPARO;globalThis.DISPARO=0;return v&&e&&d<a?x:0}})`,transicion:'export const transicion=()=>()=>{}','espacio-corporal':'export const separarLibres=()=>{}',gestos:'export const gesto=()=>{};export const impacto=()=>({trigger(){},tick(){},freeze:0,shake:{}})'}
await build({stdin:{contents:"export {partida} from './partida.js';export {encargo} from './ciudad/encargo.js'",resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',external:['three'],outfile:'_vuelta.mjs',logLevel:'error',
 plugins:[{name:'sin-dibujo',setup(b){b.onLoad({filter:/(arsenal|transicion|espacio-corporal|gestos)\.js$/},a=>({contents:nada[a.path.match(/([\w-]+)\.js$/)[1]]}))}}]})
const {partida,encargo}=await import('./_vuelta.mjs').finally(()=>rmSync('_vuelta.mjs'))
// Suelo y choques reales de los archivos de la ciudad y de la esquina.
const indice=JSON.parse(readFileSync('ciudad/indice.json','utf8')),[OX,OZ]=indice.origen
const m=mundo({indice,cargar:async(i,j)=>JSON.parse(readFileSync(`ciudad/sectores/${i}_${j}.json`,'utf8'))})
const solidos=JSON.parse(readFileSync('barrio.js','utf8').match(/const solids=(\[\[.*?\]\])/)[1].replace(/([\[,-])\./g,'$10.')).filter(s=>s[1]>-29&&s[2]-s[0]<20)
const propios=JSON.parse(readFileSync('ciudad/ciudad.js','utf8').match(/const propios=(\[\[.*?\]\])/)[1].replace(/([\[,-])\./g,'$10.'))
const choca=(l,x,z)=>l.some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265)
const libre=(x,z)=>x>-30&&x<30&&z>-25.5&&z<3.5?!choca(solidos,x,z)&&!choca(propios,x,z):m.suelo(x+OX,z+OZ)!==null&&!m.choca(x+OX,z+OZ)&&!choca(propios,x,z)
async function carga(x,z){for(let i=0;i<60;i++){const f=m.actualizar(x+OX,z+OZ);await new Promise(k=>setImmediate(k));if(!f&&i>2)break}}
const zonaDe=(x,y)=>indice.zonas.find(z=>x>=z.rect[0]-5&&x<=z.rect[2]+5&&y>=z.rect[1]-5&&y<=z.rect[3]+5)?.id
function actor(paso){const root=new T.Group();return {root,m:{torso:new T.Group(),head:new T.Group(),limbs:[],stepPhase:0},equip(){},pose:(dt,v)=>v*paso}}
function monta(){
 const oli=actor(2),dario=actor(2),scene=new T.Scene(),keys=new Set(),ruidos=[]
 const sound=Object.assign(n=>ruidos.push(n),{tick(){}}),pieza=()=>new T.Group(),group=(x,y,z,p)=>{const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g}
 const api={scene,at:(g,f)=>f(),B:pieza,C:pieza,group,steel:0,bone:0,lit:()=>0,sign:pieza,soft:pieza,batchParts(){},V:(...a)=>new T.Vector3(...a),sound}
 oli.root.position.set(-1.26,.17,2.4)
 const game=partida(api,oli,dario,keys,()=>{},true)
 const ciudad={libre,altura:(x,z)=>x>-30&&x<30&&z>-25.5&&z<3.5?null:m.suelo(x+OX,z+OZ),zona:()=>zonaDe(oli.root.position.x+OX,oli.root.position.z+OZ),metas:[],veto:null}
 const trabajo=encargo({ciudad,game,api,scene,player:oli.root,rival:dario.root,keys,sitios:indice.encargos,origen:indice.origen,fuera:()=>true})
 return {oli,dario,game,ciudad,trabajo,keys,ruidos}
}
const dt=1/30,dir=new T.Vector3()
function paso(j,usa=false,vel=0){
 usa?j.keys.add('KeyE'):j.keys.delete('KeyE')
 const input={using:usa,libre:true,look:null,cursor:null}
 j.trabajo.actualizar(dt);j.game.prepare(dt,input,dir,vel?1:0,0);j.game.update(dt,input,[],vel);if(j.game.menu)j.game.keydown({code:'Escape'})
}
// Camino a pie por la rejilla, como haría una persona.
function camino(ax,az,bx,bz){
 const P=1,k=(x,z)=>x+','+z,ini=[Math.round(ax/P),Math.round(az/P)],fin=[Math.round(bx/P),Math.round(bz/P)],de=new Map([[k(...ini),null]]),cola=[ini]
 for(let i=0;i<cola.length;i++){const [x,z]=cola[i];if(Math.hypot(x-fin[0],z-fin[1])<1){const r=[];let q=k(x,z);while(q){r.push(q.split(',').map(v=>v*P));q=de.get(q)}return r.reverse()}
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=k(x+u,z+v);if(!de.has(n)&&libre((x+u)*P,(z+v)*P)&&libre((x+u/2)*P,(z+v/2)*P)){de.set(n,k(x,z));cola.push([x+u,z+v])}}}
 return null
}
let vistos=0,atravesados=0
async function anda(j,x,z,hasta=()=>false){
 const p=j.oli.root.position,r=j.dario.root.position,ruta=camino(p.x,p.z,x,z);assert(ruta,'Sin camino a '+[x,z]);let t=0,n=0
 for(const [a,b] of ruta){for(let i=0;i<90;i++){
  const u=a-p.x,w=b-p.z,d=Math.hypot(u,w);if(d<.2)break
  p.x+=u/d*Math.min(d,4*dt);p.z+=w/d*Math.min(d,4*dt);paso(j,false,2);t+=dt
  if(j.game.cazado){vistos++;if(!libre(r.x,r.z))atravesados++}
  if(n++%15===0)await carga(p.x,p.z);if(hasta())return t}}
 return t
}
// Entregar doce encargos seguidos.
{
 const j=monta(),p=j.oli.root.position;await carga(p.x,p.z);let banco=j.game.bienes.banco,cazas=0,tiempos=[],caidas=0;assert.equal(banco,2400)
 for(let n=0;n<12;n++){
  paso(j);for(let i=0;i<300&&!j.ciudad.metas.length;i++)paso(j)
  let meta=j.ciudad.metas[0];assert(meta,'No llega el aviso '+n)
  let t=await anda(j,meta.x,meta.z,()=>{const q=j.ciudad.metas[0];return !q||Math.hypot(p.x-q.x,p.z-q.z)<1.3})
  meta=j.ciudad.metas[0];if(Math.hypot(p.x-meta.x,p.z-meta.z)>1.3)t+=await anda(j,meta.x,meta.z,()=>j.game.accion.includes('paquete'))
  assert(j.game.accion.includes('coger'),`Sin botón en el encargo ${n}: ${j.game.accion}`)
  for(let i=0;i<60&&!j.game.bienes.paquete;i++){paso(j,true);t+=dt}
  assert(j.game.bienes.paquete>0,'No se recoge');assert(j.ciudad.veto(),'Se puede viajar con el paquete encima')
  const lleva=j.game.bienes.paquete,antes=vistos;j.keys.delete('KeyE')
  t+=await anda(j,-8.7,2.3,()=>j.game.enCasa||j.game.modo==='caído');if(vistos>antes)cazas++
  if(j.game.modo==='caído'){caidas++;assert.equal(j.game.bienes.paquete,0);for(let i=0;i<120;i++)paso(j);banco=j.game.bienes.banco;continue}
  assert.equal(j.game.accion,'Guardar el paquete');j.game.keydown({code:'KeyE'});j.game.controls(dt,null,true)
  assert(j.game.bienes.banco>=banco+lleva,'No se guarda');assert.equal(j.game.bienes.paquete,0);banco=j.game.bienes.banco;tiempos.push(t)
  if(n%3===2)await carga(p.x,p.z)
 }
 assert(tiempos.length>=8,'Solo se completan '+tiempos.length);assert(cazas>=8,'Darío solo persigue '+cazas+' veces')
 assert(atravesados<vistos*.01,`Darío atraviesa paredes ${atravesados}/${vistos}`)
 const media=tiempos.reduce((a,b)=>a+b)/tiempos.length;assert(media>25&&media<150,'Vuelta de '+media)
 assert.equal(JSON.parse(memoria['santaPalma.la13.ciudad.1']).banco,banco,'No recuerda lo guardado')
 console.log(`Doce encargos corriendo: ${tiempos.length} entregados, ${caidas} perdidos, ${cazas} persecuciones, ${media.toFixed(0)} s de media, ${banco} $ a salvo`)
}
// Dejarse atrapar: se pierde lo que se lleva y no lo guardado. Y defenderse a tiros.
for(const defiende of [false,true]){
 const j=monta(),p=j.oli.root.position,s=j.game.bienes;await carga(p.x,p.z);s.efectivo=800;const banco=s.banco
 for(let vuelta=0;vuelta<2;vuelta++){
  paso(j);for(let i=0;i<300&&!j.ciudad.metas.length;i++)paso(j)
  await carga(j.ciudad.metas[0].x,j.ciudad.metas[0].z);for(let i=0;i<3;i++){p.x=j.ciudad.metas[0].x;p.z=j.ciudad.metas[0].z;paso(j)}
  for(let i=0;i<60&&!s.paquete;i++)paso(j,true);assert(s.paquete>0)
  if(!vuelta){await carga(-8.7,2.3);p.set(-8.7,.17,2.3);paso(j);j.game.keydown({code:'KeyE'});j.game.controls(dt,null,true);assert(!s.paquete)}
 }
 const guardado=s.banco,piezas=s.objetos.filter(o=>o.lugar==='puesto').length,riesgo=j.ciudad.zona();let t=0
 while(t<60&&j.game.modo!=='caído'&&j.game.modo!=='suelo'){if(defiende&&j.game.cazado&&Math.random()<.06)globalThis.DISPARO=36;paso(j);t+=dt}
 if(defiende){assert.equal(j.game.modo,'suelo','No se puede tumbar a Darío');assert(s.paquete>0)}
 else{assert.equal(j.game.modo,'caído','Darío no alcanza a Oli en 60 s');assert.equal(s.paquete,0);assert.equal(s.efectivo,560);assert.equal(s.banco,guardado);assert(s.banco>banco)
  const quedan=s.objetos.filter(o=>o.lugar==='puesto').length,toca={la13:1,centro:0,neon:2,puerto:2}[riesgo];assert.equal(piezas-quedan,Math.min(piezas,toca),'Piezas en '+riesgo)
  for(let i=0;i<120;i++)paso(j);assert(j.game.enCasa,'No reaparece en el taller')}
 console.log(defiende?`Defenderse: Darío cae en ${t.toFixed(0)} s y el paquete sigue contigo`:`Quedarse quieto: Oli cae en ${t.toFixed(0)} s, pierde el paquete y 240 $, conserva ${s.banco} $`)
}
// Pago creciente con distancia, riesgo y racha.
assert(pago(100,'neon')>pago(100,'la13')&&pago(200,'la13')>pago(100,'la13')&&pago(100,'la13',9)===pago(100,'la13',5)&&pago(100,'la13',5)>pago(100,'la13'))
{const e=encargos({sitios:[{metros:50,zona:'la13'},{metros:20,zona:'la13'}]});assert(!e.coge()&&!e.entrega());e.tick(5);assert.equal(e.metros,20);e.coge();e.tick(99);assert.equal(e.entrega().extra,0);assert.equal(e.racha,1);e.tick(9);e.coge();assert(e.cae()>0);assert.equal(e.racha,0)}
console.log('OK · vuelta corta')
