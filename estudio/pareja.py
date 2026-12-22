from pathlib import Path
import subprocess,sys
sys.path.insert(0,str(Path.cwd()))
from modelo13 import nico
d=Path('estudio')
def replace(start,end,new):
 global nico
 i=nico.index(start);j=nico.index(end,i);nico=nico[:i]+new+nico[j:]
replace(' loft([[1.43,.625',' // Chaqueta de béisbol.', ' unirCuello(head,torso)\n')
nico=nico.replace('function nicoFace(g){',(d/'cuello.js').read_text()+'\nfunction nicoFace(g){')
nico=nico.replace(' let v=faceMesh.geometry.attributes.position',""" g.remove(faceMesh)
 g.userData.superficie=faceMesh.geometry
 let v=faceMesh.geometry.attributes.position
 for(let row=0;row<3;row++)for(let j=0;j<64;j++){
  const t=j*pi/32,x=Math.cos(t),z=Math.sin(t),back=1-z
  const w=[.181,.199,.242][row],h=[.004,.018,.055][row]
  const depth=[.185,.219,.262][row]
  const f=a=>Math.sign(a)*Math.abs(a)**(.99-.10*row)
  v.setXYZ(row*64+j,w*f(x),h+back*[.015,.014,.009][row],depth*f(z)+[.018,.046,.054][row])
 }""")
original=nico
i=nico.index("  if(id===0&&s>0){let earring");nico=nico[:i]+nico[nico.index("\n",nico.index("  else if(id===0)S(-.412",i))+1:]
nico=nico.replace('  finishGeometry(geo,hex,kind,g)', '''  finishGeometry(geo,hex,kind,g)
  if(m.userData.fadeColors)geo.attributes.color.array.set(m.userData.fadeColors)''')
parts=(d/'retrato13.js').read_text()
hair,other=parts.split('// Torso');coat,other=other.split('// Manga');arm,foot=other.split('// Calzado')
replace(' // Casquete continuo',' bake(g)\n}\n\nfunction makeHand',hair)
replace(' // Chaqueta de béisbol.',' parent=hips;loft',nico[nico.index(' loft([[-.026,.659'):nico.index(" refine(torso,'jacket')")]*0+coat)
replace(' parent=arm\n\n if(id===2)', ' jointSurface(arm,fore,',' parent=arm\n'+arm)
replace(' let pouch=group(thigh','jointSurface(thigh,knee,[[-1.697',""" const pouch=group(thigh)
 parent=knee;band(-.696,.268,.268,.139,burnt,-.036);bake(knee)
""")
nico=nico.replace(' sneaker(foot,s)',foot).replace('function'+foot,'function sneaker(foot,s)')
nico=nico.replace('if(!id)tapered([[s*.005','if(false)tapered([[s*.005').replace('if(id<2)for(let i=0;i<5','if(false)for(let i=0;i<5').replace('j<(id===0?390:390*look.beard)','j<0').replace('H*look.jaw,H,H','H*look.jaw,H*1.04,H')
anchor=' const digits=makeHand(hand,s)'
nico=nico.replace(anchor,anchor+'\n'+(d/'muneca.js').read_text()+(d/'tatuaje.js').read_text())
nico=nico.replace(' for(let e of d.rings)',""" for(const {strand,j,s} of d.braids){
  strand.rotation.x=.07*move*Math.sin(phase-.19*j)+.019*Math.sin(clock*2+j)
  strand.rotation.z=s*.054*move*Math.cos(phase-.16*j)
 }
 for(let e of d.rings)""")
base=Path('reparto.js').read_text().split('const cast=[]')[0]
base=base[:base.index('const canvas=')]+base[base.index('const sharedCloth='):]
template=base
base=base.replace('/* MODELO */',nico).replace('root:m.pivot,equip','root:m.pivot,m,equip')
base+="""
const outfits=[['','']]
export function retrato(){
 const actor=create({...profiles[0],tan:0xd38c60,tomato:0xc96072,burnt:0xa0445b,pants:0xb95568,beard:0,jaw:.932,width:.946,pace:.964},0)
 return actor
}
"""
def bundle(src,out,dir='.'):
 subprocess.run([str(Path('node_modules/.bin/esbuild').absolute()),'--loader=js','--bundle','--external:three','--format=esm','--outfile='+out],cwd=dir,input=src.encode(),check=True)
