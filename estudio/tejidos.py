"""Comparación aislada de materiales sobre la base aprobada 3.3."""
from pelo import s,h,d,change,subprocess,hashlib,re
s=s[:s.index('import {retrato as corte}')]+"""import {retrato as oliTela} from './oli-fundido.js'
import {nicoReal as nicoTela} from './nico-fundido.js'
import {tejidos} from './tejidos.js'
import {coser} from './sisa.js'
$(nico?'#nico':'#oli').setAttribute('aria-current','page')
const crear=nico?nicoTela:oliTela
const cast=[crear(),crear()]
for(const a of cast)tejidos(a,!nico)
coser(cast[1],!nico)
"""+s[s.index('for(const actor of cast)'):]
a=s.index('for(const [i,cy,h,w]')
b=s.index('let pace=',a)
s=s[:a]+"""const centro=nico?4.05:4.24
for(const [i,cy,h,w] of [[0,centro,4.7,4.65],[1,3.8,8.65,4.35],[2,centro,4.45,4.42],[3,centro,4.5,3.45]])presets[i]=[[0,cy,0],[0,cy,0],h,w]
light();focus(0);$('#load').hidden=true
"""+s[b:]
s=change(s,'cam.position.set(13,.3,12)','cam.position.set(4,1,18)')
h=h.replace('pelo.html','tejidos.html').replace('Pelo','Tejidos').replace('los peinados','los tejidos').replace('href="trenzas.html">Trenzas','href="piel.html">Piel').replace('>Nuca<','>Espalda<').replace('>Rostro<','>Cuerpo<').replace('>Detalle<','>Torso<').replace(' Ahora<',' Sisa<')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/tejidos.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/tejidos.js').read_bytes()).hexdigest()[:10]
(d/'web/tejidos.html').write_text(re.sub(r'ropa.js\?v=\w+', 'tejidos.js?v='+v,h))
