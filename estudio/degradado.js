 // Tinte en la superficie original. Las coordenadas de reposo siguen el giro de la cabeza.
 surface.material=surface.material.clone()
 surface.material.customProgramCacheKey=()=>oli?'fade-oli':'fade-nico'
 surface.material.onBeforeCompile=shader=>{
  shader.uniforms.raiz={value:new T.Color(oli?0x36211c:0x211821)}
  shader.vertexShader='varying vec3 corteLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n corteLocal=position;')
  shader.fragmentShader='varying vec3 corteLocal; uniform vec3 raiz;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float altura=corteLocal.y;
   float lateral=abs(corteLocal.x);
   float frente=corteLocal.z;
   float nuca=1.0-smoothstep(-.30,.025,frente);
   float sien=smoothstep(.04,.245,frente);
   float baseCorte=mix(.383,.195,nuca)+.073*sien+${oli?'0.0':'.031'};
   float borde=smoothstep(.228,.30,lateral);
   float zona=mix(borde,1.,1.-smoothstep(-.21,-.062,frente));
   float densidad=smoothstep(baseCorte,baseCorte+mix(.154,.20,nuca),altura)*zona;
   float grano=fract(52.982*fract(dot(floor(vec2(lateral+frente*.73,altura)*485.),vec2(.06711,.00584))));
   densidad=clamp(densidad+(grano-.5)*.24*densidad*(1.-densidad),0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,raiz,densidad);
  `)
 }
