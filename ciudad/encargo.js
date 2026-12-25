// La vuelta corta en pantalla: paquete, indicaciones, botón de acción y emboscadas de Darío.
import * as T from 'three'
import {encargos,RIESGO} from '../encargos.mjs'
const estilo=`
.ciudad #guide,.ciudad #restartRound{display:none!important}
html.ciudad #hud #cash{display:inline!important;font:700 12px system-ui;white-space:nowrap}
.ciudad.rival #marker{display:block!important}.ciudad:not(.rival) #marker{display:none!important}
#encargo{position:fixed;z-index:3;left:max(20px,env(safe-area-inset-left));top:78px;width:min(290px,38vw);pointer-events:none;color:#fff4e3;font:500 13px/1.4 system-ui;background:#101818c9;border-left:4px solid #ffc46b;border-radius:4px;padding:8px 12px}
#encargo b{display:block;font:italic 900 13px Arial;color:#ffc46b;letter-spacing:.2px}#encargo i{display:block;font:700 12px system-ui;margin-top:4px;color:#fff}
@media(pointer:coarse){#encargo{top:62px;font-size:12px}}
#meta{position:fixed;z-index:3;left:0;top:0;pointer-events:none;color:#17110d;background:#ffc46b;border-radius:12px;padding:4px 9px;font:800 11px system-ui;white-space:nowrap;box-shadow:0 2px 8px #0008}
#meta.casa{background:#7fe3b4}
#accion{position:fixed;z-index:5;left:50%;bottom:max(64px,calc(env(safe-area-inset-bottom) + 52px));transform:translateX(-50%);padding:13px 24px;border-radius:26px;color:#17110d;font:800 15px system-ui;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:linear-gradient(90deg,#fff 0 var(--p,0%),#ffc46b var(--p,0%));box-shadow:0 3px 14px #0008}
#encargo[hidden],#meta[hidden],#accion[hidden]{display:none}`
export function encargo({ciudad,game,api,scene,player,rival,keys,sitios,origen,fuera}){
 const {B,group,at,batchParts,sound}=api,[OX,OZ]=origen,CASA={x:-8.7,z:2.3}
 const css=document.createElement('style');css.textContent=estilo;document.head.append(css)
 const caja=document.createElement('div'),meta=document.createElement('div'),boton=document.createElement('button')
 caja.id='encargo';meta.id='meta';boton.id='accion';boton.hidden=meta.hidden=caja.hidden=true;document.body.append(caja,meta,boton)
 const lista=sitios.map(s=>({...s,X:s.x-OX,Z:s.y-OZ,metros:Math.hypot(s.x-OX-CASA.x,s.y-OZ-CASA.z)}))
 const e=encargos({sitios:lista})
 // Bolsa de viaje en el suelo, con un halo para verla de lejos.
 const bolsa=group(0,0,0,scene)
 at(bolsa,()=>{
  B(0,.19,0,.68,.32,.34,0x2c3a3d,.1);B(0,.335,0,.6,.035,.05,0x141a1c,.012)
  for(const x of [-.19,.19]){B(x,.2,0,.055,.345,.365,0xb8562c,.02);B(x*.62,.41,0,.03,.12,.03,0xb8562c,.01)}
  B(0,.468,0,.27,.032,.036,0xb8562c,.012)
  for(const x of [-.335,.335])B(x,.2,0,.03,.2,.22,0x1d2729,.012)
 });batchParts(bolsa)
 const halo=new T.Mesh(new T.CylinderGeometry(.5,.5,3.4,28,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float h;void main(){gl_FragColor=vec4(vec3(1.,.66,.28)*pow(1.-h,1.8)*.55,1.);}'}))
 halo.position.y=1.7;bolsa.add(halo);bolsa.visible=false
 const donde=new T.Vector3(),v=new T.Vector3(),mira=new T.Vector3()
 let dicho='',hasta=0,reloj=0,emboscada=0,colocada=null,ultimo='',pulsado=false
 const di=(quien,texto,t=6)=>{dicho=`<b>${quien}</b>${texto}`;hasta=reloj+t}
 // Primer sitio libre alrededor de un punto.
 function hueco(x,z){for(let i=0;i<500;i++){const r=.42*Math.sqrt(i),a=x+r*Math.cos(i*2.4),b=z+r*Math.sin(i*2.4);if(ciudad.libre(a,b))return [a,b]}return null}
 const d2=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z),lleva=()=>e.fase==='volver'
 const urbe={
  libre:ciudad.libre,altura:(x,z)=>ciudad.altura(x,z)??(z<.66?.181:.17),
  get lleva(){return lleva()},
  // En los encargos tranquilos Darío no ataca si no le disparas.
  get calma(){return lleva()&&e.hechos%2===0},
  get cerca(){return e.fase==='ir'&&!!colocada&&d2(donde.x,donde.z)<1.7},
  get piezas(){return RIESGO[ciudad.zona()]?.[1]??1},
  coge(){
   if(!e.coge())return
   sound('safe');game.carga(e.valor);bolsa.visible=false
   // El primer encargo es para aprender. Después Darío sale en uno sí y uno no.
   emboscada=e.hechos%2?2.5+Math.random()*3:0
   di('VEGA · RADIO 91.3',e.hechos%2?'Lo tienes. Ojo, Darío anda cerca y lo quiere.':'Lo tienes. Llévaselo a Rafa, al Taller Sur.')
  },
  entrega(){
   const r=e.entrega();if(!r)return 0
   emboscada=0
   di('RAFA · TALLER SUR',`Guardado y a salvo: +${r.valor} $`+(r.extra?` · rápido +${r.extra} $`:'')+(e.racha>1?` · racha ×${e.racha}`:''))
   return r.extra
  },
  cae({dinero,lista}){
   const p=e.cae();emboscada=0
   di('HAS CAÍDO',(p?`Darío se queda el paquete de ${p} $. `:'')+`Pierdes ${dinero} $`+(lista.length?' y '+lista.map(o=>o.nombre).join(', '):'')+'. Lo guardado sigue a salvo.',8)
  },
  tumbado(){di('DARÍO','Está en el suelo y no se va a levantar. Puedes registrarlo o seguir tu camino.',6)},
  registrado(o){di('TE LLEVAS',`${o.nombre} y 240 $. Guárdalo en el taller. Si caes, lo pierdes.`,6)},
  botin(o){di('RAFA · TALLER SUR',`Guardado: ${o.nombre} y 240 $.`)},
  perdido(){di('VEGA · RADIO 91.3','Le has dejado atrás. Sigue.',4)}
 }
 ciudad.veto=()=>lleva()?'Con el paquete encima no puedes viajar por el mapa':game.cazado?'Darío te persigue':''
 const suelta=()=>{if(pulsado){pulsado=false;keys.delete('KeyE')}}
 boton.onpointerdown=q=>{q.preventDefault();try{boton.setPointerCapture(q.pointerId)}catch{}pulsado=true;keys.add('KeyE');game.keydown({code:'KeyE'})}
 for(const t of ['pointerup','pointercancel','lostpointercapture'])boton.addEventListener(t,suelta)
 boton.oncontextmenu=q=>q.preventDefault()
 const minutos=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
 const pon=(el,t)=>{if(el._t!==t){el._t=t;el.innerHTML=t}}
 game.ciudad(urbe)
 function acecha(){
  // Aparece a unos 24 m, hacia el camino de vuelta y mejor fuera de la vista.
  const p=player.position,casa=Math.atan2(CASA.x-p.x,CASA.z-p.z);let mejor=null,nota=-9
  for(let i=0;i<20;i++){
   const a=casa+(i%2?-1:1)*Math.ceil(i/2)*.314,x=p.x+Math.sin(a)*24,z=p.z+Math.cos(a)*24
   if(!ciudad.libre(x,z)||Math.hypot(x-CASA.x,z-CASA.z)<9)continue
   const n=1-i*.025-(fuera(x,z)?0:.6);if(n>nota){nota=n;mejor=[x,z]}
  }
  if(mejor&&game.persigue(...mejor)){sound('rush');di('DARÍO','Ese paquete es mío.',3)}
 }
 return {
  actualizar(dt){
   reloj+=dt
   if(e.tick(dt)){sound('ui');colocada=null;bolsa.visible=false;di('VEGA · RADIO 91.3',e.sitio.aviso,9)}
   // La bolsa se coloca cuando el suelo de esa zona está cargado.
   if(e.fase==='ir'&&!colocada&&d2(e.sitio.X,e.sitio.Z)<90){
    const h=hueco(e.sitio.X,e.sitio.Z)
    if(h){colocada=h;donde.set(h[0],urbe.altura(...h),h[1]);bolsa.position.copy(donde);bolsa.rotation.y=.7;bolsa.visible=true}
   }
   if(emboscada>0&&lleva()&&(emboscada-=dt)<=0)acecha()
   const ir=e.fase==='ir',vuelve=lleva()
   if(ir&&!colocada)donde.set(e.sitio.X,.17,e.sitio.Z)
   if(vuelve)donde.set(CASA.x,.17,CASA.z)
   const m=Math.round(d2(donde.x,donde.z)),queda=e.limite-e.reloj
   const linea=ir?`Paquete: ${e.sitio.n} · ${m} m · ${e.valor} $`:vuelve?`Llevas ${e.valor} $ · taller a ${m} m`+(queda>0?' · extra '+minutos(queda):''):''
   pon(caja,(reloj<hasta?dicho:'')+(linea?`<i>${linea}</i>`:''));caja.hidden=!caja._t||game.menu
   const accion=game.menu?'':game.accion
   boton.hidden=!accion
   if(accion){pon(boton,accion);boton.style.setProperty('--p',game.progreso+'%')}else suelta()
   const r=rival.position,cazado=game.cazado,cerca=d2(r.x,r.z)
   rival.visible=cerca<62
   document.documentElement.classList.toggle('rival',cerca<26&&!game.derrotado&&(cazado||cerca<9))
   ciudad.metas=[...(ir||vuelve?[{x:donde.x,z:donde.z,c:ir?'#ffc46b':'#7fe3b4'}]:[]),...(cazado?[{x:r.x,z:r.z,c:'#ff4a2a'}]:[])]
  },
  marca(camara){
   const ir=e.fase==='ir',activa=(ir||lleva())&&!game.menu&&!ciudad.abierto&&d2(donde.x,donde.z)>3
   meta.hidden=!activa;if(!activa)return
   camara.getWorldDirection(mira)
   const detras=(donde.x-camara.position.x)*mira.x+(donde.z-camara.position.z)*mira.z<.3
   v.copy(donde);v.y+=ir?1.3:2.4;v.project(camara)
   let x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   // Detrás de la cámara la proyección sale invertida.
   if(detras){x=x>innerWidth/2?0:innerWidth;y=innerHeight*.45}
   const margen=95,X=Math.max(margen,Math.min(innerWidth-margen,x)),Y=Math.max(125,Math.min(innerHeight*.6,y))
   const t=(x<margen?'◀ ':'')+(ir?'Paquete':'Taller')+' · '+Math.round(d2(donde.x,donde.z))+' m'+(x>innerWidth-margen?' ▶':'')
   if(ultimo!==t){ultimo=t;meta.textContent=t}
   meta.className=ir?'':'casa';meta.style.transform=`translate(${X.toFixed(0)}px,${Y.toFixed(0)}px) translate(-50%,-50%)`
  }
 }
}
