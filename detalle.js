import * as T from 'three'
export function detalle(a){
 const {B,C,S,V,pole,mesh,group,at,scene,texture,plane,local,steel,coal,bone,tag,wire,floor,contact,shutter,hd,batchParts}=a
 const {sin,cos,PI}=Math,r=hd.r
 const art=(w,h,draw,cut=false)=>new T.MeshBasicMaterial({map:texture(w,h,draw),alphaTest:cut?.4:0})
 const rect=(c,col,...p)=>{c.fillStyle=col;c.fillRect(...p)}
 // Interior en perspectiva, al fondo del marco de acero.
 plane(-7.59,1.92,.261,4.81,3.47,art(1024,736,c=>{
  const g=c.createRadialGradient(432,395,20,440,380,542)
  g.addColorStop(0,'#c57642');g.addColorStop(.58,'#503930');g.addColorStop(1,'#0c171a');rect(c,g,0,0,1024,736)
  for(let i=0;i<42;i++)for(let j=0;j<20;j++)rect(c,'#190f0c77',135+i*18,180+j*18,4,4)
  for(let i=0;i<9;i++){
   let x=323+i*36,y=390+sin(i)*11
   rect(c,'#291e1a',x+5,y,9,65+i*4);rect(c,'#e1ac72',x,y,7,63+i*4)
   c.strokeStyle='#c69260';c.lineWidth=7;c.beginPath();c.arc(x+4,y,10,-.6,3.8);c.stroke()
  }
  for(let j=0;j<4;j++){
   for(let i=0;i<7;i++){
    let h=24+45*r(),x=43+34*i,y=304+j*100-h
    rect(c,['#912d19','#bc8354','#42352a','#1b2826'][i%4],x,y,29,h);rect(c,'#faca8955',x+3,y+3,4,h-4);rect(c,'#e09851',x+8,y-7,13,7)
   }
   rect(c,'#191a19',29,304+j*100,258,14)
  }
  rect(c,'#181917',40,615,945,130);rect(c,'#87331f',331,614,239,119)
  for(let i=0;i<4;i++)rect(c,'#412623',340,638+i*27,218,5)
  rect(c,'#281f1b',311,583,630,33);rect(c,'#cb7641',311,581,630,5)
  rect(c,'#141a18',662,330,268,268)
  c.strokeStyle='#906248';c.lineWidth=7;c.beginPath();c.arc(796,464,121,0,2*PI);c.stroke()
  c.shadowBlur=28;c.shadowColor='#ff913a';rect(c,'#ffe9b2',304,325,293,10)
 }))
 const fan=group(-6.257,1.465,.279,scene),door=group(-7.59,3.65,.311,scene)
 at(fan,()=>{for(let i=0;i<5;i++){let t=i*PI*.4;S(.272*cos(t),.272*sin(t),0,.249,.096,.009,0x87674b).rotation.z=t+.36}S(0,0,0,.105,.105,.012,steel)})
 batchParts(fan)
 let blind,lip
 at(door,()=>{blind=plane(0,-1,0,4.81,1,shutter);lip=B(0,-2,.022,4.7,.095,.082,steel,.016)})
 // Fachadas transformadas por sus vecinos
 const curtains=art(256,256,c=>{
  for(let i=0;i<256;i++){
   const h=Math.abs(i-126);if(h<46)continue
   rect(c,'rgba(200,153,106,.96)',i,0,1,240+6*cos(i*.15))
   rect(c,'rgba(42,23,20,'+(.48+.27*sin(i*.27))+')',i,0,1,248)
  }
  for(let j=0;j<28;j++)rect(c,'#191e20',r()*256,246+r()*10,11,4)
 },true)
 for(const [x,y,z] of [[1.96,4.48,-10.65],[9.13,7.31,-10.65],[4.35,10.14,-10.65],[-9.64,7.31,-7.2],[-2.47,10.14,-7.2]])plane(x,y,z+.155,1.3,1.48,curtains)
 const tv=art(128,128,c=>{for(let j=0;j<128;j++)rect(c,j%3?'#98c6ce':'#6e9ead',0,j,128,1)})
 at(scene,()=>plane(9.13,7.31,-10.502,1.29,1.45,tv))
 local(1.95,6.03,-10.16,0,()=>{
  B(0,0,0,2.84,.22,1.44,0x877363,.04)
  for(let x of [-1.25,1.25])C(x,1.09,.56,.052,2.23,0x734333)
  for(let i=0;i<16;i++)B(-1.35+i*.18,2.29,.01,.183,.09,1.59,i%3?0x395453:0x705644).rotation.x=.15
  for(let j=0;j<4;j++)for(let i=0;i<6-(j>2?2:0);i++)B(-1.19+i*.455+.075*(j%2),.23+j*.183,.55,.44,.173,.19,[0x9b543d,0x95573d,0x774537][(i+j)%3],.012)
 })
 for(let i=0;i<9;i++)if(i!==3&&i!==5)B(4.34,5.09-i*.145,-10.395,1.4,.11,.08,0x375050).rotation.z=i===4?-.24:.01
 for(let x of [2.91,10.21]){
  C(x,5.47,-10.36,.063,10.71,0x675246)
  for(let y of [1.32,4.1,7.03,9.96])C(x,y,-10.36,.088,.137,0x8c4c30)
 }
 wire(V(2.98,7,-9.6),V(10.21,6.67,-9.6),.54)
 for(let x of [2.98,10.21])pole(V(x,6.7,-10.47),V(x,x<3?7:6.67,-9.6),.028,steel)
 for(let i=0;i<8;i++){
  const t=.084+i*.119,y=7-.33*t-2.16*t*(1-t),x=2.98+t*7.23,h=[.78,.53,1.14,.86][i%4],col=[0x94432e,0x253a42,0xcab899,0x40655f,0xdbcab0][i%5]
  local(x,y,-9.6,.09*sin(i),()=>{
   for(let j=0;j<8;j++){let l=h*(1+.04*cos(j*2+i));if(i%4===1&&(j===3||j===4))l*=.49
    B((j-3.5)*.084,-l/2,.031*sin(j*1.6),.09,l,.041,col).rotation.x=-.106}
   for(let s of [-1,1]){B(s*.253,-.02,0,.046,.138,.059,bone);if(i%4===0)B(s*.39,-.159,.022,.21,.27,.055,col).rotation.z=s*.37}
  })
 }
 // Cartel serigrafiado de la bebida local y firma pintada a brocha.
 const ascua=art(384,768,c=>{
  rect(c,'#af361b',0,0,384,768);c.fillStyle='#ffae4e';c.beginPath();c.arc(192,295,150,0,7);c.fill()
  for(let j=0;j<7;j++)rect(c,'#af361b',0,292+j*23,384,4+j*2)
  c.translate(192,390);c.rotate(-.16);c.textAlign='center';c.font='italic 1000 118px Arial';c.fillStyle='#14292b';c.fillText('ASCUA',4,8,363);c.fillStyle='#ffe2ad';c.fillText('ASCUA',0,0,363)
  c.font='900 22px Arial';c.fillText('NARANJA  •  SAL MARINA',0,51);c.rotate(.16);tag(c,0,232,.31);c.resetTransform();hd.erosion(c,384,768,99)
 })
 B(-11.46,1.21,.037,1.16,2.09,.88,steel,.073);plane(-11.59,1.26,.49,.797,1.82,ascua)
 for(let i=0;i<6;i++)B(-11.052,1.76-i*.132,.493,.152,.083,.045,i===0?0xe09040:0x666456,.009)
 B(-11.45,.446,.519,.73,.208,.08,coal,.022);contact(-11.46,.39,1.94,1.6)
 const ink=art(768,392,c=>{
  c.lineCap='round';c.lineJoin='round'
  for(let [dx,dy,col] of [[8,12,'#201e1c'],[0,0,'#efd2a1']]){
   c.save();c.translate(dx,dy);c.strokeStyle=col;c.lineWidth=14
   c.stroke(new Path2D('M45 170 Q320 9 134 125 L73 276 246 180 M251 96 L179 275 348 137 280 266 M372 266 L452 84 463 248 572 60 M469 225 L672 79 560 262 M506 177 L684 143 M82 329 Q340 243 728 263 L512 309'));c.restore()
  }
  for(let i=0;i<14;i++)rect(c,'#edc290',65+r()*613,272+r()*33,2,6+r()*43)
 },true)
 local(.036,0,-4.78,PI/2,()=>plane(0,2.12,0,2.95,1.54,ink))
 const patch=art(768,384,c=>{
  c.fillStyle='#29292a';c.beginPath()
  for(let i=0;i<110;i++){let t=i*PI/55;c.lineTo(384+(313+43*r())*cos(t),189+(138+31*r())*sin(t))}c.closePath();c.fill();c.clip()
  for(let i=0;i<11500;i++)rect(c,r()>.36?'#414143':'#191a1b',r()*768,r()*384,1+r()*4,2)
  c.strokeStyle='#161719';c.lineWidth=4;c.stroke(new Path2D('M107 53L197 124 169 143 282 208 304 273 427 309 M282 208L380 187 429 198 441 180'))
 },true)
 floor(.27,.011,5.79,3.93,1.82,patch).rotation.z=.15
 for(let x of [-8.13,-2.61,4.06,9.71])for(let i=0;i<4;i++)B(x+i*.036,.182,3.411+i*.036,.018,.005,.071,0x4d4640).rotation.y=-.67+i*.13
 const shrubs=[[-10.56,1.52],[-.16,-1.23],[10.61,-8.51],[10.54,-8.04],[.79,-7.67],[6.79,.58]]
 for(const [x,z] of shrubs){
  contact(x,z,1.4,.85,.19)
  for(let i=0;i<34;i++){
   let f=i*2.4,l=.12+r()*.46,h=.1+r()*.54,dx=x+r()*.32-.16,dz=z+.29*r()-.15
   const g=new T.BufferGeometry(),p=[]
   for(let [t,w] of [[0,0],[.57,-.075],[1,0],[.57,.075]])p.push(dx+cos(f)*l*t-w*sin(f),.162+h*t*(1.72-.72*t),dz+sin(f)*l*t+w*cos(f))
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals()
   const leaf=mesh(g,[0x485c36,0x354c36,0x8c773f,0x51683a][i%4],0,0,0)
   leaf.material.side=T.DoubleSide;leaf.userData.wind=[0,.17,.48,.17]
  }
 }
 const cat=group(0,5.165,-.026,scene),legs=[],fur=0x291e1a
 at(cat,()=>{
  S(0,.277,0,.309,.134,.112,fur);S(.26,.401,0,.132,.122,.115,fur)
  S(.345,.367,0,.063,.057,.086,bone)
  for(const s of [-1,1]){C(.246,.506,.078*s,.061,.14,fur,5,.005);S(.357,.42,.072*s,.014,.017,.013,0xffcb64)}
  let last=V(-.23,.29,0)
  for(let i=1;i<=9;i++){let p=V(-.23-.37*sin(i*.27),.29+i*.059,.035*sin(i*.46));pole(last,p,.027,fur);last=p}
 })
 batchParts(cat)
 for(let i=0;i<4;i++){let leg=group(i<2?.189:-.186,.234,i%2?.066:-.066,cat);legs.push(leg);at(leg,()=>{S(0,-.106,0,.042,.127,.039,fur);S(.022,-.212,0,.053,.025,.039,bone)});batchParts(leg)}
 const paper=group(0,0,0,scene)
 at(paper,()=>{B(0,0,0,.158,.006,.219,bone);B(.106,.016,0,.064,.006,.219,bone).rotation.z=.51})
 batchParts(paper)
 function ease(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
 let prev=0
 return function life(t,boxes){
  const u=(t+6)%32,h=2.93-1.88*(ease(u/4)-ease((u-22)/4))
  blind.scale.y=h;blind.position.y=-h*.5;shutter.map.repeat.y=h/2.934;shutter.map.offset.y=1-h/2.934;lip.position.y=-h
  if(h!==prev)boxes.push([-7.59,2.1,.33,2.52,1.68,.17,false])
  prev=h;fan.rotation.z=t*4.73
  if(h<2.8)boxes.push([-6.26,1.46,.28,.59,.6,.05,false])
  tv.color.setScalar(.52+.091*sin(t*3.86)+.14*sin(Math.floor(t*2.8)*1.76))
  boxes.push([9.13,7.31,-10.5,.7,.83,.08,false])
  const phase=t%36,q=phase%18,d=phase<18?1:-1
  cat.position.x=-5.35+d*(8.17*ease(q/13)-4.085);cat.rotation.y=(d===1?0:PI)+PI*ease((q-16)/2)
  legs.forEach((leg,i)=>leg.rotation.z=.55*sin(cat.position.x*10+([0,3.14,3.14,0][i]))*Math.min(1,Math.max(0,13-q),q))
  boxes.push([cat.position.x,5.61,0,.81,.51,.73])
  const v=(t%17)/17
  paper.position.set(-15+30*v,.305+.27*Math.pow(sin(t*1.52),6),2.56+.38*sin(t*1.3));paper.rotation.set(.65*sin(t*3),t*1.21,.61*cos(t*3.2))
  boxes.push([paper.position.x,.49,paper.position.z,.28,.46,.28])
  for(const [x,z] of shrubs)boxes.push([x,.53,z,.9,.52,.87])
 }
}
