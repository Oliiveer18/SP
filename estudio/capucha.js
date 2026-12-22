 // La capucha descansa sobre los omóplatos. El centro cae por debajo de los laterales.
 const hood=loft([
  [.945,.08,.048,-.507],[.979,.198,.083,-.526],
  [1.052,.352,.112,-.526],[1.16,.486,.143,-.515],
  [1.287,.598,.17,-.492],[1.417,.673,.196,-.446],
  [1.55,.686,.208,-.38],[1.65,.632,.205,-.336],
  [1.744,.505,.188,-.302],[1.79,.366,.139,-.289],
  [1.798,.264,.098,-.278]
 ],tomato,40,.93)
 const fabric=hood.geometry.attributes.position
 for(let i=0;i<fabric.count;i++){
  const x=fabric.getX(i),y=fabric.getY(i),z=fabric.getZ(i)
  const back=T.MathUtils.smoothstep(-z,.46,.59)
  const fold=Math.exp(-(((y-1.30-.36*x*x+.04*x)/.081)**2))
  fabric.setZ(i,z+back*(.032*fold+.012*Math.exp(-((x*x)/.003))))
 }
 hood.geometry.computeVertexNormals()
 cord([[0,.948,-.56],[0,1.055,-.628],[0,1.166,-.648],[0,1.298,-.62],[0,1.427,-.632],[0,1.56,-.581],[0,1.72,-.494]],.008,blush)
