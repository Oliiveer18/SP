import * as T from 'three'
import {catalogo,crearTinta} from './web/tatuajes/catalogo.js'
import {libertad as libertadAnterior} from './web/tatuajes/libertad-anterior.js'

// Tinta curada bajo la piel. Un solo dibujo por personaje, sin copia en espejo ni deformación.
function tinta(base,mapa){
 const mat=base.clone()
 mat.customProgramCacheKey=()=>'tinta-45'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.mapaTinta={value:mapa}
  shader.vertexShader='attribute vec3 tinta45; varying vec3 vTinta;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTinta=tinta45;')
  shader.fragmentShader='uniform sampler2D mapaTinta; varying vec3 vTinta;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 trazo=texture2D(mapaTinta,vTinta.xy,-.5).rg;
   vec2 difuso=texture2D(mapaTinta,vTinta.xy,2.5).rg;
   // Bordes firmes y una leve difusión del pigmento alrededor.
   float negro=smoothstep(.03,.93,trazo.r);
   negro=clamp(mix(trazo.r,negro,.55)+.07*difuso.r,0.,1.)*vTinta.z;
   float rojo=clamp(trazo.g*1.05+.06*difuso.g,0.,1.)*vTinta.z;
   vec3 piel=diffuseColor.rgb;
   vec3 grafito=vec3(.006,.010,.013)+piel*.03;
   diffuseColor.rgb=mix(piel,grafito,.97*negro);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.008,.014)+piel*.04,.9*rojo);
  `)
 }
 return mat
}
export function tatuajes(actor,oli,anterior=false){
 const {hand}=actor.m.limbs.find(l=>l.s===1)
 const piel=hand.children.find(o=>o.isSkinnedMesh)
 if(!piel)throw Error('Falta la piel del brazo')
 const {position:p,normal}=piel.geometry.attributes,v=[]
 const {smoothstep,lerp}=T.MathUtils
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(oli){
   // Antebrazo envuelto y dorso de la mano plano, hasta los nudillos. La estatua abraza el brazo.
   // En la mano se descartan los pliegues de canto, donde el dibujo se estiraría.
   const dorso=1-smoothstep(y,-.09,.105),vuelta=anterior?1.45:1.66
   const u=lerp(Math.atan2(z,x)/vuelta,z/.229,dorso)
   const mano=smoothstep(x,-.012,.067)*smoothstep(normal.getX(i),.02,.3)
   const brazo=anterior?smoothstep(x,-.012,.067):smoothstep(x,-.07,.0)
   v.push(.5-.5*u,.29+y*(y<0?(anterior?.88:.8):.91),lerp(brazo,mano,dorso))
  }else v.push(.5-(Math.atan2(z,x)-.41)/3.12,(y-.068)/.85,smoothstep(x+.43*z,-.02,.054))
 }
 piel.geometry=piel.geometry.clone()
 piel.geometry.setAttribute('tinta45',new T.Float32BufferAttribute(v,3))
 const mapa=crearTinta(T,oli&&anterior?{dibujar:libertadAnterior}:catalogo[oli?0:1])
 mapa.anisotropy=8
 piel.material=tinta(piel.material,mapa)
 return {piel,mapa}
}
