import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s),pi=Math.PI,V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,8,-8,.1,140)
let seed=192,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const sun=new T.DirectionalLight(0xffe6bf,2.25),sky=new T.HemisphereLight(0xfff6ed,0xd3c0eb,1.83)
sun.position.set(-14,24,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:.1,far:78});sun.shadow.normalBias=.023;sun.shadow.bias=-.00015;scene.add(sky,sun,sun.target);scene.background=new T.Color(0x54bdc8)
const mats={},geo={},boxGeo=new T.BoxGeometry(),sphereGeo=new T.SphereGeometry(1,12,8),staticWorld=new T.Group(),blocks=[],shops=[],lights=[],cars=[]
scene.add(staticWorld)
let root=staticWorld
function group(x=0,y=0,z=0,parent=root){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(g,c,x,y,z,parent=root){let m=new T.Mesh(g,c.isMaterial?c:(mats[c]??=new T.MeshLambertMaterial({color:c})));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function B(x,y,z,w,h,d,c,r=0){let m=mesh(r?(geo[[w,h,d,r]]??=new RoundedBoxGeometry(w,h,d,1,r)):boxGeo,c,x,y,z);if(!r)m.scale.set(w,h,d);return m}
function S(x,y,z,w,h,d,c){let m=mesh(sphereGeo,c,x,y,z);m.scale.set(w,h,d);return m}
function C(x,y,z,r,h,c,n=10,t=r){return mesh(geo[['c',r,h,n,t]]??=new T.CylinderGeometry(t,r,h,n),c,x,y,z)}
function pole(a,b,r,c){let v=b.clone().sub(a),m=C(...a.clone().lerp(b,.5).toArray(),r,v.length(),c,7);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m}
function texture(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function floor(x,y,z,w,d,mat){let m=mesh(new T.PlaneGeometry(w,d),mat,x,y,z);m.rotation.x=-pi/2;m.castShadow=false;return m}
const shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#1b132bae');g.addColorStop(.62,'#24163655');g.addColorStop(1,'#29132c00');c.fillStyle=g;c.fillRect(0,0,64,64)})})
function soft(x,z,w,d,y=.163){floor(x,y,z,w,d,shadow)}
const ivory=0xffedc4,navy=0x203447,teal=0x087d78,red=0xe55537,glass=0x244755,gold=0xffb534,wood=0x995235,black=0x1d2332
function sign(x,y,z,w,h,str,bg,fg='#fff4d4',italic=false){let tex=texture(768,144,c=>{c.fillStyle=bg;c.fillRect(0,0,768,144);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=(italic?'italic ':'')+'1000 104px Arial';c.fillText(str,384,81,704)});let m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);m.castShadow=false;return m}
function solid(x,z,w,d){blocks.push({x,z,w:w/2,d:d/2})}
function pack(obj){
 obj.updateWorldMatrix(true,true);let inv=obj.matrixWorld.clone().invert(),bins=new Map()
 obj.traverse(m=>{if(!m.isMesh||m.material.map)return;let a=bins.get(m.material)??[];a.push(m);bins.set(m.material,a)})
 for(let [mat,ms] of bins){if(ms.length<2)continue;let gs=ms.map(m=>{let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld));m.removeFromParent();return g});let merged=mergeGeometries(gs);if(merged)mesh(merged,mat,0,0,0,obj);gs.forEach(g=>g.dispose())}
}
const roadtex=texture(512,512,c=>{c.fillStyle='#56586a';c.fillRect(0,0,512,512);for(let i=0;i<32000;i++){c.fillStyle=rnd()>.5?'#20283c28':'#f9ddc224';c.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1.5)}})
roadtex.wrapS=roadtex.wrapT=T.RepeatWrapping;roadtex.repeat.set(10,8)
floor(0,0,0,68,54,new T.MeshLambertMaterial({map:roadtex}))
for(let s of [-1,1]){
 for(let i=-26;i<26;i++){
  for(let j=0;j<3;j++)B(i+.5,.079,s*(3.92+j*1.04),.99,.154,1.025,[0xd6bda2,0xd9c2aa,0xe1c6a9,0xdac0ab][Math.floor(rnd()*4)])
  B(i+.5,.085,s*3.4,.986,.17,.22,i%7===0?red:ivory)
 }
 B(0,.07,s*14,52,.16,15,0xc3a285)
 for(let i=-24;i<24;i+=3)B(i,.009,s*3.04,2.88,.014,.055,ivory)
 for(let i=-20;i<=20;i+=5){B(i,.016,s*2.85,.85,.025,.26,navy);for(let j=0;j<8;j++)B(i-.38+j*.105,.032,s*2.85,.035,.01,.25,0x93918b)}
}
for(let i=-25;i<25;i+=3)if(Math.abs(i)>2)B(i,.013,0,1.56,.02,.088,gold)
for(let i=-3;i<=3;i++)B(-1,.015,i*.81,2.35,.02,.43,0xffefd2)
for(let i=0;i<115;i++){let x=rnd()*45-22,z=rnd()*6-3;B(x,.026,z,.04+rnd()*.12,.008,.035,0x414459).rotation.y=rnd()*pi}
function plant(x,z,size=1,y=.16){soft(x,z,1.2*size,.85*size,y+.009);C(x,y+.24*size,z,.26*size,.48*size,0xc36040,9,.36*size);C(x,y+.47*size,z,.38*size,.11*size,0xe78759);for(let j=0;j<8;j++){let a=j*2.4,m=S(x+Math.cos(a)*.21*size,y+(.64+rnd()*.18)*size,z+Math.sin(a)*.21*size,.12*size,.38*size,.12*size,[0x37774d,0x7d9e36,0x2d8056][j%3]);m.rotation.z=-Math.cos(a)*.9;m.rotation.x=Math.sin(a)*.9}}
const palms=[]
function palm(x,z,h){
 root=group(0,0,0,scene);palms.push({g:root,top:V(x,h,z)})
 soft(x,z,2.2,1.8);solid(x,z,.44,.44)
 let top=V(x+.36,h,z-.17)
 for(let i=0;i<11;i++){let p=V(x,.14,z).lerp(top,i/11);C(p.x,p.y+h/22,p.z,.23-i*.009,h/11+.045,i%2?0xa26642:0x855239,9,.17-i*.007).rotation.z=-.064}
 for(let i=0;i<15;i++){
  let a=i*2.4,u=V(Math.cos(a),0,Math.sin(a)),v=V(-u.z,0,u.x),len=i<10?2.1+rnd()*.86:1.3+rnd()*.7,rise=i<10?1.7+rnd()*.9:3.3
  const at=t=>top.clone().addScaledVector(u,t*len).add(V(0,rise*t-2.55*t*t,0))
  let pts=[]
  for(let j=0;j<9;j++){let t=j/9,k=t+1/9,f=at(t),g=at(k)
   for(let side of [-1,1]){let tip=q=>at(q).addScaledVector(v,side*Math.sin(q*pi)*.43).addScaledVector(u,.19).add(V(0,-.17,0));let l=tip(t),m=tip(k-.013)
    for(let p of [f,g,m,f,m,l])pts.push(...p.toArray())}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();let leaf=mesh(g,[0x21714d,0x46953d,0x145e4a,0x64a539,0x49943d][i%5],0,0,0);leaf.material.side=T.DoubleSide
 }
 pack(root);root=staticWorld
}
function shop(x,name,color,trim,bg,n){
 let z=-6.55,h=3.45+n*2.83
 root=group(x,0,z,scene);let shell=root
 B(0,h/2,-3,7.88,h,6,color);B(0,h,-3,8.06,.22,6.18,ivory);B(0,h+.14,-3,7.6,.12,5.75,0xad8065)
 for(let s of [-1,1]){B(s*3.86,h+.27,-3,.16,.4,6,ivory);B(0,h+.27,-3+s*2.93,7.88,.4,.15,ivory)
  for(let k=0;k<=n;k++)for(let j of [-1.4,-4.2]){B(s*3.96,1.76+2.8*k,j,.1,1.45,1.23,glass);B(s*4,2.52+2.8*k,j,.34,.12,1.45,ivory)}}
 B(-1.9,h+.52,-3.3,1.55,.72,1.14,0xd3cfc0,.08);C(-1.9,h+.92,-3.3,.44,.07,navy,16)
 C(2,h+.9,-4, .77,1.45,teal,14);for(let y of [.29,.65,1,1.55])C(2,h+y,-4,.79,.055,navy,14)
 for(let i=0;i<n;i++){
 let y=4.83+i*2.8
 for(let j of [-2.5,0,2.5]){
 B(j,y,.04,1.5,1.98,.14,ivory);B(j,y,.14,1.29,1.79,.09,glass);B(j,y+.35,.2,1.2,.88,.04,0x43767d);B(j,y,.24,.065,1.8,.04,ivory)
 for(let s of [-1,1]){B(j+s*.96,y,.12,.38,1.85,.13,trim);for(let k=0;k<8;k++)B(j+s*.96,y-.78+k*.21,.201,.35,.052,.04,navy)}
 }
 B(0,y-1,.54,7.9,.18,1.24,ivory);for(let k=0;k<31;k++)B(-3.75+k*.25,y-.51,1.1,.038,.87,.036,navy)
 B(0,y-.06,1.1,7.64,.075,.075,navy)
 for(let j of [-2,1.4])plant(j,.67,.68,y-.9)
 }
 B(0,1.47,.05,7.76,2.73,.14,trim)
 for(let j=-3;j<=3;j++){B(j,1.48,.15,.92,2.39,.12,glass);B(j,1.8,.22,.85,1.43,.04,0x32606b);B(j,2.14,.27,.87,.055,.05,ivory);if(j)B(j,.54,.24,.95,.62,.08,trim)}
 B(0,1.42,.25,1.49,2.59,.08,ivory);B(0,1.4,.31,1.27,2.47,.07,wood);B(0,1.75,.36,1.02,1.45,.05,glass);B(.42,1.18,.42,.09,.38,.09,gold)
 B(0,3.13,.14,7.93,.84,.38,trim);sign(0,3.14,.355,6.94,.76,name,bg)
 for(let j=0;j<20;j++){let col=j%2?ivory:trim;B(-3.8+j*.4,2.63,.88,.403,.105,1.47,col).rotation.x=.26;B(-3.8+j*.4,2.34,1.58,.4,.26,.1,col,.045)}
 for(let j of [-3.6,3.6]){B(j,1.48,.34,.35,2.85,.46,ivory);B(j,.36,.33,.46,.49,.5,trim)}
 pack(shell)
 root=group(x,0,z,scene);let inside=root
 for(let i=0;i<8;i++)for(let j=0;j<6;j++)B(i-3.5,.15,-j-.5,.989,.06,.99,(i+j)%2?0xd4a17c:0xf7deae)
 B(0,1.48,-5.9,8,2.9,.2,color);for(let s of [-1,1])B(s*3.9,.68,-3,.17,1.35,6,color)
 for(let j of [-2,2]){B(j,1.04,-5.38,2.9,1.85,.78,wood);for(let k=0;k<3;k++){B(j,.6+k*.55,-4.92,2.8,.08,.28,ivory);for(let i=0;i<7;i++)B(j-1.18+i*.38,.81+k*.55,-4.96,.28,.36,.28,[red,teal,gold,glass][(i+k)%4])}}
 B(-2.2,.54,-2.5,2.3,.74,1.1,trim,.12);B(-2.2,.97,-2.95,2.3,.87,.29,trim,.09)
 B(2.42,.65,-2.8,1.29,.9,1.84,wood);B(2.42,1.16,-2.8,1.46,.14,1.94,ivory)
 plant(-3.18,-.9);pack(inside);inside.visible=false
 shops.push({x,z,shell,inside});root=staticWorld
 solid(x,-12,8,1.25);for(let s of [-1,1]){solid(x+s*3.94,-9.54,.18,6);solid(x+s*2.38,z,3.1,.23);plant(x+s*3.14,z+.86,.98)}
 solid(x-2.2,-9.05,2.3,1.1);solid(x+2.42,-9.35,1.4,1.9);solid(x,-11.89,7.8,1.18)
}
shop(-8,'CASA  ·  07',0xf3b24e,teal,'#067973',1)
shop(0,'CAFÉ   DEL   SOL',0xe88a66,0xc33c30,'#b23328',1)
shop(8,'CAMBIO   $   PALMA',0x66bcb1,0x085366,'#095166',2)
shop(-16,'BAZAR   LUNA',0x91bbbd,0x334964,'#334964',2)
shop(16,'HOTEL   BAHÍA',0xffbe6e,red,'#d94c30',1)
for(let x of [-18,-11.7,-4.5,5,12,18])palm(x,-3.99,4.35+rnd()*1.25)
for(let x of [-19,-10,6.2,12.5,19])palm(x,5.97,4.7+rnd())
for(let x of [-15,-6.8,7.8,15.2]){
 soft(x,4.58,2.8,1.34);solid(x,4.58,1.95,.64)
 for(let j=0;j<4;j++)B(x,.61,4.32+j*.17,2,.095,.15,wood)
 for(let j=0;j<3;j++)B(x,.83+j*.17,4.94,2,.135,.09,wood)
 for(let s of [-1,1]){B(x+s*.77,.8,4.94,.08,.99,.08,navy);B(x+s*.77,.41,4.6,.12,.51,.5,navy)}
}
for(let x of [-2.5,2.3]){soft(x,-4.79,1.9,1.42);C(x,.59,-4.79,.072,.85,navy);C(x,1.04,-4.79,.47,.088,ivory,16);solid(x,-4.79,1.73,.71)
for(let s of [-1,1]){B(x+s*.73,.62,-4.79,.45,.12,.47,teal);B(x+s*.94,.88,-4.79,.08,.56,.47,teal);for(let j of [-1,1])B(x+s*.73,.4,-4.79+j*.17,.09,.42,.09,navy)}}
for(let x of [-16,-7,8,16]){
 let z=3.82;C(x,1.86,z,.065,3.48,navy);C(x,.46,z,.15,.66,navy);B(x,3.57,z-.32,.11,.11,.72,navy);B(x,3.49,z-.76,.37,.14,.71,navy,.06)
 let lamp=new T.PointLight(0xff9f40,0,7);lamp.position.set(x,3.2,z-.76);scene.add(lamp);lights.push(lamp)
}
for(let x=-23;x<24;x+=2){B(x,.7,6.5,.16,1.1,.18,ivory);B(x+1,1.22,6.5,2.1,.14,.17,teal);B(x+1,.75,6.5,2,.07,.07,teal)}
B(0,.14,14,60,.05,14,0x24afbf)
for(let j=0;j<190;j++)B(rnd()*48-24,.18,7+rnd()*11,.3+rnd()*1.2,.018,.05,0x82e0d1)
function car(x,z,c,flip){
 let g=group(x,0,z,scene);root=g;g.rotation.y=flip?pi:0
 soft(0,0,5.65,2.63,.046)
 B(0,.57,0,4.06,.72,1.83,c,.23);B(-.23,1.04,0,2.43,.89,1.62,glass,.3);B(-.25,1.449,0,2.09,.16,1.54,c,.08)
 for(let s of [-1,1]){
 for(let j of [-1.29,1.27]){C(j,.385,s*.86,.375,.235,black,16).rotation.x=pi/2;C(j,.385,s*.986,.227,.028,0xc4c5bd,12).rotation.x=pi/2;C(j,.385,s*1.01,.102,.03,navy).rotation.x=pi/2}
 B(-.29,1.14,s*.812,.106,.57,.047,c);B(.83,1.08,s*.9,.27,.14,.23,c,.057);B(-.06,.86,s*.922,.23,.06,.024,ivory)
 B(1.982,.71,s*.56,.097,.225,.42,ivory,.042);B(-1.985,.68,s*.57,.102,.239,.47,red,.03);B(s*2.023,.41,0,.098,.137,1.62,navy);B(s*2.054,.565,0,.045,.169,.47,ivory)
 }
 pack(g);root=staticWorld;solid(x,z,4.08,1.88);cars.push(g)
}
car(-6.3,1.87,0x0b9a91,true);car(5.6,-1.84,0xf5a926,false);car(14,1.92,0xb04538,true);car(-15,-1.86,0x275378,false)
pack(staticWorld)
function actor(x,z,shirt,cap,skin){
 let g=group(x,.16,z,scene);root=g;soft(0,0,1.38,1,.014)
 let body=group();root=body
 B(0,.97,0,.66,.72,.44,shirt,.14);B(0,.74,0,.63,.24,.44,navy,.08)
 B(0,1.61,.03,.69,.65,.63,skin,.18);B(0,1.67,-.16,.71,.55,.42,black,.13)
 for(let s of [-1,1]){S(.35*s,1.56,.014,.078,.115,.08,skin);B(s*.143,1.61,.352,.062,.1,.036,black,.015);B(s*.145,1.69,.351,.13,.033,.036,black)}
 B(0,1.39,.265,.53,.2,.17,0x4c302d,.078);B(0,1.53,.357,.113,.082,.089,skin,.03)
 B(0,1.922,0,.77,.34,.73,cap,.144);B(0,1.817,.342,.68,.069,.421,cap,.034);B(0,1.944,.368,.165,.106,.023,ivory)
 B(0,1.1,-.28,.53,.61,.26,0x233d4c,.093);B(0,.996,-.425,.414,.249,.1,0x426071,.036);B(0,1.26,-.425,.163,.079,.03,gold)
 let legs=[],arms=[]
 for(let s of [-1,1]){
  B(s*.2,1.174,.22,.08,.359,.044,navy)
  root=group(s*.18,.73,0,body);legs.push(root);B(0,-.27,0,.276,.58,.319,navy,.067);B(0,-.595,.058,.32,.227,.475,ivory,.081);B(0,-.526,.1,.32,.136,.341,cap,.05)
  root=group(s*.39,1.24,0,body);arms.push(root);B(0,-.094,0,.23,.346,.34,shirt,.085);B(0,-.403,.044,.2,.36,.239,skin,.075)
 }
 root=staticWorld
 return {g,body,legs,arms,t:0}
}
let hero=actor(-.5,1.18,0xff682f,0x16384a,0xc98050),rival=actor(14,4,0xab2841,0xc02232,0x9d5734)
hero.g.rotation.y=1
const locals=[actor(-10,-4.9,teal,ivory,0xba7046),actor(8.9,4.9,0x625094,gold,0x895134)]
const icons={bag:'M5 9Q5 5 9 5H15Q19 5 19 9V21H5ZM9 5V3H15V5M8 13H16V18H8Z',home:'M2 11L12 3L22 11M5 9V21H19V9M10 21V14H14V21',cash:'M2 5H22V19H2ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12M5 9V15M19 9V15',loot:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M7 5L16 10',rival:'M12 3V14M12 18V21'}
const svg=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
let save={bank:0,cash:0,round:1,items:[],taken:[],lost:[]}
try{Object.assign(save,JSON.parse(localStorage.getItem('dominion1')||'{}'))}catch{}
const p=hero.g.position,r=rival.g.position,markers=[]
function mark(x,z,h,k,name,value=0){
 let el=document.createElement('div');el.className='tag';el.innerHTML=svg(k);$('tags').append(el)
 let m={pos:V(x,h,z),k,name,value,el,id:markers.length};markers.push(m)
 if(value){
 root=group(x,.17,z,scene);m.obj=root;soft(0,0,1.56,1.25,.04);B(0,.27,0,.81,.52,.62,wood,.052);B(0,.54,0,.86,.12,.66,0xc68744,.04)
 for(let s of [-1,1])B(s*.259,.33,0,.078,.59,.69,navy)
 B(0,.34,.324,.24,.18,.036,gold);root=staticWorld
 }
 return m
}
let home=mark(-8,-5.75,2.77,'home','Casa'),buyer=mark(8,-5.75,2.77,'cash','Cambio'),enemy=mark(14,4,2.56,'rival','Rival')
mark(.1,-3.96,1.23,'loot','Reloj',165);mark(-4.3,4.25,1.24,'loot','Auriculares',80);mark(12.1,4.95,1.24,'loot','Cámara',220);mark(-15.8,-9.6,1.24,'loot','Cadena',310);mark(16.1,-8.7,1.24,'loot','Anillo',285)
let route=[],goal,auto=false,botPath=[],lastPath=0
let paused=false,night=false,economy=false,az=.53,target=az,span=15,aim=15,keys={},near=null,pad=null,old=[],toastFor=0,grace=0,patrol=1,clock=0,frames=0,total=0
function notify(msg){$('toast').hidden=false;$('toast').textContent=msg;toastFor=2.4}
function refresh(){
 auto=false;botPath=[]
 try{localStorage.setItem('dominion1',JSON.stringify(save))}catch{}
 $('cash').innerHTML=svg('cash')+(save.cash+save.bank)+' €'
 $('bag').innerHTML=svg('bag')+save.items.length+'/3'
 goal=save.lost.length?enemy:save.items.length?buyer:save.cash?home:markers.find(m=>m.value&&!save.taken.includes(m.id))
 for(let m of markers){m.done=save.taken.includes(m.id);if(m.obj)m.obj.visible=!m.done;m.el.className='tag'+(m===goal?' goal':m===enemy?' red':'')}
 $('task').innerHTML='<small>VUELTA '+String(save.round).padStart(2,'0')+' · EL PASEO</small>'+(goal===enemy?'Recupera tu mochila del rival':goal===home?'Guarda '+save.cash+' € en casa':goal===buyer?'Vende el botín en Cambio':'Recoge la caja del café') 
 $('inventory').innerHTML='En casa · '+save.bank+' € &nbsp; / &nbsp; Efectivo · '+save.cash+' €<br>Mochila · '+(save.items.map(i=>markers[i].name+' ('+markers[i].value+' €)').join(', ')||'Vacía')
}
refresh()
function path(a,b){
 let step=.32, nodes=[{x:a.x,z:a.z,i:0,j:0}],seen=new Set(),best=nodes[0]
 for(let k=0;k<nodes.length&&k<8800;k++){
  let n=nodes[k]
  if(dist(n,b)<dist(best,b))best=n
  if(dist(n,b)<.39)break
  for(let [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]]){
   let i=n.i+di,j=n.j+dj,id=i*512+j,x=a.x+i*step,z=a.z+j*step
   if(seen.has(id)||!allowed(x,z)||di*dj&&(!allowed(n.x,z)||!allowed(x,n.z)))continue
   seen.add(id);nodes.push({i,j,x,z,prev:n})
  }
 }
 let out=[];while(best.prev){out.push(best);best=best.prev}return out.reverse()
}
function toward(a,list,dt,speed){
 while(list.length&&dist(a.g.position,list[0])<.095)list.shift()
 if(!list.length){walk(a,0,0,dt);return}
 let t=list[0],v=a.g.position,f=Math.min(speed/dist(v,t),1/Math.max(.001,dt))
 walk(a,(t.x-v.x)*f,(t.z-v.z)*f,dt)
}
$('task').onclick=()=>{if(!paused&&goal){if(near===goal){action();return}route=path(p,goal.pos);auto=true}}
function action(){
 auto=false
 if(paused)return
 let m=near;if(!m){notify('Acércate a un marcador');return}
 if(m===home){
 if(!save.cash){notify('Guardado en casa · '+save.bank+' €');return}
 notify('Vuelta completada · +'+save.cash+' € a salvo');save.bank+=save.cash;save.cash=0;save.round++;save.taken=save.items.concat(save.lost)
 }else if(m===buyer){
 if(!save.items.length){notify('Trae objetos para vender');return}
 let sum=save.items.reduce((v,i)=>v+markers[i].value,0);save.items=[];save.cash+=sum;notify('Venta · +'+sum+' €')
 }else if(m===enemy){save.items=save.lost;save.lost=[];grace=12;notify('Mochila recuperada')}
 else{
 if(save.lost.length){notify('Recupera primero tu mochila');return}
 if(save.items.length>=3){notify('Mochila llena');return}
 save.items.push(m.id);save.taken.push(m.id);grace=4;notify(m.name+' · '+m.value+' €')
 }
 refresh()
}
function pause(){paused=!paused;$('settings').hidden=!paused;keys={};drag=null}
function resize(){renderer.setPixelRatio(economy?.75:1);renderer.setSize(innerWidth,innerHeight,false)}
let drag=null
resize();onresize=resize
$('options').onclick=$('resume').onclick=pause
$('time').onclick=()=>{night=!night;sky.intensity=night?.77:1.83;sky.color.set(night?0x9ec8ff:0xfff6ed);sun.intensity=night?.44:2.25;sun.color.set(night?0x9baaff:0xffe6bf);lights.forEach(l=>l.intensity=night?22:0);$('time').textContent=night?'Amanecer':'Anochecer'}
$('quality').onclick=()=>{economy=!economy;renderer.shadowMap.enabled=!economy;resize();$('quality').textContent=economy?'Modo fluido':'Calidad alta'}
$('act').onclick=action;$('rotate').onclick=()=>target+=pi/2;$('zoom').onclick=()=>{aim=aim<=11?19:aim-4}
onkeydown=e=>{if(e.repeat)return;let k=e.code;keys[k]=true;if(k==='Escape'||k==='KeyP')pause();if(paused)return
 if((k==='Enter'||k==='Space')&&e.target.tagName==='BUTTON')return;if(k==='KeyE')action();if(k==='KeyQ')target-=pi/2;if(k==='Space'){e.preventDefault();target+=pi/2}}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};drag=null}
