// La Ribera — cerámica de azahar, madera pintada y reloj de la esquina.
export function palma({T,B,C,S,V,mesh,local,texture,pole,soft,pi}){
 const lime=0xffefc7,azure=0x087778,deep=0x103e44,honey=0xf6a323,brass=0xd89542,orange=0xe75425,clay=0xac4229
 let seed=341
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function panel(x,y,z,w,h,tex,light=false){
 const mat=light?new T.MeshBasicMaterial({map:tex}):new T.MeshLambertMaterial({map:tex})
 const m=mesh(new T.PlaneGeometry(w,h),mat,x,y,z);m.castShadow=false;return m
 }
 function ring(x,y,z,r,d,col){
 return mesh(new T.TorusGeometry(r,d,6,36),col,x,y,z)
 }
 function disc(x,y,z,r,h,c){const m=C(x,y,z,r,h,c,32);m.rotation.x=pi/2;return m}
 function stroke(points,r,c){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),16,r,6,false),c,0,0,0)}
 const tile=texture(256,256,c=>{
 c.fillStyle='#ffedc8';c.fillRect(0,0,256,256);c.translate(128,128)
 for(let j=0;j<4;j++){
 c.rotate(pi/2);c.fillStyle='#105061';c.beginPath();c.moveTo(0,-122);c.bezierCurveTo(108,-92,2,-44,0,-12);c.bezierCurveTo(-2,-44,-108,-92,0,-122);c.fill()
 c.fillStyle='#31a7a0';c.beginPath();c.ellipse(86,86,59,25,pi/4,0,pi*2);c.fill()
 c.fillStyle='#ffb032';c.beginPath();c.arc(119,119,29,0,2*pi);c.fill()
 }
 c.fillStyle='#e9662b';c.beginPath();c.arc(0,0,26,0,pi*2);c.fill()
 c.strokeStyle='#c8ad83';c.lineWidth=7;c.strokeRect(-128,-128,256,256)
 })
 function border(x,y,z,w,h,n){
 const t=tile.clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,Math.max(1,Math.round(h*n/w)));t.needsUpdate=true
 panel(x,y,z,w,h,t)
 }
 const plaster=texture(1024,768,c=>{
 const g=c.createLinearGradient(0,0,0,768)
 for(let [v,k] of [[0,'#aa5134'],[.11,'#eb8652'],[.39,'#ffb670'],[.52,'#ba603f'],[.6,'#ffd899'],[1,'#da825a']])g.addColorStop(v,k)
 c.fillStyle=g;c.fillRect(0,0,1024,768)
 for(let i=0;i<47000;i++){c.fillStyle=i%2?'#8642261c':'#fffad624';c.fillRect(rand()*1024,rand()*768,rand()*4,rand()*3)}
 })
 const logo=texture(1536,256,c=>{
 c.fillStyle='#093f42';c.fillRect(0,0,1536,256)
 c.strokeStyle='#efb457';c.lineWidth=6;c.strokeRect(12,12,1512,232)
 c.textAlign='center';c.fillStyle='#ffedbd';c.font='italic 900 182px Georgia, serif';c.fillText('Café Palma',768,184,1070)
 for(let x of [136,1400]){
 c.save();c.translate(x,133)
 c.fillStyle='#f6a125';c.beginPath();c.arc(0,14,62,0,2*pi);c.fill()
 c.fillStyle='#ffdb75';c.beginPath();c.arc(-18,-5,15,0,pi*2);c.fill()
 c.fillStyle='#72b894';c.beginPath();c.ellipse(32,-55,42,18,-.46,0,2*pi);c.fill();c.restore()
 }
 })
 const windowArt=texture(768,512,c=>{
 let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#15222d');g.addColorStop(.64,'#77402e');g.addColorStop(1,'#241925');c.fillStyle=g;c.fillRect(0,0,768,512)
 for(let i=0;i<3;i++){
 let y=172+94*i
 c.fillStyle='#2a1e21';c.fillRect(0,y,768,14)
 for(let j=0;j<18;j++){
 let x=j*43,h=rand()*39+22;c.fillStyle=['#a96336','#e9c078','#5f9388','#462924'][Math.floor(rand()*4)]
 c.fillRect(x,y-h,26,h);c.fillRect(x+8,y-h-12,10,14);c.fillStyle='#f7d8a7aa';c.fillRect(x+2,y-h*.72,21,h*.44)
 }}
 for(let x of [176,592]){
 let r=c.createRadialGradient(x,100,5,x,100,154);r.addColorStop(0,'#fff6b8');r.addColorStop(1,'#ff933000');c.fillStyle=r;c.fillRect(x-160,0,320,280)
 c.fillStyle='#ffd474';c.fillRect(x-3,0,6,94);c.beginPath();c.arc(x,106,38,pi,2*pi);c.fill()
 }
 c.fillStyle='#d18847';c.fillRect(0,401,768,20)
 c.transform(1,0,-.52,1,0,0);c.fillStyle='#d8ffff21';for(let x of [126,242,723])c.fillRect(x,0,x===242?21:88,512)
 })
 function arch(x,y,r,base,col){
 const shape=new T.Shape()
 shape.moveTo(-r,base-y);shape.lineTo(-r,0);shape.absarc(0,0,r,pi,0,true);shape.lineTo(r,base-y);shape.closePath()
 mesh(new T.ShapeGeometry(shape,18),deep,x,y,.069)
 for(let s of [-1,1])B(x+r*s,(y+base)/2,.135,.138,y-base,.22,col,.024)
 const a=new T.TorusGeometry(r,.085,8,32,pi);mesh(a,col,x,y,.14)
 B(x,y,.147,r*2,.084,.085,col)
 for(let i=1;i<6;i++)pole(V(x,y,.151),V(x+r*Math.cos(i*pi/6),y+r*Math.sin(i*pi/6),.151),.021,brass)
 B(x,y+r,.151,.22,.266,.18,lime,.024)
 }
 function orangeTree(x,y,z,n){
 for(let j=0;j<n;j++){
 let a=j*2.39,b=.1+rand()*.28,px=x+Math.sin(a)*b,py=y+rand()*.52,pz=z+Math.cos(a)*b*.58
 let l=S(px,py,pz,.171,.098,.115,[0x225d40,0x467c32,0x6a992f][j%3]);l.rotation.z=a
 if(j%3===0)S(px,py-.064,pz+.106,.092,.098,.092,j%2?honey:orange)
 }}
 function balcony(x){
 arch(x,5.58,.73,4.14,lime)
 for(let s of [-1,1]){
 B(x+s*.36,4.88,.113,.616,1.31,.048,0x245860)
 B(x+s*.347,4.89,.16,.03,1.31,.035,brass)
 local(x+s*.86,4.94,.14,s*.29,()=>{
 B(s*.197,0,0,.444,1.535,.087,azure)
 for(let k=0;k<11;k++)B(s*.197,-.647+k*.124,.063,.364,.062,.047,deep).rotation.x=.29
 })
 }
 B(x,4.045,.379,2.77,.16,.978,lime,.048)
 for(let s of [-1,1]){B(x+1.23*s,4.52,.46,.046,.83,.76,deep);B(x+s*.944,3.911,.32,.151,.196,.48,brass)}
 for(let i=-4;i<=4;i++){
 let a=x+i*.27
 B(a,4.494,.863,.029,.768,.031,deep)
 ring(a,4.52,.879,.128,.018,deep)
 }
 for(let h of [4.191,4.81,4.91])B(x,h,.86,2.54,.048,.057,h===4.91?brass:deep)
 B(x-.59,4.415,.971,.96,.255,.226,clay,.033)
 orangeTree(x-.59,4.47,1.019,24)
 }
 function display(x,w){
 B(x,1.61,.083,w,2.83,.195,deep)
 panel(x,1.802,.191,w-.172,1.893,windowArt,true)
 for(let s of [-1,1])B(x+s*w*.343,1.68,.22,.071,2.55,.09,azure)
 B(x,.883,.254,w,.091,.245,brass)
 border(x,.536,.194,w-.121,.55,Math.round(w/.32))
 B(x,2.39,.214,w,.067,.078,azure)
 }
 function canopy(x,w){
 const count=Math.round(w/.31)
 for(let i=0;i<count;i++){
 let px=x-w/2+(i+.5)*w/count,co=i%2?lime:azure
 let points=[],idx=[]
 for(let j=0;j<=8;j++){
 let t=j/8
 for(let side of [-1,1])points.push(px+side*w/count*.5,2.965-.585*(1-Math.cos(t*pi/2)),.16+.979*Math.sin(t*pi/2))
 if(j){let b=j*2;idx.push(b-2,b,b+1,b-2,b+1,b-1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals()
 mesh(g,co,0,0,0).material.side=T.DoubleSide
 S(px,2.373,1.128,w/count*.502,.142,.042,co)
 }
 B(x,2.435,1.14,w+.07,.04,.055,brass)
 }
 B(0,3.46,-3.5,10,6.92,7,0xf19c63)
 for(let h of [.23,3.837,6.709,6.924])B(0,h,-3.5,10.22,.144,7.24,lime)
 for(let side of [0,1])local(side*5,0,-3.5*side,side*pi/2,()=>{
 const width=side?7:10
 panel(0,3.486,.011,width,6.82,plaster)
 border(0,6.531,.025,width,.233,Math.round(width/.24))
 for(let x of side?[-1.88,.85]:[-3.444,-.57,2.272])balcony(x)
 if(side){display(-1.107,4.36);canopy(-1.107,4.46);border(-1.107,3.37,.091,4.5,.524,17)}
 else{
 display(-3.339,2.84);display(1.621,3.38);canopy(-3.339,2.96);canopy(1.621,3.48)
 arch(-.99,2.21,.747,.18,lime)
 for(let s of [-1,1]){B(-.99+s*.332,1.178,.128,.632,1.953,.107,azure);B(-.99+s*.332,1.55,.197,.482,.996,.04,0x153847);B(-.99+s*.098,1.14,.239,.038,.373,.055,brass)}
 B(-.83,3.395,.142,5.47,.84,.231,deep,.082)
 panel(-.83,3.395,.264,5.33,.775,logo,true)
 }
 })
 // Teja curva, con juntas escalonadas y distintas cocciones.
 for(let s of [-1,1]){
 B(0,7.53,-3.5+s*1.89,10.61,.17,4.08,clay).rotation.x=s*.36
 for(let i=0;i<46;i++)for(let j=0;j<10;j++){
 const t=(j+.5)/10
 let tile=C(-5.18+i*.23,8.35-t*1.426,-3.5+s*3.82*t,.128,.46,[0xc8542e,0xd85b31,0xc4492a,0xe27543,0xcf5737][Math.floor(rand()*5)],8,.104)
 tile.rotation.x=s*(pi/2+.36)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([5*s,6.88,0,5*s,6.88,-7,5*s,8.22,-3.5],3));g.computeVertexNormals();mesh(g,0xf19c63,0,0,0).material.side=T.DoubleSide
 }
 for(let i=0;i<24;i++)C(-5.07+i*.44,8.394,-3.5,.178,.465,0xe3814b,10,.149).rotation.z=pi/2
 B(-3.71,8.11,-4.59,.84,1.65,.71,lime)
 for(let h of [8.44,8.93])B(-3.71,h,-4.59,1,.146,.891,clay)
 for(let s of [-1,1])C(-3.71+s*.246,9.182,-4.59,.144,.45,clay,12,.181)
