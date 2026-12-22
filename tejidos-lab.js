// Variantes locales. No modificar la geometría ni los materiales compartidos.
const prendasLab=[]
nico13.m.body.traverse(o=>{
 if(!o.isMesh||!o.material.isMeshStandardMaterial)return
 const kind=o.userData.kind||(o.isSkinnedMesh&&o.material.roughness===.84?'denim':'')
 if(!['shell','denim','cotton'].includes(kind))return
 const original=o.material,mat=original.clone()
 const shell=kind==='shell',jeans=kind==='denim'
 mat.roughness=shell?.43:jeans?.79:.96
 mat.bumpScale=shell?.038:.026
 mat.customProgramCacheKey=()=> 'tejido-'+kind
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vTela;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTela=position;')
  shader.fragmentShader='varying vec3 vTela;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 t=vTela;
  float curva=t.y+0.065*sin(t.x*5.+t.z*3.)+0.03*sin(t.z*9.+t.y*4.);
  float fase=curva*${shell?'22.':'30.'}+1.4*sin(t.y*6.+t.x*2.);
  float arruga=sin(fase)+.34*sin(fase*2.+t.x*3.);
  float mascara=1.-smoothstep(.025,.16,length(fwidth(t)));
  float tela=sin(144.*(t.x+t.z)+84.*t.y)*cos(141.*t.y);
  float hilo=tela*(1.-smoothstep(.006,.026,length(fwidth(t))));
  ${shell?`
  float franja=smoothstep(.12,.25,t.y)*(1.-smoothstep(1.34,1.68,t.y));
  float pliegue=arruga*mix(.45,1.,franja);
  diffuseColor.rgb*=vec3(.91,.78,.72)*(.96+.17*pliegue+.1*hilo);
  diffuseColor.rgb+=vec3(.08,.034,.018)*pow(max(0.,pliegue*.76),3.);
  `:jeans?`
  float desgaste=.5+.5*sin(t.y*4.3+t.z*8.);
  diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.66,.79,.91),vec3(.12,.17,.21),.28*desgaste);
  diffuseColor.rgb*=.91+.18*arruga+.16*hilo;
  `:`diffuseColor.rgb*=.97+.08*arruga+.09*hilo;`}
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  vec3 grad=dFdx(arruga)*normalize(dFdx(vViewPosition)+vec3(1e-6))+dFdy(arruga)*normalize(dFdy(vViewPosition)+vec3(1e-6));
  normal=normalize(normal+grad*mascara*.32);
  `)
 }
 prendasLab.push({o,original,mat})
})
function vestirLab(enabled){
 for(const {o,original,mat} of prendasLab)o.material=enabled?mat:original
}
