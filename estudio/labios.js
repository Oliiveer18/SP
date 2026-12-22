 // Superficie continua de perfil variable. El gesto se interpola en GPU.
 const mouth=group(g,0,.184,.339);d.mouth=mouth
 const pos=[],rgb=[],idx=[],smiling=[],focused=[]
 // Más calidez en la mucosa, con el borde exterior fundido con la piel.
 const shades=oli?[0xc4755e,0xe68c76,0xd66a59,0x8e3832,0x622627,0xad4b3b,0xb9604e,0xc17a60]:[0xa8593c,0xd97a59,0xc05b42,0x792e25,0x55201e,0x913928,0xa04d34,0xb36943]
 for(let j=0;j<8;j++)for(let i=0;i<=40;i++){
  const u=i/20-1,a=Math.abs(u),fall=Math.pow(1-u*u,.68),bow=Math.exp(-(((a-.285)/.19)**2))
  const x=u*(oli?.109:.115),line=.003*u*u+.0015*u-.0018*bow
  const y=line+fall*[-.026,-.018,-.008,-.002,.002,.009,.017+.006*bow,.021+.006*bow][j]
  const z=-.014*a*a+fall*[-.01,.012,.016,.012,.012,.017,.01,-.006][j]
  pos.push(x,y,z)
  smiling.push(.004*u,.016*u*u*(1+(oli?.29:-.16)*u),-.001*a)
  focused.push(-.004*u,-.006*u*u-.22*(y-line),-.002*fall)
  const c=new T.Color(shades[j]).lerp(new T.Color(0x72332b),.29*a**3)
  c.lerp(new T.Color(tan),(.28*a**4+(j===0||j===7?.25:0)))
  rgb.push(c.r,c.g,c.b)
  const k=j*41+i
  if(i&&j)idx.push(k-42,k-41,k,k-42,k,k-1)
 }
 const lips=new T.BufferGeometry()
 lips.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 lips.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 lips.setIndex(idx);lips.computeVertexNormals()
 lips.morphTargetsRelative=true
 lips.morphAttributes.position=[smiling,focused].map(a=>new T.Float32BufferAttribute(a,3))
 d.lips=new T.Mesh(lips,new T.MeshStandardMaterial({vertexColors:true,roughness:.81}))
 mouth.add(d.lips);parent=g
