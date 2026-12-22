 const backStrap=new T.CatmullRomCurve3([
  [-.59,1.729,-.27],[-.54,1.58,-.389],[-.42,1.39,-.45],
  [-.25,1.19,-.487],[-.115,1.045,-.506],[-.042,.957,-.525],
  [.085,.821,-.529],[.306,.611,-.509],[.49,.47,-.473],
  [.651,.387,-.411],[.772,.347,-.327],[.852,.327,-.216],
  [.883,.32,-.085],[.89,.32,.052],[.867,.32,.188],
  [.828,.32,.282],[.802,.32,.365],[.765,.32,.425]
 ].map(p=>vec(...p)))
 for(let i=-5;i<=5;i++){
  const pts=Array.from({length:48},(_,k)=>{
   const p=backStrap.getPoint(k/47)
   const turn=T.MathUtils.smoothstep(p.x,.34,.69)
   const width=.012*i
   return [p.x+width*(1-turn),p.y+width*(.94+.34*turn),p.z+width*Math.max(0,p.x)*.58*(1-turn)]
  })
  tube(pts,.012,Math.abs(i)===5?0x92384b:vino,48)
 }
