import * as T from 'three'

// Los reflejos amplían la luz ambiental recibida. A oscuras se apagan con ella.
const REFLEJO=`
   vec3 mira=normalize(vViewPosition);
   float borde=pow(1.-clamp(dot(normal,mira),0.,1.),3.);
   vec3 rebote=reflect(-mira,normal);
   vec3 entorno=reflectedLight.indirectSpecular;
`
function vidrio(clave,opciones,cabecera,color,salida){
 const mat=new T.MeshStandardMaterial(opciones)
 mat.customProgramCacheKey=()=>clave
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vCristal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCristal=position;')
  shader.fragmentShader='varying vec3 vCristal;\n'+cabecera+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+color)
   .replace('#include <opaque_fragment>',REFLEJO+salida+'\n#include <opaque_fragment>')
 }
 return mat
}
// Mismo plano y contorno, con normales de lente curva. El brillo de los ojos queda delante.
function lente(vieja){
 const p=vieja.attributes.position,n=p.count,anillos=7,v=[0,0,.014],idx=[]
 for(let r=1;r<=anillos;r++){
  const k=r/anillos
  for(let i=0;i<n;i++)v.push(p.getX(i)*k,p.getY(i)*k,.014*(1-k*k))
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  idx.push(0,1+i,1+j)
  for(let r=0;r<anillos-1;r++){
   const a=1+r*n
   idx.push(a+i,a+n+i,a+n+j,a+i,a+n+j,a+j)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 // El contorno original puede ir en cualquiera de los dos sentidos.
 const area=[...Array(n).keys()].reduce((s,i)=>s+p.getX(i)*p.getY((i+1)%n)-p.getX((i+1)%n)*p.getY(i),0)
 if(area<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]
 g.setIndex(idx)
 g.computeVertexNormals()
 const plano=g.attributes.position
 for(let i=0;i<plano.count;i++)plano.setZ(i,0)
 return g
}
// Talla cuadrada con las esquinas recortadas, girada como el rombo original.
function talla(){
 const h=.032,k=.0055,q=Math.SQRT1_2
 const borde=[[h,k-h],[h,h-k],[h-k,h],[k-h,h],[-h,h-k],[-h,k-h],[k-h,-h],[h-k,-h]]
 const punto=([x,y],e,z)=>[q*(x-y)*e,q*(x+y)*e-.09,z]
 const aro=(e,z)=>borde.map(p=>punto(p,e,z))
 const pie=aro(1,.024),filo=aro(1,.033),mesa=aro(.56,.0475),centro=[0,-.09,.0475],v=[]
 const medio=borde.map((p,i)=>punto(p.map((n,l)=>(n+borde[(i+1)%8][l])/2),.83,.0425))
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  v.push(...pie[i],...pie[j],...filo[j],...pie[i],...filo[j],...filo[i])
  v.push(...filo[i],...filo[j],...medio[i])
  v.push(...medio[i],...filo[j],...medio[j])
  v.push(...medio[i],...mesa[j],...mesa[i])
  v.push(...medio[i],...medio[j],...mesa[j])
  v.push(...mesa[i],...mesa[j],...centro)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 return g
}
export function cristales(actor){
 const hechos={lentes:[],esferas:[],gemas:[]}
 const oscuro=vidrio('lente-44',{color:0x301c27,roughness:.05,transparent:true,envMapIntensity:1.2},'',`
   float altura=smoothstep(-.11,.10,vCristal.y);
   diffuseColor.rgb*=mix(vec3(1.35,1.,1.),vec3(.62,.55,.7),altura);
   diffuseColor.a=mix(.85,.94,altura);
  `,`
   float franja=smoothstep(.045,.0,abs(vCristal.x+.55*vCristal.y+.045))+.55*smoothstep(.014,.0,abs(vCristal.x+.55*vCristal.y-.022));
   vec3 brillo=entorno*(.55+4.5*borde+3.6*franja*smoothstep(-.03,.10,vCristal.y));
   outgoingLight+=brillo;
   diffuseColor.a=clamp(diffuseColor.a+dot(brillo,vec3(.33)),0.,1.);
  `)
 const reloj=vidrio('reloj-44',{color:0xdff6ff,roughness:.04,transparent:true,depthWrite:false,envMapIntensity:1.3},'','diffuseColor.a=.05;',`
   float media=smoothstep(.015,-.03,vCristal.x*.8-vCristal.y+.35);
   vec3 brillo=entorno*(5.+12.*borde+6.*media);
   outgoingLight=brillo+totalSpecular;
   diffuseColor.a=clamp(.05+.3*dot(brillo,vec3(.45))+.35*borde,0.,.4);
  `)
 const esfera=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2)
 const piedra=talla(),gemas=new Map()
 actor.root.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(m.isMeshPhysicalMaterial&&m.transparent){
   if(m.color.getHex()===0x301c27){
    o.geometry=lente(o.geometry);o.material=oscuro;hechos.lentes.push(o)
   }else if(m.color.getHex()===0xc2f5ff){
    o.geometry=esfera;o.material=reloj;hechos.esferas.push(o)
   }
  }else if(o.parent.name==='Medallón'&&o.userData.kind==='shell'){
   if(!gemas.has(m)){
    const c=o.geometry.attributes.color
    const tono=new T.Color(c.getX(0),c.getY(0),c.getZ(0)).multiply(m.color)
    if(tono.r>tono.b)tono.lerp(new T.Color(0xc00d1c),.7)
    gemas.set(m,vidrio('gema-44',{color:tono,roughness:.04,envMapIntensity:1.4},'','',`
     // Facetas interiores. Cambian con el punto de vista, sin otra pasada.
     vec3 dentro=refract(-mira,normal,.57);
     vec2 q=vCristal.xy+dentro.xy*.05-vec2(0.,-.09);
     float corte=abs(fract((abs(q.x)+abs(q.y))*31.)-.5)*2.;
     float cruz=abs(fract((q.x-q.y)*23.+.5*normal.x)-.5)*2.;
     float fuego=smoothstep(.35,.95,corte*.6+cruz*.4);
     outgoingLight*=.42+1.5*fuego;
     outgoingLight+=diffuseColor.rgb*entorno*16.*fuego+entorno*(1.6+3.*borde);
    `))
   }
   o.geometry=piedra;o.material=gemas.get(m);hechos.gemas.push(o)
  }
 })
 return hechos
}
