// Máster en coordenadas 512 × 1024. R = tinta negra, G = carmín.
// espejo: solo voltea los textos, para que se lean bien al reflejar el dibujo en el brazo derecho.
export function libertad(c,espejo=false){
 const texto=(t,x,y)=>{c.save();c.translate(x,y);if(espejo)c.scale(-1,1);c.fillText(t,0,0);c.restore()}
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
 // Sombreado ahumado del dorso. Rodea el fajo y se deshace antes de los dedos.
 let semilla=1307
 const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647}
 const humo=(x,y,r,a)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba(215,0,0,'+a+')');g.addColorStop(.55,'rgba(205,0,0,'+a*.55+')');g.addColorStop(1,'rgba(200,0,0,0)')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.save();c.beginPath();c.rect(0,722,512,302);c.clip()
 // Solo en los costados y la muñeca. Los nudillos llevan remates.
 for(let k=0;k<210;k++){
  const ang=azar()*Math.PI*2,x=256+222*Math.cos(ang),y=836+100*Math.sin(ang),r=22+20*azar(),a=.2+.2*azar()
  if(y<905)humo(x+12*(azar()-.5),y,r,a)
 }
 for(let k=0;k<3000;k++){
  const ang=azar()*Math.PI*2,d=azar()**2.4,y=836+(97+30*d)*Math.sin(ang)
  if(y<915)circle(256+(216+44*d)*Math.cos(ang),y,.45+.5*azar(),120+70*azar())
 }
 // Remates de los nudillos, como las colas de un rótulo. Arcos amplios de piel entre pocas puntas curvas.
 // Gris sombreado: oscuro donde nacen del fajo y cada vez más suave hacia la punta.
 const tinta=c.createLinearGradient(0,928,0,1012)
 tinta.addColorStop(0,tone(205));tinta.addColorStop(.28,tone(146));tinta.addColorStop(.62,tone(102));tinta.addColorStop(1,tone(52))
 const puntas=[[60,983,15],[137,970,8],[196,990,17],[304,991,17],[352,968,7],[441,985,14]]
 const arcos=[[98,951],[163,952],[247,954],[330,953],[392,950],[478,941]]
 let borde='M58 878Q12 902 12 942Q22 951 34 955'
 puntas.forEach(([x,y,g],k)=>{
  const [ax,ay]=arcos[k],px=k?arcos[k-1][0]:34,py=k?arcos[k-1][1]:955
  // Entra larga y curva por un lado, vuelve ceñida por el otro.
  borde+='C'+(px+(x-px)*.5)+' '+(py+1)+' '+(x-g)+' '+(py+(y-py)*.42)+' '+x+' '+y
   +'C'+(x-g*.35)+' '+(ay+(y-ay)*.45)+' '+(x+(ax-x)*.3)+' '+(ay+1)+' '+ax+' '+ay
 })
 // Cola larga y fina sobre el dedo corazón, con una compañera en el anular
 path('M178 952C190 972 187 987 197 998C203 1005 204 1012 201 1021C207 1011 208 1003 202 995C194 984 200 970 200 952Z',tinta)
 path('M292 953C303 972 299 984 307 994C311 1000 311 1004 309 1010C314 1002 315 997 311 990C305 980 310 968 309 953Z',tinta)
 // Trazos sueltos que siguen la curva
 for(const [x,y,X,Y,g] of [[82,951,88,971,5],[226,953,231,977,6],[262,954,268,970,5],[404,948,411,969,5],[458,944,463,966,4]])
  path('M'+(x-2)+' '+y+'Q'+(X-g)+' '+((y+Y)/2)+' '+X+' '+Y+'Q'+(X-g+3)+' '+((y+Y)/2)+' '+(x+3)+' '+y+'Z',tinta)
 const remate=borde+'Q504 908 458 878L440 900H70Z'
 for(const [w,a] of [[15,.07],[10,.1],[5.5,.16]])path(remate,null,w,'rgba(150,0,0,'+a+')')
 path(remate,tinta)
 // Trama fina de aguja, más cerrada junto al fajo
 c.save();c.clip(new Path2D(remate))
 for(let k=0;k<620;k++){
  const x=512*azar(),y=934+58*azar()**2.2,l=5+9*azar()
  path('M'+x+' '+y+'q1 '+l*.5+' 3 '+l,null,.8,'rgba('+(azar()>.3?215:30)+',0,0,.24)')
 }
 c.restore()
 c.restore()
 // Billetes abiertos bajo la caída de las lágrimas.
 for(const angle of [-.26,.14,-.07]){
  c.save();c.translate(256,669);c.rotate(angle)
  path('M-169 -65H169V65H-169Z',51,6)
  path('M-158 -55H158V55H-158Z',null,3)
  for(let i=-136;i<150;i+=6)path('M'+i+' -50l-17 99',null,2,111)
  for(const x of [-120,120]){
   circle(x,0,32,175);circle(x,0,27,42)
   c.fillStyle=tone(222);c.textAlign='center';c.font='bold 34px Georgia';texto('$',x,12)
  }
  c.fillStyle=tone(208);c.font='bold 64px Georgia';texto('100',0,21)
  c.restore()
 }
 // Goma elástica del fajo de billetes
 c.save();c.translate(256,669);c.rotate(-.07)
 elastico(74,-80,72,24,5)
 c.restore()
 // Fajo enrollado. Ocupa el dorso completo, de la muñeca a los nudillos.
 c.save();c.translate(256,836);c.rotate(-.045);c.scale(.94,.81)
 const cuerpo='M-196 -108Q-60 -131 150 -124L150 124Q-60 131 -196 112Q-238 70 -238 0Q-238 -70 -196 -108Z'
 path(cuerpo,gradient(0,-126,0,126,190,64,16,10,74,205),7)
 c.save();c.clip(new Path2D(cuerpo))
 // Grabado del papel
 for(let k=0;k<41;k++){
  const y=-112+k*5.6,borde=Math.abs(y)/112
  path('M'+(-222+34*borde**3)+' '+y+'Q-60 '+(y*1.13)+' 88 '+(y*1.08),null,1.5,74+100*borde)
 }
 // Roseta de billete detrás de la pirámide
 const claro=c.createRadialGradient(-50,0,20,-50,0,118)
 claro.addColorStop(0,'rgba(0,0,0,1)');claro.addColorStop(.8,'rgba(0,0,0,.94)');claro.addColorStop(1,'rgba(0,0,0,0)')
 c.fillStyle=claro;c.fillRect(-168,-118,236,236)
 for(const [r,o] of [[101,9],[93,8],[85,7]])for(let f=0;f<4;f++){
  c.beginPath()
  for(let k=0;k<=240;k++){
   const w=k*Math.PI/120,q=r+o*Math.sin(16*w+f*Math.PI/2)
   c[k?'lineTo':'moveTo'](-50+q*.98*Math.cos(w),q*1.08*Math.sin(w))
  }
  c.lineWidth=1.7;c.strokeStyle=tone(178);c.stroke()
 }
 // Sombra blanda junto al canto y la goma
 const sombra=(x0,x1,a)=>{
  const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(225,0,0,'+a+')');g.addColorStop(1,'rgba(225,0,0,0)')
  c.fillStyle=g;c.fillRect(x0>x1?x1:x0,-130,x0>x1?200:Math.abs(x1-x0),260)
 }
 sombra(92,42,.85);sombra(-150,-128,.6);sombra(-240,-196,.8)
 // Volutas de grabado en las esquinas
 for(const [x,y,sx,sy] of [[-140,-88,1,1],[-140,88,1,-1],[52,-92,-1,1],[52,92,-1,-1]]){
  c.save();c.translate(x,y);c.scale(sx,sy)
  path('M-6 34Q-12 -10 26 -15Q50 -16 46 2Q42 14 31 9Q25 3 33 -1',null,5.5,0)
  path('M-6 34Q-12 -10 26 -15Q50 -16 46 2Q42 14 31 9Q25 3 33 -1',null,3.2,226)
  path('M-4 14Q14 14 14 0Q2 -4 -4 14ZM8 -8Q20 6 30 -6Q20 -14 8 -8Z',200)
  c.restore()
 }
 c.restore()
 // Capas curvas de papel en el extremo
 for(let k=0;k<5;k++)path('M'+(-200+k*5)+' '+(-104+k)+'Q'+(-246+k*11)+' 0 '+(-200+k*5)+' '+(106-k),null,k%2?4.5:2.4,k%2?0:205)
 elastico(-164,-119,119,30,-13)
 // Canto en espiral, con capas desiguales y sombra de media luna
 c.beginPath();c.ellipse(150,0,84,124,0,0,2*Math.PI);c.fillStyle=tone(26);c.fill();c.strokeStyle=tone(238);c.lineWidth=7;c.stroke()
 for(let k=1;k<15;k++){
  const grosor=k%3===0?4.6:2
  c.beginPath();c.ellipse(150+k*.6+(k%4)*.7,0,84-k*4.7,124-k*7,.012*(k%3),0,2*Math.PI)
  c.fillStyle=gradient(90,-90,205,90,k%3?18+k*7:0,60+k*10);c.fill();c.strokeStyle=tone(k%3===0?228:165);c.lineWidth=grosor;c.stroke()
 }
 for(let k=0;k<54;k++){
  // Rayado corto de sombra en la mitad inferior derecha
  const w=-.35+k*.041,r=.62+.3*((k*7)%5)/5
  const x=150+84*Math.cos(w),y=124*Math.sin(w)
  path('M'+(150+(x-150)*.97)+' '+y*.97+'L'+(150+(x-150)*r)+' '+y*r,null,1.8,196)
 }
 c.beginPath();c.ellipse(157,0,17,28,0,0,2*Math.PI);c.fillStyle=tone(238);c.fill()
 c.beginPath();c.ellipse(157,0,20,32,0,0,2*Math.PI);c.strokeStyle=tone(0);c.lineWidth=3;c.stroke()
 // Pirámide truncada con hiladas de piedra y el ojo en la cúspide
 c.save();c.translate(-50,7);c.scale(.86,.9)
 for(let k=0;k<25;k++){
  c.save();c.translate(0,-54);c.rotate((k-12)*.158)
  path('M-1.8 -40L0 -'+(k%2?49:57)+'L1.8 -40Z',225);c.restore()
 }
 path('M-29 -21H29L76 84H-76Z',gradient(-76,0,76,0,6,30,70),7)
 path('M29 -21L76 84H40L13 -21Z',172)
 for(let k=1;k<6;k++){
  const y=-21+k*17.5,w=29+k*7.83
  path('M'+-w+' '+y+'H'+w,null,3,228)
  for(let n=-3;n<=3;n++){const x=(n+(k%2?.5:0))*23;if(Math.abs(x)<w-9)path('M'+x+' '+(y-16)+'V'+y,null,2.6,212)}
 }
 path('M0 -91L32 -30H-32Z',0,7)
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
