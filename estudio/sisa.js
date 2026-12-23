import * as T from 'three'

// Sustituir dos paneles de la espalda y pecho por las copas de las mangas.
// Ambas superficies comparten el contorno en el espacio del torso.
// Altura del fondo de la axila. Con el brazo atrás, un fondo bajo asoma tras el puño.
const FONDO=.45

// La cinta cruza el hombro bajo el rollo de la capucha. Solo se mueve el tramo superior.
function meterCinta(torso){
 const {smoothstep}=T.MathUtils
 for(const o of torso.children){
  if(!o.isMesh||o.userData.kind!=='base')continue
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x>-.44||y<1.5)continue
   const k=smoothstep(z,-.46,-.3)*(1-smoothstep(z,.12,.44))
   p.setXYZ(i,x+.2*k,y-.06*k,z)
  }
  p.needsUpdate=true
 }
}

// La piel del hombro queda siempre bajo la manga. Se recoge para que no la atraviese.
// Con manga larga también se recoge el antebrazo, para que no asome en el pliegue del codo.
function recogerPiel(arm,larga){
 arm.traverse(o=>{
  if(!o.isSkinnedMesh||o.skeleton.bones.length!==17)return
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),k=T.MathUtils.smoothstep(y,.86,1.1)
   const m=larga?.4*T.MathUtils.smoothstep(y,.16,.34)*(1-k):0
   if(k||m)p.setXYZ(i,p.getX(i)*(1-.45*k-m),y-.14*k,p.getZ(i)*(1-.45*k-m))
  }
  p.needsUpdate=true
 })
}

export function coser(actor,oli){
 const {torso,limbs}=actor.m
 const cuerpo=torso.children.find(o=>o.userData.kind==='shell')
 if(oli)meterCinta(torso)
 const g=cuerpo.geometry,p=g.attributes.position
 const n=oli?48:44,base=oli?7:8
 if(Math.abs(p.getY(base*n)-(oli?1.11:1.15))>.001)throw Error('Patrón del cuerpo incompatible')
 const fuera=new Set(),costuras=[]
 for(const {arm,s} of limbs){
  const centro=s>0?0:n/2
  const at=(r,j)=>(base+r)*n+(centro+j+n)%n
  for(let r=0;r<3;r++)for(let j=-6;j<6;j++)fuera.add(at(r,j))
  // La sisa se recoge bajo el brazo. El centro de la espalda queda fijo.
  for(let j=-7;j<=7;j++){
   const k=at(0,j),a=1-T.MathUtils.smoothstep(Math.abs(j),0,7)
   p.setX(k,p.getX(k)-s*a*(oli?.088:.157))
   p.setY(k,p.getY(k)+a*(oli?.112:.104))
   if(!oli){
    const l=at(-1,j)
    p.setX(l,p.getX(l)-s*a*.045)
   }
  }
  const manga=arm.children.find(o=>o.isSkinnedMesh&&o.material===cuerpo.material)
  const geo=manga.geometry,{position:v,skinWeight:w,uv}=geo.attributes
  const last=v.count/32-1
  let first=last
  while(first>0&&v.getY(first*32)>-.41)first--
  if(first<1||manga.skeleton.bones[2].parent!==torso)throw Error('Patrón de manga incompatible')
  const seam=[]
  for(let j=0;j<32;j++){
   const t=Math.min(j,32-j),sign=j<=16?1:-1
   const row=t<=6?3:t<=10?3-Math.round((t-6)*.75):0
   const col=s*sign*(t<=6?t:t<=10?6:16-t)
   const k=at(row,col),i=last*32+(s===1?j:(16-j+32)%32)
   const theta=j*Math.PI/16,u=Math.cos(theta),z=Math.sin(theta)
   const start=first*32+i%32
   if(!seam.some(pair=>pair[1]===k)){
    const side=p.getX(k)
    p.setXYZ(k,side*.4+s*(.64+.071*u)*.6,p.getY(k)*.23+(1.47+.277*u*(u<0?FONDO:1))*.77,p.getZ(k)*.32+.68*.394*z)
   }
   const end=new T.Vector3().fromBufferAttribute(p,k).sub(arm.position)
   const a=new T.Vector3().fromBufferAttribute(v,start)
   const outer=(u+1)*.5
   const b=a.clone(); b.y+=.042+.335*outer
   const c=new T.Vector3(s*((oli?1.085:1.065)-.47*(1-outer)-Math.abs(arm.position.x)),.224-.4*(1-outer),z*(oli?.52:.495))
   const curve=new T.CubicBezierCurve3(a,b,c,end)
   for(let r=first+1;r<=last;r++){
    const f=(r-first)/(last-first),m=r*32+i%32
    const q=curve.getPoint(f),anchor=T.MathUtils.smoothstep(f,.04,.94)
    v.setXYZ(m,q.x,q.y,q.z)
    w.setXYZW(m,1-anchor,0,anchor,0)
    uv.setXY(m,(q.x+.38*q.z)*(oli?.49:.68),(q.y+.27*q.z)*(oli?.49:.68))
   }
   seam.push([i,k])
  }
  // Quitar la tapa superior y los triángulos degenerados en las dos esquinas.
  const idx=geo.index.array,keep=[]
  for(let i=0;i<idx.length;i+=3){
   const tri=idx.slice(i,i+3)
   if(tri.every(k=>k>=last*32))continue
   const edge=seam.filter(([k])=>tri.includes(k))
   if(edge.length===2&&edge[0][1]===edge[1][1])continue
   keep.push(...tri)
  }
  geo.setIndex(keep)
  // Repartir la curvatura sin alterar el contorno cosido ni el puño.
  for(let pass=0;pass<5;pass++){
   const src=v.clone()
   for(let r=first+1;r<last;r++)for(let j=0;j<32;j++){
    const i=r*32+j,pt=new T.Vector3().fromBufferAttribute(src,i).multiplyScalar(.4)
    for(const l of [i-32,i+32,r*32+(j+31)%32,r*32+(j+1)%32]){
     pt.addScaledVector(new T.Vector3().fromBufferAttribute(src,l),.15)
    }
    v.setXYZ(i,pt.x,pt.y,pt.z)
   }
  }
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  if(!oli)arm.position.x+=s*.078
  recogerPiel(arm,v.getY(0)<-1)
  costuras.push({manga,seam})
 }
 const idx=g.index.array,keep=[]
 for(let i=0;i<idx.length;i+=3){
  if(i<6*n*(base+3)&&fuera.has(Math.floor(i/6)))continue
  keep.push(idx[i],idx[i+1],idx[i+2])
 }
 g.setIndex(keep)
 g.computeVertexNormals()
 for(const {manga,seam} of costuras){
  const a=manga.geometry.attributes,b=g.attributes
  for(const [i,k] of seam){
   const normal=new T.Vector3().fromBufferAttribute(b.normal,k).add(new T.Vector3().fromBufferAttribute(a.normal,i)).normalize()
   for(const [attr,j] of [[a,i],[b,k]])attr.normal.setXYZ(j,...normal.toArray())
   a.color.setXYZ(i,b.color.getX(k),b.color.getY(k),b.color.getZ(k))
   a.uv.setXY(i,b.uv.getX(k),b.uv.getY(k))
  }
 }
 return costuras
}
