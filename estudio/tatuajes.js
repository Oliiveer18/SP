import * as T from 'three'
import {catalogo,crearTinta} from './web/tatuajes/catalogo.js'
import {libertad} from './web/tatuajes/libertad.js'
import {libertad as libertadAnterior} from './web/tatuajes/libertad-anterior.js'
import {vRoja} from './web/tatuajes/v-roja.js'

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
   vec3 grafito=vec3(.006,.013,.021)+piel*.025;
   diffuseColor.rgb=mix(piel,grafito,.97*negro);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.008,.014)+piel*.04,.9*rojo);
  `)
 }
 return mat
}
// V roja del cuello. Se proyecta sobre la piel en reposo y se mueve con ella.
function cuello(actor,anterior){
 let piel
 actor.root.traverse(o=>{if(o.name==='Rostro y cuello')piel=o})
 if(!piel)throw Error('Falta la piel del cuello')
 const canvas=document.createElement('canvas')
 canvas.width=780;canvas.height=1140
 // Miles de trazos pequeños. En la CPU tardan una décima parte que en la GPU.
 const c=canvas.getContext('2d',{willReadFrequently:true});c.scale(1.5,1.5);vRoja(c)
 const mapa=new T.CanvasTexture(canvas);mapa.colorSpace=T.NoColorSpace;mapa.anisotropy=8
 const previo=piel.material,mat=previo.clone()
 mat.customProgramCacheKey=()=>previo.customProgramCacheKey()+(anterior?'-v45':'-v45-grande')
 mat.onBeforeCompile=(shader,renderer)=>{
  previo.onBeforeCompile(shader,renderer)
  shader.uniforms.mapaV={value:mapa}
  shader.vertexShader='varying vec3 pielV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pielV=position;')
  shader.fragmentShader='uniform sampler2D mapaV; varying vec3 pielV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    ${anterior?`vec2 uvV=vec2(.5+(atan(pielV.x,pielV.z)-.62)*.122/.0684,(pielV.y+.0945)/.1);
    float caraV=1.;`:`// Se proyecta recta desde el frente izquierdo, para que el círculo no se deforme al ensancharse el cuello.
    vec2 ejeV=vec2(${Math.cos(.94).toFixed(4)},${(-Math.sin(.94)).toFixed(4)});
    vec2 uvV=vec2(.5+(dot(pielV.xz,ejeV)-.006)/.094,(pielV.y+.1069)/.1173);
    float caraV=smoothstep(.0,.03,dot(pielV.xz,vec2(-ejeV.y,ejeV.x)));`}
    float zonaV=caraV*step(0.,uvV.x)*step(uvV.x,1.)*step(0.,uvV.y)*step(uvV.y,1.)*(1.-smoothstep(.17,.2,length(pielV.xz))*smoothstep(-.03,.0,pielV.y));
    float rojoV=texture2D(mapaV,uvV,-.5).r*zonaV;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.008,.018)+diffuseColor.rgb*.05,clamp(rojoV*1.06,0.,.95));
   }`)
 }
 piel.material=mat
 return {pielCuello:piel,mapaV:mapa}
}
export function tatuajes(actor,oli,anterior=false){
 // Oli lleva la estatua en el brazo derecho; Nico, la Pantera en el izquierdo.
 const lado=oli&&!anterior?-1:1
 const {hand}=actor.m.limbs.find(l=>l.s===lado)
 const piel=hand.children.find(o=>o.isSkinnedMesh)
 if(!piel)throw Error('Falta la piel del brazo')
 const {position:p,normal}=piel.geometry.attributes,v=[]
 const {smoothstep,lerp}=T.MathUtils
 for(let i=0;i<p.count;i++){
  const x=lado*p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(oli){
   // Antebrazo envuelto y dorso de la mano plano, hasta los nudillos. La estatua abraza el brazo.
   // En la mano se descartan los pliegues de canto, donde el dibujo se estiraría.
   const dorso=1-smoothstep(y,-.09,.105)
   const u=lerp(Math.atan2(z,x)/1.66,z/.229,dorso)
   const mano=smoothstep(x,-.012,.067)*smoothstep(lado*normal.getX(i),.02,.3)
   const brazo=smoothstep(x,-.07,.0)
   v.push(.5-.5*u,.29+y*(y<0?.72:.91),lerp(brazo,mano,dorso))
  }else v.push(.5-(Math.atan2(z,x)-.41)/3.12,(y-.068)/.85,smoothstep(x+.43*z,-.02,.054))
 }
 piel.geometry=piel.geometry.clone()
 piel.geometry.setAttribute('tinta45',new T.Float32BufferAttribute(v,3))
 const mapa=crearTinta(T,oli?{dibujar:anterior?libertadAnterior:c=>libertad(c,true)}:catalogo[1])
 mapa.anisotropy=8
 piel.material=tinta(piel.material,mapa)
 return {piel,mapa,...(oli?cuello(actor,anterior):{})}
}
