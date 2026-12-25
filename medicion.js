import {MeshBasicMaterial} from 'three'
// Prueba automática de rendimiento. Se abre con ?prueba, juega sola con Oli y Nico
// y muestra el resultado en pantalla. No envía nada fuera del dispositivo.
const normales=[['Quieto',3],['Andar',7],['Correr',7],['Disparar',6]]
// Recorrido por la ciudad: nombre, segundos, punto del plano y giro de la cámara.
const pi=Math.PI,porCiudad=[['Esquina',3],['Disparar',6],['La 13',7,262,258,-pi/2],['Neón Sur',7,300,268,pi],['Centro',7,196,250,0],['El Puerto',7,470,240,pi],['Las Colinas',7,300,64,pi/2]]
export function resumen(d){
 const n=d.length;if(!n)return null
 const total=d.reduce((a,b)=>a+b,0),o=[...d].sort((a,b)=>a-b)
 const q=p=>o[Math.min(n-1,Math.floor(n*p))]
 return {fps:+(n*1000/total).toFixed(1),p50:+q(.5).toFixed(1),p95:+q(.95).toFixed(1),peor:+o[n-1].toFixed(0),tirones:d.filter(x=>x>50).length}
}
export function medicion({renderer,scene,camera,keys,player,press,update,grupos,luces={},ciudad=()=>null,mira=()=>{},preparado=()=>true,nota=()=>''}){
 const params=new URLSearchParams(location.search)
 if(!params.has('prueba'))return null
 const fases=params.has('mapa')?porCiudad:normales
 const nico=params.has('nico'),detalle=params.get('prueba')==='detalle',nombre=nico?'Nico':'Oli',gl=renderer.getContext(),carga=performance.now()
 const cartel=document.createElement('div')
 cartel.style.cssText='position:fixed;z-index:30;left:50%;top:10px;transform:translateX(-50%);background:#101818e6;color:#ffd2aa;border-radius:14px;padding:8px 14px;font:600 13px system-ui;white-space:nowrap'
 document.body.append(cartel);document.documentElement.classList.add('started')
 renderer.domElement.style.pointerEvents='none'
 const pantalla=()=>navigator.wakeLock?.request('screen').catch(()=>{});pantalla()
 const inicio=player.position.clone(),hechas={}
 let calientes=0,primera=0,fase=0,desde=0,antes=0,datos=[],tam='',fin=false,etapa=0,ocupado=false,viaje=0,lista=0
 const partes=[]
 const vertical=()=>matchMedia('(pointer:coarse) and (orientation:portrait)').matches
 function repetir(t){desde=t;datos=[];tam=innerWidth+'x'+innerHeight;const [,,x,y,g]=fases[fase];if(x===undefined)player.position.copy(inicio);else{ciudad().viajar({x,y});mira(g)}}
 // Tiempo de una imagen completa, esperando a que la gráfica termine. Mide el margen por encima del límite de la pantalla.
 function coste(){
  const px=new Uint8Array(4),d=[],ocultas=scene.children.filter(o=>o.renderOrder<=-9999&&o.visible)
  ocultas.forEach(o=>o.visible=false);renderer.autoClearColor=true
  for(let i=0;i<24;i++){const t=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>3)d.push(performance.now()-t)}
  ocultas.forEach(o=>o.visible=true)
  return +d.sort((a,b)=>a-b)[d.length>>1].toFixed(1)
 }
 // Quita una cosa cada vez y compara con la imagen completa justo antes y después.
 async function desglose(){
  const px=new Uint8Array(4),c=renderer.domElement,mallas=[]
  scene.children.forEach(o=>{if(o.renderOrder<=-9999)o.visible=false})
  scene.traverse(o=>{if(o.isMesh)mallas.push(o)})
  const plano=new MeshBasicMaterial({color:0x888888}),pausa=()=>new Promise(ok=>setTimeout(ok,20))
  const mide=n=>{
   const pinta=()=>{renderer.autoClearColor=true;renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}
   pinta();const t=performance.now();for(let i=0;i<n;i++)pinta();return (performance.now()-t)/n
  }
  const oculta=lista=>()=>{const v=lista.map(o=>o.visible);lista.forEach(o=>o.visible=false);return()=>lista.forEach((o,i)=>o.visible=v[i])}
  const lienzo=k=>()=>{const W=c.width,H=c.height;renderer.setDrawingBufferSize(Math.round(W*k),Math.round(H*k),1);return()=>renderer.setDrawingBufferSize(W,H,1)}
  const casos={'Media resolución':lienzo(.5),'Casi sin píxeles':lienzo(.1),
   // Mismas órdenes de dibujo con un triángulo cada una: lo que queda es el coste de cada pieza.
   'Solo órdenes':()=>{const lleno=lienzo(.1)(),v=new Map();for(const {geometry:g} of mallas)if(!v.has(g)){v.set(g,g.drawRange.count);g.drawRange.count=3}return()=>{v.forEach((n,g)=>g.drawRange.count=n);lleno()}},
   'Sin mapa de sombras':()=>{renderer.shadowMap.autoUpdate=false;return()=>renderer.shadowMap.autoUpdate=true},
   // Material plano: lo que se ahorra es luz, sombra recibida y texturas.
   'Todo con material plano':()=>{scene.overrideMaterial=plano;return()=>scene.overrideMaterial=null},
   'Sin luz de sol ni sombras':()=>{luces.sol.visible=false;return()=>luces.sol.visible=true},
   'Sin sombras':()=>{luces.sol.castShadow=false;return()=>luces.sol.castShadow=true},
   'Sin brasero':()=>{luces.brasero.visible=false;return()=>luces.brasero.visible=true},
   ...Object.fromEntries(Object.entries({...grupos,ciudad:scene.children.filter(o=>o.userData.sector),cielo:scene.children.filter(o=>o.userData.cielo)}).filter(([,l])=>l.some(o=>o.visible&&!o.userData.capa)).map(([k,l])=>['Sin '+k,oculta(l)]))}
  const restas={},bases=[];let i=0
  for(let vuelta=0;vuelta<3;vuelta++)for(const [k,quita] of Object.entries(casos)){
   cartel.textContent=`Desglose ${etapa+1} · ${++i}/${3*Object.keys(casos).length}`
   await pausa();const a=mide(5),vuelve=quita(),b=mide(5);vuelve();const z=mide(5)
   bases.push(a,z);(restas[k]??=[]).push(b-(a+z)/2)
  }
  const medio=l=>l.sort((a,b)=>a-b)[l.length>>1]
  let t=performance.now();for(let j=0;j<20;j++)renderer.render(scene,camera);const orden=(performance.now()-t)/20
  t=performance.now();for(let j=0;j<60;j++)update(1/60);const logica=(performance.now()-t)/60
  renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);const {calls,triangles}=renderer.info.render;renderer.info.autoReset=true
  partes.push('',`DESGLOSE · ${nombre} · ${etapa?'Las Colinas':'Esquina'} · ${c.width}x${c.height}`,`Imagen completa ${medio(bases).toFixed(1)} ms · ${calls} piezas · ${Math.round(triangles/1000)} mil triángulos`,
   `Enviar órdenes ${orden.toFixed(1)} ms · lógica ${logica.toFixed(1)} ms`,...Object.entries(restas).map(([k,l])=>`${k}: ${medio(l).toFixed(1)} ms`))
  if(params.has('mapa')&&!etapa++){ocupado=false;return}
  fin=true;informe({},partes)
 }
 function terminar(){
  fin=true;for(const k of ['KeyA','KeyD','KeyW','ShiftLeft','KeyK','KeyJ'])keys.delete(k)
  const c=renderer.domElement,yo={carga:Math.round(carga),coste:coste(),tam:c.width+'x'+c.height,fases:hechas}
  let previo={};try{previo=JSON.parse(decodeURIComponent(location.hash.slice(1)))}catch{}
  const todo={...previo,[nombre]:yo}
  if(!nico){location.replace('?nico&prueba'+['camara','mapa'].map(k=>params.has(k)?`&${k}=`+encodeURIComponent(params.get(k)):'').join('')+'#'+encodeURIComponent(JSON.stringify(todo)));return}
  informe(todo)
 }
 function informe(todo,extra=[]){
  const info=gl.getExtension('WEBGL_debug_renderer_info'),grafica=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):''
  const sistema=(navigator.userAgent.match(/OS [\d_]+|Android [\d.]+|Mac OS X [\d_]+|Windows NT [\d.]+/)||[''])[0].replaceAll('_','.')
  const lineas=['LA 13 · PRUEBA',`${sistema} · ${grafica}`,`Pantalla ${innerWidth}x${innerHeight} @${devicePixelRatio}`]
  for(const [quien,r] of Object.entries(todo)){
   lineas.push('',`${quien.toUpperCase()} · ${r.tam} · carga ${(r.carga/1000).toFixed(1)} s · ${r.coste} ms por imagen`)
   for(const [f,x] of Object.entries(r.fases))lineas.push(`${f}: ${x.fps} FPS · p95 ${x.p95} ms · peor ${x.peor} ms · tirones ${x.tirones}`)
  }
  if(extra.length)lineas.push('',...extra)
  if(nota())lineas.push('',nota())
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
  // Esperar a que acabe el primer dibujo, que sube texturas y prepara materiales.
  primera||=t
  // Las mallas ligeras se preparan en segundo plano. Medir cuando estén, sin esperar más de medio minuto.
  if(!preparado()&&t-primera<30000){cartel.textContent='Preparando los personajes…';calientes=0;return}
  if(!lista)lista=t
  if(calientes<20&&t-lista<4000){calientes=dt<200?calientes+1:0;cartel.textContent='Preparando la prueba…';return}
  if(ocupado)return true
  if(detalle){
   // Segunda medida en la zona más vacía: enseña el gasto que hay en todas partes.
   if(etapa){
    if(!viaje){viaje=t;ciudad().viajar({x:300,y:64});mira(pi/2);cartel.textContent='Viajando a Las Colinas…'}
    if(!ciudad().listo||t-viaje<2000)return
   }
   ocupado=true;desglose().catch(e=>{fin=true;informe({},[...partes,'ERROR '+e.message])});return true
  }
  if(!desde||tam!==innerWidth+'x'+innerHeight)repetir(t)
  const [f,dura,lugar]=fases[fase],viaja=lugar!==undefined
  // Tras cambiar de zona, esperar a que lleguen sus sectores.
  if(viaja&&!datos.length&&!ciudad().listo)desde=t
  const s=(t-desde)/1000
  cartel.textContent=`Prueba automática · ${nombre} · ${f} · ${fase+1}/${fases.length}`
  // El primer segundo no cuenta: la cámara y la postura se están asentando.
  if(s>1)datos.push(dt)
  const mueve=f==='Andar'||f==='Correr',izquierda=Math.floor(s/1.75)%2
  const pulsa=(k,si)=>si?keys.add(k):keys.delete(k)
  pulsa('KeyD',mueve&&!izquierda);pulsa('KeyA',mueve&&!!izquierda);pulsa('ShiftLeft',f==='Correr'||viaja);pulsa('KeyW',viaja)
  pulsa('KeyK',f==='Disparar');pulsa('KeyJ',f==='Disparar'&&s<3.6)
  if(f==='Disparar'&&s>=3.6&&s-dt/1000<3.6)press('KeyR')
  if(s>=dura+1){hechas[f]=resumen(datos);fase++;desde=0;if(fase===fases.length)terminar()}
  return fin
 }
}
