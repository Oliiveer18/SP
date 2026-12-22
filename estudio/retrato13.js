// Cabello
 const tela=0x211d2b
 loft([[.565,.386,.362,-.012],[.591,.395,.367,-.013],[.639,.392,.361,-.014],[.703,.371,.342,-.018],[.78,.327,.302,-.019],[.839,.259,.246,-.022],[.892,.157,.15,-.023],[.911,.043,.039,-.026]],tela,56,.82)
 band(.578,.397,.372,.036,0x100f19,-.012)
 band(.596,.396,.368,.006,0x494353,-.012)
 cord([[0,.589,.36],[0,.705,.327],[0,.835,.226],[0,.91,-.02],[0,.84,-.27],[0,.69,-.366],[0,.588,-.389]],.004,0x403848)
 d.braids=[]
 for(const s of [-1,1]){
  const frame=group(g,s*.171,.433,.367);parent=frame;frame.rotation.y=s*.211
  const path=[]
  for(let i=0;i<48;i++){
   const a=i*pi/24,f=t=>Math.sign(t)*Math.abs(t)**.68
   path.push(new T.Vector2(.148*f(cos(a))*(1+.09*sin(a)),.111*f(sin(a))))
  }
  const lens=new T.Mesh(new T.ShapeGeometry(new T.Shape(path)),new T.MeshPhysicalMaterial({color:0x301c27,roughness:.22,metalness:.18,transparent:true,opacity:.91,clearcoat:.6}))
  lens.userData.keep=true;frame.add(lens)
  const rim=path.map(p=>[p.x,p.y,.003]);rim.push(rim[0]);tube(rim,.009,gold,48)
  S(s*.15,.024,0,.017,.013,.012,gold);bake(frame);parent=g
  cord([[s*.317,.462,.33],[s*.383,.46,.217],[s*.401,.427,.032],[s*.399,.381,-.049]],.01,gold)
  const palette=s>0?[0x921429,0xd22939,0x691426]:[0x37221c,0x5c3626,0x23151b]
  for(let j=0;j<9;j++){
   const a=.748+j*.27,r=.403
   const strand=group(g,s*r*sin(a),.576,.384*cos(a)-.014)
   d.braids.push({strand,j,s});parent=strand
   const len=[.332,.482,.398,.531,.457,.479,.54,.463,.511][j]+rand()*.028
   const pt=(t,off)=>[s*((j===0?.049:.096)*Math.sin(t*1.72)+.012*sin(t*7+j)+.008*sin(off)),-t*len,.014*sin(4*t+j)+.03*cos(a)*t+.006*cos(2*off)]
   for(let k=0;k<3;k++){
    const pts=Array.from({length:51},(_,i)=>pt(i/50,i*.94+2*pi*k/3))
    tube(pts,j===0?.007:.009,palette[k],52)
   }
   const [x,y,z]=pt(1,0)
   S(x,y,z,.016,.024,.016,palette[0])
   bake(strand)
  }
  parent=g
 }
 for(const y of [.458,.517])cord([[-.049,y,.392],[0,y+.009,.412],[.049,y,.392]],.007,gold)
 // Pelo corto sobre los anillos del rostro, sin consumir la semilla de las trenzas.
 for(const side of [-1,1]){
  const pos=[],faces=[],colors=[],cols=112,rows=24
  const skinTone=new T.Color(tan),brown=new T.Color(0x36211c),shade=new T.Color()
  const line=[[.9,.565],[.96,.496],[1.12,.482],[1.16,.469],[1.19,.392],[1.32,.387],[1.42,.401],[1.55,.414],[1.69,.405],[1.79,.365],[1.9,.308],[2.06,.267],[2.35,.228],[2.75,.208],[pi,.204]]
  for(let i=0;i<=cols;i++){
   const a=.9+(pi-.9)*i/cols
   let k=1
   while(k<line.length-1&&line[k][0]<a)k++
   const [u,h]=line[k-1],[w,end]=line[k]
   const low=h+(end-h)*(a-u)/(w-u)
   const col=(80-a*32/pi)%64,j=Math.floor(col)
   function sample(r,axis){
    const p=r*64+j
    return v[axis](p)+(v[axis](r*64+(j+1)%64)-v[axis](p))*(col-j)
   }
   for(let l=0;l<=rows;l++){
    const t=l/rows,y=low+(.575-low)*t
    let r=3
    while(v.getY((r+1)*64)<y)r++
    const q=(y-v.getY(r*64))/(v.getY((r+1)*64)-v.getY(r*64))
    const at=axis=>sample(r,axis)*(1-q)+sample(r+1,axis)*q
    const fade=T.MathUtils.smoothstep(y-low,0,.088+.053*T.MathUtils.smoothstep(a,1.72,2.4))
    const density=T.MathUtils.lerp(1,fade,T.MathUtils.smoothstep(a,1.09,1.185))
    const grain=.026*sin(173*i+39*l)*sin(37*i-148*l)
    shade.copy(skinTone).lerp(brown,Math.min(1,Math.sqrt(density)*(1+grain)))
    colors.push(shade.r,shade.g,shade.b)
    const ridge=.009+.0013*cos(57*a+6*y)+.0008*sin(113*a-9*y)
    const lift=i && l ? .002+ridge*density*Math.min(1,i/2,(rows-l)/2):-.002
    pos.push(side*(at('getX')+lift*sin(a)),y,at('getZ')+lift*cos(a))
    if(i&&l){
     const d=i*(rows+1)+l,b=d-rows-1
     if(side>0)faces.push(b-1,d-1,d,b-1,d,b)
     else faces.push(b-1,d,d-1,b-1,b,d)
    }
   }
  }
  const hair=new T.BufferGeometry()
  hair.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  hair.setIndex(faces);hair.computeVertexNormals()
  mesh(hair,0x36211c).userData.fadeColors=colors
 }
