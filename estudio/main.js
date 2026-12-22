import {gait,mix,step,pelvis} from './marcha.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s),pi=Math.PI,vec=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,160)
const renderer=new T.WebGLRenderer({canvas:$('stage'),antialias:true,alpha:true,powerPreference:"high-performance"})
const lamp=(x,y,z,c,i)=>{let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
scene.add(new T.HemisphereLight(0xfff6eb,0xb6b8cf,1.25));lamp(-4,7,4,0xffeddb,2.39);lamp(5,2,2,0xa8dfff,.74);lamp(2,4,-4,0xffc477,3)
const skin=0xb9663b,lip=0x8e3f2a,ear=0x97411f,hair=0x201923,fade=0x36252b,cream=0xffefcd,orange=0xe55022,ochre=0xb12e19,gold=0xffb33e,navy=0x1d3148,denim=0x2d4556,black=0x121d2b,teal=0x0b8179,white=0xfff7dc
let parent,seed=19
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
let mats=new Map()
function mesh(geo,c,x=0,y=0,z=0){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold?.32:.81,metalness:c===gold?.42:0}));let m=new T.Mesh(geo,mats.get(c));parent.add(m);m.position.set(x,y,z);return m}
let globe=new T.SphereGeometry(1,16,10)
function S(x,y,z,w,h,d,c){let m=mesh(globe,c,x,y,z);m.scale.set(w,h,d);return m}
function B(x,y,z,w,h,d,c,r=.025){return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)),c,x,y,z)}
function tube(pts,r,c,n=10){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>vec(...p))),n,r,7,false),c)}
function hoop(x,y,z,r,w,c){return mesh(new T.TorusGeometry(r,w,8,24),c,x,y,z)}
function loft(rows,c,n=32,pow=.84){
 let a=[],idx=[]
 rows.forEach(([y,w,d,z=0,x=0],i)=>{for(let j=0;j<n;j++){
 let t=2*pi*j/n,f=q=>Math.sign(q)*Math.abs(q)**pow
 a.push(x+w*f(Math.cos(t)),y,z+d*f(Math.sin(t)))
 if(i){let k=(i-1)*n+j,l=(i-1)*n+(j+1)%n;idx.push(k,k+n,l,l,k+n,l+n)}
 }})
 for(let j=1;j<n-1;j++){let end=(rows.length-1)*n;idx.push(0,j,j+1,end,end+j+1,end+j)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,c)
}
// Texturas locales con mapas de grano y trama. Se preparan una vez y se comparten por tejido.
function swatch(kind){
 const n=256,c=document.createElement('canvas');c.width=c.height=n
 let ctx=c.getContext('2d'),im=ctx.createImageData(n,n),u=im.data,k=53
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  k=(Math.imul(k,1664525)+1013904223)>>>0
  let noise=k/4294967296-.5,a=pi*x/4,b=pi*y/4
  let h=kind==='skin'?246+noise*15+3*Math.sin(a*.125)*Math.cos(b*.25):
  kind==='denim'?228+12*Math.sin(a+b)+9*Math.cos(a-b)*Math.sin(2*a)+noise*24:
  kind==='cotton'?238+9*Math.sin(a)*Math.cos(b)+noise*17:
  kind==='shell'?236+9*Math.cos(a*2)*Math.sin(b)+6*Math.cos(b*.5)+noise*12:
  kind==='hide'?236+14*noise+6*Math.cos(a*.5+b)*Math.cos(b*.5):250+noise*9
  let i=4*(y*n+x);u[i]=u[i+1]=u[i+2]=h;u[i+3]=255
 }
 ctx.putImageData(im,0,0)
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
function studioLight(){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256)
 for(let [t,col] of [[0,'#939cb8'],[.35,'#d7e3ff'],[.49,'#212a34'],[.57,'#10121c'],[1,'#645353']])g.addColorStop(t,col)
 ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
 for(let x of [25,156,312,435]){ctx.fillStyle=x===156?'#ffebc4':'white';ctx.fillRect(x,25,42,110)}
 let t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace
 scene.environment=t;scene.environmentIntensity=.22
}
studioLight()
const cloth=new Map(),paint=new Map()
function finish(hex,kind){
 if(kind)return kind
 if([gold,0xffdc87,0xf5c265,0xc1cccd].includes(hex))return 'alloy'
 if([tan,0xc87546,0xb96339,0xd18a63,0xb46138,0xc06b43,0xad5630].includes(hex))return 'skin'
 if([pants,ink,slate,0x435f70,0x172d40].includes(hex))return 'denim'
 if([tomato,burnt,coral].includes(hex))return 'shell'
 if([cream,sand,white].includes(hex))return 'cotton'
 if([night,curl,hair,0x211821,0x312229,0x432d2c].includes(hex))return 'hair'
 return 'base'
}
function material(kind){
 if(paint.has(kind))return paint.get(kind)
 const roughness=({alloy:.215,hair:.52,skin:.67,cotton:.94,denim:.84,shell:.54,rubber:.91,hide:.52,iris:.24})[kind]??.69
 let mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:kind==='alloy'?.88:0})
 if(kind==='alloy'){mat.envMap=scene.environment;mat.envMapIntensity=1.38}
 if(['skin','denim','cotton','shell','hide','rubber'].includes(kind)){
  if(!cloth.has(kind))cloth.set(kind,swatch(kind))
  mat.map=cloth.get(kind);mat.bumpMap=mat.map;mat.bumpScale=kind==='skin'?.016:.024
 }
 paint.set(kind,mat);return mat
}
function finishGeometry(geo,hex,kind,g){
 const p=geo.attributes.position,colors=[],uv=[],col=new T.Color(hex),base=col.clone()
 const f=kind==='skin'?2.9:kind==='denim'?1.45:1.75
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  uv.push((x+.38*z)*f,(y+.27*z)*f)
  col.copy(base)
  if(g.userData.face&&hex===tan){
   let blush=Math.exp(-((Math.abs(x)-.224)**2+(y-.341)**2)/.006)*Math.min(1,Math.max(0,z*4))
   col.g*=1-.22*blush;col.r*=1+.105*blush
   let fade=1-T.MathUtils.smoothstep(y,.067+.105*Math.abs(x),.169+.43*Math.abs(x))
   col.lerp(new T.Color(0x24151d),.993*fade)
   col.multiplyScalar(.83+.17*T.MathUtils.smoothstep(y,.2,.4))
  }
  
  if(g.userData.sleeve||g.userData.coat){
   const t=g.userData.sleeve?y+.59:y
   col.multiplyScalar(.81+.19*T.MathUtils.smoothstep(t,.04,.26))
  }
  if(kind==='denim')col.multiplyScalar(.94+.075*Math.sin(13*y+3*x))
  colors.push(col.r,col.g,col.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
function bake(g){
 const bins=new Map()
 for(let m of [...g.children])if(m.isMesh&&!m.isSkinnedMesh&&!m.userData.keep){
  m.updateMatrix()
  // Conservar los índices evita procesar cada vértice una vez por triángulo.
  let geo=m.geometry.clone()
  if(!geo.index){const indexed=mergeVertices(geo,.00002);geo.dispose();geo=indexed}
  geo.applyMatrix4(m.matrix)
  let hex=m.material.color.getHex(),kind=finish(hex,m.userData.finish||g.userData.finish)
  
  finishGeometry(geo,hex,kind,g)
  if(!bins.has(kind))bins.set(kind,[])
  bins.get(kind).push(geo);g.remove(m)
 }
 for(let [kind,list] of bins){
  let geo=mergeGeometries(list)
  geo.computeBoundingSphere()
  const out=new T.Mesh(geo,material(kind))
  out.userData.keep=true;out.userData.kind=kind;g.add(out);list.forEach(item=>item.dispose())
 }
}
function thread(pts,r,col,n=14){
 const c=new T.CatmullRomCurve3(pts.map(p=>vec(...p)))
 for(let i=0;i<n;i++)cord([c.getPoint(i/n).toArray(),c.getPoint((i+.58)/n).toArray()],r,col)
}
function tapered(points,radii,color,n=14,k=8){
 const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p))),f=curve.computeFrenetFrames(n,false),v=[],indices=[]
 for(let i=0;i<=n;i++){
  let t=i/n,b=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(b)),r=T.MathUtils.lerp(radii[j],radii[j+1],b-j),p=curve.getPointAt(t)
  for(let u=0;u<k;u++){
   let a=2*pi*u/k,q=p.clone().addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r)
   v.push(...q.toArray());if(i){let a=(i-1)*k+u,b=(i-1)*k+(u+1)%k;indices.push(a,b,a+k,b,b+k,a+k)}
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(indices);geo.computeVertexNormals();return mesh(geo,color)
}

function face(g){
 parent=g;seed=46
 loft([[.013,.129,.135,.087],[.04,.215,.215,.05],[.16,.313,.295,.018],[.34,.374,.337,0],[.55,.379,.35,-.014],[.7,.347,.327,-.02],[.82,.228,.222,-.03],[.86,.112,.12]],skin,40,.74)
 loft([[.002,.145,.16,.086],[.035,.225,.228,.059],[.104,.286,.275,.032],[.161,.32,.282,.021],[.2,.322,.265,.009]],fade,38,.78)
 S(0,.204,.299,.18,.091,.03,skin)
 S(0,.165,.33,.083,.019,.016,lip)
 tube([[-.103,.196,.329],[0,.186,.344],[.095,.197,.335]],.008,hair)
 S(0,.299,.337,.059,.074,.052,skin)
 B(0,.373,.327,.069,.154,.056,skin,.027)
 S(0,.279,.36,.065,.037,.046,skin)
 for(let s of [-1,1]){
 S(.375*s,.328,0,.079,.12,.08,skin);S(.426*s,.334,.047,.027,.065,.022,ear)
 if(s===1)hoop(.399,.232,.053,.041,.009,gold)
 else S(-.395,.246,.059,.019,.019,.014,gold)
 S(s*.042,.264,.378,.015,.008,.01,ear)
 tube([[s*.008,.237,.345],[s*.066,.233,.34],[s*.134,.205,.319]],.02,hair)
 S(s*.145,.43,.318,.099,.063,.029,white)
 S(s*.136,.428,.341,.043,.053,.017,0x462420);S(s*.136,.43,.354,.028,.04,.011,black)
 S(s*.136-.01,.45,.364,.011,.012,.005,white)
 tube([[s*.053,.447,.338],[s*.147,.489,.333],[s*.237,.456,.307]],.012,hair)
 tube([[s*.064,.516,.337],[s*.169,.551,.332],[s*.25,.536,.3]],.026,hair)
 S(s*.341,.514,-.031,.049,.159,.217,fade)
 B(s*.324,.365,.148,.055,.16,.07,fade,.026).rotation.z=-s*.12
 }
 loft([[.537,.38,.32,-.035],[.62,.39,.364,-.026],[.765,.38,.353,-.036],[.87,.31,.29,-.03],[.92,.17,.19,-.032]],hair)
 S(0,.55,-.239,.361,.324,.168,hair)
 for(let j=0;j<3;j++)for(let i=0;i<14-j*3;i++){
 let a=i*2*pi/(14-j*3)+j*.17,r=.315-j*.087
 S(r*Math.cos(a),.738+.068*j+rand()*.044,r*Math.sin(a)-.024,.103+rand()*.027,.112,.115,[hair,0x271c24,0x31232a][i%3])
 }
 S(-.04,.884,-.04,.18,.115,.174,hair)
 for(let s of [-1,1])tube([[.384*s,.576,-.145],[.394*s,.592,.013],[.384*s,.61,.112]],.008,0xa46b4f)
 bake(g)
}
function emblem(x,y,z,k){
 let g=group(parent,x,y,z),prev=parent;parent=g;g.scale.setScalar(k)
 S(0,0,0,.132,.132,.016,gold)
 tube([[-.024,-.1,.022],[.006,-.03,.024],[.009,.045,.02]],.012,navy)
 for(let s of [-1,1])for(let t of [0,1])tube([[.008,.032,.023],[s*.05,.06+t*.024,.022],[s*(.099-.029*t),.008+.063*t,.022]],.013,navy)
 for(let j of [-.068,-.092])B(0,j,.023,.155,.009,.009,navy)
 bake(g);parent=prev;return g
}
function model(index){
 let pivot=group(scene),body=group(pivot),H=[1,4/3,2][index],leg=[2.69,2.44,2.04][index],top=6-H,len=top-leg,width=[.665,.764,.905][index],factor=[1,1.15,1.36][index],limbs=[]
 let hips=group(body,0,leg),torso=group(hips),head=group(torso,0,len,0)
 face(head);head.scale.setScalar(H)
 parent=torso
 let W=width,L=len
 loft([[L*.76,.228*factor,.222*factor],[L+.18,.202*factor,.211*factor]],skin)
 loft([[-.085,W*.84,W*.54],[.1,W*.89,W*.61],[L*.51,W*.85,W*.58],[L*.79,W,W*.55],[L*.91,W*.68,W*.42],[L*.96,W*.36,W*.34]],orange)
 loft([[.012,W*.322,W*.531,.099],[L*.47,W*.295,W*.535,.095],[L*.79,W*.299,W*.526,.085],[L*.884,W*.218,W*.42,.057]],cream)
 for(let s of [-1,1]){
 let rows=[[.02,.29,.586],[.24,.272,.563],[.5,.242,.578],[.77,.267,.545],[.882,.19,.427]]
 let pts=rows.map(([t,x,z])=>[s*x*W,t*L,z*W+.07])
 tube(pts,.043*factor,ochre);tube(pts.map(([x,y,z])=>[x,y,z+.035]),.016,cream)
 for(let j=0;j<4;j++)if(s<0)S(-.352*W,(.132+j*.166)*L,.58*W,.025,.025,.022,gold)
 let collar=B(s*W*.365,.812*L,W*.503,W*.259,L*.213,.105,ochre,.03);collar.rotation.z=-s*.48
 B(s*W*.596,L*.208,W*.52,W*.4,.057,.058,ochre).rotation.z=s*.37
 }
 tube([[-.26*factor,L*.907,.19*factor],[-.182*factor,L*.779,.433*factor],[0,L*.689,.466*factor],[.182*factor,L*.779,.433*factor],[.26*factor,L*.907,.19*factor]],.019,gold)
 S(0,.665*L,.469*factor,.072*factor,.079*factor,.02,gold)
 emblem(W*.547,L*.64,W*.596,1.03*factor)
 let logo=emblem(0,L*.59,-W*.593,2.6*factor);logo.rotation.y=pi
 bake(torso)
 parent=hips;loft([[-.32,W*.67,.312*factor],[-.16,W*.84,.388*factor],[.02,W*.82,.376*factor],[.18,W*.72,.31*factor]],navy);bake(hips)
 for(let s of [-1,1]){
 let arm=group(torso,s*W*.923,L*.784),a=L*.407,fore=group(arm,0,-a),hand=group(fore,0,-a*.86),f=factor
 parent=arm
 loft([[-a-.04,.168*f,.169*f],[-a*.55,.21*f,.206*f],[-a*.13,.213*f,.216*f],[.14,.167*f,.189*f]],skin)
 loft([[-a*.74,.244*f,.248*f],[-a*.67,.245*f,.249*f],[-a*.16,.263*f,.26*f],[.085,.233*f,.23*f],[.202,.114*f,.143*f],[.214,.055*f,.076*f]],orange)
 for(let j of [.57,.675])loft([[-a*j-.043,.253*f,.256*f],[-a*j,.254*f,.259*f]],cream)
 bake(arm);parent=fore
 S(0,0,0,.171*f,.167*f,.172*f,skin)
 loft([[-a*.905,.118*f,.13*f],[-a*.56,.143*f,.168*f],[-a*.23,.177*f,.186*f],[0,.168*f,.171*f]],skin)
 if(s===-1){loft([[-a*.813,.146*f,.157*f],[-a*.67,.152*f,.162*f]],black);B(-.142*f,-a*.74,.039,.061,.17,.182,gold,.024)}
 else for(let j of [.67,.751])loft([[-a*j-.045,.147*f,.16*f],[-a*j,.151*f,.17*f]],teal)
 bake(fore);parent=hand
 let size=[1,1.25,1.63][index];hand.scale.setScalar(size)
 S(0,-.116,0,.137,.183,.16,skin)
 for(let j=0;j<4;j++)S(-s*.013,-.238+Math.abs(j-1.6)*.015,-.111+j*.076,.106,.114,.046,skin)
 S(-s*.075,-.12,.129,.081,.12,.083,skin).rotation.x=.45
 bake(hand)
 let thigh=group(hips,s*W*.481,-.09),b=(leg-.09-.295*f)/2,knee=group(thigh,0,-b),foot=group(knee,0,-b)
 parent=thigh
 loft([[-b-.062,.232*f,.245*f],[-b*.84,.262*f,.27*f],[-b*.5,.293*f,.301*f],[-.12,.307*f,.337*f],[.136,.259*f,.281*f]],navy)
 B(s*.275*f,-b*.528,.018,.114*f,.455*b,.384*f,denim,.065)
 B(s*.322*f,-b*.389,.018,.07*f,.143*b,.396*f,0x3c5966,.033)
 B(s*.327*f,-b*.565,.114*f,.023,.1,.047,orange)
 bake(thigh);parent=knee
 S(0,0,0,.232*f,.222*f,.243*f,navy)
 loft([[-b,.174*f,.199*f],[-b*.78,.203*f,.217*f],[-b*.68,.246*f,.228*f],[-b*.55,.223*f,.232*f],[-b*.31,.254*f,.248*f],[0,.235*f,.246*f]],navy)
 loft([[-b,.198*f,.199*f],[-b*.83,.204*f,.215*f]],denim)
 bake(knee);parent=foot;foot.scale.set(f,f,f)
 B(0,-.202,.114,.51,.167,.849,cream,.077);B(0,-.251,.116,.514,.064,.843,0xb87a4d,.026)
 B(0,-.087,.102,.479,.233,.801,teal,.109);B(0,-.054,.302,.47,.16,.409,cream,.071)
 B(0,.012,-.072,.455,.292,.438,cream,.069);B(0,.047,-.176,.461,.113,.243,orange)
 for(let j=0;j<3;j++)B(0,.094-j*.036,.113+.068*j,.272,.044,.058,cream,.018)
 B(s*.239,-.06,.029,.026,.067,.261,orange).rotation.x=.42
 bake(foot);limbs.push({s,arm,fore,thigh,knee,foot,b})
 }
 return {pivot,body,hips,torso,head,limbs,leg,H}
}
// Nico · Santa Palma. Las cotas del cuerpo están en unidades de estudio (altura 6).
const burnt=0xc4391d, tomato=0xe94c23, coral=0xff6435, ink=0x172638, jade=0x086f6b, sand=0xffe6ae, honey=0xeaa344, tan=0xbc683d, deep=0x602d24, night=0x19141e, curl=0x281d26, pants=0x243b4c, slate=0x365466

