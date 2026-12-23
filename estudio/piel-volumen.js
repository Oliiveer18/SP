import * as T from 'three'
// Un solo mapa lineal con mipmaps. Rojo para relieve, verde para tono, azul para rugosidad.
function poros(){
 const n=256, data=new Uint8Array(n*n*4)
 let seed=873
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function capa(m){
  const grid=Float32Array.from({length:m*m},()=>random()-.5)
  const at=(x,y)=>grid[(y%m)*m+x%m],mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t)
  return (x,y)=>{
   x*=m/n;y*=m/n
   const i=Math.floor(x),j=Math.floor(y)
   return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j)
  }
 }
 const fino=capa(96),medio=capa(26),amplio=capa(7)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),f=fino(x,y),m=medio(x,y),a=amplio(x,y)
  data[i]=128+45*f+18*(random()-.5)+9*m
  data[i+1]=128+42*a+40*m+52*f
  data[i+2]=128+120*m+86*f
  data[i+3]=255
 }
 const tex=new T.DataTexture(data,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
// Se calcula una vez en reposo. El color y la rugosidad se interpolan al animar.
function relieve(o,face,nico){
 const geo=o.geometry,{position:p,color:c}=geo.attributes
 const mask=new Float32Array(p.count*2)
 const smooth=T.MathUtils.smoothstep
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
  let r=.76,thin=.52
  if(face){
   const zone=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2))
   const front=smooth(z,.09,.3)
   const temple=zone(.31,.44,.112,.14)
   const brow=zone(.145,.464,.115,.058)
   const cheek=zone(.213,.327,.105,.067)
   const jaw=zone(.243,.15,.142,.08)
   const nose=zone(0,.325,.064,.098)
   const forehead=zone(.04,.541,.205,.083)
   const ear=smooth(x,.34,.401)*zone(.39,.30,.13,.16)
   const base=zone(0,.252,.073,.028)
   const shadow=front*(.36*brow+.29*base+.20*zone(0,.143,.095,.03)
    +.17*jaw+.12*zone(.122,.19,.038,.058))+.21*temple
    +.27*zone(.07,-.044,.36,.065)+.24*zone(.354,.278,.043,.095)
   const light=front*(.21*cheek+.11*forehead+.12*nose+.085*zone(0,.096,.116,.047))
   const warm=front*(.40*cheek+.57*nose)+ear
   if(nico){
    // Retira la mancha de rubor original. El nuevo es más amplio y difuminado.
    const b=Math.exp(-((x-.224)**2+(y-.341)**2)/.006)*Math.min(1,Math.max(0,z*4))
    c.setXYZ(i,c.getX(i)/(1+.105*b),c.getY(i)/(1-.22*b),c.getZ(i))
   }
   const rubor=front*zone(.235,.315,.15,.1)*(nico?1.25:1)
   const value=1+light-shadow
   c.setXYZ(i,c.getX(i)*(value+.03*warm+.05*rubor+.02*shadow),
    c.getY(i)*(value-.045*warm-.07*rubor),c.getZ(i)*(value-.03*warm-.035*rubor+.09*shadow))
   r-=front*(.27*nose+.17*forehead+.2*zone(.2,.385,.1,.05))
   thin=.48+.42*nose+.3*cheek+ear
  }
  mask[i*2]=r
  mask[i*2+1]=thin
 }
 c.needsUpdate=true
 geo.setAttribute('zonaPiel',new T.BufferAttribute(mask,2))
}
// Aproximación de difusión superficial. Solo modifica la luz difusa y respeta las sombras.
const lambert='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'
const lighting=T.ShaderChunk.lights_physical_pars_fragment.replace(lambert,`
 float incidenceSkin=dot(geometryNormal,directLight.direction);
 float wrapSkin=max(0.,(incidenceSkin+.38)/1.38)-dotNL;
 vec3 softSkin=dotNL+wrapSkin*vec3(.7,.5,.38)*vZonaPiel.y;
 reflectedLight.directDiffuse+=directLight.color*softSkin*BRDF_Lambert(material.diffuseColor);
`)
export function piel(root,nico=false){
 const texture=poros(),materials=new Map()
 root.traverse(o=>{
  if(o.userData.lips){
   const lips=o.userData.lips
   lips.material=lips.material.clone()
   lips.material.roughness=.54
  }
  const old=o.material
  if(!o.isMesh||!old?.bumpMap||old.bumpScale!==.016)return
  const head=o.name==='Rostro y cuello'
  relieve(o,head||o.parent?.userData.face===true,nico&&head)
  if(!materials.has(old)){
   const mat=old.clone()
   mat.map=mat.bumpMap=texture
   mat.bumpScale=.008
   mat.roughness=.76
   mat.customProgramCacheKey=()=>old.customProgramCacheKey()+'-piel-volumen3'+(nico?'-nico':'')
   mat.onBeforeCompile=(shader,renderer)=>{
    old.onBeforeCompile(shader,renderer)
    shader.vertexShader='attribute vec2 zonaPiel; varying vec2 vZonaPiel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vZonaPiel=zonaPiel;')
    shader.fragmentShader='varying vec2 vZonaPiel;\n'+shader.fragmentShader
     .replace('#include <lights_physical_pars_fragment>',lighting)
     .replace('#include <map_fragment>',`
      vec3 poro=texture2D(map,vMapUv).rgb-.5;
      diffuseColor.rgb*=vec3(${nico?'.90,.925,.96':'.955,.97,1.'})+poro.g*vec3(.17,.2,.2);
     `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(vZonaPiel.x+.21*poro.b,.46,.91);
      ${head?'roughnessFactor=mix(roughnessFactor,.84,densidad);':''}
     `).replace('#include <opaque_fragment>',`
      float pielVisible=${head?'1.-densidad':'1.'};
      float suave=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight+=pielVisible*(reflectedLight.indirectDiffuse*vec3(.075,.056,.05)
       +totalDiffuse*suave*suave*vec3(.17,.1,.075)-totalSpecular*.08);
      #include <opaque_fragment>
     `)
   }
   materials.set(old,mat)
  }
  o.material=materials.get(old)
 })
}
