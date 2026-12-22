// Grano periódico en varias escalas, calculado una sola vez por material.
function hilado(x,y,size){
 const period=256/size
 const cell=(i,j)=>{
  let h=Math.imul((i&(period-1))+785,(j&(period-1))+191)
  h=Math.imul(h^(h>>>13),0x45d9f3b)
  return ((h^(h>>>16))&65535)/65535-.5
 }
 const i=Math.floor(x/size),j=Math.floor(y/size)
 const f=T.MathUtils.smoothstep(x/size-i,0,1),g=T.MathUtils.smoothstep(y/size-j,0,1)
 return (1-g)*((1-f)*cell(i,j)+f*cell(i+1,j))+g*((1-f)*cell(i,j+1)+f*cell(i+1,j+1))
}