function cord(pts,r,c){return tube(pts,r,c,Math.max(4,pts.length*3))}
function band(y,w,d,h,col,z=0){return loft([[y-h/2,w*.97,d*.97,z],[y-h*.33,w,d,z],[y+h*.34,w,d,z],[y+h/2,w*.97,d*.97,z]],col)}
function patch(x,y,z,w,h,angle,paint){
 const cvs=document.createElement('canvas');cvs.width=512;cvs.height=512;let k=cvs.getContext('2d');paint(k)
 let tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let geo=new T.PlaneGeometry(w,h,24,8),p=geo.attributes.position
 for(let j=0;j<p.count;j++)p.setZ(j,-.24*p.getX(j)**2)
 geo.computeVertexNormals()
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.3,roughness:.88}));m.position.set(x,y,z);m.rotation.y=angle;parent.add(m);return m
}
function type(k,str,y,size,col){k.fillStyle=col;k.textAlign='center';k.font='italic 1000 '+size+'px Arial';k.fillText(str,256,y,487)}
function palmPrint(k){
 k.fillStyle='#ffbb46';k.beginPath();k.arc(256,246,236,0,2*pi);k.fill()
 k.strokeStyle='#ffefba';k.lineWidth=15;k.stroke()
 k.fillStyle='#142e3b';k.fill(new Path2D('M190 410Q285 285 232 166 Q160 185 123 295 Q103 189 171 159 L56 184 Q123 94 204 128 L135 56 Q239 83 253 127 Q352 16 418 92 L297 138 Q417 109 461 218 L311 168 Q383 217 339 302 L269 167 Q319 299 248 410Z'))
 for(let i=0;i<3;i++)k.fillRect(79+i*34,347+i*27,354-i*68,14)
}
function nicoFace(g){
 parent=g;seed=341;g.userData.face=true
 const d=g.userData;d.eyes=[];d.brows=[];d.rings=[]
 let faceMesh=loft([[.005,.124,.148,.086],[.024,.19,.214,.069],[.055,.242,.26,.055],[.096,.273,.276,.042],[.148,.315,.292,.039],[.197,.34,.312,.026],[.254,.356,.323,.016],[.302,.368,.331,.011],[.351,.377,.342,.006],[.39,.38,.344,.001],[.442,.38,.344,-.006],[.492,.382,.352,-.007],[.56,.379,.351,-.011],[.65,.373,.34,-.014],[.73,.34,.308,-.021],[.828,.25,.23,-.025],[.874,.119,.133,-.03]],tan,64,.79)
 let v=faceMesh.geometry.attributes.position
 for(let i=0;i<v.count;i++){
  let x=v.getX(i),y=v.getY(i)
  if(v.getZ(i)<.1)continue
  let bump=(a,b,w,h)=>Math.exp(-((Math.abs(x)-a)**2/w+(y-b)**2/h))
  v.setZ(i,v.getZ(i)+.026*bump(0,.348,.0019,.008)+.009*bump(.2,.35,.006,.003)-.017*bump(.145,.43,.005,.002))
 }
 faceMesh.geometry.computeVertexNormals()
 // El degradado sigue la propia superficie de la mandíbula.
 const rings=faceMesh.geometry.attributes.position
 for(let j=0;j<390;j++){
  const t=rand()*4.6+.24,row=Math.floor(t),u=t-row
  let col=2+Math.floor(rand()*28),p0=vec().fromBufferAttribute(rings,row*64+col),p1=vec().fromBufferAttribute(rings,(row+1)*64+col),q=p0.lerp(p1,u)
  if(Math.abs(q.x)<.12&&q.y>.126||q.y>.146+.29*Math.abs(q.x))continue
  q.z+=.0012;q.x*=1.005
  let h=.003+rand()*.005
  let m=mesh(new T.CylinderGeometry(.0006,.00145,h,4),j%3?0x452a29:0x603837,q.x,q.y,q.z)
  m.rotation.z=q.x*.8+rand()*.29;m.rotation.x=.37
 }
 let mouth=group(g,0,.184,.339);d.mouth=mouth;parent=mouth
 tapered([[-.103,.006,-.013],[-.046,-.009,.003],[.021,-.011,.005],[.096,.012,-.011]],[.001,.014,.014,.001],0xa94e3d)
 tapered([[-.102,.008,-.013],[-.037,.009,.006],[0,.008,.008],[.033,.01,.006],[.099,.015,-.01]],[.002,.01,.007,.01,.001],0x713326)
 cord([[-.103,.006,-.012],[-.048,.001,.012],[.035,.001,.013],[.1,.014,-.011]],.0048,0x391925)
 bake(mouth);parent=g
 loft([[.265,.032,.019,.355],[.279,.055,.033,.362],[.303,.059,.046,.362],[.325,.044,.035,.355],[.372,.034,.025,.345],[.445,.029,.017,.333],[.489,.021,.011,.334]],tan,28)
 for(let s of [-1,1]){
  S(.382*s,.322,-.012,.077,.113,.063,tan)
  S(.422*s,.326,.032,.031,.072,.028,0x93492d)
  cord([[s*.409,.285,.054],[s*.435,.312,.051],[s*.439,.361,.041],[s*.421,.383,.044],[s*.396,.371,.05]],.011,0xd58858)
  S(.407*s,.303,.05,.016,.027,.014,0xd38356)
  if(s>0){let earring=group(g,.421,.261,.046);parent=earring;hoop(0,-.038,0,.039,.008,gold);bake(earring);d.rings.push(earring);parent=g}
  else S(-.412,.237,.048,.016,.016,.016,gold)
  S(.048*s,.289,.361,.026,.021,.023,0xb96339)
  S(.041*s,.277,.383,.012,.006,.007,deep)
  tapered([[s*.005,.231,.348],[s*.059,.234,.346],[s*.104,.219,.335],[s*.128,.198,.324]],[.01,.018,.012,.001],night)
  for(let i=0;i<5;i++)cord([[s*(.026+i*.018),.241-.003*i,.352-i*.003],[s*(.032+i*.019),.221-.004*i,.35-i*.003]],.0022,0x56352e)
  const eye=group(g,s*.142,.431,.32);parent=eye;eye.rotation.y=s*.246;eye.rotation.z=s*.082
  S(0,0,0,.103,.063,.036,0xfff2dc)
  const iris=group(eye,-s*.008,0,.032);parent=iris;iris.userData.finish='iris'
  S(0,0,0,.049,.054,.013,0x2a1817);S(0,0,.004,.045,.05,.012,0x784023)
  for(let i=0;i<24;i++){
   let t=i*pi/12
   let m=S(.035*Math.cos(t),.039*Math.sin(t),.013,.002,.008,.002,i%2?0xa35b2d:0x502e20);m.rotation.z=t-pi*.5
  }
  S(0,.002,.015,.029,.036,.009,0x100f19)
  S(-.014,.021,.024,.0095,.011,.003,0xffffff);S(.014,-.015,.023,.004,.004,.003,0xffe7bb)
  bake(iris)
  let upper=group(eye),lower=group(eye)
  for(let [lid,side] of [[upper,1],[lower,-1]]){
   parent=lid
   let arc=[[-.105,0,0],[-.064,.042*side,.019],[0,.053*side,.027],[.067,.041*side,.018],[.104,0,0]]
   tapered(arc,[.003,.009,.011,.009,.003],side===1?night:0x9a4a30)
   let points=[],idx=[]
   for(let i=0;i<=20;i++){
    let t=i/20,x=.104*(2*t-1),a=Math.sin(t*pi)**.76
    for(let j=0;j<4;j++){
     let u=j/3
     points.push(x,side*(.053*a+u*(.038-.01*a)),a*(.031-.039*u*u)-.007)
     let k=i*4+j;if(i&&j)idx.push(k-5,k-1,k,k-5,k,k-4)
    }
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.computeVertexNormals()
   let cover=mesh(geo,tan);cover.material=cover.material.clone();cover.material.side=T.DoubleSide;cover.userData.keep=true
   bake(lid)
  }
  bake(eye);d.eyes.push({eye,iris,upper,lower,s})
  let brow=group(g,s*.15,.523,.336);brow.rotation.y=s*.25;parent=brow
  tapered([[-s*.099,-.007,-.002],[-s*.055,-.002,.009],[s*.033,.016,.008],[s*.083,.016,-.001],[s*.122,-.009,-.017]],[.011,.024,.023,.016,.001],night,22)
  if(s===1)cord([[.047,.002,.028],[.059,.038,.024]],.0043,tan)
  bake(brow);d.brows.push({brow,s});parent=g
  for(let j=0;j<3;j++)S(s*(.19+j*.023),.349+.006*(j%2),.329-.007*j,.004,.004,.006,0x85402b)
 }
 // Casquete continuo con línea de corte, crestas y mechones curvos de grosor variable.
 let scalp=loft([[.569,.38,.336,-.031],[.62,.39,.357,-.023],[.711,.398,.356,-.028],[.818,.34,.311,-.028],[.91,.222,.218,-.03],[.95,.104,.12,-.021]],night,64)
 let sp=scalp.geometry.attributes.position
 for(let i=0;i<sp.count;i++){
  let x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),w=Math.max(0,(.72-y)/.151)
  sp.setY(i,y+w*(.043-.275*(1-T.MathUtils.smoothstep(z,-.29,.165))-.012*Math.cos(x*13)))
 }
 scalp.geometry.computeVertexNormals()
 S(0,.558,-.215,.331,.274,.175,hair)
 for(let j=0;j<5;j++)for(let i=0;i<24-j*4;i++){
  let a=i*2*pi/(24-j*4)+.43*j,r=.339-.26*(j/4)**1.62,y=.685+.201*Math.sin(j*.39)+.041*rand()+.031*Math.cos(a+.48*j)
  let path=[],dir=vec(Math.cos(a),0,Math.sin(a)),side=vec(-Math.sin(a),0,Math.cos(a)),scale=.82+.27*rand()
  for(let k=0;k<8;k++){
   let u=k/7,t=u*5.36-1.11+.18*Math.cos(a*4)
   path.push(dir.clone().multiplyScalar(r+Math.cos(t)*.052*scale).addScaledVector(side,(u-.48)*.163*scale).add(vec(-.01*j,y+.061*Math.sin(t)*scale,-.026)).toArray())
  }
  tapered(path,[.02,.051,.056,.046,.026,.002],[0x211821,0x281d26,0x312229,0x19141e][i%4],13,7)
  tapered(path.slice(1,7).map(([x,y,z])=>[x+dir.x*.043,y+.021,z+dir.z*.043]),[.001,.008,.005,.001],0x432d2c,10,5)
 }
 bake(g)
}

