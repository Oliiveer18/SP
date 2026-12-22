def vestir(nico):
 def tramo(a,b,replacement):
  nonlocal nico
  i=nico.index(a);j=nico.index(b,i)
  nico=nico[:i]+replacement+nico[j:]
 # La cadena y el reloj se montan en grupos independientes del tejido y la piel.
 nico=nico.replace('if(s===-1&&id!==2){\n band(-.584','if(s===-1){\n const watch=group(fore);items.reloj=watch;parent=watch\n band(-.584').replace('let dial=group(fore,','let dial=group(watch,').replace('dial.add(crystal);parent=fore','dial.add(crystal);bake(watch);parent=fore')
 nico=nico.replace('if(id===1||id===2)chain.visible=false','items.cadena=chain')
 nico=nico.replace('if(id!==2){loft','if(id===0||id===1){loft')
 nico=nico.replace("refine(torso,'jacket')","""refine(torso,'jacket')
 if(id){
  const fabric=torso.children.find(o=>o.isMesh&&o.material.color.getHex()===tomato).geometry
  const p=fabric.attributes.position
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),x=p.getX(i),z=p.getZ(i),w=T.MathUtils.smoothstep(y,.1,1.52)
   const cut=id===1?1.06-.06*w:id===2?.94+.088*w:1-.108*Math.sin(Math.max(0,y)*1.75)
   p.setXYZ(i,x*cut,y,z*(id===1?1+.085*(1-w):1))
  }
  fabric.computeVertexNormals()
 }""")
 nico=nico.replace(' loft([[-.624,.296', ''' if(id===2){
  loft([[-.62,.259,.26],[-.43,.284,.297],[-.17,.304,.312],[.054,.302,.311],[.174,.246,.233],[.22,.119,.133],[.23,.035,.041]],tan,36)
  for(let i=0;i<3;i++)band(-.411+i*.049,.293,.311,i===1?.018:.036,ink)
  for(let j=0;j<4;j++)B(s*.29,-.204,.033+j*.029,.016,.138-j*.024,.016,ink,.006).rotation.x=.29
 }else{
 loft([[-.624,.296''').replace(' bake(arm);parent=fore',''' if(id===1){band(-.48,.346,.37,.183,burnt);band(-.451,.348,.372,.019,honey)}
 if(id===3){band(-.369,.335,.363,.101,0xd39872);band(-.293,.336,.36,.021,sand)}
 }
 bake(arm);parent=fore''')
 nico=nico.replace(' band(-.698,.252',''' if(id===2){
  loft([[-.746,.207,.205,-.038],[-.651,.208,.212,-.032],[-.48,.223,.223],[-.317,.241,.248],[-.292,.234,.245]],cream)
  for(let j=0;j<2;j++)band(-.35-j*.053,.246,.252,.029,tomato)
 }else{
 band(-.698,.252''').replace(' bake(knee)\n jointSurface(thigh',''' }
 bake(knee)
 if(id===2){
  jointSurface(thigh,knee,[[-1.69,.184,.174,-.061],[-1.34,.195,.19],[-1.21,.218,.221],[-1.09,.212,.231],[-.915,.235,.244],[-.844,.24,.247],[-.728,.242,.254],[-.45,.285,.303],[-.1,.327,.352]],tan,.232)
 }else jointSurface(thigh''')
 nico=nico.replace(' bake(thigh);parent=knee',''' if(id===2){
  loft([[-.764,.367,.396],[-.701,.385,.414],[-.474,.374,.41],[-.203,.387,.434],[.069,.375,.399]],pants,36)
  band(-.703,.389,.419,.068,tomato);band(-.641,.386,.421,.025,sand)
  for(let i=0;i<2;i++)cord([[s*.378,.03,.044+i*.061],[s*.39,-.339,.031+i*.061],[s*.38,-.682,.047+i*.061]],.015,sand)
 }
 bake(thigh);parent=knee''').replace('pouch.visible=id!==2','pouch.visible=id===0||id===1')
 nico=nico.replace('bake(pull);parent=torso','bake(pull);pull.visible=id<2;parent=torso')
 nico=nico.replace('body=group(pivot),leg','body=group(pivot),leg')
 nico=nico.replace('faceMesh.geometry.computeVertexNormals()', '''if(id){
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   const cheek=Math.exp(-((y-.314)**2)/.013),jaw=Math.max(0,1-y/.29)
   v.setXYZ(i,x*(1+(id===1?.081*jaw:id===2?.039*cheek:.051*cheek-.106*jaw)),y,z+(z>0?(id===1?.011*jaw:id===2?.008*cheek:-.005*jaw):0))
  }
 }
 faceMesh.geometry.computeVertexNormals()''')
 nico=nico.replace(' loft([[.265,.032',' const nose=loft([[.265,.032').replace(']],tan,28)\n for(let s', ''']],tan,28)
 nose.scale.x=[1,1.21,1.31,.86][id]
 nose.scale.z=[1,1.033,1.018,.991][id]
 for(let s''')
 nico=nico.replace('S(.048*s,.289,.361','S(.048*s*nose.scale.x,.289,.361*nose.scale.z').replace('S(.041*s,.277,.383','S(.041*s*nose.scale.x,.277,.383*nose.scale.z')
 return nico
