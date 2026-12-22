// Cada pieza tiene un identificador estable. Las copias del probador no tienen valor de inventario.
export const catalogo={
 cadena:[['','Sin cadena'],['palma-07','Palma · Oro'],['estrella-sur','Estrella · Plata']],
 reloj:[['','Sin reloj'],['meridiano','Meridiano · Oro'],['marea','Marea · Acero']]
}
export const inicial=[['palma-07','meridiano'],['','marea'],['',''],['estrella-sur','']]
const metal=new Map()
function plateado(item){
 const model=item.clone()
 model.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return
  if(!metal.has(o.material)){
   const finish=o.material.clone()
   if(finish.metalness>.5){finish.vertexColors=false;finish.color.set(0xc3d3de);finish.roughness=.24}
   else finish.color.set(0x84b9d1)
   metal.set(o.material,finish)
  }
  o.material=metal.get(o.material)
 })
 return model
}
export function montar(items,star){
 const base=items.cadena,anchor=base.parent
 const mount=base.clone(false);anchor.add(mount)
 // El anclaje conserva el movimiento secundario del collar incluso al cambiar de variante.
 const alt=plateado(base)
 for(const obj of [base,alt]){mount.add(obj);obj.position.setScalar(0)}
 const pendant=alt.getObjectByName('Medallón')
 if(pendant){pendant.add(star);star.position.sub(pendant.position)}
 else alt.add(star)
 const watch=items.reloj,steel=plateado(watch);watch.parent.add(steel)
 steel.scale.set(1.055,1,1.055)
 const pieces={'palma-07':base,'estrella-sur':alt,meridiano:watch,marea:steel}
 return {mount,apply(pair){for(const [id,m] of Object.entries(pieces))m.visible=pair.includes(id)}}
}
