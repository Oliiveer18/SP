from modelo13 import *
source=Path('reparto.js').read_text().replace('/* MODELO */',nico).replace('/* LUZ */',block('function studioLight()', 'const cloth='))
source="import {separarLibres} from './espacio-corporal.js'\n"+source.replace('  }\n }}\n}', '  }\n  separarLibres(m)\n }}\n}')
subprocess.run(['node_modules/.bin/esbuild','--loader=js','--bundle','--minify','--outfile=dist/reparto.js'],input=source.encode(),check=True)
script=Path('dist/reparto.js').read_text().replace('</script>',r'<\/script>')
Path('Reparto.html').write_text(Path('dist/reparto.html').read_text().replace('<script src="reparto.js"></script>','<script>'+script+'</script>'))
