from modelo13 import *
base=Path('reparto.js').read_text()
profiles=base[base.index('const sharedCloth'):base.index('const cast=[]')]
profiles=profiles.replace('gear.apply(outfits[id])','''const rings={}
 const finger=m.limbs[1].digits.fingers[2].finger
 for(const code of ['sello','onix']){
  const ring=group(finger,0,-.045,0);parent=ring
  hoop(0,0,0,.052,.014,code==='sello'?gold:0xc1cccd).rotation.x=pi/2
  B(.054,0,0,.024,.072,.077,code==='sello'?gold:ink,.009)
  B(.071,0,0,.013,.046,.048,code==='sello'?burnt:0x42c7a6,.004).rotation.x=.78
  bake(ring);rings[code]=ring
 }
 m.body.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.map;o.receiveShadow=true}})
 m.pivot.scale.multiplyScalar(.32)''').replace('m.pivot.scale.y=[','m.pivot.scale.y=.32*[').replace('m.head.scale.y/=m.pivot.scale.y','m.head.scale.y/=(m.pivot.scale.y/.32)')
profiles=profiles.replace('root:m.pivot,equip:gear.apply','''root:m.pivot,m,equip(ids){gear.apply(ids);for(const [id,r] of Object.entries(rings))r.visible=ids.includes(id)}''').replace('  locomotion(m);','  locomotion(m);').replace('  }\n }}\n}', '  }\n  return (id?g.velocity:avanceOblicuo(g,Math.sin(m.direction),1+.013*sin(t*1.72+id))) *.32\n }}\n}')
from sonidos import banco
# El paso se expresa en el sistema local del cuerpo, también al retroceder.
profiles=profiles.replace('pose(dt,want,t){','pose(dt,want,t,direction=0){').replace('  locomotion(m);','  const diff=direction-(m.direction||0);m.direction=(m.direction||0)+Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*21));m.stepPhase=phase;locomotion(m);')
def movimiento(nico):
    nico=nico.replace(' const {hips,head,torso,limbs}=m,g=gait(speed)', ' const lateral=Math.sin(m.direction),forward=Math.cos(m.direction)\n const {hips,head,torso,limbs}=m,g=gait(speed)')
    nico=nico.replace('const {pitch,air,z}=track','const {air,z}=track,pitch=track.pitch*forward')
    nico=nico.replace('localAnkle.set(x,sole+air,z+.041*s*rest)','localAnkle.set(x+s*.355*w*lateral*lateral+apoyoLateral(p,g)*lateral,sole+air,z*forward*(1-.55*lateral*lateral)+.041*s*rest)').replace('euler.set(pitch,footYaw,0','euler.set(pitch,footYaw+lateral*.28,0')
    # Bajar la pelvis antes de resolver las rodillas y los tobillos.
    assert 'pelvis(cycle,g)+.005' in nico
    nico=nico.replace('pelvis(cycle,g)+.005*breathe*rest,0)', 'pelvis(cycle,g)+.005*breathe*rest-.22*w*lateral*lateral-.79*(m.duck||0),-.23*(m.duck||0))').replace('const lean=w*mix','const lean=.29*(m.duck||0)+w*mix')
    return nico
import sys;sys.path.insert(0,'estudio')
import personajes
personajes.generar(movimiento)
actores=profiles.replace('/* MODELO */',movimiento(nico))
source=Path('barrio.js').read_text().replace('/* BANCO */',banco()).replace('/* ACTORES */',actores)
subprocess.run(['node_modules/.bin/esbuild','--loader=js','--bundle','--minify','--outfile=dist/barrio.js'],input=source.encode(),check=True)
script=Path('dist/barrio.js').read_text().replace('</script>',r'<\/script>')
html=Path('dist/barrio.html').read_text()
import re
html=re.sub(r'<script src="barrio\.js\?v=[a-f0-9]+">','<script src="barrio.js">',html)
html=html[:html.index('<style>\n[hidden]')]+Path('hud.html').read_text()+html[html.index('<script src="barrio.js">'):]
Path('dist/barrio.html').write_text(html)
import hashlib,re
tag='<script src="barrio.js"></script>'
html=re.sub(r'<script src="barrio\.js(?:\?v=[a-f0-9]+)?"></script>',tag,html)
version=hashlib.sha256(script.encode()).hexdigest()[:12]
Path('dist/barrio.html').write_text(html.replace(tag,'<script src="barrio.js?v='+version+'"></script>'))
Path('Jugar.html').write_text(html.replace('href="arsenal.html"','href="Arsenal.html"').replace('<script src="barrio.js"></script>','<script>'+script+'</script>'))

practice=html.replace('<html lang="es">','<html lang="es" data-practica>').replace('<title>La 13','<title>Práctica · La 13').replace(tag,Path('practica-ui.html').read_text()+tag)
# Sectores de la ciudad, junto a la página.
import shutil
subprocess.run(['node','ciudad/generar.mjs'],check=True)
Path('dist/ciudad/sectores').mkdir(parents=True,exist_ok=True)
for f in Path('dist/ciudad/sectores').glob('*.json'):f.unlink()
for f in Path('ciudad/sectores').glob('*.json'):shutil.copy(f,'dist/ciudad/sectores')
shutil.copy('ciudad/indice.json','dist/ciudad')
Path('dist/practica.html').write_text(practice.replace(tag,'<script src="barrio.js?v='+version+'"></script>'))
Path('Practica.html').write_text(practice.replace('href="arsenal.html"','href="Arsenal.html"').replace(tag,'<script>'+script+'</script>'))

# Laboratorio independiente, sin cambios de luz en la partida.
lab=source+'\n'+Path('tejidos-lab.js').read_text()+'\n'+Path('luz-lab.js').read_text()
subprocess.run(['node_modules/.bin/esbuild','--loader=js','--bundle','--minify','--outfile=dist/luz.js'],input=lab.encode(),check=True)
code=Path('dist/luz.js').read_text().replace('</script>',r'<\/script>')
panel=practice.replace(tag,Path('luz-lab.html').read_text()+tag).replace('Práctica · La 13','Luz · La 13')
Path('dist/luz.html').write_text(panel.replace(tag,'<script src="luz.js?v='+hashlib.sha256(code.encode()).hexdigest()[:12]+'"></script>'))
Path('Luz.html').write_text(panel.replace(tag,'<script>'+code+'</script>'))
