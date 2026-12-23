"""Piel definitiva sobre el conjunto aprobado, con ropa, oro, cristales y tatuajes."""
from tatuajes import s,h,d,change,subprocess,hashlib,re
s=change(s,"import {tatuajes} from './tatuajes.js'","import {tatuajes} from './tatuajes.js'\nimport {piel} from './piel-volumen.js'")
# Ambos lados llevan el mismo conjunto aprobado. Solo cambia la piel de la derecha.
s=change(s,"""tatuajes(cast[0],!nico,true)
tatuajes(cast[1],!nico)""","""for(const a of cast)tatuajes(a,!nico)
piel(cast[1].root,nico)""")
s=change(s,'const cast=nico?[crear(),crear()]:[crear(true,1),crear()]','const cast=[crear(),crear()]')
a=s.index(" ?[['Pantera'")
b=s.index('vistas.forEach',a)
s=s[:a]+""" ?[['Rostro',[0,6.2,0],2.7,2.1],['Cuerpo',[0,3.8,0],8.65,4.35],['Perfil',[0,6.2,0],2.7,2.1],['Brazo',[1.05,3.2,0],1.9,1.6]]
 :[['Rostro',[0,6.35,0],2.7,2.1],['Cuerpo',[0,3.8,0],8.65,4.35],['Perfil',[0,6.35,0],2.7,2.1],['Brazo',[-1.2,3.05,.17],1.9,1.6]]
"""+s[b:]
s=change(s,'cam.position.set(nico?18:-18,1,3)','cam.position.set(4,.5,18)')
s=change(s,'cam.position.set(12,1,13)','cam.position.set(15,.5,9)')
s=change(s,'cam.position.set(-18,1,4)','cam.position.set(nico?18:-18,1,4)')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/piel-completa.js'],cwd=d,input=s.encode(),check=True)
h=h.replace('href="piel.html">Piel','href="tatuajes.html#">Tinta').replace('tatuajes.html"','piel-completa.html"').replace('tatuajes.html?','piel-completa.html?').replace('Tatuajes','Piel').replace('los tatuajes','la piel')
v=hashlib.sha256((d/'web/piel-completa.js').read_bytes()).hexdigest()[:10]
(d/'web/piel-completa.html').write_text(re.sub(r'ropa.js\?v=\w+','piel-completa.js?v='+v,h))
