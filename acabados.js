import * as T from 'three'

// Los mapas se generan una sola vez. La semilla es independiente de la distribución del barrio.
export function acabados(){
 let seed=137
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function lienzo(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h);return c
 }
 function mapa(c){
  let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 // Canales de grano y poros a varias escalas, con bordes periódicos.
 const relieve=mapa(lienzo(512,512,(c,w,h)=>{
  c.fillStyle='#999';c.fillRect(0,0,w,h)
  for(const [size,weight] of [[6,.45],[16,.32],[42,.23],[96,.23],[256,.32],[512,.39]]){
   const f=lienzo(size,size,ctx=>{
    const im=ctx.createImageData(size,size)
    for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=r()*255;im.data[i+3]=255}
    ctx.putImageData(im,0,0)
   })
   c.globalAlpha=weight;c.drawImage(f,0,0,w,h)
  }
  c.globalAlpha=1
  for(let i=0;i<3400;i++){c.fillStyle=i%3?'#1a1b1c66':'#e5e3d980';c.fillRect(r()*w,r()*h,r()*2.2,r()*1.7)}
 }))
 const cielo=new T.CubeTexture(Array.from({length:6},(_,i)=>lienzo(256,256,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  for(let [t,col] of [[0,'#527ba2'],[.28,'#96b8c5'],[.46,'#ffb779'],[.51,'#513d36'],[1,'#141c27']])grad.addColorStop(t,col)
  c.fillStyle=i===2?'#789db9':i===3?'#211e1a':grad;c.fillRect(0,0,w,h)
  if(i===2||i===3)return
  for(let x=0;x<w;){
   const l=17+r()*40,y=42+r()*79;c.fillStyle=r()<.5?'#182a36':'#373536';c.fillRect(x,y,l,131-y)
   for(let j=x+3;j<x+l-3;j+=6)for(let k=y+4;k<130;k+=9){c.fillStyle=r()>.81?'#f8b263':'#344555';c.fillRect(j,k,3,5)}
   x+=l+3
  }
  c.fillStyle='#ffcf91';if(i===0)c.fillRect(174,30,7,88)
 })))
 cielo.colorSpace=T.SRGBColorSpace;cielo.needsUpdate=true
 function acabado(col,tipo){
  const [specular,shininess,reflectivity]={
   vidrio:[0xcedce8,88,.34],pintura:[0xffead5,53,.085],acero:[0x847767,27,.095]
  }[tipo]
  const m=new T.MeshPhongMaterial({color:col,specular,shininess,reflectivity,envMap:cielo,combine:T.MixOperation})
  m.name=tipo;return m
 }
 function poros(material,escala,intensidad){
  material.customProgramCacheKey=()=> 'grano'+escala+'-'+intensidad
  material.onBeforeCompile=shader=>{
   shader.uniforms.poros={value:relieve}
   shader.vertexShader='varying vec2 plano;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 axis=abs(normal);
   plano=(axis.y>.65 ? position.xz : (axis.x>.65 ? position.zy : position.xy))*${escala.toFixed(3)};`)
   shader.fragmentShader='varying vec2 plano; uniform sampler2D poros;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float grit=texture2D(poros,plano).r-.5;
    float stains=texture2D(poros,plano*.26).r-.5;
    diffuseColor.rgb*=max(.41,1.+(grit+.78*stains)*${intensidad.toFixed(3)});`)
  }
  return material
 }
 function rugoso(t,scale=.35,power=1){
  const m=new T.MeshLambertMaterial({map:t})
  return poros(m,scale,power)
 }
 function superficie(t,repeat,depth,shine){
  const b=relieve.clone();b.repeat.set(repeat,repeat);b.needsUpdate=true
  return new T.MeshPhongMaterial({map:t,bumpMap:b,bumpScale:depth,specular:shine,shininess:13})
 }
 const sombraMapa=mapa(lienzo(128,128,c=>{
   const g=c.createRadialGradient(64,64,1,64,64,64)
   g.addColorStop(0,'#110e18');g.addColorStop(.4,'#0e1221ad');g.addColorStop(1,'#11101d00');c.fillStyle=g;c.fillRect(0,0,128,128)
  }))
 function sombra(x,z,w,d,y,opacidad=.7){
  const mat=new T.MeshBasicMaterial({transparent:true,map:sombraMapa,opacity:opacidad,depthWrite:false})
  const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);return m
 }
 function erosion(c,w,h,n,wear=1){
  c.save();c.globalAlpha=wear
  for(let i=0;i<n;i++){
   let x=r()*w,y=r()*h,size=4+r()*42
   const g=c.createRadialGradient(x,y,0,x,y,size)
   g.addColorStop(0,i%3?'#100e163a':'#ffe6c130');g.addColorStop(1,'#19182100')
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
   if(i%5===0){
    c.strokeStyle='#15192477';c.lineWidth=.55+r()*.96;c.beginPath();c.moveTo(x,y)
    for(let j=0;j<8;j++)c.lineTo(x+=r()*10-4,y+=r()*9);c.stroke()
   }
  }
  for(let j=0;j<8900;j++){c.fillStyle=r()>.42?'#222b3261':'#c3ab8d47';c.fillRect(r()*w,r()*h,r()*3,r()*1.6)}
  c.restore()
 }
 return {acabado,poros,rugoso,superficie,sombra,erosion,r}
}
