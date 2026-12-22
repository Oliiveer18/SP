from ropa import d,base,source,edition,bundle,change,h,s,subprocess,hashlib
import re
from pulido import pulido
from identidad import identidad
def face(t,prev=False):
 a=t.index(' let mouth=group(')
 b=t.index('\n',t.index('bake(mouth)',a))
 t=t[:a]+(d/'labios.js').read_text()+t[b:]
 a=t.index(' d.mouth.scale.x=')
 b=t.index('\n',a)
 t=t[:a]+''' const smile=m.gesto===1?1:m.gesto===2?0:q.smile
 const tension=m.gesto===2?1:m.gesto===1?0:move*.64
 if(m.gesto===3)for(const {iris} of d.eyes)iris.position.y=-.018
 d.lips.morphTargetInfluences[0]=smile
 d.lips.morphTargetInfluences[1]=tension
 for(const {brow,s} of d.brows){
  brow.position.y=.518+.011*s*smile-.009*tension-.005*blink
  brow.rotation.z=s*(.008+.105*tension)+.037*smile
 }
 for(const {eye} of d.eyes)eye.scale.y=(oli?.81:.80)*(1-.96*blink)*(1-.09*smile-.15*tension)
 '''+t[b:]
 t=change(t,'const smile=m.gesto===1?1:m.gesto===2?0:q.smile',"""const aimSmile=m.gesto===1?1:m.gesto===2?0:q.smile
 d.expression=follow(d.expression??aimSmile,aimSmile,oli?10:12)
 const smile=d.expression""")
 t=change(t,'const tension=m.gesto===2?1:m.gesto===1?0:move*.64',"""const aimTension=m.gesto===2?1:m.gesto===1?0:move*.64
 d.focused=follow(d.focused??aimTension,aimTension,13)
 const tension=d.focused""")
 t=change(t,'(1-.96*blink)*(1-.09*smile-.15*tension)','(1-.96*blink)*(1-.115*smile-.15*tension)')
 t=change(t,'let blink=Math.exp(-(((clock-q.blink)/.068)**2))','let blink=Math.exp(-(((clock-q.blink)/(clock<q.blink?.047:.084))**2))')
 t=change(t,'(id?tan:0xb96339)','tan')
 t=change(t,'.026,.021,.023,tan)', '.023,.018,.021,tan)')
 t=change(t,'.012,.006,.007,deep)', '.010,.0045,.006,deep)')
 t=change(t,'const smile=d.expression','const attention=Math.max(0,Math.sin(clock*1.38+.7))**8*rest\n const smile=d.expression*(m.gesto===1?1:oli?.65:.38)\n const lift=attention*(1-(m.gesto===2?1:0))')
 t=change(t,'.518+.011*s*smile','(oli?.516:.513)+lift*(s===1?.006:.002)+.009*s*smile')
 t=change(t,'s*(.008+.105*tension)','s*((oli?.02:.061)+.089*tension)')
 t=change(t,'bake(brow);','brow.scale.y*=oli?.82:.94;bake(brow);')
 t=change(t,'for(const {eye} of d.eyes)eye.scale.y=(oli?.81:.80)*(1-.96*blink)*(1-.115*smile-.15*tension)',"""for(const {eye,iris,upper,lower,s} of d.eyes){
  const open=1-.96*blink
  eye.scale.y=(oli?.78:.75)*open*(1-.105*smile-.13*tension+.026*lift)
  iris.position.x+=rest*(.0014*Math.sin(clock*2.7)-s*.001)
  iris.position.y+=.0018*lift
  upper.rotation.x+=open*(.06*tension-.04*lift)
  lower.rotation.x-=open*.09*smile
 }""")
 t=change(t,'.28*a**4','.55*a**4')
 t=pulido(t,change)
 if 'const frame=group(g,s*.171' in t:
  t=change(t,'export function retrato(){','export function retrato(gafas=true){')
  t=change(t,'...profiles[0],tan:', '...profiles[0],gafas,tan:')
  t=change(t,'const frame=group(g,s*.171','if(look.gafas){const frame=group(g,s*.171')
  t=change(t,'const palette=s>0?', '}const palette=s>0?')
  t=change(t,'for(const y of [.458,.517])','if(look.gafas)for(const y of [.458,.517])')
 es_oli='const frame=group(g,s*.171' in t
 if not prev or es_oli: t=identidad(t,change)
 if es_oli and not prev:
  # Conservar pupila, reflejos, párpados y pelo de la versión aprobada.
  t=change(t,'[0x784023,0x523726','[0x60341f,0x523726')
  t=change(t,'i%2?0xa35b2d:0x502e20','i%2?0x854a27:0x44261c')
  t=change(t,'],night,22)','],0x302425,22)')
 return t.replace('0xfff2dc)','0xf5e7d8)')
