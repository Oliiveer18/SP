import * as T from 'three'
const pi=Math.PI
const models={
 brasa:{marca:'VÉRTICE',placa:'SP 013 VX',color:0xb3391b,base:1.393,hood:2.26,rear:-2.13,h:1.396,back:-1.043,front:.19},
 berlina:{marca:'NÁCAR',placa:'SP 481 NC',color:0x274448,base:1.54,hood:2.49,rear:-2.47,h:1.493,back:-1.19,front:.64},
 familiar:{marca:'CUMBRE',placa:'SP 965 CR',color:0xb09364,base:1.34,hood:2.04,rear:-2.11,h:1.688,back:-1.816,front:.481},
 viejo:{marca:'CUMBRE',placa:'SP 094 FV',color:0x76513c,base:1.34,hood:2.04,rear:-2.11,h:1.688,back:-1.816,front:.481},
 turismo:{marca:'VÉRTICE',placa:'SP 082 VS',color:0x536479,base:1.393,hood:2.26,rear:-2.13,h:1.438,back:-1.043,front:.19}
}
export function flota(api){
 const {B,S,C,V,mesh,hd,group,scene,at,soft,pole,texture,plane,lit,batchParts}=api
 const ink=0x131a21,stone=0xbeb9a6,chrome=hd.acabado(0xb9c2c3,'acero'),beam=lit(0xffe6ad),stop=lit(0xff4018)
 const cars=[]
 function build(type,x,z,dir,rate=0){
  const cfg=models[type],{marca,placa,color,base,hood,rear,h,back,front}=cfg
  const race=type==='brasa',wreck=type==='viejo',wagon=type==='familiar'||wreck,luxe=type==='berlina'
  const car=group(x,0,z,scene),body=group(0,0,0,car),wheels=[]
  const paint=hd.acabado(color,'pintura'),glass=hd.acabado(0x182b36,'vidrio')
  const tire=wreck?.338:race?.381:.392,y=tire+.007,lip=wreck?.193:.266
  car.rotation.y=dir<0?pi:0
  function section(rows,mat){
   const coords=[],tri=[],n=12
   for(const [x,b,t,w] of rows){
    const j=coords.length/3,delta=t-b
    for(const [a,f] of [[-.73,1],[.73,1],[.958,.899],[1,.68],[1,.26],[.92,.07],[.75,0],[-.75,0],[-.92,.07],[-1,.26],[-1,.68],[-.958,.899]])coords.push(x,b+delta*f,w*a)
    if(j)for(let k=0;k<n;k++){let l=j+k,r=j+(k+1)%n;tri.push(l-n,r-n,l,r-n,r,l)}
   }
   const end=coords.length/3-n
   for(let j=1;j<n-1;j++)tri.push(0,j+1,j,end,end+j,end+j+1)
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(tri);g.computeVertexNormals()
   const m=mesh(g,mat,0,0,0);m.material.side=T.DoubleSide
  }
  const frontGlass=front+(wagon?.453:.741),rearGlass=wagon?rear+.141:back-.747
  at(body,()=>{
   soft(0,0,6.1,3.38,.054);soft(0,0,4.96,2.407,.057)
   section([[rear,lip+.112,.885,.814],[rear+.21,lip,1.008,.93],[-base,lip,1.027,.952],[-.39,lip,.936,.915],[.813,lip,.947,.921],[base,lip,.956,.953],[hood-.17,lip,.812,.886],[hood,lip+.121,.694,.78]],paint)
   section([[back-.09,h-.087,h-.043,.672],[back+.16,h-.08,h+.035,.737],[front-.17,h-.079,h+.028,.718],[front+.097,h-.08,h-.041,.657]],luxe?ink:paint)
   // Cabina abierta por los laterales, con luna inclinada y pilares independientes.
   function windshield(a,b){
    const m=B((a+b)*.5,(h+.887)*.5,0,.033,Math.hypot(a-b,h-.99),1.376,glass)
    m.rotation.z=Math.atan2(a-b,h-.99)
   }
   windshield(frontGlass,front);windshield(rearGlass,back)
   B(.05,.945,0,1.49,.082,1.58,ink)
   B(frontGlass-.192,1.005,0,.362,.151,1.439,ink,.047)
   mesh(new T.TorusGeometry(.144,.019,6,16),ink,frontGlass-.403,1.094,-.416).rotation.y=pi/2
   for(const s of [-1,1]){
    B(-.215,1.063,s*.375,.188,.386,.524,wreck?0x49342d:ink,.08).rotation.z=.135
    B(-.232,1.254,s*.375,.162,.178,.336,luxe?0xb88052:ink,.054)
    const line=(x1,y1,z1,x2,y2,z2,r,m)=>pole(V(x1,y1,z1*s),V(x2,y2,z2*s),r,m)
    line(rearGlass,.941,.804,back,h-.041,.661,wagon?.075:.11,paint)
    line(frontGlass,.919,.801,front,h-.033,.659,.052,paint)
    line(-.384,.95,.835,-.437,h-.024,.706,.047,ink)
    line(rearGlass,.956,.844,frontGlass,.927,.844,.022,luxe?chrome:steelColor())
    B((back-.42)*.5,(h+.883)/2,s*.748,Math.max(.09,-.424-back),h-1.024,.029,glass).rotation.x=-s*.251
    B((back+front)/2,h-.033,s*.709,front-back,.071,.061,paint)
    B(.042,.368,.944*s,2*base-.76,.103,.08,race?ink:paint,.029)
    B(.023,.668,.928*s,base*2-.92,.043,.039,luxe?chrome:ink)
    B(-.354,.817,.91*s,.226,.046,.048,chrome,.016)
    B(.692,.66,s*.933,.021,.473,.015,ink).rotation.z=-.064
    B(-.591,.656,s*.932,.014,.477,.02,ink)
    B(frontGlass-.211,1.018,s*.894,.168,.104,.241,ink,.041)
    B(hood-.084,.702,s*.545,.187,.178,.56,ink,.033)
    B(hood-.013,.696,s*.552,.083,.118,.433,chrome,.023)
    for(let i=0;i<2;i++)B(hood+.04,.699,s*(.432+i*.224),.055,.084,.173,wreck?0x372d29:beam,.012)
    B(rear-.027,.729,s*.522,.084,.143,.573,0x651e19,.023)
    B(rear-.077,.748,s*.517,.025,.041,.508,wreck?0x9d5034:stop)
    for(let axle of [-base,base]){
     soft(axle,.933*s,1.18,.74,.064)
     for(let k=0;k<14;k++){
      const arch=t=>V(axle+.443*Math.cos(t),y+.448*Math.sin(t),s*.957)
      pole(arch(pi*k/14),arch(pi*(k+1)/14),.049,race?ink:paint)
     }
     C(axle,y,.954*s,.431,.053,ink,24).rotation.x=pi/2
    }
    if(race){
     B(rear+.21,1.071,.547*s,.086,.265,.069,ink)
     B(rear+.143,1.236,s*.896,.38,.16,.053,ink,.018)
     B(1.558,.909,s*.279,.664,.021,.11,ink).rotation.z=-.178
     for(let j=0;j<3;j++)B(.359+j*.106,.771,s*.932,.059,.188,.027,0xe3aa6a).rotation.z=-.51
     B(.037,.456,s*.966,1.68,.041,.025,0xd18c52)
    }
    if(wagon)B(-.631,h+.097,s*.583,2.131,.069,.056,ink)
    if(wreck)for(let j=0;j<17;j++)B(-.88+hd.r()*1.76,.39+hd.r()*.16,s*.958,.028+hd.r()*.11,.023,.022,j%2?0x9d6642:0x48322a).rotation.z=hd.r()*.52
   }
   B(hood-.041,.375,0,.226,.131,1.782,ink,.044)
   B(rear+.031,.392,0,.171,.144,1.737,luxe?chrome:ink,.04)
   B(hood+.02,.629,0,.047,.236,.559,ink)
   for(let j=-2;j<=2;j++)B(hood+.046,.634+j*.042,0,.02,.012,.531,chrome)
   if(race){B(rear+.114,1.208,0,.349,.067,1.809,ink,.03);B(hood-.02,.278,0,.263,.052,1.88,ink,.021)}
   if(luxe)B(-.238,h+.036,0,1.104,.022,1.001,glass)
   const plate=new T.MeshBasicMaterial({map:texture(256,64,c=>{
    c.fillStyle='#ded0ac';c.fillRect(0,0,256,64);c.fillStyle='#1b282e';c.font='900 41px monospace';c.textAlign='center';c.fillText(placa,128,49)
   })})
   for(const d of [-1,1])plane(d>0?hood+.085:rear-.091,.446,0,.543,.131,plate).rotation.y=d*pi/2
   if(race)plane(-.086,.704,.959,.62,.423,new T.MeshBasicMaterial({map:texture(256,176,c=>{
    c.fillStyle='#19282a';c.fillRect(0,0,256,176);c.fillStyle='#f8d7a1';c.font='italic 1000 126px Arial';c.fillText('13',49,121);c.font='bold 22px monospace';c.fillText(marca,69,154)
   })}))
  })
  batchParts(body)
  for(const s of [-1,1])for(const a of [-base,base]){
   const w=group(a,y,s*.994,car);wheels.push(w)
   at(w,()=>{
    const disk=(r,d,z,col)=>{C(0,0,s*z,r,d,col,24).rotation.x=pi/2}
    disk(tire,.207,0,ink);disk(tire*.752,.024,.112,wreck?0x885631:chrome);disk(tire*.644,.029,.134,ink)
    const spokes=luxe?10:5
    for(let k=0;k<spokes;k++){
     let theta=k*2*pi/spokes
     B(.143*Math.cos(theta),.143*Math.sin(theta),s*.151,.188,.045,.02,race?0xd39b57:stone).rotation.z=theta+.144
    }
    disk(.069,.034,.155,ink)
   })
   batchParts(w)
  }
  cars.push({car,body,wheels,x,z,rate,tire,dir,type})
  return car
 }
 function steelColor(){return 0x384343}
 build('brasa',-6.28,4.93,1);build('viejo',-14.44,4.95,-1)
 build('berlina',12,9.62,1,4.11);build('familiar',-11,7.36,-1,-162/41)
 build('turismo',0,4.96,-1)
 function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 function update(t,boxes){
  for(const m of cars){
   const {car,wheels,body,x,z,type,rate,tire,dir}=m
   if(!rate&&type!=='turismo')continue
   let dist=t*rate
   if(type==='turismo'){
    // Entrada desde el extremo derecho, aproximación, estacionamiento y salida.
    const cycle=t%41
    const a=smooth(cycle/7.6),b=smooth((cycle-26)/8.3)
    const lateral=smooth((cycle-3.45)/3.92)-smooth((cycle-26)/3.21)
    car.position.set(24-24.65*a-24*b,0,6.74-1.86*lateral)
    car.rotation.y=pi-.389*Math.sin(lateral*pi)*(cycle<20?1:-1)
    dist=car.position.x-24
   }else car.position.x=T.MathUtils.euclideanModulo(x+dist+27,54)-27
   const rolling=Math.abs((m.last??dist)-dist)>.00001;m.last=dist
   for(const wheel of wheels)wheel.rotation.z=-dist*dir/tire
   body.position.y=rolling?.009*Math.sin(dist*4)+.003*Math.sin(dist*7.7):0
   if(!rolling&&t>.2&&type==='turismo')continue
   const yaw=Math.abs(Math.sin(car.rotation.y))
   boxes.push([car.position.x,.91,car.position.z,2.67+1.15*yaw,.92,1.21+2.67*yaw],
    [car.position.x,.062,car.position.z,3.09+1.7*yaw,.026,1.72+3.09*yaw,false])
  }
 }
 return {update,cars}
}
