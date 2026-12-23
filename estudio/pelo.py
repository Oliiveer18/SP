"""Desde raíz, python3 estudio/pelo.py regenera las vistas de pelo y trenzas."""
from trenzas import t as oli,s,h,d,face,edition,change,bundle,subprocess,re,hashlib
from ropa import source
# Misma retícula de la cara para evitar una línea de corte flotante.
ref=(d/'retrato13.js').read_text()
start=' // Pelo corto'
fade=ref[ref.index(start):ref.index('// Torso')].rstrip()
fade=fade.replace('0x36211c','(oli?0x36211c:0x211821)').replace('(.575-low)','((oli?.575:.632)-low)')
fade=fade.replace('.088+.053','.115+.065').replace('Math.sqrt(density)','Math.pow(density,.81)').replace('1.09,1.185','1.04,1.23')
fade=fade.replace('.009+.0013*cos(57*a+6*y)+.0008*sin(113*a-9*y)', '.0048+.00045*cos(57*a+6*y)+.0003*sin(113*a-9*y)')
fade=fade.replace('.026*sin','.054*sin').replace('i && l ? .002+ridge*density*Math.min(1,i/2,(rows-l)/2):-.002','l ? .00065+ridge*density*Math.min(1,i/3,(rows-l)/2):-.0003')
fade=fade.replace('const low=h+(end-h)*(a-u)/(w-u)','const low=h+(end-h)*(a-u)/(w-u)+(oli?0:.028+.039*T.MathUtils.smoothstep(a,1.7,2.4))')
a=oli.index(start)
oli=oli[:a]+fade+'\n'+oli[oli.index(' bake(g)',a):]
bundle(oli,'estudio/oli-pelo.js')
n=face(edition(source,False))
n=change(n,'  finishGeometry(geo,hex,kind,g)','  finishGeometry(geo,hex,kind,g)\n  if(m.userData.fadeColors)geo.attributes.color.array.set(m.userData.fadeColors)')
n=change(n,'let scalp=loft',fade+'\n let scalp=loft')
n=change(n,'.043-.275*','.043-.037*')
n=change(n,'S(0,.558,-.215,.331,.274,.175,hair)','')
n=change(n,'hair:.52','hair:.745')
n=change(n,'scale=.82+.27*rand()','scale=.79+.31*rand()+.047*Math.sin(13*a+j)')
n=change(n,'u*5.36-1.11+.18*Math.cos(a*4)','u*(5.46+.33*Math.sin(a*7+j))-1.11+.29*Math.cos(a*4+j)')
n=change(n,'[.02,.051,.056,.046,.026,.002]','[.022,.048,.052,.044,.024,.002]')
a=n.index('  tapered(path.slice(1,7)')
b=n.index('\n',a)
n=n[:a]+"""  // Mechones secundarios siguiendo la curva, con la misma familia de materiales.
  for(const sign of [-1,1]){
   const lock=path.map(([x,h,z],k)=>{
    const u=k/7,off=.038*scale+.004*Math.sin(6*u+a)
    return [x+dir.x*off+side.x*sign*.013,h+sign*.018*scale+.006*Math.cos(u*5+a),z+dir.z*off+side.z*sign*.013]
   })
   tapered(lock,[.002,.013,.014,.009,.001],sign>0?0x432d2c:0x211821,12,5)
  }"""+n[b:]
