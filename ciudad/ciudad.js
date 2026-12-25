// Ciudad en bloques alrededor de la esquina de La 13. Se abre con ?mapa=ciudad.
import * as T from 'three'
import {mundo,ALTURA} from './mundo.js'
const color=new T.Color(),TIERRA=['#3b373b','#837a6c','#56743f','#cfae78','#7d6b58','#7d7466','#3f93a3']
// Cajas unidas en una sola malla por sector: un único dibujo cada uno.
function molde(){
 const p=[],n=[],c=[],v=[],ix=[]
 function cara(a,b,d,e,m,col,k){const i=p.length/3;p.push(...a,...b,...d,...e);for(let j=0;j<4;j++){n.push(...m);c.push(col.r,col.g,col.b);v.push(k)}ix.push(i,i+1,i+2,i,i+2,i+3)}
 return {
  caja(x0,y0,z0,x1,y1,z1,tono,k=0,techo){
   color.set(tono);const lado=color.clone(),t=techo?color.set(techo).clone():lado
   cara([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],t,0)
   if(y1-y0<.03)return
   cara([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],lado,k);cara([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],lado,k)
   cara([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],lado,k);cara([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],lado,k)
  },
  geo(){const g=new T.BufferGeometry();for(const [k,a,s] of [['position',p,3],['normal',n,3],['color',c,3],['fachada',v,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(ix);g.computeBoundingSphere();g.computeBoundingBox();return g}
 }
}
// Ventanas dibujadas por la gráfica, sin texturas. Dan la escala de cada planta.
const material=new T.MeshLambertMaterial({vertexColors:true})
material.onBeforeCompile=s=>{
 s.vertexShader='attribute float fachada;varying float vF;varying vec3 vL,vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fachada;vL=position;vM=normal;')
 s.fragmentShader='varying float vF;varying vec3 vL,vM;\nfloat azarV(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float luzV=0.;
 if(vF>.5){
  float u=abs(vM.x)>.5?vL.z:vL.x;vec2 paso=vF>1.5&&vF<2.5?vec2(5.,4.2):vec2(2.5,3.1);
  vec2 q=vec2(u,vL.y-.35)/paso,k=floor(q),f=fract(q),w=fwidth(q)*.8;
  vec2 a=vF>1.5&&vF<2.5?vec2(.12,.55):vec2(.24,.3),b=vF>1.5&&vF<2.5?vec2(.88,.86):vec2(.76,.82);
  vec2 m=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));float hueco=m.x*m.y*(1.-smoothstep(.35,1.1,max(w.x,w.y)));
  float r=azarV(k+floor(vM.xz*7.)+floor(diffuseColor.rg*91.));
  float baja=step(k.y,.5);
  diffuseColor.rgb*=mix(1.,.72,baja);
  luzV=hueco*step(vF>2.5?.45:.72,r);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.085,.1),hueco*(1.-luzV));
  if(vF>2.5){float tira=smoothstep(.0,.04,vL.y-3.35)*(1.-smoothstep(.16,.2,vL.y-3.35));luzV=max(luzV,0.);diffuseColor.rgb=mix(diffuseColor.rgb,r>.0?vec3(.9,.16,.62):vec3(.1,.7,.8),tira);luzV=max(luzV,tira*1.4);}
 }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=vF>2.5?luzV*diffuseColor.rgb*vec3(.9,.65,.95)+luzV*vec3(.12,.06,.14):luzV*vec3(.62,.38,.16);`)
}
function letrero(texto){
 const a=document.createElement('canvas'),c=a.getContext('2d');a.width=512;a.height=96;c.font='800 46px system-ui,Arial';const w=Math.min(500,c.measureText(texto).width+44)
 c.fillStyle='#101818e0';c.beginPath();c.roundRect?.(256-w/2,8,w,80,20);c.fill();c.fillStyle='#ffd2a0';c.textAlign='center';c.textBaseline='middle';c.fillText(texto,256,50,470)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,transparent:true,fog:false}));s.scale.set(9,1.69,1);return s
}
function construye(d){
 const m=molde()
 for(const [a,b,c,e,k] of d.s)m.caja(a,k===3||k===0?-1.6:-.05,b,c,ALTURA[k],e,TIERRA[k])
 for(const [a,b,c,e] of d.m)m.caja(a,0,b,c,.006,e,'#c4a667')
 for(const [a,b,c,e,h,tono,t] of d.e){
  if(t===4){
   // Barco: casco, cubierta, puente a popa y contenedores a proa.
   const l=e-b;m.caja(a,-1.2,b+3,c,1.5,e,tono);m.caja(a+1.6,-1.2,b+1.4,c-1.6,1.6,b+3,tono);m.caja(a+4,-1.2,b,c-4,1.7,b+1.4,tono);m.caja(a-.1,1.5,b+3,c+.1,1.9,e+.1,'#d8cdb8')
   m.caja(a+2,1.9,e-7,c-2,6.4,e-1.5,'#d8cdb8',1);m.caja(a+3,6.4,e-6,c-3,h,e-3,'#c7bba4',1);m.caja(a+6,h,e-5,a+7.4,h+2,e-3.6,'#c9502b')
   for(let i=0;i<3;i++)for(let j=0;j<2;j++)m.caja(a+1.4+j*5.8,1.9,b+5+i*5,a+6.8+j*5.8,4.5+((i+j)%2)*2.5,b+9.2+i*5,['#2f6f78','#c09a3e','#5d6b70','#8a3a2c'][(i*2+j)%4])
   continue}
  m.caja(a,0,b,c,h,e,tono,t,'#3a3633')
  // Peto y caseta en la azotea para que no parezcan cajas idénticas.
  const w=c-a,l=e-b;if(t&&w>7&&l>7){m.caja(a+w*.55,h,b+l*.2,a+w*.8,h+2.2,b+l*.45,tono,0,'#48423d');m.caja(a-.15,h-.35,b-.15,c+.15,h+.02,e+.15,'#57504a',0,'#3a3633')}
 }
 for(const [t,x,y,g,c] of d.p){
  if(t==='farola'){const dx=[0,-1,0,1][g]*1.5,dz=[-1,0,1,0][g]*1.5;m.caja(x-.06,.1,y-.06,x+.06,5.1,y+.06,'#23292c');m.caja(Math.min(x,x+dx)-.06,5,Math.min(y,y+dz)-.06,Math.max(x,x+dx)+.06,5.1,Math.max(y,y+dz)+.06,'#23292c');m.caja(x+dx-.22,4.9,y+dz-.22,x+dx+.22,5,y+dz+.22,'#ffe2a6')}
  else if(t==='palma'){m.caja(x-.14,0,y-.14,x+.14,5.6,y+.14,'#8a6440');m.caja(x-2,5.5,y-.35,x+2,5.72,y+.35,'#4f7338');m.caja(x-.35,5.56,y-2,x+.35,5.78,y+2,'#5b8040');m.caja(x-1,5.7,y-1,x+1,6,y+1,'#486a34')}
  else if(t==='sombrilla'){m.caja(x-.04,0,y-.04,x+.04,2.1,y+.04,'#e8dcc0');m.caja(x-1.2,2.05,y-1.2,x+1.2,2.25,y+1.2,['#c9502b','#2f7d82','#e0b04a','#b0486e','#e8dcc0'][c])}
  else if(t==='coche'){const s=g%2,L=2.15,A=.88,q=(a,b,h0,h1,tono)=>s?m.caja(x-b,h0,y-a,x+b,h1,y+a,tono):m.caja(x-a,h0,y-b,x+a,h1,y+b,tono);q(L,A,.32,.86,c);q(1.15,A*.86,.86,1.42,'#1c2830');q(1.7,A+.02,.06,.42,'#15181a')}
  else if(t.startsWith('caja')){const k=+t[4];m.caja(x-3,.16+k*2.6,y-1.2,x+3,2.7+k*2.6,y+1.2,c)}
 }
 const o=new T.Mesh(m.geo(),material);o.castShadow=o.receiveShadow=true;return o
}
const estilo=`
#zona{position:fixed;z-index:3;left:50%;top:15%;transform:translateX(-50%);text-align:center;color:#fff4e3;pointer-events:none;opacity:0;transition:opacity .6s;text-shadow:0 2px 10px #000b;font:600 14px system-ui}
#zona b{display:block;font:italic 1000 34px Arial;letter-spacing:-1px}
#mini{position:fixed;z-index:4;top:max(8px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));width:104px;height:104px;border-radius:50%;border:2px solid #ffffff66;background:#1d5a68;padding:0;overflow:hidden;box-shadow:0 3px 14px #0007}
#mini canvas{width:100%;height:100%;display:block;pointer-events:none}
#plano{position:fixed;z-index:12;inset:0;background:#0c1214f2;display:flex;gap:14px;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));color:#fff4e3;font:600 13px system-ui}
#plano[hidden]{display:none}#plano canvas{flex:1;min-width:0;height:100%;touch-action:none;border-radius:10px;background:#1d5a68}
#plano section{width:min(250px,34vw);display:flex;flex-direction:column;gap:6px;overflow:auto}
#plano h2{font:italic 1000 22px Arial;margin:0}#plano p{font:500 12px/1.4 system-ui;margin:0;color:#e2cfb2}
#plano button{text-align:left;padding:8px 11px;background:#ffffff14;border-radius:9px;color:inherit;font:600 13px system-ui;flex-shrink:0}#plano button.sel{background:#f4692c;color:#17110d}
#plano small{font:500 11px system-ui;opacity:.75;letter-spacing:0;color:inherit}#plano small:before{display:none}
.ciudad aside{display:none}.ciudad.lejos #marker,.ciudad.lejos #guide{display:none!important}
.ciudad #fps{top:120px!important;right:max(22px,env(safe-area-inset-right))!important}`
export async function ciudad({scene,sun,player,renderer,esquina,base='ciudad/',copias=[1,1]}){
 const trae=async f=>{const r=await fetch(base+f);if(!r.ok)throw Error(f+' '+r.status);return r.json()}
 const indice=await trae('indice.json'),[OX,OZ]=indice.origen,ancho=(indice.caja[2]-indice.caja[0])*indice.sector,alto=(indice.caja[3]-indice.caja[1])*indice.sector
 const css=document.createElement('style');css.textContent=estilo;document.head.append(css);document.documentElement.classList.add('ciudad')
 const guardados=new Map()
 const m=mundo({indice,copias,
  cargar:(i,j)=>{const k=i+'_'+j;if(!guardados.has(k)){guardados.set(k,trae(`sectores/${k}.json`));guardados.get(k).catch(()=>guardados.delete(k));if(guardados.size>48)guardados.delete(guardados.keys().next().value)}return guardados.get(k)},
  montar(d,ox,oy){const g=new T.Group(),o=construye(d);g.add(o);g.userData.sector=true;g.position.set(ox-OX,0,oy-OZ)
   for(const [n,x,y,h] of d.l){const s=letrero(n);s.position.set(x,h+2.6,y);g.add(s)}
   scene.add(g);g.updateMatrixWorld(true);g.traverse(x=>{x.matrixAutoUpdate=false;x.matrixWorldAutoUpdate=false});return g},
  quitar(g){scene.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isSprite){o.material.map.dispose();o.material.dispose()}})}})
 const mar=new T.Mesh(new T.PlaneGeometry(420,420),new T.MeshLambertMaterial({color:0x2b6f7c}));mar.rotation.x=-Math.PI/2;mar.position.y=-1.15;mar.renderOrder=30;scene.add(mar)
 scene.fog.near=42;scene.fog.far=150
 // La luz sigue al jugador a saltos de un punto del mapa de sombras, para que no tiemblen.
 const dir=new T.Vector3(12,13,16).normalize(),der=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize(),arr=new T.Vector3().crossVectors(dir,der),pto=new T.Vector3(),q=44/2048
 sun.shadow.camera.far=125;sun.shadow.camera.updateProjectionMatrix()
 function sol(){pto.copy(player.position);const a=Math.round(pto.dot(der)/q)*q,b=Math.round(pto.dot(arr)/q)*q,c=pto.dot(dir);pto.set(0,0,0).addScaledVector(der,a).addScaledVector(arr,b).addScaledVector(dir,c);sun.target.position.copy(pto);sun.position.copy(pto).addScaledVector(dir,62)}
 // Colisión fina de la esquina ya construida. Coordenadas de la partida.
 const propios=[[-21.2,-8.2,-11,-.8,12],[-11,-14.4,.2,.2,8],[-30,-25.4,30,-17.6,12],[.6,-17.6,12.6,-10.28,12],[12.5,-12,22.6,-4.8,12]],enEsquina=(x,z)=>x>-30&&x<30&&z>-25.5&&z<3.5
 // Volumen sencillo que sustituye a la esquina detallada cuando queda lejos.
 const silueta=(()=>{const k=molde();propios.forEach(([a,b,c,d,h],i)=>k.caja(a,0,b,c,h,d,['#6d4a40','#7a5241','#59524c','#7a5241','#6d4a40'][i],1,'#3a3633'));k.caja(-26.5,-.05,-25.4,26.5,.13,3.5,TIERRA[1]);const o=new T.Mesh(k.geo(),material);o.visible=false;scene.add(o);return o})()
 const altos=()=>{const p=player.position,l=m.cerca(p.x+OX,p.z+OZ,26).map(([a,b,c,d])=>[a-OX,b-OZ,c-OX,d-OZ]);if(Math.abs(p.x)<60&&Math.abs(p.z)<60)l.push(...propios);return l}
 let pendientes=1,muros=[],visible=true,gente=true,zonaVista='',reloj,quieto=null
 const libre=(x,z)=>{
  const cx=x+OX,cy=z+OZ
  if(enEsquina(x,z))return !esquina.solidos.some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265)&&!propios.some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265)
  return m.suelo(cx,cy)!==null&&!m.choca(cx,cy)&&!(Math.abs(x)<34&&z<14&&propios.some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265))&&!esquina.coches().some(([a,b,c,d])=>x>a-.265&&x<c+.265&&z>b-.265&&z<d+.265)
 }
 const zona=(x,y)=>{const a=(x%ancho+ancho)%ancho,b=(y%alto+alto)%alto;return indice.zonas.find(z=>a>=z.rect[0]-5&&a<=z.rect[2]+5&&b>=z.rect[1]-5&&b<=z.rect[3]+5)}
 const cartel=document.createElement('div');cartel.id='zona';const mini=document.createElement('button');mini.id='mini';mini.setAttribute('aria-label','Abrir el mapa');mini.innerHTML='<canvas width="208" height="208"></canvas>'
 const plano=document.createElement('div');plano.id='plano';plano.hidden=true;plano.innerHTML='<canvas></canvas><section></section>';document.body.append(cartel,mini,plano)
 // Dibujo del mapa una sola vez. El minimapa recorta esa imagen.
 const E=2,hoja=document.createElement('canvas');hoja.width=ancho*E;hoja.height=alto*E
 {const c=hoja.getContext('2d');c.scale(E,E);const r=(l,f)=>{c.fillStyle=f;for(const [a,b,d,e] of l)c.fillRect(a,b,d-a,e-b)};c.fillStyle='#1d5a68';c.fillRect(0,0,ancho,alto);r(indice.tierra,'#6b665c');r(indice.arena,'#d8b57c');r(indice.muelles,'#8a7763');for(const z of indice.zonas)r([z.rect],z.color);r(indice.vias,'#262c30')}
 const cm=mini.firstChild.getContext('2d');let turno=0,dibujado=''
 function dibujaMini(giro){
  const x=player.position.x+OX,y=player.position.z+OZ,z=1.05;cm.setTransform(1,0,0,1,0,0);cm.fillStyle='#12191d';cm.fillRect(0,0,208,208);cm.translate(104,104);cm.rotate(giro);cm.scale(z,z);cm.translate(-x,-y)
  for(let i=Math.floor((x-140)/ancho);i<=Math.floor((x+140)/ancho);i++)for(let j=Math.floor((y-140)/alto);j<=Math.floor((y+140)/alto);j++)if(i>=0&&j>=0&&i<copias[0]&&j<copias[1])cm.drawImage(hoja,i*ancho,j*alto,ancho,alto)
  // Objetivos: dentro del círculo o en el borde, hacia donde quedan.
  for(const o of yo.metas){
   const a=(o.x-player.position.x)*z,b=(o.z-player.position.z)*z,l=Math.hypot(a,b),k=l>88?88/l:1,u=(a*Math.cos(giro)-b*Math.sin(giro))*k,w=(a*Math.sin(giro)+b*Math.cos(giro))*k
   cm.setTransform(1,0,0,1,104+u,104+w);cm.beginPath();cm.arc(0,0,9,0,7);cm.fillStyle=o.c;cm.fill();cm.lineWidth=3;cm.strokeStyle='#101818';cm.stroke()
  }
  cm.setTransform(1,0,0,1,104,104);cm.fillStyle='#fff';cm.strokeStyle='#000';cm.lineWidth=3;cm.beginPath();cm.moveTo(0,-12);cm.lineTo(9,10);cm.lineTo(0,5);cm.lineTo(-9,10);cm.closePath();cm.stroke();cm.fill()
 }
 const lienzo=plano.firstChild,lista=plano.lastChild;let sel=0
 const metros=l=>Math.hypot(l.x-player.position.x-OX,l.y-player.position.z-OZ)
 const sitios=[...indice.lugares];if(copias[0]*copias[1]>1)sitios.push({n:'La otra punta del mapa',x:ancho*(copias[0]-1)+255,y:alto*(copias[1]-1)+254})
 function dibujaPlano(){
  const W=lienzo.clientWidth*devicePixelRatio,H=lienzo.clientHeight*devicePixelRatio;if(!W)return;lienzo.width=W;lienzo.height=H;const c=lienzo.getContext('2d'),tw=ancho*copias[0],th=alto*copias[1],k=Math.min(W/tw,H/th),dx=(W-tw*k)/2,dy=(H-th*k)/2
  plano.escala=[k,dx,dy];for(let i=0;i<copias[0];i++)for(let j=0;j<copias[1];j++)c.drawImage(hoja,dx+i*ancho*k,dy+j*alto*k,ancho*k+1,alto*k+1)
  const f=devicePixelRatio;c.textAlign='center';c.font=`italic 900 ${13*f}px Arial`;c.lineWidth=4*f;c.strokeStyle='#000a';c.fillStyle='#fff4e3'
  if(copias[0]===1)for(const z of indice.zonas){const x=dx+(z.rect[0]+z.rect[2])/2*k,y=dy+(z.rect[1]+16)*k;c.strokeText(z.nombre.toUpperCase(),x,y);c.fillText(z.nombre.toUpperCase(),x,y)}
  sitios.forEach((l,i)=>{c.beginPath();c.arc(dx+l.x*k,dy+l.y*k,(i===sel?7:4)*f,0,7);c.fillStyle=i===sel?'#ffd23f':'#fff4e3';c.fill()})
  for(const o of yo.metas){c.beginPath();c.arc(dx+(o.x+OX)*k,dy+(o.z+OZ)*k,8*f,0,7);c.fillStyle=o.c;c.fill();c.lineWidth=3*f;c.strokeStyle='#101818';c.stroke()}
  c.fillStyle='#ff4a2a';c.beginPath();c.arc(dx+(player.position.x+OX)*k,dy+(player.position.z+OZ)*k,7*f,0,7);c.fill();c.lineWidth=2*f;c.strokeStyle='#fff';c.stroke()
 }
 function dibujaLista(){
  lista.innerHTML='<h2>SANTA PALMA</h2><p>Toca un sitio para ir directamente.</p>'
  sitios.forEach((l,i)=>{const b=document.createElement('button'),d=metros(l);b.className=i===sel?'sel':'';b.innerHTML=`${l.n}<br><small>${Math.round(d)} m · ${d/4<90?Math.round(d/4)+' s':(d/240).toFixed(1).replace('.',',')+' min'} corriendo en línea recta</small>`;b.onclick=()=>viajar(l);lista.append(b)})
  const b=document.createElement('button');b.textContent='Cerrar el mapa';b.onclick=()=>abrir(false);lista.insertBefore(b,lista.children[2]);lista.querySelector('.sel')?.scrollIntoView({block:'nearest'})
 }
 function abrir(si){plano.hidden=!si;if(si){document.exitPointerLock?.();dibujaLista();dibujaPlano()}}
 function viajar(l){
  abrir(false);const no=yo.veto?.();if(no){cartel.innerHTML='<b>AHORA NO</b>'+no;cartel.style.opacity=1;clearTimeout(reloj);reloj=setTimeout(()=>cartel.style.opacity=0,2800);return}
  quieto={x:l.x-OX,z:l.y-OZ};player.position.set(quieto.x,.17,quieto.z)}
 mini.onclick=()=>abrir(true);lienzo.onclick=e=>{const b=lienzo.getBoundingClientRect(),[k,dx,dy]=plano.escala,f=devicePixelRatio;viajar({x:((e.clientX-b.left)*f-dx)/k,y:((e.clientY-b.top)*f-dy)/k})}
 addEventListener('resize',()=>{if(!plano.hidden)dibujaPlano()})
 let antes={}
 const yo={
  veto:null,metas:[],encargos:indice.encargos||[],origen:indice.origen,zona:()=>zona(player.position.x+OX,player.position.z+OZ)?.id,
  libre,mundo:m,viajar,muros:()=>muros,get abierto(){return !plano.hidden},get listo(){return !quieto&&!pendientes},abrir,
  // Mapa con la cruceta: arriba abre, izquierda y derecha eligen, ✕ viaja, ○ cierra.
  mando(pad){const d=i=>!!pad?.buttons[i]?.pressed,s={u:d(12),l:d(14),r:d(15),a:d(0),b:d(1)},e=k=>s[k]&&!antes[k]
   if(e('u'))abrir(plano.hidden);else if(!plano.hidden){if(e('l')||e('r')){sel=(sel+(s.r?1:sitios.length-1))%sitios.length;dibujaLista();dibujaPlano()}if(e('a'))viajar(sitios[sel]);if(e('b'))abrir(false)}antes=s},
  altura(x,z){return enEsquina(x,z)?null:m.suelo(x+OX,z+OZ)},
  actualizar(dt,giro){
   const p=player.position,cx=p.x+OX,cy=p.z+OZ,falta=pendientes=m.actualizar(cx,cy)
   if(quieto&&m.listo(cx,cy)){
    // Primer hueco libre en espiral desde el punto pedido.
    for(let i=0;i<900;i++){const r=.28*Math.sqrt(i)*1.6,x=quieto.x+r*Math.cos(i*2.4),z=quieto.z+r*Math.sin(i*2.4);if(libre(x,z)){p.set(x,.17,z);break}}
    quieto=null
   }else if(quieto&&!m.existe(Math.floor(cx/indice.sector),Math.floor(cy/indice.sector))){quieto=null;p.set(-1.26,.17,2.4)}
   muros=altos();sol();mar.position.x=p.x;mar.position.z=p.z
   const lejos=Math.hypot(p.x,p.z),cerca=lejos<(visible?92:86),vivos=lejos<(gente?50:45)
   if(cerca!==visible){visible=cerca;esquina.mostrar(cerca);silueta.visible=!cerca}
   if(vivos!==gente){gente=vivos;esquina.gente(vivos)}
   document.documentElement.classList.toggle('lejos',Math.hypot(p.x-2,p.z-2)>24)
   const z=zona(cx,cy);if(z&&z.nombre!==zonaVista){zonaVista=z.nombre;cartel.innerHTML=`<b>${z.nombre.toUpperCase()}</b>${z.nota}`;cartel.style.opacity=1;clearTimeout(reloj);reloj=setTimeout(()=>cartel.style.opacity=0,2800)}
   const firma=(p.x*2|0)+'/'+(p.z*2|0)+'/'+Math.round(giro*40)+yo.metas.map(o=>'/'+(o.x|0)+','+(o.z|0)+o.c).join('')
   if((turno=(turno+1)%4)===0&&firma!==dibujado){dibujado=firma;dibujaMini(giro)}return falta
  }}
 return yo
}
