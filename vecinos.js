import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {gait,step,pelvis} from './paso-barrio.mjs'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
// Una sola malla por vecino, con un hueso rígido por pieza articulada.
// Los vértices están ligados a una sola articulación, también en el pase de profundidad.
function rigid(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <skinbase_vertex>','mat4 joint = bindMatrixInverse * getBoneMatrix(skinIndex.x) * bindMatrix;')
 .replace('#include <skinnormal_vertex>', 'objectNormal = mat3(joint)*objectNormal;')
 .replace('#include <skinning_vertex>', 'transformed = (joint*vec4(transformed,1.)).xyz;')
}
const cloth=new T.MeshLambertMaterial({vertexColors:true}),depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
cloth.onBeforeCompile=depth.onBeforeCompile=rigid
function coser(root,bones){
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),parts=[],used=[]
 root.traverse(m=>{
  if(!m.isMesh||m.material.map)return
  const g=m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld))
  const n=g.attributes.position.count,bone=bones.indexOf(m.parent)
  const index=new Uint16Array(n*4),weight=new Float32Array(n*4),color=new Float32Array(n*3)
  for(let i=0;i<n;i++){index[i*4]=bone;weight[i*4]=1;m.material.color.toArray(color,i*3)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('skinIndex',new T.BufferAttribute(index,4));g.setAttribute('skinWeight',new T.BufferAttribute(weight,4));g.deleteAttribute('uv')
  if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
  parts.push(g);used.push(m)
 })
 const skin=new T.SkinnedMesh(mergeGeometries(parts),cloth)
 skin.customDepthMaterial=depth
 for(const m of used)m.removeFromParent()
 for(const g of parts)g.dispose()
 root.add(skin);skin.updateMatrixWorld(true)
 skin.bind(new T.Skeleton(bones));skin.castShadow=skin.receiveShadow=true
 skin.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.85)
}
export function vecinos(api){
 const {B,S,C,V,group,scene,at,mesh,soft,pole}=api
 const dark=0x17232b,cream=0xeed4a7,fire=0xd94e27,brass=0xe3aa54
 const profiles=[
 // función, cuerpo, piel, chaqueta, pantalón, pelo, acento
 ['paso',.983,0x985434,0x345248,0x203147,0x19191c,0xcc8238],
 ['paso',.915,0xd18c60,0x853c2a,0x2a292c,0x4a2d21,cream],
 ['mecánico',1.012,0xb5714d,0x33515a,0x223541,0x281e1a,fire],
 ['charla',1.026,0x754130,0x242c33,0x45473c,0x12151a,fire],
 ['charla',.937,0xca845b,0xb74922,0x2d3946,0x56372c,cream],
 ['banco',.954,0x8c4d33,0x166265,0x2c3037,0x211c1a,cream],
 ['cancha',1.074,0x6f3a27,0xd95327,0x152332,0x1d1619,cream],
 ['defensa',1,0xc77f50,0xe8c491,0x244348,0x2c1e19,fire]]
 function build([job,height,skin,shirt,pants,hair,accent],id){
  const root=group(0,0,0,scene),bones=[]
  function bone(parent,x,y,z){const b=new T.Bone();b.position.set(x,y,z);parent.add(b);bones.push(b);return b}
  const hip=bone(root,0,.81,0),chest=bone(hip,0,.02,0),head=bone(chest,0,.589,.006)
  const wide=[.97,.91,1.14,1.11,.94,.98,1.02,1.06][id],sport=id>=6
  at(root,()=>soft(0,0,1.37,.91,.012))
  at(hip,()=>{B(0,.011,0,.46,.206,.324,pants,.079);B(0,.091,0,.49,.063,.35,dark,.02);B(0,.084,.173,.089,.056,.021,brass)})
  at(chest,()=>{
   C(0,.274,0,.245,.502,shirt,14,.317).scale.z=.666
   S(0,.492,0,.312,.111,.184,shirt);C(0,.543,0,.123,.192,skin)
   C(0,.519,0,.164,.055,accent,12,.144).scale.z=.928
   C(0,.084,0,.263,.049,accent,14).scale.z=.703
   if(!sport){
    B(0,.289,.184,.023,.404,.03,dark)
    B(.137,.377,.16,.127,.072,.054,accent,.014)
    if(id===2){B(-.128,.36,.158,.123,.119,.052,pants);B(-.103,.441,.176,.027,.093,.027,fire)}
    else {S(0,.482,-.157,.295,.154,.144,shirt)
     for(const s of [-1,1])pole(V(s*.095,.49,.151),V(s*.077,.328,.202),.012,cream)}
   }else{
    for(const z of [-.201,.201]){
     const side=Math.sign(z)
     B(-.069*side,.298,z,.038,.17,.018,accent)
     for(let j=0;j<3;j++)B(.054*side,.234+j*.068,z,.104,.028,.018,accent)
     B(.104*side,.298,z,.025,.167,.018,accent)
    }
   }
   if(id===0||id===5){B(0,.27,-.238,.389,.39,.199,0x523c31,.072);B(0,.209,-.35,.299,.156,.063,0x916045,.027)
    for(let s of [-1,1])B(s*.17,.32,.151,.067,.41,.035,0x3c3430).rotation.z=s*.15}
   if(id===3||id===4){
    C(0,.556,0,.212,.084,fire,10,.239)
    for(let i=0;i<5;i++)B(0,.514-i*.029,.198,.348-i*.061,.038,.039,fire)
    B(0,.462,.223,.061,.061,.015,cream).rotation.z=.785
   }
  })
  at(head,()=>{
   S(0,.252,0,.262,.284,.255,skin);B(0,.175,.064,.416,.341,.394,skin,.118)
   S(0,.345,-.062,.273,.232,.235,hair)
   for(let s of [-1,1]){
    S(.252*s,.188,-.005,.047,.079,.047,skin)
    S(.093*s,.237,.251,.041,.028,.019,cream);S(.095*s,.237,.267,.018,.024,.009,dark)
    B(.103*s,.289,.244,.124,.022,.021,hair,.006).rotation.z=s*.1
    if(id%2)S(s*.269,.136,.013,.022,.024,.022,brass)
   }
   S(0,.181,.254,.045,.045,.036,skin);B(0,.103,.257,.105,.015,.013,0x653329)
   if(id===2||id===3)for(let k=-4;k<=4;k++)S(k*.043,.048+k*k*.004,.202-.004*k*k,.057,.058,.06,hair)
   if(id===0||id===2||id===5){
    S(0,.435,-.021,.285,.157,.27,id===2?fire:dark)
    S(0,.393,.21,.258,.026,.206,id===2?fire:dark)
    B(0,.455,.237,.081,.052,.022,accent)
   }else if(id===1||id===4){S(0,.51,-.137,.173,.187,.178,hair);S(0,.348,-.215,.212,.191,.144,hair)
    for(let s of [-1,1])S(.218*s,.309,.09,.063,.146,.094,hair).rotation.x=.332
   }else for(let j=0;j<13;j++)S(.201*sin(j*2.39),.447+.047*sin(j*7),.165*cos(j*2.39),.084,.089,.096,hair)
   if(sport)C(0,.369,0,.276,.061,accent,20).scale.z=.982
  })
  let limbs=[]
  for(let s of [-1,1]){
   const arm=bone(chest,s*.305,.457,0),fore=bone(arm,0,-.268,0),leg=bone(hip,.131*s,-.011,0),knee=bone(leg,0,-.34,0),foot=bone(knee,0,-.34,0)
   at(arm,()=>{
    S(0,-.105,0,.101,.19,.111,sport?skin:shirt)
    C(0,-.218,0,.081,.134,skin,10,.093)
    if(!sport)C(0,-.188,0,.105,.039,accent)
    if(id===3||id===6)for(let i=0;i<3;i++)C(0,-.233+i*.033,0,.091,.013,dark,10)
   })
   at(fore,()=>{
    S(0,-.109,0,.079,.172,.081,skin);B(0,-.276,.019,.136,.154,.144,id===2?dark:skin,.042)
    if(s===1)C(0,-.202,0,.083,.045,id===0?brass:dark)
    if(id===3||id===6){B(s*.071,-.105,0,.016,.105,.061,0x37302a).rotation.x=.52;C(0,-.15,0,.082,.021,0x39312b)}
   })
   at(leg,()=>{C(0,-.155,0,.111,.371,pants,12,.134);if(sport)C(0,-.281,0,.125,.043,accent)})
   at(knee,()=>{S(0,-.135,0,.115,.249,.119,sport?skin:pants);C(0,-.261,0,.103,.128,sport?cream:pants,10,.112)})
   at(foot,()=>{B(0,-.046,.044,.216,.122,.332,dark,.046);B(0,-.088,.053,.224,.056,.349,cream,.019);B(0,.011,.029,.204,.091,.231,accent,.029)})
   limbs.push({arm,fore,leg,knee,foot,s})
  }
  coser(root,bones);root.scale.set(height*wide,height,height)
  return {root,head,hip,chest,limbs,job,id,height}
 }
 const people=profiles.map(build)
 const ball=group(0,0,0,scene)
 at(ball,()=>{
  S(0,0,0,.137,.137,.137,0xe87732)
  for(let j=0;j<3;j++)mesh(new T.TorusGeometry(.137,.005,4,22),dark,0,0,0).rotation.set(j*pi/3,.34,j*.6)
 })
 api.batchParts(ball)
 const shade=group(0,.187,0,scene);at(shade,()=>soft(0,0,.607,.507,0))
 const gaitWalk=gait(1)
 function update(t,boxes,rival,hero,dt){
  let bounce=t*1.41+.218*sin(t*1.52),u=bounce%1,ballY=.316+.907*4*u*(1-u)
  for(const a of people){
   const {root,head,hip,chest,limbs,id,height}=a
   const pulse=sin(1.71*t+id+.53*sin(t*.72)),speak=sin(t*3.17+id*3.2)
   let x,z,angle,cycle=0
   hip.position.y=.81+.005*pulse;chest.rotation.set(.022,-.047*pulse,0);head.rotation.set(.028*speak,.128*pulse,0)
   if(id<2){
    const speed=id===0?1.19:-.976
    a.x??=id?4:-10
    let pace=speed
    if(rival){
     const left=Math.min(hero.x,rival.x)-1.58,right=Math.max(hero.x,rival.x)+1.58
     a.edge??=a.x<(left+right)*.5?-1:1
     const gap=(a.edge<0?left:right)-a.x
     if(a.edge*speed<0||gap*a.edge>0)pace=T.MathUtils.clamp(gap*3.6,-1.92,1.92)
    }else a.edge=null
    a.vel=T.MathUtils.damp(a.vel??speed,pace,11,dt)
    a.x+=a.vel*dt
    if(Math.abs(a.x)>19){a.x-=Math.sign(a.x)*38;a.edge=null}
    x=a.x;z=id?2.16:2.972
    const yaw=Math.abs(a.vel)<.12&&rival?Math.atan2(rival.x-x,rival.z-z):Math.sign(speed)*pi/2
    a.yaw??=yaw;a.yaw+=Math.atan2(sin(yaw-a.yaw),cos(yaw-a.yaw))*(1-Math.exp(-dt*9));angle=a.yaw
    cycle=a.cycle=T.MathUtils.euclideanModulo((a.cycle||0)+dt*a.vel*Math.sign(speed)/(1.54*height),1)
    a.walk=Math.min(1,Math.abs(a.vel/speed))
    hip.position.y=.81+(pelvis(cycle,gaitWalk)-2.11)*.4*a.walk;chest.rotation.y=.118*cos(2*pi*cycle)*a.walk
   }else if(id===2){x=-8.46;z=1.098;angle=-2.76;chest.rotation.x=.279+.16*sin(.7*t);head.rotation.x=.24}
   else if(id===3||id===4){x=id===3?-2.636:-1.6;z=id===3?1.107:1.248;angle=id===3?1.292:-1.84;chest.rotation.z=.049*pulse}
   else if(id===5){x=8.593;z=1.438;angle=-.26;hip.position.y=.591;chest.rotation.x=.15;head.rotation.y=-.45+.158*pulse}
   else if(id===6){x=5.712+.61*sin(t*.75);z=-4.09+.33*sin(t*.471);angle=-.15;chest.rotation.x=.183;hip.position.y=.749+.021*pulse
    ball.position.set(x+.455,ballY,z+.39);ball.rotation.x=bounce*3
    shade.position.x=ball.position.x;shade.position.z=ball.position.z
   }else{x=5.743+.68*sin(t*.75-.42);z=-2.32+.14*pulse;angle=pi-.12;hip.position.y=.702+.028*pulse;chest.rotation.x=.281}
   const react=rival?Math.max(0,1-Math.hypot(x-rival.x,z-rival.z)/4.7):0
   a.attention=T.MathUtils.damp(a.attention||0,react,5.1,dt)
   if(id<6){
    const rel=Math.atan2((rival?.x??x)-x,(rival?.z??z)-z)-angle
    head.rotation.y+=Math.max(-1,Math.min(1,Math.atan2(sin(rel),cos(rel))))*a.attention
    if(id<2)z+=(3.13-z)*a.attention
    if(id===3||id===4)z-=a.attention*.37
   }
   root.position.set(x,id>=6?.181:.167,z);root.rotation.y=angle
   for(const {arm,fore,leg,knee,foot,s} of limbs){
    arm.rotation.set(-.073,0,s*.14);fore.rotation.x=-.214
    leg.rotation.set(-.1,0,s*.049);knee.rotation.x=.19;foot.rotation.x=-.09
    if(id<2){
     const track=step((cycle+(s===1?.5:0))%1,gaitWalk)
     let dz=.371*track.z*a.walk,dy=hip.position.y-.127-a.walk*(.389*track.air+.117*Math.abs(sin(track.pitch)))
     const bend=Math.acos(Math.min(.998,Math.hypot(dy,dz)/.68))
     leg.rotation.x=-Math.atan2(dz,dy)-bend;knee.rotation.x=2*bend;foot.rotation.x=track.pitch*a.walk-leg.rotation.x-2*bend
     arm.rotation.x=.402*s*a.walk*cos(cycle*pi*2)-.078;fore.rotation.x=-.349
    }else if(id===2){arm.rotation.x=-.74+.269*sin(5*t+s+.9*pulse);fore.rotation.x=-.92+.19*speak}
    else if(id===3||id===4){if((s===1)===(id===3)){arm.rotation.x=-.206-.32*Math.max(0,speak);fore.rotation.x=-1-.55*speak}}
    else if(id===5){leg.rotation.x=-1.52;knee.rotation.x=1.24;foot.rotation.x=.28;arm.rotation.x=-.32;fore.rotation.x=-1.07}
    else {leg.rotation.x=-.48;leg.rotation.z=s*(id===6?.19:.437);knee.rotation.x=.83;foot.rotation.x=-.35
     if(id===6&&s===1){arm.rotation.x=-.36-.469*ballY;fore.rotation.x=-.4*ballY}
     if(id===7){arm.rotation.z=s*(1.17+.21*pulse);fore.rotation.x=-.46}}
   }
   boxes.push([x,1.135,z,id===7?.98:.71,1.135,id===5?.86:.68])
  }
 }
 update.roots=people.map(a=>a.root)
 return update
}