function makeHand(hand,s){
 parent=hand
 const bones=[],fingers=[],pieces=[]
 function bind(part){
  const bone=new T.Bone()
  part.add(bone);bones.push(bone)
 }
 bind(hand)
 const lengths=[.227,.282,.302,.272]
 const nailTint=new T.Color(tan).lerp(new T.Color(0xf4b999),.39).getHex()
 function nail(rows,origin,rot){
  const tmp=loft(rows,nailTint,12,.9),geo=tmp.geometry
  parent.remove(tmp)
  if(rot)geo.applyQuaternion(rot)
  geo.translate(origin.x,origin.y,origin.z)
  const count=geo.attributes.position.count,idx=new Uint16Array(count*4),wt=new Float32Array(count*4)
  for(let i=0;i<count;i++){idx[i*4]=bones.length-1;wt[i*4]=1}
  finishGeometry(geo,nailTint,'skin',hand)
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4))
  pieces.push(geo)
 }
 for(let j=0;j<4;j++){
  const L=lengths[j],r=[.042,.045,.046,.044][j]
  const finger=group(hand,.053*s,-.204-.019*Math.sin(j/3*pi),(j-1.5)*.099)
  const mid=group(finger,0,-L*.43),tip=group(mid,0,-L*.29)
  fingers.push({finger,mid,tip,j})
  bind(finger);bind(mid);bind(tip)
  nail([[1.05,.22,.635],[1.02,.47,.68],[.96,.55,.705],[.89,.52,.729],[.855,.3,.74]].map(([u,w,d])=>[-L*u,r*.112,r*w,0,s*r*d]),finger.position)
 }
 const thumb=group(hand,-s*.095,-.103,.153),end=group(thumb,0,-.139,0)
 thumb.rotation.set(-.72,0,-s*.55)
 bind(thumb);bind(end)
 nail([[-.253,.017,.007,.039],[-.237,.03,.008,.047],[-.199,.031,.008,.05],[-.18,.019,.006,.052]],thumb.position,thumb.quaternion)
 // Malla cerrada generada por estudio/palma.py, reflejada para la izquierda.
 const decode=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)).buffer
 const xyz=new Int16Array(decode('qeHI4SgfE+KT4DQfUeK/4B0eB+LP4eQdjuHD4bAg/+GG4LAgweHO4SwiJ+Kl4CQiLOLY4VAjb+LX4CMje+FL4x4f5OFK48MdXOFL468gluFL4zQiC+JL42kjneHV5CQf9eHM5Ncdg+HZ5LAgt+HN5C4iI+LB5Fcj+eEd5i8fJ+Lq5Q8e7uEp5rAgF+IE5igiYuLM5S0ju+Kv3xcfjuPR3iYfuuMg3/odH+Mk4IEdoOKW37AgduO+3q8g0OLH30AipOPm3i8iReNE4Lcj2+ND30wjpOKw4fccsuOY4GgcY+O84QkcsePR4Qol3+Oz4LMk2eK94SwkeOJI47scTuNE46gbjONL4yslseJL41QkLuPy5MMb6OPT4+Ua0eP15OEae+Lr5N4cqePJ5BMl0OLc5DYkbOOi5tEb1uMf5usas+KS5mkd0uPu5cEkNuNl5sMjTOML6IYdqeMO6D8cKuMv6A4fgOIU5xEfWONL6LIghOIw57IgeOPg5zgiuOLt5kUiyeN+51Ij0eMY6ZQd7uP/6Igcy+Mh6fYe5+MZ6SMgiOQD3qsgZOWK3aUgcOWV3Y8fv+QQ3gYf6OQm3kUigOWf3aghK+SQ3+Icx+S03oEdR+Uq334c0OQq4N4b7+Q+4BIlZ+VV36Yk7OTk3sMjVOS230YkS+ST4VQbceXP4AYbMOXU4ZsaDuS14ggbzeRZ4z4afuVO414mkuVm4k0m9+TE4cklpuRN4+Ulj+T95BYaiOX342oZZuUX5SoZkOU75FIm8eTb5NMlYeSo5jgaNuWd5g4ZluQ86CgaNeU06PwYGORQ6FAb7OM85xIbXuVo57Qk4+Rp5iQlRuQC51Ek5+QI6L0j3eS66UgaVOW06REZbOSu6d0bOOVd6SkiXeSZ6GIiF+Tt6EMhxuTI6aoggOXs6CIjRuUE604ageXN6j4ZFuUe69EbGOUk62gdZ+QD6nQdPeX56usef+QA6gYfduW+6hIgxuXC3X4ea+Zw3SYf2Oaf3TceUOYc3oUd5uXh4q0ZeubN4fsZAOd44kwZh+aA4/QYA+aX5hgYb+b35EcYDueD5XcXzOaw5jIX4uU66PYXu+ZF6NEWtObx6c0WPee66BsWNueP6RMW6OXb6RIYC+Z265sYu+Zu6zgX9Obi6p8hcuYP6j8i2uVu6iwhguZg64Ygt+YJ7ZkY/uaZ7HkXW+Ye7Ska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'))
 const faces=new Uint16Array(decode('AwACAAEAAAAAAAEABQAEAAQABQAHAAYABgAHAAkACAALAAMAAAAKAAoAAAAEAAwADAAEAAYADQANAAYACAAOABAACwAKAA8ADwAKAAwAEQARAAwADQASABIADQAOABMAFQAQAA8AFAAUAA8AEQAWABYAEQASABcAFwASABMAGAAcABsAGgAZABkAGgAeAB0AHQAeACAAHwAfACAAIgAhACUAJAAcACMAKAAhACcAJgAqACUAIwApACwAKAAmACsALwAuACoALQAtACoAKQAwADIALAArADEANAAvAC0AMwAzAC0AMAA1ADcAMgAxADYAOQAzADUAOAA4ADUAOwA6ADoAOwA9ADwAPAA9AD8APgA+AD8ANwBAAEIAOQA4AEEAQQA4ADoAQwBDADoAPABEAEgARwBGAEUARQBGAEoASQBOAE0ATABLAFIAUQBQAE8AVQBUAE4AUwBXAFUAUwBWAFsAWgBZAFgAXgBdAFcAXABgAFsAWABfAGIAXgBcAGEAZABiAGEAYwBjAGEAZgBlAGoAaQBoAGcAbABkAGMAawBrAGMAZQBtAHEAcABvAG4AbgBvAGoAcgB0AGwAawBzAHMAawBtAHUAdQBtAHcAdgB2AHcAeQB4AHgAeQBxAHoAfgB9AHwAewCCAIEAgAB/AIYAhQCEAIMAiACGAIMAhwCLAIoAiACJAIkAiACHAIwAjgCJAIwAjQCSAJEAkACPAJQAjgCNAJMAkwCNAJYAlQCVAJYAmACXAJcAmACaAJkAmQCaAJwAmwCbAJwAkgCdAJ8AkwCVAJ4AngCVAJcAoACgAJcAmQChAKUApACjAKIAqACnAKUApgCqAKgApgCpAK4ArQCsAKsAsACuAKsArwCyALAArwCxALEArwC0ALMAuAC3ALYAtQC6ALEAswC5ALkAswC8ALsAuwC8AL4AvQC9AL4AuAC/AMAAwQDCAMMAxADFAMEAwADGAMcAxQDEAMgAyQDKAMsAzADNAM4AzwDQAMwAzwDRANUA1ADTANIA1wDVANIA1gDZANcA1gDYANwA2wDZANoA2gDZANgA3QDhAOAA3wDeAOMA3ADaAOIA4gDaAN0A5ADnAOYA4QDlAOoA6QDjAOgA6ADjAOIA6wDrAOIA5ADsAOwA5ADuAO0A8QDwAOcA7wDzAOoA6ADyAPIA6ADrAPQA9ADrAOwA9QD1AOwA7QD2APYA7QD4APcA9wD4APoA+QD5APoA/AD7AP4A8gD0AP0A/QD0APUA/wD/APUA9gAAAQAB9gD3AAEBAgEDAQQBBQEGAQcBAwECAQgBCQEKAQsBDAENAQgBDgEPAQwBDgEQAREBEgETARQBFQERARQBFgEaARkBGAEXAR0BHAEaARsBGwEaARcBHgEhASABHQEfAR8BHQEbASIBJQEkASEBIwEjASEBHwEmASYBHwEiAScBKQElASMBKAEoASMBJgEqAS0BLAEpASsBKwEpASgBLgEuASgBKgEvATMBMgExATABNQEtASsBNAE0ASsBLgE2ATYBLgEvATcBNwEvATkBOAE9ATwBOwE6AToBOwEzAT4BQAE1ATQBPwE/ATQBNgFBAUEBNgE3AUIBQgE3ATgBQwFDATgBRQFEAUQBRQFHAUYBRgFHAUkBSAFIAUkBPQFKAUwBPwFBAUsBSwFBAUIBTQFNAUIBQwFOAU4BQwFEAU8BTwFEAUYBUAFQAUYBSAFRAVMBTQFOAVIBVAFVAVYBVwFYAVkBVQFUAVoBWwFcAV0BXgFfAVsBWgFgAVcBXwFeAWEBVAFXAWABYgFYAVQBYQFjAWQBWAFiAWUBYwFiAWYBZwFlAWYBaAFpAWoBZQFnAWsBbAFtAW4BcgFxAXABbwFzAWsBbgF0AXgBdwF2AXUBdQF2AXIBeQF8AXsBeAF6AXoBeAF1AX0BgAF/AXwBfgF+AXwBegGBAYQBgwGAAYIBggGAAX4BhQGFAX4BgQGGAYgBhAGCAYcBhwGCAYUBiQGLAYgBhwGKAYoBhwGJAYwBjgGLAYoBjQGNAYoBjAGPAZMBkgGRAZABlQGOAY0BlAGUAY0BjwGWAZYBjwGYAZcBmwGaAZMBmQGdAZUBlAGcAZwBlAGWAZ4BngGWAZcBnwGfAZcBoQGgAaABoQGjAaIBpwGmAaUBpAGkAaUBqQGoAagBqQGbAaoBrAGcAZ4BqwGrAZ4BnwGtAa0BnwGgAa4BrgGgAaIBrwGvAaIBpwGwAbABpwGkAbEBsQGkAagBsgG0Aa0BrgGzAbMBrgGvAbUBtgG3AbgBuQG6AbsBtwG2AbwBvQG+Ab8BwAHBAb0BvAHCAcMBwQHAAcQBwgHAAcUBxgHHAcQByAHMAcsBygHJAckBygHOAc0B0gHRAdABzwHPAdAB1AHTAdMB1AHMAdUB2AHXAdIB1gHWAdIBzwHZAdwB2wHYAdoB2gHYAdYB3QHeAd8B4AHhAeQB4wHcAeIB4gHcAdoB5QHnAeQB4gHmAeoB6QHnAegB6AHnAeYB6wHvAe4B7QHsAewB7QHxAfAB8AHxAfMB8gHyAfMB9QH0AfQB9QH3AfYB9gH3AeoB+AH4AeoB6AH5AfkB6AHrAfoB/gH9AfwB+wEAAu8B7AH/Af8B7AHwAQECAQLwAfIBAgICAvIB9AEDAgMC9AH2AQQCBAL2AfgBBQIFAvgB+QEGAgYC+QH6AQcCCgIJAv4BCAIMAgAC/wELAgsC/wEBAg0CDQIBAgICDgIOAgICAwIPAg8CAwIEAhACEAIEAgUCEQIRAgUCBgISAhICBgIHAhMCFgIVAgoCFAIYAgwCCwIXAhcCCwINAhkCGQINAg4CGgIaAg4CDwIbAhsCDwIQAhwCHAIQAhECHQIdAhECEgIeAh4CEgITAh8CIgIhAhYCIAIkAhcCGQIjAiMCGQIaAiUCJQIaAhsCJgImAhsCHAInAicCHAIdAigCKAIdAh4CKQIpAh4CHwIqAioCHwIsAisCLwIuAiICLQIxAiQCIwIwAjACIwIlAjICMgIlAiYCMwIzAiYCJwI0AjQCJwIoAjUCNQIoAikCNgI2AikCKgI3AjcCKgIrAjgCOAIrAjoCOQI5AjoCPAI7AkACPwI+Aj0CPQI+AkICQQJBAkICLwJDAkUCMQIwAkQCRAIwAjICRgJGAjICMwJHAkcCMwI0AkgCSgI3AjgCSQJJAjgCOQJLAksCOQI7AkwCTAI7Ak4CTQJNAk4CQAJPAk8CQAI9AlACUgJFAkQCUQJRAkQCRgJTAlMCRgJHAlQCVAJHAkgCVQJXAlICUQJWAlYCUQJTAlgCWAJTAlQCWQJZAlQCVQJaAlwCVwJWAlsCWwJWAlgCXQJdAlgCWQJeAl4CWQJaAl8CYQJcAlsCYAJgAlsCXQJiAmICXQJeAmMCYwJeAl8CZAJmAmECYAJlAmUCYAJiAmcCZwJiAmMCaAJoAmMCZAJpAmsCZgJlAmoCagJlAmcCbAJsAmcCaAJtAm0CaAJpAm4CbwJwAnECcgJzAnQCdQJ2AncCeAJvAnkCegJ7AngCdwJ8AnoCdwJ9An4CfwJ6AnwCgwKCAoECgAKAAoEChQKEAoQChQKHAoYChgKHAokCiAKKAn4CfAKLAo4CjQKDAowCjAKDAoACjwKQAooCiwKRApQCkwKOApICkgKOAowClQKWApACkQKXApoCmQKUApgCmAKUApICmwKeAp0CmgKcApwCmgKYAp8CoAKhAqICowKmAqUCngKkAqQCngKcAqcCpwKcAp8CqAKsAqsCqgKpAqkCqgKuAq0CrQKuArACrwKvArACpgKxArECpgKkArICsgKkAqcCswK3ArYCtQK0ArQCtQK5ArgCuAK5AqwCugK8ArcCtAK7ArsCtAK4Ar0CvQK4AroCvgLAArwCuwK/Ar8CuwK9AsECwQK9Ar4CwgLGAsUCxALDAsgCwAK/AscCxwK/AsECyQLJAsECwgLKAs0CzALGAssCzwLIAscCzgLOAscCyQLQAtACyQLKAtEC0QLKAtMC0gLWAtUCzQLUAtgCzgLQAtcC1wLQAtEC2QLZAtEC0gLaAt0C3ALWAtsC3wLYAtcC3gLeAtcC2QLgAuAC2QLaAuEC5QLkAuMC4gLiAuMC5wLmAuYC5wLpAugC7QLsAusC6gLqAusC3QLuAvAC3wLeAu8C7wLeAuAC8QLxAuAC4QLyAvQC5QLiAvMC8wLiAuYC9QL1AuYC6AL2AvYC6AL4AvcC9wL4AvoC+QL5AvoC/AL7AvsC/AL+Av0C/QL+AgAD/wL/AgAD7QIBAwMD8ALvAgIDAgPvAvECBAMEA/EC8gIFAwcD9ALzAgYDBgPzAvUCCAMIA/UC9gIJAwkD9gL3AgoDCgP3AvkCCwMNAwMDAgMMAwwDAgMEAw4DDgMEAwUDDwMRAwcDBgMQAxADBgMIAxIDEgMIAwkDEwMVAw0DDAMUAxQDDAMOAxYDFgMOAw8DFwMZAxEDEAMYAxgDEAMSAxoDGgMSAxMDGwMdAxUDFAMcAxwDFAMWAx4DHgMWAxcDHwMhAxkDGAMgAyADGAMaAyIDIgMaAxsDIwMlAx0DHAMkAyQDHAMeAyYDJgMeAx8DJwMpAyEDIAMoAygDIAMiAyoDKgMiAyMDKwMsAy0DLgMvAzADMQMtAywDMgMzAzEDMAM3AzYDNQM0AzQDNQM5AzgDOAM5AzsDOgM6AzsDPQM8AzwDPQM/Az4DQANBA0IDQwNEAy8DQQNAA0UDMgMwA0YDRwNIAzIDRQNMA0sDSgNJA0kDSgNOA00DTQNOAzcDTwNQA1EDRwNSA1YDVQNUA1MDUwNUA1gDVwNXA1gDWgNZA1kDWgNMA1sDWwNMA0kDXANcA0kDTQNdA14DUANSA18DYwNiA2EDYANgA2EDZQNkA2QDZQNWA2YDZgNWA1MDZwNnA1MDVwNoA2gDVwNZA2kDaQNZA1sDagNqA1sDXANrA2wDXgNfA20DcANvA2MDbgNuA2MDYANxA3EDYANkA3IDcgNkA2YDcwNzA2YDZwN0A3QDZwNoA3UDdQNoA2kDdgN2A2kDagN3A3gDbANtA3kDfAN7A3ADegN6A3ADbgN9A30DbgNxA34DfgNxA3IDfwN/A3IDcwOAA4ADcwN0A4EDgQN0A3UDggOCA3UDdgODA4QDeQOFA4YDiAN8A3oDhwOHA3oDfQOJA4kDfQN+A4oDigN+A38DiwOLA38DgAOMA4wDgAOBA40DjQOBA4IDjgOPA4QDhgOQA5MDkgOIA5EDkQOIA4cDlAOUA4cDiQOVA5UDiQOKA5YDmQOYA5MDlwOXA5MDkQOaA5wDmQOXA5sDmwOXA5oDnQOfA5wDmwOeA54DmwOdA6ADogOfA54DoQOhA54DoAOjA6UDoQOjA6QDpwOlA6QDpgOmA6QDqQOoA60DrAOrA6oDrwOnA6YDrgOuA6YDqAOwA7MDsgOtA7EDtQOvA64DtAO0A64DsAO2A7oDuQO4A7cDtwO4A7MDuwO9A7UDtAO8A7wDtAO2A74DwgPBA8ADvwO/A8ADxAPDA8MDxAPGA8UDxQPGA7oDxwPJA70DvAPIA8gDvAO+A8oDzgPNA8wDywPLA8wDwgPPA88DwgO/A9AD0gPJA8gD0QPRA8gDygPTA9UDzgPLA9QD1APLA88D1gPYA9ID0QPXA9cD0QPTA9kD2wPVA9QD2gPaA9QD1gPcA94D2APXA90D3QPXA9kD3wPhA9sD2gPgA+AD2gPcA+ID5gPlA+QD4wPjA+QD6APnA+cD6APqA+kD7gPtA+wD6wPrA+wD8APvA+8D8APyA/ED8QPyA/QD8wPzA/QD9gP1A/UD9gP4A/cD9wP4A/oD+QP5A/oD/AP7A/sD/APmA/0DAQQABP8D/gMCBAMEBAQFBAYEBwQDBAIECwQKBAkECAQIBAkE7gMMBAwE7gPrAw0EDQTrA+8DDgQOBO8D8QMPBA8E8QPzAxAEEATzA/UDEQQRBPUD9wMSBBMEAgQFBBQEFQQGBAIEEwQWBBcEBgQVBBgEGQQXBBYEHQQcBBsEGgQaBBsECwQeBB4ECwQIBB8EHwQIBAwEIAQgBAwEDQQhBCEEDQQOBCIEIwQWBBUEJAQlBBgEFgQjBCgEJwQdBCYEJgQdBBoEKQQpBBoEHgQqBCoEHgQfBCsELAQjBCQELQQuBCUEIwQsBDAEKAQmBC8ELwQmBCkEMQQxBCkEKgQyBDMELgQsBDQENwQ2BDAENQQ1BDAELwQ4BDgELwQxBDkEOwQ3BDUEOgQ6BDUEOAQ8BDwEOAQ5BD0EPwQ7BDoEPgQ+BDoEPARABEMEQgQ/BEEEQQQ/BD4ERARGBEMEQQRFBEUEQQREBEcESQRFBEcESARLBEkESARKBE0ESwRKBEwETARKBE8ETgRTBFIEUQRQBFUETQRMBFQEVARMBE4EVgRYBFQEVgRXBFoEWARXBFkEXARaBFkEWwRgBF8EXgRdBGIEXARbBGEEZgRlBGQEYwRjBGQEaARnBGoEYgRhBGkEbQRsBGYEawRvBGoEaQRuBHEEbQRrBHAEcwRvBG4EcgR1BHEEcAR0BHkEeAR3BHYEdgR3BHsEegR6BHsEfQR8BHwEfQR/BH4EfgR/BIEEgASABIEEgwSCBIIEgwSFBIQEhASFBIcEhgSGBIcEiQSIBIgEiQSLBIoEigSLBI0EjASRBJAEjwSOBJUElASTBJIEkgSTBHkElgSWBHkEdgSXBJcEdgR6BJgEmwSaBJUEmQSZBJUEkgScBJwEkgSWBJ0EngSfBKAEoQSkBKMEmwSiBKIEmwSZBKUEpgSnBKgEqQSsBKsEpASqBKoEpASiBK0ErwSsBKoErgSuBKoErQSwBLEEsgSzBLQEtwS2BK8EtQS1BK8ErgS4BLkEsQS0BLoEvAS3BLUEuwS7BLUEuAS9BL4EuQS6BL8EwQS8BLsEwATABLsEvQTCBMMEvgS/BMQExgTBBMAExQTHBMMExATIBMoExgTFBMkEzATKBMkEywTLBMkEzgTNBNAEzATLBM8EzwTLBM0E0QTTBM8E0QTSBNUE0wTSBNQE1wTVBNQE1gTWBNQE2QTYBNsE1gTYBNoE3wTeBN0E3AThBNsE2gTgBOME4QTgBOIE5wTmBOUE5ATpBOME4gToBO0E7ATrBOoE6gTrBOcE7gTwBOkE6ATvBPIE7QTqBPEE9ATwBO8E8wT2BPIE8QT1BPoE+QT4BPcE9wT4BPwE+wT7BPwE/gT9BP0E/gQABf8E/wQABQIFAQUBBQIFBAUDBQMFBAUGBQUFBQUGBQgFBwUHBQgFCgUJBQkFCgUMBQsFCwUMBQ4FDQUNBQ4FEAUPBQ8FEAUSBREFEQUSBRQFEwUYBRcFFgUVBRUFFgX6BBkFHQUcBRsFGgUhBSAFHwUeBR4FHwUYBSIFJgUlBSQFIwUpBSgFIQUnBScFIQUeBSoFLQUsBSkFKwUrBSkFJwUuBS8FMAUxBTIFNQU0BS0FMwUzBS0FKwU2BTcFOAUvBTkFOwU1BTMFOgU6BTMFNgU8BT4FOwU6BT0FQAU+BT0FPwVDBUIFQAVBBUEFQAU/BUQFRgVDBUEFRQVFBUEFRAVHBUkFRgVFBUgFSAVFBUcFSgVMBUgFSgVLBU4FTAVLBU0FUQVNBVAFTwVTBVEFTwVSBVUFUwVSBVQFWQVYBVcFVgVcBVQFWwVaBV4FXAVaBV0FYgVhBWAFXwVkBV4FXQVjBWYFZAVjBWUFaAVmBWUFZwVsBWsFagVpBW4FaAVnBW0FcAVsBWkFbwV0BXMFcgVxBXEFcgV2BXUFdQV2BXgFdwV3BXgFegV5BXkFegV8BXsFewV8BX4FfQV9BX4FgAV/BX8FgAWCBYEFgQWCBYQFgwWDBYQFhgWFBYoFiQWIBYcFhwWIBYwFiwWQBY8FjgWNBZQFkwWSBZEFkQWSBYoFlQWZBZgFlwWWBZ0FnAWbBZoFmgWbBZQFngWhBaAFnQWfBZ8FnQWaBaIFpAWhBZ8FowWnBaYFpAWlBakFpwWlBagFqgWrBawFrQWwBa8FqQWuBa4FqQWoBbEFswWwBa4FsgWyBa4FsQW0BbYFswWyBbUFuAW2BbUFtwW6BbgFtwW5BbwFugW5BbsFuwW5Bb4FvQXABbsFvQW/BcMFvwXCBcEFxQXDBcEFxAXJBcgFxwXGBcsFyQXGBcoFzwXOBc0FzAXSBdEFzwXQBdYF1QXUBdMF0wXUBdgF1wXXBdgF2gXZBdkF2gXcBdsF4AXfBd4F3QXdBd4F4gXhBeEF4gXkBeMF6AXnBeYF5QXlBeYF6gXpBe4F7QXsBesF6wXsBeAF7wXzBfIF8QXwBfcF9gX1BfQF9AX1Be4F+AX7BfoF9wX5Bf4F/QX7BfwFAAb+BfwF/wUDBgIGAAYBBgQGBQYGBgcGCQYDBgEGCAYMBgsGCQYKBg0GDgYPBhAGEgYMBgoGEQYUBhIGEQYTBhYGFAYTBhUGGAYWBhUGFwYZBhoGGwYcBiAGHwYeBh0GIwYdBiIGIQYlBiMGIQYkBigGJAYnBiYGLAYrBioGKQYuBiwGKQYtBjAGLgYtBi8GNAYzBjIGMQY2BjQGMQY1BjoGOQY4BjcGNwY4BjwGOwY7BjwGPgY9BkIGQQZABj8GPwZABkQGQwZDBkQGRgZFBkoGSQZIBkcGTgZNBkwGSwZSBlEGUAZPBlYGVQZUBlMGWQZYBlYGVwZbBlkGVwZaBl4GXQZbBlwGYgZhBmAGXwZkBl4GXAZjBmgGZwZmBmUGaQZqBmsGbAZuBmgGZQZtBnIGcQZwBm8GdAZyBm8GcwZ3BnMGdgZ1BnsGegZ5BngGfwZ+Bn0GfAaDBoIGgQaABocGhgaFBoQGiwaKBokGiAaPBo4GjQaMBpIGkQaPBpAGlgaVBpQGkwaZBpMGmAaXBpwGlwabBpoGoAafBp4GnQakBqMGogahBqYGpAahBqUGqgapBqgGpwauBq0GrAarBrAGrgarBq8GsQayBrMGtAa4BrcGtga1BrsGtQa6BrkGvAa9Br4GvwbABr8GwQbCBsYGxQbEBsMGxwbCBsgGyQbNBswGywbKBsoGywbPBs4GzgbPBtEG0AbQBtEG0wbSBtIG0wbVBtQG2QbYBtcG1gbdBtwG2wbaBuAG3wbdBt4G4wbiBuAG4QbnBuYG5QbkBusG6gbpBugG7wbuBu0G7AbxBu8G7AbwBvUG9AbzBvIG9gb3BvgG+Qb9BvwG+wb6BgEHAAf/Bv4GAwcBB/4GAgcHBwYHBQcEBwkHAwcCBwgHDQcMBwsHCgcRBxAHDwcOBxQHEwcNBxIHEgcNBwoHFQcVBwoHFwcWBxoHGQcRBxgHGAcRBw4HGwcbBw4HHQccBx8HFAcSBx4HHgcSBxUHIAcgBxUHFgchByMHGgcYByIHIgcYBxsHJAckBxsHHAclBycHHwceByYHJgceByAHKAcoByAHIQcpBy0HLAcrByoHLwcjByIHLgcuByIHJAcwBzAHJAclBzEHMwcnByYHMgcyByYHKAc0BzQHKAcpBzUHOAc3By0HNgc2By0HKgc5BzkHKgc7BzoHPwc+Bz0HPAdBBy8HLgdAB0AHLgcwB0IHQgcwBzEHQwdFBzMHMgdEB0QHMgc0B0YHRgc0BzUHRwdJBzYHOQdIB0gHOQc6B0oHTAc/BzwHSwdOB0EHQAdNB00HQAdCB08HTwdCB0MHUAdTB1IHRQdRB1EHRQdEB1QHVAdEB0YHVQdVB0YHRwdWB1gHSQdIB1cHVwdIB0oHWQdbB0wHSwdaB18HXgddB1wHYwdiB2EHYAdlB1gHVwdkB2cHWwdaB2YHZgdaB2kHaAdsB2sHZQdqB2oHZQdkB20HbQdkB28HbgdyB3EHZwdwB3UHbgd0B3MHeAdzB3cHdgd7B3YHegd5B38Hfgd9B3wHgweCB4EHgAeFB4MHgAeEB4cHhQeEB4YHiQeHB4YHiAeNB4wHiweKB4oHiwePB44HjgePB5EHkAeVB5QHkweSB5IHkweXB5YHlgeXB5kHmAebB40HigeaB5oHigeOB5wHnAeOB5AHnQefB5UHkgeeB54HkgeWB6AHoAeWB5gHoQejB5sHmgeiB6IHmgecB6QHpAecB50HpQenB58HngemB6YHngegB6gHqAegB6EHqQerB6MHogeqB6oHogekB6wHrAekB6UHrQexB7AHrweuB64HrwezB7IHtQenB6YHtAe0B6YHqAe2B7YHqAepB7cHuQerB6oHuAe4B6oHrAe6B7oHrAetB7sHuwetB70HvAfAB78HsQe+B74HsQeuB8EHwQeuB7IHwgfEB7UHtAfDB8MHtAe2B8UHxQe2B7cHxgfIB7kHuAfHB8cHuAe6B8kHyQe6B7sHygfKB7sHvAfLB80HwAe+B8wHzAe+B8EHzgfOB8EHwgfPB9MH0gfRB9AH1QfEB8MH1AfUB8MHxQfWB9YHxQfGB9cH1wfGB9kH2AfcB9sHyAfaB9oHyAfHB90H3wfJB8oH3gfeB8oHywfgB+IHzQfMB+EH4QfMB84H4wfjB84HzwfkB+cH5gfTB+UH5QfTB9AH6AfoB9AH6gfpB+0H7AfVB+sH6wfVB9QH7gfuB9QH1gfvB+8H1gfXB/AH8AfXB9gH8QfzB9wH2gfyB/IH2gfdB/QH9gffB94H9Qf1B94H4Af3B/kH4gfhB/gH+AfhB+MH+gf6B+MH5Af7B/0H5wflB/wH/AflB+gH/gf+B+gH6Qf/BwEI7QfrBwAIAAjrB+4HAggECO8H8AcDCAMI8AfxBwUIBwjzB/IHBggGCPIH9AcICAoI9gf1BwkICQj1B/cHCwgNCPkH+AcMCAwI+Af6Bw4IDgj6B/sHDwgPCPsHEQgQCBMI/Qf8BxIIEgj8B/4HFAgUCP4H/wcVCBcIAQgACBYIFggACAIIGAgYCAIIBAgZCBkIBAgDCBoIGggDCAUIGwgdCAcIBggcCBwIBggICB4IHggICAoIHwgfCAoICQggCCAICQgLCCEIIwgNCAwIIggiCAwIDggkCCQIDggPCCUIJQgPCBAIJggoCBMIEggnCCcIEggUCCkIKQgUCBUIKggsCBcIFggrCCsIFggYCC0ILQgYCBkILgguCBkIGggvCC8IGggbCDAIMggdCBwIMQgxCBwIHggzCDMIHggfCDQINAgfCCAINQg1CCAIIQg2CDgIIwgiCDcINwgiCCQIOQg5CCQIJQg6CDoIJQgmCDsIPQgoCCcIPAg8CCcIKQg+CD4IKQgqCD8IQQgsCCsIQAhACCsILQhCCEIILQguCEMIQwguCC8IRAhECC8IMAhFCEcIMggxCEYIRggxCDMISAhKCDQINQhJCEkINQg2CEsITQg4CDcITAhMCDcIOQhOCE4IOQg6CE8ITwg6CDsIUAhSCD0IPAhRCFEIPAg+CFMIUwg+CD8IVAhWCEEIQAhVCFUIQAhCCFcIWQhDCEQIWAhYCEQIRQhaCFwIRwhGCFsIXghJCEsIXQhgCE0ITAhfCF8ITAhOCGEIYQhOCE8IYghiCE8IUAhjCGUIUghRCGQIZAhRCFMIZghmCFMIVAhnCGkIVghVCGgIawhYCFoIaghtCFwIWwhsCG8IXghdCG4IcQhgCF8IcAhwCF8IYQhyCHIIYQhiCHMIcwhiCGMIdAh2CGUIZAh1CHUIZAhmCHcIdwhmCGcIeAh6CGkIaAh5CHwIawhqCHsIfghtCGwIfQiACG8Ibgh/CIMIgghxCIEIgQhxCHAIhAiGCHIIcwiFCIUIcwh0CIcIigiJCHYIiAiICHYIdQiLCIsIdQh3CIwIjAh3CHgIjQiPCHoIeQiOCJEIfAh7CJAIkwh+CH0IkgiVCIAIfwiUCJcIgwiBCJYImQiFCIcImAibCIoIiAiaCJoIiAiLCJwIngiMCI0InQidCI0IoAifCKIIjwiOCKEIpAiRCJAIowimCJMIkgilCKgIlQiUCKcIqgiXCJYIqQipCJYIrAirCK4ImQiYCK0IsAibCJoIrwivCJoInAixCLMIngidCLIIsgidCJ8ItAi2CKIIoQi1CLgIpAijCLcIugioCKcIuQi8CKoIqQi7CLsIqQirCL0IvwiuCK0IvgjBCLAIrwjACMAIrwixCMIIxAizCLIIwwjDCLIItAjFCMcIvAi7CMYIxgi7CL0IyAjLCMoIvwjJCMkIvwi+CMwIzgjBCMAIzQjNCMAIwgjPCNEIyQjMCNAI0wjOCM0I0gjWCNAI1QjUCNkI2AjTCNcI3AjbCNkI2gjgCN8I3gjdCOEI4gjjCOQI5QjmCOcI6AjpCOoI6wjsCO0I7gjvCPAI8QjyCPMI9Aj1CPQI9gj3CPgI9wj5CPoI+wj8CP0I/gj/CAAJAQkCCQMJBAkACf8IBQkGCQcJCAkJCQoJBgkFCQ4JDQkMCQsJCwkMCRAJDwkPCRAJEgkRCRYJFQkUCRMJGQkYCQ4JFwkcCREJGwkaCSAJHwkeCR0JIgkZCRcJIQkkCRwJGgkjCSgJJwkmCSUJKgkgCR0JKQksCSIJIQkrCS4JJAkjCS0JMgkxCTAJLwkvCTAJNAkzCTYJKAklCTUJOAkqCSkJNwk6CSwJKwk5CTwJLgktCTsJPwk+CTIJPQlCCTMJQQlACUQJNgk1CUMJRgk4CTcJRQlICToJOQlHCUsJSgk/CUkJTQlCCUAJTAlPCUQJQwlOCVEJRglFCVAJUwlICUcJUglVCUsJSQlUCVcJTQlMCVYJWwlaCVkJWAlfCV4JXQlcCWEJTwlOCWAJYwlVCVQJYgllCVcJVglkCWgJZwlbCWYJawlcCWoJaQltCWMJYglsCW8JZQlkCW4JcQloCWYJcAlzCWsJaQlyCXUJbQlsCXQJdwlxCXAJdgl5CXMJcgl4CXsJdQl0CXoJfQl3CXYJfAl/CXkJeAl+CYEJewl6CYAJgwl9CXwJggmFCX8JfgmECYkJiAmHCYYJiwmBCYAJigmNCYMJggmMCY8JhQmECY4JkQmJCYYJkAmTCYsJigmSCZUJjQmMCZQJlwmPCY4JlgmbCZoJmQmYCZgJmQmdCZwJnwmRCZAJngmhCZMJkgmgCaMJlQmUCaIJpQmXCZYJpAmpCagJpwmmCasJmwmYCaoJqgmYCZwJrAmuCZ8JngmtCbIJsQmwCa8JtAmlCaQJswm2CakJpgm1CbgJqwmqCbcJugmuCa0JuQm8CbIJrwm7Cb4JuAm3Cb0JwAm6CbkJvwnCCbwJuwnBCcQJvgm9CcMJwwm9CcYJxQnICcAJvwnHCcoJwgnBCckJzAnKCckJywnOCcwJywnNCdIJ0QnQCc8J0wnUCdUJ1gnXCdMJ1gnYCdkJ1wnYCdoJ2wncCd0J3gnfCeAJ4QniCeMJ5AnlCeYJ5wnoCekJ6gnrCewJ7QnuCe8J8AnxCfIJ8wn0CfUJ9gn3CfgJ9AnzCfwJ+wn6CfkJAAr/Cf4J/QkDCgIK/AkBCgcKBgoFCgQKCgoJCgcKCAoOCg0KDAoLChIKEQoQCg8KFAoSCg8KEwoWChQKEwoVChgKFgoVChcKHAobChoKGQoeChgKFwodCiAKHAoZCh8KJAojCiIKIQohCiIKJgolCioKKQooCicKLgotCiwKKwoyCjEKMAovCjYKNQo0CjMKOAoyCi8KNwo8CjsKOgo5Cj4KNgozCj0KQQpACj4KPwpFCkQKQwpCCkYKRwpICkkKSgpLCkwKTQpOCkoKTQpPClAKTgpPClEKUgpQClEKUwpUClUKVgpXClgKWQpUCloKWwpcCl0KXgpfCl4KYAphCmIKYwpkCmUKZgpnCmIKaAppCmoKawpsCm0KbApuCm8KcApxCnIKcwp0Cm8KdQp2CncKeAp5CnoKewp3CnoKfAp9Cn4KfwqACoEKewp8CoIKgwp9CoAKhAqFCoEKggqGCocKgwqECogKiQqKCosKjAqNCo4KjwqQCpEKjAqSCpMKlAqVCo0KlgqXCpgKmQqaCpsKmgqcCp0KngqbCp0KnwqgCqEKogqjCqQKpQqmCqcKqAqpCqoKqwqsCqQKpwqtCq4KrAqtCq8KsAquCq8KsQqyCrMKtAq1CrYKsAqxCrcKuAqyCrUKuQq6CrYKtwq7CrwKvQq+Cr8KwArBCr0KvArCCsMKxArFCsYKxwrICskKygrLCswKzQrOCs8K0ArRCtIKygrNCtMK1ArOCtEK1QrWCtMK1wrYCtkK0grTCtYK2grbCtwK3QreCtQK1QrfCuAK1grYCuEK4grZCtYK4ArjCt8K5ArlCuYK5wroCukK6grrCuwK7QruCu8K8ArxCvIK8wr0CvUK9gr3CvgK+Qr6CvIK9Qr7CvwK/Qr+Cv8KAAv8Cv8KAQsCCwMLBAsFCwYLBwsACwgLCQsCCwULCgsLCwwLBgsNCw4LCgsPCxALEQsLCw0LEgsTCxALFAsVCxYLFwsRCxgLGQsTCxULGgsbCxwLFgsdCx4LGgsfCyALIQsbCx0LIgsjCyALJAslCyYLJwshCygLKQsmCygLKgsrCywLLQsuCy8LKwsuCzALMQsyCzMLNAs1CzYLMgsxCzcLOAs2CzULOQs6CzsLPAs9CzQLPgs/C0ALQQs3C0ILQws8C0QLRQtGC0cLOQtIC0kLPQs/C0oLSwtAC0ILTAtNC0ULTgtPC1ALUQtGC1ILUwtJC0oLVAtVC0sLTAtWC1cLWAtZC1oLWwtcC1gLVwtdC00LTwteC18LUAtSC2ALYQtTC1QLYgtjC1ULVgtkC2ULWgtmC2cLaAtbC1cLaQtqC2sLWwtoC2wLXQteC20LbgtfC2ALbwtwC2ELYgtxC3ILYwtkC3MLdAtqC2gLdQt2C2wLbQt3C3gLbgtvC3kLegtwC3ELewt8C30Lfgt/C4ALdAt1C4ELgguDC4QLhQuGC4cLgwuCC4gLiQuHC4YLigt2C3cLiwuMC3gLeQuNC44Legt7C48LkAt8C38LkQuSC4ALgQuTC5QLhQuVC5YLlwuIC4YLmAuZC4oLiwuaC5sLkAuRC5wLnQuSC5MLngufC5QLlgugC6ELoguXC6MLpAubC5wLpQumC50LngunC6gLnwugC6kLqguhC6MLqwusC60LrguvC7ALsQuyC7MLtAukC6ULtQu2C6gLqQu3C7gLqgurC7kLugusC68Luwu8C70Lvgu/C8ALsAuzC8ELwgu0C7ULwwvEC7YLtwvFC8YLuAu5C8cLyAu6C7sLyQvKC8ILwwvLC8wLxAvFC80LzgvGC8cLzwvQC9EL0gvTC9QLygvLC9UL1gvMC80L1wvYC84LzwvZC9oL2wvcC90L3gvfC9sL2gvgC9AL0wvhC+IL1AvVC+ML5AvWC9cL5QvmC9gL2QvnC+gL6QvqC+sL7AvaC90L7QvuC+AL4QvvC/AL8QvyC/ML9AvkC+UL9Qv2C+YL5wv3C/gL7AvtC/kL+gvuC+8L+wv8C/AL8wv9C/4L+gv7C/8LAAz8C/0LAQwCDP4L/wsDDAQMAAwBDAUMBgwHDAgMCQwKDAsMDAwNDA4MDwwLDAoMEAwCDAMMEQwSDAQMBQwTDBQMFQwWDBcMGAwJDBUMFAwZDBoMEAwbDBwMEgwTDB0MHgwcDB0MHwwgDCEMIgwjDCQMJQwmDCcMKAwpDCoMKwwsDC0MLgwvDDAMMQwyDDMMNAwsDC8MNQw2DDAMMww3DDgMNAw1DDkMOgw2DDcMOww8DDgMOQw9DD4MPww6DEAMQQw8DD0MQgxDDD4MQAxEDEUMQgxGDEcMSAxJDEMMSgxLDEUMRwxMDE0MTgxIDE8MUAxMDFEMUgxTDE0MTwxUDFUMVgxNDFMMVwxSDFgMWQxaDFUMUwxbDFwMWQxdDF4MXwxXDFkMXAxgDGEMWgxiDGMMXAxeDGQMZQxgDGIMZgxnDGQMaAxpDGoMZwxpDGsMbAxtDG4MbwxwDGsMcQxyDHMMbAxvDHQMdQxwDHIMdgx3DHMMdAx4DHkMdQx2DHoMewx3DHgMfAx9DHkMegx+DH8Mewx8DIAMgQx9DH4MggyDDIQMhQyGDIcMiAyEDIMMiQyKDIgMhwyLDIwMjQyODI8MgwyGDJAMkQyHDIMMjwySDIkMhwyRDJMMjgyUDJUMlgyLDI4MkwyXDJgMiwyWDJkMjwyQDJoMmwyRDI8MmQycDJIMkQybDJ0MkwyVDJ4MnwyWDJMMnQygDJcMlgyfDKEMmQyaDKIMowybDJkMoQykDJwMmwyjDKUMpgynDKgMqQydDJ4MqgyrDJ8MnQypDKwMoAyfDKsMrQyhDKIMrgyvDKMMoQytDLAMpAyjDK8MsQyoDLIMswy0DKUMqAyxDLUMtgylDLQMtwypDKoMuAy5DKsMqQy3DLoMrAyrDLkMuwytDK4MvAy9DK8MrQy7DL4MsAyvDL0MvwzADLAMvgzBDLEMswzCDMMMtAyxDMEMxAy1DLQMwwzFDLcMuAzGDMcMuQy3DMUMyAy6DLkMxwzJDLsMvAzKDMsMvQy7DMkMzAy+DL0MywzNDL8MvgzMDM4MwQzCDM8M0AzDDMEMzgzRDMQMwwzQDNIM0wzUDNUM1gzXDNMM0gzYDMUMxgzZDNoMxwzFDNgM2wzIDMcM2gzcDN0MyAzbDN4MygzfDOAM4QzJDMoM3gziDMsMyQzhDOMMzAzLDOIM5AzNDMwM4wzlDM4MzwzmDOcM0AzODOUM6AzRDNAM5wzpDNIM1QzqDOsM1gzSDOkM7AztDNYM6wzuDNkM7wzwDPEM2AzZDO4M8gzaDNgM8QzzDNsM2gzyDPQM3AzbDPMM9QzeDOAM9gz3DOEM3gz1DPgM4gzhDPcM+QzjDOIM+Az6DOQM4wz5DPsM5QzmDPwM/QznDOUM+wz+DOgM5wz9DP8M6QzqDAANAQ3rDOkM/wwCDewM6wwBDQMN8QzuDAQNBQ3yDPEMAw0GDfMM8gwFDQcN9AzzDAYNCA33DPUMCQ0KDfgM9wwIDQsN+Qz4DAoNDA36DPkMCw0NDfsM/AwODQ8N/Qz7DA0NEA3+DP0MDw0RDRIN/gwQDRMN/wwADRQNFQ0BDf8MEw0WDQINAQ0VDRcNAw0EDRgNGQ0FDQMNFw0aDQYNBQ0ZDRsNCA0JDRwNHQ0KDQgNGw0eDQsNCg0dDR8NDA0LDR4NIA0NDQ4NIQ0iDQ8NDQ0gDSMNEA0PDSINJA0RDRANIw0lDRMNFA0mDScNFQ0TDSUNKA0WDRUNJw0pDRcNGA0qDSsNGQ0XDSkNLA0aDRkNKw0tDS4NGg0sDS8NHA0wDTENMg0bDRwNLw0zDR0NGw0yDTQNHg0dDTMNNQ0fDR4NNA02DSANIQ03DTgNIg0gDTYNOQ0jDSINOA06DSQNIw05DTsNJQ0mDTwNPQ0nDSUNOw0+DSgNJw09DT8NKg1ADUENQg0pDSoNPw1DDSsNKQ1CDUQNLA0rDUMNRQ0tDSwNRA1GDS8NMQ1HDUgNMg0vDUYNSQ00DTMNSg1LDTUNNA1JDUwNNg03DU0NTg04DTYNTA1PDTkNOA1ODVANOg05DU8NUQ07DTwNUg1TDT0NOw1RDVQNPg09DVMNVQ0/DUENVg1XDUINPw1VDVgNRA1DDVkNWg1FDUQNWA1bDUYNRw1cDV0NSw1JDV4NXw1MDU0NYA1hDU4NTA1fDWINTw1ODWENYw1QDU8NYg1kDVENUg1lDWYNUw1RDWQNZw1UDVMNZg1oDVUNVg1pDWoNVw1VDWgNaw1aDVgNbA1tDVsNXA1uDW8NXQ1eDXANcQ1gDXINcw10DV8NYA1xDXUNYQ1fDXQNdg1iDWENdQ13DWMNYg12DXgNZA1lDXkNeg1mDWQNeA17DWcNZg16DXwNaA1pDX0Nfg1qDWgNfA1/DWwNgA2BDYINaw1sDX8Ngw1tDW4NhA2FDYYNbQ2DDYcNbw1wDYgNiQ1xDXMNig2LDXQNcQ2JDYwNdg11DY0Njg13DXYNjA2PDXkNkA2RDZINeA15DY8Nkw16DXgNkg2UDXsNeg2TDZUNlg17DZQNlw18DX0NmA2ZDX4NfA2XDZoNfw2BDZsNnA2CDX8Nmg2dDYMNhA2eDZ8NhQ2DDZ0NoA2IDaENog2jDYcNiA2gDaQNiQ2KDaUNpg2LDYkNpA2nDYwNjQ2oDakNjg2MDacNqg2PDZENqw2sDZINjw2qDa0Nkw2SDawNrg2UDZMNrQ2vDZUNlA2uDbANlw2YDbENsg2ZDZcNsA2zDZoNmw20DbUNnA2aDbMNtg2dDZ4Ntw24DZ8NnQ22DbkNow2gDboNuw2kDaUNvA29DaYNpA27Db4Npw2oDb8NwA2pDacNvg3BDaoNqw3CDcMNrA2qDcENxA2tDawNww3FDa4NrQ3EDcYNrw2uDcUNxw2wDbENyA3JDbUNsw3KDcsNtg23DcwNzQ25DboNzg3PDbsNvA3QDdENvQ27Dc8N0g2/Db0N0Q3TDb4Nvw3SDdQNwA2+DdMN1Q3BDcIN1g3XDcMNwQ3VDdgNxA3DDdcN2Q3FDcQN2A3aDcgN2w3cDd0Nxw3IDdoN3g3fDckN4A3hDcwN3w3eDeIN4w3NDeQN5Q3PDdAN5g3nDdENzw3lDegN0w3SDekN6g3UDdMN6A3rDdUN1g3sDe0N1w3VDesN7g3YDdcN7Q3vDdkN2A3uDfAN8Q3ZDe8N8g3cDfEN8A3zDdoN3A3yDfQN5g3iDfUN9g3lDeYN9A33DeoN6A34DfkN6w3sDfoN+w33DfgN/A39Df4N9w37Df8N+g0ADgEOAg79DfsNAw4EDv8NAQ4FDgYOBw4CDggOCQ4FDgoOCw4MDgYOCA4NDg4OCQ4LDg8OEA4MDg0OEQ4SDg4ODw4TDhQOEA4RDhUOFg4SDhMOFw4YDhQOFQ4ZDhoOFg4XDhsOHA4dDhYOGg4eDhgOGQ4fDiAOHA4aDiEOIg4fDiMOJA4lDh4OHw4iDiYOIA4hDicOKA4pDiAOJg4qDiIOJA4rDiwOKA4mDi0OLg4vDigOLA4wDisOMQ4yDjMOKg4rDjAONA4uDiwONQ42DjcOLg40DjgOMg45DjoOOw4wDjIOOA48DjYONA49Dj4OOg4/DkAOQQ44DjoOPg5CDjwOPQ5DDkQORQ48DkIORg4+DkAORw5IDkQOQg5JDkoORw5LDkwOTQ5GDkcOSg5ODkgOSQ5PDlAOSg5MDlEOUg5ODk8OUw5UDlAOUQ5VDlYOVw5SDlgOWQ5WDlgOWg5bDlwOXQ5eDl8OWQ5aDmAOYQ5bDl4OYg5jDl8OYA5kDmUOYQ5iDmYOZw5jDmQOaA5pDmUOZg5qDmsObA5tDm4Obw5wDnEOcg5zDm4OdA51DnYOaw5uDnMOdw54DmsOdg55Dm8Ocg56DnsOfA5vDnkOfQ5zDnUOfg5/DnYOcw59DoAOdw52Dn8OgQ55DnoOgg6DDn8OfQ6EDoUOgA5/DoMOhg6HDogOiQ6KDoEOgg6LDowOgw6EDo0Ojg6GDokOjw6QDooOiw6RDpIOjA6NDpMOlA6VDowOkg6WDo4Ojw6XDpgOkQ6ZDpoOmw6QDpEOmA6cDp0OkA6bDp4Okw6fDqAOoQ6SDpMOng6iDpQOkg6hDqMOmA6aDqQOpQ6bDpgOow6mDpwOmw6lDqcOqA6cDqYOqQ6gDqoOqw6sDp4OoA6pDq0OoQ6eDqwOrg6iDqEOrQ6vDrAOog6uDrEOsg6zDrQOtQ6kDrYOtw64DqMOpA61DrkOpQ6jDrgOug6mDqUOuQ67DqcOpg66DrwOvQ6nDrsOvg6rDr0OvA6/DqkOqw6+DsAOrA6pDr8OwQ6uDq0Owg7DDq8Org7BDsQOxQ6vDsMOxg60DscOyA7JDrEOtA7GDsoOyw6xDskOzA7NDs4Ozw7QDtEOzQ7MDtIO0w7RDtAO1A7VDtMO0g7WDtcO1Q7UDtgOtw7XDtYO2Q7EDsMO2g7bDtwOxA7ZDt0OyA7cDtsO3g7GDsgO3Q7fDskOxg7eDuAOyg7JDt8O4Q7PDuIO4w7kDswOzw7hDuUO0A7MDuQO5g7SDtAO5Q7nDtQO0g7mDugO1g7UDucO6Q7dDtsO6g7rDt4O3Q7pDuwO3w7eDusO7Q7gDt8O7A7uDu8O4A7tDvAO4Q7jDvEO8g7kDuEO8A7zDu4O7Q70DvUO9g7uDvMO9w7xDvgO+Q76DvAO8Q73DvsO8w70DvwO/Q71DvMO+w7+DvcO+Q7/DgAP+g73Dv4OAQ/7DvwOAg8DD/0O+w4BDwQP/g7/DgUPBg8AD/4OBA8HDwMPAQ8IDwkPBA8FDwoPCw8GDwQPCQ8MDwgPDQ8ODw8PBw8IDwwPEA8LDwkPEQ8SDxMPCw8QDxQPDA8ODxUPFg8PDwwPFA8XDxAPEQ8YDxkPEg8QDxcPGg8VDxsPHA8dDxQPFQ8aDx4PGQ8XDx8PIA8hDxkPHg8iDxwPIw8kDyUPGg8cDyIPJg8dDxoPJQ8nDyAPHg8oDykPKg8gDycPKw8kDywPLQ8uDyIPJA8rDy8PJQ8iDy4PMA8pDycPMQ8yDzMPKQ8wDzQPKw8tDzUPNg8uDysPNA83DzAPMQ84DzkPMg8wDzcPOg81DzsPPA89DzQPNQ86Dz4POQ83Dz8PQA86DzwPQQ9CDz0POg9AD0MPPg8/D0QPRQ9AD0EPRg9HD0MPRA9ID0kPSg9DD0cPSw9FD0YPTA9ND0cPSA9OD08PSQ9HD00PUA9MD1EPUg9TD0sPTA9QD1QPTw9ND1UPVg9QD1IPVw9YD1MPUA9WD1kPVA9VD1oPWw9WD1cPXA9dD1kPWg9eD18PWw9cD2APYQ9dD14PYg9jD18PYA9kD2UPYQ9iD2YPZw9jD2QPaA9pD2oPaw9sD20Pbg9vD3APcQ9yD24PbQ9zD3QPcg9xD3UPdg90D3MPdw94D3YPdQ95D3oPeA93D3sPfA96D3kPfQ9+D3wPew9/D2wPfg99D4APaQ9sD38PgQ+CD2kPgA+DD4QPgg+BD4UPcA+GD4cPiA9tD3APhQ+JD3EPbQ+ID4oPcw9xD4kPiw93D3UPjA+ND3kPdw+LD44Pew95D40Pjw99D3sPjg+QD4EPgA+RD5IPgw+BD5APkw+UD4MPkg+VD5YPlA+TD5cPmA+ZD5oPmw+cD5gPlw+dD54PnA+bD58Phw+eD50PoA+FD4cPnw+hD4gPhQ+gD6IPkw+SD6MPpA+VD5MPog+lD6YPlQ+kD6cPqA+mD6UPqQ+qD6gPpw+rD6wPqg+pD60Pmg+uD68PsA+XD5oPrQ+xD5sPlw+wD7IPnQ+bD7EPsw+fD50Psg+0D6APnw+zD7UPpA+iD7YPtw+lD6QPtQ+4D6cPpQ+3D7kPqQ+nD7gPug+rD6kPuQ+7D60Prw+8D70PsA+tD7sPvg+xD7APvQ+/D7IPsQ++D8APtw+1D8EPwg+4D7cPwA/DD7kPuA/CD8QPug+5D8MPxQ+7D7wPxg/HD70Puw/FD8gPvg+9D8cPyQ+/D74PyA/KD8IPwA/LD8wPww/CD8oPzQ/ED8MPzA/OD88PxA/ND9APxQ/GD9EP0g/HD8UP0A/TD8gPxw/SD9QPyQ/ID9MP1Q/WD8kP1A/XD8sP2A/ZD9oPyg/LD9cP2w/MD8oP2g/cD80PzA/bD90P0g/QD94P3w/TD9IP3Q/gD9QP0w/fD+EP1Q/UD+AP4g/ZD+MP5A/lD9cP2Q/iD+YP2g/XD+UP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oRU/FUQVphWnFUUVQBWiFSIU9RNGFagVqApHFfYTqQqjFUEVSBWpFaoVSRVCFaQVpRVDFUoVqxWsChMKDwqkCqYVRBVLFawVrRVMFUUVpxWoFUYVTRWuFa8VThVHFagKqRVIFU8VsBWxFVAVSRWqFasVShVRFbIVrgoVChMKrAqsFUsVUhWzFbQKGwpMFa0VrhVNFVMVtBW1FVQVThWvFbAVTxVVFbYVtxVWFVAVsRWyFVEVVxW4FbAKFwoVCq4KsxVSFVgVuRWyChkKGgqzCrQVUxVZFboVuxVaFVQVtRW2FVUVWxW8Fb0VXBVWFbcVuBVXFV0VvhW2Ch0KFwqwCrkVWBVeFb8VuAofChkKsgq6FVkVXxXAFcEVYBVaFbsVvBVbFWEVwhW+CiMKXBW9Fb4VXRUmCsEKugpiFR0Ktgq/FV4VYxXDFcQVZBUgCrkKwBVfFWUVxRXGFWYVYBXBFcIVYRUoCsMKxxVnFWIVugrDFWMVaBXIFcgKLQpkFcQVxRVlFWkVyRXKFWoVZhXGFcQKKQoqCsUKyxVrFWcVxxXIFWgVbBXMFcYKKwosCscKyRVpFW0VzRXOFW4VahXKFcUKKgpvFdAKzxVwFWsVyxXMFWwVcRXQFdEVchUrCsYKzRVtFXMV0hXTFXQVbhXOFdAKbxU1CtEK1BV1FXAVzxXQFXEVdhXVFdYVdxVyFdEV0hVzFToK2wrXFXgVdBXTFdEKNQo2CtUK2BV5FXUV1BXVFXYVehXZFdoVexV3FdYV3Ao7CjwK3QrkCkAKeBXXFdUKNgo+Ct8K6ApECnkV2BXZFXoVQwrnCtsVfBV7FdoV2go5Cn0V3BXdFX4VfBXbFdwVfRX4E+sK3hV/FX4V3RXsCvkTgBXtCt8VgRV/Fd4V7QqAFfoT7wokFP0TgRXfFfAK+xOCFfEK4BVICvwTIxTxCoIV/hPzCvgKSQpICuAV9Ar/E4MV9Qr2CoQVRgr3CvUKgxWFFfsK4RVMCoQV9gr7CoUVhhXiFeMVTQpMCuEV4hWGFYcV5BXlFU8KTQrjFeQVhxWIFf4K5hVRCk8K5RX+CogViRX/CgMLUwpRCuYV/wqJFVYKAQsCC4oVUwoDCwALVQpUCggLCQtcCooVAgsGC1kKWAoNCw4LXgpdCgoLDQtYCmQKEgsTC2EKYAoQCxELYwpiChgLGQtqCmEKEwsWC2cKZgodCx4LbAprChoLHQtmCnIKIgsjC28KbgogCyELcQpwCigLLAt2CnUKJQsoC3AKeQoqCysLixV2CiwLKQt4CncK5xUvC34KixUrC+cVdwp7CugV6RWACn8KMAvoFXsKgQrqFesVhAqACukV6hWBCoUKJhQ5FIgKhArrFTMLFBQXFDQLNwsaFBYUOAs7C4oKiQo8CzkLkAqPCjoLPgsYFIwVPwtAC40VGRRBC0QLjAqRCkULRguWCo0KRws/C4wVjhVKC0sLjxWNFUALTguTCpAVTwtQC5EVlApRC0oLjhWSFVQLVQuTFY8VSwtZC5gKlwpaC1sLHhQcFFwLTwuQFZQVXgtfC5UVkRVQC1QLkhWWFWILYwuXFZMVVQtmC5oKmwpnC2oLmBUdFGsLXguUFZkVbQtuC5oVlRVfC2ILlhWbFXELcgucFZcVYwtnC5sKngp9C3QLnRWYFWoLbQuZFZ4Vdwt4C58VmhVuC3ELmxWgFXsL7BWmCpwVcgt+C58KoRV/C4ALohWdFXQLhAsfFCEUhQuIC6oKIBSJC3cLnhWjFYsLjAukFZ8VeAt7C6AVpRWPC+0VpwqmCuwVfwuhFaYVkQuSC6cVohWAC5ULIhSoFZYLlwurCqoKiAuLC6MVqRWaC+4VqhWkFYwLjwulFasV7xXwFa0KpwrtFZELphWsFZwLnQutFacVkguWC6gVrhWgC6ELrxWoCqILmgupFbAVrgvxFbEVqhXuFe8VqxWyFbIL8hWvCq0K8BWcC6wVsxWlC6YLtAqtFZ0LoAuuFbQVqQuqC7UVrxWhC64LsBW2Fa8LvQu3FbEV8RWyC7IVuBWzC/MVsQqvCvIVpQuzFbkVtQv0FbUKtAqmC6kLtBW6FbcLuAu7FbUVqguvC7YVvBW7C7wLvRW3Fb0Lswu4Fb4VwQv1FbcKsQrzFbULuRW/FcML9hW5CrUK9BW3C7oVwBXFC8YLwRW7FbgLuwu8FcIVyQv3Fb4KvRW8C8ELvhXBCvgV0gu7CrcK9RXDC78VwxXLC/kVxBW5CvYVxQvAFcUVzQvOC8YVwRXGC8kLwhXDCvoV3Au/Cr4K9xX4FcEKwArfC9ALxxW6CtELywvDFcgV1Qv7FcgKxBX5Fc0LxRXJFdcL2AvKFcYVzgv6FcMKwgrpC+ALyxXHFdAL1QvIFcwV4wvyC8kKyAr7FdcLyRXNFeUL5gvOFcoV2AvqC8UK0ArrC+wLzQrMCtoL3gvLCsoK/BXuC88VyxXgC+MLzBXQFf0V8AvRFcYK8QvlC80V0hX1C/YL0xXOFeYL6AvPCs4K/hX4C9MKzQrsC/wVygrSCv8V+gvUFc8V7gv9FdAV1RUAFvwL1hXRFfAL9QvSFdsKARYCFtcV0xX2C/4VzgrUCgMWBBbYCtcK+Qv/FdIK2QoFFv4L2BXUFfoLABbVFdkVBhYADNoV1hX8CwEW2wraCgcWCBbkCtcVAhYDFtQK3goHDAwM4QrYCgQWBRbZCuIKDwwCDOgK2BX+CwYW2RXnCgkWBAzbFdoVAAwHFtoK3BUKFhUM5QrkCggWCAzfCuMKCQwQDOkK6AoCDAkW5wrmChoMEgzdFdsVBAwKFtwV6woLFhwM3hXdFRIMCxbrCuoKIQweDN8V3hUcDCIM7QrvCiMMJgwkFN8VHgwjDO8K7gopDCQM4BUjFCUMKgzxCvMKKwwMFvgK4BUkDCsM8wryCg0WLgz5CvgKDBYNFvIK+goxDCwM4RX2Ci0MMgz7CuIVMww0DOMV4RUsDDMM4hXkFTcMOAzlFeMVNAw3DOQV/go7DDwM5hXlFTgMOgz9CvwKQAxBDAML5hU8DEAM/AoAC0QMRQwFCwQLQgxDDAcLBgtKDEsMCgsFC0UMSAwMCwsLTwxQDBALDwtMDE8MCwsRC1QMVwwVCxQLUgxTDBcLFgtbDF8MGgsVC1cMWgwcCxsLYgxjDCALHwtcDGIMGwshC2YMZwwlCyQLZAxlDCcLJgtuDGoMLAslC2cMbgwmCykLbwxwDC4LLQtrDG8MKQvnFXQMdQwwCy4LcAx0DOcV6BV4DHkM6RUwC3UMeAzoFeoVfAx9DOsV6RV5DHwM6hUmFIAMgQw5FOsVfQyFDDQLPQuGDIkMQgs3C4oMjQw8C0MLjgyLDEgLOQuMDIYMPQtJC5AMkgxMC0ILiQyUDEULTQuVDJcMUgtGC5gMkAxJC1MLmgycDFYLTAuSDJUMTQtdC54MoAxgC1ILlwyaDFMLYQuiDKQMZAtWC5wMpwxaC2ULqAylDGkLVwumDJ4MXQtsC6oMrAxvC2ALoAyiDGELcAuuDLAMcwtkC6QMsgxnC30Lswy1DHULaAu2DKoMbAt2C7gMugx5C28LrAyuDHALegu8DL8M7BVyC8AMswx9C3wLwgzEDIELdQu1DLgMdguKC8YMyAyNC3kLugy8DHoLjgvKDM0M7RXsFb8Mwgx8C5ALzwzRDJMLgQvEDNQMhQuUC9UM1gyYC4YL1wzGDIoLmQvZDNwM7hWMC90M3wyPC+8V4AzkDPAV7RXNDM8MkAubC+YM6AyeC5ML0QzVDJQLnwvqDOwMowuXC+0M7wyaC64L8Az0DPEV7hXcDOAM7xWyC/YM+gzyFfAV5AzmDJsLpAv8DP4MpwueC+gM6gyfC6gLAA0CDasLowvsDO4MrQusCwQNBw29C/EV9Az1DLELsAsJDQwN8xXyFfoM/AykC7QLDg0RDfQVpgsSDQANqAu2CxQNFg25C6sLAg0EDawLugsYDRoNvwu+CwYNCQ2wC8ALHA0fDfUV8xUMDQ4NtAvCCyENJA32FfQVEQ0UDbYLxAsmDSgNxwu5CxYNGA26C8gLKg0tDfcVvAsuDTANwQv4FTENNQ3SC/UVHw0hDcILygs3DToN+RX2FSQNJg3EC8wLPA0+Dc8LxwsoDUANyQv6FUENRQ3cC/cVLQ0xDfgV3wtHDUsN0wvSCzUNNw3KC9QLTQ1QDfsV+RU6DTwNzAvWC1INVA3ZC88LPg1BDfoV6QtWDVoN3QvcC0UNRw3fC94LXA1dDeEL0wtLDU0N1AviC2ANYw3yC/sVUA1SDdYL5AtlDWcN5wvZC1QNVg3pC+gLaQ1rDe0L3QtaDVwN3gv8FW4Nbw3vC+ELXQ1yDeML/RVzDXcN8wvyC2MNZQ3kC/QLeQ17DfcL5wtnDWkN6Av+FX0Ngg35C+0Law1uDfwV/xWEDYcN+wvvC28Ncw39FQAWig2ODf0L8wt3DZAN9QsBFpENlQ0CFvYLlg19Df4VAxaYDZwNBBb5C4INhA3/FQUWng2jDf8L+wuHDYoNABYGFqUNqQ0BDP0Ljg2RDQEWBxarDa8NCBYCFpUNmA0DFgcMsQ21DQwMBBacDZ4NBRYPDLcNuQ0DDP8Low2lDQYWCRa8DcANBQwBDKkNqw0HFgoWwg3GDRUMCBavDbENBwwGDMgNyQ0NDAwMtQ23DQ8MDgzMDc0NEQwDDLkNvA0JFhoM0A3UDRMMBQzADcINChYLFtYN2Q0XDBYMxQ3bDQkMGAzcDeINGwwQDOMN0A0aDBkM5g3qDR0MEwzUDdYNCxYhDOwN9w0fDB0M6g3sDSEMIAz6Df0NJgweDP4NAA4jDCkMAQ4CDicMJgz9DQEOKQwoDAUOBg4MFiQMBw4KDisMDRYLDgwOLgwMFgYOCw4NFjEMDw4QDi8MLgwMDg8OMQwwDBMOFA41DC8MEA4TDjAMNgwXDhgOOQw1DBQOFw42DDoMGw4eDj0MOQwYDhoOPww+DCEOJQ5CDD0MHg4hDj4MQwwnDioORwxGDCIOJg5JDEgMLQ4zDkwMRwwqDiwOTgxNDDUOOw5SDFEMMA40DlYMVQw9DkEOWQxYDDgOPQ5VDFoMQw5GDl4MXQw+DkIOYQxgDEkOTQ5kDF4MRg5JDmAMZQxPDlAOaQxoDEoOTw5lDG4MUw5UDmsMaQxQDlIObQxsDFgOXA5yDHEMVQ5YDmwMcwxaDlsOdgxyDFwOWg5zDHcMYA5hDnoMdgxbDmAOdwx7DGQOZQ5+DHoMYQ5kDnsMfwxoDmkOggx+DGUObQ4yDUgNbg5rDkoNMw1sDnEOQg1XDXIObw5ZDUMNcA50DkYNWw11DncOXg1JDXgOcg5XDWoNeg57DmwNWA18DnUOWw1tDX4OgA5wDV4Ndw56DmoNfg2CDoEOgQ2ADXkOfQ6GDYUNhA6FDogNcA2ADogOdA2LDYkOhg6NDXUNhw6CDn4NmQ2LDooOmw2BDYEOhA6FDZ8NjQ6MDqINoQ2DDokOiw2mDY8Ojg6oDY0Nhg6LDpkNsg2RDpAOtA2bDYoOjQ6fDbgNkw6UDroNoA2VDo8Opg29DZcOlg6/DagNjg6ZDrANxw2aDpwOyg2zDZ0Onw62DcsNoA6iDs4Nug2UDpoOxw3dDaQOpw7gDckNqA6qDswN4Q2rDq8O5A3NDbAOsw7RDecNtA6xDukN0g2yDrYO2g3zDbcOxA71DeINxQ7HDuUN9g3IDsoO+A3oDcsOzg7rDfkNzw7gDvwN+A3KDuIO+g3/DeMO7g4DDvsN7w7jDv8NBA7xDvUOCA4CDvYO+A4FDgkO+Q79Dg0OCA71DvkOCQ4ODv8OAw8RDg0O/Q7/Dg4OEg4FDwcPFQ4RDgMPBQ8SDhYOCg8PDxkOFQ4HDwkPHQ4cDhEPFg8fDhkODw8RDxwOIA4YDx0PJA4jDhQPFw8pDigOHw8mDysOJA4dDx4PLw4uDigPLw8yDjEOJQ8nDzcONg4xDzYPOg45Di4PMQ82DjwOOA89D0AOPw40DzcPRQ5EDj8PQg9HDkAOPQ8/D0QOSA5ED0UPTA5LDkAPRA9IDk4OSA9LD1EOTA5FD0gPTg5SDk4PUw9VDlEOSw9ND1cOVg5VD1gPXA5VDlMPVQ9WDlkOWg9bD14OXQ5WD1oPWQ5fDl4PXw9iDl4OWw9eD18OYw5iD2MPZg5iDl8PYg9jDmcOZg9nD2oOZg5jD2sPrA7ADmwPaQ/CDq0Oag9vD7cO2A5wD4MP2g7DDoQPhg/WDugOhw+VD+oO2w6WD5kP5A7yDpoPqw/0Du0OrA+uD/AO+g6vD7oP/A70DqsPrw/6DgAPvA/EDwIP/A66D7wPAA8GD8YPzg8IDwEPzw/GDwYPCw/RD9wPDg8ND80P0A8TDxIP3g/oDxUPDg/cD94PEg8ZD+oP8g8cDxsP5w/pDyEPIA/0D/oPJA8jD/EP8w8qDykP/A8AEC0PLA/5D/sPMw8yDwIQBxA1Dy0PABACEDIPOQ8JEA4QPA87DwUQCRA5Dz4PEBAUEEEPPA8OEBAQPg9DDxYQGhBGD0EPFBAVEEoPSQ8cEB8QTA9GDxoQHBBJD08PIRAiEFIPUQ8dECEQTw9UDyUQJhBXD1IPIhAlEFQPWQ8pECoQXA9XDyYQKRBZD10PLRAuEGAPXA8qEC0QXQ9hDzEQMhBkD2APLhAxEGEPZQ81EDYQaA9kDzIQOhBzD4oPOxA4EIwPdQ85ED4QfQ+PDz8QQBCRD4APQRBEEIgPoQ9FEFMQow+SD1QQVhCgD7QPVxBjELYPog9kEGcQsg+/D2gQdxDBD7UPeBBoEL8PyQ96EIoQyw/AD4sQeRDWD9UPjRCbENkP2A+JEI0Q1Q/hD50QqhDkD+MPmhCdEOEP7Q+sELkQ7w/kD6oQrBDtD/YPuxDBEPgP7w+5ELsQ9g/9D8MQyRD/D/gPwRDCEAQQAxDLENAQBhD/D8kQyxADEAoQ0hDWEA0QDBDPENIQChARENgQ3BATEA0Q1hDYEBEQFxDeEOQQGRATENwQ3hAXEBsQ5hDrEB4QGRDkEOYQGxAgEO0Q9BAjEB4Q6xDtECAQJBD2EPwQJxAjEPQQ9hAkECgQ/hAEESsQJxD8EP4QKBAsEAYRDBEvECsQBBEGESwQMBAOERQRMxAvEAwRDhEwEDQQFhEcETcQMxAUER8RrhC9ECARLRG/ELYQLhEgEb0QxRAwETcRxxC/EC0RMBHFEMwQORFAEc4QxxA3ETkRzBDTEEIRSRHVEM4QQBFCEdMQ2RBLEVIR2xDVEEkRShHhEOAQVBFaEeMQ2xBSEVQR4BDoEFwRYhHqEOMQWhFcEegQ7xBkEWkR8hDxEGERZBHvEPgQaxFwEfoQ8hBpEWsR+BAAEXIRdxECEfoQcBFyEQARCBF5EX4RChECEXcReREIERARgBGFERIRChF+EYAREBEYEYcRjBEaERIRhRE='))
 const geo=new T.BufferGeometry(),tri=[],indices=[],weights=[],coords=[]
 const smooth=T.MathUtils.smoothstep
 for(let k=0;k<faces.length;k+=4){
  const a=faces[k],b=faces[k+1],c=faces[k+2],d=faces[k+3]
  if(s>0)tri.push(a,b,c,a,c,d);else tri.push(a,c,b,a,d,c)
 }
 for(let k=0;k<xyz.length;k+=3){
  const x=xyz[k]/30000,y=xyz[k+1]/30000,z=xyz[k+2]/30000
  coords.push(s*x,y,z)
  const j=T.MathUtils.clamp(Math.round(z/.099+1.5),0,3)
  const h=-y+fingers[j].finger.position.y,L=lengths[j]
  const axis=-(x+.095)*.522687-(y+.103)*.64094+(z-.153)*.56214
  const side=smooth(z-x*.8,.14,.283)*smooth(-x,.005,.094)
  const t=side*smooth(axis,-.03,.095),bend=smooth(axis,.093,.185)
  let a=0,b=j*3+1,w=smooth(h,-.05,.091)*smooth(x,-.067,.014)
  if(h>L*.43-.047&&x>-.01){
   a=b;b++;w=smooth(h,L*.43-.047,L*.43+.047)
   if(h>L*.72-.036){a=b;b++;w=smooth(h,L*.72-.036,L*.72+.036)}
  }
  indices.push(a,b,13,14)
  weights.push((1-t)*(1-w),(1-t)*w,t*(1-bend),t*bend)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setIndex(tri);geo.computeVertexNormals()
 finishGeometry(geo,tan,'skin',hand)
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 pieces.push(geo)
 const skinMesh=new T.SkinnedMesh(mergeGeometries(pieces),material('skin'))
 hand.add(skinMesh);hand.updateWorldMatrix(true,true)
 skinMesh.bind(new T.Skeleton(bones),skinMesh.matrixWorld)
 skinMesh.frustumCulled=false
 pieces.forEach(g=>g.dispose())
 let can
 if(s===1){
  can=group(hand,-.131,-.276,.004);parent=can;can.rotation.x=pi/2
  loft([[-.305,.118,.118],[-.283,.14,.14],[-.254,.149,.149],[.254,.149,.149],[.29,.127,.127],[.301,.127,.127]],jade,36,1)
  for(let t of [-1,1]){
   band(.297*t,.132,.132,.017,0xc1cccd)
   band(.223*t,.151,.151,.014,honey)
  }
  S(0,.307,0,.124,.006,.124,0xc1cccd)
  let tab=hoop(0,.317,0,.039,.011,ink);tab.rotation.x=pi/2
  bake(can);parent=can
  patch(.012,-.072,-.157,.19,.19,pi,palmPrint).rotation.z=pi
  can.visible=false
 }
 return {fingers,thumb,end,can}
}
function footShape(rows,s,c,kind){
 // Secciones horizontales con talón ceñido y puntera más ancha.
 let m=loft(rows,c,40,.735),p=m.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  let z=p.getZ(i),x=p.getX(i)
  p.setX(i,x*(.842+.165*T.MathUtils.smoothstep(z,-.18,.305))-s*.046*Math.max(0,z))
 }
 m.geometry.computeVertexNormals();m.userData.finish=kind;return m
}
function sneaker(foot,s){
 parent=foot
 let shoe=group(foot,0,0,.052);parent=shoe;shoe.scale.z=1.105
 footShape([[-.369,.293,.516,.105],[-.338,.363,.574,.103],[-.292,.366,.577,.104],[-.205,.359,.574,.106],[-.18,.338,.546,.105]],s,cream,'rubber')
 footShape([[-.399,.309,.521,.092],[-.38,.349,.553,.102],[-.334,.359,.566,.102]],s,0xa7502c,'rubber')
 for(let j=0;j<8;j++){
  let z=-.363+j*.13
  for(let q of [-1,1])B(q*.122,-.394,z,.219,.026,.067,0x743420,.01).rotation.y=q*.41
 }
 footShape([[-.208,.356,.553,.11],[-.167,.356,.558,.108],[-.085,.343,.538,.105],[-.046,.319,.506,.102],[-.013,.29,.437,.056],[.045,.262,.315,-.048],[.118,.249,.25,-.11]],s,teal,'hide')
 footShape([[-.088,.313,.279,.329],[-.043,.31,.277,.33],[.003,.268,.243,.322],[.018,.176,.162,.313]],s,cream,'hide')
 footShape([[.034,.292,.272,-.119],[.089,.305,.284,-.12],[.141,.267,.26,-.12],[.159,.24,.211,-.113]],s,tomato,'hide')
 B(0,.152,-.365,.116,.193,.089,ink,.028)
 let tongue=B(0,.086,.284,.347,.092,.408,0xc97927,.045);tongue.rotation.x=.52
 B(0,.206,.179,.221,.048,.118,ink,.02).rotation.x=.52
 for(let j of [-1,1]){
  const panel=[[j*.212,.155,.16],[j*.229,.094,.291],[j*.244,.021,.435]]
  cord(panel,.046,0x064c50)
  thread(panel.map(([x,y,z])=>[x,y+.042,z]),.005,cream,10)
  const stripe=[[j*.273,-.043,-.313],[j*.311,-.093,-.061],[j*.345,-.062,.129],[j*.333,-.118,.323]]
  tapered(stripe,[.013,.039,.037,.006],coral)
  thread(stripe.map(([x,y,z])=>[x,y-.043,z]),.004,sand,15)
  for(let i=0;i<4;i++){
   let z=.211+i*.068,y=.189-i*.039
   let ring=hoop(j*.204,y-.009,z,.026,.008,gold);ring.rotation.x=-1.16
   if(i<3)cord([[j*.207,y,z],[0,y+.016+j*.009,z+.034],[-j*.204,y-.039,z+.068]],.0175,white)
  }
  cord([[0,.225,.238],[j*.092,.258,.234],[j*.144,.24,.191],[j*.107,.239,.167],[0,.225,.238]],.014,cream)
  cord([[0,.225,.238],[j*.106,.217,.3],[j*.189,.167,.381]],.013,cream)
 }
 S(0,.222,.236,.044,.036,.038,sand)
 for(let row=0;row<2;row++)for(let j=-2;j<=2;j++)S(j*.063,.006-row*.037,.456+row*.071-.012*Math.abs(j),.011,.006,.011,0x936947)
 bake(shoe);parent=shoe;patch(0,.232,.196,.095,.095,0,palmPrint).rotation.x=-.96
}
function folds(m,part){
 let p=m.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),t=part==='jacket'?y:-y
  const ridge=(h,w)=>Math.exp(-((t-h)**2)/(w*w))
  let factor=part==='jacket'?
   (.028*Math.sin(32*t+2*Math.sin(5*a))*ridge(.35,.25)+.028*Math.sin(19*t-4*Math.sin(2*a))*ridge(1.17,.23))*Math.abs(Math.cos(a))**1.5:
   part==='sleeve'?.039*Math.sin(31*t+Math.cos(3*a)*2)*ridge(.36,.18):
   part==='leg'?.049*Math.sin(31*t+Math.sin(3*a)*2)*ridge(1.17,.38)+.031*Math.cos(23*t+4*a)*ridge(.6,.2):
   .028*Math.sin(42*t+Math.cos(a))*ridge(.81,.125)+.059*Math.cos(2*a+.5)*ridge(1.1,.19)+.083*Math.sin(a)*ridge(.62,.136)
  p.setXYZ(i,x*(1+factor),y,z*(1+factor))
 }
 m.geometry.computeVertexNormals()
}
function refine(g,part){
 let base=g.children.find(m=>m.isMesh&&m.material.color.getHex()===(part==='jacket'||part==='sleeve'?tomato:tan))
 if(!base)return
 folds(base,part)
}
function necklace(torso){
 const necklace=group(torso,0,1.81,.299);parent=necklace
 // Coordenadas sobre la camiseta, entre las solapas, y alrededor del cuello.
 const side=[[0,1.409,.566],[.113,1.487,.556],[.199,1.601,.499],[.247,1.726,.411],[.273,1.821,.337],[.294,1.889,.192],[.337,1.913,.066],[.338,1.92,-.079],[.278,1.926,-.204],[.17,1.932,-.282]]
 const pts=[...side,[0,1.934,-.313],...side.slice(1).reverse().map(([x,y,z])=>[-x,y,z])]
 const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>vec(x,y-1.81,z-.299)),true)
 const count=2*Math.round(curve.getLength()/.064)
 for(let i=0;i<count;i++){
  const t=i/count,p=curve.getPointAt(t),axis=curve.getTangentAt(t)
  const outward=vec(p.x,.07,p.z+.299).normalize()
  const across=outward.cross(axis).normalize()
  const ring=mesh(new T.TorusGeometry(.019,.0064,6,14),gold,p.x,p.y,p.z)
  ring.scale.x=1.36
  ring.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,across,axis.clone().cross(across)))
  ring.rotateX(i%2?.83:-.62)
 }
 B(0,.124,-.616,.091,.032,.029,gold,.009)
 hoop(0,-.419,.287,.032,.009,gold)
 bake(necklace)
 const pendant=group(necklace,0,-.42,.287);pendant.name='Medallón';parent=pendant
 S(0,-.09,.007,.098,.105,.021,gold);hoop(0,-.09,.029,.078,.008,0xffdc87)
 B(0,-.09,.036,.064,.064,.013,burnt,.005).rotation.z=pi/4
 bake(pendant);parent=torso
 return necklace
}
// Superficie continua de dos huesos con una transición suave en la articulación.
function jointSurface(upper,lower,rows,color,radius){
 const a=new T.Bone(),b=new T.Bone()
 upper.add(a);lower.add(b)
 parent=upper
 const source=loft(rows,color,32),geometry=source.geometry
 upper.remove(source)
 const points=geometry.attributes.position,indices=[],weights=[]
 for(let i=0;i<points.count;i++){
   const t=T.MathUtils.smoothstep(lower.position.y-points.getY(i),-radius,radius)
   indices.push(0,1,0,0);weights.push(1-t,t,0,0)
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 upper.updateWorldMatrix(true,true)
 const skeleton=new T.Skeleton([a,b])
 folds(source,color===pants?'leg':'arm')
 const kind=finish(color)
 finishGeometry(geometry,color,kind,upper)
 const layer=new T.SkinnedMesh(geometry,material(kind))
 upper.add(layer);layer.updateWorldMatrix(true,false);layer.bind(skeleton,layer.matrixWorld)
 layer.frustumCulled=false
}
function nico(){
 let pivot=group(scene),body=group(pivot),leg=2.16,H=6/3.3,hips=group(body,0,leg),torso=group(hips),head=group(torso,0,6-leg-H,0),limbs=[]
 nicoFace(head);head.scale.setScalar(H)
 parent=torso
 torso.userData.coat=true
 loft([[1.43,.625,.36],[1.693,.513,.344],[1.78,.41,.319],[1.875,.337,.296],[1.98,.319,.291],[2.13,.349,.314]],tan,38)
 // Chaqueta de béisbol. Costadillos, ribetes y cuello de punto.
 loft([[-.026,.659,.389],[.015,.73,.451],[.14,.763,.466],[.208,.782,.46],[.28,.813,.472],[.359,.794,.463],[.45,.81,.466],[.78,.792,.46],[1.15,.85,.503],[1.4,.903,.496],[1.6,.865,.445],[1.735,.731,.395],[1.847,.405,.337],[1.88,.332,.317]],tomato,44)
 refine(torso,'jacket')
 const hem=group(torso);parent=hem
 band(.075,.774,.477,.155,burnt)
 for(let y of [.037,.102])band(y,.778,.479,.021,sand)
 bake(hem);parent=torso
 loft([[.034,.266,.451,.05],[.214,.247,.46,.046],[.46,.219,.449,.062],[.85,.203,.466,.057],[1.31,.243,.492,.06],[1.58,.28,.462,.056],[1.724,.268,.368,.053],[1.8,.183,.343,.045]],cream,32,.65)
 for(let s of [-1,1]){
 let line=[[.277,.026,.486],[.246,.252,.489],[.214,.556,.505],[.197,.842,.512],[.219,1.21,.545],[.269,1.55,.499],[.337,1.76,.349],[.285,1.852,.245]].map(([x,y,z])=>[x*s,y,z])
 thread(line.map(([x,y,z])=>[x+s*.061,y,z+.004]),.0047,0xfab27e,31)
 for(let j=0;j<20;j++)B(s*(.226+.032*Math.cos(j*.286)),.16+.065*j,.514+.028*Math.sin(j*.12),.028,.028,.03,gold,.006)
 cord(line,.046,burnt);cord(line.map(([x,y,z])=>[x,y,z+.035]),.017,sand)
 cord(line.map(([x,y,z])=>[x+.043*s,y,z-.007]),.009,honey)
 for(let j=0;j<5;j++){
 let y=.224+j*.278,x=s*(.355-.048*Math.sin(j*.72)),z=.445+.053*Math.sin(j*.46)
 if(s<0){S(x,y,z,.034,.034,.022,0x883b20);S(x,y,z+.014,.025,.025,.018,gold)}
 }
 let pocket=[[.409*s,.297,.442],[.542*s,.428,.404],[.662*s,.54,.345]]
 thread(pocket.map(([x,y,z])=>[x,y-.046,z+.009]),.0048,sand,9)
 cord(pocket,.038,burnt);cord(pocket.map(([x,y,z])=>[x,y+.018,z+.021]),.012,honey)
 let collar=B(s*.377,1.631,.435,.229,.396,.102,burnt,.035);collar.rotation.z=-s*.416;collar.rotation.y=s*.303
 cord([[s*.287,1.845,.332],[s*.363,1.65,.498],[s*.467,1.456,.47]],.012,sand)
 }
 const chain=necklace(torso)
 let pull=group(torso,.248,.197,.55);parent=pull
 B(0,0,0,.074,.103,.035,gold,.013);hoop(0,-.076,.023,.042,.009,gold);bake(pull);parent=torso
 bake(torso);parent=torso
 patch(.526,1.182,.458,.351,.351,.39,palmPrint)
 patch(-.506,1.181,.472,.335,.264,-.36,k=>type(k,'07',382,361,'#ffecb6'))
 patch(0,1.046,-.52,1.18,1.19,pi,k=>{type(k,'PALMA',134,128,'#ffedc8');type(k,'07',417,351,'#9b2516');type(k,'07',405,339,'#ffe4a6');type(k,'S A N T A   P A L M A',481,37,'#ffebb5')})
 parent=hips;loft([[-.351,.378,.285],[-.306,.592,.374],[-.23,.734,.421],[-.145,.761,.432],[.063,.725,.432]],pants);bake(hips)
 for(let s of [-1,1]){
 const arm=group(torso,s*.802,1.528),fore=group(arm,0,-.8),hand=group(fore,0,-.718)
 parent=arm

 loft([[-.624,.296,.311],[-.565,.315,.336],[-.5,.303,.333],[-.424,.323,.343],[-.298,.313,.344],[-.11,.333,.339],[.04,.321,.322],[.158,.247,.261],[.206,.155,.171],[.217,.063,.078]],tomato)
 arm.userData.sleeve=true
 refine(arm,'sleeve')
 thread([[s*.315,-.479,.002],[s*.213,-.478,.253],[0,-.48,.343],[-s*.144,-.479,.299]],.005,0xf9ac6a,18)
 band(-.554,.318,.343,.154,burnt);band(-.577,.32,.346,.041,sand);band(-.517,.32,.346,.018,gold)
 cord([[s*.183,.183,0],[s*.313,.082,.021],[s*.336,-.094,.029],[s*.318,-.302,.022],[s*.319,-.479,.025]],.013,honey)
 bake(arm);parent=fore

 if(s===-1){
 band(-.584,.192,.204,.155,ink);band(-.648,.195,.207,.02,gold);band(-.517,.195,.207,.02,gold)
 let dial=group(fore,-.127,-.58,.149);dial.rotation.y=-.707;parent=dial
 S(0,0,0,.133,.133,.035,gold);S(0,0,.027,.111,.111,.021,ink);hoop(0,0,.044,.102,.007,sand)
 cord([[-.054,.031,.051],[0,0,.053],[.03,.073,.051]],.008,cream);for(let n=0;n<12;n++){let a=n*pi/6;B(.086*Math.cos(a),.086*Math.sin(a),.046,.018,.006,.005,gold).rotation.z=a}
 bake(dial)
 let crystal=new T.Mesh(globe,new T.MeshPhysicalMaterial({color:0xc2f5ff,transparent:true,opacity:.18,roughness:.08,clearcoat:1,depthWrite:false,envMap:scene.environment,envMapIntensity:1.15}))
 crystal.position.z=.063;crystal.scale.set(.108,.108,.023);dial.add(crystal);parent=fore
 }else{band(-.596,.187,.201,.094,jade);band(-.665,.18,.187,.028,gold)
 for(let i=0;i<13;i++)S(.182*Math.cos(i*.483),-.508,.205*Math.sin(i*.483),.046,.043,.042,i%4?ink:gold)}
 bake(fore)
 jointSurface(arm,fore,[[-1.576,.152,.16],[-1.37,.167,.179],[-1.12,.21,.22],[-1.018,.224,.233],[-.944,.223,.232],[-.872,.22,.224],[-.804,.216,.224],[-.741,.215,.228],[-.684,.22,.235],[-.56,.252,.268],[-.291,.264,.276]],tan,.22)
 const digits=makeHand(hand,s)
 let thigh=group(hips,s*.411,-.085),b=.848,knee=group(thigh,0,-b),foot=group(knee,0,-b)
 parent=thigh

 let pouch=group(thigh,s*.287,-.428,.236);pouch.rotation.y=s*.76;parent=pouch
 B(0,0,0,.408,.47,.136,0x172d40,.052);B(0,.012,.049,.394,.43,.115,slate,.043)
 B(0,.136,.11,.426,.171,.079,0x435f70,.036)
 for(let j of [-1,1]){S(j*.136,.13,.153,.022,.022,.01,ink);B(.163*j,-.079,.11,.009,.203,.007,0x819198)}
 B(0,-.062,.11,.041,.268,.026,ink);B(0,-.174,.131,.048,.062,.015,coral)
 thread([[-.168,.181,.151],[0,.181,.151],[.168,.181,.151]],.004,0x899ca1,12)
 for(let i of [-1,1]) thread([[i*.145,-.169,.107],[i*.145,-.044,.107],[i*.145,.047,.107]],.004,0x79929c,8)
 bake(pouch);parent=thigh
 cord([[s*.027,-.123,.43],[s*.062,-.265,.42],[s*.115,-.335,.401]],.012,0x426073)
 bake(thigh);parent=knee

 band(-.698,.252,.248,.156,ink,-.037)
 for(let j=0;j<3;j++)band(-.748+j*.05,.257,.251,.011,slate,-.037)
 cord([[s*.274,-.358,.18],[s*.105,-.324,.335],[-s*.099,-.278,.347]],.016,slate)
 bake(knee)
 jointSurface(thigh,knee,[[-1.697,.195,.194,-.062],[-1.58,.219,.213,-.051],[-1.522,.302,.328],[-1.466,.276,.313],[-1.383,.314,.323],[-1.297,.301,.348],[-1.19,.319,.342],[-1.11,.341,.352],[-1.02,.315,.328],[-.961,.318,.341],[-.89,.322,.357],[-.846,.331,.36],[-.788,.334,.364],[-.747,.348,.372],[-.69,.341,.36],[-.606,.369,.39],[-.39,.375,.416],[-.168,.382,.423],[.053,.348,.376],[.129,.288,.294]],pants,.256)
 sneaker(foot,s)
 let contact=shadow(pivot);contact.scale.set(.26,.64,1)
 limbs.push({s,arm,fore,hand,digits,thigh,knee,foot,b,contact})
 }
 return {pivot,body,hips,torso,head,limbs,leg,H,hero:true,chain,hem,pull}
}

const life={look:0,lookY:0,target:0,targetY:0,next:1.55,grip:0,want:0,turn:0,lean:0,vel:0,chain:0,chainV:0,smile:0,blink:0,time:0}
function personality(m,dt,spin){
 const q=life,{head,hips,torso,limbs,chain,hem,pull}=m,d=head.userData
 const rest=1-Math.min(speed,1),move=1-rest
 const follow=(a,b,k)=>T.MathUtils.lerp(a,b,1-Math.exp(-dt*k))
 if(clock>q.next){
  q.target=(rand()-.5)*.043;q.targetY=(rand()-.5)*.014;q.next=clock+1.6+rand()*2.9;q.blink=clock+.06
 }
 q.grip=follow(q.grip,q.want,9);q.look=follow(q.look,q.target,21);q.lookY=follow(q.lookY,q.targetY,15)
 q.turn=follow(q.turn,T.MathUtils.clamp(spin,-1,1),6)
 q.lean=follow(q.lean,(speed-q.vel)*.078,7);q.vel=follow(q.vel,speed,3.8)
 q.smile=follow(q.smile,rest*(.31+.69*Math.max(0,Math.sin(clock*.91-1.6))**4),3.7)
 let blink=Math.exp(-(((clock-q.blink)/.068)**2))
 if(clock<.3)blink=0
 const checking=(1-q.grip)*rest*Math.max(0,Math.sin(clock*.52-1.85))**22
 const glance=(q.look*.66+checking*-.014)*rest
 for(let {eye,iris,upper,lower,s} of d.eyes){
  iris.position.x=-s*.008+glance;iris.position.y=q.lookY*rest-.018*checking
  eye.scale.y=.847*(1-.965*blink-.105*move-.092*q.smile)
  upper.rotation.x=.16*blink;lower.rotation.x=-.13*blink
 }
 for(let {brow,s} of d.brows){
  brow.position.y=.517+(s===1?.021:.005)*q.smile-.008*move-.007*blink
  brow.rotation.z=s*(.005+move*.079)+.05*q.smile
 }
 d.mouth.scale.x=1+.09*q.smile;d.mouth.rotation.z=.074*q.smile-.02*move
 for(let e of d.rings)e.rotation.z=.18*Math.sin(phase*2-.5)*move+q.turn*.27
 
 torso.rotation.y+=.114*rest+q.turn*.103;torso.rotation.x+=q.lean+.022*rest
 torso.rotation.z-=.051*q.turn
 torso.scale.set(1+.008*Math.sin(clock*2.35),1+.006*Math.sin(clock*2.35),1+.017*Math.sin(clock*2.35))
 head.rotation.y+=glance*3.1-.078*rest+q.turn*.14
 head.rotation.x+=checking*.31-.047*rest+.03*Math.sin(clock*1.16)*rest
 head.rotation.z+=.049*q.smile
 const acc=75*((move*.084*Math.sin(phase-.65)+q.turn*.13+q.lean*.38)-q.chain)-12*q.chainV
 q.chainV+=dt*acc;q.chain+=dt*q.chainV
 pull.rotation.z=q.chain*1.6;for(const piece of chain.children){
  const jewel=piece.name==='Medallón'?piece:piece.visible&&piece.getObjectByName('Medallón')
  if(jewel){jewel.rotation.z=q.chain*.84;jewel.rotation.x=-Math.abs(q.chain)*.22-.054*move*(.5+.5*Math.sin(2*phase-.6))}
 }
 hem.rotation.z=.021*move*Math.sin(phase-.51);hem.position.z=.01*move*Math.sin(2*phase)
 for(let limb of limbs){
  let {s,arm,fore,hand,digits,thigh,foot,contact}=limb,hold=s===1?q.grip:0
  let wave=Math.sin(phase+(s>0?pi:0))
  arm.rotation.x=arm.rotation.x*(1-.76*hold)+rest*(.067*s+.032*Math.sin(clock*1.41+s))-.35*hold-.48*(s===-1?checking:0)
  arm.rotation.z+=s*(.035+.053*hold+.067*checking)
  fore.rotation.x=T.MathUtils.lerp(fore.rotation.x,-1.23,hold)
  if(s<0){fore.rotation.x-=1.42*checking;fore.rotation.z=.4*checking}
  arm.rotation.y=-s*(.125*hold+move*(1-limb.sweep)*(.125+.12*Math.max(0,speed-1)))
  hand.rotation.x=-.09+.082*wave*move+.067*rest*Math.sin(clock*1.2+s)
  hand.rotation.z=s*.055;hand.rotation.y=-s*.166*(1-hold)
  for(let {finger,mid,tip,j} of digits.fingers){
   let flex=.14+.054*(3-j)+.032*Math.sin(clock*1.26+j*.4)+move*.19
   finger.rotation.z=-s*T.MathUtils.lerp(flex,.43,hold)
   finger.rotation.x=(1.5-j)*.052*(1-hold)
   mid.rotation.z=-s*T.MathUtils.lerp(flex*1.62,1.02,hold)
   tip.rotation.z=-s*T.MathUtils.lerp(flex*.96,.82,hold)
  }
  digits.thumb.rotation.set(-.44+.38*hold,0,-s*(.52+.64*hold))
  digits.end.rotation.z=-s*(.58+.45*hold)
  if(digits.can){
   digits.can.visible=q.grip>.38
   digits.can.rotation.y=-.23*hold
   digits.can.rotation.z=-.42
  }
  
  let p=foot.getWorldPosition(contactPoint);m.pivot.worldToLocal(p)
  contact.position.set(p.x,.012,p.z+.073)
  contact.material.opacity=T.MathUtils.clamp(1.02-(p.y-.39)*1.8,.07,1)
  contact.rotation.z=-foot.rotation.y
 }
}

const models=[null,null,null,nico()]
function loadOriginals(){for(let i=0;i<3;i++)if(!models[i]){models[i]=model(i);shadow(models[i].pivot)}}

let angle=0,tilt=.075,rot=0,elev=.075,mode=0,active=-1,zoom=1,clock=0,speed=0,phase=0,picked=-1,pan=0
function shadow(g){
 let a=document.createElement('canvas');a.width=a.height=128;let c=a.getContext('2d'),gr=c.createRadialGradient(64,64,1,64,64,64);gr.addColorStop(0,'rgba(3,10,19,.85)');gr.addColorStop(.52,'rgba(2,10,15,.53)');gr.addColorStop(1,'rgba(1,8,16,0)');c.fillStyle=gr;c.fillRect(0,0,128,128)
 let m=new T.Mesh(new T.PlaneGeometry(4.5,2.4),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(a),depthWrite:false}));m.rotation.x=-pi/2;g.add(m);return m
}
shadow(models[3].pivot)
const heroModel=models[3]
heroModel.body.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.map;o.receiveShadow=true}})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const key=scene.children.find(x=>x.isDirectionalLight)
key.position.set(-5.3,9.3,7.5);key.target.position.set(0,3,0);scene.add(key.target)
key.castShadow=true;key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-3.85,right:3.85,top:3.85,bottom:-3.85,near:.1,far:23})
key.shadow.normalBias=.012;key.shadow.bias=-.00015;key.shadow.radius=2

