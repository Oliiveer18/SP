"""Desde raíz: python3 estudio/ropa.py. Pareja regenera los dos actores de referencia."""
from pareja import base,source,s,d,bundle
import hashlib,subprocess
def change(t,before,after):
 if t.count(before)!=1: raise ValueError(before)
 return t.replace(before,after)
def edition(t,oli,acabado=False,corte=False):
 t=change(t,'function loft(rows,c,n=32,pow=.84){','const oli='+str(oli).lower()+'\nfunction loft(rows,c,n=32,pow=.84){')
 t=change(t,"if(kind==='denim')col.multiplyScalar(.94+.075*Math.sin(13*y+3*x))","")
 t=change(t,"folds(source,color===pants?'leg':'arm')","if(color!==tomato)folds(source,color===pants?'leg':'arm')")
 if oli:
  start=t.index(' arm.userData.sleeve=true')
  t=t[:start]+""" if(rolled){band(-.649,.321,.335,.128,burnt);bake(arm)}
 parent=fore
 if(!rolled){
  items.reloj=group(fore)
 """+t[t.index('  band(-.634',start):]
  t=change(t,' S(0,1.533,-.383,.641,.387,.301,tomato)',(d/'capucha.js').read_text())
  # Correa plana entre la espalda y la capucha. Comparte el espacio del torso.
  t=change(t,' cord([[-.59,1.73,-.27],[-.47,1.553,-.677],[-.161,1.085,-.543],[.482,.466,-.439],[.816,.29,-.118],[.753,.304,.344]],.063,vino)',(d/'correa.js').read_text())
  t=change(t,' parent=pull\n B(0,0,0,.432', ''' parent=pull
 // Presilla cosida en el canto del bolso, con paso para la correa.
 B(.197,.034,-.077,.073,.19,.107,vino,.017)
 for(const edge of [-1,1])B(.216,.034+edge*.083,-.085,.033,.018,.099,gold,.007)
 B(.217,.034,-.044,.031,.173,.018,gold,.007)
 B(0,0,0,.432''')
  t=change(t,'  S(s*.127,1.446', '''  thread([[s*.371,.683,.493],[s*.41,.506,.496],[s*.561,.332,.43]],.004,blush,13)
  S(s*.127,1.446''')
 else:
  start=t.index(' loft([[-.624,.296')
  t=t[:start]+t[t.index(' thread([[s*.315',start):]
  start=t.index(' cord([[s*.183,.183')
  t=t[:start]+t[t.index('\n',start):]
  t=change(t,' let thigh=group(hips,s*.411', ''' if(id===0){
   const saved=parent
   jointSurface(arm,fore,[[-.624,.296,.311],[-.565,.315,.336],[-.5,.31,.334],
    [-.424,.322,.343],[-.298,.327,.352],[-.15,.349,.365,0,-s*.014],
    [-.03,.358,.378,0,-s*.048],[.064,.353,.36,0,-s*.092],
    [.134,.329,.328,0,-s*.151],[.181,.285,.289,0,-s*.207],
    [.215,.224,.24,0,-s*.278],[.237,.135,.153,0,-s*.346]],tomato,.05)
   parent=saved
  }
  let thigh=group(hips,s*.411''')
 prefix,t=t.split('function jointSurface(',1)
 t=change(t,'const a=new T.Bone(),b=new T.Bone()',"""const shoulder=color===tomato?new T.Bone():null
 if(shoulder){upper.parent.add(shoulder);shoulder.updateWorldMatrix(true,false)}
 const a=new T.Bone(),b=new T.Bone()""")
 t=change(t,'indices.push(0,1,0,0);weights.push(1-t,t,0,0)',"""const inner=points.getX(i)*Math.sign(upper.position.x)
   const anchor=shoulder?T.MathUtils.smoothstep(points.getY(i)-.41*inner,-.38,.22):0
   indices.push(0,1,shoulder?2:0,0);weights.push(1-t-anchor,t,anchor,0)""")
 t=change(t,'const skeleton=new T.Skeleton([a,b])','const skeleton=new T.Skeleton(shoulder?[a,b,shoulder]:[a,b])')
 t=prefix+'function jointSurface('+t
 if oli:
  t=change(t,' let thigh=group(hips,s*.411', (d/'confeccion.js').read_text()+' let thigh=group(hips,s*.411')
 t=change(t,'shell:.54','shell:oli?.91:.71')
 t=change(t,'denim:.84','denim:oli?.94:.87')
 t=change(t,"let i=4*(y*n+x);u[i]", """if(kind==='shell'||kind==='denim'){
    const knit=oli?Math.sin(a*1.5+Math.cos(b))*Math.sin(b):Math.cos(a+b)*Math.cos(.5*a)
    h=(oli?228:234)+13*knit+noise*(oli?31:22)
   }
   let i=4*(y*n+x);u[i]""")
 if acabado and oli:
  t=change(t,'function swatch(kind){',(d/'algodon.js').read_text()+'function swatch(kind){')
  t=change(t,'h=(oli?228:234)+13*knit+noise*(oli?31:22)', '''const tuft=hilado(x,y,4),marl=hilado(x,y,16)
    h=228+31*noise+24*tuft+9*marl+6*Math.cos(2*a+.6*Math.sin(b)+tuft)''')
  t=change(t,"const f=kind==='skin'?2.9:kind==='denim'?1.45:1.75","const f=kind==='skin'?2.9:kind==='denim'||kind==='shell'?.49:1.75")
  t=change(t,"mat.bumpScale=kind==='skin'?.016:.024","mat.bumpScale=kind==='skin'?.016:kind==='shell'||kind==='denim'?.011:.024")
  t=change(t,'colors.push(col.r,col.g,col.b)', '''if(hex===tomato||hex===pants){
   const smooth=T.MathUtils.smoothstep,abs=Math.abs
   let shade=0
   if(hex===pants){
    shade=.17*smooth(y,-.55,-.12)+.12*smooth(-y,1.44,1.62)
   }else if(g.userData.face!==true&&g.position.y>1.4&&y<.3){
    shade=.17*smooth(-x*Math.sign(g.position.x),.08,.32)*smooth(y,-.72,-.28)
   }else if(y>.08&&y<1.82&&p.count===48*12){
    const front=smooth(z,.19,.45)
    const neck=smooth(y,1.26,1.55)*(1-smooth(abs(x),.31,.68))
    const bag=smooth(x,.26,.56)*(1-smooth(y,.39,.69))
    const side=smooth(abs(x),.54,.87)*smooth(y,.58,1.02)*(1-smooth(y,1.31,1.59))
    shade=.26*neck+.17*side+.2*bag*front+.12*(1-smooth(y,.1,.25))
   }
   col.multiplyScalar(1-shade)
  }
  colors.push(col.r,col.g,col.b)''')
 if oli and corte:
  # Ajuste suave en la sisa. No modificar la cintura, la capucha ni la muñeca.
  t=change(t,'[.66,.814,.489],[1.11,.85,.507],[1.35,.901,.499]', '[.66,.76,.484],[1.11,.796,.502],[1.35,.866,.499]')
  t=change(t,'s*.802,1.528','s*.863,1.528')
  t=change(t,'.168+.019*breathe+.015*w+.04*r','.234+.019*breathe-.014*w+.017*r')
  t=change(t,'band(-.649,.321,.335,.128,burnt)','band(-.649,.278,.295,.12,burnt)')
  t=change(t,'jointSurface(arm,fore,[...lower','const patron=[...lower')
  t=change(t,'],tomato,rolled?.04:.31)',"""]
 const manga=patron.map(([y,w,d,z=0,x=0])=>{
  const ajuste=T.MathUtils.smoothstep(y,-1.42,-.98)*(1-T.MathUtils.smoothstep(y,-.32,.19))
  const hombro=T.MathUtils.smoothstep(y,-.28,.21)
  return [y,w*(1-.15*ajuste-.055*hombro),d*(1-.112*ajuste-.04*hombro),z,x-s*.061*hombro]
 })
 jointSurface(arm,fore,manga,tomato,rolled?.04:.31)""")
  t=change(t,'shade=.17*smooth(-x*Math.sign(g.position.x),.08,.32)*smooth(y,-.72,-.28)','shade=.26*smooth(-x*Math.sign(g.position.x),.015,.29)*smooth(y,-.94,-.35)*(1-smooth(y,-.25,.04))')
  t=change(t,'.17*side','.26*side')
  start=t.index('  thread([[s*.371,.683')
  t=t[:start]+t[t.index('  S(s*.127',start):]
  start=t.index('  cord([[s*.371,.683')
  t=t[:start]+' }\n'+(d/'bolsillo.js').read_text()+t[t.index(' const belt=',start):]
  t=change(t,'band(.008,.796,.499,.17,burnt);','band(.008,.796,.499,.17,burnt);band(.065,.799,.502,.012,0xc76172);')
  t=change(t,'band(-.634,.207,.214,.158,burnt);','band(-.634,.207,.214,.158,burnt);band(-.679,.208,.216,.012,0xd57683);')
  t=change(t,'band(-.649,.278,.295,.12,burnt);','band(-.649,.278,.295,.12,burnt);band(-.678,.28,.297,.012,0xd57683);')
 if not oli:
  t=change(t,'function swatch(kind){',(d/'algodon.js').read_text()+'function swatch(kind){')
  t=change(t,'h=(oli?228:234)+13*knit+noise*(oli?31:22)', '''h=kind==='denim'?228+27*noise+15*Math.cos(a+b)+24*hilado(x,y,4)+10*hilado(x,y,16):235+20*noise+12*hilado(x,y,4)+7*knit''')
  t=change(t,"const f=kind==='skin'?2.9:kind==='denim'?1.45:1.75","const f=kind==='skin'?2.9:kind==='denim'?.52:kind==='shell'?.68:1.75")
  t=change(t,'colors.push(col.r,col.g,col.b)', '''if(hex===pants)col.multiplyScalar(1-.21*T.MathUtils.smoothstep(y,-.54,-.14)-.1*T.MathUtils.smoothstep(-y,1.43,1.63))
  if(hex===tomato&&g.position.y>1.4)col.multiplyScalar(1-.22*T.MathUtils.smoothstep(-x*Math.sign(g.position.x),0,.28)*(1-T.MathUtils.smoothstep(y,-.28,.01)))
  colors.push(col.r,col.g,col.b)''')
 return t
