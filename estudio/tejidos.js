import * as T from 'three'

// Punto de algodón y sarga diagonal. La textura se filtra al alejar la cámara.
function trama(algodon){
 const n=256, pixels=new Uint8Array(n*n*4)
 let seed=139
 const ruido=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)-.5
 const fibra=Array.from({length:n},ruido)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),u=Math.PI*x/2+.5*fibra[y]+.65*Math.sin(y*Math.PI/32),v=Math.PI*y/2+.6*fibra[x]
  const bucle=Math.cos(u+.92*Math.cos(v))*.62+Math.sin(2*v)*.38
  const diagonal=.68*Math.cos(u+v)+.32*Math.sin(2*u-v)
  const hilo=algodon?bucle:diagonal
  const altura=hilo*.17+.31*ruido()+.06*fibra[y]
  pixels[i]=128+altura*244
  pixels[i+1]=128+altura*132+16*fibra[x]+11*fibra[y]
  pixels[i+2]=128+ruido()*125
  pixels[i+3]=255
 }
 const map=new T.DataTexture(pixels,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=4
 map.needsUpdate=true
 return map
}
function acabado(base,algodon){
 const mat=base.clone()
 mat.map=mat.bumpMap=trama(algodon)
 mat.bumpScale=algodon?.0028:.002
 mat.roughness=algodon?.96:.84
 mat.customProgramCacheKey=()=>algodon?'punto-42':'sarga-42'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 tensionTela; varying vec2 vTela;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTela=tensionTela;')
  shader.fragmentShader='varying vec2 vTela;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   // Dos arrugas cortas desde los costados. Se desvanecen hacia el centro.
   float lado=abs(vTela.x);
   float t=vTela.y+.13*vTela.x;
   float distancia=t-.27-.48*(.71-lado);
   float peso=smoothstep(.15,.55,lado)*(1.-smoothstep(.68,.83,lado));
   vec2 pliegues=vec2(distancia,distancia-.175-.12*(.65-lado));
   vec2 surco=1.-smoothstep(vec2(.0),vec2(.073,.094),abs(pliegues));
   vec2 cresta=1.-smoothstep(vec2(.0),vec2(.082,.085),abs(pliegues-.077));
   diffuseColor.rgb*=1.+peso*dot(cresta*.105-surco*.155,vec2(1.,.68));
   vec3 hilo=texture2D(map,vMapUv).rgb-.5;
   diffuseColor.rgb*=vec3(.895,.883,.88)+.47*hilo.g+.055*hilo.b;
  `).replace('#include <opaque_fragment>',`
   float rasante=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   vec3 fibra=mix(totalDiffuse,sqrt(max(totalDiffuse,vec3(0.))),.37);
   outgoingLight+=fibra*rasante*rasante*${algodon?'.41':'.225'}-totalSpecular*${algodon?'.48':'.27'};
   #include <opaque_fragment>
  `)
 }
 return mat
}
// La sombra de contacto se calcula sobre la forma en reposo, sin mover vértices.
function contacto(mesh,torso){
 const {position:p,color:c,normal:n}=mesh.geometry.attributes
 const smooth=T.MathUtils.smoothstep, tension=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(torso){tension[i*2]=x;tension[i*2+1]=y}
  const lateral=smooth(Math.abs(x),.41,.84)
  const axila=torso?lateral*Math.exp(-(((y-1.08)/.55)**2))*.33:0
  const cuello=torso?.25*smooth(y,1.18,1.6)*(1-smooth(y,1.62,1.85))*(1-smooth(Math.abs(x),.27,.64)):0
  const bajo=torso?.22*Math.exp(-(((y-.14)/.11)**2)):0
  const hendidura=.21*Math.max(0,-n.getY(i))**2
  const pliegue=.098*Math.max(0,n.getY(i))
  const k=1+pliegue-hendidura-axila-cuello-bajo
  c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*(k+.045*(1-k)))
 }
 mesh.geometry.setAttribute('tensionTela',new T.BufferAttribute(tension,2))
 c.needsUpdate=true
}
export function tejidos(actor,oli){
 const {torso,limbs}=actor.m
 const cuerpo=torso.children.find(o=>o.userData.kind==='shell')
 if(!cuerpo)throw Error('Falta el tejido del torso')
 const base=cuerpo.material,mat=acabado(base,oli)
 let mangas=0
 actor.root.traverse(o=>{
  if(o.material!==base)return
  const manga=limbs.some(l=>o.parent===l.arm||o.parent===l.fore)
  if(o!==cuerpo&&!manga&&o.parent?.parent!==torso)return
  if(o.isSkinnedMesh)mangas++
  o.geometry=o.geometry.clone()
  contacto(o,o===cuerpo)
  o.material=mat
 })
 if(mangas!==2)throw Error('Falta una manga')
}
