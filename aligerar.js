// Menos triángulos sin mover vértices: solo se crea otro índice sobre la misma malla.
import {BufferAttribute} from 'three'
// Cada vértice retirado se comprueba contra la superficie nueva, en posición y en todos sus atributos.
export function aligera(geo,{pos,giro=.1,color=.03,resto=.05,escala=1,sombra=false}){
 const P=geo.attributes.position,n=P.array.length/3,ix=geo.index.array,X=new Float32Array(n*3)
 for(let i=0;i<n;i++){for(let c=0;c<3;c++)X[i*3+c]=P.array[i*3+c]*escala}
 // Vértices en el mismo sitio, aunque tengan distinta normal o textura.
 const clase=new Int32Array(n),mapa=new Map()
 for(let i=0;i<n;i++){const k=Math.round(X[i*3]*1e5)+'_'+Math.round(X[i*3+1]*1e5)+'_'+Math.round(X[i*3+2]*1e5),v=mapa.get(k);if(v===undefined){mapa.set(k,i);clase[i]=i}else clase[i]=v}
 const huesos=geo.attributes.skinIndex,peso=geo.attributes.skinWeight,A=[]
 if(!sombra)for(const [k,a] of Object.entries(geo.attributes)){
  if(k==='position'||k==='skinIndex'||k==='skinWeight')continue
  const f=a.array
  let tol=k==='normal'?giro:k==='color'?color:resto
  if(k==='uv'){ // Lo que cambia la textura en la distancia permitida.
   const r=[];for(let t=0;t<ix.length;t+=3*Math.max(1,ix.length/900|0)){const i=ix[t],j=ix[t+1],d=Math.hypot(X[i*3]-X[j*3],X[i*3+1]-X[j*3+1],X[i*3+2]-X[j*3+2]);if(d>1e-6)r.push(Math.hypot(f[i*2]-f[j*2],f[i*2+1]-f[j*2+1])/d)}
   r.sort((x,y)=>x-y);tol=Math.max(1e-4,(r[r.length>>1]||0)*pos*1.5)
  }else if(k==='reposoPiel')tol=pos*2/escala
  A.push([f,a.itemSize,tol,k==='normal'?3:k==='color'?2:1])
 }
 const T=new Int32Array(ix.length);T.set(ix);if(sombra)for(let i=0;i<T.length;i++)T[i]=clase[T[i]]
 const m=T.length/3,vivo=new Uint8Array(m).fill(1),lados=new Array(n),puntos=new Array(m)
 const C=t=>clase[T[t]]
 for(let t=0;t<m;t++){const a=C(t*3),b=C(t*3+1),c=C(t*3+2);if(a===b||b===c||a===c){vivo[t]=0;continue}for(const v of [a,b,c])(lados[v]??=[]).push(t)}
 const huesosIguales=(a,b)=>{if(!huesos)return true
  // Mismo reparto de huesos, sin importar en qué hueco está guardado.
  let d=0;for(let i=0;i<4;i++){const h=huesos.array[a*4+i],p=peso.array[a*4+i];if(!p)continue;let q=0;for(let j=0;j<4;j++)if(huesos.array[b*4+j]===h)q+=peso.array[b*4+j];d+=Math.abs(p-q)}
  return d<(sombra?.3:.08)}
 // Punto más cercano de un triángulo: devuelve distancia al cuadrado y pesos.
 let wu=0,wv=0,ww=0
 function cerca(p,a,b,c){
  const px=X[p*3],py=X[p*3+1],pz=X[p*3+2],ax=X[a*3],ay=X[a*3+1],az=X[a*3+2]
  const abx=X[b*3]-ax,aby=X[b*3+1]-ay,abz=X[b*3+2]-az,acx=X[c*3]-ax,acy=X[c*3+1]-ay,acz=X[c*3+2]-az,apx=px-ax,apy=py-ay,apz=pz-az
  const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz,aa=abx*abx+aby*aby+abz*abz,cc=acx*acx+acy*acy+acz*acz,ac=abx*acx+aby*acy+abz*acz
  const den=aa*cc-ac*ac
  if(den>1e-20){wv=(cc*d1-ac*d2)/den;ww=(aa*d2-ac*d1)/den}else wv=ww=-1
  if(wv<0||ww<0||wv+ww>1){
   let mejor=Infinity,bv=0,bw=0
   const prueba=(v,w)=>{const x=apx-abx*v-acx*w,y=apy-aby*v-acy*w,z=apz-abz*v-acz*w,d=x*x+y*y+z*z;if(d<mejor){mejor=d;bv=v;bw=w}}
   const s=x=>x<0?0:x>1?1:x
   prueba(aa?s(d1/aa):0,0);prueba(0,cc?s(d2/cc):0)
   const bc=aa+cc-2*ac,t=bc>0?s((aa-ac-d1+d2)/bc):0;prueba(1-t,t);wv=bv;ww=bw
  }
  wu=1-wv-ww
  const x=apx-abx*wv-acx*ww,y=apy-aby*wv-acy*ww,z=apz-abz*wv-acz*ww;return x*x+y*y+z*z
 }
 const max2=pos*pos
 function vale(p,a,b,c){
  if(cerca(p,a,b,c)>max2)return false
  // En un triángulo de menos de dos píxeles, el sombreado admite más margen.
  const lado=(i,j)=>(X[i*3]-X[j*3])**2+(X[i*3+1]-X[j*3+1])**2+(X[i*3+2]-X[j*3+2])**2,fino=Math.max(lado(a,b),lado(b,c),lado(a,c))<25*max2
  for(const [f,k,base,extra] of A){const tol=fino?base*extra:base;let d=0;for(let i=0;i<k;i++){const e=f[a*k+i]*wu+f[b*k+i]*wv+f[c*k+i]*ww-f[p*k+i];d+=e*e}if(d>tol*tol)return false}
  return true
 }
 const normal=(a,b,c,o)=>{const ux=X[b*3]-X[a*3],uy=X[b*3+1]-X[a*3+1],uz=X[b*3+2]-X[a*3+2],vx=X[c*3]-X[a*3],vy=X[c*3+1]-X[a*3+1],vz=X[c*3+2]-X[a*3+2];o[0]=uy*vz-uz*vy;o[1]=uz*vx-ux*vz;o[2]=ux*vy-uy*vx;return Math.hypot(...o)}
 const n0=[0,0,0],n1=[0,0,0]
 function junta(a,b){
  const la=lados[a],compartidos=[],quedan=[]
  for(const t of la)(C(t*3)===b||C(t*3+1)===b||C(t*3+2)===b?compartidos:quedan).push(t)
  if(!compartidos.length||!quedan.length)return false
  // Vecinos comunes: solo los de los triángulos que desaparecen.
  const va=new Set(),comunes=new Set();for(const t of la)for(let k=0;k<3;k++)va.add(C(t*3+k))
  for(const t of lados[b])for(let k=0;k<3;k++){const v=C(t*3+k);if(v!==a&&v!==b&&va.has(v))comunes.add(v)}
  if(comunes.size!==compartidos.length)return false
  // Cada versión del vértice pasa a la versión vecina del mismo lado de la costura.
  const pasa=new Map()
  for(const t of compartidos){let u=-1,w=-1;for(let k=0;k<3;k++){const v=T[t*3+k];if(clase[v]===a)u=v;else if(clase[v]===b)w=v}
   if(pasa.has(u)&&pasa.get(u)!==w)return false;pasa.set(u,w);if(!huesosIguales(u,w))return false}
  const nuevos=[]
  for(const t of quedan){const q=[T[t*3],T[t*3+1],T[t*3+2]],l0=normal(...q,n0)
   for(let k=0;k<3;k++)if(clase[q[k]]===a){const w=pasa.get(q[k]);if(w===undefined)return false;q[k]=w}
   const l1=normal(...q,n1);if(l1<1e-12||(n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2])<.7*l0*l1)return false
   nuevos.push(q)}
  const reparto=nuevos.map(()=>[]),mira=p=>{for(let i=0;i<nuevos.length;i++){const q=nuevos[i];if(vale(p,q[0],q[1],q[2])){reparto[i].push(p);return true}}return false}
  for(const u of pasa.keys())if(!mira(u))return false
  for(const t of la)if(puntos[t])for(const p of puntos[t])if(!mira(p))return false
  quedan.forEach((t,i)=>{T.set(nuevos[i],t*3);puntos[t]=reparto[i].length?reparto[i]:null;lados[b].push(t)})
  for(const t of compartidos){vivo[t]=0;puntos[t]=null;for(let k=0;k<3;k++){const v=C(t*3+k),l=lados[v],j=l.indexOf(t);if(v!==a&&j>=0)l.splice(j,1)}}
  lados[a]=null;return true
 }
 const orden=[];for(let i=0;i<n;i++)if(clase[i]===i&&lados[i])orden.push(i)
 const tocado=new Int32Array(n)
 for(let vuelta=1;vuelta<14;vuelta++){
  let hechos=0,quedaban=0
  for(const a of orden){
   if(!lados[a])continue;quedaban++;if(tocado[a]===vuelta||lados[a].length>24)continue
   const vec=new Map();for(const t of lados[a])for(let k=0;k<3;k++){const v=C(t*3+k);if(v!==a&&!vec.has(v)){const x=X[v*3]-X[a*3],y=X[v*3+1]-X[a*3+1],z=X[v*3+2]-X[a*3+2];vec.set(v,x*x+y*y+z*z)}}
   for(const [b] of [...vec].sort((x,y)=>x[1]-y[1]).slice(0,4))if(junta(a,b)){hechos++;for(const v of vec.keys())tocado[v]=vuelta;break}
  }
  if(hechos<quedaban*.02)break
 }
 let k=0;const out=new (n>65535?Uint32Array:Uint16Array)(vivo.reduce((s,v)=>s+v,0)*3)
 for(let t=0;t<m;t++)if(vivo[t]){out[k++]=T[t*3];out[k++]=T[t*3+1];out[k++]=T[t*3+2]}
 return out
}