bundle(edition(base,True,True),'estudio/ropa-anterior.js')
bundle(edition(base,True,True,True),'estudio/ropa-oli.js')
bundle(edition(source,False)+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}','estudio/ropa-nico.js')
h=(d/'web/duo.html').read_text()
h=h[:h.index('<aside id="personajes"')]+'''<div class="actor"><a id="oli" href="ropa.html">Oli</a><a id="nico" href="ropa.html?nico">Nico</a></div>
'''+h[h.index('<button id="light"'):]
h=h[:h.index('<aside id="tintas"')]+h[h.index('<div id="split"'):]
h=h.replace('Estudio de personajes','Taller de ropa').replace('01</i> Tú','01</i> Antes').replace('02</i> Nico','02</i> Ahora').replace('>Rostro<','>Piernas<').replace('>Tatuaje<','>Espalda<').replace('Modelos tridimensionales de Tú y Nico','Comparación de la ropa original y la nueva')
h=h.replace('</style>','''.actor{display:flex;padding:4px;background:#fff6;border-radius:28px}.actor a{font:inherit;text-decoration:none;color:inherit;padding:10px 24px;border-radius:25px}.actor a[aria-current]{background:#222;color:white}.dark .actor a[aria-current]{background:white;color:#222} @media(max-width:550px){.actor a{padding:9px 16px}nav button{padding:0 6px}}</style>''')
s=s[:s.index('const cast=')]+(d/'ropa-visor.js').read_text()
s=change(s,"$('#tintas').hidden=k!==3;","")
s=change(s,"if(k===3){pace=0;select('#pasos',0)}","")
s=change(s,"if(k===3)cam.position.set(18,1,3)","if(k===3){if(location.hash==='#correa')cam.position.set(18,1,-4);else cam.position.set(-2,.4,-18)}")
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/ropa.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/ropa.js').read_bytes()).hexdigest()[:10]
h=h[:h.index("import('./duo.js")]+f"import('./ropa.js?v={v}"+h[h.index("').catch(error"):]
(d/'web/ropa.html').write_text(h)
