import * as T from 'three'

// En Three r170, PCF de radio 1 + NearestFilter lee 17 veces solo 9 texeles.
// Conservar la ponderación exacta de las muestras que caen en el mismo texel.
export function pcfNativo(renderer,sol,rapido=false){
 const mapa=sol.shadow.mapSize
 if(renderer.shadowMap.type!==T.PCFShadowMap||sol.shadow.radius!==1||
    mapa.x!==2048||mapa.y!==2048)return
 const src=T.ShaderChunk.shadowmap_pars_fragment
 const start=src.indexOf('shadow = (',src.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'))
 const end=src.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',start)
 if(start<0||end<0||src.slice(start,end).split('texture2DCompare(').length!==18)return
 // Las caras que miran en dirección contraria al sol no reciben luz directa.
 T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(
  'directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap',
  'directLight.visible && receiveShadow && dot(geometryNormal,directLight.direction)>0.0 ) ? getShadow( directionalShadowMap')
 T.ShaderChunk.shadowmap_pars_fragment=src.slice(0,start)+`
  vec2 texel=shadowCoord.xy*shadowMapSize;
  vec2 origin=(floor(texel)+0.5)*texelSize;
  vec2 side=step(vec2(0.5),fract(texel))*2.0-1.0;
  vec2 u=vec2(texelSize.x*side.x,0.0);
  vec2 v=vec2(0.0,texelSize.y*side.y);
  float z=shadowCoord.z;
  float center=texture2DCompare(shadowMap,origin,z);
  float corner=texture2DCompare(shadowMap,origin+u+v,z);
  float a=texture2DCompare(shadowMap,origin-u-v,z);
  float b=texture2DCompare(shadowMap,origin-u+v,z);
  float c=texture2DCompare(shadowMap,origin+u-v,z);
  float todos=center+corner+a+b+c;
  // Lejos del borde de una sombra, el centro y las cuatro esquinas coinciden y bastan.
  if(${rapido}&&(todos<.5||todos>4.5))shadow=todos*.2;else{
  float east=texture2DCompare(shadowMap,origin+u,z);
  float north=texture2DCompare(shadowMap,origin+v,z);
  shadow=(4.0*center+3.0*(east+north)+2.0*corner
      +texture2DCompare(shadowMap,origin-u,z)
      +texture2DCompare(shadowMap,origin-v,z)
      +a+b+c)*(1.0/17.0);}
 `+src.slice(end)
}

// No calcular una luz que llega a cero: fuera del alcance del brasero o en plena sombra. La imagen es idéntica.
export function lucesJustas(){
 const llamada='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'
 const partes=T.ShaderChunk.lights_fragment_begin.split(llamada)
 if(partes.length!==4)return false
 T.ShaderChunk.lights_fragment_begin=partes[0]+'if ( directLight.visible ) '+llamada+partes[1]+llamada+partes[2]+'if ( any( greaterThan( directLight.color, vec3( 0.0 ) ) ) ) '+llamada+partes[3]
 return true
}

import {BufferGeometry,BufferAttribute,Mesh,ShaderMaterial,AlwaysDepth,DoubleSide,Matrix4,Vector3} from 'three'

// Con la cámara inmóvil, bloquear mediante profundidad los píxeles ya terminados.
// El color y el multisampling permanecen en el mismo framebuffer nativo.
export function regiones(renderer,scene,camera,sol){
 const prev=new Matrix4(),clip=new Matrix4(),v=new Vector3()
 const attrs=renderer.getContext().getContextAttributes()
 const data=new BufferAttribute(new Float32Array(6*3*4096),3)
 const geo=new BufferGeometry()
 geo.setAttribute('position',data)
 const fondo=scene.background.clone()
 const mat=new ShaderMaterial({uniforms:{fondo:{value:fondo}},depthFunc:AlwaysDepth,side:DoubleSide,
 vertexShader:'void main(){gl_Position=vec4(position,1.);}',
 fragmentShader:`uniform vec3 fondo;
 void main(){gl_FragColor=vec4(fondo,1.);
 #include <colorspace_fragment>
 }`})
 const mask=new Mesh(geo,mat)
 mask.frustumCulled=false;mask.renderOrder=-9999
 const seal=new Mesh(new BufferGeometry(),new ShaderMaterial({colorWrite:false,depthFunc:AlwaysDepth,
 vertexShader:'void main(){gl_Position=vec4(position.xy,-1.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}))
 seal.geometry.setAttribute('position',new BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3))
 seal.frustumCulled=false;seal.renderOrder=-10000
 scene.add(seal,mask)
 const areas=[]
 let count=0,last=[],width=0,height=0
 renderer.domElement.addEventListener("webglcontextrestored",()=>{width=0})
 function rect([x,y,z,rx,ry,rz,casts=true]){
  const m=clip.elements
  v.set(x,y,z).applyMatrix4(clip)
  const dx=Math.abs(m[0])*rx+Math.abs(m[4])*ry+Math.abs(m[8])*rz
  const dy=Math.abs(m[1])*rx+Math.abs(m[5])*ry+Math.abs(m[9])*rz
  const sx=sol.position.x/sol.position.y,sz=sol.position.z/sol.position.y
  const shiftX=casts?-m[0]*sx-m[4]-m[8]*sz:0,shiftY=casts?-m[1]*sx-m[5]-m[9]*sz:0
  const px=v.x+shiftX*y,py=v.y+shiftY*y
  const fx=dx+(Math.abs(shiftX+m[4])-Math.abs(m[4]))*ry
  const fy=dy+(Math.abs(shiftY+m[5])-Math.abs(m[5]))*ry
  const pad=.14*magnitude()+6/height
  const l=Math.min(v.x-dx,px-fx)-pad,r=Math.max(v.x+dx,px+fx)+pad
  const b=Math.min(v.y-dy,py-fy)-pad,t=Math.max(v.y+dy,py+fy)+pad
  if(r< -1||l>1||t< -1||b>1)return
  // Redondear hacia fuera a píxeles completos, incluyendo el MSAA del borde.
  areas.push([Math.max(0,Math.floor((l+1)*width/2)),Math.max(0,Math.floor((b+1)*height/2)),
              Math.min(width,Math.ceil((r+1)*width/2)),Math.min(height,Math.ceil((t+1)*height/2))])
 }
 function union(){
  const rows=[...new Set(areas.flatMap(a=>[a[1],a[3]]))].sort((a,b)=>a-b)
  areas.sort((a,b)=>a[0]-b[0])
  for(let i=1;i<rows.length;i++){
   const y=rows[i-1],end=rows[i]
   let x=-1,right=-1
   const emit=()=>{
    if(x<0)return
    const l=2*x/width-1,r=2*right/width-1,b=2*y/height-1,t=2*end/height-1
    data.array.set([l,b,1,r,b,1,r,t,1,l,b,1,r,t,1,l,t,1],count*3);count+=6
   }
   for(const a of areas){
    if(a[1]>y||a[3]<end)continue
    if(a[0]>right){emit();x=a[0]}
    right=Math.max(right,a[2])
   }
   emit()
  }
  data.clearUpdateRanges();data.addUpdateRange(0,count*3)
 }
 function magnitude(){return 2/(camera.top-camera.bottom)}
 return function update(boxes,force){
  camera.updateMatrixWorld()
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const c=renderer.domElement
  const reuse=!force&&attrs.preserveDrawingBuffer&&width===c.width&&height===c.height&&prev.equals(clip)
  width=c.width;height=c.height;prev.copy(clip)
  mask.visible=seal.visible=reuse
  renderer.autoClearColor=!reuse
  if(reuse){
   count=0;areas.length=0
   for(const box of last)rect(box)
   for(const box of boxes)rect(box)
   if(areas.length>63){mask.visible=seal.visible=false;renderer.autoClearColor=true;last=boxes;return}
   union()
   geo.setDrawRange(0,count);data.needsUpdate=true
  }
  last=boxes
 }
}

// Acotar el pase de sombras con las cajas de los objetos y su proyección
// completa hasta el suelo. No se descarta un objeto por estar fuera de
// pantalla si su sombra todavía puede entrar en el encuadre.
export function visibilidad(camera,sol,world,groups){
 const bounds=[],view=new T.Matrix4(),v=new T.Vector3(),last=new T.Matrix4()
 const sx=sol.position.x/sol.position.y,sz=sol.position.z/sol.position.y
 world.traverse(o=>{
  if(!o.isMesh||!o.castShadow)return
  const b=new T.Box3().setFromObject(o).expandByScalar(.24)
  const c=b.getCenter(new T.Vector3()),e=b.getSize(new T.Vector3()).multiplyScalar(.5)
  bounds.push([o,c,e])
 })
 function visible(x,y,z,w,h,d){
  const m=view.elements
  v.set(x,y,z).applyMatrix4(view)
  const dx=Math.abs(m[0])*w+Math.abs(m[4])*h+Math.abs(m[8])*d
  const dy=Math.abs(m[1])*w+Math.abs(m[5])*h+Math.abs(m[9])*d
  if(Math.abs(v.x)<=1+dx&&Math.abs(v.y)<=1+dy)return true
  const u=-(m[0]*sx+m[4]+m[8]*sz),t=-(m[1]*sx+m[5]+m[9]*sz)
  const height=Math.max(0,y+h)
  return Math.abs(v.x+height*u*.5)<=1+dx+Math.abs(u)*height*.5 &&
    Math.abs(v.y+height*t*.5)<=1+dy+Math.abs(t)*height*.5
 }
 return ()=>{
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(!last.equals(view)){
   for(const [obj,c,e] of bounds)obj.visible=visible(c.x,c.y,c.z,e.x,e.y,e.z)
   last.copy(view)
  }
  for(const [obj,w,h,d] of groups)obj.visible=visible(obj.position.x,obj.position.y+h,obj.position.z,w,h,d)
 }
}