// Torso
 const hem=group(torso),pull=group(torso,.607,.286,.433),chain=group(torso)
 items.cadena=chain
 const vino=0x641f33,blush=0xe69195
 parent=torso
 loft([[-.06,.754,.47],[.086,.795,.499],[.161,.844,.522],[.245,.861,.524],[.298,.826,.512],[.4,.849,.498],[.66,.814,.489],[1.11,.85,.507],[1.35,.901,.499],[1.57,.899,.444],[1.702,.746,.406],[1.83,.396,.343]],tomato,48)
 refine(torso,'jacket')
 parent=hem;band(.008,.796,.499,.17,burnt);bake(hem);parent=torso
 S(0,1.533,-.383,.641,.387,.301,tomato)
 for(let s of [-1,1]){
  tapered([[0,1.427,.504],[s*.269,1.482,.469],[s*.481,1.688,.266],[s*.495,1.797,-.053],[s*.364,1.776,-.375],[0,1.714,-.543]],[.082,.114,.131,.15,.167,.144],tomato,22,12)
  cord([[s*.052,1.463,.582],[s*.243,1.524,.547],[s*.457,1.718,.368],[s*.57,1.79,-.063]],.012,burnt)
  S(s*.127,1.446,.583,.028,.028,.012,gold)
  cord([[s*.127,1.45,.599],[s*.137,1.337,.607],[s*.163,1.07,.551],[s*.158,.959+s*.044,.547]],.014,blush)
  S(s*.158,.953+s*.044,.547,.016,.039,.017,gold)
  cord([[s*.371,.683,.481],[s*.41,.506,.484],[s*.561,.332,.418]],.013,burnt)
 }
 const belt=[[-.59,1.729,-.27],[-.65,1.774,.041],[-.613,1.678,.337],[-.487,1.483,.516],[-.271,1.204,.573],[.066,.886,.562],[.371,.561,.521],[.601,.329,.474]]
 const strap=new T.CatmullRomCurve3(belt.map(p=>vec(...p)))
 for(let i=-5;i<=5;i++){
  const pts=Array.from({length:36},(_,k)=>{let p=strap.getPoint(k/35);return [p.x+i*.012,p.y+i*.01,p.z]})
  tube(pts,.012,Math.abs(i)===5?0x92384b:vino,36)
 }
 cord([[-.59,1.73,-.27],[-.47,1.553,-.677],[-.161,1.085,-.543],[.482,.466,-.439],[.816,.29,-.118],[.753,.304,.344]],.063,vino)
 bake(torso)
 patch(.346,1.176,.482,.373,.319,.276,k=>{
  k.fillStyle='#ffefe0'
  for(let i=0;i<3;i++){k.save();k.translate(119+132*i,310);k.rotate(-.53);k.fillRect(0,-95-i*84,82,95+i*84);k.restore()}
  type(k,'adidas',447,157,'#ffefe0')
 })
 for(const [x,y,z] of [[-.273,1.221,.599],[.152,.794,.587]]){
  const label=patch(x,y,z,.389,.096,0,k=>type(k,'LACOSTE',374,350,'#ffae65'));label.rotation.z=-.797
 }
 parent=pull
 B(0,0,0,.432,.537,.231,vino,.084)
 B(0,-.045,.111,.387,.317,.087,0x802d41,.043)
 B(0,.048,.161,.336,.014,.014,gold,.004)
 B(.12,.018,.172,.022,.073,.018,gold,.005)
 S(0,-.079,.163,.076,.027,.009,0x37805b)
 bake(pull)
// Manga
 const rolled=s===1
 arm.userData.sleeve=true
 loft([[-.711,.274,.279],[-.64,.321,.329],[-.579,.295,.324],[-.506,.35,.358],[-.437,.327,.344],[-.303,.348,.365],[-.09,.361,.382],[.067,.33,.352],[.188,.264,.296],[.23,.154,.181],[.242,.047,.061]],tomato,36)
 refine(arm,'sleeve')
 if(rolled)band(-.649,.321,.335,.128,burnt)
 bake(arm);parent=fore
 if(s===-1){
  items.reloj=group(fore)
  loft([[-.693,.163,.173],[-.542,.217,.226],[-.492,.264,.273],[-.441,.248,.251],[-.344,.284,.287],[-.282,.253,.266],[-.163,.28,.291],[.038,.269,.282],[.234,.252,.272]],tomato,32)
  band(-.634,.207,.214,.158,burnt);bake(fore)
 }
// Calzado
 parent=foot
 footShape([[-.4,.327,.535,.124],[-.374,.365,.573,.124],[-.285,.366,.577,.124],[-.253,.35,.569,.124]],s,0xffe6bc,'rubber')
 footShape([[-.267,.31,.527,.12],[-.153,.304,.529,.12],[-.104,.291,.48,.103],[.006,.232,.264,-.037],[.169,.22,.224,-.048]],s,0xfff9ee,'cotton')
 B(0,-.074,.304,.643,.118,.377,0xffedc9,.058)
 for(let k of [-1,1])B(k*.287,-.165,.304,.092,.259,.367,0xffedc9,.043).rotation.z=k*.163
 S(0,-.007,.308,.112,.014,.042,0x106c51)
 bake(foot)
