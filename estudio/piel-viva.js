import * as T from 'three'
// Acabado de piel común a todos los personajes. No necesita texturas pintadas ni ajustes por modelo.
// Mapa repetible. RG guarda la pendiente del poro, B su profundidad y A una variación amplia de tono.
let mapa
function poros(){
 if(mapa)return mapa
 const n=512,celdas=44,alto=new Float32Array(n*n),data=new Uint8Array(n*n*4)
 let seed=4127
 const azar=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const pts=Float32Array.from({length:celdas*celdas*3},azar)
 const hondo=new Float32Array(n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*celdas/n,v=y*celdas/n,i=Math.floor(u),j=Math.floor(v)
  let a=9,b=9,t=0
  for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){
   const k=3*(((j+q+celdas)%celdas)*celdas+(i+p+celdas)%celdas)
   const d=Math.hypot(i+p+pts[k]-u,j+q+pts[k+1]-v)
   if(d<a){b=a;a=d;t=pts[k+2]}else if(d<b)b=d
  }
  // Poro redondeado más los surcos finos que separan las celdas.
  const poro=(.35+.65*t)*Math.exp(-a*a/.045),surco=Math.exp(-((b-a)**2)/.012)
  hondo[y*n+x]=poro
  alto[y*n+x]=-poro-.42*surco
 }
 const capa=m=>{
  const g=Float32Array.from({length:m*m},()=>azar()-.5),s=t=>t*t*(3-2*t)
  const at=(x,y)=>g[(y%m)*m+x%m]
  return (x,y)=>{x*=m/n;y*=m/n;const i=Math.floor(x),j=Math.floor(y),a=s(x-i),b=s(y-j)
   return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b}
 }
 const amplia=capa(5),media=capa(17)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,at=(a,b)=>alto[((b+n)%n)*n+(a+n)%n]
  data[4*i]=128+260*(at(x+1,y)-at(x-1,y))
  data[4*i+1]=128+260*(at(x,y+1)-at(x,y-1))
  data[4*i+2]=255*hondo[i]
  data[4*i+3]=128+120*amplia(x,y)+90*media(x,y)
 }
 mapa=new T.DataTexture(data,n,n)
 mapa.wrapS=mapa.wrapT=T.RepeatWrapping
 mapa.generateMipmaps=true
 mapa.minFilter=T.LinearMipmapLinearFilter
 mapa.magFilter=T.LinearFilter
 mapa.anisotropy=4
 mapa.needsUpdate=true
 return mapa
}
// Curvatura del propio modelo. Positiva en nudillos, nariz y orejas, negativa en pliegues.
function curvatura(geo,escala){
 const {position:p,normal:q}=geo.attributes,ids=new Map(),de=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join()
  if(!ids.has(k))ids.set(k,ids.size)
  de[i]=ids.get(k)
 }
 const m=ids.size,pos=Array.from({length:m},()=>new T.Vector3()),nor=Array.from({length:m},()=>new T.Vector3()),vec=Array.from({length:m},()=>new Set())
 for(let i=0;i<p.count;i++){pos[de[i]].fromBufferAttribute(p,i);nor[de[i]].add(new T.Vector3().fromBufferAttribute(q,i))}
 const idx=geo.index?.array??Uint32Array.from({length:p.count},(_,i)=>i)
 for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){
  const a=de[idx[i+k]],b=de[idx[i+(k+1)%3]]
  if(a!==b){vec[a].add(b);vec[b].add(a)}
 }
 const d=new T.Vector3()
 let c=Float32Array.from(vec,(s,a)=>{
  nor[a].normalize()
  let suma=0
  for(const b of s){d.subVectors(pos[a],pos[b]);suma+=2*d.dot(nor[a])/Math.max(d.lengthSq(),1e-8)}
  return s.size?T.MathUtils.clamp(suma/s.size/escala,-12,12):0
 })
 for(let k=0;k<3;k++)c=c.map((v,a)=>{let s=v;for(const b of vec[a])s+=c[b];return s/(1+vec[a].size)})
 return Float32Array.from(de,a=>c[a])
}
// x brillo, y piel fina o rojiza, z sombra de pliegue. Se calcula una vez, en reposo.
function preparar(o,cara,rubor){
 const geo=o.geometry,{position:p,color:c}=geo.attributes,{smoothstep:ss}=T.MathUtils
 const escala=o.getWorldScale(new T.Vector3()).x,cur=curvatura(geo,escala)
 const zona=new Float32Array(p.count*3),reposo=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i),k=cur[i]
  let brillo=.35*ss(k,1,5),fina=.75*ss(k,1.6,6),pliegue=ss(-k,.4,4)
  if(cara){
   const g=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2)),f=ss(z,.09,.3)
   const nariz=f*g(0,.325,.066,.1),frente=f*g(0,.55,.2,.08),pomulo=f*g(.215,.375,.1,.045),mejilla=f*g(.235,.305,.13,.085)
   const oreja=ss(x,.34,.401)*g(.39,.3,.13,.16)
   if(rubor){
    const b=Math.exp(-((x-.224)**2+(y-.341)**2)/.006)*Math.min(1,Math.max(0,z*4))
    c.setXYZ(i,c.getX(i)/(1+.105*b),c.getY(i)/(1-.22*b),c.getZ(i))
   }
   brillo=Math.max(brillo*.5,nariz,.8*frente,.85*pomulo,.6*f*g(.2,.27,.075,.06),.5*f*g(0,.1,.1,.045))
   fina=Math.max(fina*.4,.95*nariz,.6*mejilla,oreja)
   pliegue=Math.max(pliegue*.6,.75*f*g(.145,.45,.12,.05),.65*f*g(0,.25,.085,.022),.45*f*g(0,.143,.1,.02),.5*g(.36,.28,.03,.09),.55*g(.07,-.03,.36,.05))
  }
  // El cuello queda más mate, para no velar la tinta.
  if(cara)brillo*=ss(y,.0,.1)
  zona.set([brillo,fina,pliegue],3*i)
  reposo.set([p.getX(i)*escala,y*escala,z*escala],3*i)
 }
 geo.setAttribute('zonaPiel',new T.BufferAttribute(zona,3))
 geo.setAttribute('reposoPiel',new T.BufferAttribute(reposo,3))
}
// Luz bajo la piel. El borde de la sombra se vuelve cálido en vez de gris.
const lambert='reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'
const luces=T.ShaderChunk.lights_physical_pars_fragment.replace(lambert,`
 float incide=dot(geometryNormal,directLight.direction);
 vec3 abre=vec3(.42,.17,.09)*(.65+.7*vZonaPiel.y);
 vec3 bajoPiel=max(vec3(0.),(incide+abre)/((1.+abre)*(1.+abre)));
 reflectedLight.directDiffuse+=directLight.color*bajoPiel*BRDF_Lambert(material.diffuseColor);
`)
export function piel(root,rubor=false){
 const textura=poros(),hechos=new Map()
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(o.userData.lips){
   o.userData.lips.material=o.userData.lips.material.clone()
   o.userData.lips.material.roughness=.4
  }
  const previo=o.material
  if(!o.isMesh||!previo?.bumpMap||previo.bumpScale!==.016)return
  const cabeza=o.name==='Rostro y cuello'
  preparar(o,cabeza||o.parent?.userData.face===true,rubor&&cabeza)
  if(!hechos.has(previo)){
   const mat=previo.clone()
   mat.map=mat.bumpMap=textura
   mat.bumpScale=.0081
   mat.roughness=.6
   mat.customProgramCacheKey=()=>previo.customProgramCacheKey()+'-piel-viva'
   const visible=cabeza?'(1.-densidad)':'1.'
   mat.onBeforeCompile=(shader,renderer)=>{
    previo.onBeforeCompile(shader,renderer)
    shader.vertexShader='attribute vec3 zonaPiel,reposoPiel; varying vec3 vZonaPiel,vReposo,vCaraPiel; varying float alturaP;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\n vZonaPiel=zonaPiel;vReposo=reposoPiel;vCaraPiel=normal;alturaP=position.y;')
    shader.fragmentShader='varying vec3 vZonaPiel,vReposo,vCaraPiel; varying float alturaP;\n'+shader.fragmentShader
     .replace('#include <lights_physical_pars_fragment>',luces)
     .replace('#include <map_fragment>',`
      // Proyección por tres lados, sin estirar los poros ni depender de las UV.
      vec3 pesoP=pow(abs(normalize(vCaraPiel)),vec3(5.));pesoP/=pesoP.x+pesoP.y+pesoP.z;
      vec3 puntoP=vReposo*1.6;
      vec4 pX=texture2D(map,puntoP.zy),pY=texture2D(map,puntoP.xz),pZ=texture2D(map,puntoP.xy);
      vec3 pendiente=pesoP.x*vec3(0.,pX.g-.502,pX.r-.502)+pesoP.y*vec3(pY.r-.502,0.,pY.g-.502)+pesoP.z*vec3(pZ.r-.502,pZ.g-.502,0.);
      vec2 tramaP=pesoP.x*pX.ba+pesoP.y*pY.ba+pesoP.z*pZ.ba;
      diffuseColor.rgb*=vec3(.91,.93,.96)*(1.+(tramaP.y-.5)*vec3(.12,.17,.17));
      diffuseColor.rgb*=1.-tramaP.x*vec3(.045,.06,.06);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.03,.82,.8),vZonaPiel.y);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.47,.45),vZonaPiel.z);
     `)
     .replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(.55-.17*vZonaPiel.x+.17*tramaP.x+.12*(tramaP.y-.5)+.1*vZonaPiel.z,.36,.9);
      ${cabeza?'roughnessFactor=mix(roughnessFactor,.84,densidad);':''}
     `)
     .replace('#include <opaque_fragment>',`
      // Película de brillo natural, más marcada en nariz, frente, pómulos y nudillos.
      outgoingLight+=reflectedLight.directSpecular*vec3(1.,.9,.8)*${visible}*(${cabeza?'.5*smoothstep(.0,.1,alturaP)':'.3'}+1.15*vZonaPiel.x);
      #include <opaque_fragment>
     `)
     .replace('#include <normal_fragment_maps>',`
      vec2 bordeP=vec2(dot(pendiente,dFdx(vReposo)),dot(pendiente,dFdy(vReposo)))*1.4*${visible}${cabeza?'*smoothstep(.02,.14,alturaP)':''};
      normal=perturbNormalArb(-vViewPosition,normal,bordeP,faceDirection);
     `)
   }
   hechos.set(previo,mat)
  }
  o.material=hechos.get(previo)
 })
}
