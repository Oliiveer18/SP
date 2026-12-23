// Solo para la columna Antes del taller.
// Máster en coordenadas 512 × 1024. R = tinta negra, G = carmín.
export function libertad(c){
 const tone=n=>'rgb('+n+',0,0)'
 const path=(d,fill=0,w=0,stroke=238)=>{
  const p=new Path2D(d)
  if(fill!==null){c.fillStyle=typeof fill==='number'?tone(fill):fill;c.fill(p)}
  if(w){c.lineWidth=w;c.strokeStyle=typeof stroke==='number'?tone(stroke):stroke;c.stroke(p)}
 }
 function circle(x,y,r,n){c.fillStyle=tone(n);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function mirror(fn){c.save();fn();c.translate(512,0);c.scale(-1,1);fn();c.restore()}
 function gradient(x,y,X,Y,...values){
  const g=c.createLinearGradient(x,y,X,Y)
  values.forEach((v,i)=>g.addColorStop(i/(values.length-1),tone(v)));return g
 }
 // Banda de goma. Curva = abombamiento hacia un lado.
 function elastico(x,y0,y1,w,curva){
  const lado=d=>'M'+(x+d)+' '+y0+'Q'+(x+d+2*curva)+' '+((y0+y1)/2)+' '+(x+d)+' '+y1
  c.save();c.lineCap='butt'
  path(lado(0),null,w+9,0)
  path(lado(0),null,w,236)
  path(lado(-w*.2),null,2.6,70);path(lado(w*.16),null,1.8,120)
  c.restore()
 }
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle='black';c.fillRect(0,0,512,1024)
 // Aureola grabada y siete rayos
 for(let i=-40;i<=40;i++){
  c.save();c.translate(256,308);c.rotate(i*.039)
  path('M-2 -143L0 -'+(212+15*Math.cos(i*.9))+'L2 -143Z',i%3?65:114);c.restore()
 }
 path('M229 188L256 12L283 188Z',195,5)
 path('M256 33L256 173L237 176Z',24)
 mirror(()=>{
  for(const [x,y,a,b,h] of [[121,48,171,222,174],[39,134,119,176,223],[27,244,99,150,282]]){
   path('M'+x+' '+y+'L'+a+' '+h+'L'+b+' '+(h-31)+'Z',204,5)
   path('M'+(x+10)+' '+(y+12)+'L'+(a+5)+' '+h+'L'+((a+b)/2)+' '+(h-18)+'Z',18)
  }
  path('M256 191Q102 179 110 340Q49 374 93 456Q39 540 102 600L256 663Z',205)
  for(let i=0;i<8;i++){
   c.save();c.translate(i*8,i*7)
   path('M156 249Q136 302 97 349T100 447Q77 475 69 517',null,4,43);c.restore()
  }
 })
 // Diadema
 path('M104 265Q115 147 256 145Q397 147 408 265L395 285Q256 179 117 285Z',gradient(100,0,410,0,194,44,12,70,181),7)
 path('M111 238Q256 99 401 238M115 263Q256 145 397 263',null,6)
 for(let i=-5;i<=5;i++){
  c.save();c.translate(256+25*i,184+2.06*i*i);c.rotate(i*.13)
  path('M-8 12V-5Q0 -19 8 -5V12Z',232,2);c.restore()
 }
 // El rostro queda detrás de las palmas. Cuatro dedos largos por lado.
 path('M130 263Q122 540 256 536Q390 540 382 263Q256 180 130 263Z',218)
 mirror(()=>{
  path('M66 648Q118 543 106 460L92 348Q90 309 113 316L144 412L229 404Q267 502 200 580L206 650Z',gradient(94,0,234,0,184,18,98,195),5)
  for(const [x,y,dx,dy,w] of [[121,454,105,316,16],[149,438,150,276,19],[183,436,194,249,21],[218,444,235,268,19]]){
   c.save();c.translate(x,y);c.rotate(Math.atan2(dx-x,y-dy))
   const l=Math.hypot(dx-x,y-dy)
   c.scale(w/20,l/180)
   path('M-17 18Q-22 -35 -18 -73Q-23 -87 -18 -97L-16 -160Q-15 -181 0 -182Q17 -183 17 -157L19 -98Q24 -87 19 -72L18 2',gradient(-20,0,20,0,171,45,7,38,142),4,207)
   path('M-11 -144L-10 -164Q0 -178 11 -164L11 -144Q0 -139 -11 -144Z',32,2,142)
   path('M-15 -95Q-4 -87 12 -94M-13 -87Q0 -81 10 -85M-11 -127L6 -124',null,2,118)
   for(let j=0;j<20;j++)path('M-17 '+(-146+j*7)+'l8 3',null,1,132)
   c.restore()
  }
  path('M211 555Q235 504 249 436Q250 398 233 411Q221 443 188 461',gradient(199,0,249,0,48,20,174),4,174)
  for(let i=0;i<4;i++)path('M'+(115+i*31)+' 448q-7 52 16 103',null,4,91)
  for(let j=0;j<16;j++)path('M101 '+(490+j*7)+'l32 28',null,2,138)
 })
 // Billetes abiertos bajo la caída de las lágrimas.
 for(const angle of [-.26,.14,-.07]){
  c.save();c.translate(256,669);c.rotate(angle)
  path('M-169 -65H169V65H-169Z',51,6)
  path('M-158 -55H158V55H-158Z',null,3)
  for(let i=-136;i<150;i+=6)path('M'+i+' -50l-17 99',null,2,111)
  for(const x of [-120,120]){
   circle(x,0,32,175);circle(x,0,27,42)
   c.fillStyle=tone(222);c.textAlign='center';c.font='bold 34px Georgia';c.fillText('$',x,12)
  }
  c.fillStyle=tone(208);c.font='bold 64px Georgia';c.fillText('100',0,21)
  c.restore()
 }
 // Goma elástica del fajo de billetes
 c.save();c.translate(256,669);c.rotate(-.07)
 elastico(74,-80,72,24,5)
 c.restore()
 // Fajo enrollado. Ocupa el dorso completo, de la muñeca a los nudillos.
 c.save();c.translate(256,862);c.rotate(-.045)
 path('M-196 -108Q-60 -131 150 -124L150 124Q-60 131 -196 112Q-238 70 -238 0Q-238 -70 -196 -108Z',gradient(0,-126,0,126,150,26,8,8,40,176),7)
 for(let k=0;k<25;k++){
  const y=-108+k*9,borde=Math.abs(y)/108
  path('M'+(-222+34*borde**3)+' '+y+'Q-60 '+(y*1.13)+' 88 '+(y*1.08),null,1.6,70+80*borde)
 }
 // Papel limpio para la pirámide
 const claro=c.createRadialGradient(-52,0,40,-52,0,112)
 claro.addColorStop(0,'rgba(0,0,0,1)');claro.addColorStop(.72,'rgba(0,0,0,.92)');claro.addColorStop(1,'rgba(0,0,0,0)')
 c.fillStyle=claro;c.fillRect(-164,-108,224,216)
 elastico(-168,-119,119,30,-13)
 // Canto en espiral
 c.beginPath();c.ellipse(150,0,84,124,0,0,2*Math.PI);c.fillStyle=tone(30);c.fill();c.strokeStyle=tone(238);c.lineWidth=7;c.stroke()
 for(let k=1;k<8;k++){
  c.beginPath();c.ellipse(150+k*.8,0,84-k*9.2,124-k*13.6,0,0,2*Math.PI)
  c.fillStyle=tone(k===7?225:24+k*13);c.fill();c.strokeStyle=tone(205);c.lineWidth=3.4;c.stroke()
 }
 // Pirámide truncada con hiladas de piedra y el ojo en la cúspide
 c.save();c.translate(-52,6)
 for(let k=0;k<25;k++){
  c.save();c.translate(0,-54);c.rotate((k-12)*.158)
  path('M-1.8 -40L0 -'+(k%2?51:60)+'L1.8 -40Z',215);c.restore()
 }
 path('M-29 -21H29L76 84H-76Z',26,6)
 path('M29 -21L76 84H40L13 -21Z',150)
 for(let k=1;k<6;k++){
  const y=-21+k*17.5,w=29+k*7.83
  path('M'+-w+' '+y+'H'+w,null,3,225)
  for(let n=-3;n<=3;n++){const x=(n+(k%2?.5:0))*23;if(Math.abs(x)<w-9)path('M'+x+' '+(y-16)+'V'+y,null,2.6,205)}
 }
 path('M0 -91L32 -30H-32Z',0,6)
 path('M-20 -47Q0 -68 20 -47Q0 -31 -20 -47Z',0,4.5)
 circle(0,-48,8,240);circle(2.6,-50.5,2.4,0)
 c.restore()
 c.restore()
 for(const d of ['M215 315C217 363 190 418 203 453S217 514 198 552L202 619Q213 658 200 684','M303 312Q305 368 317 413L305 469Q284 497 299 536L287 604Q294 639 281 654','M194 461Q177 501 186 516L174 570']){
  path(d,null,10,'rgb(100,133,0)');path(d,null,5,'rgb(56,247,0)')
 }
 for(const [x,y] of [[200,682],[281,654],[174,570],[227,705]]){
  c.save();c.translate(x,y);path('M0 -12Q-16 15 0 16Q13 15 0 -12','lime');c.restore()
 }
}
