from pathlib import Path
import subprocess
studio=Path('./estudio/main.js').read_text()
def block(a,b): return studio[studio.index(a):studio.index(b,studio.index(a))]
nico=block('const skin=', 'function studioLight()')+block('const cloth=', 'function face(g)')+block('const burnt=', 'const models=')+block('function shadow(g)', 'shadow(models[3]')+block('function outsole(', 'function animate(m)')
nico=nico.replace('heroModel.pivot.updateMatrixWorld(true)','const heroModel=nico();heroModel.pivot.updateMatrixWorld(true)')
for k in ['tan','burnt','tomato','coral','slate','pants','teal','honey','jade','ink']:
 import re
 nico=re.sub(r'\b'+k+'=0x[0-9a-f]+',lambda m:k+'=look.'+k+'??'+m.group().split('=')[1],nico,count=1)
nico=nico.replace('if(g.userData.face&&hex===tan)', 'if(g.userData.face&&hex===tan)').replace('.993*fade','look.beard*fade').replace('j<390','j<390*look.beard').replace('for(let j=0;j<5;j++)for(let i=0;i<24-j*4;i++){','if(!id)for(let j=0;j<5;j++)for(let i=0;i<24-j*4;i++){')
nico=nico.replace(' bake(g)\n}\n\nfunction makeHand',Path('perfiles.js').read_text()+'\n bake(g)\n}\n\nfunction makeHand')
nico=nico.replace(' tapered([[s*.005,.231',' if(id<2)tapered([[s*.005,.231').replace('for(let i=0;i<5;i++)cord([[s*(.026','if(id<2)for(let i=0;i<5;i++)cord([[s*(.026')
nico=nico.replace(' g.userData.face=true',' g.userData.face=true').replace('s*.142,.431','s*look.eyes,.431').replace('eye.rotation.z=s*.082','eye.rotation.z=s*look.tilt').replace('head.scale.setScalar(H)','head.scale.set(H*look.jaw,H,H)').replace('let x=v.getX(i),y=v.getY(i)','let x=v.getX(i),y=v.getY(i);if(id)v.setX(i,x*(1+(look.jaw-1)*Math.max(0,1-y*3)))')
nico=nico.replace(' patch(.526,1.182',' if(!id){patch(.526,1.182').replace(' parent=hips;loft',' }else{'+Path('prendas.js').read_text()+'\n }\n parent=hips;loft')
nico=nico.replace(' const chain=necklace(torso)',' const chain=necklace(torso);if(id===1)chain.visible=false').replace(' loft([[.034,.266',' if(id!==2){loft([[.034,.266').replace(' const chain=necklace',' }\n const chain=necklace')
nico=nico.replace('let pouch=group(thigh','let pouch=group(thigh').replace('pouch.rotation.y=s*.76','pouch.visible=id!==2;pouch.rotation.y=s*.76')
nico=nico.replace(' .993*fade',' look.beard*fade').replace('0xb96339)', '(id?tan:0xb96339))').replace('0xd58858)', '(id?tan:0xd58858))')
nico=nico.replace('const cloth=new Map(),paint=new Map()', 'const cloth=sharedCloth,paint=sharedPaint')
nico=nico.replace('if(s>0){let earring','if(id===0&&s>0){let earring').replace('else S(-.412,.237','else if(id===0)S(-.412,.237')
nico=nico.replace('if(s===1)cord([[.047','if(!id&&s===1)cord([[.047').replace('bake(brow);','brow.scale.set(id===3?.92:1,id===3?.63:id===1?1.27:1,1);bake(brow);')
nico=nico.replace('brow.position.y=.517','brow.position.y=[.517,.51,.525,.536][id]').replace('brow.rotation.z=s*(.005','brow.rotation.z=s*([.005,-.078,.135,.043][id]')
nico=nico.replace('eye.scale.y=.847','eye.scale.y=[.847,.76,.815,.971][id]').replace('0x784023)', '[0x784023,0x523726,0x492c1f,0x657040][id])')
nico=nico.replace('d.mouth.scale.x=1+', 'd.mouth.scale.x=[1,1.02,1.16,.94][id]+').replace('if(id<2)tapered','if(!id)tapered')
nico=nico.replace('let j=0;j<390*look.beard','let j=0;j<(id===0?390:390*look.beard)')
nico=nico.replace('if(id===1)chain.visible=false','if(id===1||id===2)chain.visible=false')
nico=nico.replace('if(s===-1){\n band(-.584','if(s===-1&&id!==2){\n band(-.584')
from vestuario import vestir
nico=vestir(nico)

nico=nico.replace('digits,thigh,knee,foot,b,contact','digits,thigh,pouch,knee,foot,b,contact')

# Nico conserva las costuras del muslo, sin las bolsas de trabajo de Rafa.
nico=nico.replace('pouch.visible=id===0||id===1','pouch.visible=id===1')
