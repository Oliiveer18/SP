import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Oro pulido. Los reflejos dependen de la luz ambiental, no brillan solos a oscuras.
function pulido(base){
 const mat=base.clone()
 mat.metalness=1
 mat.roughness=.17
 mat.envMapIntensity=1.7
 mat.customProgramCacheKey=()=>'oro-43'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vOro;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOro=position;')
  shader.fragmentShader='varying vec3 vOro;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // El acero comparte material. Solo los tonos cálidos reciben el color del oro.
   float alto=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
   float bajo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
   float calido=smoothstep(.35,.7,1.-bajo/max(alto,.001));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.53,.115)*alto,.8*calido);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   float uso=sin(vOro.x*61.+2.*sin(vOro.y*43.))*sin(vOro.y*57.+vOro.z*49.);
   roughnessFactor+=.045*uso;
  `).replace('#include <opaque_fragment>',`
   vec3 rebote=reflect(-normalize(vViewPosition),normal);
   float ventana=smoothstep(.80,.93,dot(rebote,normalize(vec3(-.52,.62,.59))));
   float canto=smoothstep(.86,.95,dot(rebote,normalize(vec3(.83,.12,.3))));
   float suelo=smoothstep(.12,-.62,rebote.y);
   outgoingLight*=mix(vec3(1.36),vec3(.86,.72,.55),suelo);
   outgoingLight+=reflectedLight.indirectSpecular*(2.7*ventana+1.3*canto);
   #include <opaque_fragment>
  `)
 }
 return mat
}
function color(geo,hex,sombra){
 const p=geo.attributes.position,c=new T.Color(hex),v=[]
 for(let i=0;i<p.count;i++){const k=sombra?sombra(i):1;v.push(c.r*k,c.g*k,c.b*k)}
 geo.setAttribute('color',new T.Float32BufferAttribute(v,3))
 return geo
}
// Conservar una pieza ya fundida a partir del primer vértice indicado.
function resto(g,desde){
 const out=new T.BufferGeometry()
 for(const k of ['position','normal','uv','color']){
  const a=g.attributes[k]
  out.setAttribute(k,new T.Float32BufferAttribute(Array.from(a.array.slice(desde*a.itemSize)),a.itemSize))
 }
 out.setIndex(Array.from(g.index.array).filter((_,i,l)=>l[i-i%3]>=desde).map(i=>i-desde))
 return out
}
// Mismo recorrido, número y giro de eslabones que la cadena aprobada.
function eslabones(vieja){
 const lado=[[0,1.409,.566],[.113,1.487,.556],[.199,1.601,.499],[.247,1.726,.411],[.273,1.821,.337],[.294,1.889,.192],[.337,1.913,.066],[.338,1.92,-.079],[.278,1.926,-.204],[.17,1.932,-.282]]
 const pts=[...lado,[0,1.934,-.313],...lado.slice(1).reverse().map(([x,y,z])=>[-x,y,z])]
 const curva=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y-1.81,z-.299)),true)
 const n=2*Math.round(curva.getLength()/.064),anillo=7*15
 if(vieja.attributes.position.count<=n*anillo)throw Error('Cadena incompatible')
 const base=new T.TorusGeometry(.019,.0084,8,18),q=base.attributes.position
 // El hueco interior recibe menos luz.
 color(base,0xffb33e,i=>.66+.34*T.MathUtils.smoothstep(Math.hypot(q.getX(i),q.getY(i)),.0108,.02))
 const piezas=[]
 for(let i=0;i<n;i++){
  const t=i/n,p=curva.getPointAt(t),eje=curva.getTangentAt(t)
  const fuera=new T.Vector3(p.x,.07,p.z+.299).normalize(),cruz=fuera.cross(eje).normalize()
  const o=new T.Object3D()
  o.scale.x=1.36
  o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(eje,cruz,eje.clone().cross(cruz)))
  o.rotateX(i%2?.83:-.62)
  o.position.copy(p);o.updateMatrix()
  piezas.push(base.clone().applyMatrix4(o.matrix))
 }
 return mergeGeometries([...piezas,resto(vieja,n*anillo)])
}
// Medalla con canto biselado, cara hundida y borde de perlas.
function medalla(vieja){
 const perfil=[[0,-.013],[.084,-.013],[.094,-.009],[.098,0],[.098,.014],[.094,.022],[.086,.025],[.08,.023],[.076,.017],[.07,.015],[0,.015]]
 const disco=new T.LatheGeometry(perfil.map(([x,y])=>new T.Vector2(x,y)),48).toNonIndexed()
 disco.computeVertexNormals()
 disco.setIndex([...Array(disco.attributes.position.count).keys()])
 disco.rotateX(Math.PI/2).scale(1,1.07,1).translate(0,-.09,.007)
 const p=disco.attributes.position
 color(disco,0xffb33e,i=>.88+.12*T.MathUtils.smoothstep(Math.hypot(p.getX(i),(p.getY(i)+.09)/1.07),.066,.09))
 const perlas=[]
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14
  perlas.push(color(new T.SphereGeometry(.0062,8,6),0xffcf7a).translate(.0895*Math.cos(a),-.09+.0957*Math.sin(a),.032))
 }
 return mergeGeometries([disco,...perlas,resto(vieja,17*11)])
}
export function oro(actor){
 const mats=new Map(),cambios=[]
 actor.root.traverse(o=>{
  if(!o.isMesh||o.userData.kind!=='alloy')return
  if(!mats.has(o.material))mats.set(o.material,pulido(o.material))
  o.material=mats.get(o.material)
  cambios.push(o)
 })
 if(!cambios.length)throw Error('Falta el metal')
 const colgante=actor.root.getObjectByName('Medallón')
 if(colgante){
  const metal=g=>g.children.find(o=>o.userData.kind==='alloy')
  const cadena=metal(colgante.parent),medallon=metal(colgante)
  cadena.geometry=eslabones(cadena.geometry)
  medallon.geometry=medalla(medallon.geometry)
 }
 return cambios
}
