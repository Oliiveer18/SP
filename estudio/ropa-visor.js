import {retrato as anterior} from './ropa-anterior.js'
import {retrato as sudadera} from './ropa-oli.js'
import {nicoReal as chaqueta} from './ropa-nico.js'
const nico=new URLSearchParams(location.search).has('nico')
$(nico?'#nico':'#oli').setAttribute('aria-current','page')
const cast=nico?[nicoReal(),chaqueta()]:[anterior(),sudadera()]
cast.forEach(a=>{
 if(nico){
  const {arm,hand}=a.m.limbs.find(l=>l.s===1)
  aplicarPantera(T,arm,hand)
 }
 a.pose(.016,0,0)
 const group=new T.Group()
 a.root.scale.multiplyScalar(nico?1.26:1.32)
 group.add(a.root);groups.push(prepare(group,nico?'nico':'rosa'))
})
for(const [i,y,h,w] of [[0,3.8,8.5,3.65],[1,1.64,3.77,2.95],[2,4.14,3.52,3.86],[3,4.12,3.6,3.86]]){
 presets[i]=[[0,y,0],[0,y,0],h,w]
}
light();focus(location.hash==='#tejido'?2:['#correa','#espalda'].includes(location.hash)?3:0);$('#load').hidden=true
let pace=0,prev=performance.now(),time=0
select('#pasos',0)
document.querySelectorAll('#pasos button').forEach((el,i)=>el.onclick=()=>{pace=i;select('#pasos',i)})
function animate(now){
 const dt=Math.max(0,Math.min(.05,(now-prev)/1000));prev=now;time+=dt
 for(const a of cast)a.pose(dt,pace,time)
 if(control.autoRotate)control.update(dt);else draw()
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
