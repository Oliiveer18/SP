from modelo13 import *
base=Path('reparto.js').read_text()
studioSource=base[:base.index('const cast=[]')].replace('/* MODELO */',nico).replace('/* LUZ */',block('function studioLight()', 'const cloth=')).replace('root:m.pivot,equip:gear.apply','root:m.pivot,m,equip:gear.apply')
from sonidos import banco
source=studioSource+Path('visor.js').read_text().replace('/* AUDIO */',banco())
subprocess.run(['node_modules/.bin/esbuild','--loader=js','--bundle','--minify','--outfile=dist/visor.js'],input=source.encode(),check=True)
script=Path('dist/visor.js').read_text().replace('</script>',r'<\/script>')
html=Path('dist/arsenal.html').read_text()
import hashlib,re
tag='<script src="visor.js"></script>'
html=re.sub(r'<script src="visor\.js(?:\?v=[a-f0-9]+)?"></script>',tag,html)
version=hashlib.sha256(script.encode()).hexdigest()[:12]
Path('dist/arsenal.html').write_text(html.replace(tag,'<script src="visor.js?v='+version+'"></script>'))
Path('Arsenal.html').write_text(html.replace('<script src="visor.js"></script>','<script>'+script+'</script>'))
