import {personaje} from './personajes.js'
import {crearCursor} from './cursor-practica.js'
import {entrada} from './entrada-practica.js'
import {separarLibres} from './espacio-corporal.js'
import {mezcla} from './mezcla.js'
import {partida} from './partida.js'
import {montar} from './accesorios.js'
const vec=(...a)=>new T.Vector3(...a),{sin,cos}=Math
import {flota} from './motores.js'
import {vecinos} from './vecinos.js'
import {detalle} from './detalle.js'
import {ligeros} from './aligerar.js'
import {lucesJustas,pcfNativo,regiones,visibilidad} from './rendimiento.js'
import {medicion} from './medicion.js'
import {camaraHombro,zancada} from './camara-hombro.js'
import {ciudad as montarCiudad} from './ciudad/ciudad.js'
import {encargo} from './ciudad/encargo.js'
import {acabados} from './acabados.js'
const hd=acabados()
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s),pi=Math.PI,V=(...a)=>new T.Vector3(...a),camera=new T.OrthographicCamera(-12,12,8,-8,.1,140)
let seed=192,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// Al hombro cada imagen se dibuja entera: no hace falta conservar la anterior ni mezclar con la página.
const alHombro=document.documentElement.hasAttribute('data-practica')&&(q=>q.has('mapa')||q.get('camara')==='hombro')(new URLSearchParams(location.search))
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,preserveDrawingBuffer:!alHombro,alpha:!alHombro,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene()
const sun=new T.DirectionalLight(0xffe6bf,2.25),sky=new T.HemisphereLight(0xfff6ed,0xd3c0eb,1.83)
sun.position.set(-14,24,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:.1,far:78});sun.shadow.normalBias=.023;sun.shadow.bias=-.00015;scene.add(sky,sun,sun.target);scene.background=new T.Color(0x54bdc8)
const mats={},geo={},boxGeo=new T.BoxGeometry(),sphereGeo=new T.SphereGeometry(1,12,8),staticWorld=new T.Group(),blocks=[],shops=[],lights=[],cars=[]
scene.add(staticWorld)
let root=staticWorld
function group(x=0,y=0,z=0,parent=root){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(g,c,x,y,z,parent=root){let m=new T.Mesh(g,c.isMaterial?c:(mats[c]??=new T.MeshLambertMaterial({color:c})));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
// Indexar una sola vez por molde, antes de repetir piezas y agrupar por material.
function rounded(w,h,d,r){
 const raw=new RoundedBoxGeometry(w,h,d,1,r)
 raw.deleteAttribute('uv')
 const indexed=mergeVertices(raw,.000001);raw.dispose();return indexed
}
function B(x,y,z,w,h,d,c,r=0){let m=mesh(r?(geo[[w,h,d,r]]??=rounded(w,h,d,r)):boxGeo,c,x,y,z);if(!r)m.scale.set(w,h,d);return m}
function S(x,y,z,w,h,d,c){let m=mesh(sphereGeo,c,x,y,z);m.scale.set(w,h,d);return m}
function C(x,y,z,r,h,c,n=10,t=r){return mesh(geo[['c',r,h,n,t]]??=new T.CylinderGeometry(t,r,h,n),c,x,y,z)}
function pole(a,b,r,c){let v=b.clone().sub(a),m=C(...a.clone().lerp(b,.5).toArray(),r,v.length(),c,7);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function floor(x,y,z,w,d,mat){let m=mesh(new T.PlaneGeometry(w,d),mat,x,y,z);m.rotation.x=-pi/2;m.castShadow=false;return m}
const shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#1b132bae');g.addColorStop(.62,'#24163655');g.addColorStop(1,'#29132c00');c.fillStyle=g;c.fillRect(0,0,64,64)})})
function soft(x,z,w,d,y=.163){floor(x,y,z,w,d,shadow)}
const ivory=0xffedc4,navy=0x203447,teal=0x087d78,red=0xe55537,glass=0x244755,gold=0xffb534,wood=0x995235,black=0x1d2332
function sign(x,y,z,w,h,str,bg,fg='#fff4d4',italic=false){const tw=Math.round(192*w/h);let tex=texture(tw,192,c=>{c.fillStyle=bg;c.fillRect(0,0,tw,192);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=(italic?'italic ':'')+'1000 144px Arial';c.fillText(str,tw/2,104,tw*.93)});let m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);m.castShadow=false;return m}
const breeze={value:0}
function at(parent,fn){const old=root;root=parent;try{return fn()}finally{root=old}}
const crowns=[]
function palmNew(x,z,h){
 crowns.push({x,z,h})
 soft(x,z,2.8,2.31)
 const base=t=>V(x+(.36+.51*Math.sin(x*1.63))*t*t,.16+(h-.16)*t,z-.23*Math.sin(t*2.45))
 const N=Math.ceil(h*4)
 for(let i=0;i<N;i++){
 let a=base(i/N),b=base((i+1)/N),r=.139+.112*(1-i/N)**3
 let m=C(...a.clone().lerp(b,.5).toArray(),r,a.distanceTo(b)+.03,[0x915837,0x985e3a,0xb5794e][i%3],10,r*.83)
 m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 }
 const top=base(1)
 for(let j=0;j<8;j++)S(top.x+.22*Math.cos(j*2.4),h-.132-j*.034,top.z+.22*Math.sin(j*2.4),.15,.22,.15,0x846132)
 for(let j=0;j<19;j++){
 const a=j*2.4+x,u=V(Math.cos(a),0,Math.sin(a)),v=V(-u.z,0,u.x)
 const l=2.76-.064*j+.32*Math.sin(j*4+x),up=1.48+.111*j
 const at=t=>top.clone().addScaledVector(u,t*l).addScaledVector(v,.14*Math.sin(t*3+j)*t).add(V(0,up*t-2.61*t*t,0))
 // Nervio compartido y foliolos separados. Todos los vértices de una
 // junta reciben el mismo peso de viento, también en el pase de sombras.
 const p=[],weights=[],indices=[],normals=[]
 function vertex(q,t,n){
  p.push(q.x,q.y,q.z);weights.push(t*t);normals.push(n.x,n.y,n.z)
  return weights.length-1
 }
 const spine=[]
 for(let i=0;i<=17;i++){
  const t=i/17,base=at(t),slope=(up-5.22*t)/l
  const n=V(-u.x*slope,1,-u.z*slope).normalize()
  const width=.028*(1-.82*t)
  spine.push({base,n,edge:[-1,1].map(s=>vertex(base.clone().addScaledVector(v,s*width),t,n))})
 }
 for(let i=0;i<17;i++){
  const A=spine[i],D=spine[i+1],t=(i+.5)/17
  indices.push(A.edge[0],A.edge[1],D.edge[0],D.edge[0],A.edge[1],D.edge[1])
  for(let k=0;k<2;k++){
   const s=k*2-1,w=(.055+.393*Math.sin(pi*t)**.77)*(.94+.1*Math.sin(i*17+j))
   const n=A.n.clone().lerp(D.n,.5).addScaledVector(v,s*.39).normalize()
   const point=(q,d,drop)=>at(q).addScaledVector(v,s*w*d).addScaledVector(u,.28*d).addScaledVector(n,-drop*d)
   const left=vertex(point((i+.08)/17,.75,.139),t,n)
   const right=vertex(point((i+.88)/17,.75,.139),t,n)
   const tip=vertex(point((i+.85)/17,1,.225),t,n)
   const faces=[A.edge[k],left,D.edge[k],D.edge[k],left,right,left,tip,right]
   indices.push(...(s>0?faces:faces.reverse()))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(indices)
 let leaf=mesh(g,j<3&&Math.cos(x+j)>.1?0x916337:[0x153d38,0x546334,0x295344,0x788047,0x475a3d][j%5],0,0,0)
 leaf.material.side=T.DoubleSide;leaf.userData.wind=weights
 }
}
const lit=c=>new T.MeshBasicMaterial({color:c}),pink=lit(0xff4783),aqua=lit(0x5effee),bulb=lit(0xffdb82)
function local(x,y,z,a,fn){const old=root;root=group(x,y,z);root.rotation.y=a;fn();root=old}
function glow(x,y,z,r,col,ground=false){
 let t=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffaa');g.addColorStop(.38,'#ffffff47');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let m=mesh(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:t,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x,y,z);m.castShadow=false;if(ground)m.rotation.x=-pi/2
}
function rail(x,y,z,w,c=navy){
 for(let j=0;j<=Math.round(w*6);j++)B(x-w/2+w*j/Math.round(w*6),y+.41,z,.034,.82,.034,c)
 for(let h of [.11,.72,.84])B(x,y+h,z,w+.06,.05,.058,c)
}
function windShader(material){
 material.customProgramCacheKey=()=> 'brisa13'
 material.onBeforeCompile=shader=>{
  shader.uniforms.streetTime=breeze
  shader.vertexShader='uniform float streetTime; attribute float sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float gust=sin(position.x*.83+position.z*.57+streetTime*1.72)+.37*sin(streetTime*2.7+position.z);
   transformed+=vec3(.113,.071,.032)*sway*gust;`)
 }
}
function batchParts(parent){
parent.updateWorldMatrix(true,true)
const inv=parent.matrixWorld.clone().invert()
const bins=new Map()
parent.traverse(o=>{
 if(!o.isMesh||o.material.map)return
 let key=o.material.type+o.material.name+o.material.side+(o.userData.wind?'wind':'')
 // Separar los bloques para que Three.js descarte los que queden fuera del encuadre.
 if(parent===staticWorld){
  const px=o.matrixWorld.elements[12],pz=o.matrixWorld.elements[14]
  const sector=pz < -15 ? 'fondo' : px < -11 ? 'oeste' : px > 11.6 ? 'este' : pz > 3.4 ? 'calle' : pz < -6.73 ? 'pisos' : px > .2 ? 'cancha' : 'taller'
  key+=sector
 }
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push(o)
})
for(let parts of bins.values()){
 const mat=parts[0].material.clone();mat.vertexColors=true;mat.color.set(0xffffff)
 const gs=parts.map(m=>{
 let g=m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld));
 if(m.userData.wind)g.setAttribute('sway',new T.Float32BufferAttribute(m.userData.wind,1))
 g.deleteAttribute('uv')
 if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 let a=new Float32Array(g.attributes.position.count*3)
 for(let j=0;j<a.length;j+=3)m.material.color.toArray(a,j)
 g.setAttribute('color',new T.BufferAttribute(a,3));m.removeFromParent();return g
 })
 const foliage=!!parts[0].userData.wind
 if(foliage)windShader(mat)
 if(parent===staticWorld&&mat.isMeshLambertMaterial&&!parts[0].userData.wind)hd.poros(mat,.36,1.08)
 const batch=mesh(mergeGeometries(gs),mat,0,0,0,parent)
 if(foliage){
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  windShader(depth);batch.customDepthMaterial=depth
  // Evitar que las láminas finas se proyecten sombras sobre sí mismas.
  batch.receiveShadow=false
  batch.geometry.computeBoundingSphere();batch.geometry.boundingSphere.radius+=.2
 }
 batch.castShadow=!mat.isMeshBasicMaterial;gs.forEach(g=>g.dispose())
}
}
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {gait,mix,step,pelvis,apoyoLateral,avanceOblicuo} from './paso-barrio.mjs'
/* ACTORES */
const night=true,steel=0x202c30,rust=0x8e452c,bone=0xd1bc96,coal=0x151d22,signal=0xff481b
const by=(a,b)=>a+(b-a)*rnd()
const pick=a=>a[Math.floor(rnd()*a.length)]
const mat=t=>hd.rugoso(t,.41,.88)
function plane(x,y,z,w,h,m){let p=mesh(new T.PlaneGeometry(w,h),m,x,y,z);p.castShadow=false;return p}
function grain(c,w,h,n){
 for(let j=0;j<n;j++){c.fillStyle=j%2?'#f8eadd22':'#100f1c33';c.fillRect(rnd()*w,rnd()*h,by(1,4),by(1,3))}
}
function wallTex(base,brick=false){
 return mat(texture(768,768,c=>{
 c.fillStyle=base;c.fillRect(0,0,768,768)
 if(brick)for(let y=0;y<768;y+=18)for(let x=(y%36?-23:0);x<768;x+=46){
 c.fillStyle=pick(['#753e30','#854933','#664035','#764134','#8a5141']);c.fillRect(x,y,44,16)}
 for(let j=0;j<175;j++){
 let x=rnd()*768,y=pick([0,192,384,576]),h=by(60,251)
 let g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#1b171e40');g.addColorStop(1,'#15141c00')
 c.fillStyle=g;c.fillRect(x,y,by(3,43),h)
 }
 for(let y=0;y<=768;y+=192){c.fillStyle='#160f162e';c.fillRect(0,y,768,3)}
 grain(c,768,768,41000);hd.erosion(c,768,768,263)
 }))
}
const concrete=wallTex('#8a7966'),brick=wallTex('#483835',true),stucco=wallTex('#b09779'),garageWall=wallTex('#525755')
function paint(c,points,color){
 c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill()
}
function tag(c,x,y,scale){
 c.save();c.translate(x,y);c.scale(scale,scale)
 const one=[-193,-63,-61,-146,-31,-138,-75,94,-37,86,-86,133,-191,162,-149,99,-122,-45,-201,2]
 const three=[-23,-128,173,-164,118,-39,70,-8,122,5,81,106,-93,165,-30,81,33,56,41,23,-34,47,-21,-14,54,-58,65,-83,-49,-46]
 for(let [dx,dy,col] of [[11,16,'#101d22'],[4,6,'#ed431d'],[0,0,'#f3d9aa']]){
 c.save();c.translate(dx,dy);paint(c,one,col);paint(c,three,col);c.restore()}
 paint(c,[-125,-142,-155,-208,-91,-174,-55,-234,-39,-180,17,-217,-12,-164],'#ff531e')
 paint(c,[-237,190,199,83,86,139,112,150],'#f95623')
 c.restore()
}
const mural=mat(texture(1024,768,c=>{
 c.fillStyle='#192e32';c.fillRect(0,0,1024,768)
 for(let j=0;j<100;j++){c.fillStyle=pick(['#ff5426','#d24021','#14262d','#a13722']);c.fillRect(by(75,960),by(147,595),by(1,7),by(5,174))}
 c.save();c.translate(520,360);c.rotate(-.11)
 for(let s of [-1,1]){
 c.save();c.scale(s,1)
 paint(c,[0,230,135,125,381,60,218,40,490,-144,296,-98,457,-290,142,-162,4,-117],'#ed5129')
 paint(c,[34,169,370,0,232,18,402,-127,226,-86,348,-208,40,-107],'#11232c')
 for(let j=0;j<4;j++)paint(c,[105,-55+j*47,434-j*31,-235+j*87,298-j*21,-114+j*61],'#ffa445')
 c.restore()}
 tag(c,0,39,1.31);c.restore()
 c.fillStyle='#e7d0ac';c.font='bold 30px monospace';c.fillText('S A N T A   P A L M A   //   S U R',183,711)
 grain(c,1024,768,51000);hd.erosion(c,1024,768,165)
 for(let y=0;y<768;y+=36){c.fillStyle='#13131f33';c.fillRect(0,y,1024,3)}
}))
const asphalt=texture(1024,1024,c=>{
 c.fillStyle='#393d43';c.fillRect(0,0,1024,1024);grain(c,1024,1024,99000);hd.erosion(c,1024,1024,420,.38)
 for(let i=0;i<54;i++){
 let x=rnd()*1024,y=rnd()*1024;c.beginPath();c.moveTo(x,y)
 for(let j=0;j<13;j++)c.lineTo(x+=by(-6,19),y+=by(-12,10))
 c.strokeStyle='#14192282';c.lineWidth=by(.5,2.4);c.stroke()}
})
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(6,6)
floor(0,0,0,84,84,hd.superficie(asphalt,31,.014,0x101217)).renderOrder=20
B(0,.071,-11,53,.14,29,0x605e57)
for(let x=-25;x<25;x++){
 for(let j=0;j<3;j++)B(x+.5,.139,2.87-j*1.17,.989,.05,1.145,pick([0x827d72,0x958c7c,0x908679,0x82796e]),.013)
 B(x+.5,.09,3.47,.982,.18,.176,x%7===0?0xab5e32:0xa59884,.024)
 if(x%4===0){
 B(x,.018,7.99,2.14,.017,.089,0xc0a259)
 B(x,.014,3.79,.93,.018,.325,steel)
 for(let j=0;j<9;j++)B(x-.4+j*.1,.031,3.79,.035,.01,.28,0x797267)
 }}
for(let i=0;i<8;i++)B(8,.022,4.09+i*.89,1.88,.013,.393,0xb7af97)
for(let i=0;i<230;i++)B(by(-17,16),.026,3.62+rnd()**3*3,by(.026,.16),.013,.071,pick([0x726454,0xaf7754,0x242b2c])).rotation.y=rnd()*pi
const overhead=group(0,0,0,scene)
function wire(a,b,sag,r=.018,col=coal){
 let q=a.clone().lerp(b,.5);q.y-=sag
 const path=new T.CatmullRomCurve3([a,q,b])
 const cable=mesh(new T.TubeGeometry(path,15,r,5,false),col,0,0,0)
 if(a.z>0&&b.z>0){overhead.add(cable)}
}
const glaze=[0x18272d,0x233639,0x26373e].map(c=>hd.acabado(c,'vidrio'))
const litPane=[lit(0xffc178),lit(0xff9a41),lit(0xb9c9b0)]
function flat(x,z,w,f,tone,stairs=false){
 let h=f*2.83+.28
 B(x,h/2,z-3.52,w,h,7,0x5c5145)
 plane(x,h/2,z,w,h,tone)
 local(x+w/2+.011,0,z-3.52,pi/2,()=>plane(0,h/2,0,7,h,tone))
 B(x,h,z-3.5,w+.37,.22,7.39,0x625e55)
 B(x,h+.23,z-3.5,w-.37,.34,6.45,0x383c3c)
 for(let j=0;j<f;j++){
 const y=1.65+j*2.83
 for(let k=0;k<Math.floor(w/2.39);k++){
 let xx=x-w/2+1.31+k*2.39
 B(xx,y,z+.04,1.54,1.74,.146,0x3c3933)
 B(xx,y,z+.124,1.31,1.5,.04,rnd()<.29?pick(litPane):pick(glaze))
 B(xx,y,z+.163,.071,1.51,.06,steel)
 B(xx,y+.32,z+.163,1.39,.062,.047,steel)
 B(xx,y-.857,z+.139,1.73,.125,.36,0x93816a)
 const blind=Math.floor(rnd()*6)
 for(let t=0;t<blind;t++)B(xx,y+.709-t*.119,z+.183,1.369,.112,.067,0x665c4b)
 if(rnd()<.26){B(xx+.17,y-1.11,z+.26,.835,.431,.466,0xc2b399)
 for(let a=0;a<8;a++)B(xx-.1+a*.074,y-1.11,z+.506,.044,.304,.03,steel)}
 }
 if(stairs){
 let a=x+.1
 B(a,y-.93,z+.66,4.93,.105,1.25,steel)
 rail(a,y-.9,z+1.27,4.95,steel)
 if(j<f-1){
 for(let i=0;i<13;i++)B(a-2.1+i*.326,y-.83+i*.217,z+1.74,.36,.056,.884,steel)
 for(let s of [1.32,2.14])for(let dy of [-.935,-.064])pole(V(a-2.27,y+dy,z+s),V(a+2.01,y+dy+2.84,z+s),.041,steel)
 for(let i=0;i<8;i++)B(a-2.12+i*.57,y-.4+i*.377,z+2.14,.034,.93,.033,steel)
 }}
 }
 for(let a of [-1,1])C(x+a*(w*.5-.19),h/2,z+.12,.082,h,steel)
 B(x-1,h+.93,z-3.8,2.81,1.51,2.6,0x756957)
 C(x+1,h+1.64,z-3.1,.035,3.55,steel)
 for(let i=0;i<4;i++)B(x+1,h+3.18-i*.224,z-3.1,1.44-i*.184,.033,.05,steel)
}
for(let j=0;j<6;j++)flat(j*10-25,-18,9.97,5+j%3,j%2?stucco:concrete)
flat(-16,-1,10,4,brick,true);flat(-5.3,-7.2,11.3,4,concrete,true)
flat(6.6,-10.65,11.9,4,brick);flat(17.6,-5,9.9,5,stucco,true)
for(let i=0;i<3;i++)wire(V(-19,10+i*.2,-1),V(14,12+i*.21,-6),2.01+i*.28)
// Taller y depósito de agua
B(-5.3,2.4,-3.35,10.6,4.8,6.65,0x444344)
plane(-5.3,2.4,0,10.6,4.8,garageWall)
plane(-2.39,2.21,.041,4.53,3.985,mural)
local(.012,0,-3.35,pi/2,()=>plane(0,2.4,0,6.65,4.8,brick))
B(-7.59,4.194,.126,5.19,.88,.187,steel,.037)
for(let z of [-5.62,-1.07])for(let x of [-5.22,-2.98])B(x,4.957,z,2.15,.036,.047,0x73695b)
B(-5.29,4.81,-3.31,10.98,.25,7.15,steel)
for(let z of [-6.6,-.029])B(-5.3,5,z,10.8,.33,.173,0x777063)
for(let x of [-10.54,-.06])B(x,5,-3.37,.174,.35,6.78,0x777063)
for(let x of [-10.31,-4.88,-.187]){
 B(x,2.381,.128,.291,4.75,.302,steel)
 for(let i=0;i<6;i++)B(x,.39+i*.26,.291,.285,.122,.025,0xd39844).rotation.z=.39
}
B(-7.59,1.93,.127,5.02,3.66,.25,coal)
const shutter=mat(texture(1024,640,c=>{
 c.fillStyle='#484a47';c.fillRect(0,0,1024,640)
 c.save();c.translate(476,332);c.rotate(-.128);c.fillStyle='#18252b';c.font='italic 1000 185px Arial';c.textAlign='center';c.fillText('SUR',0,57)
 c.strokeStyle='#c2baa4';c.lineWidth=7;c.strokeText('SUR',0,57)
 c.fillStyle='#ff4e21';c.fillRect(-214,94,418,21);c.restore()
 grain(c,1024,640,39000);hd.erosion(c,1024,640,148)
 for(let j=0;j<640;j+=24){c.fillStyle='#141b20a8';c.fillRect(0,j,1024,4);c.fillStyle='#ead2b841';c.fillRect(0,j+5,1024,3)}
}))
 for(let x of [-9.879,-5.301]){
 B(x,2.1,.312,.095,3.28,.157,steel)
 for(let i=0;i<7;i++)C(x,.776+i*.441,.406,.021,.028,0xa3a398,8).rotation.x=pi/2}
const amber=lit(0xffaf52)
glow(-7.58,.175,.866,4.57,0xff6829,true)
sign(-7.59,4.194,.229,5.09,.794,'TALLER   •   SUR','#202729','#efc890',true)
for(let x of [-9.16,-6.12,-2.36]){
 B(x,4.65,.364,1.68,.125,.489,coal,.035)
 B(x,4.572,.546,1.49,.061,.118,lit(0xffd798))
 glow(x,4.48,.63,1.57,0xff8638)
}
for(let s of [-1,1])for(let t of [-1,1]){
 let x=-8.28+s*1.04,z=-3.13+t*1.04
 B(x,6.022,z,.134,2.39,.135,steel)
 pole(V(x,4.88,z),V(x-2.08*s,7.09,z),.05,steel)
}
C(-8.28,8.43,-3.13,1.565,2.94,rust,32)
for(let i=0;i<32;i++){
 let a=i*pi/16
 B(-8.28+Math.sin(a)*1.57,8.43,-3.13+Math.cos(a)*1.57,.304,2.91,.039,pick([0x804632,0x93492b,0x71412c])).rotation.y=a
}
for(let y of [7.03,7.82,9.21,9.81])C(-8.28,y,-3.13,1.637,.092,steel,32)
C(-8.28,10.16,-3.13,1.79,.57,0x344447,32,.214)
for(let x of [-5.16,-2.99]){
 B(x,5.43,-3.56,1.77,1.029,1.74,0x726f61,.047)
 for(let i=0;i<9;i++)B(x-.362,5.141+i*.077,-2.678,.81,.039,.037,steel)
 B(x+.432,5.46,-2.684,.614,.749,.043,0x524e48)
 B(x+.432,5.46,-2.652,.553,.684,.044,0x847e69)
 B(x+.452,5.668,-2.621,.357,.101,.032,0xb05a31)
 for(let s of [-1,1])B(x+s*.77,5.429,-2.676,.049,.949,.038,steel)
 C(x,5.966,-3.56,.68,.054,coal,24)
 for(let k=-4;k<=4;k++)B(x,6.029,-3.56+.126*k,1.27,.046,.039,0x878478)
}
for(let x of [-1.6,-.93])C(x,6.1,-5.7,.117,2.41,steel)
wire(V(-1.6,7.2,-5.7),V(-10.4,5.6,-.1),1.2)
for(let j=0;j<4;j++)for(let i=0;i<=j%3;i++){
 const x=-10.64+j*.814
 if(j!==0&&j!==1)continue
 C(x,.338+i*.301,.761,.408,.297,coal,24);C(x,.489+i*.301,.761,.239,.01,0x080e13,24)
}
for(let x of [-4.47,-3.61]){
 C(x,.68,.613,.353,1.01,hd.acabado(x< -4?rust:0x1e4141,'acero'),32)
 for(let j=0;j<3;j++)B(x-.061+j*.041,.69,.97,.014,.096,.008,bone)
 for(let y of [.23,.521,.88,1.184])C(x,y,.613,.366,.051,steel,16)
}
const court=texture(1024,1024,c=>{
 c.fillStyle='#255552';c.fillRect(0,0,1024,1024)
 c.fillStyle='#a94d31';c.fillRect(304,35,416,461)
 c.lineWidth=8;c.strokeStyle='#e3cfa9';c.strokeRect(36,36,952,952);c.strokeRect(304,36,416,460)
 c.beginPath();c.arc(512,496,147,0,2*pi);c.stroke()
 c.beginPath();c.arc(512,221,435,0,pi);c.stroke()
 c.beginPath();c.arc(512,988,143,pi,2*pi);c.stroke()
 tag(c,515,820,.49)
 grain(c,1024,1024,97000);hd.erosion(c,1024,1024,279,.64)
 for(let j=0;j<140;j++){c.fillStyle='#1a2e2f44';c.fillRect(by(10,980),rnd()*1024,by(3,126),rnd()*6)}
})
floor(5.76,.176,-4.65,10.6,10.58,hd.superficie(court,4,.012,0x111515)).renderOrder=10
const chain=texture(64,64,c=>{
 c.strokeStyle='#394546';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(64,0);c.lineTo(0,64);c.stroke()
})
function fence(x,z,w,h,ang=0){
 local(x,0,z,ang,()=>{
 const f=chain.clone();f.wrapS=f.wrapT=T.RepeatWrapping;f.repeat.set(w*3.1,h*2.7);f.needsUpdate=true
 plane(0,.18+h/2,0,w,h,new T.MeshLambertMaterial({map:f,alphaTest:.32,side:T.DoubleSide}))
 let steps=Math.ceil(w/2.6)
 for(let i=0;i<=steps;i++)C(-w/2+i*w/steps,.22+h/2,0,.048,h+.136,steel)
 for(let y of [.22,h+.18])B(0,y,0,w,.064,.057,steel)
 })
}
fence(5.74,-10.02,10.79,4.12);fence(11.13,-4.64,10.76,3.26,pi/2)
fence(.361,-4.64,10.76,2.93,pi/2);fence(1.43,.731,2.14,1.4);fence(7.91,.731,6.42,1.4)
C(5.72,1.988,-9.6,.105,3.64,steel)
pole(V(5.72,2.51,-9.6),V(5.72,3.86,-8.51),.068,steel)
B(5.72,3.61,-8.45,2.04,1.323,.126,0xddd2b8)
B(5.72,3.519,-8.37,.98,.716,.03,0xa33622)
B(5.72,3.519,-8.34,.839,.587,.037,0xe5d6b1)
mesh(new T.TorusGeometry(.343,.035,6,24),signal,5.72,3.229,-7.988).rotation.x=pi/2
for(let j=0;j<12;j++){const a=j*pi/6;pole(V(5.72+.34*Math.cos(a),3.22,-7.988+.34*Math.sin(a)),V(5.72+.219*Math.cos(a+.46),2.79,-7.988+.219*Math.sin(a+.46)),.012,bone)}

for(let z of [1.01,1.25,1.49])B(8.13,.636,z,2.84,.113,.197,0x845236)
for(let x of [7.07,9.19])B(x,.381,1.24,.173,.478,.646,steel)
for(let x of [-12.66,11.86]){
 C(x,4.6,1.7,.11,9.14,0x574033)
 for(let y of [7.42,8.74]){B(x,y,1.7,.199,.166,2.55,steel);for(let z of [.68,1.7,2.72])C(x,y+.166,z,.077,.316,0x423e39)}
 pole(V(x,5.87,1.7),V(x,6.53,3.67),.057,steel)
 B(x,6.51,3.71,.418,.184,.92,coal);B(x,6.411,3.71,.392,.054,.821,bulb)
 glow(x,6.315,3.74,2.15,0xff8a36)
}
for(let j=0;j<2;j++)wire(V(-12.66,8.9,.68+j),V(11.86,8.9,.68+j),.81+j*.23,.015)
wire(V(-12.66,7.59,2.72),V(-8.28,7.59,-3.13),1.01,.026)
palmNew(-13.96,2.1,7.36);palmNew(13.45,-4.7,8.76);palmNew(1.18,-9.841,7.14)
scene.background=new T.Color(0x7d8285);scene.fog=new T.Fog(0xb08d76,37,64)
sky.color.set(0xb0d5ff);sky.groundColor.set(0xb78a70);sky.intensity=1.56
sun.color.set(0xffca91);sun.position.set(12,13,16);sun.intensity=3.54
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22});sun.shadow.camera.updateProjectionMatrix()
// Taller de chapa. Restos de carteles, pintura y marcas de neumáticos.
const bills=mat(texture(512,512,c=>{
 c.fillStyle='#484a43';c.fillRect(0,0,512,512)
 for(let i=0;i<20;i++){c.save();c.translate(rnd()*480,rnd()*488);c.rotate(by(-.24,.24))
 c.fillStyle=pick(['#b9a98e','#c55932','#cba04c','#847b69']);c.fillRect(0,0,99,142);c.fillStyle='#232a29';c.font='900 33px Arial';c.fillText(pick(['SUR','13','FM','90']),5,35)
 for(let k=0;k<7;k++)c.fillRect(6,48+k*10,rnd()*74+11,5);c.restore()}
 grain(c,512,512,21000)
}))
local(.04,0,-2.16,pi/2,()=>plane(0,1.57,0,2.15,2.21,bills))
for(let i=0;i<2;i++){
 let skid=texture(256,512,c=>{for(let j=0;j<240;j++){c.fillStyle='#090f1754';c.fillRect(50+rnd()*141,rnd()*512,4,rnd()*146)}})
 floor(-7.59+(i-.5)*1.76,.04,5.75,.51,4.31,new T.MeshBasicMaterial({map:skid,transparent:true,depthWrite:false})).rotation.z=.28
}
for(let j=0;j<4;j++)B(-5.6+j*.189,.193,1.071,.11,.057,.77,0x423e34).rotation.y=-.29
const warm=new T.PointLight(0xff7325,13,5,1.7);warm.position.set(-7.52,1,1.11);scene.add(warm)
// Oclusión local en las uniones. Solo se dibuja sobre las superficies de apoyo.
const footprints=[]
function contact(x,z,w,d,y=.17,a=.71){footprints.push({x,z,w,d,y,a})}
for(const x of [-10.64,-9.826,-4.47,-3.61])contact(x,.731,1.52,1.46)
for(const x of [-5.16,-2.99,-8.28])contact(x,-3.45,3.8,3.81,4.941)
contact(-5.41,.138,17.4,1.91,.168,.9)
contact(-6.48,3.56,23,1.22,.029,.63)
contact(5.55,3.56,23,1.22,.029,.64)
contact(8.13,1.221,4.01,1.58)
contact(5.72,-9.53,1.92,1.09,.185)
for(let x of [1.32,3.49,5.67,7.85,10])contact(x,-9.91,4.91,1.96,.183,.47)
for(let j=0;j<5;j++)contact(.41,-j*2.15-.47,1.72,4.99,.184,.48)
for(let z of [1.01,1.25,1.49])for(let x of [7.07,9.19])C(x,.701,z,.023,.013,0xb6ae9b,8)
for(let i=0;i<3;i++){
 const y=2.886+i*.112
 mesh(new T.TorusGeometry(.226+i*.033,.008,4,24),bone,5.72,y,-7.988).rotation.x=pi/2
}
for(let s of [-1,1]){
 B(5.72+s*1.011,3.61,-8.378,.04,1.34,.04,steel)
 B(5.72,3.61+s*.648,-8.378,2.04,.04,.04,steel)
 for(let q of [-1,1])C(5.72+s*.913,3.61+q*.541,-8.365,.037,.046,steel,10).rotation.x=pi/2
}
for(let i=0;i<40;i++){
 let x=hd.r()*10.01+.7,z=-9.74+hd.r()*.19
 for(let j=0;j<5;j++){
 const h=.077+hd.r()*.206
 C(x+hd.r()*.147,.161+h/2,z+hd.r()*.106,.018,h,j%2?0x777438:0x465431,4,.002).rotation.z=hd.r()-.5
 }}
// Reparaciones de la azotea, tuberías y escalera de mantenimiento.
for(let x of [-1.6,-.93]){
 C(x,7.23,-5.7,.156,.086,0x737675)
 C(x,7.285,-5.7,.109,.046,coal)
 C(x,5.04,-5.7,.215,.23,0x474e51)
}
for(let x of [-7.864,-7.23]){
 C(x,7.391,-1.463,.037,5.04,steel);for(let y of [5.4,6.34,7.47,8.93])B(x,y,-1.696,.07,.07,.486,steel)
}
for(let i=0;i<15;i++)B(-7.547,5.11+i*.32,-1.463,.668,.042,.044,0x796457)
for(let i=0;i<16;i++){
 let a=i*pi/8
 pole(V(-8.28+1.79*Math.cos(a),9.884,-3.13+1.79*Math.sin(a)),V(-8.28+.214*Math.cos(a),10.45,-3.13+.214*Math.sin(a)),.026,steel)
}
for(let x of [-4.47,-3.61]){
 C(x,1.206,.613,.315,.015,0x464240,24)
 C(x+.163,1.224,.655,.052,.025,steel,12)
 for(let y of [.53,.862])C(x,y,.613,.369,.021,0xb2916c,24)
}
for(let x of [-10.31,-4.88,-.187]){
 for(let y of [2.26,3.51,4.38])B(x,y,.294,.307,.06,.044,0x69716d)
}
for(let j=0;j<3;j++)wire(V(-4.84,4.79,.402+j*.04),V(-.23,4.79,.402+j*.04),.27+j*.064,.015)
for(let z of [-2.7,-2.48]){
 pole(V(.161,.218,z),V(.161,4.738,z),.059,0x726655)
 for(let h of [.46,1.62,2.87,4.42])C(.161,h,z,.083,.086,steel)
}
const bolts=hd.acabado(0x92999b,'acero')
for(let x of [-2.4,4.01]){
 const z=6.09
 C(x,.019,z,.446,.032,coal,32);C(x,.044,z,.391,.024,0x545353,32)
 for(let k=-3;k<=3;k++)B(x,.059,z+k*.081,.56-.024*k*k,.012,.021,steel)
 for(let j=0;j<8;j++)C(x+.345*Math.cos(j*pi/4),.065,z+.345*Math.sin(j*pi/4),.014,.016,bolts,6)
}

const api={sound:mezcla(/* BANCO */),B,S,C,V,mesh,hd,group,scene,at,soft,pole,texture,plane,lit,batchParts,local,steel,coal,signal,bone,tag,paint,sign,wire,glow,floor,contact,shutter}
const activity=[],fleet=flota(api),animatePeople=vecinos(api),life=detalle(api)
const stamp=hd.sombra(0,0,1,1,0,1)
const contacts=new T.InstancedMesh(stamp.geometry,stamp.material,footprints.length)
contacts.geometry.setAttribute('opacityAO',new T.InstancedBufferAttribute(new Float32Array(footprints.map(o=>o.a)),1))
contacts.material.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float opacityAO; varying float aoWeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naoWeight=opacityAO;')
 shader.fragmentShader='varying float aoWeight;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=aoWeight;')
}
footprints.forEach(({x,z,w,d,y,a},i)=>{
 stamp.position.set(x,y,z);stamp.scale.set(w,d,1);stamp.updateMatrix()
 contacts.setMatrixAt(i,stamp.matrix)
})
contacts.material.opacity=1
scene.add(contacts)
batchParts(staticWorld)
staticWorld.updateMatrixWorld(true)
staticWorld.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})
let dirtySize=true
const oliActivo=document.documentElement.hasAttribute('data-practica')&&!new URLSearchParams(location.search).has('nico')
const nico13=personaje(oliActivo?'oli':'nico',renderer),rival13=create(profiles[2],2),player=nico13.root,pose=nico13.pose
scene.add(player)
player.position.set(-1.26,.17,2.4);player.rotation.y=1
const keys=new Set()
const practice=document.documentElement.hasAttribute('data-practica')
// ?mapa=ciudad abre la ciudad en bloques. ?mapa=x49 repite el plano para ensayar un mapa enorme.
const mapa=practice&&new URLSearchParams(location.search).get('mapa'),conHombro=practice&&(!!mapa||new URLSearchParams(location.search).get('camara')==='hombro')
let ciudad=null,trabajo=null
const urbana=!!mapa&&!new URLSearchParams(location.search).has('prueba')
let duck=false,stickDown=false
const corre=zancada()
function posture(){duck=!duck}
if(practice){
 const name=document.querySelector('#hud strong')
 name.textContent=oliActivo?'OLI':'NICO'
 const link=document.createElement('a')
 link.href=(oliActivo?'?nico':'?oli')+(mapa?'&mapa='+encodeURIComponent(mapa):conHombro?'&camara=hombro':'')
 link.textContent=oliActivo?'Cambiar a Nico':'Cambiar a Oli'
 link.id='cambiarActor'
 document.body.append(link)
 const label=document.createElement('span')
 label.id='rounds';$('hud').append(label)
}
const game=partida(api,nico13,rival13,keys,()=>{dirtySize=true},urbana)
// Dibujar los elementos opacos delanteros antes que las superficies extensas del fondo.
renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||Math.floor(a.z*100)-Math.floor(b.z*100)||a.material.id-b.material.id||a.id-b.id)
// La misma sombra de contacto que los vecinos.
const groundShadow=floor(0,0,0,1.51,.928,shadow)
scene.add(groundShadow)
pcfNativo(renderer,sun,conHombro)
if(conHombro)lucesJustas()
const refresh=conHombro?null:regiones(renderer,scene,camera,sun)
const cull=visibilidad(camera,sun,staticWorld,[[player,2.52,1.35,2.52],[rival13.root,2.52,1.35,2.52],...fleet.cars.map(({car})=>[car,3.8,1.1,3.2]),...animatePeople.roots.map(o=>[o,1.38,1.35,1.38])])
const fps=$('fps')
let fpsHeld=false,connected=false
if(practice&&new URLSearchParams(location.search).has('fps'))fps.hidden=false
let renderedPose=''

let interval=0,count=0

const solids=[[-10,.65,-8.89,1.51],[-12.04,-.41,-10.88,.5],[-18,.73,-12,1],[-11,.18,0,1.26],[-16,-30,.21,.2],[-16,-32,17,-10.28],[.15,-10.3,.57,.99],[10.9,-10.3,11.38,.99],[.3,.52,2.64,.92],[4.58,.51,11.13,.91],[6.62,.83,9.69,1.65],[5.41,-10,6,-9.25],[.8,-10,1.62,-9.44],[-11,0,-9,1.33],[-4.92,0,-3.22,1.08],[-12.98,1.41,-12.33,1.96]]
function allowed(x,z){if(ciudad)return ciudad.libre(x,z);return x>=-11.9&&x<=10.55&&z<3.19&&z>=-9.49&&!solids.some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265)}
const modes=['barrio','taller','cancha','nico'],buttons=[...document.querySelectorAll('nav button')]
let view=0,zoom=1,angle=.416,tilt=.526,drag,last=0,time=0,paused=false
const target=V(-.88,2.76,-.28),goal=V(),dir=V()
let urban=true, lensTimer, lensHeld=false
function toggleLens(){
 urban=!urban
 renderedPose=''
 const label=$('lens')
 label.textContent=urban?'Cámara urbana':'Cámara original'
 label.hidden=false
 clearTimeout(lensTimer)
 lensTimer=setTimeout(()=>label.hidden=true,1200)
}
let span=22,yaw=angle,pitch=tilt
const ahead=V(),focus=V(),combatTarget=V()
function cameraMode(i){view=i;zoom=1;document.body.classList.toggle("playing",i===3);yaw=[.416,.24,.25,.095][i];pitch=[.526,.382,.675,.535][i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
buttons.forEach((b,i)=>b.onclick=()=>cameraMode(i))

// Medida real del lienzo en la página. En iPhone difiere de innerWidth e innerHeight mientras se mueven las barras.
let ancho=innerWidth,alto=innerHeight
new ResizeObserver(()=>{
 const c=renderer.domElement
 if(!c.clientWidth||!c.clientHeight)return
 ancho=c.clientWidth;alto=c.clientHeight;resize()
}).observe(renderer.domElement)
function resize(){
 renderedPose='';dirtySize=true
 renderer.setDrawingBufferSize(ancho,alto,devicePixelRatio)
}
renderer.domElement.addEventListener('webglcontextrestored',resize)
function zoomBy(s){zoom=T.MathUtils.clamp(zoom*s,.8,view===3?1.72:2.52)}
$('plus').onclick=()=>zoomBy(1.14);$('minus').onclick=()=>zoomBy(.875)
$('reset').onclick=()=>cameraMode(0)
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Reanudar':'Pausa')}
onkeydown=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(e.code==='Space')e.preventDefault()
 keys.add(e.code)
 if(game.keydown(e)){e.preventDefault();return}
 if(e.repeat)return
 if(practice&&e.code==='KeyN')location.reload()
 if(e.code==='KeyM')toggleLens()
 if(e.code==='KeyG')posture()
 if(e.code==='Escape')cameraMode(0)
 if(e.code==='KeyF')fps.hidden=!fps.hidden
 if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code))cameraMode(+e.key-1)
}
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();drag=null}
const canvas=$('world')
const projectCursor=crearCursor()
let clickTime=0,clicked
const hombro=conHombro?camaraHombro({canvas,scene,keys,press:code=>game.keydown({code}),postura:posture,player,rival:rival13.root.position,vecinos:animatePeople.roots,m:nico13.m,sombra:groundShadow,...(mapa?{obstaculos:()=>ciudad?.muros()||[]}:{})}):null
const vista=hombro?hombro.camera:camera
const touch=hombro?hombro.mando:practice?entrada(canvas,posture,keys,code=>game.keydown({code})):{x:0,z:0,run:false}
if(!practice){
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag)return;yaw=T.MathUtils.clamp(drag[2]+(e.clientX-drag[0])*.004,-.51,1.09);pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,.29,1.08)}
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
}
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0017))}
function update(dt){
 let pad
 try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false)}catch{}
 if(practice){
  const show=!!pad?.buttons[14]?.pressed
  if(show&&!fpsHeld)fps.hidden=!fps.hidden
  fpsHeld=show
  if(connected!==!!pad){
   connected=!!pad
   document.documentElement.classList.toggle('conMando',connected)
   touch.clear()
  }
 }
 if(ciudad){ciudad.mando(pad);ciudad.actualizar(dt,hombro.giro);trabajo?.actualizar(dt);if(ciudad.abierto){touch.clear();return}}
 game.fx.tick(dt)
 if(game.fx.freeze>0)return
 if(practice&&pad&&!document.documentElement.classList.contains('started'))touch.start()
 const input=game.controls(dt,pad,!!hombro)
 if(touch.aim&&!hombro)input.aim=true
 if(hombro&&!game.menu){hombro.entrada(input,pad,dt,game);angle=hombro.giro}
 else if(practice){
  if(touch.click){clicked=touch.click;touch.click=null;clickTime=.36}
  if(!touch.mouse||input.look!==null||game.menu)clickTime=0
  const mouse=touch.aim||keys.has('KeyK')||keys.has('KeyJ')?touch.mouse:clickTime>0?clicked:null
  if(mouse&&input.look===null)input.cursor=projectCursor(mouse,camera,player.position,rival13.root.position,innerWidth,innerHeight)
  clickTime-=dt
 }
 if(game.menu&&view!==3)cameraMode(3)
 if(game.menu){if(practice)touch.clear();return}
 time+=dt;breeze.value=time
 activity.length=0;fleet.update(time,activity);animatePeople(time,activity,game.crowd,player.position,dt);life(time,activity)
 const axis=i=>pad&&Math.abs(pad.axes[i])>.19?pad.axes[i]:0
 const key=a=>Number(keys.has(a))
 const lensButton=!hombro&&!!pad?.buttons[10]?.pressed
 if(lensButton&&!lensHeld)toggleLens()
 lensHeld=lensButton
 const pressed=!!pad?.buttons[hombro?1:11]?.pressed
 if(pressed&&!stickDown)posture()
 stickDown=pressed
 const arrows=!hombro&&(practice||!key('KeyK'))
 const x=touch.x+(arrows?key('ArrowRight')-key('ArrowLeft'):0)+key('KeyD')-key('KeyA')+axis(0),z=touch.z+(arrows?key('ArrowDown')-key('ArrowUp'):0)+key('KeyS')-key('KeyW')+axis(1)
 const p=player.position;let mag=Math.min(1,Math.hypot(x,z))
 dir.set(x*Math.cos(angle)+z*Math.sin(angle),0,z*Math.cos(angle)-x*Math.sin(angle)).normalize()
 if((mag||input.look!==null||input.strike||input.dodge)&&view!==3)cameraMode(3)
 const action=game.prepare(dt,input,dir,mag,angle),strength=action.mag
 // Al hombro, un toque de L3 corre hasta parar, apuntar o agacharse.
 const l3=!!hombro&&!!pad?.buttons[10]?.pressed
 if(l3&&duck&&!corre.antes)duck=false
 const sprint=corre(l3,Math.hypot(axis(0),axis(1)),duck||input.aim||game.blocked,dt)
 const run=touch.run||key('ShiftLeft')||key('ShiftRight')||(hombro?sprint:pad?.buttons[0]?.pressed)
 const low=duck&&action.canDuck
 const prevDuck=nico13.m.duck||0
 nico13.m.duck=prevDuck+(Number(low)-prevDuck)*(1-Math.exp(-dt*12))
 const open=(Math.abs(dir.x)>.01&&allowed(p.x+dir.x*.043,p.z))||(Math.abs(dir.z)>.01&&allowed(p.x,p.z+dir.z*.043))
 const moving=open?strength*(action.dash?2:(low?.62:run?2:1)*action.scale):0
 const v=pose(dt,moving,time,action.move)*dt
 if(strength&&allowed(p.x+dir.x*v,p.z))p.x+=dir.x*v
 if(strength&&allowed(p.x,p.z+dir.z*v))p.z+=dir.z*v
 focus.copy(dir).multiplyScalar(open?strength*(low?.42:run?1.18:.68):0);ahead.lerp(focus,1-Math.exp(-dt*5));if(ahead.lengthSq()<1e-7)ahead.setScalar(0)
 const piso=ciudad?.altura(p.x,p.z)??null
 if(piso===null)p.y=p.z<.66?.181:.17
 else p.y=T.MathUtils.damp(p.y,piso+.005,18,dt)
 if(view===3)game.update(dt,input,activity,moving)
 else {separarLibres(nico13.m);if(input.strike||input.using)cameraMode(3)}
}
let dibujos=0
const ligero=conHombro?ligeros([player,rival13.root]):null
// Personas y coches que no se ven, ni ellos ni su sombra, no se dibujan. La sombra mide unas 1,6 veces la altura.
const cuadro=new T.Frustum(),proyeccion=new T.Matrix4(),esfera=new T.Sphere(),figuras=[[rival13.root,4.6],...animatePeople.roots.map(o=>[o,4.6]),...fleet.cars.map(f=>[f.car,6])]
function fueraDeCuadro(){
 vista.updateMatrixWorld()
 cuadro.setFromProjectionMatrix(proyeccion.multiplyMatrices(vista.projectionMatrix,vista.matrixWorldInverse))
 for(const [o,r] of figuras){
  esfera.center.copy(o.position);esfera.center.y+=.9;esfera.radius=r
  const capa=cuadro.intersectsSphere(esfera)?0:1
  if(o.userData.capa!==capa){o.userData.capa=capa;o.traverse(m=>m.layers.set(capa))}
 }
}
const medir=practice?medicion({renderer,scene,camera:vista,keys,player,press:code=>game.keydown({code}),update,grupos:{personaje:[player],'Darío':[rival13.root],vecinos:animatePeople.roots,coches:fleet.cars.map(f=>f.car),escenario:[staticWorld]},luces:{sol:sun,brasero:warm},ciudad:()=>ciudad,mira:a=>hombro?.mira(a),preparado:()=>!ligero?.pendientes,nota:()=>ligero?.fallo?'Mallas ligeras: no disponibles':''}):null
function frame(t){
 requestAnimationFrame(frame)
 if(medir?.(t))return
 const lienzo=renderer.domElement
 if(renderer.getPixelRatio()!==devicePixelRatio||lienzo.width!==Math.floor(ancho*devicePixelRatio)||lienzo.height!==Math.floor(alto*devicePixelRatio))resize()
 const raw=(t-last)/1000
 let dt=Math.min(.06,raw);last=t
 if(paused){
  const signature=[view,angle,tilt,zoom,innerWidth,innerHeight,devicePixelRatio].join('/')
  if(renderedPose===signature)return
  renderedPose=signature
  fps.textContent='Pausa'
 }else renderedPose=''
 if(!paused&&!game.menu&&raw<.5&&!document.hidden){
  interval+=raw;count++
  if(interval>=1.2){
   if(!fps.hidden)fps.textContent=Math.round(count/interval)+' FPS'
   interval=count=0
  }
 }
 if(!paused)update(dt)
 if((game.menu||game.fx.freeze>0)&&!dirtySize)return
 groundShadow.position.copy(player.position);groundShadow.position.y+=.013
 if(hombro){
  hombro.encuadra(dt,game.fx.shake);dirtySize=false
  fueraDeCuadro();ligero.elige(vista.position)
  renderer.render(scene,vista);game.marker(vista);trabajo?.marca(vista)
  if(!$('load').hidden&&dibujos++)$('load').hidden=true
  return
 }
 const ratio=ancho/alto
 if(view===3)goal.copy(player.position).add(V(0,1,0)).add(ahead)
 else goal.set(...[[-.88,2.76,-.28],[-5.19,2.19,1],[5.74,1.02,-4.32]][view])
 if(view===3&&game.focus){
  combatTarget.copy(game.focus);combatTarget.y+=1.02;goal.lerp(combatTarget,.36)
 }
 const k=paused?1:1-Math.exp(-dt*7);target.lerp(goal,k)
 // Mantener la línea de visión por delante de la esquina del taller.
 const pos=player.position
 const limit=view===3&&pos.z<1.1?Math.atan2(-Math.max(0,pos.x-.5),Math.max(.01,1.1-pos.z)):-.51
 const wanted=Math.max(limit,yaw)
 // La proyección ortográfica cambia de escala mediante el alto visible.
 const close=urban&&view===3?(game.focus?0:1-.7*(nico13.m.running||0)):0
 const elevation=pitch-.105*close
 angle+=(wanted-angle)*k;tilt+=(elevation-tilt)*k
 if(view===3&&pos.z<.4)angle=Math.max(angle,limit)
 if(Math.abs(wanted-angle)<1e-5)angle=wanted
 if(Math.abs(elevation-tilt)<1e-5)tilt=elevation
 const baseSpan=Math.max([17.1,10.4,14.4,game.focus?9.12:8.7][view],[22.4,13.4,14.8,game.focus?8.89:8.35][view]/ratio)
 // Conservar margen lateral para ver a Darío en ventanas estrechas.
 const dest=(close?Math.max(baseSpan/(1+.25*close),7.8/ratio):baseSpan)/zoom
 span+=(dest-span)*k
 if(Math.abs(dest-span)<.0001)span=dest
 if(target.distanceToSquared(goal)<1e-8)target.copy(goal)
 camera.left=-span*ratio/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top
 camera.position.copy(target).add(V(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(36))
 overhead.visible=view===0;camera.lookAt(target);camera.position.add(game.fx.shake);camera.updateProjectionMatrix()
 const changes=[[player.position.x,1.24,player.position.z,1,1.24,1]]
 changes.push(...activity)
 for(const {x,z,h} of crowns)changes.push([x+.44,h,z,3.39,1.65,3.39])
 refresh(changes,paused||dirtySize);dirtySize=false
 cull();renderer.render(scene,camera);game.marker(camera)
 // El primer dibujo sube las texturas y puede tardar. Mantener la pantalla de carga hasta el siguiente.
 if(!$('load').hidden&&dibujos++)$('load').hidden=true
}
onresize=resize;resize();cameraMode(3)
// Compilar todos los materiales a la vez antes del primer fotograma, también los de las piezas ocultas.
const empezar=()=>requestAnimationFrame(frame)
const arrancar=()=>renderer.compileAsync(scene,vista).then(empezar,empezar)
if(mapa){
 // En la ciudad el tráfico de ensayo no circula: atravesaría al jugador en la calzada.
 const moviles=fleet.cars.filter(f=>f.rate||f.type==='turismo'),quietos=fleet.cars.filter(f=>!moviles.includes(f)),grupo=[staticWorld,contacts,...quietos.map(f=>f.car)],personas=[rival13.root,...animatePeople.roots]
 moviles.forEach(f=>f.car.visible=false)
 const luz=warm.intensity
 montarCiudad({scene,sun,player,renderer,copias:mapa==='x49'?[7,7]:[1,1],esquina:{solidos:solids.filter(s=>s[1]>-29&&s[2]-s[0]<20),coches:()=>quietos.map(({x,z})=>[x-2.3,z-.95,x+2.3,z+.95]),gente(v){personas.forEach(o=>o.visible=v)},mostrar(v){grupo.forEach(o=>o.visible=v);warm.intensity=v?luz:0}}})
  .then(async c=>{ciudad=c;for(let i=0;i<80&&c.mundo.actualizar(player.position.x+260,player.position.z+250);i++)await new Promise(k=>setTimeout(k,30))
   if(urbana)trabajo=encargo({ciudad:c,game,api,scene,player,rival:rival13.root,keys,sitios:c.encargos,origen:c.origen,fuera:(x,z)=>!cuadro.intersectsSphere(new T.Sphere(V(x,1,z),1.6))})
   arrancar()},e=>{console.error(e);$('load').textContent='No se ha podido cargar la ciudad. Recarga la página.'})
}else arrancar()
