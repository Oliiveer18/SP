import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {generar} from './ciudad/generar.mjs'
import {mundo} from './ciudad/mundo.js'
const plano=JSON.parse(readFileSync('ciudad/plano.json','utf8')),{indice,sectores}=generar(plano),por=new Map(sectores.map(s=>[s.i+'_'+s.j,s]))
// Los archivos publicados corresponden al plano.
for(const [k,s] of por)assert.equal(readFileSync(`ciudad/sectores/${k}.json`,'utf8'),JSON.stringify(s),'Ejecuta node ciudad/generar.mjs')
const espera=()=>new Promise(k=>setImmediate(k)),cargar=async(i,j)=>por.get(i+'_'+j)
async function llena(m,x,y){for(let n=0;n<400;n++){const f=m.actualizar(x,y);await espera();if(!f&&n>3)break}}
// Se llega andando desde la esquina a todos los lugares.
{
 const P=.5,w=1200,h=880,visto=new Uint8Array(w*h),m=mundo({indice,cargar}),suelo=new Uint8Array(w*h)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){await llena(m,i*150+75,j*150+75);for(let a=i*300;a<i*300+300;a++)for(let b=j*300;b<Math.min(h,j*300+300);b++)suelo[a+b*w]=m.suelo(a*P,b*P)!==null&&!m.choca(a*P,b*P)?1:0}
 const cola=[(260/P)+(258/P)*w];visto[cola[0]]=1
 while(cola.length){const k=cola.pop(),a=k%w;for(const q of [a?k-1:-1,a<w-1?k+1:-1,k-w,k+w])if(q>=0&&q<w*h&&!visto[q]&&suelo[q]){visto[q]=1;cola.push(q)}}
 for(const l of indice.lugares){let ok=false;for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)ok||=!!visto[Math.round(l.x/P)+a+(Math.round(l.y/P)+b)*w];assert(ok,'No se llega a '+l.n)}
 // Cada encargo se puede alcanzar andando y está en la zona que dice.
 for(const l of indice.encargos){let ok=false;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)ok||=!!visto[Math.round(l.x/P)+a+(Math.round(l.y/P)+b)*w];assert(ok,'No se llega al encargo de '+l.n);const z=indice.zonas.find(z=>l.x>=z.rect[0]-5&&l.x<=z.rect[2]+5&&l.y>=z.rect[1]-5&&l.y<=z.rect[3]+5);assert.equal(z?.id,l.zona,l.n)}
 for(let a=0;a<w;a++)assert(!visto[a],'Hay una salida del mapa por el norte')
}
// La prueba automática del iPhone corre en línea recta: su camino tiene que estar despejado.
{
 const m=mundo({indice,cargar}),{PI}=Math
 for(const [x,y,g] of [[262,258,-PI/2],[300,268,PI],[196,250,0],[470,240,PI],[300,64,PI/2]]){await llena(m,x,y);for(let d=0;d<38;d+=.2){const a=x-Math.sin(g)*d,b=y-Math.cos(g)*d;assert(m.suelo(a,b)!==null&&!m.choca(a,b),'Camino cortado en '+[a,b])}}
}
// Un mapa 49 veces mayor cuesta lo mismo que el actual.
async function viaje(copias,ruta){
 const m=mundo({indice,cargar,copias,montar:()=>1});let celdas=0
 for(let t=0;t<=1;t+=.002){const x=ruta[0]+(ruta[2]-ruta[0])*t,y=ruta[1]+(ruta[3]-ruta[1])*t;for(let n=0;n<4;n++){m.actualizar(x,y);await espera()}celdas=Math.max(celdas,m.datos.celdas);assert(m.listo(x,y),'Sector sin cargar en '+[x,y])}
 return {pico:m.pico,celdas}
}
const uno=await viaje([1,1],[30,30,570,400]),mucho=await viaje([7,7],[30,30,4170,3120])
// Un círculo de 210 m toca como mucho 16 casillas de 150 m.
assert(mucho.pico<=16,'Demasiados sectores vivos: '+mucho.pico);assert(mucho.celdas<uno.celdas*2)
// Ampliar hacia el oeste, con coordenadas negativas, no cambia lo ya hecho.
{
 const p=structuredClone(plano);p.tierra.push([-300,0,0,376]);p.zonas.push({id:'casco',nombre:'Casco',nota:'',rect:[-292,127,-5,253],color:'#888',v:[[-150,7]],lote:[14,24],alto:[6,12],tipo:'barrio'})
 const r=generar(p),n=new Map(r.sectores.map(s=>[s.i+'_'+s.j,s]));assert(n.size>12&&r.indice.caja[0]===-2)
 for(const [k,s] of por)assert.deepEqual(n.get(k).e,s.e,'Cambian edificios de '+k)
}
console.log(`Ciudad: ${indice.lugares.length} lugares accesibles; x49 con ${49*12} sectores mantiene ${mucho.pico} vivos como máximo (${uno.pico} en el mapa actual).`)