for prev in (True,False):
 tag='anterior-' if prev else ''
 bundle(face(edition(base,True,True,True),prev),'estudio/cara-'+tag+'oli.js')
 bundle(face(edition(source,False),prev)+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}','estudio/cara-'+tag+'nico.js')
h=h.replace('ropa.html','rostros.html').replace('Taller de ropa','Rostros').replace('ropa original y la nueva','expresión anterior y la nueva')
for x,y in [('Piernas','Rostro'),('Torso','Labios'),('Espalda','Perfil'),('Reposo','Natural'),('Caminar','Sonrisa'),('Correr','Serio')]:
 h=h.replace('>'+x+'<','>'+y+'<')
s=s.replace("from './ropa-anterior.js'","from './cara-anterior-oli.js'").replace("sudadera} from './ropa-oli.js'","sudadera} from './cara-oli.js'").replace("chaqueta} from './ropa-nico.js'","chaqueta} from './cara-nico.js'")
s="import {nicoReal as aprobado} from './cara-anterior-nico.js'\n"+s.replace('[nicoReal(),chaqueta()]','[aprobado(),chaqueta()]')
h=h.replace('<a id="nico"', '<a id="gafas" href="rostros.html?gafas">Gafas</a><a id="nico"').replace('</style>', '@media(max-width:760px){.actor a{padding:9px 8px}}</style>')
s=change(s,"$(nico?'#nico':'#oli')","""const lentes=!nico&&new URLSearchParams(location.search).has('gafas')
if(lentes){
 const labels=document.querySelectorAll('#names h2')
 labels[0].lastChild.textContent=' Con gafas'
 labels[1].lastChild.textContent=' Sin gafas'
}
$(nico?'#nico':lentes?'#gafas':'#oli')""")
s=change(s,'[anterior(),sudadera()]','lentes?[sudadera(),sudadera(false)]:[anterior(),sudadera()]')
h=h.replace('<a id="gafas"', '<a id="dupla" href="rostros.html?dupla">Ambos</a><a id="gafas"').replace('</style>', '@media(max-width:850px){.actor a{padding:7px 8px}#pasos button{padding:0 6px}}@media(max-width:560px){.actor a{font-size:12px;padding:7px 5px}}</style>')
s=change(s,'const lentes=',"const dupla=new URLSearchParams(location.search).has('dupla')\nconst lentes=")
s=change(s,'if(lentes){',"""if(dupla){
 const labels=document.querySelectorAll('#names h2')
 labels[0].lastChild.textContent=' Oli'
 labels[1].lastChild.textContent=' Nico'
}
if(lentes){""")
s=change(s,"$(nico?'#nico':lentes", "$(dupla?'#dupla':nico?'#nico':lentes")
s=change(s,'const cast=nico?', 'const cast=dupla?[sudadera(false),chaqueta()]:nico?')
s=change(s,'cast.forEach(a=>{','cast.forEach((a,i)=>{const esNico=nico||(dupla&&i===1)')
s=change(s,'if(nico){','if(esNico){').replace('nico?1.26:1.32','esNico?1.26:1.32').replace("prepare(group,nico?", "prepare(group,esNico?")
s=change(s,'group.add(a.root);','group.add(a.root);if(dupla&&i===1)a.root.position.y+=.30;')
s=change(s,'[anterior(),sudadera()]','[anterior(false),sudadera(false)]')
h=h.replace('>Nico</a>', '>Nico</a><a href="trenzas.html">Trenzas</a>').replace('</style>', '@media(max-width:1050px){.actor a{padding:8px 7px}}@media(max-width:560px){header .brand{display:none}.actor a{padding:8px 4px}}</style>')
h=h.replace('>Serio</button>', '>Serio</button><button>Abajo</button>')
a=s.index('for(const [i,y,h,w]')
b=s.index('let pace=',a)
s=s[:a]+"""const y=nico?6.18:6.48
for(const [i,cy,h,w] of [[0,3.8,8.5,3.65],[1,y-.16,3.37,2.58],[2,y-.41,1.25,1.34],[3,y-.21,3.48,2.58]])presets[i]=[[0,cy,0],[0,cy,0],h,w]
light();focus(1);$('#load').hidden=true
"""+s[b:]
s=s.replace('cam.position.set(-2,.4,-18)','cam.position.set(17,.2,6)').replace('for(const a of cast)a.pose(dt,pace,time)','for(const a of cast){a.m.gesto=pace;a.pose(dt,0,time)}')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/rostros.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/rostros.js').read_bytes()).hexdigest()[:10]
(d/'web/rostros.html').write_text(re.sub(r'ropa.js\?v=\w+', 'rostros.js?v='+v,h))
