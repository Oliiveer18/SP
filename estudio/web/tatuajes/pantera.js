export function pantera(c){
 c.fillStyle='black';c.fillRect(0,0,512,1024)
 const p=(d,n=224,w=0)=>{
  const path=new Path2D(d)
  c.fillStyle=c.strokeStyle='rgb('+n+',0,0)'
  if(w){c.lineWidth=w;c.stroke(path)}else c.fill(path)
 }
 function pair(f){c.save();f();c.translate(512,0);c.scale(-1,1);f();c.restore()}
 c.lineJoin='round';c.lineCap='round'
 // Sol y hojas de palma enmarcando el felino
 for(let i=0;i<42;i++){
  c.save();c.translate(256,351);c.rotate(i*Math.PI/21)
  p('M-9 -136L0 -'+(i%2?184:218)+'L9 -136Z',170);c.restore()
 }
 pair(()=>{
  p('M251 825Q93 740 70 479Q96 650 251 803Z')
  for(let i=0;i<5;i++){
   c.save();c.translate(96+i*i*5,612+i*41);c.rotate(-i*.17)
   p('M0 0Q-72 -26 -60 -111Q-36 -51 0 -43Z',190)
   c.restore()
  }
  p('M147 351Q39 204 117 205Q166 207 189 260L256 234V687Q186 676 167 558L82 443L128 430L84 399Z')
  p('M125 286Q88 205 152 249L136 250Z',16)
  p('M103 403L179 309L243 360L223 389Q152 336 103 403Z',12)
  p('M145 369L217 399Q173 430 145 369Z',0)
  p('M176 378L194 386L186 405Z')
  p('M122 423L173 412L119 454L158 446L164 493Z',34)
  p('M159 454Q177 405 238 453L253 486Q190 532 159 454Z',4)
  for(let i=0;i<3;i++)p('M191 '+(450+i*11)+'Q114 '+(427+i*21)+' 62 '+(452+i*36),18,4)
  p('M190 501Q202 555 224 569L218 509Z',0)
  p('M212 623L221 568L233 611Z',0)
  p('M163 525Q170 648 249 669L243 650Z',16)
 })
 p('M212 430Q256 398 300 430L256 477Z',235)
 p('M229 430Q256 416 283 430L260 432Z',38)
 p('M226 574Q256 542 286 574L275 612Q256 641 237 612Z',52)
 p('M256 565V597',196,5)
 p('M256 736L286 798L256 896L226 798Z')
 p('M256 760L269 796L256 845Z',16)
}
export function aplicarPantera(T,arm,hand){
 const layer=(hand||arm).children.find(m=>m.isSkinnedMesh)
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=1024
 pantera(canvas.getContext('2d'))
 const tex=new T.CanvasTexture(canvas);tex.anisotropy=4
 const pos=layer.geometry.attributes.position,arr=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  arr.push(.5-(Math.atan2(z,x)-.41)/3.12,(pos.getY(i)+(hand?-.068:1.45))/.85,T.MathUtils.smoothstep(x+.43*z,-.02,.054))
 }
 layer.geometry.setAttribute('panteraUV',new T.Float32BufferAttribute(arr,3))
 const mat=layer.material=layer.material.clone()
 const amount={value:1}
 arm.userData.tintaNico=on=>amount.value=on?1:0
 mat.customProgramCacheKey=()=> 'pantera13'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.panther={value:tex};shader.uniforms.opacity13=amount
  shader.vertexShader='attribute vec3 panteraUV; varying vec3 vInk;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvInk=panteraUV;')
  shader.fragmentShader='uniform sampler2D panther; uniform float opacity13; varying vec3 vInk;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float density=texture2D(panther,vInk.xy).r;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.013,.017),opacity13*vInk.z*(.81*density+.14*texture2D(panther,vInk.xy,2.1).r));`)
 }
}
