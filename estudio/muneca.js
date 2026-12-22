 // Recortar ambas tapas y coser los dos contornos en espacio de la mano.
 const palmMesh=hand.children.find(o=>o.isSkinnedMesh)
 const foreMesh=arm.children.find(o=>o.isSkinnedMesh)
 const palmGeo=palmMesh.geometry,armGeo=foreMesh.geometry
 const palmPos=palmGeo.attributes.position,armPos=armGeo.attributes.position
 const edge=new Map(),joined=[],offset=palmPos.count
 for(let i=0;i<palmGeo.index.count;i+=3){
  const tri=palmGeo.index.array.subarray(i,i+3)
  if(tri.some(j=>palmPos.getY(j)>0))continue
  joined.push(...tri)
  for(let k=0;k<3;k++){
   const a=tri[k],b=tri[(k+1)%3]
   if(!edge.delete(b*offset+a))edge.set(a*offset+b,[a,b])
  }
 }
 const rim=new Set()
 for(const [a,b] of edge.values())if(palmPos.getY(a)>-.032&&palmPos.getY(b)>-.032){rim.add(a);rim.add(b)}
 const angle=(p,i)=>(Math.atan2(p.getZ(i),p.getX(i))+2*pi)%(2*pi)
 const ring=[...rim].sort((a,b)=>angle(palmPos,a)-angle(palmPos,b))
 if(ring.length<32||ring.some((a,i)=>{const b=ring[(i+1)%ring.length];return !edge.has(a*offset+b)}))throw Error('Revisar el contorno de la muñeca')
 const extra=palmMesh.skeleton.bones.length
 armGeo.translate(0,1.518,0)
 const {skinIndex:ids,skinWeight:weights}=armGeo.attributes
 for(let i=0;i<armPos.count;i++){
  if(i<32){
   const t=i*pi/16
   armPos.setXYZ(i,.149*cos(t),.056,.158*sin(t))
  }
  const flex=1-T.MathUtils.smoothstep(armPos.getY(i),-.075,.14)
  ids.setXYZW(i,extra,extra+1,0,0)
  weights.setXYZW(i,weights.getX(i)*(1-flex),weights.getY(i)*(1-flex),flex,0)
 }
 for(let i=0;i<offset;i++){
  const y=palmPos.getY(i)
  if(y<-.073)continue
  const w=T.MathUtils.smoothstep(y,-.073,.003)
  const t=angle(palmPos,i)
  palmPos.setXYZ(i,T.MathUtils.lerp(palmPos.getX(i),.145*cos(t),w),y,T.MathUtils.lerp(palmPos.getZ(i),.155*sin(t),w))
  const flex=T.MathUtils.smoothstep(y,-.075,.14)
  palmGeo.attributes.skinIndex.setXYZW(i,0,extra+1,0,0)
  palmGeo.attributes.skinWeight.setXYZW(i,1-flex,flex,0,0)
 }
 const ai=armGeo.index.array
 for(let i=0;i<ai.length;i+=3){
  if(ai[i]<32&&ai[i+1]<32&&ai[i+2]<32)continue
  joined.push(offset+ai[i],offset+ai[i+1],offset+ai[i+2])
 }
 for(let i=0,j=0;i<ring.length||j<32;){
  const a=ring[i%ring.length],b=offset+j%32
  const next=i>=ring.length?Infinity:i===ring.length-1?2*pi+angle(palmPos,ring[0]):angle(palmPos,ring[i+1])
  if(j===32||next<(j+1)*pi/16)joined.push(a,b,ring[++i%ring.length])
  else joined.push(a,b,offset+(++j%32))
 }
 const skinGeo=mergeGeometries([palmGeo,armGeo])
 const surface=skinGeo.attributes.position
 for(let i=0;i<surface.count;i++){
  const z=surface.getZ(i)
  skinGeo.attributes.uv.setXY(i,2.9*(surface.getX(i)+.38*z),2.9*(surface.getY(i)+.27*z))
 }
 skinGeo.setIndex(joined);skinGeo.computeVertexNormals()
 palmMesh.geometry=skinGeo
 palmMesh.bind(new T.Skeleton([...palmMesh.skeleton.bones,...foreMesh.skeleton.bones]),palmMesh.matrixWorld)
 arm.remove(foreMesh)
 palmGeo.dispose();armGeo.dispose()
