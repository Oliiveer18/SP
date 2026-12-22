import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s),pi=Math.PI,V=(...a)=>new T.Vector3(...a),camera=new T.OrthographicCamera(-12,12,8,-8,.1,140)
let seed=192,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const cache=[]
function build(style,old){
seed=192
const scene=new T.Scene()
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
function sign(x,y,z,w,h,str,bg,fg='#fff4d4',italic=false){const tw=Math.round(192*w/h);let tex=texture(tw,192,c=>{c.fillStyle=bg;c.fillRect(0,0,tw,192);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=(italic?'italic ':'')+'1000 144px Arial';c.fillText(str,tw/2,104,tw*.93)});let m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);m.castShadow=false;return m}
function solid(x,z,w,d){blocks.push({x,z,w:w/2,d:d/2})}
function oldPlant(x,z,size=1,y=.16){soft(x,z,1.2*size,.85*size,y+.009);C(x,y+.24*size,z,.26*size,.48*size,0xc36040,9,.36*size);C(x,y+.47*size,z,.38*size,.11*size,0xe78759);for(let j=0;j<8;j++){let a=j*2.4,m=S(x+Math.cos(a)*.21*size,y+(.64+rnd()*.18)*size,z+Math.sin(a)*.21*size,.12*size,.38*size,.12*size,[0x37774d,0x7d9e36,0x2d8056][j%3]);m.rotation.z=-Math.cos(a)*.9;m.rotation.x=Math.sin(a)*.9}}
const palms=[]
function oldPalm(x,z,h){
 root=group();palms.push({g:root,top:V(x,h,z)})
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
 root=staticWorld
}
function oldCar(x,z,c,flip){
 let g=group(x,0,z);root=g;g.rotation.y=flip?pi:0
 soft(0,0,5.65,2.63,.046)
 B(0,.57,0,4.06,.72,1.83,c,.23);B(-.23,1.04,0,2.43,.89,1.62,glass,.3);B(-.25,1.449,0,2.09,.16,1.54,c,.08)
 for(let s of [-1,1]){
 for(let j of [-1.29,1.27]){C(j,.385,s*.86,.375,.235,black,16).rotation.x=pi/2;C(j,.385,s*.986,.227,.028,0xc4c5bd,12).rotation.x=pi/2;C(j,.385,s*1.01,.102,.03,navy).rotation.x=pi/2}
 B(-.29,1.14,s*.812,.106,.57,.047,c);B(.83,1.08,s*.9,.27,.14,.23,c,.057);B(-.06,.86,s*.922,.23,.06,.024,ivory)
 B(1.982,.71,s*.56,.097,.225,.42,ivory,.042);B(-1.985,.68,s*.57,.102,.239,.47,red,.03);B(s*2.023,.41,0,.098,.137,1.62,navy);B(s*2.054,.565,0,.045,.169,.47,ivory)
 }
 root=staticWorld;solid(x,z,4.08,1.88);cars.push(g)
}
const moving=[],walkers=[],breeze={value:0}
function skinSections(rows,col){
 const shape=[[1,0],[.94,.52],[.79,.9],[.58,1],[-.58,1],[-.79,.9],[-.94,.52],[-1,0],[-.93,-.7],[-.71,-1],[.71,-1],[.93,-.7]]
 let p=[],ix=[],n=shape.length
 rows.forEach(([x,y,w,h],j)=>shape.forEach(([z,v],i)=>{
 p.push(x,y+h*v,z*w)
 if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 }))
 let end=(rows.length-1)*n
 for(let i=1;i<n-1;i++)ix.push(0,i,i+1,end,end+i+1,end+i)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 let m=mesh(g,col,0,0,0);m.material.side=T.DoubleSide
}
function coupe(x,z,paint,flip,travel=0){
 const g=group(x,0,z,travel?scene:staticWorld);root=g;g.rotation.y=flip?pi:0
 soft(0,0,6.23,3.35,.055);soft(0,0,4.9,2.4,.058)
 const chrome=0xc6d4ce,ink=0x142536,roof=travel?paint:0xfff0cc
 skinSections([[-2.13,.64,.76,.23],[-2.04,.65,.91,.32],[-1.42,.68,.966,.39],[-.64,.67,.95,.344],[.64,.66,.95,.335],[1.33,.65,.973,.35],[2.03,.594,.9,.253],[2.16,.58,.76,.19]],paint)
 skinSections([[-1.78,1,.75,.03],[-1.15,1.19,.816,.26],[-.86,1.226,.819,.327],[.26,1.23,.81,.309],[1.11,.96,.8,.038]],0x213e51)
 skinSections([[-1.16,1.464,.633,.032],[-.887,1.53,.73,.067],[.161,1.53,.727,.062],[.405,1.486,.64,.028]],roof)
 for(let s of [-1,1]){
 const bar=(a,b,r,c)=>pole(V(a[0],a[1],s*a[2]),V(b[0],b[1],s*b[2]),r,c)
 bar([-1.76,1.02,.739],[-1,1.49,.674],.099,paint)
 bar([.314,1.49,.644],[1.06,.977,.806],.054,roof)
 bar([-.69,1,.815],[-.67,1.51,.704],.052,ink)
 bar([-1.62,1.035,.822],[1.13,.974,.819],.024,chrome)
 B(-.07,.459,s*.949,1.73,.087,.034,ink)
 B(-.439,.863,s*.918,.232,.048,.067,chrome,.016)
 B(.671,1.067,s*.933,.212,.126,.184,paint,.051)
 B(.69,1.054,s*.841,.071,.061,.16,black)
 for(let j of [-1.359,1.377]){
 let wheel=group(j,.403,s*.944);root=wheel
 const disc=(r,depth,v,col)=>{C(0,0,s*v,r,depth,col,24).rotation.x=pi/2}
 disc(.408,.213,0,black);disc(.267,.028,.115,chrome);disc(.211,.025,.134,ink);disc(.087,.043,.15,gold)
 for(let k=0;k<6;k++){let a=pi*k/3;B(.139*Math.cos(a),.139*Math.sin(a),s*.153,.167,.043,.024,chrome).rotation.z=a}
 root=g
 for(let k=0;k<12;k++){let p=a=>V(j+.445*Math.cos(a),.403+.445*Math.sin(a),s*.96);pole(p(k*pi/12),p((k+1)*pi/12),.034,ink)}
 }
 B(2.117,.683,.559*s,.135,.215,.387,ink,.055)
 for(let j of [.469,.644]){C(2.19,.689,j*s,.077,.028,night?bulb:ivory,14).rotation.z=pi/2}
 B(-2.123,.737,s*.597,.086,.128,.344,red,.033)
 B(s*2.087,.398,0,.147,.122,1.723,ink,.048)
 B(s*2.171,.406,0,.05,.094,.515,ivory)
 }
 for(let j=0;j<4;j++)B(2.17,.54+j*.058,0,.04,.031,.649,ink)
 for(let i=0;i<5;i++)B(-1.75+i*.088,1.041+i*.055,0,.046,.039,1.21,ink)
 if(travel)moving.push({g,x,travel})
 root=staticWorld
}
function palmNew(x,z,h){
 soft(x,z,2.8,2.31)
 const base=t=>V(x+.44*t*t,.16+(h-.16)*t,z-.23*Math.sin(t*2.45))
 const N=Math.ceil(h*4)
 for(let i=0;i<N;i++){
 let a=base(i/N),b=base((i+1)/N),r=.139+.112*(1-i/N)**3
 let m=C(...a.clone().lerp(b,.5).toArray(),r,a.distanceTo(b)+.03,[0x915837,0x985e3a,0xb5794e][i%3],10,r*.83)
 m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 }
 const top=base(1)
 for(let j=0;j<8;j++)S(top.x+.22*Math.cos(j*2.4),h-.132-j*.034,top.z+.22*Math.sin(j*2.4),.15,.22,.15,0x846132)
 for(let j=0;j<19;j++){
 const a=j*2.4+x,u=V(Math.cos(a),0,Math.sin(a)),v=V(-u.z,0,u.x)
 const l=2.76-.064*j+.32*Math.sin(j*4),up=1.48+.111*j
 const at=t=>top.clone().addScaledVector(u,t*l).addScaledVector(v,.14*Math.sin(t*3+j)*t).add(V(0,up*t-2.61*t*t,0))
 const p=[],weights=[]
 function tri(a,b,c,k){for(let q of [a,b,c]){p.push(...q.toArray());weights.push(k)}}
 for(let i=0;i<17;i++){
 let t=i/17,e=(i+1)/17,A=at(t),D=at(e)
 for(let s of [-1,1]){
 const w=(.065+.398*Math.sin(pi*t)**.77)*(.94+.1*Math.sin(i*17+j))
 const mid=A.clone().addScaledVector(v,s*w*.62).addScaledVector(u,.145).add(V(0,-.076,0))
 const tip=A.clone().addScaledVector(v,s*w).addScaledVector(u,.32).add(V(0,-.19-.145*t,0))
 tri(A,D,mid,t);tri(D,mid,tip,t);tri(A,D,A.clone().addScaledVector(v,s*.036),t)
 }}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 let leaf=mesh(g,[0x166244,0x499445,0x238058,0x6daa38,0x398c43][j%5],0,0,0)
 leaf.material.side=T.DoubleSide;leaf.userData.wind=weights
 }
}
function planter(x,z,k){
 soft(x,z,1.62,1.19);C(x,.449,z,.249,.56,0xaf5136,16,.39);C(x,.72,z,.425,.113,0xe78351,16);C(x,.784,z,.366,.022,0x48302f)
 for(let j=0;j<17;j++){
 let a=j*2.4,h=.46+j*.031,r=.51-j*.019
 let m=S(x+Math.cos(a)*r*.55,.76+h*.38,z+Math.sin(a)*r*.55,.093,h*.55,.069,[0x226c44,0x40844f,0x89ae36][j%3])
 m.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(a)*r,h*.66,Math.sin(a)*r).normalize())
 if(j%4===0)S(x+Math.cos(a)*r,.79+h*.75,z+Math.sin(a)*r,.095,.105,.093,j%8?0xffab29:0xe24154)
 }
}
function pedestrian(p,speed,shirt,skin,hat){
 const g=group(0,.16,0,scene);root=g;soft(0,0,1.35,.91,.019)
 const body=group();root=body
 S(0,1.054,0,.31,.423,.216,shirt);C(0,.921,0,.279,.268,shirt,12,.289).scale.z=.76
 S(0,.813,0,.269,.163,.189,navy)
 S(0,1.607,.034,.269,.313,.267,skin);S(0,1.719,-.015,.28,.266,.263,black)
 S(0,1.843,0,.299,.183,.291,hat);S(0,1.823,.194,.276,.045,.244,hat)
 B(0,1.139,-.223,.42,.487,.216,wood,.082);B(0,1.019,-.352,.337,.18,.091,0xd58445,.039)
 let joints=[]
 for(let s of [-1,1]){
 S(.104*s,1.624,.278,.029,.041,.018,black);S(.255*s,1.59,0,.048,.069,.061,skin)
 const arm=group(.303*s,1.302,0,body);root=arm
 S(0,-.115,0,.115,.193,.128,shirt);S(0,-.36,.046,.083,.215,.088,skin)
 S(0,-.54,.103,.086,.106,.091,skin)
 const leg=group(.141*s,.823,0,body);root=leg
 S(0,-.172,0,.137,.261,.155,navy);const knee=group(0,-.346,0);root=knee
 S(0,-.181,0,.119,.242,.132,navy)
 B(0,-.391,.057,.233,.158,.373,ivory,.062);B(0,-.347,.021,.229,.127,.301,hat,.053)
 joints.push({s,arm,leg,knee});root=body
 }
 g.scale.setScalar(.91);walkers.push({g,body,joints,p,speed});root=staticWorld
}
function animateStreet(t){
 breeze.value=t
 for(const {g,x,travel} of moving)g.position.x=T.MathUtils.euclideanModulo(x+travel*t+25,50)-25
 for(const {g,body,joints,p,speed} of walkers){
 const q=T.MathUtils.euclideanModulo(p+1.23*t,36)
 const a=T.MathUtils.clamp((q-24)/1.7,0,1)*pi/2
 g.position.x=Math.min(q,24)-18+1.08*Math.sin(a)
 g.position.z=2.537-1.08*(1-Math.cos(a))-Math.max(0,q-25.7)
 g.rotation.y=pi/2+a
 const beat=t*1.23*4.74+p
 body.position.y=.044*Math.abs(Math.sin(beat));body.rotation.y=.097*Math.cos(beat)
 for(const {s,arm,leg,knee} of joints){
 let swing=s*Math.sin(beat),lift=Math.max(0,s*Math.cos(beat))
 arm.rotation.x=.52*swing-.094;leg.rotation.x=-.493*swing-.34*lift;knee.rotation.x=.72*lift
 }
 }
}

