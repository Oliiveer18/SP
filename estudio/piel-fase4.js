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
  data[i+1]=128+96*a+62*m+48*f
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
export function piel(root){
 const texture=poros(),materials=new Map()
 root.traverse(o=>{
  const old=o.material
  if(!o.isMesh||!old?.bumpMap||old.bumpScale!==.016)return
  const head=o.name==='Rostro y cuello'
  if(!materials.has(old)){
   const mat=old.clone()
   mat.map=mat.bumpMap=texture
   mat.bumpScale=.005
   mat.roughness=.765
   mat.customProgramCacheKey=()=>old.customProgramCacheKey()+'-piel4'
   mat.onBeforeCompile=(shader,renderer)=>{
    old.onBeforeCompile(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 poro=texture2D(map,vMapUv).rgb-.5;
     diffuseColor.rgb*=vec3(.967,.96,.955)+poro.g*vec3(.148,.185,.196);
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor+=.18*poro.b;
     ${head?'roughnessFactor=mix(roughnessFactor,.84,densidad);':''}
    `).replace('#include <opaque_fragment>',`
     float pielVisible=${head?'1.-densidad':'1.'};
     float suave=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     outgoingLight+=pielVisible*(reflectedLight.indirectDiffuse*vec3(.19,.084,.049)
       +totalDiffuse*suave*suave*vec3(.085,.041,.018)-totalSpecular*.23);
     #include <opaque_fragment>
    `)
   }
   materials.set(old,mat)
  }
  o.material=materials.get(old)
  if(head){
   const {position:p,color:c}=o.geometry.attributes
   const zona=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
   for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
    const frontal=T.MathUtils.smoothstep(z,.12,.29)
    const sombra=frontal*(.20*zona(x-.15,y-.465,.109,.051)+.17*zona(x,y-.249,.062,.025)+.11*zona(x,y-.137,.08,.026))
     +.12*zona(x-.36,y-.30,.05,.083)+.16*zona(x,y+.045,.31,.06)
    c.setXYZ(i,c.getX(i)*(1-.81*sombra),c.getY(i)*(1-sombra),c.getZ(i)*(1-sombra))
   }
   c.needsUpdate=true
  }
 })
}
