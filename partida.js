import {separarLibres} from './espacio-corporal.js'
import {arsenal} from './arsenal.js'
import {transicion} from './transicion.js'
import {gesto,impacto} from './gestos.js'
import {nueva,en,cambiar,recoger,perder,guardar,depositar} from './patrimonio.mjs'
import {rumbo} from './encargos.mjs'
const $=id=>document.getElementById(id),precio=n=>n.toLocaleString('es-ES')+' $',key='santaPalma.la13.partida.1'
// urbana: partida en la ciudad, con encargos y guardado propio.
export function partida(api,nico,dario,keys,redraw,urbana=false){
 const {scene,at,B,C,group,steel,bone,lit,sign,soft,batchParts,V}=api
 const weapons=arsenal(api,nico),enlazar=transicion(nico.m)
 const caja=group(-9.45,.17,1.08,scene)
 at(caja,()=>{
  B(0,.677,0,1.05,1.33,.81,0x243539,.059)
  B(0,.697,.414,.953,1.148,.069,0x121e22,.035)
  B(0,.699,.46,.851,1.043,.051,0x395055,.031)
  B(0,1.139,.488,.731,.031,.011,lit(0x84ebbb))
  sign(0,.997,.491,.643,.168,'S U R   /   1 3','#1c2929','#f6d5aa')
  for(let i=0;i<3;i++)B(-.092,.682,.556,.393,.046,.048,bone,.013).rotation.z=i*Math.PI/3
  C(-.092,.682,.539,.095,.134,steel,16).rotation.x=Math.PI/2
  for(let i=0;i<9;i++)B(.168+i%3*.061,.618+Math.floor(i/3)*.07,.504,.043,.043,.024,bone)
  for(const y of [.35,1])C(-.456,y,.48,.041,.19,steel)
  soft(0,.27,2.1,1.55,.006)
 });batchParts(caja)
 const p=nico.root.position,r=dario.root.position
 r.set(2.19,.17,2.19);dario.root.rotation.y=-1.38
 const practice=document.documentElement.hasAttribute("data-practica")
 if(practice)$('restartRound').onclick=()=>location.reload()
 const guarda=urbana||!practice,clave=urbana?'santaPalma.la13.ciudad.1':key
 let s,volatile=false
 try{if(guarda)s=JSON.parse(localStorage.getItem(clave))}catch{}
 if(!s?.objetos)s=nueva(urbana?'Oli':'Nico')
 // Cerrar el juego con el paquete encima equivale a soltarlo.
 s.paquete=0
 let urbe=null,caza=false,lado=1,atasco=0
 // En la ciudad, al caer se queda en el suelo. Después deja una tregua antes de volver a buscarte.
 let derrotado=false,tregua=0,persecucion=0
 const TREGUA=90,lleno=()=>en(s,'botín').length>0
 let mode=!urbana&&en(s,'botín').length?'huida':'reto',hp=100,rhp=100,clock=0,attack=0,wind=0,cool=0,stun=0,hit=0,hold=0,remaining=0,protectedFor=0,menu='',index=0,rows=[],notice='',until=0,prev={},padMode=false
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=()=>distance(p,caja.position)<2.27
 const say=(text,t=3)=>{notice=text;until=clock+t}
 function sync(){
  nico.equip(en(s,'puesto').map(a=>a.id))
  const worn=new Map()
  for(const a of en(s,'rival'))worn.set(a.tipo,a.id)
  dario.equip([...worn.values()])
  try{if(guarda)localStorage.setItem(clave,JSON.stringify(s))}catch{volatile=true}
  $('cash').textContent=urbana?precio(s.efectivo)+' encima · '+precio(s.banco)+' a salvo':precio(s.efectivo)
  $('count').textContent=en(s,'puesto').length+' / 3'
  redraw()
 }
 sync()
 function close(){menu='';$('bag').hidden=true;keys.clear();hold=0;redraw()}
 function open(type){
  if(urbana)document.exitPointerLock?.()
  api.sound('ui');menu=type;index=0;keys.clear();panel()
 }
 function panel(){
  const loot=menu==='registro',vault=menu==='caja'
  rows=loot?en(s,'rival').reverse():[...en(s,'botín'),...en(s,'puesto'),...en(s,'caja').reverse()]
  $('bag').hidden=false
  $('bagTitle').textContent=loot?'Registrar a Darío':vault?'Caja fuerte':'Pertenencias'
  $('balance').textContent=loot?'Elige una pieza y 240 $ · El botín queda en riesgo':('Banco '+precio(s.banco)+'  ·  Efectivo '+precio(s.efectivo)+'  ·  Entregas '+s.victorias)
  $('pieces').replaceChildren()
  rows.forEach((a,i)=>{
   const b=document.createElement('button');b.className='piece'
   b.innerHTML='<i>'+({Anillo:'◉',Reloj:'◷',Cadena:'◇'}[a.tipo])+'</i><span></span><em></em>'
   b.children[1].textContent=a.nombre+' · #'+a.num
   b.children[2].textContent=loot?precio(a.valor):a.lugar.toUpperCase()
   b.onclick=()=>{index=i;highlight()};$('pieces').append(b)
  })
  $('info').textContent=volatile?'Sesión sin guardado local':loot?'Solo puedes llevarte una pieza.':vault?'Lo guardado está protegido. Al equipar sustituyes la pieza del mismo tipo.':'En La 13 arriesgas una pieza equipada, el 30 % del efectivo y todo el botín.'
  highlight()
 }
 function highlight(){
  const a=rows[index]
  Array.from($('pieces').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
  $('pieces').children[index]?.scrollIntoView({block:'nearest'})
  $('details').textContent=a?[a.tipo,a.rareza,precio(a.valor),a.estado+' %',a.origen,a.historial.join(' → ')].join('  ·  '):'Sin pertenencias'
  const can=a&&(menu==='registro'||menu==='caja'&&a.lugar!=='botín')
  $('confirm').disabled=!can
  $('confirm').textContent=!can?'Cambia el equipo en la caja':(menu==='registro'?'Coger y huir':a.lugar==='puesto'?'Proteger en caja':'Equipar')+(padMode?'  ✕':'  ↵')
 }
 function commit(){
  if(!menu||$('confirm').disabled)return
  const a=rows[index]
  if(menu==='registro'){
   if(!recoger(s,a.num))return
   if(urbe){mode='reto';hold=0;sync();close();urbe.registrado(a)}
   else{mode='huida';remaining=1.85;hold=0;sync();close();say(a.nombre+' · Corre a la caja',2)}
  }else if(cambiar(s,a.num)){
   sync();panel();index=rows.indexOf(a);highlight()
  }
 }
 $('confirm').onclick=commit;$('exitBag').onclick=close
 $('inventory').onclick=()=>{if(mode!=='caído')open(near()&&mode!=='huida'?'caja':'inventario')}
 function reset(){
  derrotado=false;tregua=urbe?20:0;
  mode='reto';r.set(2.19,.17,2.19);hp=rhp=100;hold=wind=attack=hit=stun=cool=0;protectedFor=3
 }
 function action(){
  if(mode==='caído')return
  if(near()&&urbe?.lleva){
   depositar(s,urbe.entrega());hp=stamina=100;caza=false;sound('safe');guardar(s);sync()
   return
  }
  if(urbe&&near()&&lleno()){
   const [item]=en(s,'botín');guardar(s);sound('safe');sync();urbe.botin(item);return
  }
  if(near()&&mode==='huida'){
   const [item]=en(s,'botín')
   if(guardar(s)){sound('safe');sync();reset();say('A salvo · '+item.nombre+'  +240 $',4);open('caja')}
  }else if(near())open('caja')
 }
 const tapped=new Set()
 const put=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
 function keydown(e){
  if(e.repeat)return !!menu
  if(menu){
   if(['Escape','KeyI','Backspace'].includes(e.code))close()
   else if(e.code==='Enter'||e.code==='Space')commit()
   else if(['ArrowDown','ArrowUp','KeyW','KeyS'].includes(e.code))move(['KeyW','ArrowUp'].includes(e.code)?-1:1)
   return true
  }
  if(['KeyR','KeyE','KeyI','Space','KeyQ','KeyV','KeyJ','KeyZ','KeyX','KeyB'].includes(e.code)){tapped.add(e.code);padMode=false;return true}
  return false
 }
 function move(n){if(rows.length){index=(index+n+rows.length)%rows.length;highlight()}}
 // Con cámara al hombro, círculo agacha, ✕ esquiva y triángulo cambia de arma.
 function controls(dt,pad,alHombro=false){
  const down=i=>!!pad?.buttons[i]?.pressed
  const state={restart:down(9),bag:!alHombro&&down(3),use:down(2),hit:down(5),guard:down(4),swap:down(15)||alHombro&&down(3),fire:down(7),aim:down(6),ok:down(0),back:down(1),up:down(12)||pad?.axes[1]<-.6,down:down(13)||pad?.axes[1]>.6}
  const edge=k=>state[k]&&!prev[k]
  if(practice&&edge('restart'))location.reload()
  if(Object.keys(state).some(edge)||pad?.axes.some(x=>Math.abs(x)>.23))padMode=true
  if(keys.size)padMode=false
  const bag=edge('bag')||tapped.has('KeyI'),use=edge('use')||tapped.has('KeyE'),strike=edge('hit')||tapped.has('Space')
  const dodge=!menu&&(edge(alHombro?'ok':'back')||tapped.has('KeyQ'))
  const arrows=!practice&&keys.has('KeyK')?1:0
  const ax=(pad?.axes[2]||0)+arrows*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
  const az=(pad?.axes[3]||0)+arrows*(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp')))
  const look=Math.hypot(ax,az)>.25?Math.atan2(ax,az):null
  const swap=edge('swap')||tapped.has('KeyV'),fire=edge('fire')||tapped.has('KeyJ')
  const slot=tapped.has('KeyZ')?0:tapped.has('KeyX')?1:tapped.has('KeyB')?2:null
  api.sound.tick(pad)
  const refill=practice&&(tapped.has('KeyR')||edge('use')&&!near()&&mode!=='suelo'&&!urbe?.cerca)
  tapped.clear()
  if(menu){
   if(edge('back')||bag)close()
   else if(edge('ok'))commit()
   else if(edge('up')||edge('down'))move(edge('up')?-1:1)
  }else if(bag)$('inventory').click()
  else if(use&&near())action()
  prev=state
  return {refill,strike,pad,dodge,look,swap,slot,fire,aim:state.aim||keys.has("KeyK"),auto:state.fire||keys.has("KeyJ"),held:state.hit||keys.has('Space'),guard:state.guard||keys.has('KeyC'),using:state.use||keys.has('KeyE')}
 }
 function turn(actor,target,dt){
  const a=actor.root,d=Math.atan2(target.x-a.position.x,target.z-a.position.z)-a.rotation.y
  a.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*20))
 }
 const fx=impacto(scene),sound=api.sound
 let stamina=100,dash=0,dashWait=0,guard=0,block=0,charge=0,queued=0,combo=0,side=1,other=-1,heavy=false,landed=false,backoff=0,ready=0,enemyFall=0,myFall=0,lastA=0,lastB=0,lastImpact=-10,alert=0
 const clamp=t=>Math.max(0,Math.min(1,t)),ease=(x,k)=>x+(k-x)*Math.min(1,stepDt*12)
 let stepDt=0,swing=0,windTime=1
 function foot(actor,old,volume){
  const n=Math.floor(actor.m.stepPhase/Math.PI)
  if(n!==old&&volume>.1)sound('step',actor.root.position.x-p.x,volume)
  return n
 }
 function prepare(dt,input,dir,mag,angle){
  stepDt=dt
  const busy=attack||charge||dash||block>.1||hold||mode==='caído'
  // Con el cargador vacío, en la ciudad recarga sin pulsar nada.
  if(urbe&&weapons.locked&&!weapons.reloading)input.refill=true
  weapons.controls(input,dt,!hold&&mode!=='caído'&&mode!=='suelo',!busy&&(mode==='duelo'||mode==='huida'))
  // Los gestos propios ceden ante cualquier acción.
  nico.m.caracter=busy||weapons.aiming||weapons.reloading||mode==='duelo'&&!weapons.index?0:weapons.index&&(mode==='duelo'||mode==='huida')?.35:1
  const active=mode==='duelo',free=mode!=='caído'&&!hold
  if(!free)charge=queued=dash=0
  dashWait-=dt;dash=Math.max(0,dash-dt)
  if(input.dodge&&free&&dashWait<=0&&stamina>=24&&attack<=.09){
   dash=.32;dashWait=.78;stamina-=24;charge=queued=0
   if(mag>.1)escapeDir.copy(dir)
   else escapeDir.set(-Math.sin(nico.root.rotation.y),0,-Math.cos(nico.root.rotation.y))
   sound('dodge')
  }
  if(free&&dash<=0&&input.strike)queued=.23
  if(input.held&&free&&dash<=0&&attack<=0&&!input.guard)charge=Math.min(.56,charge+dt)
  if((!input.held&&charge>0)||charge>=.56){queued=.22;power=charge>=.32;charge=0}
  if(!input.held&&queued>0&&attack<=0&&stamina<(power?30:14))power=false
  if(queued>0&&(!input.held||power)&&free&&!input.guard&&attack<=0&&hit<=.13&&stamina>=(power?30:14)&&mode!=='suelo'){
   heavy=!!power;power=false;queued=0;charge=0
   combo=clock-lastImpact<.91?(combo+1)%3:0;lastImpact=clock
   side=combo===1?-1:1;attack=heavy?.64:combo===2?.51:.395
   duration=attack;landed=false;stamina-=heavy?30:14;sound('swing')
  }
  queued=Math.max(0,queued-dt)
  if(!queued&&!charge)power=false
  const shield=free&&input.guard&&dash<=0&&attack<=0&&stamina>3
  block=ease(block,shield?1:0)
  if(!attack&&!dash&&!charge)stamina=Math.min(100,stamina+dt*(shield?2:22))
  const aim=input.look
  // Con cámara al hombro el cuerpo es libre. Solo encara a Darío al golpear de cerca o registrarle.
  const auto=input.libre?active&&!weapons.index&&distance(p,r)<2.2&&(attack||charge||input.guard)||mode==='suelo'&&input.using:(active||weapons.aiming&&mode==="reto"&&distance(p,r)<7&&p.z>1.18||mode==='suelo'&&input.using||mode==='huida'&&shield)
  const face=input.cursor?(input.cursor.yaw??nico.root.rotation.y):aim!==null?aim+angle:auto?Math.atan2(r.x-p.x,r.z-p.z):mag>.01?Math.atan2(dir.x,dir.z):nico.root.rotation.y
  let yaw=nico.root.rotation.y
  if(free)yaw+=Math.atan2(Math.sin(face-yaw),Math.cos(face-yaw))*(1-Math.exp(-dt*(input.cursor?25:auto||aim!==null?22:16)))
  nico.root.rotation.y=yaw
  if(dash>0){dir.copy(escapeDir);mag=1}
  const move=mag>.01?Math.atan2(dir.x,dir.z)-yaw:0
  return {canDuck:free&&!dash&&!attack&&!charge,mag:free?mag:0,move,scale:dash>0?2:shield?.62:attack||charge?.48:1,dash:dash>0}
 }
 const escapeDir=V()
 let duration=.4,power=false,lastSpeed=0,bounceAt=.7
 // En la esquina Darío no sale de la acera. En la ciudad va por donde haya suelo libre.
 function lleva(x,z){
  if(!urbe){r.x=Math.max(-8.2,Math.min(10.43,x));r.z=Math.max(2.02,Math.min(3.06,z));return}
  if(urbe.libre(x,r.z))r.x=x
  if(urbe.libre(r.x,z))r.z=z
 }
 // Punto hacia el que girar para rodear paredes y coches.
 function esquina(q){
  const [a,desvio]=rumbo(urbe.libre,r.x,r.z,Math.atan2(q.x-r.x,q.z-r.z),lado)
  if(desvio)lado=Math.sign(desvio)*lado
  return V(r.x+Math.sin(a)*2,0,r.z+Math.cos(a)*2)
 }
 function tumba(){
  mode='suelo';remaining=10;wind=0;ready=0
  if(urbe){derrotado=true;caza=false;urbe.tumbado()}
 }
 // Tumbado no se levanta delante de ti. Cuando te alejas vuelve a su esquina y te deja tranquilo.
 function derrota(d){
  if(mode!=='reto'&&mode!=='suelo')return
  if(!derrotado){if(mode==='reto'&&d>12)rhp=Math.min(100,rhp+stepDt*4);return}
  if(d>30){derrotado=false;mode='reto';rhp=100;hold=0;enemyFall=0;tregua=TREGUA;r.set(2.19,.17,2.19);return}
  if(!menu)mode=d<2.05&&!lleno()&&!urbe.cerca&&!near()?'suelo':'reto'
 }
 function update(dt,input,boxes,moving){
  clock+=dt;const d=distance(p,r),lane=!!urbe||p.z>1.18
  attack=Math.max(0,attack-dt);stun=Math.max(0,stun-dt);hit=Math.max(0,hit-dt);cool-=dt;remaining-=dt;protectedFor-=dt;backoff-=dt;tregua-=dt
  if(urbe)derrota(d)
  if(mode==='reto'&&lane&&!(urbe&&(near()||derrotado||tregua>0||urbe.calma))&&d<(urbe?.lleva?4.5:2.8)&&protectedFor<=0){mode='duelo';cool=.62;ready=0;caza=!!urbe?.lleva;persecucion=0}
  if(mode==='duelo'&&(!lane||d>(urbe?(caza?30:9):weapons.index?7:4.8)||near()||atasco>3||persecucion>40)){
   if(caza&&!near())urbe?.perdido()
   mode='reto';wind=atasco=0
   // En la ciudad conserva el daño y tarda en volver a intentarlo.
   if(urbe){if(caza)tregua=20}else rhp=100
   caza=false
  }
  if(urbe&&mode==='duelo')persecucion+=dt
  if(urbe&&mode==='reto')hp=Math.min(100,hp+dt*(near()?30:d>6?6:0))
  // Mantener pulsado para recoger el paquete.
  if(urbe&&mode!=='suelo'&&mode!=='caído'){
   if(urbe.cerca&&input.using){hold+=dt;if(hold>=1.12){hold=0;urbe.coge()}}else hold=0
  }
  const phase=1-attack/duration,contact=heavy?.53:.43
  const facing=(Math.sin(nico.root.rotation.y)*(r.x-p.x)+Math.cos(nico.root.rotation.y)*(r.z-p.z))/Math.max(.001,d)
  const available=(mode==='duelo'||mode==='reto')&&lane&&(urbe?!derrotado:!near()&&protectedFor<=0)
  const damage=weapons.shot(input.cursor?Number(input.cursor.hit):facing,d,available,!dash&&!attack&&!hold&&mode!=='suelo'&&mode!=='caído',urbe?24:7)
  if(damage){
   if(mode!=='duelo')persecucion=0
   mode='duelo';caza=!!urbe;rhp=Math.max(0,rhp-damage);stun=urbe?(damage>20?.38:.2):damage>20?.18:.08
   fx.trigger(p,r,damage>20?.86:.54,input.pad)
   if(!rhp)tumba()
  }
  if(attack&&!landed&&phase>=contact){
   landed=true
   if(mode==='duelo'&&d<(heavy?1.55:1.39)&&facing>.39){
    const defended=ready>.5&&!heavy&&combo===0
    const force=defended?.33:heavy?1.35:combo===2?1.13:.82
    rhp=Math.max(0,rhp-(defended?9:heavy?53:combo===2?40:32))
    stun=defended?.11:heavy?.38:.23
    if(heavy||!rhp||wind>.22){wind=0;cool=heavy?.7:.32}
    fx.trigger(p,r,force,input.pad);sound(defended?'block':'hit',r.x-p.x,force)
    if(!rhp)tumba()
    else if(heavy||combo===2)backoff=.32
   }
  }
  let speed=0,relative=0
  const fighting=mode==='duelo',chase=mode==='huida'&&remaining<=0
  if(mode==='suelo'){
   if(d<2.05&&lane&&input.using){hold+=dt;if(hold>=1.12)open('registro')}else hold=0
   if(!urbe&&remaining<=0&&!menu){hold=0;mode='duelo';rhp=100;cool=1.1}
  }else if(mode==='caído'){
   if(remaining<=0){p.set(-8.24,.17,2.38);reset();stamina=100;myFall=0}
  }else if(fighting||chase){
   const dest=lane?p:V(3.55,.17,1.72)
   turn(dario,urbe&&d>1.6?esquina(p):dest,dt)
   if(wind>0){
    wind-=dt
    if(wind<=0){
     swing=.32;cool=.68+.34*Math.random()
     if(d<1.42&&lane&&!near()&&dash<.045){
      const defended=block>.55&&facing>.24&&stamina>=10
      const force=defended?.34:1
      if(defended)stamina=Math.max(0,stamina-12)
      hit=defended?.09:.27;hp=Math.max(0,hp-(defended?3:urbe?17:25))
      fx.trigger(r,p,force,input.pad);sound(defended?'block':'hit',0,force)
      if(!hp){
       const lostLoot=s.bolsa>0,caida=perder(s,Math.random,urbe?.piezas),{o,dinero}=caida;caza=false;sync();urbe?.cae(caida);mode='caído';remaining=2.3
       say('Derrota · −'+dinero+' $'+(o?' · Darío se llevó '+o.nombre:'')+(lostLoot?' · Botín perdido':''),5)
      }
     }
    }
   }else if(stun<=0&&enemyFall<.1){
    if(backoff>0&&d<1.6){speed=.61;relative=Math.PI}
    else if(lane&&d<1.21&&!near()&&cool<=0){wind=.48+Math.random()*.23;windTime=wind;other=-other;sound('swing',r.x-p.x)}
    else if(distance(r,dest)>1.01)speed=chase||urbe&&d>2.6?1.75:Math.min(1.09,.65+(d-1)*.52)
    else if(cool>.35&&swing<=0){relative=Math.sin(clock*1.63)>0?1.57:-1.57;speed=.38}
   }
  }else if(mode==='reto'&&!derrotado&&Math.hypot(r.x-2.19,r.z-2.19)>.18){
   const casa=V(2.19,0,2.19),falta=distance(r,casa)
   // Lejos y sin nadie que le vea, vuelve directamente a su sitio.
   if(urbe&&falta>12&&d>30)r.set(2.19,.17,2.19)
   else{turn(dario,urbe&&falta>1.6?esquina(casa):casa,dt);speed=.85}
  }
  swing=Math.max(0,swing-dt)
  ready=ease(ready,fighting&&wind<=0&&cool>.47&&rhp<75&&stun<=0?1:0)
  const v=dario.pose(dt,speed,clock,relative)*dt
  if(speed){
   const x=r.x,z=r.z;lleva(x+Math.sin(dario.root.rotation.y+relative)*v,z+Math.cos(dario.root.rotation.y+relative)*v)
   atasco=urbe&&fighting&&d>4&&Math.hypot(r.x-x,r.z-z)<v*.25?atasco+dt:Math.max(0,atasco-dt)
  }
  if((fighting||chase)&&d<.8){
   lleva(r.x+((r.x-p.x)/(d||1)||1)*(.8-d),r.z+(r.z-p.z)*(.8-d)/(d||1))
  }
  if(stun>.1&&fighting){
   if(urbe)lleva(r.x+(r.x-p.x)/(d||1)*stun*dt*2.9,r.z+(r.z-p.z)/(d||1)*stun*dt*2.9)
   else lleva(r.x+Math.sign(r.x-p.x)*stun*dt*2.9,r.z)
  }
  if(urbe)r.y=urbe.altura(r.x,r.z)
  const down=mode==='suelo'||derrotado||mode==='huida'&&remaining>.88
  const old=enemyFall,was=myFall
  enemyFall=clamp(enemyFall+dt*(down?2.45:-1.49));myFall=clamp(myFall+dt*(mode==='caído'&&remaining>.71?2.36:-1.6))
  if(old<.81&&enemyFall>=.81||was<.81&&myFall>=.81)sound('fall',down?r.x-p.x:0)
  // Con la KX-45 el brazo libre ya tiene una postura de alerta propia.
  const meleeGuard=fighting&&weapons.index!==1
  guard=ease(guard,(meleeGuard||attack||charge||block>.1)&&!hold&&!myFall?1:0)
  alert=ease(alert,fighting||chase&&d<3?1:0)
  const lunge=attack?Math.pow(Math.max(0,1-Math.abs(phase-contact)/.36),1.37):0
  gesto(nico,{guard,charge:Math.max(charge*1.64,attack&&phase<contact?Math.sin(phase/contact*Math.PI)*.52:0),punch:lunge,side,flinch:hit/.27,block,fall:myFall,reach:clamp(hold*4),evade:Math.sin(dash/.32*Math.PI)},dt,clock)
  gesto(dario,{guard:alert*(1-enemyFall),charge:wind>0?Math.sin(Math.PI*(1-wind/windTime)*.83):0,punch:swing/.32,side:other,flinch:stun/.38,block:ready,fall:enemyFall,reach:0,evade:0},dt,clock+.7)
  const fatigue=1-stamina/100
  nico.m.torso.rotation.x+=.12*fatigue+.08*(1-hp/100)
  nico.m.head.rotation.x+=.09*fatigue*Math.sin(clock*5)
  dario.m.torso.rotation.z+=.09*(1-rhp/100)*(1-enemyFall)
  weapons.pose(dt,r,!attack&&!charge&&!hold&&!myFall&&!dash&&block<.4,boxes,available&&d<(urbe?24:7)&&facing>.965,input.cursor)
  if(!weapons.active)separarLibres(nico.m)
  enlazar(dt,weapons.active?weapons.index:0,weapons.active?weapons.mount:null)
  separarLibres(dario.m)
  if(moving>1.45&&lastSpeed<1.4)sound('rush')
  lastSpeed=moving
  if(clock>=bounceAt){bounceAt=clock+.68+.058*Math.sin(clock);if(Math.abs(p.x-5.7)<7)sound('court',5.7-p.x)}
  lastA=foot(nico,lastA,moving);lastB=foot(dario,lastB,speed*.86)
  const span=enemyFall?2.36:1.18
  boxes.push([r.x,1.19,r.z,span,1.28,span])
  if(weapons.index)boxes.push([p.x,1.3,p.z,1.57,1.42,1.57])
  if(myFall||hold||attack)boxes.push([p.x,1.2,p.z,2.3,1.21,2.3])
  document.getElementById('rack').hidden=mode==='suelo'||mode==='caído'||mode==='huida'
  const use=padMode?'□':'E',fight=padMode?'R1':'Espacio'
  const msg=mode==='caído'?(document.querySelector('#hud strong').textContent==='OLI'?'Oli':'Nico')+' ha caído':near()?use+(mode==='huida'?' · Guardar el botín':' · Abrir caja fuerte'):mode==='huida'?'Vuelve al taller · '+(padMode?'✕':'Mayús')+' para correr':mode==='suelo'?(d<2.05?'Mantén '+use+' para registrar':'Acércate a Darío')+' · '+Math.ceil(remaining)+' s':mode==='duelo'?(d>1.39?'Acércate a Darío':charge>.3?'Suelta · Golpe fuerte':fight+' · Golpear')+(wind>0?'  /  ¡Esquiva!':''):'Busca a Darío junto a la cancha'
  const ranged=weapons.index&&!near()&&(mode==='reto'||fighting)
  if(practice){
   const done=mode==='suelo'||mode==='caído'
   put('objective',done?(mode==='suelo'?'Darío ha caído':(document.querySelector('#hud strong').textContent==='OLI'?'Oli':'Nico')+' ha caído'):weapons.reloading?'Recargando…':weapons.locked?'Sin munición · Recarga':!lane||d>=7||near()?'Vuelve junto a la cancha':weapons.aiming?'Darío · '+rhp+' %':'Práctica · Darío')
   $('restartRound').hidden=!done
  }else{
  put('objective',ranged?(weapons.locked?'Recuperando energía':wind>0?'¡Esquiva!':padMode?'L2 · Apuntar    R2 · Disparar':'K · Apuntar    J · Disparar'):msg)
  put('note',volatile?'Sin guardado local':clock<until?notice:ranged?(padMode?'Stick derecho · Orientar    → · Cambiar':practice?'Flechas · Mover   K + flechas · Orientar   J · Disparar   G · Postura':'K + flechas · Orientar    V · Cambiar    Q · Esquivar'):fighting?(padMode?'Mantén R1 · Fuerte   L1 · Guardia   ○ · Esquiva':'Mantén espacio · Fuerte   C · Guardia   Q · Esquiva'):mode==='huida'?'En riesgo · '+en(s,'botín')[0]?.nombre+' + 240 $':padMode?'Stick izq. · Mover   Der. · Mirar   ✕ · Correr   △ · Equipo':practice?'Flechas o clic mantenido · Mover   Mayús · Correr   G · Agacharse':'Flechas o WASD · Mover   K + flechas · Mirar   Mayús · Correr   I · Equipo')
  }
  $('stamina').style.width=stamina+'%'
  $('stamina').style.background=stamina<24?'#ff8146':'#f3c07d'
  $('health').style.width=hp+'%';$('enemy').style.width=rhp+'%'
  $('progress').style.width=Math.min(100,hold/1.12*100)+'%'
  $('marker').classList.toggle('danger',wind>0)
 }
 const point=V()
 function marker(camera){
  weapons.marker(camera)
  const home=!urbe&&(mode==='huida'||near()||mode==='caído')
  point.copy(home?caja.position:r);point.y+=home?1.72:mode==='suelo'||derrotado?.65:2.37;point.project(camera)
  // En perspectiva, lo que queda detrás se proyecta invertido.
  if(point.z>1){point.x=point.x<0?2:-2;point.y=0}
  const el=$('marker'),x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
  el.style.left=Math.max(66,Math.min(innerWidth-66,x))+'px';el.style.top=Math.max(92,Math.min(innerHeight-135,y))+'px'
  put('who',(x<56?'◀ ':'')+(home?'CAJA':'DARÍO')+' · '+Math.ceil(distance(p,home?caja.position:r))+' m'+(x>innerWidth-56?' ▶':''))
  $('enemy').parentElement.hidden=home
 }
 // Lo que hace el botón de acción en este momento.
 function accion(){
  if(!urbe||mode==='caído')return ''
  if(mode==='suelo')return distance(p,r)<2.05?'Mantén para registrar a Darío':''
  if(near())return urbe.lleva?'Guardar el paquete':lleno()?'Guardar el botín':'Caja fuerte'
  return urbe.cerca?'Mantén para coger el paquete':''
 }
 const ciudad=u=>{urbe=u}
 const carga=v=>{s.paquete=v;sync()}
 function persigue(x,z){
  if(mode!=='reto'||near()||derrotado||tregua>0)return false
  r.set(x,urbe.altura(x,z),z);mode='duelo';caza=true;persecucion=0;cool=.6;rhp=100;wind=stun=atasco=ready=0;return true
 }
 return {ciudad,carga,persigue,get accion(){return accion()},get progreso(){return Math.min(100,hold/1.12*100)},get cazado(){return caza&&mode==='duelo'},get derrotado(){return derrotado},get blanco(){return !!urbe&&!derrotado&&mode!=='caído'},get vida(){return rhp},get enCasa(){return near()},get modo(){return mode},get bienes(){return s},controls,update,keydown,marker,prepare,fx,get arma(){return weapons.index},get tiro(){return weapons.lift},get focus(){return mode==='duelo'?r:null},get crowd(){return (mode==='duelo'||mode==='suelo')&&(!urbe||Math.abs(r.x)<14&&Math.abs(r.z)<6)?r:null},get menu(){return !!menu},get blocked(){return mode==='caído'||hold>0}}
}
