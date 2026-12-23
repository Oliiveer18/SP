"""Personalidad de cada uno sobre los materiales aprobados. Solo cambia el movimiento de la derecha."""
import importlib
base=importlib.import_module('piel-completa')
s,h,d,change,subprocess,hashlib,re=(getattr(base,n) for n in ('s','h','d','change','subprocess','hashlib','re'))
s=change(s,"import {piel} from './piel-viva.js'","import {piel} from './piel-viva.js'\nimport {caracter} from './caracter.js'")
s=change(s,'piel(cast[1].root,nico)',"""for(const a of cast)piel(a.root,nico)
caracter(cast[1],!nico)""")
a=s.index(" ?[['Rostro'")
b=s.index('vistas.forEach',a)
s=s[:a]+""" ?[['Frente',[0,3.8,0],8.65,4.35],['Lado',[0,3.8,0],8.65,4.35],['Torso',[0,4.4,0],4.9,3.9],['Detrás',[0,3.8,0],8.65,4.35]]
 :[['Frente',[0,3.8,0],8.65,4.35],['Lado',[0,3.8,0],8.65,4.35],['Torso',[0,4.4,0],4.9,3.9],['Detrás',[0,3.8,0],8.65,4.35]]
"""+s[b:]
s=change(s,'cam.position.set(15,.5,9)','cam.position.set(3,.8,18)')
s=change(s,'cam.position.set(nico?18:-18,1,4)','cam.position.set(-3,1.2,-18)').replace('cam.position.set(15,1,-10)','cam.position.set(-3,1.2,-18)')
s=change(s,'if(k===0)cam.position.set(4,.5,18)','if(k===0)cam.position.set(4,.5,18)\n if(k===1)cam.position.set(18,.8,3)')
# Arrancar y parar en bucle, para ver cómo se asienta el cuerpo.
s=change(s,"select('#pasos',0)","{const extra=document.querySelector('#pasos button').cloneNode(true);extra.textContent='Arrancar y parar';document.querySelector('#pasos').append(extra)}\nselect('#pasos',0)")
s=change(s,'pace===3?0:pace,time','pace===4?(time%5.2<2.7?1:0):pace===3?0:pace,time')
h=h.replace('href="tatuajes.html#">Tinta','href="piel-completa.html#">Piel').replace('piel-completa.html"','animacion.html"').replace('piel-completa.html?','animacion.html?').replace('<title>Piel','<title>Animación').replace('Piel</small>','Animación</small>')
h=re.sub(r'(<i>02</i>\s*)Piel',r'\1Con carácter',h)
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/animacion.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/animacion.js').read_bytes()).hexdigest()[:10]
(d/'web/animacion.html').write_text(re.sub(r'ropa.js\?v=\w+','animacion.js?v='+v,h))
