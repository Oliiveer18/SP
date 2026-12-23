import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {coleccion} from '../arsenal.js'
import {animarEquipo} from '../pose-visor.js'
import {separarLibres} from '../espacio-corporal.js'
import {postura,impulso} from '../secuencia-brazos.js'
import {restos,recargaVisual,hideReserve} from '../restos.js'
// La KX-45 y la VÝPER-9 en las manos de los personajes del taller.
// Usa el mismo sistema de brazos, recarga y casquillos que el Arsenal y la partida.
export const acciones=['Natural','Alerta','Apuntar','Disparar','Recargar','Agachado']
const {sin,PI,exp,max,min}=Math,{damp,smoothstep:ss}=T.MathUtils
const mudo=()=>{}
function fabricar(raiz){
 const mats=new Map();let padre=raiz
 const mesh=(g,c,x,y,z)=>{
  if(!c.isMaterial&&!mats.has(c)){
   const satin=[0x637179,0x869296,0x53636b].includes(c),dark=c===0x151d22||c===0x0b1216
   mats.set(c,new T.MeshStandardMaterial({color:c,roughness:satin?.35:dark?.71:.48,metalness:satin?.44:dark?.09:.27}))
  }
  const o=new T.Mesh(g,c.isMaterial?c:mats.get(c));o.position.set(x,y,z);padre.add(o);return o
 }
 return coleccion({
  group(x,y,z,p){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o},
  at(p,fn){const previo=padre;padre=p;try{fn()}finally{padre=previo}},
  B:(x,y,z,w,h,d,c,r)=>mesh(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z),
  C:(x,y,z,r,h,c,n)=>mesh(new T.CylinderGeometry(r,r,h,max(n||0,28)),c,x,y,z),
  lit:color=>new T.MeshBasicMaterial({color}),
  batchParts(p){
   const lotes=new Map()
   for(const o of [...p.children]){
    if(!o.isMesh||o.material.map)continue
    o.updateMatrix();o.geometry.applyMatrix4(o.matrix)
    if(!lotes.has(o.material))lotes.set(o.material,[])
    lotes.get(o.material).push(o.geometry);p.remove(o)
   }
   for(const [mat,gs] of lotes){
    const planas=gs.map(g=>g.index?g.toNonIndexed():g)
    p.add(new T.Mesh(mergeGeometries(planas),mat))
    for(const g of new Set([...gs,...planas]))g.dispose()
   }
  }
 },raiz)
}
// Lo propio de cada personaje. Uno nuevo solo tiene que añadir su línea.
export const ajustes={
 oli:{mejilla:.17,apoyo:.2,bultos:[{x:.615,y:.27,z:.46,a:.22,b:.26,c:.13}],funda:{tela:0x5c1c34,ribete:0x85304d}},
 nico:{mejilla:.17,apoyo:.18}
}
export function equipar(actor,ajuste){
 const {m,root}=actor
 Object.assign(m,ajuste)
 // Espacio con la escala de la partida, donde el personaje mide 0,32.
 const espacio=new T.Group(),mount=new T.Group(),inv=new T.Matrix4(),q=new T.Quaternion()
 espacio.scale.setScalar(root.scale.x/.32)
 root.parent.add(espacio);espacio.add(mount)
 const piezas=fabricar(mount)
 const luz=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffe6aa}))
 luz.visible=false;mount.add(luz)
 espacio.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=o!==luz})
 const real=restos(espacio,mudo),falso={matrixWorld:new T.Matrix4()}
 const fx={emit(_,i,suelo,parte){
  espacio.updateWorldMatrix(true,false)
  falso.matrixWorld.copy(espacio.matrixWorld).invert().multiply(mount.matrixWorld)
  real.emit(falso,i,0,parte&&{clone:()=>parte.clone(),
   getWorldPosition:v=>espacio.worldToLocal(parte.getWorldPosition(v)),
   getWorldQuaternion:p=>parte.getWorldQuaternion(p).premultiply(espacio.getWorldQuaternion(q).invert())})
 }}
 let pieza=1,accion=0,t=0,listo=0,alerta=0,tension=0,agacha=0
 function usar(i,a){
  if(i!==pieza||a!==accion){t=0;real.clear()}
  pieza=i;accion=a
  piezas.forEach((o,j)=>{if(o){o.visible=j===i;const n=o.userData.insert;n.visible=true;n.position.y=n.userData.base}})
 }
 usar(1,0)
 return {mount,piezas,usar,get tiempo(){return t},get listo(){return listo},
  // Antes de actor.pose. Decide cuánto carácter queda con el equipo en la mano.
  preparar(dt){
   agacha=damp(agacha,accion===5?1:0,8,dt)
   m.equipado=true;m.agachado=agacha*agacha*(3-2*agacha)
   if(!m.sinCaracter)m.caracter=accion===0?1:accion===1?.4:0
  },
  pose(dt){
   const larga=pieza===2,dura=accion===4?(larga?2.24:1.85):accion===3?(larga?1.9:1.55):3
   const antes=t/dura
   t+=dt
   let previo=antes
   if(t>=dura){t%=dura;previo=0}
   const x=t/dura
   const meta=accion===2||accion===5?1:accion===3?ss(x,0,.27)*(1-ss(x,.69,.98)):0
   listo=damp(listo,meta,14,dt);alerta=damp(alerta,accion===1?1:0,9,dt)
   tension=damp(tension,accion===2||accion===3||accion===5?1:0,11,dt)
   let golpe=0,brillo=0,dispara=false
   if(accion===3)for(let i=0;i<(larga?3:1);i++){
    const edad=t-dura*(larga?.34+i*.103:.4)
    if(edad>=0&&edad<dt)dispara=true
    if(edad>=0){
     golpe+=sin(min(1,edad/(larga?.08:.11))*PI*.5)*exp(-edad*(larga?13:9))*2.2
     brillo=max(brillo,1-edad/.082)
    }
   }
   const recarga=accion===4
   animarEquipo(actor,pieza,mount,listo,0,golpe,recarga?postura(x):0,recarga?impulso(x):0,alerta,tension,recarga?x:0)
   // animarEquipo escribe la matriz en el mundo. Se pasa al espacio del personaje.
   espacio.updateWorldMatrix(true,false)
   mount.matrix.premultiply(inv.copy(espacio.matrixWorld).invert())
   mount.updateMatrixWorld(true)
   luz.visible=brillo>0
   if(brillo>0){luz.position.set(0,.097,larga?.405:.268);luz.scale.set(.052*brillo,.055*brillo,.126*brillo)}
   recargaVisual(piezas[pieza].userData.insert,recarga?x:0,recarga?previo:0,mount,pieza,0,fx,mudo,actor)
   if(dispara)fx.emit(mount,pieza,0)
   real.tick(dt)
  },
  guardar(){mount.visible=false;hideReserve(m);m.equipado=false;separarLibres(m)}
 }
}