base="import {crearTinta,catalogo as catalogoTinta} from './estudio/web/tatuajes/catalogo.js'\n"+base
bundle(base,'estudio/actor-rosa.js')
original=original.replace(anchor,anchor+'\n'+(d/'muneca.js').read_text())
source=template.replace('/* MODELO */',original).replace('root:m.pivot,equip','root:m.pivot,m,equip')
bundle(source+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}','estudio/actor-nico.js')
html=(d/'web/index.html').read_text().replace('Retrato','Tú').replace('./visor.js','./duo.js')
html=html[:html.index('<footer>')]+'<footer>'+html[html.index('<nav aria-label='):html.index('<button>Mano')]+'''<button>Tatuaje</button></nav>
<div id="pasos"><button>Reposo</button><button aria-pressed="true">Caminar</button><button>Correr</button></div><button hidden id="sleeve"></button>
'''+html[html.index('<section>'):]
html=html.replace('<div id="split">','<aside id="tintas" hidden><button aria-pressed="true">Tinta nueva</button><button>Antes</button></aside><div id="split">').replace('<aside aria-label="Personajes">','<aside id="personajes" aria-label="Personajes">').replace('</style>','#tintas{position:absolute;top:8px;left:8px;white-space:nowrap;background:#f7f5f0ec;color:#222;z-index:3}@media(max-width:540px){#tintas{top:auto;bottom:8px;left:6px;flex-direction:column}}#tintas[hidden]{display:none}</style>')
(d/'web/duo.html').write_text(html.replace('</style>','#pasos{display:flex;gap:3px}#sleeve{display:none}</style>'))
s=(d/'visor.js').read_text().split('Promise.all((faces?')[0]
s=s[:s.index('function sleeve')]+ 'function sleeve(){}\n'+s[s.index('function spin'):]
s=s.replace('[[0,7.01,0],[0,7.08,0],2.08,1.52]','[[0,6.53,0],[0,6.53,0],3.05,2.52]').replace('[[0,5.25,0],[0,5.25,0],3.72,3.28]','[[0,4.52,.42],[0,4.52,.42],3.1,3.45]').replace('if(on){last=performance.now();anim=requestAnimationFrame(loop)}','').replace('key.shadow.autoUpdate=false','key.shadow.autoUpdate=true').replace('faces?1024:2048','1024')
s=s.replace('[[0,4.52,.42],[0,4.52,.42],3.1,3.45]', '[[0,4.63,.32],[0,4.63,.32],3.85,3.48]')
s=s.replace('if(k===4 && view!==2)sleeve(true)', '''if(k===3){pace=0;select('#pasos',0)}''').replace(' control.target.set(0,0,0);',' if(k===3)cam.position.set(18,1,3);control.target.set(0,0,0);').replace(' view=k;select',' view=k;select')
s=s.replace("aside button","#personajes button").replace("select('aside',k)","select('#personajes',k)").replace("frame=k;","frame=k;$('#tintas').hidden=k!==3;")
s+="""
import {aplicarPantera} from './web/tatuajes/pantera.js'
import {retrato} from './actor-rosa.js'
import {nicoReal} from './actor-nico.js'
const cast=[retrato(),nicoReal()]
cast.forEach((a,i)=>{a.pose(.016,0,0);const group=new T.Group();a.root.scale.multiplyScalar(i?1.26:1.32);group.add(a.root);groups.push(prepare(group,i?'nico':'rosa'))})
light();focus(0);$('#load').hidden=true
presets[3]=[[1.54,3.18,.34],[0,0,0],2.08,1.2]
const arms=cast.map(actor=>actor.m.limbs.find(l=>l.s===1))
aplicarPantera(T,arms[1].arm,arms[1].hand)
const wrist=arms[0].hand
document.querySelectorAll('#tintas button').forEach((el,i)=>el.onclick=()=>{wrist.userData.elegirTinta(i===1);arms[1].arm.userData.tintaNico(!i);select('#tintas',i)})
const center=new T.Vector3()
let pace=1,prev=performance.now(),time=0
document.querySelectorAll('#pasos button').forEach((el,i)=>el.onclick=()=>{pace=i;select('#pasos',i)})
function animate(now){
 const dt=Math.max(0,Math.min(.05,(now-prev)/1000));prev=now;time+=dt
 for(const a of cast)a.pose(dt,pace,time)
 if(frame===3)for(const [i,{hand:wrist}] of arms.entries()){
  center.set(0,.196,0)
  for(let o=wrist;o&&o!==groups[i].model;o=o.parent){o.updateMatrix();center.applyMatrix4(o.matrix)}
  center.toArray(presets[3][i])
 }
 if(control.autoRotate)control.update(dt);else draw()
 requestAnimationFrame(animate)
}
if(location.hash==='#tatuaje'){mode(0);focus(3)}
if(location.hash==='#tatuajes')focus(3)
requestAnimationFrame(animate)
"""
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/duo.js'],cwd=d,input=s.encode(),check=True)

import hashlib
version=hashlib.sha256((d/'web/duo.js').read_bytes()).hexdigest()[:12]
target=d/'web/duo.html'
target.write_text(target.read_text().replace('<script type="module" src="./duo.js"></script>', '''<script type="module">
import('./duo.js?v='''+version+"""').catch(error=>{
 const status=document.querySelector('#load')
 status.hidden=false
 status.textContent='Error al iniciar el visor · '+error.message
 console.error(error)
})
</script>"""))
