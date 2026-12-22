import {acabado,natural} from './piel.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const $=q=>document.querySelector(q), canvas=$('canvas'), loader=new GLTFLoader()
const faces=location.pathname.endsWith('rostro.html')
if(faces){
 $('aside').innerHTML='<button>Antes</button><button aria-pressed="true">Comparar</button><button>Ahora</button>'
 $('#names').innerHTML='<h2><i>01</i> Antes</h2><h2><i>02</i> Ahora</h2>'
 $('nav').innerHTML='<button aria-pressed="true">Rostro</button><button>Labios</button><button>Perfil</button><button>Mentón</button><button>Durag</button>'
 $('#sleeve').hidden=true
 canvas.setAttribute('aria-label','Comparación de anatomía facial')
}
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
r.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(pointer:coarse)").matches?2:2.5))
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
r.toneMapping=T.NeutralToneMapping
r.toneMappingExposure=1.04
const env=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
cam.position.z=18
const control=new OrbitControls(cam,canvas)
control.minZoom=.65;control.maxZoom=16;control.autoRotateSpeed=2
control.minPolarAngle=.12;control.maxPolarAngle=Math.PI-.12
const groups=[], presets=[
 [[0,3.74,0],[0,3.74,0],8.85,3.32],
 [[0,7.01,0],[0,7.08,0],2.08,1.52],
 [[0,5.25,0],[0,5.25,0],3.72,3.28],
 [[1.16,3.56,.19],[1.27,3.31,.18],1.26,.94],
 [[1.16,4.14,.11],[1.24,4.14,.1],2.32,1.12]]
