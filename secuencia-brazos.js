import {MathUtils} from 'three'
// Tiempo normalizado. Las ventanas planas conservan los contactos aunque cambie la zancada.
const poses={
 cuerpo:[0,0,.255,1,.715,1,1,0],
 mirada:[.07,0,.29,1,.65,1,.89,0],
 hombros:[.045,0,.13,-.45,.2,1,.315,0],
 apoyo:[.01,0,.30,1,.64,1,.99,0],
 traslado:[.325,0,.60,1],
 apertura:[.24,0,.315,1,.61,1,.71,0],
 salida:[.64,0,.77,1],
 reposo:[.6,0,.68,1,.7,1,.78,0]
}
export function pista(t,nombre){
 const keys=poses[nombre]
 if(t<=keys[0])return keys[1]
 for(let i=2;i<keys.length;i+=2){
  if(t<=keys[i])return MathUtils.lerp(keys[i-1],keys[i+1],MathUtils.smoothstep(t,keys[i-2],keys[i]))
 }
 return keys[keys.length-1]
}
export const postura=t=>pista(t,'cuerpo')
export const impulso=t=>Math.exp(-(((t-.62)/.042)**2))