const plant=old?oldPlant:planter,car=old?oldCar:coupe,palm=old?oldPalm:palmNew
const port=style===1,night=style===2
const wall=[0xf1a064,0xac5035,0xf5c1a8][style],trim=[teal,0x243b43,0x156583][style],pave=[0xe7c9a8,0xb8aca0,0xe6b8b2][style]
const lit=c=>new T.MeshBasicMaterial({color:c}),pink=lit(0xff4783),aqua=lit(0x5effee),bulb=lit(0xffdb82)
function local(x,y,z,a,fn){const old=root;root=group(x,y,z);root.rotation.y=a;fn();root=old}
function glow(x,y,z,r,col,ground=false){
 let t=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffaa');g.addColorStop(.38,'#ffffff47');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let m=mesh(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:t,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x,y,z);m.castShadow=false;if(ground)m.rotation.x=-pi/2
}
function rail(x,y,z,w,c=navy){
 for(let j=0;j<=Math.round(w*6);j++)B(x-w/2+w*j/Math.round(w*6),y+.41,z,.034,.82,.034,c)
 for(let h of [.11,.72,.84])B(x,y+h,z,w+.06,.05,.058,c)
}
function windowBay(x,y,w,h,frame,shutters=false){
 B(x,y,.031,w+.21,h+.22,.125,frame)
 B(x,y,.104,w,h,.052,night&&rnd()>.47?bulb:glass)
 for(let j of [-.24,.24])B(x+j*w,y,.14,.046,h,.06,frame)
 B(x,y+.22*h,.14,w,.05,.055,frame)
 B(x,y-h/2-.08,.126,w+.38,.15,.32,ivory)
 if(shutters)for(let s of [-1,1]){
 let a=x+s*(w/2+.34);B(a,y,.098,.48,h+.19,.106,teal)
 for(let i=0;i<10;i++)B(a,y-h*.42+i*h*.094,.163,.405,.046,.042,0x105852)
 }
}
function awning(x,w,color){
 let n=Math.round(w/.36)
 for(let j=0;j<n;j++){
 let a=x-w/2+(j+.5)*w/n,c=j%2?ivory:color
 B(a,2.69,.67,w/n+.002,.106,1.42,c).rotation.x=.32
 if(old)B(a,2.38,1.337,w/n,.225,.083,c,.039)
 else {B(a,2.39,1.337,w/n,.155,.078,c);S(a,2.326,1.337,w/n*.5,.135,.041,c)}
 }
}
const pane=new T.MeshBasicMaterial({map:texture(256,384,c=>{
 const gr=c.createLinearGradient(0,0,0,384)
 gr.addColorStop(0,'#122333');gr.addColorStop(.28,'#345661');gr.addColorStop(.67,'#1c3744');gr.addColorStop(1,'#0d232e')
 c.fillStyle=gr;c.fillRect(0,0,256,384)
 c.fillStyle='#ffcb74';c.fillRect(123,0,4,91);c.beginPath();c.arc(125,94,19,Math.PI,2*Math.PI);c.fill()
 c.fillStyle='#ffcb7466';c.fillRect(0,276,256,6)
 for(let j=0;j<9;j++){c.fillStyle=j%3?'#d1905c88':'#78c9c688';c.fillRect(j*31,247+(j%3)*6,18,29-(j%3)*6)}
 c.transform(1,0,-.52,1,0,0);c.fillStyle='#d2faff19';c.fillRect(154,0,65,384);c.fillRect(233,0,17,384)
})})
function shopfront(x,w){
 B(x,1.55,.046,w,2.76,.17,trim)
 for(let j=0;j<3;j++){
 let u=x+(j-1)*w*.316
 B(u,1.58,.15,w*.294,2.41,.054,night&&j!==1?bulb:glass)
 if(!old&&(!night||j===1)){
 let win=mesh(new T.PlaneGeometry(w*.29,2.07),pane,u,1.67,.181);win.castShadow=false
 }
 B(u,2.23,.196,w*.3,.066,.062,trim)
 B(u,.51,.19,w*.3,.34,.058,trim)
 if(j===1)B(u+w*.112,1.32,.23,.053,.48,.06,gold)
 }
}
const roadtex=texture(512,512,c=>{
 c.fillStyle=night?'#343356':port?'#474952':'#575869';c.fillRect(0,0,512,512)
 for(let i=0;i<38000;i++){c.fillStyle=rnd()>.5?'#20283c35':'#f9ddc224';c.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1.5)}
 for(let i=0;i<8;i++){let x=rnd()*512,y=rnd()*512;c.strokeStyle='#171d293d';c.beginPath();c.moveTo(x,y);for(let j=0;j<8;j++)c.lineTo(x+=rnd()*12-2,y+=rnd()*14-6);c.stroke()}
})
roadtex.wrapS=roadtex.wrapT=T.RepeatWrapping;roadtex.repeat.set(14,14)
floor(0,0,0,84,84,new T.MeshLambertMaterial({map:roadtex}))
function pavement(){
 B(-9,.061,-12,34,.12,30,0x877979)
 for(let i=-21;i<8;i++){
 for(let j=0;j<3;j++)B(i+.5,.128,2.5-j,.99,.064,.99,new T.Color(pave).multiplyScalar(.87+rnd()*.15).getHex())
 B(i+.5,.09,3,.984,.18,.22,i%6===0?red:ivory)
 }
 for(let i=-19;i<0;i++){
 for(let j=0;j<3;j++)B(5.5+j,.128,i+.5,.99,.064,.99,pave)
 B(8,.09,i+.5,.22,.18,.984,ivory)
 }
 for(let i=0;i<3;i++)B(8,.09,i+.5,.22,.18,.984,ivory)
}
pavement();local(16,0,14,pi,()=>pavement())
for(let i=-24;i<=24;i+=3.4){
 if(i<4||i>16)B(i,.009,old?7:8,1.76,.012,.09,ivory)
 if(i<0||i>11)B(12,.009,i,.09,.012,1.76,ivory)
}
for(let j=0;j<8;j++){B(6,.012,3.8+j*.91,1.8,.015,.47,ivory);B(8.75+j*.91,.012,1.65,.47,.015,1.8,ivory)}
for(let i=-20;i<5;i+=4){
 B(i,.016,3.37,.85,.025,.32,navy);for(let j=0;j<8;j++)B(i-.38+j*.105,.032,3.37,.036,.01,.31,0x93918b)
 if(i<4)B(i,.012,5.63,3.5,.012,.05,ivory)
}
for(let i of [-5,3,8.9]){C(i,.019,6.35,.394,.021,navy,24);C(i,.035,6.35,.34,.018,0x60606a,24);for(let j=-2;j<3;j++)B(i,.05,6.35+j*.102,.46,.012,.03,black)}
function neighbor(x,z,w,h,col){
 B(x,h/2,z-3.5,w,h,7,col);B(x,h,z-3.5,w+.24,.32,7.3,ivory)
 B(x,h+.19,z-3.5,w-.5,.09,6.6,0x907567)
 B(x+1,h+.64,z-3.5,2,.96,2,ivory)
 local(x,0,z,0,()=>{for(let y=4.8;y<h-.55;y+=2.66)for(let a=-w/2+1.35;a<w/2-.7;a+=2.62)windowBay(a,y,1.34,1.51,ivory)
 shopfront(0,w-.6);awning(0,w-.42,port?navy:red)})
}
for(let j=0;j<4;j++){
 neighbor(-8.55-j*7,-.32,7,[8.6,6.4,9,7][j],[0x68a7a5,0xe29272,0xeab568,0xd97552][j])
 neighbor(1-j*8,-11,7.9,[6.2,9,7,8][j],[0xe58063,0xe7bf76,0x5b9799,ivory][j])
}
local(19,0,-6,-pi/2,()=>neighbor(0,0,9,7,0xcf8264))
function flowers(x,y,z,n){
 for(let j=0;j<n;j++){
 let a=x+(rnd()-.5)*2,b=y+rnd()*.62-.31-Math.pow(rnd(),6)*1.12
 S(a,b,z+rnd()*.24,.235,.215,.21,[0x356333,0x377a49,0x75963e][j%3])
 for(let k=0;k<3;k++)S(a+rnd()*.32-.16,b+rnd()*.22,z+.28+rnd()*.13,.097,.083,.086,[0xeb276d,0xbc165c,0xff658c][k])
 }
}
function cafe(){
 B(0,3.46,-3.5,10,6.92,7,wall)
 for(let h of [.4,3.77,6.83])B(0,h,-3.5,10.22,.21,7.22,ivory)
 for(let side of [0,1])local(side*5,0,-side*3.5,side*pi/2,()=>{
 let w=side?6.6:9.6
 for(let x of side?[-1.54,1.54]:[-3.13,0,3.13])windowBay(x,5.36,1.28,1.85,ivory,true)
 B(0,4,.34,w,.18,.87,ivory);rail(0,4.08,.76,w,0x164345)
 for(let j of [-1,1]){shopfront(j*w*.25,w*.46);awning(j*w*.25,w*.47,teal)}
 for(let j of [-1,0,1])B(j*w*.495,1.91,.094,.28,3.51,.34,ivory)
 if(!side){sign(0,3.34,.213,5.6,.65,'C A F É   P A L M A','#084c4b');flowers(-3.59,4.81,.8,33);flowers(3.71,4.55,.81,19)}
 else {flowers(1.94,4.63,.8,18);sign(0,3.32,.218,4.86,.55,'HELADOS   •   CAFÉ','#0d5857')}
 })
 for(let s of [-1,1]){
 let a=s*.36
 B(0,7.53,-3.5+s*1.89,10.68,.17,4.08,0xa43e28).rotation.x=a
 for(let j=0;j<66;j++){let m=C(-5.22+j*.16,7.6,-3.5+s*1.89,.091,4.08,[0xce542f,0xe47041,0xd46439,0xc85736][Math.floor(rnd()*4)],8);m.rotation.x=pi/2+a}
 }
 C(0,8.35,-3.5,.173,10.75,0xe37946).rotation.z=pi/2
 for(let s of [-1,1]){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([5*s,6.88,0,5*s,6.88,-7,5*s,8.22,-3.5],3));g.computeVertexNormals();mesh(g,wall,0,0,0).material.side=T.DoubleSide
 }
 B(-3.55,8,-4.6,.84,1.65,.71,ivory);B(-3.55,8.84,-4.6,1,.21,.9,red)
 local(-1.22,0,2.11,-.18,()=>{
 B(0,.71,0,.72,1.12,.1,wood).rotation.x=-.14
 B(0,.74,.065,.61,.92,.032,0x173d39).rotation.x=-.14
 sign(0,.985,.083,.58,.196,'MENÚ','#173d39')
 for(let j=0;j<4;j++)B(0,.79-j*.098,.115+j*.013,.404-j*.032,.024,.021,ivory)
 })
 for(let x of [-3.46,2.86]){
 if(!old){
 soft(x,1.79,1.86,1.37)
 C(x,.203,1.79,.306,.08,teal,20)
 C(x,1.104,1.79,.118,.026,teal,16);C(x,1.182,1.79,.071,.138,ivory,16,.086)
 C(x,1.254,1.79,.071,.008,0x643a2c,16)
 for(let s of [-1,1])local(x+s*.791,0,1.79,-s*1.42,()=>{
 C(0,.633,0,.269,.085,wood,18)
 for(let u of [-1,1])for(let v of [-1,1])pole(V(u*.207,.17,v*.202),V(u*.151,.654,v*.15),.026,teal)
 for(let j=0;j<10;j++){let at=t=>V(.257*Math.sin(t),1.109,-.256*Math.cos(t));pole(at(j*.239-1.195),at((j+1)*.239-1.195),.034,teal)}
 for(let j=-2;j<=2;j++)pole(V(j*.09,.652,-.17),V(j*.109,1.1,-.256*Math.cos(j*.49)),.02,teal)
 })
 }
 C(x,.597,1.79,.059,.88,navy);C(x,1.04,1.79,.51,.09,ivory,24)
 if(old)for(let s of [-1,1]){B(x+s*.74,.63,1.79,.48,.102,.48,red);B(x+s*.97,.93,1.79,.068,.59,.48,red);for(let k of [-1,1])B(x+s*.74,.389,1.79+k*.19,.095,.46,.06,wood)}
 }
}
function garage(){
 B(0,3,-3.5,10,6,7,wall)
 for(let side of [0,1])local(side*5,0,-side*3.5,side*pi/2,()=>{
 const w=side?7:10
 for(let j=0;j<24;j++)for(let i=-w/2+.39;i<w/2-.16;i+=.74)if(rnd()<.43)B(i+(j%2)*.22,j*.237+.23,.007,.69,.204,.022,[0x953929,0xc05e40,0xba5435][j%3])
 for(let x of [-1,0,1])B(x*(w/2-.09),3,.085,.23,6,.22,trim)
 B(0,.51,.096,w,.72,.21,trim)
 for(let x of [-1,1]){windowBay(x*w*.25,4.94,w*.42,1.29,trim);for(let h of [4.67,5.08])B(x*w*.25,h,.195,w*.42,.054,.084,trim)}
 if(!side)for(let x of [-2.46,2.46]){
 B(x,1.82,.15,4.32,3.35,.27,black)
 for(let j=0;j<17;j++)B(x,.29+j*.18,.316,4.08,.155,.112,x<0?0x54878a:0xffab36)
 for(let i=-2;i<=2;i++)B(x+i*.74,2.38,.39,.62,.34,.08,glass)
 B(x,.25,.394,4.14,.135,.13,trim)
 B(x,.77,.395,.57,.093,.12,black)
 for(let s of [-1,1]){B(x+2.01*s,.81,.39,.15,1.3,.16,black)
 for(let j=0;j<4;j++)B(x+2.01*s,.31+j*.31,.478,.16,.13,.025,gold).rotation.z=.28}
 sign(x,1.51,.405,.93,.62,x<0?'01':'02','#20323d','#ffc24b',true)
 }else{shopfront(-1.6,2.68);sign(1.46,2.18,.21,2.56,2.27,'07','#edaf3a','#222d36',true)}
 B(0,3.75,.48,w+.24,.19,1.15,trim);B(0,3.78,1.064,w+.25,.13,.06,gold)
 })
 sign(0,4.09,1.14,6.6,.87,'TALLER  DEL  PUERTO','#19333d','#ffbf44',true)
 for(let j=0;j<3;j++){
 let z=-1.16-j*2.33
 B(0,6.54,z,10.48,.19,2.68,0x446374).rotation.x=.424
 for(let k=0;k<37;k++)B(-5.12+k*.284,6.66,z,.052,.059,2.67,0x799498).rotation.x=.424
 B(0,6.46,z-1.11,10,1.06,.12,glass)
 for(let k=0;k<11;k++)B(k-5,6.48,z-1.13,.089,1.1,.16,trim)
 for(let s of [-1,1])B(s*4.99,6.25,z,.13,.65,2.3,trim)
 }
 for(let s of [-1,1])for(let t of [-1,1])B(-3+s*.72,7.37,-4+t*.72,.12,2.8,.12,navy)
 C(-3,8.52,-4,1.19,2.11,0xac4932,24);C(-3,9.73,-4,1.32,.42,trim,24,.13)
 for(let h of [7.54,8.04,9.08,9.54])C(-3,h,-4,1.23,.084,trim,24)
 for(let i=0;i<5;i++){let x=i%2?4.7:3.74;C(x,.33+Math.floor(i/2)*.34,1,.46,.318,black,20);C(x,.49+Math.floor(i/2)*.34,1,.26,.012,navy)}
 for(let j=0;j<3;j++){B(5.68,.64,-j*1.14,.91,.96,.96,wood);for(let s of [-1,1])B(5.68,.64,-j*1.14+s*.31,.95,1,.064,0xd78e50)}
 for(let x of [-5.2,6.8]){
 C(x,4,2.36,.091,8,wood);B(x,7.52,2.36,.15,.13,1.8,trim)}
 for(let k=0;k<3;k++)for(let j=0;j<20;j++){let p=t=>V(-5.2+t*12,7.57-(.86+k*.22)*Math.sin(t*pi),1.68+k*.66);pole(p(j/20),p((j+1)/20),.018,black)}
}
function hotel(){
 function slab(y,h,p,c){
 B(-.97,y,-3.5,8.06+p*2,h,7+p*2,c);B(0,y,-4.5,10+p*2,h,5+p*2,c)
 C(3,y,-2,2+p,h,c,48)
 }
 slab(4.2,8.4,0,wall)
 for(let y of [3.38,5.93,8.44]){
 slab(y,.32,.4,ivory);slab(y-.064,.09,.43,y===5.93?pink:aqua)
 if(y<8)slab(y+.42,.47,.12,trim)
 }
 for(let side of [0,1])local(side*5,0,side?-4.5:0,side*pi/2,()=>{
 for(let y of [4.91,7.45])for(let x of side?[-1.28,1.28]:[-3.74,-1.03,1.66])windowBay(x,y,2.08,1.34,trim)
 shopfront(side?0:-1,side?4.8:7.74)
 B(side?0:-1,2.99,.64,side?5:8,.26,1.35,trim)
 B(side?0:-1,2.99,1.34,side?5:8,.085,.05,pink)
 if(!side){sign(-1,3.48,1.38,5.12,.84,'CLUB   CALIMA','#242248','#ffb8d9',true);glow(-1,3.4,1.41,4,0xff3366)}
 })
 for(let i=0;i<11;i++)local(3+2.01*Math.sin(i*pi/20),0,-2+2.01*Math.cos(i*pi/20),i*pi/20,()=>{for(let y of [4.91,7.45])B(0,y,.052,.323,1.32,.066,i%4?glass:trim);B(0,1.62,.04,.32,2.83,.07,i%2?trim:aqua)})
 B(-1,9.07,-4.3,6,.99,3.26,trim);B(-1,9.61,-4.3,6.33,.16,3.47,ivory)
 for(let j=0;j<3;j++)B(-1,8.88+j*.25,-2.65,5.76,.062,.06,j===1?pink:aqua)
 for(let x of [-2.64,-1.28]){
 B(x,9.99,-4.26,1.14,.62,1.33,0x597382)
 C(x,10.32,-4.26,.45,.042,navy,24)
 for(let i=-3;i<=3;i++)B(x,10.36,-4.26+i*.102,.77,.032,.029,0x89a6b0)}
 for(let i=0;i<3;i++){B(2.45+i*.41,9.17,-4.39,.24,1.3+i*.37,.36,ivory);B(2.45+i*.41,9.17,-4.19,.084,1.3+i*.37,.05,pink)}
 local(4.85,0,.03,.69,()=>{B(0,6.85,0,1.32,6.62,.49,navy,.14)
 for(let s of [-1,1])B(s*.61,6.85,.26,.055,6.41,.054,pink)
 for(let i=0;i<5;i++)sign(0,9.2-i*1.18,.27,1.07,1.17,'HOTEL'[i],'#172238','#70fff2')
 glow(0,6.85,.34,4,0x326aff)})
 for(let x of [-3,1,5])glow(x,.178,1.53,4.2,x===1?0xff367d:0x15cefe,true)
 for(let j=0;j<5;j++){let x=-3.7+j*1.48;C(x,.66,1.99,.049,1,gold);S(x,1.17,1.99,.108,.108,.108,bulb);if(j)for(let k=0;k<8;k++){let p=t=>V(x-1.48+t*1.48,1.08-.32*Math.sin(pi*t),1.99);pole(p(k/8),p((k+1)/8),.042,red)}}
}
;[cafe,garage,hotel][style]()
for(let x of port?[-4.94,6.44,-7.11]:[-4.94,4.93,6.44,-7.11])plant(x,1.02,1.06)
for(let [x,z,h] of [[-6.2,old?2.28:1.55,5.54],[old?7.06:7.74,-4.82,5.66],[-13,old?2.14:1.61,6.14],[13,12.3,5.57],[-3,13.55,5.7],[5.36,-10,7.43]])palm(x,z,h)
for(let x of [-8.45,old?7.14:7.77,18]){
 let z=old?2.61:1.53
 C(x,2.36,z,.072,4.52,navy);C(x,.55,z,.16,.85,navy);C(x,4.51,z,.25,.13,navy)
 C(x,4.84,z,.206,.58,night?bulb:ivory,6,.346);C(x,5.21,z,.411,.22,navy,8,.106)
 if(night){glow(x,4.85,z+.29,2.9,0xff9834);glow(x,.172,z,3.8,0xff9023,true)}
}
for(let x of [4.77,7.39,-5.04]){C(x,.58,old?2.74:2.993,.083,.9,navy);C(x,.89,old?2.74:2.993,.092,.127,gold)}
car(-1.94,4.49,[0xf1a12b,0x169a91,0xf64b68][style],false)
car(-10,4.55,0xd94e38,true);if(old)car(2,9.31,0x30617e,true)
else{
 coupe(2,9.21,0x3784a1,true,-4.62);coupe(24,9.21,0xffdb9c,true,-4.62)
 coupe(-12,6.82,0xc84831,false,4.1);coupe(13,6.82,0x08766f,false,4.1)
 pedestrian(15,1.31,0xe65b27,0xa65735,0x20435a)
 pedestrian(22,1.08,0xffcf4f,0x985139,0xe54735)
 pedestrian(32,1.18,0x5bc6b5,0xd99054,ivory)
}
for(let i=0;i<130;i++){let x=rnd()*27-15,z=3.14+rnd()**3*3.1;B(x,.024,z,.04+rnd()*.12,.008,.035,i%3?0x39404d:0xc68046).rotation.y=rnd()*pi}
if(night){
 sky.color.set(0xa6adff);sky.groundColor.set(0xa273ad);sky.intensity=1.16
 sun.color.set(0xff8292);sun.intensity=1.43;sun.position.set(-19,13,6)
 for(let [x,z,c] of [[-1,2,0xff375e],[6,1,0x38dcff],[7,3,0xffae51],[-7,2,0xff9648]]){
 let l=new T.PointLight(c,25,7,1.6);l.position.set(x,3.81,z);scene.add(l)}
}else{
 sky.color.set(0xe4eeff);sky.groundColor.set(0xe1b4ad);sky.intensity=port?1.82:1.51
 sun.position.set(-14,port?16:21,14);sun.color.set(port?0xffbe83:0xffe6be);sun.intensity=2.67
}
// Combinar las piezas opacas en lotes de color por vértice, sin tocar las texturas.
function batchParts(parent){
parent.updateWorldMatrix(true,true)
const inv=parent.matrixWorld.clone().invert()
const bins=new Map()
parent.traverse(o=>{
 if(!o.isMesh||o.material.map)return
 let key=o.material.type+o.material.side+(o.userData.wind?'wind':'')
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push(o)
})
for(let parts of bins.values()){
 const mat=parts[0].material.clone();mat.vertexColors=true;mat.color.set(0xffffff)
 const gs=parts.map(m=>{
 let g=m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld));
 if(m.userData.wind)g.setAttribute('sway',new T.Float32BufferAttribute(m.userData.wind,1))
 g.deleteAttribute('uv')
 if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 let a=new Float32Array(g.attributes.position.count*3)
 for(let j=0;j<a.length;j+=3)m.material.color.toArray(a,j)
 g.setAttribute('color',new T.BufferAttribute(a,3));m.removeFromParent();return g
 })
 if(parts[0].userData.wind){
 mat.customProgramCacheKey=()=> 'brisa'
 mat.onBeforeCompile=shader=>{
 shader.uniforms.streetTime=breeze
 shader.vertexShader='uniform float streetTime; attribute float sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float gust=sin(position.x*1.7+position.z+streetTime*2.35)+.5*sin(streetTime*3.1+position.z);
 transformed.x+=.118*sway*gust;
 transformed.y+=.112*sway*gust;`)
 }}
 const batch=mesh(mergeGeometries(gs),mat,0,0,0,parent)
 batch.castShadow=!mat.isMeshBasicMaterial;gs.forEach(g=>g.dispose())
}
}
batchParts(staticWorld)
for(const {g} of moving)batchParts(g)
scene.userData.tick=animateStreet
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.autoUpdate=Boolean(!old);sun.shadow.needsUpdate=true
return scene
}
let panX=0,panZ=0
let before=false,paused=false,elapsed=0,previous=0,focus=0,cur=-1,zoom=1,angle=.56,elev=.52,drag,queued=false
const tabs=[...document.querySelectorAll('nav button')]
function render(){
 queued=false
 const aspect=innerWidth/innerHeight,h=Math.max(16.6,18.3/aspect)/zoom
 camera.left=-h*aspect/2;camera.right=-camera.left;camera.top=h/2;camera.bottom=-h/2
 camera.updateProjectionMatrix()
 const center=focus?V(-1.6,1.43,3.54):V(.65,2.38,.57)
 center.x+=panX;center.z+=panZ
 camera.position.copy(center).add(V(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev)).multiplyScalar(44))
 camera.lookAt(center)
 const scene=cache[cur+(before?3:0)]
 scene.userData.tick(elapsed);renderer.render(scene,camera)
}
function redraw(){queued=true}
function loop(t){
 const dt=Math.min(.075,(t-previous)/1000);previous=t
 if(!paused&&!before)elapsed+=dt
 if(queued||(!paused&&!before))render()
 requestAnimationFrame(loop)
}
function ensure(){const id=cur+(before?3:0);cache[id]??=build(cur,before);redraw()}
$('compare').onclick=()=>{before=!before;$('compare').textContent=before?'Volver al nuevo':'Antes';$('pause').disabled=before;ensure()}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Reanudar':'Pausa';redraw()}
function framing(f){panX=panZ=0;focus=f;zoom=f?2.16:1;angle=.56;elev=f?.365:.52;$('detail').textContent=f?'Vista general':'A pie de calle';redraw()}
$('detail').onclick=()=>framing(!focus)
requestAnimationFrame(loop)
function change(i){
 if(cur===i)return
 cur=i;ensure()
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 document.body.dataset.view=i
 $('time').textContent=['13:20   /   LA RIBERA','18:45   /   EL MUELLE','20:50   /   PASEO SUR'][i]
 redraw()
}
function resize(){renderer.setPixelRatio(devicePixelRatio);renderer.setSize(innerWidth,innerHeight,false);redraw()}
function scale(k){zoom=T.MathUtils.clamp(zoom*k,.86,3.5);redraw()}
tabs.forEach((b,i)=>b.onclick=()=>change(i))
$('plus').onclick=()=>scale(1.16);$('minus').onclick=()=>scale(1/1.16)
$('reset').onclick=()=>framing(false)
const c=$('world')
c.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,elev,panX,panZ,!!focus!==e.shiftKey];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return
 if(drag[6]){
 const k=(camera.top-camera.bottom)/innerHeight,dx=(e.clientX-drag[0])*k,dy=(e.clientY-drag[1])*k/Math.sin(elev)
 panX=T.MathUtils.clamp(drag[4]-dx*Math.cos(angle)-dy*Math.sin(angle),-5,8)
 panZ=T.MathUtils.clamp(drag[5]+dx*Math.sin(angle)-dy*Math.cos(angle),-3,3)
 redraw();return
 }
 angle=T.MathUtils.clamp(drag[2]+(e.clientX-drag[0])*.005,-.24,1.29);elev=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,.36,.91);redraw()}
c.onpointerup=c.onpointercancel=()=>drag=null
c.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0018))}
onkeydown=e=>{let i='abc'.indexOf(e.key.toLowerCase());if(i>=0)change(i);if(e.key==='ArrowRight')change((cur+1)%3);if(e.key==='ArrowLeft')change((cur+2)%3);if(e.key==='Escape')$('reset').click()}
onresize=resize;resize();change(Math.max(0,'abc'.indexOf(location.hash.slice(1).toLowerCase()[0])))