// Calcula en segundo plano las versiones ligeras de unos personajes y las coloca al llegar.
// De cerca se dibuja la malla completa. La sombra usa siempre la más sencilla.
export function ligeros(raices,crear=c=>new Worker(URL.createObjectURL(new Blob([c],{type:'text/javascript'})))){
 const lista=[],vistas=new Map()
 for(const raiz of raices){
  raiz.updateMatrixWorld(true)
  const grupo={raiz,mallas:[],lejos:false};lista.push(grupo)
  raiz.traverse(o=>{
   const g=o.geometry
   if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!g.index||g.index.count<900||g.morphAttributes.position||Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute||a.normalized))return
   const e=o.matrixWorld.elements,escala=Math.hypot(e[0],e[1],e[2])
   if(!vistas.has(g))vistas.set(g,{g,escala,lleno:g.index,cerca:null,sombra:null,proyecta:false})
   const v=vistas.get(g);v.escala=Math.max(v.escala,escala);v.proyecta||=o.castShadow;grupo.mallas.push(v)
   let actual;o.onBeforeShadow=()=>{actual=g.index;if(v.sombra)g.index=v.sombra};o.onAfterShadow=()=>{g.index=actual}
  })
 }
 const cola=[...vistas.values()],estado={pendientes:cola.length,fallo:false,
  // La malla ligera se desvía un milímetro como mucho: menos de un píxel a partir de metro y medio.
  elige(camara){for(const q of lista){const d=q.raiz.position,x=camara.x-d.x,z=camara.z-d.z,m=Math.hypot(x,z);q.lejos=m>(q.lejos?1.35:1.6);for(const v of q.mallas)if(v.cerca)v.g.index=q.lejos?v.cerca:v.lleno}}}
 if(!cola.length)return estado
 let obrero
 const acaba=()=>{obrero?.terminate();estado.pendientes=0}
 try{obrero=crear(`const aligera=${aligera};onmessage=({data:{id,geo,escala,proyecta}})=>{const cerca=aligera(geo,{pos:.001,escala}),sombra=proyecta?aligera(geo,{pos:.006,escala,sombra:true}):null;postMessage({id,cerca,sombra})}`)}catch{estado.fallo=true;estado.pendientes=0;return estado}
 obrero.onerror=()=>{estado.fallo=true;acaba()}
 const envia=id=>{const {g,escala,proyecta}=cola[id],attributes={};for(const [k,a] of Object.entries(g.attributes))attributes[k]={array:a.array,itemSize:a.itemSize};obrero.postMessage({id,geo:{attributes,index:{array:g.index.array}},escala,proyecta})}
 obrero.onmessage=({data:{id,cerca,sombra}})=>{
  const v=cola[id];if(cerca.length)v.cerca=new BufferAttribute(cerca,1);if(sombra?.length)v.sombra=new BufferAttribute(sombra,1)
  estado.pendientes--;if(id+1<cola.length)envia(id+1);else acaba()
 }
 envia(0);return estado
}
