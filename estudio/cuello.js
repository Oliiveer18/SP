// La mandíbula conserva sus índices para el vello. Se abre la tapa inferior
// y se prolonga la misma retícula hasta los trapecios, en espacio de cabeza.
function unirCuello(head,torso){
 const geo=head.userData.superficie,n=64,old=geo.attributes.position
 const xyz=Array.from(old.array),idx=Array.from(geo.index.array)
 idx.splice(idx.length-6*(n-2))
 for(let i=1;i<n-1;i++)idx.push(old.count-n,old.count-n+i+1,old.count-n+i)
 const rows=[
  [2.019,.322,.281,-.029],[1.993,.313,.279,-.032],
  [1.961,.312,.282,-.033],[1.925,.321,.287,-.033],
  [1.883,.345,.298,-.032],[1.84,.388,.312,-.028],
  [1.788,.472,.327,-.02],[1.694,.587,.342,-.015],[1.51,.673,.351,0]]
 let prev=0
 for(const [h,w,d,off] of rows){
  const first=xyz.length/3
  for(let j=0;j<n;j++){
   const a=j*2*pi/n,x=Math.cos(a),z=Math.sin(a)
   const tendon=Math.exp(-((Math.abs(x)-(.48+(h-1.84)*1.3))**2)/.022)*Math.max(z,0)
   const f=T.MathUtils.smoothstep(h,1.76,1.96)
   xyz.push(w*x/head.scale.x,(h-head.position.y+.021*f*(1-z))/head.scale.y,
    (off+d*z+.009*tendon+.008*Math.max(0,z)**18*f)/head.scale.z)
   const k=(j+1)%n
   idx.push(first+j,prev+j,first+k,first+k,prev+j,prev+k)
  }
  prev=first
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(idx);geo.deleteAttribute('normal');geo.computeVertexNormals()
 finishGeometry(geo,tan,'skin',head)
 const c=geo.attributes.color,base=new T.Color(tan),weights=[],ids=[]
 for(let i=0;i<c.count;i++){
  const y=xyz[3*i+1],z=xyz[3*i+2]
  const follow=T.MathUtils.smoothstep(y,-.11,.043)
  ids.push(0,1,0,0);weights.push(1-follow,follow,0,0)
  const beard=T.MathUtils.smoothstep(y+.046*z,-.004,.044)
  const shade=.69+.19*T.MathUtils.smoothstep(-y,.005,.086)+.04*z
  if(beard<1)c.setXYZ(i,...['r','g','b'].map((ch,j)=>base[ch]*shade*(1-beard)+c.array[i*3+j]*beard))
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const a=new T.Bone(),b=new T.Bone()
 torso.add(a);head.add(b)
 const surface=new T.SkinnedMesh(geo,material('skin'))
 surface.name='Rostro y cuello';surface.frustumCulled=false
 head.add(surface);torso.updateWorldMatrix(true,true)
 surface.bind(new T.Skeleton([a,b]),surface.matrixWorld)
 delete head.userData.superficie
}
