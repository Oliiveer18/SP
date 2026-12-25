import * as T from 'three'
// Cámara al hombro, en prueba. Se abre con ?camara=hombro en la práctica.
// Edificios altos que la cámara no puede atravesar: x menor, z menor, x mayor, z mayor.
const muros=[[-16.5,-30,.21,.2],[-30,-32,30,-10.28],[11.38,-30,30,.5]]
const limita=(v,a,b)=>Math.max(a,Math.min(b,v))
// Parte del recorrido entre a y b que queda libre de muros, de 0 a 1.
export function libre(a,b,margen=.3,lista=muros){
 let t=1
 for(const [x0,z0,x1,z1] of lista){
  let entra=0,sale=1
  for(const [o,d,m,n] of [[a.x,b.x-a.x,x0-margen,x1+margen],[a.z,b.z-a.z,z0-margen,z1+margen]]){
   if(Math.abs(d)<1e-6){if(o<m||o>n)entra=2;continue}
   const p=(m-o)/d,q=(n-o)/d;entra=Math.max(entra,Math.min(p,q));sale=Math.min(sale,Math.max(p,q))
  }
  if(entra<=sale&&entra<t&&entra>0)t=entra
 }
 return t
}
// Primer contacto de un rayo con el cuerpo vertical de un personaje. Infinito si no lo toca.
export function toca(o,d,p,radio=.36,alto=1.95){
 const x=o.x-p.x,z=o.z-p.z,a=d.x*d.x+d.z*d.z,b=x*d.x+z*d.z,c=x*x+z*z-radio*radio,k=b*b-a*c
 if(a<1e-8||k<0)return Infinity
 const t=(-b-Math.sqrt(k))/a,y=o.y+d.y*t
 return t>0&&y>p.y-.05&&y<p.y+alto?t:Infinity
}
// Carrera con L3. Un toque la activa y otro la quita. Aguanta un cambio brusco de dirección.
export function zancada(){
 let activa=false,quieto=0
 const paso=(l3,fuerza,corta,dt)=>{
  if(l3&&!paso.antes)activa=!activa
  paso.antes=l3;quieto=fuerza>.3?0:quieto+dt
  if(corta||quieto>.25&&!l3)activa=false
  return activa
 }
 paso.antes=false
 return paso
}
function cielo(scene){
 // Atardecer. El horizonte tiene el color de la niebla y el asfalto se funde con él.
 const m=new T.Mesh(new T.SphereGeometry(118,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  uniforms:{bajo:{value:scene.fog.color},medio:{value:new T.Color(0x8a6f78)},alto:{value:new T.Color(0x344258)}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}',
  fragmentShader:`varying vec3 v;uniform vec3 bajo,medio,alto;
  void main(){float h=normalize(v).y;
  gl_FragColor=vec4(mix(mix(bajo,medio,smoothstep(.0,.2,h)),alto,smoothstep(.12,.62,h)),1.);
  #include <colorspace_fragment>
  }`}))
 m.frustumCulled=false;m.renderOrder=100;m.userData.cielo=true;scene.add(m);return m
}
const iconos={
 disparar:'<circle cx="12" cy="12" r="6"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
 apuntar:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
 recargar:'<path d="M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5"/>',
 arma:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
 agachar:'<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>',
 esquivar:'<path d="M3 7l6 5-6 5M11 7l6 5-6 5M21 6v12"/>'
}
const estilo=`
.hombro #welcome,.hombro #sight{display:none!important}
.hombro #world{cursor:none}
#punto{position:fixed;z-index:3;left:50%;top:50%;width:0;height:0;pointer-events:none;color:#fff4d8}
#punto i{position:absolute;background:currentColor;box-shadow:0 0 2px #000c;transition:transform .09s}
#punto i:nth-child(1){width:4px;height:4px;left:-2px;top:-2px;border-radius:50%}
#punto i:nth-child(n+2){opacity:0;transition:opacity .12s,transform .09s}
#punto i:nth-child(2),#punto i:nth-child(3){width:9px;height:2px;top:-1px}#punto i:nth-child(4),#punto i:nth-child(5){width:2px;height:9px;left:-1px}
#punto i:nth-child(2){left:-17px}#punto i:nth-child(3){left:8px}#punto i:nth-child(4){top:-17px}#punto i:nth-child(5){top:8px}
#punto.apunta i{opacity:1}#punto.blanco{color:#ff6a3c}#punto.tiro i:nth-child(2){transform:translateX(-6px)}#punto.tiro i:nth-child(3){transform:translateX(6px)}#punto.tiro i:nth-child(4){transform:translateY(-6px)}#punto.tiro i:nth-child(5){transform:translateY(6px)}
#mandos,#palanca{display:none}
#ayudaHombro{position:fixed;z-index:3;left:50%;bottom:58px;transform:translateX(-50%);background:#101818d9;border-radius:14px;padding:9px 16px;font:600 12px system-ui;color:#fff4e3;width:max-content;max-width:94vw;box-sizing:border-box;text-align:center;line-height:1.5;pointer-events:none;transition:opacity .5s}
@media(pointer:coarse){
 #ayudaHombro{display:none}
 #mandos{display:block}
 #mandos button{position:fixed;z-index:4;display:grid;place-items:center;width:52px;height:52px;padding:0;border-radius:50%;background:#10181899;border:1.5px solid #ffffff4d;color:#fff4e3;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
 #mandos svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
 #mandos button.pulsado{background:#f4692ccc;border-color:#ffd2aa}
 #mandos{--d:max(16px,env(safe-area-inset-right));--b:max(14px,env(safe-area-inset-bottom))}
 #mandos [data-a=disparar]{width:74px;height:74px;right:calc(var(--d) + 62px);bottom:calc(var(--b) + 50px)}
 #mandos [data-a=apuntar]{right:var(--d);bottom:calc(var(--b) + 118px);width:58px;height:58px}
 #mandos [data-a=recargar]{right:calc(var(--d) + 150px);bottom:calc(var(--b) + 34px)}
 #mandos [data-a=agachar]{right:var(--d);bottom:calc(var(--b) + 4px)}
 #mandos [data-a=esquivar]{right:calc(var(--d) + 1px);bottom:calc(var(--b) + 61px)}
 #mandos [data-a=arma]{right:calc(var(--d) + 74px);bottom:calc(var(--b) + 134px)}
 #palanca.activa{display:block;position:fixed;z-index:3;width:104px;height:104px;margin:-52px;border-radius:50%;border:2px solid #ffffff4d;background:#10181855;pointer-events:none}
 #palanca b{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:#fff4e3bb}
 .hombro #cambiarActor{display:block!important;right:auto;left:max(15px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));opacity:.8}
 .hombro #guide{display:none}
}
.conMando #mandos{display:none}.conMando #ayudaHombro{display:block}`
export function camaraHombro({canvas,scene,keys,press,postura,player,rival,vecinos,m,sombra,obstaculos}){
 const estrecho=!!obstaculos;obstaculos??=()=>muros
 document.documentElement.classList.add('hombro')
 const css=document.createElement('style');css.textContent=estilo;document.head.append(css)
 const punto=document.createElement('div');punto.id='punto';punto.innerHTML='<i></i><i></i><i></i><i></i><i></i>'
 const palanca=document.createElement('div');palanca.id='palanca';palanca.innerHTML='<b></b>'
 const mandos=document.createElement('div');mandos.id='mandos'
 const nombres={disparar:'Disparar o golpear',apuntar:'Apuntar',recargar:'Recargar',arma:'Cambiar de arma',agachar:'Agacharse',esquivar:'Esquivar'}
 mandos.innerHTML=Object.keys(iconos).map(a=>`<button data-a="${a}" aria-label="${nombres[a]}"><svg viewBox="0 0 24 24">${iconos[a]}</svg></button>`).join('')
 const ayuda=document.createElement('div');ayuda.id='ayudaHombro';ayuda.textContent='Clic para mirar con el ratón · Derecho apunta · Izquierdo dispara · WASD y Mayús · R recarga · V arma · G agacharse · Q esquivar'
 document.body.append(punto,palanca,mandos,ayuda)
 const camera=new T.PerspectiveCamera(58,1,.26,170),boveda=cielo(scene)
 scene.fog.near=20;scene.fog.far=74
 const mando={x:0,z:0,run:false,aim:false,mouse:null,click:null,start(){document.documentElement.classList.add('started')},
  clear(){dedo=vista=null;soltar();palanca.className='';Object.assign(mando,{x:0,z:0,run:false,aim:false});for(const k of ['KeyJ','Space','KeyK'])keys.delete(k)}}
 // giro 0 mira hacia el fondo. Empieza de cara a Darío.
 let conDedo=matchMedia('(pointer:coarse)').matches
 let giro=Math.atan2(rival.x-player.position.x,rival.z-player.position.z)+Math.PI,alza=.13,apunta=0,corre=0,tiempoTiro=0,arma=1,dedo,vista,fijo=false,lejos=3,alto=0,conMando=false,reloj=0,primera=true,anterior=0
 function mirar(dx,dy,k){const s=k*(1-.45*apunta)*(cursor.hit&&apunta>.5?.65:1);giro-=dx*s;alza=limita(alza+dy*s,-.42,.85)}
 function gatillo(si){
  const k=arma?'KeyJ':'Space'
  if(si){if(!keys.has(k)){keys.add(k);press(k)}tiempoTiro=.55}
  else{keys.delete('KeyJ');keys.delete('Space')}
 }
 function soltar(){for(const b of mandos.children)if(b.dataset.a!=='apuntar'||!fijo)b.classList.remove('pulsado')}
 canvas.oncontextmenu=e=>e.preventDefault()
 // Ratón: con el cursor capturado, y arrastrando si el navegador no lo permite.
 let arrastre=false
 canvas.addEventListener('pointerdown',e=>{
  mando.start();ayuda.style.opacity=0
  conDedo=e.pointerType!=='mouse'
  if(e.pointerType==='mouse'){
   const captado=document.pointerLockElement===canvas
   if(!captado&&canvas.requestPointerLock){try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}
   if(e.button===2)mando.aim=true
   if(e.button===0&&(captado||arrastre))gatillo(true)
   arrastre=true;return
  }
  const p={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY}
  if(e.clientX<innerWidth*.45){if(dedo)return;dedo=p;palanca.className='activa';palanca.style.left=p.x+'px';palanca.style.top=p.y+'px';palanca.firstChild.style.transform=''}
  else{if(vista)return;vista=p}
  try{canvas.setPointerCapture(e.pointerId)}catch{}
 })
 document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===canvas)mirar(e.movementX,e.movementY,.0024)
  else if(e.buttons&&e.target===canvas)mirar(e.movementX,e.movementY,.005)
 })
 document.addEventListener('mouseup',e=>{if(e.button===2)mando.aim=false;if(e.button===0)gatillo(false)})
 function mueve(e){
  if(e.pointerType==='mouse')return
  if(vista?.id===e.pointerId){mirar(e.clientX-vista.x,e.clientY-vista.y,.0062);vista.x=e.clientX;vista.y=e.clientY}
  if(dedo?.id===e.pointerId){
   const dx=e.clientX-dedo.x0,dy=e.clientY-dedo.y0,d=Math.hypot(dx,dy),u=Math.min(1,Math.max(0,(d-6)/36))/Math.max(1,d),v=Math.min(46,d)/Math.max(1,d)
   mando.x=dx*u;mando.z=dy*u;mando.run=d>62&&dy<0;palanca.firstChild.style.transform=`translate(${dx*v}px,${dy*v}px)`
  }
 }
 function suelta(e){
  if(e.pointerType==='mouse')return
  if(vista?.id===e.pointerId)vista=null
  if(dedo?.id===e.pointerId){dedo=null;mando.x=mando.z=0;mando.run=false;palanca.className=''}
 }
 canvas.addEventListener('pointermove',mueve);for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,suelta)
 for(const b of mandos.children){
  const a=b.dataset.a
  b.addEventListener('pointerdown',e=>{
   e.preventDefault();mando.start();b.classList.add('pulsado');try{b.setPointerCapture(e.pointerId)}catch{}
   if(a==='disparar'){gatillo(true);vista??={id:e.pointerId,x:e.clientX,y:e.clientY}}
   else if(a==='apuntar'){fijo=!fijo;mando.aim=fijo;b.classList.toggle('pulsado',fijo)}
   else if(a==='agachar')postura()
   else press({recargar:'KeyR',arma:'KeyV',esquivar:'KeyQ'}[a])
  })
  // Al mantener el disparo, el mismo dedo sigue girando la vista.
  b.addEventListener('pointermove',mueve)
  for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,e=>{suelta(e);if(a==='disparar')gatillo(false);if(a!=='apuntar')b.classList.remove('pulsado')})
 }
 addEventListener('blur',()=>mando.clear())
 document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas){mando.aim=fijo;gatillo(false)}})
 // Al disparar o apuntar cerca del rival, la mira se va suavemente hacia él. Solo con dedo o mando.
 function iman(dt){
  if(!estrecho||!(conDedo||conMando)||!perseguido)return
  const x=rival.x-camera.position.x,y=rival.y+1.15-camera.position.y,z=rival.z-camera.position.z,l=Math.hypot(x,z)
  if(l>26||l<.8)return
  const a=Math.atan2(-x,-z)-giro,da=Math.atan2(Math.sin(a),Math.cos(a)),db=-Math.atan2(y,l)+camera.rotation.x
  if(Math.abs(da)>Math.max(.22,1.3/l)||Math.abs(db)>.4)return
  q.set(rival.x,rival.y+1.15,rival.z);if(libre(camera.position,q,0,obstaculos())<1)return
  const k=1-Math.exp(-dt*7);giro+=da*k;alza=limita(alza+db*k,-.42,.85)
 }
 let perseguido=false
 // Rayo desde el centro de la pantalla. Empieza a la altura del personaje para no apuntar hacia atrás.
 const d=new T.Vector3(),o=new T.Vector3(),q=new T.Vector3(),cursor={point:new T.Vector3(),x:0,y:0,hit:false,yaw:0}
 function mira(){
  camera.updateMatrixWorld();camera.getWorldDirection(d);o.copy(camera.position)
  const p=player.position,previo=Math.max(0,(p.x-o.x)*d.x+(p.y+1.3-o.y)*d.y+(p.z-o.z)*d.z)+.35
  o.addScaledVector(d,previo)
  // Con el dedo o el mando, en la ciudad se perdona más cuanto más lejos está.
  const ayudado=estrecho&&(conDedo||conMando),lejosDe=Math.hypot(rival.x-p.x,rival.z-p.z)
  const blanco=toca(o,d,rival,ayudado?.4+Math.min(.6,lejosDe*.04):.36,ayudado?2.3:1.95);q.copy(o).addScaledVector(d,24)
  let t=24*libre(o,q,0,obstaculos());if(d.y<-.001)t=Math.min(t,(p.y-o.y)/d.y)
  cursor.hit=blanco<=t;cursor.point.copy(o).addScaledVector(d,Math.max(1.2,Math.min(t,blanco)))
  cursor.x=innerWidth/2;cursor.y=innerHeight/2;cursor.yaw=Math.atan2(cursor.point.x-p.x,cursor.point.z-p.z)
  return cursor
 }
 // Los vecinos que tapan la vista se vuelven translúcidos.
 const gente=vecinos.map(root=>({root,f:0,piezas:null}))
 function prepara(g){
  g.piezas=[];const copias=new Map()
  g.root.traverse(x=>{if(!x.isMesh||x.material.transparent)return
   if(!copias.has(x.material)){const c=x.material.clone();c.onBeforeCompile=x.material.onBeforeCompile;c.transparent=true;copias.set(x.material,c)}
   g.piezas.push([x,x.material,copias.get(x.material)])})
 }
 function despeja(dt,pivote){
  const ax=pivote.x-camera.position.x,az=pivote.z-camera.position.z,l=ax*ax+az*az||1
  for(const g of gente){
   const x=g.root.position.x-camera.position.x,z=g.root.position.z-camera.position.z,t=(x*ax+z*az)/l,c=limita(t,0,1)
   const pegado=x*x+z*z<1.1,tapa=t>-.25&&t<.86&&Math.hypot(x-ax*c,z-az*c)<.62||pegado
   const f=T.MathUtils.damp(g.f,tapa?1:0,tapa?14:7,dt);if(!tapa&&f<.02&&g.f===0)continue
   if(!g.piezas)prepara(g)
   g.f=f<.02?0:f
   for(const [x,normal,copia] of g.piezas){x.material=g.f?copia:normal;copia.opacity=1-(pegado?1:.84)*g.f}
  }
 }
 const pivote=new T.Vector3(),lado=new T.Vector3(),fin=new T.Vector3()
 return {camera,mando,
  get giro(){return giro},mira(a){giro=a;alza=.05},get fijo(){return fijo},
  // Traduce ratón, dedos y mando a la entrada que ya entiende la partida.
  entrada(input,pad,dt,estado){
   if(!!pad!==conMando){
    conMando=!!pad;clearTimeout(reloj)
    if(pad){ayuda.textContent='L3 correr · ○ agacharse · ✕ esquivar · L2 apuntar · R2 disparar · □ recargar · △ arma';ayuda.style.opacity=1;reloj=setTimeout(()=>ayuda.style.opacity=0,9000)}
    else ayuda.style.opacity=0
   }
   arma=estado.arma;tiempoTiro-=dt
   const eje=i=>pad&&Math.abs(pad.axes[i]||0)>.14?pad.axes[i]:0,tecla=k=>Number(keys.has(k))
   mirar((eje(2)*Math.abs(eje(2))+tecla('ArrowRight')-tecla('ArrowLeft'))*dt,(eje(3)*Math.abs(eje(3))*.65+(tecla('ArrowDown')-tecla('ArrowUp'))*.6)*dt,2.9)
   input.look=null;if(mando.aim)input.aim=true
   // Al caer o registrar, la cámara se abre y suelta la mira.
   const libre=!estado.blocked;if(!libre)tiempoTiro=0
   // Con los puños, apuntar es cubrirse.
   if(!arma&&input.aim){input.aim=false;input.guard=true}
   if(!arma&&input.fire){input.fire=false;input.strike=true}
   if(arma&&(input.fire||input.auto))tiempoTiro=.55
   const usa=libre&&arma&&(input.aim||input.fire||input.auto||tiempoTiro>0)
   input.libre=true
   perseguido=!!estado.blanco;if(usa){iman(dt);input.cursor=mira()}
   apunta=T.MathUtils.damp(apunta,libre&&arma&&input.aim?1:0,13,dt)
   punto.className=(usa?'apunta ':'')+(usa&&cursor.hit?'blanco ':'')+(estado.tiro>.4?'tiro':'')
  },
  encuadra(dt,sacudida,paused){
   const a=canvas.width/canvas.height;camera.aspect=a
   corre=T.MathUtils.damp(corre,(m.running||0)*(1-apunta),5,dt)
   const p=player.position,baja=.42*(m.duck||0),k=primera?1:1-Math.exp(-dt*20)
   q.set(p.x,p.y+1.52-baja,p.z);if(primera||pivote.distanceToSquared(q)>9)pivote.copy(q);else pivote.lerp(q,k)
   camera.rotation.set(-alza,giro,0,'YXZ');camera.getWorldDirection(d);lado.set(Math.cos(giro),0,-Math.sin(giro))
   // Primero el hombro y después la distancia, para no cruzar una esquina.
   fin.copy(pivote).addScaledVector(lado,.5+.45*apunta);const h=libre(pivote,fin,.3,obstaculos());o.copy(pivote).addScaledVector(lado,(.5+.45*apunta)*h);o.y+=.16-.02*apunta
   const quiere=3.05-1.5*apunta+.5*corre;fin.copy(o).addScaledVector(d,-quiere)
   let t=quiere*libre(o,fin,.3,obstaculos());if(d.y>.02)t=Math.min(t,(o.y-p.y-.36)/d.y)
   t=Math.max(.35,t);lejos=t<lejos||primera?t:T.MathUtils.damp(lejos,t,6,dt)
   // Con una pared detrás sube y mira por encima de la cabeza, sin perder al personaje.
   const falta=limita(1-lejos/1.5,0,1);alto=T.MathUtils.damp(alto,falta,primera?1e3:9,dt)
   // En los callejones de la ciudad, sin sitio detrás, mira más desde arriba.
   const pica=estrecho?limita((alto-.6)/.4,0,1):0
   camera.rotation.x=-alza-.3*alto-.42*pica
   camera.position.copy(o).addScaledVector(d,-lejos).addScaledVector(sacudida,.55);camera.position.y+=.85*alto+.45*pica
   camera.fov=T.MathUtils.damp(camera.fov,56-8*apunta+6*corre+8*alto,14,dt);camera.updateProjectionMatrix()
   sombra.visible=true;boveda.position.copy(camera.position);despeja(dt,pivote);primera=false
  }}
}
