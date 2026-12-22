from pathlib import Path
import subprocess
subprocess.run(['node_modules/.bin/esbuild','esquina.js','--bundle','--minify','--outfile=dist/esquina.js'],check=True)
dist=Path('dist')
script=(dist/'esquina.js').read_text().replace('</script>',r'<\/script>')
Path('archivo/Santa-Palma-ABC.html').write_text((dist/'esquina.html').read_text().replace('<script src="esquina.js"></script>','<script>'+script+'</script>'))
