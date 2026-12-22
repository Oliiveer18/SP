 // Superficie continua de perfil variable. El gesto se interpola en GPU.
 const mouth=group(g,0,.184,.339);d.mouth=mouth
 const pos=[],rgb=[],idx=[],smiling=[],focused=[]
 const shades=oli?[0xb06a55,0xd78b78,0xb96957,0x63302c,0x502325,0x934538,0xb66a55,0xbc775c]:[0x87432d,0xc47555,0xa45940,0x532622,0x421d1c,0x773323,0x93452f,0x9b5132]
 for(let j=0;j<8;j++)for(let i=0;i<=40;i++){
  const u=i/20-1,a=Math.abs(u),fall=Math.pow(1-u*u,.68),bow=Math.exp(-(((a-.285)/.19)**2))
  const x=u*(oli?.109:.115),line=.003*u*u+.0015*u-.0018*bow
  const y=line+fall*[-.026,-.018,-.008,-.002,.002,.009,.017+.006*bow,.021+.006*bow][j]
  const z=-.014*a*a+fall*[-.01,.012,.016,.012,.012,.017,.01,-.006][j]
  pos.push(x,y,z)
  smiling.push(.004*u,.016*u*u*(1+(oli?.29:-.16)*u),-.001*a)
  focused.push(-.004*u,-.006*u*u-.22*(y-line),-.002*fall)
  const c=new T.Color(shades[j]).lerp(new T.Color(0x592725),.38*a**3)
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
 d.lips=new T.Mesh(lips,new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
 mouth.add(d.lips);parent=g
