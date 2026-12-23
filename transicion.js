import {Quaternion,Vector3,Matrix4,MathUtils} from 'three'
// Enlace corto entre dos posturas que no se conocen entre sí. Al sacar, guardar o cambiar de pieza,
// o al golpear con una en la mano, el tronco y los brazos parten de donde estaban en vez de saltar.
const DURA=.15
export function transicion(m){
 const mano=m.limbs.find(l=>l.s===1).hand
 const huesos=[m.torso,m.head,...m.limbs.flatMap(l=>[l.arm,l.fore,l.hand])].map(o=>({o,ultima:o.quaternion.clone(),desde:new Quaternion()}))
 const cuello={ultima:m.head.position.clone(),desde:new Vector3()},antes=new Matrix4()
 let clave,resta=0
 return (dt,nueva,pieza)=>{
  if(clave!==undefined&&nueva!==clave){
   resta=DURA
   for(const h of huesos)h.desde.copy(h.ultima)
   cuello.desde.copy(cuello.ultima)
  }
  clave=nueva
  if(resta>0){
   resta=Math.max(0,resta-dt)
   const w=MathUtils.smoothstep(resta/DURA,0,1)
   if(pieza){m.torso.updateWorldMatrix(true,true);antes.copy(mano.matrixWorld).invert()}
   for(const {o,desde} of huesos)o.quaternion.slerp(desde,w)
   m.head.position.lerp(cuello.desde,w)
   if(pieza){
    // La pieza sigue en la mano que la sujeta.
    m.torso.updateWorldMatrix(true,true)
    pieza.matrix.premultiply(antes).premultiply(mano.matrixWorld)
    pieza.matrixWorldNeedsUpdate=true;pieza.updateMatrixWorld(true)
   }
  }
  for(const h of huesos)h.ultima.copy(h.o.quaternion)
  cuello.ultima.copy(m.head.position)
 }
}