// Los puntos de contacto salen de la geometría de la suela ya transformada.
function outsole(foot){
 const inv=foot.matrixWorld.clone().invert(),pt=new T.Vector3(),base=new Map()
 foot.traverse(m=>{
  if(!m.isMesh)return
  const transform=inv.clone().multiply(m.matrixWorld),pos=m.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   pt.fromBufferAttribute(pos,i).applyMatrix4(transform)
   if(pt.y>-.165)continue
   const id=Math.round(pt.z*160)
   if(!base.has(id)||base.get(id).y>pt.y)base.set(id,{y:pt.y,z:pt.z})
  }
 })
 return [...base.values()]
}
const contactPoint=vec(),localAnkle=vec(),jointQ=new T.Quaternion(),footQ=new T.Quaternion(),legQ=new T.Quaternion(),euler=new T.Euler()
function locomotion(m){
 const {hips,head,torso,limbs}=m,g=gait(speed),{motion:w,run:r}=g
 const rest=1-w,cycle=(phase/(2*pi))%1,breathe=Math.sin(clock*2.35)
 const beat=2*pi*cycle,sway=Math.sin(beat-.18),twist=Math.cos(beat+.06)
 const roll=w*mix(.042,.027,r)*Math.sin(beat-.21)-rest*.026*Math.sin(clock*.87+.28)
 const yaw=w*mix(.116,.175,r)*twist
 hips.rotation.set(0,yaw,roll,'YXZ')
 hips.position.set(.079*rest*Math.sin(clock*.87+.28)-w*mix(.094,.042,r)*sway,pelvis(cycle,g)+.005*breathe*rest,0)
 const bank=-.026*rest-.68*roll
 const lean=w*mix(.041,.177,r)+.008*breathe
 torso.rotation.set(lean,-yaw-w*mix(.097,.205,r)*Math.cos(beat-.16),bank,'YXZ')
 head.rotation.set(-lean*.86-.01*breathe+.013*w*Math.sin(2*beat),rest*.076*Math.sin(clock*.85)-.83*(yaw+torso.rotation.y),-.77*(roll+bank)+.009*breathe)
 jointQ.copy(hips.quaternion).invert()
 for(let limb of limbs){
  const {s,thigh,knee,foot,b,fore,arm}=limb
  const p=(cycle+(s===1?.5:0))%1,t=2*pi*p,track=step(p,g)
  const footYaw=s*mix(.156,mix(.092,.044,r),w)
  const {pitch,air,z}=track
  const cs=Math.cos(pitch),sn=Math.sin(pitch)
  let sole=0
  for(const a of limb.sole)sole=Math.max(sole,a.z*sn-a.y*cs)
  const x=s*mix(.568,mix(.352,.305,r),w)
  localAnkle.set(x,sole+air,z+.041*s*rest).sub(hips.position).applyQuaternion(jointQ).sub(thigh.position)
  const {x:dx,y:dy,z:dz}=localAnkle
  const down=Math.hypot(dx,dy),reach=Math.hypot(down,dz)
  const half=Math.acos(Math.min(.99994,reach/(2*b)))
  thigh.rotation.set(-Math.atan2(dz,down)-half,0,Math.atan2(dx,-dy),'ZXY')
  knee.rotation.x=2*half
  footQ.setFromEuler(euler.set(pitch,footYaw,0,'YXZ'))
  foot.quaternion.copy(knee.quaternion).invert().multiply(legQ.copy(thigh.quaternion).invert()).multiply(jointQ).multiply(footQ)
  // El brazo de la pierna adelantada se queda atrás. El codo se cierra al subir.
  const pump=Math.cos(t-.07),back=(1+pump)*.5
  const swing=mix(.16+.424*pump,.309+.94*pump,r)
  arm.rotation.set(mix(.098,swing,w),0,s*(.168+.019*breathe+.015*w+.04*r))
  fore.rotation.set(-mix(.274+(s+1)*.067,mix(.39-.172*pump,1.33-.294*pump,r),w),0,0)
  limb.sweep=back
 }
}

