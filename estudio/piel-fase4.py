"""Desde la raíz, python3 estudio/piel-fase4.py regenera la comparativa de materiales."""
from pelo import s,h,d,change,subprocess,hashlib,re
s=s[:s.index('import {retrato as corte}')]+"""import {retrato as oliPiel} from './oli-fundido.js'
import {nicoReal as nicoPiel} from './nico-fundido.js'
import {piel} from './piel-volumen.js'
$(nico?'#nico':'#oli').setAttribute('aria-current','page')
const crear=nico?nicoPiel:oliPiel
const cast=[crear(),crear()]
piel(cast[1].root,nico)
"""+s[s.index('for(const actor of cast)'):]
s=change(s,'light();focus(3)','light();focus(2)')
s=change(s,'cam.position.set(13,.3,12)','cam.position.set(7,.25,17)')
s=change(s,'y+.27,2.26,2.12','y+.025,2.78,2.18')
h=h.replace(' Ahora<',' Volumen<').replace('pelo.html','piel.html').replace('Pelo','Piel').replace('los peinados','la piel').replace('href="trenzas.html">Trenzas','href="pelo.html">Pelo')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/piel.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/piel.js').read_bytes()).hexdigest()[:10]
(d/'web/piel.html').write_text(re.sub(r'ropa.js\?v=\w+', 'piel.js?v='+v,h))
