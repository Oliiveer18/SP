def pulido(t,change):
    # Base y aletas en un único perfil continuo, sin esferas laterales.
    start=t.index(' const nose=loft(')
    end=t.index(' nose.scale.x=',start)
    t=t[:start]+""" const widthN=oli?.94:1.04
 const nose=loft([[.264,.026,.016,.354],[.271,.048*widthN,.027,.358],
 [.28,.062*widthN,.034,.36],[.289,.066*widthN,.04,.36],
 [.3,.061*widthN,.045,.361],[.312,.051*widthN,.043,.359],
 [.329,.042*widthN,.034,.354],[.372,.033*widthN,.025,.345],
 [.445,.028,.017,.333],[.489,.021,.011,.334]],tan,36)
 """+t[end:]
    t=change(t,'S(.048*s*nose.scale.x,.289,.361*nose.scale.z,.023,.018,.021,tan)','')
    t=change(t,'.041*s*nose.scale.x,.277,.383*nose.scale.z,.010,.0045,.006,deep', '.035*s*widthN*nose.scale.x,.276,.384*nose.scale.z,.009,.0038,.005,deep')
    if 'const frame=group(g,s*.171' in t:
        omit=('let blush=', 'col.g*=1-.22*blush','col.r*=1+.105*blush','for(let j=0;j<3;j++)S(s*(.19+j*.023)','if(!id&&s===1)cord([[.047')
        t='\n'.join(line for line in t.split('\n') if not line.strip().startswith(omit))
        t=change(t,'if(id)v.setX(i,x*(1+(look.jaw-1)', 'v.setX(i,x*(1+(look.jaw-1)')
    return change(t,'iris.position.y+=.0018*lift',"""
   // El iris gira alrededor del centro del ojo y se recoge al mirar abajo.
   const dy=T.MathUtils.clamp(iris.position.y+.0018*lift,-.009,.006)
   const dx=T.MathUtils.clamp(iris.position.x,-.022,.022)
   const down=Math.max(0,-dy/.009)
   iris.position.set(dx,dy,.032-.018*((dx/.103)**2+(dy/.063)**2))
   iris.rotation.x=-dy*10
   iris.rotation.y=dx*4
   iris.scale.set(.93,.88-.085*down,.82)
   upper.position.y=-.004*down
   lower.position.y=-.0015*down
   eye.rotation.x=down*.045
   if(oli)eye.scale.y*=.94
   """)
