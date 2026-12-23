// V dentro de un círculo que chorrea, en rojo. Lienzo 520 × 760, trazado a mano siguiendo el tatuaje real.
export function vRoja(c){
 c.fillStyle='black';c.fillRect(0,0,520,760)
 c.fillStyle=c.strokeStyle='rgb(240,0,0)';c.lineJoin=c.lineCap='round'
 let semilla=4421
 const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647}
 // Pincel de grosor variable sobre una curva suave. Cada punto lleva x, y, radio.
 const trazo=(p,cerrado=false)=>{
  const n=p.length,en=i=>cerrado?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))]
  for(let i=0;i<(cerrado?n:n-1);i++){
   const [a,b,d,e]=[en(i-1),en(i),en(i+1),en(i+2)]
   for(let k=0;k<70;k++){
    const t=k/70,q=j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t)
    c.beginPath();c.arc(q(0),q(1),Math.max(.5,q(2)+.5*(azar()-.5)),0,Math.PI*2);c.fill()
   }
  }
 }
 // Círculo irregular, más grueso abajo
 trazo([[262,108,20],[168,126,20],[92,190,20],[74,300,17],[108,428,19],[186,528,22],[276,582,24],[346,594,25],[410,562,23],[458,490,19],[477,380,15],[463,262,16],[412,180,19],[340,125,21]],true)
 // V. Los dos brazos salen del círculo en punta
 trazo([[20,132,.8],[46,150,7],[84,182,16],[124,234,16],[186,318,15],[250,412,16],[306,486,18],[346,546,22]])
 trazo([[354,10,.6],[345,40,4],[333,78,10],[322,122,15],[326,190,13],[330,262,13],[339,340,11],[348,408,14],[356,470,16],[362,548,22]])
 // Goteos. Nacen anchos, se estrechan y acaban en gota
 const gota=(x,y,X,Y,w,fin=2.6)=>{
  const h=Y-y
  c.beginPath();c.moveTo(x-w,y)
  c.bezierCurveTo(x-w*.35,y+h*.16,X-fin*.75,y+h*.3,X-fin*.7,y+h*.55);c.lineTo(X-fin,Y-fin)
  c.arc(X,Y-fin,fin,Math.PI,0,true)
  c.lineTo(X+fin*.7,y+h*.55);c.bezierCurveTo(X+fin*.75,y+h*.3,x+w*.35,y+h*.16,x+w,y);c.closePath();c.fill()
 }
 gota(171,136,174,224,9,3)
 gota(398,186,393,302,15,3)
 gota(319,250,317,304,8,2.6)
 gota(245,572,241,718,13,3.2)
 gota(324,606,324,700,12,3.2)
 gota(386,590,392,692,25,7);gota(394,650,402,754,9,3.4)
 gota(456,512,456,648,11,3.2)
 gota(480,376,498,638,9,3.2)
 // Pigmento curado, con pequeñas variaciones dentro del trazo
 c.globalCompositeOperation='multiply'
 for(let k=0;k<2600;k++){
  const v=195+45*azar()
  c.fillStyle='rgb('+v+',0,0)';c.beginPath();c.arc(520*azar(),760*azar(),.8+2.2*azar(),0,Math.PI*2);c.fill()
 }
 c.globalCompositeOperation='source-over'
}