n=change(n,'[.01,.018,.012,.001],night)', '[.005,.014,.009,.001],night)')
n=n.replace('look.beard*fade)', 'look.beard*fade*(.91+.045*Math.sin(x*373+y*257)) )')
bundle(n+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}','estudio/nico-pelo.js')
def fundir(t):
 t=change(t,fade,'')
 t=change(t,'bake(brow);','bake(brow);'+(d/'cejas.js').read_text())
 a=t.index(' const nose=loft(')
 b=t.index(' nose.scale.x=',a)
 t=t[:a]+''' const noseRows=[[.262,.019,.012,.35],[.27,.044*widthN,.026,.356],
 [.28,.062*widthN,.034,.36],[.29,.065*widthN,.04,.36],
 [.302,.058*widthN,.045,.361],[.315,.048*widthN,.041,.359],
 [.334,.04*widthN,.034,.355],[.372,.032*widthN,.025,oli?.349:.345],
 [.417,.03,.021,.34],[.458,.026,.015,.332],[.485,.019,.01,.329]]
 const smoothRows=new T.CatmullRomCurve3(noseRows.map(r=>new T.Vector3(...r)),false,'catmullrom').getPoints(32)
 const axis=new T.CatmullRomCurve3(noseRows.map(([y,w,r,z])=>new T.Vector3(y,z,0)),false, 'catmullrom').getPoints(32)
 const nose=loft(smoothRows.map(({x,y,z},i)=>[x,y,z,axis[i].y]),tan,36,.94)
 const nv=nose.geometry.attributes.position
 for(let i=0;i<nv.count;i++){
  const x=Math.abs(nv.getX(i))/widthN,y=nv.getY(i)
  const wing=Math.exp(-(((x-.047)/.016)**2+((y-.285)/.012)**2))
  nv.setZ(i,nv.getZ(i)+.004*wing)
 }
 nose.geometry.computeVertexNormals()
 '''+t[b:]
 return change(t," const surface=new T.SkinnedMesh(geo,material('skin'))"," const surface=new T.SkinnedMesh(geo,material('skin'))\n"+(d/'degradado.js').read_text())
# El tatuaje y la manga remangada van en el brazo derecho, s=-1. Pasar brazo=1 recupera el lado antiguo.
fundido=change(fundir(oli),'const rolled=s===1','const rolled=s===look.brazo')
fundido=change(fundido,' if(s>0){\n  const ink=',' if(s===look.brazo){\n  const ink=')
a=fundido.rindex('retrato(')
b=fundido.index(')',a)
fundido=fundido[:b]+',brazo=-1'+fundido[b:]
a=fundido.index('...profiles[0],',b)
fundido=fundido[:a]+'...profiles[0],brazo,'+fundido[a+len('...profiles[0],'):]
bundle(fundido,'estudio/oli-fundido.js')
bundle(fundir(n)+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}','estudio/nico-fundido.js')
s=s[:s.index('const cast=[original()')]+"""import {retrato as corte} from './oli-pelo.js'
import {nicoReal as previo} from './nico-pelo.js'
import {nicoReal as rizo} from './nico-fundido.js'
$(nico?'#nico':'#oli').setAttribute('aria-current','page')
import {retrato as fundido} from './oli-fundido.js'
const cast=nico?[previo(),rizo()]:[corte(),fundido()]
"""+s[s.index('for(const actor of cast)'):]
s=s.replace('multiplyScalar(1.32)','multiplyScalar(nico?1.26:1.32)').replace("prepare(group,'rosa')","prepare(group,nico?'nico':'rosa')").replace('const y=6.48','const y=nico?6.18:6.48').replace('y-.14,1.98,1.93','y+.27,2.26,2.12').replace('light();focus(1)','light();focus(3)').replace('cam.position.set(17,.2,6)','cam.position.set(18,.4,2)')
h=h.replace('<a aria-current="page">Trenzas</a><a href="pelo.html">Pelo</a><a href="rostros.html?gafas">Rostros</a>', '<a id="oli" href="pelo.html">Oli</a><a id="nico" href="pelo.html?nico">Nico</a><a href="trenzas.html">Trenzas</a>').replace('Santa Palma<br>Oli','Santa Palma<br>Pelo').replace('Trenzas ·','Pelo ·').replace('la trenza anterior y la nueva','los peinados')
h=h.replace('>Cuerpo<','>Nuca<')
s=change(s,'[0,3.8,8.5,3.65]','[0,y-.18,3.22,2.58]')
s=change(s,'if(k===2)cam.position.set(13,.3,12)','if(k===0)cam.position.set(0,.1,-18);if(k===2)cam.position.set(13,.3,12)')
subprocess.run(['../node_modules/.bin/esbuild','--loader=js','--bundle','--format=esm','--outfile=web/pelo.js'],cwd=d,input=s.encode(),check=True)
v=hashlib.sha256((d/'web/pelo.js').read_bytes()).hexdigest()[:10]
(d/'web/pelo.html').write_text(re.sub(r'ropa.js\?v=\w+', 'pelo.js?v='+v,h))