onwheel=e=>{if(!paused)aim=T.MathUtils.clamp(aim+e.deltaY*.012,9,24)}
$('world').onpointerdown=e=>{drag=[e.clientX,e.clientY,0,0];$('world').setPointerCapture(e.pointerId)}
$('world').onpointermove=e=>{if(drag){drag[2]=(e.clientX-drag[0])/45;drag[3]=(e.clientY-drag[1])/45}}
onpointerup=onpointercancel=()=>drag=null
function controls(dt){
 let gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(!!gp!==!!pad||!$('hint').textContent)$('hint').innerHTML=(gp?[['L','Mover'],['✕','Acción'],['L1 R1','Girar'],['R2','Correr']]:[['WASD','Mover'],['E','Acción'],['Q ␣','Girar'],['⇧','Correr']]).map(([a,b])=>'<span><kbd>'+a+'</kbd>'+b+'</span>').join('')
 pad=gp;let btn=i=>gp?.buttons[i]?.pressed,press=i=>btn(i)&&!old[i]
 if(press(9)||paused&&press(1))pause()
 if(!paused){if(press(0))action();if(press(4))target-=pi/2;if(press(5))target+=pi/2;aim=T.MathUtils.clamp(aim+dt*9*((btn(13)?1:0)-(btn(12)?1:0)+(keys.Minus?1:0)-(keys.Equal?1:0)),9,24)}
 old=gp?gp.buttons.map(b=>b.pressed):[]
 if(paused)return
 let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(gp?.axes[0]||0)+(drag?.[2]||0),z=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+(gp?.axes[1]||0)+(drag?.[3]||0),len=Math.hypot(x,z)
 if(len>.17)auto=false
 if(auto&&goal===enemy){
  if(dist(r,p)<1.76){near=enemy;action();return}
  if(!route.length||dist(route[route.length-1],r)>1.25)route=path(p,r)
 }
 if(auto&&goal&&(near!==goal||goal===enemy)&&route.length){toward(hero,route,dt,5.6);return}
 auto=false
 let vel=len>.17?(keys.ShiftLeft||keys.ShiftRight||btn(7)?6.2:3.85)/Math.max(1,len):0
 walk(hero,(x*Math.cos(az)+z*Math.sin(az))*vel,(z*Math.cos(az)-x*Math.sin(az))*vel,dt)
}
function allowed(x,z){return Math.abs(x)<19.68&&z<6.12&&z>-11.1&&!blocks.some(b=>Math.abs(x-b.x)<b.w+.31&&Math.abs(z-b.z)<b.d+.31)}
function walk(a,x,z,dt){
 let v=a.g.position,dx=x*dt,dz=z*dt
 if(allowed(v.x+dx,v.z))v.x+=dx
 if(allowed(v.x,v.z+dz))v.z+=dz
 v.y=Math.abs(v.z)>3.32?.16:.025
 let speed=Math.hypot(x,z)
 if(speed>.1)a.g.rotation.y=Math.atan2(x,z)
 a.t+=speed*dt*2.9
 let phase=Math.sin(a.t)*Math.min(1,speed)*.68
 a.legs[0].rotation.x=a.arms[1].rotation.x=phase;a.legs[1].rotation.x=a.arms[0].rotation.x=-phase;a.body.position.y=Math.abs(phase)*.1
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function update(dt){
 clock+=dt;grace-=dt;toastFor-=dt;if(toastFor<=0)$('toast').hidden=true
 let chase=save.items.length&&grace<=0&&dist(r,p)<12&&p.z>-6.5
 if(Math.abs(r.x)>16)patrol=r.x>0?-1:1
 


 if((chase&&clock-lastPath>.48)||!botPath.length||(!chase&&Math.abs(botPath[botPath.length-1].x-16.5*patrol)>1)){
 lastPath=clock;botPath=path(r,chase?p:{x:16.5*patrol,z:0})
 }
 toward(rival,botPath,dt,chase?2.75:save.lost.length?2.15:1.55)
 if(chase&&dist(r,p)<.96){save.lost=save.items;save.items=[];notify('¡Te han quitado la mochila!');refresh()}
 enemy.pos.set(r.x,2.45,r.z)
 for(let a of locals)a.body.rotation.y=Math.sin(clock*.7)*.4
 near=null
 for(let m of markers)if(!m.done&&(m!==enemy||save.lost.length)&&dist(p,m.pos)<(m===enemy?1.95:1.64)&&(!near||dist(p,m.pos)<dist(p,near.pos)))near=m
 $('prompt').hidden=!near
 if(near)$('prompt').textContent=(pad?'✕':'E')+' · '+(near===buyer?'Vender botín':near===home?'Guardar efectivo':near===enemy?'Recuperar mochila':'Recoger '+near.name.toLowerCase()+' · '+near.value+' €')
}
function drawMap(){
 let c=$('map').getContext('2d');c.save();c.fillStyle='#15364b';c.fillRect(0,0,300,300);c.translate(150,150);c.rotate(-az);c.scale(7,7);c.translate(-p.x,-p.z)
 c.fillStyle='#1f8290';c.fillRect(-28,6,56,30);c.fillStyle='#697479';c.fillRect(-21,-6.5,42,13);c.fillStyle='#344153';c.fillRect(-21,-3.3,42,6.6)
 for(let s of shops){c.fillStyle='#987e6d';c.fillRect(s.x-3.8,-12.5,7.6,5.9)}
 for(let m of markers)if(!m.done){c.fillStyle=m===enemy?'#ff5362':m===home?'#83dfff':m===buyer?'#69f4a8':'#ffc255';c.beginPath();c.arc(m.pos.x,m.pos.z,.76,0,2*pi);c.fill()}
 c.translate(p.x,p.z);c.rotate(-hero.g.rotation.y);c.fillStyle='white';c.beginPath();c.moveTo(0,2);c.lineTo(-1.4,-1.4);c.lineTo(0,-.8);c.lineTo(1.4,-1.4);c.fill();c.restore()
}
function draw(dt){
 az+=(target-az)*(1-Math.exp(-9*dt));span+=(aim-span)*(1-Math.exp(-10*dt))
 let h=span/2*Math.max(1,innerHeight/innerWidth),w=h*innerWidth/innerHeight
 Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});camera.updateProjectionMatrix()
 let center=V(p.x,.95,p.z-.6)
 camera.position.copy(center).add(V(34*Math.sin(az),31,34*Math.cos(az)));camera.lookAt(center);camera.updateMatrixWorld()
 for(let s of shops){
 let inside=p.z<-6.46&&Math.abs(s.x-p.x)<4,cut=inside
 if(Math.cos(az)<-.01){let t=(s.z-p.z)/Math.cos(az);if(t>0&&t<9&&Math.abs(p.x+Math.sin(az)*t-s.x)<4.4)cut=true}
 s.shell.visible=!cut;s.inside.visible=cut
 }
 for(let a of palms){
  let d=a.top.clone().sub(p),front=d.x*Math.sin(az)+d.z*Math.cos(az),lateral=d.x*Math.cos(az)-d.z*Math.sin(az)
  a.g.visible=!(front>.25&&Math.abs(lateral)<2.13&&front<7.7)
 }
 for(let m of markers){let q=m.pos.clone().project(camera),u=(q.x+1)*innerWidth/2,v=(1-q.y)*innerHeight/2
 m.el.hidden=m.done||u<0||u>innerWidth||v<0||v>innerHeight||dist(p,m.pos)>13&&!m.el.classList.contains('goal')
 m.el.style.left=u+'px';m.el.style.top=v+'px'}
 drawMap();renderer.render(scene,camera)
}
let prev=performance.now()
function loop(t){let raw=(t-prev)/1000,dt=Math.min(.05,raw);prev=t;controls(dt);if(!paused){update(dt);draw(dt);total+=raw;frames++;if(total>.7){$('meter').textContent=Math.round(frames/total)+' FPS';total=frames=0}}requestAnimationFrame(loop)}
$('intro').remove();requestAnimationFrame(loop)
