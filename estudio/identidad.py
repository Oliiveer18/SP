def identidad(t,change):
    # Se conserva el anillo de la clavícula para que la cadena y el escote sigan apoyados.
    a=t.index(' const rows=[',t.index('function unirCuello('))
    b=t.index(' let prev=0',a)
    t=t[:a]+""" const lean=oli?.932:1
 const rows=[
  [2.023,.278*lean,.251,-.051],[2.011,.268*lean,.245,-.052],
  [1.991,.261*lean,.241,-.052],[1.965,.26*lean,.242,-.051],
  [1.936,.266*lean,.25,-.048],[1.91,.28*lean,.264,-.043],
  [1.884,.307*lean,.285,-.036],[1.86,.349*(oli?.968:1),.301,-.031],
  [1.84,.388,.312,-.028],[1.788,.472,.327,-.02],
  [1.694,.587,.342,-.015],[1.51,.673,.351,0]]
 """+t[b:]
    t=change(t,'.021*f*(1-z)', '.013*f*(1-z)')
    t=change(t,'smoothstep(y,-.11,.043)','smoothstep(y,-.099,.02)')
    t=change(t,'.009*tendon+.008*Math.max(0,z)**18*f','.005*tendon+.005*Math.max(0,z)**12*f')
    t=change(t,'.69+.19*T.MathUtils.smoothstep(-y,.005,.086)+.04*z','.63+.26*T.MathUtils.smoothstep(-y,-.006,.082)+.05*z')
    t=change(t,'const w=[.181,.199,.242][row]', 'const w=(oli?[.16,.19,.233]:[.164,.202,.253])[row]')
    t=change(t,'[.018,.046,.054][row]', '[-.006,.043,.054][row]')
    t=change(t,'faceMesh.geometry.computeVertexNormals()',"""// Contorno mandibular bajo los pómulos. El mentón sobresale respecto al cuello.
 for(let i=64;i<v.count;i++){
  const y=v.getY(i),x=v.getX(i),z=v.getZ(i)
  const jaw=Math.exp(-(((y-.132)/.104)**2))
  const chin=Math.max(0,z/.34)**3*(1-T.MathUtils.smoothstep(y,.018,.158))
  v.setXYZ(i,x*(1+(oli?-.043:.069)*jaw),y-(oli?.014:.004)*chin,z+.009*chin)
 }
 faceMesh.geometry.computeVertexNormals()""")
    t=change(t,'s*look.eyes,.431,.32','s*(oli?.147:.139),.431,.32')
    t=change(t,'eye.rotation.z=s*look.tilt','eye.rotation.z=s*(oli?.044:.108);eye.scale.x=oli?1.012:.978')
    t=change(t,'if(oli)eye.scale.y*=.94','eye.scale.y*=oli?.897:1.04')
    t=change(t,'brow.scale.y*=oli?.82:.94','brow.scale.y*=oli?.745:1.02')
    t=change(t,'(oli?.02:.061)','(oli?-.057:.093)')
    t=change(t,'(oli?.516:.513)','(oli?.511:.509)')
    t=change(t,'const widthN=oli?.94:1.04','const widthN=oli?.864:1.11')
    t=change(t,'[.372,.033*widthN,.025,.345]','[.372,.032*widthN,.025,oli?.349:.345]')
    t=change(t,'mouth.add(d.lips)','mouth.scale.set(oli?1.02:1.035,oli?.88:1.065,1);mouth.add(d.lips)')
    return t
