"""Movimientos con la KX-45 y la VÝPER-9. A la izquierda, el sistema actual sin adaptar."""
import importlib
base=importlib.import_module('animacion')
s,h,d,change,subprocess,hashlib,re=(getattr(base,n) for n in ('s','h','d','change','subprocess','hashlib','re'))
s=change(s,"import {caracter} from './caracter.js'","import {caracter} from './caracter.js'\nimport {equipar,acciones,ajustes} from './equipo.js'")
s=change(s,'caracter(cast[1],!nico)','for(const a of cast)caracter(a,!nico)\ncast[0].m.sinCaracter=true;cast[0].m.caracter=0')
s=change(s,'vistas.forEach',"""const equipos=cast.map((a,i)=>equipar(a,i?ajustes[nico?'nico':'oli']:{}))
{
 let pieza=1,accion=0
 const barra=document.createElement('div');barra.id='equipo'
 const grupo=(nombres,usa)=>{
  const g=document.createElement('div')
  nombres.forEach((n,i)=>{
   const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',i===0)
   b.onclick=()=>{usa(i);[...g.children].forEach((o,j)=>o.setAttribute('aria-pressed',j===i));equipos.forEach(e=>e.usar(pieza,accion))}
   g.append(b)
  })
  barra.append(g)
 }
 grupo(['KX-45','VÝPER-9'],i=>pieza=i+1);grupo(acciones,i=>accion=i)
 document.querySelector('#stage').append(barra)
}
vistas.forEach""")
s=change(s,'for(const a of cast){\n const m=a.m','for(const [i,a] of cast.entries()){\n const m=a.m\n equipos[i].preparar(dt)')
s=change(s,'m.head.rotation.y+=m.giroEstudio\n','m.head.rotation.y+=m.giroEstudio\n equipos[i].pose(dt)\n')
# Aire arriba para la barra de acciones.
s=s.replace('[0,3.8,0],8.65,4.35','[0,4.2,0],9.9,4.35')
h=h.replace('href="piel-completa.html#">Piel','href="animacion.html#">Carácter').replace('animacion.html"','equipo.html"').replace('animacion.html?','equipo.html?').replace('<title>Animación','<title>Equipo').replace('Animación</small>','Equipo</small>')
h=re.sub(r'(<i>01</i>\s*)Antes',r'\1Sin adaptar',h)
h=re.sub(r'(<i>02</i>\s*)Con carácter',r'\1Adaptado',h)
h=change(h,'</style>',"""#equipo{position:absolute;left:0;right:0;top:14px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;z-index:3}
#equipo div{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;padding:3px;border-radius:9px;background:#fffc;box-shadow:0 2px 12px #0002}
#equipo button{border:0;border-radius:7px;background:none;color:#26282d;font:600 13px system-ui;padding:9px 12px;cursor:pointer}
#equipo button[aria-pressed=true]{background:#26282d;color:#fff}
</style>""")
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/equipo.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/equipo.js').read_bytes()).hexdigest()[:10]
(d/'web/equipo.html').write_text(re.sub(r'ropa.js\?v=\w+','equipo.js?v='+v,h))
