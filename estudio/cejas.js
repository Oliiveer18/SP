 // Proyección en reposo sobre los triángulos reales de la frente.
 {
  const skin=g.userData.superficie,indices=skin.index.array
  const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),hit=new T.Vector3()
  const tris=[]
  for(let i=0;i<indices.length;i+=3){
   a.fromBufferAttribute(v,indices[i]);b.fromBufferAttribute(v,indices[i+1]);c.fromBufferAttribute(v,indices[i+2])
   if(Math.max(a.y,b.y,c.y)>.45&&Math.min(a.y,b.y,c.y)<.59&&Math.max(a.z,b.z,c.z)>.15)tris.push([a.clone(),b.clone(),c.clone()])
  }
  for(const part of brow.children){
   const pos=part.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i)
    const u=p.x*s,depth=p.z
    p.applyAxisAngle(new T.Vector3(0,1,0),s*.25)
    ray.origin.set(brow.position.x+p.x,.51+p.y*brow.scale.y,1)
    for(const tri of tris)if(ray.intersectTriangle(...tri,false,hit)){
     const center=.009-.026*Math.pow((u+.014)/.136,2)
     pos.setXYZ(i,p.x,p.y,hit.z-brow.position.z+.0025+.34*(depth-center))
     break
    }
   }
   part.geometry.computeVertexNormals()
   part.geometry.computeBoundingSphere()
  }
  brow.rotation.y=0
 }
