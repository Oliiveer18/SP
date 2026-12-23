"""Comparativa de oro y joyería sobre la fase 4.2 aprobada."""
from tejidos import s,h,d,change,subprocess,hashlib,re
s=change(s,"import {coser} from './sisa.js'","import {coser} from './sisa.js'\nimport {oro} from './oro.js'")
s=change(s,'coser(cast[1],!nico)','for(const a of cast)coser(a,!nico)\noro(cast[1])')
a=s.index('const centro=nico')
b=s.index('light();focus(0)',a)
s=s[:a]+"""// Encuadres sobre las piezas. El segundo conserva el cuerpo entero.
const vistas=nico
 ?[['Cadena',[0,4.72,0],1.62,1.3],['Cuerpo',[0,3.8,0],8.65,4.35],['Pendiente',[.86,5.8,0],.95,.8],['Reloj',[-1.15,2.95,.1],1.05,.95]]
 :[['Gafas',[0,6.62,0],1.75,2.1],['Cuerpo',[0,3.8,0],8.65,4.35],['Bolso',[.8,3.25,0],1.15,1],['Patilla',[0,6.6,.3],1.6,1.6]]
vistas.forEach(([nombre,c,h,w],i)=>{presets[i]=[c,c,h,w];document.querySelectorAll('nav button')[i].textContent=nombre})
"""+s[b:]
s=change(s,'cam.position.set(0,.1,-18)','cam.position.set(1,1.5,18)')
s=change(s,'cam.position.set(18,.4,2)','if(new URLSearchParams(location.search).has("nico"))cam.position.set(-14,2,10);else cam.position.set(18,1,4)')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/oro.js'],cwd=d,input=s.encode(),check=True)
h=h.replace('tejidos.html','oro.html').replace('Tejidos','Oro').replace('los tejidos','el oro y las joyas').replace(' Sisa<',' Oro<')
v=hashlib.sha256((d/'web/oro.js').read_bytes()).hexdigest()[:10]
(d/'web/oro.html').write_text(re.sub(r'ropa.js\?v=\w+','oro.js?v='+v,h))
