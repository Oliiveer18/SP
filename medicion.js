// Prueba automática de rendimiento. Se abre con ?prueba, juega sola con Oli y Nico
// y muestra el resultado en pantalla. No envía nada fuera del dispositivo.
const fases=[['Quieto',3],['Andar',7],['Correr',7],['Disparar',6]]
export function resumen(d){
 const n=d.length;if(!n)return null
 const total=d.reduce((a,b)=>a+b,0),o=[...d].sort((a,b)=>a-b)
 const q=p=>o[Math.min(n-1,Math.floor(n*p))]
 return {fps:+(n*1000/total).toFixed(1),p50:+q(.5).toFixed(1),p95:+q(.95).toFixed(1),peor:+o[n-1].toFixed(0),tirones:d.filter(x=>x>50).length}
}
export function medicion({renderer,scene,camera,keys,player,press}){
 const params=new URLSearchParams(location.search)
 if(!params.has('prueba'))return null
 const nico=params.has('nico'),nombre=nico?'Nico':'Oli',gl=renderer.getContext(),carga=performance.now()
 const cartel=document.createElement('div')
 cartel.style.cssText='position:fixed;z-index:30;left:50%;top:10px;transform:translateX(-50%);background:#101818e6;color:#ffd2aa;border-radius:14px;padding:8px 14px;font:600 13px system-ui;white-space:nowrap'
 document.body.append(cartel);document.documentElement.classList.add('started')
 renderer.domElement.style.pointerEvents='none'
 const pantalla=()=>navigator.wakeLock?.request('screen').catch(()=>{});pantalla()
 const inicio=player.position.clone(),hechas={}
 let fase=0,desde=0,antes=0,datos=[],tam='',fin=false
 const vertical=()=>matchMedia('(pointer:coarse) and (orientation:portrait)').matches
 function repetir(t){desde=t;datos=[];tam=innerWidth+'x'+innerHeight;player.position.copy(inicio)}
 // Tiempo de una imagen completa, esperando a que la gráfica termine. Mide el margen por encima del límite de la pantalla.
 function coste(){
  const px=new Uint8Array(4),d=[],ocultas=scene.children.filter(o=>o.renderOrder<=-9999&&o.visible)
  ocultas.forEach(o=>o.visible=false);renderer.autoClearColor=true
  for(let i=0;i<24;i++){const t=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)d.push(performance.now()-t)}
  ocultas.forEach(o=>o.visible=true)
  return +d.sort((a,b)=>a-b)[d.length>>1].toFixed(1)
 }
 function terminar(){
  fin=true;for(const k of ['KeyA','KeyD','ShiftLeft','KeyK','KeyJ'])keys.delete(k)
  const c=renderer.domElement,yo={carga:Math.round(carga),coste:coste(),tam:c.width+'x'+c.height,fases:hechas}
  let previo={};try{previo=JSON.parse(decodeURIComponent(location.hash.slice(1)))}catch{}
  const todo={...previo,[nombre]:yo}
  if(!nico){location.replace('?nico&prueba#'+encodeURIComponent(JSON.stringify(todo)));return}
  informe(todo)
 }
 function informe(todo){
  const info=gl.getExtension('WEBGL_debug_renderer_info'),grafica=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):''
  const sistema=(navigator.userAgent.match(/OS [\d_]+|Android [\d.]+|Mac OS X [\d_]+|Windows NT [\d.]+/)||[''])[0].replaceAll('_','.')
  const lineas=['LA 13 · PRUEBA',`${sistema} · ${grafica}`,`Pantalla ${innerWidth}x${innerHeight} @${devicePixelRatio}`]
  for(const [quien,r] of Object.entries(todo)){
   lineas.push('',`${quien.toUpperCase()} · ${r.tam} · carga ${(r.carga/1000).toFixed(1)} s · ${r.coste} ms por imagen`)
   for(const [f,x] of Object.entries(r.fases))lineas.push(`${f}: ${x.fps} FPS · p95 ${x.p95} ms · peor ${x.peor} ms · tirones ${x.tirones}`)
  }
  const texto=lineas.join('\n');cartel.remove()
  const caja=document.createElement('div'),pre=document.createElement('pre'),boton=document.createElement('button')
  caja.id='informe'
  caja.style.cssText='position:fixed;z-index:30;inset:0;overflow:auto;background:#111917;color:#fff4e3;padding:12px max(18px,env(safe-area-inset-right)) 12px max(18px,env(safe-area-inset-left))'
  pre.style.cssText='margin:0;font:500 12px/1.42 ui-monospace,monospace;white-space:pre-wrap;user-select:text;-webkit-user-select:text';pre.textContent=texto
  boton.style.cssText='position:fixed;right:max(18px,env(safe-area-inset-right));top:12px;background:#ffb47d;color:#181917;border:0;border-radius:20px;padding:10px 16px;font:700 13px system-ui';boton.textContent='Copiar resultado'
  boton.onclick=()=>navigator.clipboard.writeText(texto).then(()=>boton.textContent='Copiado',()=>boton.textContent='Haz una captura')
  caja.append(pre,boton);document.body.append(caja)
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){desde=0;pantalla()}})
 return t=>{
  if(fin)return true
  const dt=t-antes;antes=t
  if(vertical()||document.hidden){desde=0;return}
  if(!desde||tam!==innerWidth+'x'+innerHeight)repetir(t)
  const s=(t-desde)/1000,[f,dura]=fases[fase]
  cartel.textContent=`Prueba automática · ${nombre} · ${f} · ${fase+1}/${fases.length}`
  // El primer segundo no cuenta: la cámara y la postura se están asentando.
  if(s>1)datos.push(dt)
  const mueve=f==='Andar'||f==='Correr',izquierda=Math.floor(s/1.75)%2
  const pulsa=(k,si)=>si?keys.add(k):keys.delete(k)
  pulsa('KeyD',mueve&&!izquierda);pulsa('KeyA',mueve&&!!izquierda);pulsa('ShiftLeft',f==='Correr')
  pulsa('KeyK',f==='Disparar');pulsa('KeyJ',f==='Disparar'&&s<3.6)
  if(f==='Disparar'&&s>=3.6&&s-dt/1000<3.6)press('KeyR')
  if(s>=dura+1){hechas[f]=resumen(datos);fase++;desde=0;if(fase===fases.length)terminar()}
  return fin
 }
}