heroModel.pivot.updateMatrixWorld(true)
for(let limb of heroModel.limbs)limb.sole=outsole(limb.foot)
function animate(m){
 if(m.hero)return locomotion(m)
 let {leg,body,hips,torso,head,limbs,H}=m,run=Math.max(0,speed-1),walk=Math.min(1,speed),br=Math.sin(clock*2.35)
 hips.position.y=leg-.015+br*.011*(1-walk)-(.045+.065*run)*walk*Math.sin(phase)**2
 hips.rotation.y=.118*Math.sin(phase)*walk
 torso.rotation.set(.012*br+.145*speed,-hips.rotation.y*2,.031*Math.cos(phase)*walk)
 head.rotation.set(-speed*.112-.015*br,.083*Math.sin(clock*.85)*(1-walk)+hips.rotation.y*.47,.017*br)
 for(let {s,arm,fore,thigh,knee,foot,b} of limbs){
 let t=phase+(s>0?pi:0),swing=Math.sin(t),lift=Math.max(0,Math.cos(t)),bend=walk*(.19+lift*(.81+.57*run))
 let stride=walk*(.36+.19*run)*swing
 thigh.rotation.set(-stride-bend*.5-.045,0,s*.044)
 knee.rotation.x=bend+.09;foot.rotation.x=stride-bend*.5-.045+.42*lift*walk
 arm.rotation.set(stride*1.35+.112,0,s*(.137+.05*(H-1)+.022*br+.04*walk));fore.rotation.x=-.267-.49*speed-.12*walk*swing

 }
}
// Marcas en el plano del suelo, sincronizadas con la distancia de cada paso.
const track=new T.Mesh(new T.PlaneGeometry(4.4,10),new T.ShaderMaterial({
 uniforms:{distanceRun:{value:0},strength:{value:0}},transparent:true,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float distanceRun,strength;
 void main(){
   float x=abs(v.x-.5)*4.4,z=(.5-v.y)*10.;
   float a=abs(fract((z+distanceRun)/1.44+.5)-.5);
   float b=abs(fract((z+distanceRun)/.72+.5)-.5);
   float dash=1.-smoothstep(.022,.032+fwidth(a),a);
   float tick=1.-smoothstep(.022,.047+fwidth(b),b);
   float side=smoothstep(.88,.96,x)*(1.-smoothstep(1.33,1.37,x));
   float fade=(1.-smoothstep(1.,4.75,abs(z)))*(1.-smoothstep(1.2,2.1,x));
   float alpha=fade*(.065+.18*side*tick+.13*dash*(1.-smoothstep(.04,.12,abs(x-1.42))));
   gl_FragColor=vec4(.71,.81,.82,alpha*strength);
 }`
}))
track.rotation.x=-pi/2;track.position.y=-.018;heroModel.pivot.add(track)

let W,H,baseline,px,mid,spread,focusPart=0,ratio=0,renderHeight,renderWidth,dirty=true
function resize(){
 W=innerWidth;H=innerHeight;ratio=devicePixelRatio||1
 let narrow=W<=700&&H>540,top=H<=540?50:narrow?105:85,bottom=H<=540?54:narrow?120:92,labels=H<=540?36:narrow?88:69
 if(active===3){top+=H>540?32:0;labels+=H>540?0:5}
 if(active===3&&narrow){top=116;bottom=W>=468?65:105;labels=W>=468?49:79}
 let avail=Math.max(1,H-top-bottom-labels)
 // El fondo pertenece a CSS. Reservar píxeles físicos solo para la escena.
 const start=Math.round(top*ratio),end=Math.round((top+avail)*ratio)
 renderHeight=Math.max(1,end-start)/ratio
 renderWidth=(active===3?Math.min(W,Math.ceil(avail*1.72)):W)
 const left=Math.round((W-renderWidth)*ratio/2),width=Math.round(W*ratio)-2*left
 renderWidth=width/ratio
 renderer.setSize(width,Math.max(1,end-start),false)
 Object.assign(renderer.domElement.style,{left:left/ratio+'px',top:start/ratio+'px',width:renderWidth+'px',height:renderHeight+'px'})
 dirty=true
 px=Math.max(10,Math.min((avail-12)/(active===3?6.35:6.7),W/(active<0?10.39:4.7)))
 spread=W*(narrow?.32:.30)
 mid=top+avail*.5
 baseline=mid+px*3.13
 $('labels').style.top=Math.min(H-bottom-labels,baseline+Math.min(18,px*.3))+'px'
 $('labels').style.transform='';if(active>=0)$('labels').style.top=H-bottom-labels+'px'
}
function select(i){
 focusPart=0
 if(i!==3)loadOriginals();renderer.shadowMap.enabled=i===3
 active=i;zoom=1;pan=0
 document.body.classList.toggle('hero',i===3)
 $('all').textContent=i===3?'ABC':'Nico'
 $('all').setAttribute('aria-label',i===3?'Comparar con los originales':'Volver a Nico')
 resize();if(i>=0&&i!==3){zoom=1.65;pan=1.22}
 detail(0)
 document.querySelectorAll('.choice').forEach((el,j)=>el.classList.toggle('on',j===i))
 $('pick').disabled=false;$('pick').textContent=i===3?'Comparar ABC':i<0?'Volver a Nico':picked===i?'Favorito · '+'ABC'[i]:'Elegir '+'ABC'[i]
}
function detail(n){
 if(active!==3)return
 dirty=true;focusPart=n
 ;[zoom,pan]=[[1,0],[2.62,2.02],[2.05,.11],[2.16,-1.69],[2.07,-.99],[3.37,-2.295]][n]
 document.querySelectorAll('#details button').forEach((el,i)=>el.classList.toggle('on',i===n))
}
document.querySelectorAll('#details button').forEach((el,k)=>el.onclick=()=>detail(k))
function save(){
 if(active===3){select(-1);return}
 if(active<0){select(3);return}picked=active;try{localStorage.setItem('dominion-look',picked)}catch{}
 $('saved').textContent='Tu favorito · '+ 'ABC'[picked];select(active)
}
try{let v=localStorage.getItem('dominion-look');if(v!==null){picked=+v;$('saved').textContent='Tu favorito · '+'ABC'[picked]}}catch{}
function view(i){angle=i===1&&angle===pi/2?-pi/2:[0,pi/2,pi,.64][i];tilt=[.075,.075,.075,.695][i];document.querySelectorAll('#views button').forEach((el,k)=>el.classList.toggle('on',k===i))}
function motion(i){dirty=true;mode=i;document.querySelectorAll('#motion button').forEach((el,k)=>el.classList.toggle('on',k===i))}
document.querySelectorAll('#views button').forEach((el,k)=>el.onclick=()=>view(k))
document.querySelectorAll('#motion button').forEach((el,k)=>el.onclick=()=>motion(k))
document.querySelectorAll('.choice').forEach((el,k)=>el.onclick=()=>select(active===k?-1:k))
$('all').onclick=()=>select(active===3?-1:3);$('pick').onclick=save;$('reset').onclick=()=>{if(slow)$('slow').click();if(life.want)$('grip').click();select(3);view(0);motion(0)}
$('grip').onclick=()=>{life.want=1-life.want;$('grip').textContent=life.want?'Soltar lata':'Agarrar lata';$('grip').classList.toggle('on',!!life.want);if(mode===3)motion(0)}
function scale(f){dirty=true;zoom=T.MathUtils.clamp(zoom*f,.7,3.8);if(active!==3)pan=Math.max(0,(zoom-1)/zoom)*2.65;else if(zoom<=1)detail(0)}
$('minus').onclick=()=>scale(.83);$('plus').onclick=()=>scale(1.21)
let c=$('stage'),drag
c.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:angle,b:tilt};c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)<5)return;drag.moved=true;angle=drag.a+dx*.012;tilt=T.MathUtils.clamp(drag.b+dy*.007,-.17,1.15);document.querySelectorAll('#views button').forEach(el=>el.classList.remove('on'))}
c.onpointerup=e=>{if(drag&&!drag.moved&&active!==3)select(active<0?Math.max(0,Math.min(2,Math.round((e.clientX-W/2)/spread)+1)):-1);drag=null}
c.onpointercancel=()=>drag=null;c.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.002))}
onkeydown=e=>{if(e.repeat||e.target.tagName==='BUTTON'&&e.code==='Space')return;let i='abc'.indexOf(e.key.toLowerCase());if(i>=0)select(i);if(e.key==='Escape'||e.key==='n')select(3);if(e.code==='Space'){e.preventDefault();motion((mode+1)%4)}}
onresize=resize;select(3);view(1);rot=angle;motion(2)
let prev=0,perfTime=0,perfFrames=0,slow=false,travel=0
$('slow').onclick=()=>{slow=!slow;$('slow').textContent=slow?'×0,35':'×1';$('slow').classList.toggle('on',slow)}

function frame(t){
 requestAnimationFrame(frame)
 if(ratio!==devicePixelRatio)resize()
 if(mode===3&&!dirty&&Math.abs(angle-rot)+Math.abs(tilt-elev)<.00001){prev=t;return}
 dirty=false
 let raw=(t-prev)/1000,dt=Math.min(.05,raw);prev=t
 if(mode===3){$('fps').textContent='Pausa';perfFrames=perfTime=0}else if(raw<.5&&prev>0){perfTime+=raw;perfFrames++}
 if(perfTime>1.2){
  const fps=perfFrames/perfTime
  $('fps').textContent=Math.round(fps)+' FPS'
  perfFrames=perfTime=0
 }
 let spin=angle-rot;rot+=(angle-rot)*(1-Math.exp(-14*dt));elev+=(tilt-elev)*(1-Math.exp(-14*dt))
 dt=Math.min(.09,raw);if(slow)dt*=.35
 if(mode!==3){
  clock+=dt;speed+=(mode-speed)*(1-Math.exp(-(mode>speed?10:12)*dt))
  const g=gait(speed)
  if(speed>.012)phase=(phase+2*pi*dt*g.hz)%(2*pi)
  travel+=dt*g.velocity
 }
 
 let extra=active===3&&focusPart===5?1-.32*Math.abs(Math.sin(elev)):1;let unit=zoom*extra*(active===3&&focusPart===0?1-.036*Math.max(0,speed-1):1)*(active<0?Math.min(px,W/(10.39+Math.abs(Math.sin(rot))*3.9)):px),y=3+pan
 cam.left=-renderWidth/(2*unit);cam.right=-cam.left;cam.top=renderHeight/(2*unit);cam.bottom=-cam.top;cam.updateProjectionMatrix()
 cam.position.set(0,y+35*Math.sin(elev),35*Math.cos(elev));cam.lookAt(0,y,0)
 models.forEach((m,i)=>{if(!m)return;m.pivot.visible=active<0?i<3:active===i;if(!m.pivot.visible)return;m.pivot.position.x=active<0?(i-1)*spread/unit:0;m.pivot.rotation.y=rot;animate(m);if(m.hero)personality(m,mode===3?0:dt,spin)})
 track.material.uniforms.distanceRun.value=travel%1.44
 track.material.uniforms.strength.value=Math.min(1,speed)*Math.min(1,Math.max(0,elev*9))
 track.visible=focusPart!==1&&focusPart!==2&&speed>.01
 renderer.render(scene,cam);if(!$('load').hidden)$('load').hidden=true
}
requestAnimationFrame(frame)
