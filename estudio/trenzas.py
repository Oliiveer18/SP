from rostros import face,edition,base,bundle,d,h,s,subprocess,hashlib,re,change
t=face(edition(base,True,True,True))
a=t.index('   d.braids.push')
b=t.index('   bake(strand)',a)+len('   bake(strand)')
t=t[:a]+(d/'trenzado.js').read_text()+t[b:]
a=t.index(' for(const {strand,j,s} of d.braids)')
b=t.index(' for(let e of d.rings)',a)
motion=(d/'balanceo.js').read_text()
t=t[:a]+t[b:]
# Calcular la inercia después del giro de reposo.
i=t.index('\n',t.index('head.rotation.y+=glance'))
t=t[:i]+'\n'+motion+t[i:]
bundle(t,'estudio/oli-trenzas.js')
h=h[:h.index('<div class="actor">')]+'''<div class="actor"><a aria-current="page">Trenzas</a><a href="pelo.html">Pelo</a><a href="rostros.html?gafas">Rostros</a></div>
'''+h[h.index('<button id="light"'):]
h=h.replace('Santa Palma<br>Rostros','Santa Palma<br>Oli').replace('Rostros ·','Trenzas ·').replace('expresión anterior y la nueva','trenza anterior y la nueva')
for x,y in [('Natural','Reposo'),('Sonrisa','Caminar'),('Serio','Correr'),('Abajo','Girar'),('Labios','Detalle')]:
 h=h.replace('>'+x+'<','>'+y+'<')
s=s[:s.index('const dupla=')]+"""const cast=[original(),nuevo()]
for(const actor of cast){
 actor.pose(.016,0,0)
 const group=new T.Group()
 actor.root.scale.multiplyScalar(1.32)
 group.add(actor.root)
 groups.push(prepare(group,'rosa'))
}
"""+s[s.index('const y=nico?'):]
s=s.replace('const y=nico?6.18:6.48','const y=6.48').replace('[2,y-.41,1.25,1.34]','[2,y-.14,1.98,1.93]').replace('if(k===3){if(location.hash','if(k===2)cam.position.set(13,.3,12);if(k===3){if(location.hash')
s=change(s,'for(const a of cast){a.m.gesto=pace;a.pose(dt,0,time)}',"""for(const a of cast){
 const m=a.m
 m.giroEstudio=T.MathUtils.lerp(m.giroEstudio||0,pace===3?.79*Math.sin(time*2.5):0,1-Math.exp(-dt*10))
 a.pose(dt,pace===3?0:pace,time)
 m.head.rotation.y+=m.giroEstudio
}""")
s="import {retrato as original} from './cara-oli.js'\nimport {retrato as nuevo} from './oli-trenzas.js'\n"+s
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/trenzas.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/trenzas.js').read_bytes()).hexdigest()[:10]
(d/'web/trenzas.html').write_text(re.sub(r'ropa.js\?v=\w+', 'trenzas.js?v='+v,h))
