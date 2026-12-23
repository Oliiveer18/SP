import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Mirillas abiertas. Alto, en la escala del cuerpo, es la línea por la que mira el ojo.
export const alto={1:.455*.405/.32,2:.555*.405/.32}
export function mirillas(piezas){
 const negro=new T.MeshStandardMaterial({color:0x151d22,roughness:.6,metalness:.2}),marca=new T.MeshBasicMaterial({color:0x9dffe9}),naranja=new T.MeshBasicMaterial({color:0xff9a52})
 const cristal=new T.MeshBasicMaterial({color:0x7fe0d0,transparent:true,opacity:.13,depthWrite:false})
 // Una sola malla por material y pieza.
 const lotes=[]
 const pon=(p,m,g)=>{
  let l=lotes.find(l=>l.p===p&&l.m===m)
  if(!l)lotes.push(l={p,m,gs:[]})
  l.gs.push(g.index?g.toNonIndexed():g)
 }
 const B=(p,m,x,y,z,w,h,d)=>pon(p,m,new RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.24).translate(x,y,z))
 const [,kx,vy]=piezas
 for(const s of [-1,1]){B(kx,negro,s*.042,.442,-.165,.034,.066,.045);B(kx,naranja,s*.042,.455,-.19,.013,.013,.006)}
 B(kx,negro,0,.436,.49,.024,.05,.05);B(kx,naranja,0,.455,.462,.013,.013,.006)
 for(const s of [-1,1])B(vy,negro,s*.092,.555,.03,.022,.2,.06)
 B(vy,negro,0,.648,.03,.206,.022,.06);B(vy,negro,0,.466,.03,.206,.02,.09)
 B(vy,cristal,0,.555,.03,.165,.165,.004)
 pon(vy,marca,new T.CircleGeometry(.009,20).rotateY(Math.PI).translate(0,.555,.026))
 for(const {p,m,gs} of lotes){
  const o=new T.Mesh(gs.length>1?mergeGeometries(gs):gs[0],m)
  o.castShadow=o.receiveShadow=m===negro
  p.add(o)
 }
}
