export function acabado(material) {
  material.roughness = 0.74;
  material.customProgramCacheKey = () => "piel2";
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = "varying vec3 posPiel;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nposPiel=position;");
    shader.fragmentShader = `
 varying vec3 posPiel;
 float hashP(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float ruidoP(vec3 p){
  vec3 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec3 i=vec3(1.,0.,0.);
  return mix(mix(mix(hashP(a),hashP(a+i),f.x),mix(hashP(a+i.zxy),hashP(a+i+i.zxy),f.x),f.y),
    mix(mix(hashP(a+i.yzx),hashP(a+i+i.yzx),f.x),mix(hashP(a+i.zxy+i.yzx),hashP(a+1.),f.x),f.y),f.z);
 }
 ` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
 float moteado=ruidoP(posPiel*29.)-.5;
 float poro=ruidoP(posPiel*248.)-.5;
 float grano=ruidoP(posPiel*508.)-.5;
 float barba=(1.-smoothstep(6.56,6.76,posPiel.y))*smoothstep(6.44,6.56,posPiel.y)*smoothstep(.14,.28,posPiel.z);
 diffuseColor.rgb*=1.+vec3(.09,.17,.19)*moteado+.125*poro+.08*grano;
 diffuseColor.rgb*=1.-barba*(.1+.23*smoothstep(.15,.43,poro));
 `).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
 vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
 vec3 a1=cross(dp2,normal),a2=cross(normal,dp1);
 float detP=dot(dp1,a1);
 float alto=.00024*poro+.00009*grano;
 normal=normalize(normal-sign(detP)*(dFdx(alto)*a1+dFdy(alto)*a2)/max(abs(detP),1e-10));`);
  };
}
export function natural(model) {
  const mat = model.getObjectByName("piel").material;
  acabado(mat);
  const base = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "natural3";
  mat.onBeforeCompile = (shader) => {
    base(shader);
    shader.fragmentShader = shader.fragmentShader.replace("#include <roughnessmap_fragment>", `
  #include <roughnessmap_fragment>
  vec3 q=posPiel-vec3(0.,6.70,.47);
  float labios=exp(-dot(q.xy*q.xy,vec2(48.,650.)))*smoothstep(.26,.41,posPiel.z);
  float zonaT=exp(-q.x*q.x*64.)*smoothstep(.04,.22,q.y);
  roughnessFactor=clamp(.72-.22*labios-.13*zonaT+.12*poro+.09*moteado,.4,.89);
  `).replace("#include <opaque_fragment>", `
  float borde=1.-abs(dot(normal,normalize(vViewPosition)));
  outgoingLight+=diffuseColor.rgb*vec3(.17,.067,.039)*borde*borde;
  #include <opaque_fragment>`).replace(".125*poro+.08*grano", ".095*poro+.042*grano").replace(".00024*poro+.00009*grano", ".00019*poro+.00005*grano");
  };
  const cap = model.getObjectByName("durag").material;
  cap.roughness = 0.91;
  cap.onBeforeCompile = (s) => {
    s.vertexShader = "varying vec3 tela;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntela=position;");
    s.fragmentShader = "varying vec3 tela;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
   float hilo=sin(tela.y*1200.)*sin((tela.x+tela.z*.43)*1350.);
   float frente=smoothstep(.22,.44,tela.z)*smoothstep(7.245,7.29,tela.y)*(1.-smoothstep(7.31,7.53,tela.y));
   diffuseColor.rgb+=vec3(.045,.024,.016)*frente*(.85+.15*hilo);
   diffuseColor.rgb*=1.+.18*hilo;`);
  };
}
