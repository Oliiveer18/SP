from pathlib import Path
import re
dest=Path('dist/sp')
dest.mkdir(exist_ok=True)
page=Path('Practica.html').read_text()
page=re.sub('<a href="Arsenal.html".*?</a>','',page,count=1)
assert all(x not in page for x in ['tinta.png','/Volumes/','/Users/','IMG_','sourceMappingURL','<script src=','data:image/jpeg'])
(dest/'index.html').write_text(page)
