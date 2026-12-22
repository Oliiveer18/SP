   parent=strand
   const len=[.332,.482,.398,.531,.457,.479,.54,.463,.511][j]+rand()*.028
   const seed=j*2.39+s*.7, size=(j===0?.81:1)*(1+.045*Math.sin(seed))
   const turns=Math.round(len*13.8), n=turns*10
   // Trenza de tres cabos. La sección en ocho alterna los cruces por delante y detrás.
   strand.userData.finish='hair'
   for(let k=0;k<3;k++){
    const pts=[],radii=[]
    for(let i=0;i<=n;i++){
     const t=i/n,tip=T.MathUtils.smoothstep(t,.825,1)
     const u=t*turns*2*pi+seed+2*pi*k/3+.21*Math.sin(t*7+seed)
     const twist=.39*Math.sin(seed+t*4)+.43*t
     const w=size*(1-.12*t-.83*tip)
     const x=.0108*Math.sin(u)*w,z=.0056*Math.sin(2*u)*w
     const lateral=(j===0?.049:.096)*Math.sin(t*1.72)+.011*Math.sin(t*7+j)+.006*tip*Math.sin(seed)
     pts.push([s*(lateral+x*Math.cos(twist)-z*Math.sin(twist)),
       -t*(len+.013)+.004*tip*k,
       .014*Math.sin(4*t+j)+.03*Math.cos(a)*t+x*Math.sin(twist)+z*Math.cos(twist)])
     radii.push(.00835*w*(1+.035*Math.cos(2*u)))
    }
    tapered(pts,radii,palette[k],n,5)
   }
   bake(strand)
   d.braids.push({strand,j,s,len,a,vx:0,vz:0})
