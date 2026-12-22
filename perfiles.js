 if(id===1){
  // Gorra de sarga con visera cosida y remaches de latón.
  loft([[.594,.41,.38,-.018],[.639,.43,.399,-.018],[.811,.399,.377,-.021],[.937,.293,.27,-.036],[.993,.131,.143,-.035],[1,.015,.015,-.03]],tomato,56)
  let visor=S(0,.633,.371,.416,.034,.269,burnt);visor.rotation.x=.055
  for(let i=0;i<2;i++)cord(Array.from({length:17},(_,j)=>{let a=j*pi/16;return [.393*Math.cos(a),.634+.009*Math.sin(a),.369+(.247-.012*i)*Math.sin(a)]}),.0037,honey)
  for(let j=0;j<6;j++){
   let a=(j+.5)*pi/3;cord([[.425,.64],[.408,.8],[.299,.94],[.125,.996],[.001,1]].map(([r,y])=>[r*Math.cos(a),y,r*.951*Math.sin(a)-.022]),.005,burnt)
   S(.39*Math.cos(a),.805,.371*Math.sin(a)-.021,.014,.014,.014,gold)
  }
  S(0,1,-.027,.043,.023,.043,burnt)
  B(0,.764,.365,.235,.109,.022,sand,.018)
  for(let j=0;j<3;j++)B((j-1)*.056,.765,.381,.036,.074,.009,burnt,.003).rotation.z=-.34
  for(let s of [-1,1])tapered([[s*.012,.243,.35],[s*.078,.241,.348],[s*.139,.205,.317],[s*.17,.14,.286]],[.015,.031,.023,.003],night)
  for(let j=0;j<29;j++){let x=(j-14)*.01;S(x,.053+.015*Math.abs(x)*4,.294-.81*x*x,.012,.038+.004*cos(j*2.7),.012,j%4?night:0x34272a)}
 }else if(id===2){
  // Trenzas que siguen el casquete y una cinta de punto.
  for(let i=-5;i<=5;i++){
   let a=i*.242,fx=Math.sin(a),fy=Math.cos(a)
   const points=Array.from({length:23},(_,j)=>{let b=.082+j*.149;return [.391*fx+.009*sin(j*2.7),.663+.316*fy*sin(b),-.03+.359*fy*cos(b)]})
   cord(points,.033,night)
   points.forEach(([x,y,z],j)=>{S(x,y,z,.041,.039,.043,(i+j)%3?curl:0x39292b).rotation.z=.45*(j%2?1:-1)})
  }
  loft([[.572,.394,.364,-.019],[.592,.414,.385,-.019],[.669,.416,.386,-.019],[.682,.401,.378,-.019]],sand,60)
  for(let y of [.591,.657])band(y,.418,.389,.01,burnt,-.019)
  B(0,.621,.37,.075,.05,.009,burnt,.004).rotation.z=-.19
  for(let s of [-1,1]){let m=hoop(s*.423,.241,.059,.042,.009,gold);m.scale.y=1.28}
 }else if(id===3){
  S(0,.972,-.159,.251,.223,.232,night)
  for(let j=0;j<22;j++){
   let a=j*2*pi/22
   tapered([[.36*cos(a),.655,.333*sin(a)-.021],[.344*cos(a+.12),.807,.297*sin(a+.12)-.031],[.198*cos(a+.32),.925,.182*sin(a+.32)-.127],[.096*cos(a+.41),.963,-.16]],[.024,.047,.034,.018],j%3?0x37232a:0x462e2b)
   S(.189*cos(a),1.004+.08*sin(j*2.9),-.164+.171*sin(a),.102,.117,.103,j%2?0x402a2b:0x35222a)
  }
  band(.93,.235,.228,.045,honey,-.149)
  for(let s of [-1,1]){
   const ring=hoop(s*.43,.196,.066,.081,.01,gold);ring.rotation.y=s*.29
   tapered([[s*.043,.732,.321],[s*.214,.657,.3],[s*.315,.561,.208],[s*.34,.464,.167]],[.038,.052,.025,.002],0x35222a)
   tapered([[s*.064,.456,.356],[s*.148,.482,.359],[s*.232,.466,.338],[s*.266,.482,.317]],[.002,.008,.009,.001],night)
  }
 }
