"""Comparativa de tatuajes sobre los cristales aprobados de la fase 4.4."""
from cristales import s,h,d,change,subprocess,hashlib,re
s=change(s,"import {cristales} from './cristales.js'","import {cristales} from './cristales.js'\nimport {tatuajes} from './tatuajes.js'")
# Antes muestra la propuesta previa. En Nico ambos lados son iguales.
s=change(s,'cristales(cast[1])',"""for(const a of cast)cristales(a)
tatuajes(cast[0],!nico,true)
tatuajes(cast[1],!nico)""")
s=change(s,'const cast=[crear(),crear()]','const cast=nico?[crear(),crear()]:[crear(true,1),crear()]')
a=s.index(" ?[['Medalla'")
b=s.index('vistas.forEach',a)
s=s[:a]+""" ?[['Pantera',[1.05,3.3,0],1.7,1.5],['Cuerpo',[0,3.8,0],8.65,4.35],['Brazo',[.9,3.6,0],3,2.4],['Detrás',[1.05,3.3,0],1.7,1.5]]
 :[['Libertad',[-1.2,3.05,.17],1.9,1.6],['Cuerpo',[0,3.8,0],8.65,4.35],['Cuello',[.25,5.42,.15],.9,.8],['Mano',[-1.2,2.75,.2],.95,.85]]
"""+s[b:]
s=change(s,'cam.position.set(1,1.5,18)','cam.position.set(nico?18:-18,1,3)')
s=change(s,'cam.position.set(18,1,4)','cam.position.set(-18,1,4)')
s=change(s,'cam.position.set(4,1,18)','cam.position.set(12,1,13)')
s=change(s,'cam.position.set(-14,2,10)','cam.position.set(15,1,-10)')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/tatuajes.js'],cwd=d,input=s.encode(),check=True)
h=h.replace('cristales.html','tatuajes.html').replace('Cristales','Tatuajes').replace('los cristales','los tatuajes')
v=hashlib.sha256((d/'web/tatuajes.js').read_bytes()).hexdigest()[:10]
(d/'web/tatuajes.html').write_text(re.sub(r'ropa.js\?v=\w+','tatuajes.js?v='+v,h))