if(faces)presets.splice(0,5,[[0,6.98,.02],[0,6.98,.02],1.81,1.36],[[0,6.71,.41],[0,6.71,.41],.62,.76],[[0,7,0],[0,7,0],1.71,1.45],[[0,6.57,.31],[0,6.57,.31],.86,.94],[[0,7.36,0],[0,7.36,0],.82,1.14])
let view=1,frame=0,raised=false,night=false,anim=0,last=0
let lite,loading=false
function level(){
 const item=groups[1],size=canvas.height*cam.zoom/(cam.top-cam.bottom)
 if(!lite && size<320 && !loading){
  loading=true
  loader.loadAsync('./ajuste-lite.glb').then(({scene})=>{
   lite=scene
   natural(lite)
   lite.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
   item.full=item.model
   draw()
  }).catch(console.warn)
 }
 if(!lite)return
 const target=size<300?lite:size>350?item.full:item.model
 if(target===item.model)return
 item.scene.remove(item.model);item.scene.add(target);item.model=target
 item.key.shadow.needsUpdate=true
}
function draw(){
 if(groups.length!==2)return
 if(faces&&view!==0)level()
 const w=canvas.clientWidth,h=canvas.clientHeight,cols=view===1?2:1
 r.setScissorTest(true)
 groups.forEach(({scene,model,shadow},i)=>{
  if(cols===1 && i!==view/2)return
  const x=i*(cols-1)*Math.floor(w/2),width=cols===1?w:i?w-x:Math.floor(w/2)
  r.setViewport(x,0,width,h);r.setScissor(x,0,width,h)
  model.position.fromArray(presets[frame][i]).negate()
  const item=groups[i],origin=model.position;item.key.target.position.copy(origin);if(faces)item.key.target.position.y+=7;item.key.position.set(night?-8:-4,faces?5:9,night?3:7).add(item.key.target.position)
  shadow.position.copy(model.position)
  r.render(scene,cam)
 })
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 r.setSize(w,h,false)
 const a=w/h/(view===1?2:1),v=Math.max(presets[frame][2],presets[frame][3]/a)*.5
 Object.assign(cam,{top:v,bottom:-v,left:-v*a,right:v*a})
 cam.updateProjectionMatrix();draw()
}
function select(q,k){document.querySelectorAll(q+' button').forEach((el,j)=>el.setAttribute('aria-pressed',j===k))}
function sleeve(on){
 if(faces)return
 raised=on
 $('#sleeve').textContent=on?'Bajar manga':'Subir manga'
 $('#sleeve').setAttribute('aria-pressed',on)
 const model=groups[0]?.model
 if(model)groups[0].key.shadow.needsUpdate=true
 if(model){model.getObjectByName('corta').visible=on;model.getObjectByName('larga').visible=!on}
 draw()
}
function spin(on){
 control.autoRotate=on;$('#turn').setAttribute('aria-pressed',on)
 cancelAnimationFrame(anim)
 if(on){last=performance.now();anim=requestAnimationFrame(loop)}
}
function loop(t){control.update(Math.min(.08,(t-last)/1000));last=t;anim=requestAnimationFrame(loop)}
function focus(k){
 spin(false);frame=k;groups.forEach(({key})=>key.shadow.needsUpdate=true);select('nav',k)
 if(k===4 && view!==2)sleeve(true)
 if(faces)cam.position.set(k===2?18:k===3?8:k===4?10:0,k===3?-5:k===4?2:.14,k===2?3:18);else cam.position.set(k===0?2.45:0,k===0?1.18:0,18)
 control.target.set(0,0,0);cam.zoom=1;control.update();resize()
}
function mode(k){
 view=k;select('aside',k);$('#split').hidden=k!==1
 $('#sleeve').hidden=faces||k===2
 document.querySelectorAll('h2').forEach((h,i)=>h.hidden=k!==1&&k!==i*2)
 if(frame===4&&k!==2)sleeve(true)
 resize()
}
document.querySelectorAll('aside button').forEach((el,i)=>el.onclick=()=>mode(i))
document.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>focus(i))
$('#sleeve').onclick=()=>sleeve(!raised)
$('#reset').onclick=()=>{sleeve(false);focus(0)}
$('#turn').onclick=()=>spin(!control.autoRotate)
for(const [id,f] of [['plus',1.3],['minus',1/1.3]])$('#'+id).onclick=()=>{
 cam.zoom=T.MathUtils.clamp(cam.zoom*f,control.minZoom,control.maxZoom);cam.updateProjectionMatrix();draw()
}
function light(){
 document.body.classList.toggle('dark',night)
 $('#light span').textContent=night?'Luz lateral':'Luz de estudio'
 for(const {scene,key,rim} of groups){
  key.position.set(night?-8:-4,9,night?3:7)
  key.intensity=night?3.5:2.3;rim.intensity=night?4:2.1
  scene.environmentIntensity=night ? .25 : .49
  key.shadow.needsUpdate=true
 }
 draw()
}
$('#light').onclick=()=>{night=!night;light()}
control.addEventListener('change',draw)
control.addEventListener('start',()=>spin(false))
new ResizeObserver(resize).observe($('#stage'))
function prepare(model,name){
 const scene=new T.Scene();scene.environment=env
 const key=new T.DirectionalLight(0xffead5),rim=new T.DirectionalLight(0xdce9ff)
 rim.position.set(3,5,-4)
 key.castShadow=true;key.shadow.mapSize.set(faces?1024:2048,faces?1024:2048)
 Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:30})
 if(faces)Object.assign(key.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=faces?.002:.009;key.shadow.bias=-.00015
 key.shadow.autoUpdate=false
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
 const shadow=new T.Group()
 for(const x of [-.57,.57]){
  const mesh=new T.Mesh(new T.PlaneGeometry(2.4,2.6),new T.ShaderMaterial({
   transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){vec2 p=v-.5;gl_FragColor=vec4(.11,.07,.05,.43*exp(-dot(p,p)*27.));}'}))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,0,.2);shadow.add(mesh)
 }
 if(faces){
  shadow.visible=false
  const skin=model.getObjectByName('piel')
  if(skin){
   skin.material.roughness=.64
   skin.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalPos=position;')
    shader.fragmentShader='varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 grain=floor(localPos*570.);
    float n=fract(sin(dot(grain,vec3(12.9898,78.233,37.719)))*43758.5453);
    diffuseColor.rgb*=.945+.11*n;`)
   }
  }
 }
 if(name==='ajuste'||name==='natural')natural(model)
 if(name==='detalle')acabado(model.getObjectByName('piel').material)
 scene.add(model,shadow,key,rim,key.target)
 return {scene,model,shadow,key,rim}
}
Promise.all((faces?['natural','ajuste']:['retrato','nico']).map(async name=>prepare((await loader.loadAsync('./'+name+'.glb')).scene,name))).then(items=>{
 groups.push(...items);sleeve(raised);light();focus(frame);$('#load').hidden=true
}).catch(e=>{console.error(e);$('#load').textContent='No se pudieron cargar los modelos. Recarga la página.'})
