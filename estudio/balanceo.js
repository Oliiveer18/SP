 // Respuesta amortiguada por longitud. Las raíces permanecen en la cabeza.
 const yaw=head.rotation.y+torso.rotation.y+(m.giroEstudio||0)
 const turnRate=T.MathUtils.clamp((yaw-(d.lastYaw??yaw))/Math.max(dt,.001),-3,3)
 d.lastYaw=yaw
 const steps=Math.max(1,Math.ceil(dt*90)),h=dt/steps
 for(const b of d.braids){
  const {strand,j,s,len,a}=b,r=strand.rotation
  const lag=.19*j+.23*s, stride=phase-lag,omega=17*Math.sqrt(.46/len)
  const sway=move*(.061+.041*m.running)
  const tx=.012*Math.sin(clock*2+j)+sway*Math.sin(stride)+.046*move+.047*s*Math.sin(a)*turnRate
  const tz=s*(.036*move+.032*m.running)+sway*.54*Math.cos(stride)-.053*Math.cos(a)*turnRate
  for(let i=0;i<steps;i++){
   b.vx+=h*(omega*omega*(tx-r.x)-1.38*omega*b.vx)
   b.vz+=h*(omega*omega*(tz-r.z)-1.38*omega*b.vz)
   r.x+=h*b.vx
   r.z+=h*b.vz
  }
  r.z=s*Math.max(-.032,s*r.z)
 }
