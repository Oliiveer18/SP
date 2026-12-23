"""Comparativa de cristales sobre el oro aprobado de la fase 4.3."""
from oro import s,h,d,change,subprocess,hashlib,re
s=change(s,"import {oro} from './oro.js'","import {oro} from './oro.js'\nimport {cristales} from './cristales.js'")
s=change(s,'oro(cast[1])','for(const a of cast)oro(a)\ncristales(cast[1])')
a=s.index(" ?[['Cadena'")
b=s.index('vistas.forEach',a)
s=s[:a]+""" ?[['Medalla',[0,4.4,0],.95,.85],['Cuerpo',[0,3.8,0],8.65,4.35],['Torso',[0,4.5,0],2.8,2.5],['Reloj',[-1.17,2.93,.1],.72,.66]]
 :[['Gafas',[0,6.62,0],1.75,2.1],['Cuerpo',[0,3.8,0],8.65,4.35],['Lente',[.42,6.6,0],.8,.8],['Patilla',[0,6.6,.3],1.6,1.6]]
"""+s[b:]
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/cristales.js'],cwd=d,input=s.encode(),check=True)
h=h.replace('oro.html','cristales.html').replace('Oro','Cristales').replace('el oro y las joyas','los cristales')
v=hashlib.sha256((d/'web/cristales.js').read_bytes()).hexdigest()[:10]
(d/'web/cristales.html').write_text(re.sub(r'ropa.js\?v=\w+','cristales.js?v='+v,h))
