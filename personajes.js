import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {retrato} from './estudio/oli-partida.js'
import {nicoReal} from './estudio/nico-partida.js'
import {tejidos} from './estudio/tejidos.js'
import {coser} from './estudio/sisa.js'
import {oro} from './estudio/oro.js'
import {cristales} from './estudio/cristales.js'
import {tatuajes} from './estudio/tatuajes.js'
import {piel} from './estudio/piel-viva.js'
import {caracter} from './estudio/caracter.js'
import {ajustes} from './estudio/ajustes.js'
// Personajes jugables de la partida, con los acabados aprobados en el taller.
// Uno nuevo necesita su modelo y una línea aquí, y su ajuste de equipo en estudio/ajustes.js.
const reparto={oli:{crear:retrato,oli:true},nico:{crear:nicoReal,oli:false}}
let entorno
// La luz ambiental solo llega a los personajes. El barrio conserva la suya.
function reflejos(renderer){
 if(!entorno){
  const g=new T.PMREMGenerator(renderer),sala=new RoomEnvironment()
  entorno=g.fromScene(sala).texture;sala.dispose();g.dispose()
 }
 return entorno
}
// Tela, piel y pelo se iluminan solo con el sol y el cielo de la calle, como el resto del barrio.
// El entorno del taller queda para los reflejos, y el borde de la tela depende de la luz que recibe.
export function luzDeCalle(mat){
 const previo=mat.onBeforeCompile,clave=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>clave+'-calle'
 mat.onBeforeCompile=(shader,renderer)=>{
  previo.call(mat,shader,renderer)
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
   #if defined( RE_IndirectDiffuse ) && defined( USE_ENVMAP )
    iblIrradiance=vec3(0.);
   #endif`)
   .replace('vec3 fibra=mix(totalDiffuse,sqrt(max(totalDiffuse,vec3(0.))),.37);','vec3 fibra=totalDiffuse;')
 }
}
// Anillos del inventario, en el dedo corazón izquierdo.
function anillos(m,metal){
 const dedo=m.limbs.find(l=>l.s===1).digits.fingers[2].finger,piezas={}
 const tinte=(g,hex)=>{
  const c=new T.Color(hex),n=g.attributes.position.count,v=new Float32Array(n*3)
  for(let i=0;i<n;i++)c.toArray(v,i*3)
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv')
  g.setAttribute('color',new T.BufferAttribute(v.slice(0,g.attributes.position.count*3),3));return g
 }
 for(const [id,aro,sello,gema] of [['sello',0xffb33e,0xffb33e,0xa0445b],['onix',0xc1cccd,0x211821,0x42c7a6]]){
  const grupo=new T.Group();grupo.position.y=-.045
  const banda=new T.TorusGeometry(.052,.014,10,32).rotateX(Math.PI/2).toNonIndexed()
  const base=new RoundedBoxGeometry(.024,.072,.077,2,.009).translate(.054,0,0)
  const o=new T.Mesh(mergeGeometries([tinte(banda,aro),tinte(base,sello)]),metal)
  const piedra=new T.Mesh(new RoundedBoxGeometry(.013,.046,.048,2,.004).rotateX(.78).translate(.071,0,0),new T.MeshStandardMaterial({color:gema,roughness:.08}))
  grupo.add(o,piedra);dedo.add(grupo);piezas[id]=grupo
 }
 return piezas
}
export function personaje(nombre,renderer){
 const {crear,oli}=reparto[nombre],actor=crear(),{m,root}=actor
 tejidos(actor,oli);coser(actor,oli)
 const metal=oro(actor)[0].material
 cristales(actor);tatuajes(actor,oli);piel(root,!oli)
 const joyas=anillos(m,metal),vestir=actor.equip
 actor.equip=ids=>{vestir(ids);for(const [id,o] of Object.entries(joyas))o.visible=ids.includes(id)}
 caracter(actor,oli)
 Object.assign(m,ajustes[nombre])
 const luz=renderer?reflejos(renderer):null,puestos=new Set()
 root.traverse(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(mat.isMeshStandardMaterial&&!puestos.has(mat)){
   puestos.add(mat);mat.envMap=luz
   const brilla=mat.metalness>.5||mat.isMeshPhysicalMaterial
   mat.envMapIntensity*=brilla?.5:.3
   if(!brilla)luzDeCalle(mat)
  }
  o.receiveShadow=!mat.transparent
 })
 // Joyas e iris no dejan sombra visible a esta escala.
 const finos=['alloy','iris']
 m.body.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent&&!finos.includes(o.userData.kind)})
 root.scale.multiplyScalar(.32)
 return actor
}
