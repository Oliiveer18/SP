// Convierte plano.json en un archivo por sector y un índice ligero.
// Uso: node ciudad/generar.mjs. El juego solo descarga los sectores cercanos.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const r1=v=>Math.round(v*100)/100
const toca=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m
// Azar propio de cada manzana: añadir una zona no cambia las demás.
function azar(...s){let n=2166136261;for(const v of s)n=Math.imul(n^Math.round(v*100),16777619);return()=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296}}
export function resta(a,b){
 if(!toca(a,b))return [a]
 const [x0,y0,x1,y1]=a,[u0,v0,u1,v1]=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])]
 return [[x0,y0,u0,y1],[u1,y0,x1,y1],[u0,y0,u1,v0],[u0,v1,u1,y1]].filter(r=>r[2]-r[0]>.05&&r[3]-r[1]>.05)
}
const via=([d,c,w,a,b])=>d==='v'?[c-w/2,a,c+w/2,b]:[a,c-w/2,b,c+w/2]
const tramos=(a,b,cortes)=>{const o=[];let i=a;for(const [c,w] of [...cortes].sort((p,q)=>p[0]-q[0])){if(c+w/2<=a||c-w/2>=b)continue;if(c-w/2>i)o.push([i,c-w/2]);i=c+w/2}if(i<b)o.push([i,b]);return o}
const TONOS={villa:['#d8cbb0','#c9b89c','#b9a58a','#e0d6c4'],oficina:['#6d7479','#8a7a68','#59656c','#9a8b78','#4d5a60'],barrio:['#8a4a33','#a05f3e','#7a5241','#b08258','#6d4a40'],neon:['#5a3a63','#3f3a5c','#74405f','#4a4452','#2f4a59'],nave:['#64757b','#7d6a55','#55646a','#87583f','#6f7a72']}
const CAJAS=['#b5502c','#2f6f78','#c09a3e','#5d6b70','#8a3a2c'],COCHES=['#7c2d20','#2a4549','#a48a5c','#4c5d70','#b9b2a2','#23282c']
export function generar(plano){
 const S=plano.sector,sectores=new Map(),suma=(x,y,k,v)=>{const i=Math.floor(x/S),j=Math.floor(y/S),id=i+'_'+j;if(!sectores.has(id))sectores.set(id,{i,j,s:[],m:[],e:[],p:[],l:[]});sectores.get(id)[k].push(v(i*S,j*S))}
 // Las superficies se cortan por sector; cada edificio pertenece al sector de su centro.
 const suelo=([x0,y0,x1,y1],k)=>{for(let i=Math.floor(x0/S);i*S<x1;i++)for(let j=Math.floor(y0/S);j*S<y1;j++){
  const a=[Math.max(x0,i*S),Math.max(y0,j*S),Math.min(x1,i*S+S),Math.min(y1,j*S+S)]
  if(a[2]-a[0]>.02&&a[3]-a[1]>.02)suma((a[0]+a[2])/2,(a[1]+a[3])/2,'s',(ox,oy)=>[a[0]-ox,a[1]-oy,a[2]-ox,a[3]-oy].map(r1).concat(k))}}
 const edificio=([x0,y0,x1,y1],h,c,t)=>suma((x0+x1)/2,(y0+y1)/2,'e',(ox,oy)=>[...[x0-ox,y0-oy,x1-ox,y1-oy,h].map(r1),c,t])
 const pieza=(x,y,t,g=0,c=0)=>suma(x,y,'p',(ox,oy)=>[t,r1(x-ox),r1(y-oy),g,c])
 const reservas=plano.reservas||[],lugares=plano.lugares||[],vias=[...plano.avenidas]
 plano.tierra.forEach(r=>suelo(r,0));(plano.arena||[]).forEach(r=>suelo(r,3));(plano.muelles||[]).forEach(r=>suelo(r,4))
 reservas.forEach(r=>suelo(r.rect,5))
 const ocupado=(r,m=0)=>reservas.some(o=>toca(r,o.rect,m))||lugares.some(o=>o.rect&&toca(r,o.rect,m+2))
 for(const z of plano.zonas){
  if(z.tipo==='playa'){const [x0,y0,x1,y1]=z.rect,g=azar(x0,y0);for(let x=x0+8;x<x1-6;x+=9+g()*8)pieza(x,y0+5+g()*(y1-y0-12),g()<.5?'palma':'sombrilla',0,Math.floor(g()*5));continue}
  const [x0,y0,x1,y1]=z.rect,sv=(z.v||[]),sh=(z.h||[]),av=d=>plano.avenidas.filter(a=>a[0]===d).map(a=>[a[1],a[2]])
  sv.forEach(([c,w])=>vias.push(['v',c,w,y0,y1]));sh.forEach(([c,w])=>vias.push(['h',c,w,x0,x1]))
  for(const [a,b] of tramos(x0,x1,[...sv,...av('v')]))for(const [c,d] of tramos(y0,y1,[...sh,...av('h')])){
   if(b-a<3||d-c<3)continue
   const g=azar(a,c),manzana=[a,c,b,d]
   let piezas=[manzana];for(const r of reservas)piezas=piezas.flatMap(p=>resta(p,r.rect))
   piezas.forEach(p=>suelo(p,z.suelo||1))
   if(z.suelo===2)for(const p of [[a,c,b,c+2.4],[a,d-2.4,b,d],[a,c,a+2.4,d],[b-2.4,c,b,d]])suelo(p,1)
   const parte=r=>{
    const w=r[2]-r[0],h=r[3]-r[1],[mn,mx]=z.lote
    if(w>mx||h>mx){const ancho=w>=h,l=ancho?w:h,q=l*(.42+g()*.16),paso=l>mx*2.1?3.2:0
     if(ancho){parte([r[0],r[1],r[0]+q-paso/2,r[3]]);parte([r[0]+q+paso/2,r[1],r[2],r[3]])}
     else{parte([r[0],r[1],r[2],r[1]+q-paso/2]);parte([r[0],r[1]+q+paso/2,r[2],r[3]])}
     return}
    if(w<6||h<6)return
    // Un lote que pisa la esquina ya construida o un lugar se recorta hasta librarlo.
    let lote=r;for(const o of [...reservas.map(q=>q.rect),...lugares.filter(q=>q.rect).map(q=>[q.rect[0]-2.5,q.rect[1]-2.5,q.rect[2]+2.5,q.rect[3]+8])]){const t=resta(lote,o).sort((p,q)=>(q[2]-q[0])*(q[3]-q[1])-(p[2]-p[0])*(p[3]-p[1]));if(!t.length)return;lote=t[0]}
    const lw=lote[2]-lote[0],lh=lote[3]-lote[1];if(lw<5||lh<5)return
    const cx=(lote[0]+lote[2])/2,cy=(lote[1]+lote[3])/2,tono=TONOS[z.tipo][Math.floor(g()*TONOS[z.tipo].length)]
    let alto=z.alto[0]+(z.alto[1]-z.alto[0])*g()**1.5;for(const o of plano.bajos||[])if(toca(lote,o.rect))alto=Math.min(alto,o.max-g()*.8)
    if(z.tipo==='villa'){
     const p=.27;edificio([lote[0]+lw*p,lote[1]+lh*p,lote[2]-lw*p,lote[3]-lh*(p-.06)],alto,tono,1)
     if(g()<.7)suelo([cx-lw*.13,lote[1]+lh*.07,cx+lw*.13,lote[1]+lh*.2],6)
     for(const [u,v] of [[.1,.1],[.9,.12],[.12,.88],[.88,.9]])if(g()<.75)pieza(lote[0]+lw*u,lote[1]+lh*v,'palma');return}
    if(z.tipo==='nave'&&g()<.34){for(let y=lote[1]+2;y<lote[3]-3;y+=4.6)for(let x=lote[0]+3.5;x<lote[2]-3;x+=7){if(g()<.24)continue;const n=1+Math.floor(g()*3);for(let k=0;k<n;k++)pieza(x,y,'caja'+k,0,CAJAS[Math.floor(g()*5)])}return}
    if(g()<.09){pieza(cx,cy,'palma');pieza(cx-lw*.28,cy+lh*.2,'coche',g()<.5?0:1,COCHES[Math.floor(g()*6)]);return}
    edificio([lote[0]+.12,lote[1]+.12,lote[2]-.12,lote[3]-.12],alto,tono,z.tipo==='nave'?2:z.tipo==='neon'?3:1)}
   parte([a+2.8,c+2.8,b-2.8,d-2.8])
   // Farolas en el bordillo y coches aparcados junto a él.
   const borde=(x,y,gx,cx,cy)=>{if(reservas.some(o=>toca([x-1,y-1,x+1,y+1],o.rect)))return;pieza(x,y,'farola',gx);if(g()<.42&&cx>a-2&&cx<b-(gx%2?-2:7)&&cy<d-(gx%2?7:-2)&&!(plano.sinCoches||[]).some(o=>toca([cx-2.4,cy-1,cx+2.4,cy+1],o))&&!reservas.some(o=>toca([cx-4,cy-3,cx+4,cy+3],o.rect,4)))pieza(cx,cy,'coche',gx%2,COCHES[Math.floor(g()*6)])}
   for(let x=a+9;x<b-6;x+=24){borde(x,c+.7,0,x+9,c-1.25);borde(x+12<b-6?x+12:x,d-.7,2,x+3,d+1.25)}
   for(let y=c+15;y<d-6;y+=26){borde(a+.7,y,1,a-1.25,y+9);borde(b-.7,y,3,b+1.25,y+5)}
  }
 }
 for(const [x0,y0,x1,y1,h] of plano.borde||[]){const g=azar(x0,y0),l=x1-x0>y1-y0;for(let t=l?x0:y0;t<(l?x1:y1);){const q=Math.min((l?x1:y1)-t,14+g()*16);edificio(l?[t,y0,t+q,y1-g()*2]:[x0,t,x1-g()*2,t+q],h*(.7+g()*.6),g()<.5?'#54603f':'#6a6048',0);t+=q}}
 for(const r of plano.vallas||[])edificio(r,1.25,'#c9502b',0)
 for(const l of lugares){if(l.rect)edificio(l.rect,l.alto,l.tono,l.barco?4:1);const [x,y]=l.rect?[(l.rect[0]+l.rect[2])/2,(l.rect[1]+l.rect[3])/2]:[l.x,l.y];suma(x,y,'l',(ox,oy)=>[l.n,r1(x-ox),r1(y-oy),l.alto||5])}
 // Líneas de calzada y pasos de peatones en los cruces de avenidas.
 const R=vias.map(via)
 vias.forEach(([d,c,w,a,b],n)=>{for(let t=a+3;t<b-3;t+=6){const x=d==='v'?c:t,y=d==='v'?t:c
  if(R.some((r,k)=>k!==n&&vias[k][0]!==d&&toca([x-1,y-1,x+1,y+1],r,3)))continue
  if(reservas.some(o=>x>o.rect[0]&&x<o.rect[2]&&Math.abs(y-o.rect[3])<9))continue
  suma(x,y,'m',(ox,oy)=>d==='v'?[r1(x-ox-.05),r1(y-oy-1.1),r1(x-ox+.05),r1(y-oy+1.1)]:[r1(x-ox-1.1),r1(y-oy-.05),r1(x-ox+1.1),r1(y-oy+.05)])}
  if(w<8)return
  vias.forEach(([e,f,u,p,q])=>{if(e===d||f<=a+4||f>=b-4||c<p-6||c>q+6)return
   for(const lado of [-1,1]){const t=f+lado*(u/2+2.4);if(t<a+2||t>b-2)continue
    for(let k=-w/2+.7;k<w/2-.3;k+=.95){const x=d==='v'?c+k:t,y=d==='v'?t:c+k;suma(x,y,'m',(ox,oy)=>d==='v'?[r1(x-ox-.22),r1(y-oy-.95),r1(x-ox+.22),r1(y-oy+.95)]:[r1(x-ox-.95),r1(y-oy-.22),r1(x-ox+.95),r1(y-oy+.22)])}}})})
 const lista=[...sectores.values()],xs=lista.map(s=>s.i),ys=lista.map(s=>s.j)
 const indice={version:1,sector:S,origen:plano.origen,sectores:lista.map(s=>[s.i,s.j]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),
  caja:[Math.min(...xs),Math.min(...ys),Math.max(...xs)+1,Math.max(...ys)+1],tierra:plano.tierra,arena:plano.arena||[],muelles:plano.muelles||[],
  encargos:plano.encargos||[],
  zonas:plano.zonas.map(({id,nombre,nota,rect,color})=>({id,nombre,nota,rect,color})),vias:R.map(r=>r.map(r1)),
  lugares:lugares.map(l=>({n:l.n,x:l.rect?(l.rect[0]+l.rect[2])/2:l.x,y:l.rect?l.rect[3]+3.5:l.y}))}
 return {indice,sectores:lista}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const d=fileURLToPath(new URL('.',import.meta.url)),{indice,sectores}=generar(JSON.parse(readFileSync(d+'plano.json','utf8')))
 mkdirSync(d+'sectores',{recursive:true});const vivos=new Set(sectores.map(s=>s.i+'_'+s.j+'.json'))
 for(const f of readdirSync(d+'sectores'))if(/^-?\d+_-?\d+\.json$/.test(f)&&!vivos.has(f))rmSync(d+'sectores/'+f)
 let total=0;for(const s of sectores){const t=JSON.stringify(s);total+=t.length;writeFileSync(`${d}sectores/${s.i}_${s.j}.json`,t)}
 writeFileSync(d+'indice.json',JSON.stringify(indice))
 console.log(`${sectores.length} sectores · ${Math.round(total/1024)} KB · ${sectores.reduce((n,s)=>n+s.e.length,0)} edificios · ${sectores.reduce((n,s)=>n+s.p.length,0)} piezas`)
}
