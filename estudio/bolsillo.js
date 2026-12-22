 // Bolsillo canguro adaptado a la curvatura del delantero.
 const opening=(u,v)=>{
  const x=u*(.557-.196*v+.033*Math.sin(Math.PI*v)),y=.219+.457*v
  const depth=y<.3?.523-.16*(y-.24):.512-.063*(y-.3)
  const z=depth*Math.pow(1-Math.pow(Math.abs(x)/.828,2/.84),.42)
  return [x,y,z+.016+.019*(1-u*u)*Math.sin(Math.PI*v)]
 }
 const fabricPos=[],tri=[]
 for(let j=0;j<=10;j++)for(let i=0;i<=24;i++){
  fabricPos.push(...opening(i/12-1,j/10))
  const k=25*j+i
  if(i&&j)tri.push(k-26,k-25,k,k-26,k,k-1)
 }
 const pocket=new T.BufferGeometry()
 pocket.setAttribute('position',new T.Float32BufferAttribute(fabricPos,3))
 pocket.setIndex(tri);pocket.computeVertexNormals();mesh(pocket,0xc45c6e).userData.finish='shell'
 const edge=(u,v,offset)=>{const a=opening(u,v);a[2]+=offset;return a}
 for(const side of [-1,1]){
  const lip=Array.from({length:7},(_,i)=>edge(side,.12+.88*i/6,.002))
  cord(lip,.013,burnt)
  thread(Array.from({length:7},(_,i)=>edge(.946*side,.12+.88*i/6,.004)),.0045,blush,15)
 }
 for(const v of [.02,.99])thread(Array.from({length:15},(_,i)=>edge(i/7-1,v,.004)),.0038,blush,30)
