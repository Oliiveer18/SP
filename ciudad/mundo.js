// Carga y descarga de sectores alrededor del jugador. Sin dependencias gráficas.
// El coste depende de lo que hay cerca, no del tamaño del mapa.
export const CERCA=160,LEJOS=210
const CELDA=12
export const ALTURA=[-.02,.165,.165,.02,.165,.12,.17]
const VOLUMEN={farola:[.12,5],palma:[.22,6],sombrilla:[.1,2],coche:[0,1.5],caja0:[0,2.6]}
export function solidos(s){
 const o=s.e.map(([a,b,c,d,h])=>[a,b,c,d,h])
 for(const [t,x,y,g] of s.p){const v=VOLUMEN[t];if(!v)continue
  if(t==='coche'){const a=g%2?.95:2.25,b=g%2?2.25:.95;o.push([x-a,y-b,x+a,y+b,1.5])}
  else if(t==='caja0')o.push([x-3,y-1.2,x+3,y+1.2,2.6])
  else o.push([x-v[0],y-v[0],x+v[0],y+v[0],v[1]])}
 return o
}
export function mundo({indice,cargar,montar,quitar=()=>{},copias=[1,1],ahora=()=>Date.now()}){
 const S=indice.sector,[i0,j0,i1,j1]=indice.caja,A=i1-i0,B=j1-j0,base=new Set(indice.sectores.map(s=>s.join('_')))
 const mod=(n,m)=>(n%m+m)%m,vivos=new Map(),fallos=new Map(),cola=[],pisos=new Map(),cuerpos=new Map()
 let pidiendo=0,pico=0
 // Con copias, el mismo plano se repite para ensayar un mapa mucho mayor.
 const origen=(i,j)=>{if(i<i0||j<j0||i>=i0+A*copias[0]||j>=j0+B*copias[1])return null;const a=i0+mod(i-i0,A),b=j0+mod(j-j0,B);return base.has(a+'_'+b)?[a,b]:null}
 const lejos=(i,j,x,y)=>Math.hypot(Math.max(i*S-x,0,x-i*S-S),Math.max(j*S-y,0,y-j*S-S))
 const mete=(mapa,s,r)=>{for(let a=Math.floor(r[0]/CELDA);a<=Math.floor(r[2]/CELDA);a++)for(let b=Math.floor(r[1]/CELDA);b<=Math.floor(r[3]/CELDA);b++){const k=a+'_'+b;let l=mapa.get(k);if(!l)mapa.set(k,l=[]);l.push(r);s.celdas.push([mapa,k,r])}}
 function monta(s){
  const ox=s.i*S,oy=s.j*S,d=s.datos;s.celdas=[];s.listo=true
  for(const [a,b,c,e,k] of d.s)mete(pisos,s,[a+ox,b+oy,c+ox,e+oy,ALTURA[k]])
  for(const [a,b,c,e,h] of solidos(d))mete(cuerpos,s,[a+ox,b+oy,c+ox,e+oy,h])
  s.objeto=montar?.(d,ox,oy,s)
 }
 function desmonta(s){for(const [mapa,k,r] of s.celdas||[]){const l=mapa.get(k),n=l?.indexOf(r);if(n>=0)l.splice(n,1);if(l&&!l.length)mapa.delete(k)}if(s.listo)quitar(s.objeto,s);vivos.delete(s.i+'_'+s.j)}
 const celda=(mapa,x,y)=>mapa.get(Math.floor(x/CELDA)+'_'+Math.floor(y/CELDA))||[]
 return {
  vivos,get pico(){return pico},get datos(){return {sectores:vivos.size,celdas:pisos.size+cuerpos.size}},existe:(i,j)=>!!origen(i,j),
  // Como mucho monta un sector por fotograma, para no dar tirones.
  actualizar(x,y){
   for(const s of [...vivos.values()])if(lejos(s.i,s.j,x,y)>LEJOS){s.fuera=true;desmonta(s)}
   const pide=[]
   for(let i=Math.floor((x-CERCA)/S);i<=Math.floor((x+CERCA)/S);i++)for(let j=Math.floor((y-CERCA)/S);j<=Math.floor((y+CERCA)/S);j++){
    const d=lejos(i,j,x,y),k=i+'_'+j;if(d<=CERCA&&!vivos.has(k)&&origen(i,j)&&!(fallos.get(k)>ahora()))pide.push([d,i,j])}
   pide.sort((a,b)=>a[0]-b[0])
   for(const [,i,j] of pide){
    if(pidiendo>=3)break
    const s={i,j},k=i+'_'+j;vivos.set(k,s);pidiendo++
    Promise.resolve(cargar(...origen(i,j))).then(d=>{pidiendo--;if(!s.fuera){s.datos=d;cola.push(s)}},()=>{pidiendo--;if(vivos.get(k)===s)vivos.delete(k);fallos.set(k,ahora()+2500)})
   }
   pico=Math.max(pico,vivos.size)
   let s;while((s=cola.shift())&&s.fuera);if(s)monta(s)
   return pide.length+cola.length+pidiendo
  },
  listo(x,y){return !!vivos.get(Math.floor(x/S)+'_'+Math.floor(y/S))?.listo},
  suelo(x,y){let h=null;for(const r of celda(pisos,x,y))if(x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]&&(h===null||r[4]>h))h=r[4];return h},
  choca(x,y,m=.265){for(const r of celda(cuerpos,x,y))if(x>r[0]-m&&x<r[2]+m&&y>r[1]-m&&y<r[3]+m)return true
   // Un cuerpo de la celda vecina también cuenta si el margen lo alcanza.
   const u=x-Math.floor(x/CELDA)*CELDA,v=y-Math.floor(y/CELDA)*CELDA
   if(u<m||v<m||u>CELDA-m||v>CELDA-m)for(const [a,b] of [[-m,0],[m,0],[0,-m],[0,m]])for(const r of celda(cuerpos,x+a,y+b))if(x>r[0]-m&&x<r[2]+m&&y>r[1]-m&&y<r[3]+m)return true
   return false},
  cerca(x,y,R,alto=2.2){const o=new Set();for(let a=Math.floor((x-R)/CELDA);a<=Math.floor((x+R)/CELDA);a++)for(let b=Math.floor((y-R)/CELDA);b<=Math.floor((y+R)/CELDA);b++)for(const r of cuerpos.get(a+'_'+b)||[])if(r[4]>alto&&r[2]-r[0]>.6)o.add(r);return [...o]}
 }
}
