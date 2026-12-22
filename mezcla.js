// Banco PCM local, sin peticiones de red. Solo se convierte cada pista al primer uso.
export function mezcla(bank){
 let ctx,bus,voices=0,muted=false,step=0,swish=0
 const cache=new Map()
 const button=document.getElementById('sound')
 const stages={},recent={},channels={combate:1,pasos:.94,armas:.78,barrio:.56,interfaz:.86}
 let meter,data,queued=null
 function status(){
  const live=ctx?.state==='running'&&!muted
  button.textContent=muted?'Audio ×':live?'Audio ✓':'Activar audio'
  button.setAttribute('aria-pressed',String(live))
 }
 async function start(){
  if(!window.AudioContext||muted)return
  try{
   if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive'})
    bus=ctx.createDynamicsCompressor();bus.threshold.value=-12;bus.ratio.value=5;bus.attack.value=.004;bus.release.value=.14
    meter=ctx.createAnalyser();meter.fftSize=256;data=new Uint8Array(256)
    bus.connect(meter).connect(ctx.destination)
    for(const [name,value] of Object.entries(channels)){
     const gain=ctx.createGain();gain.gain.value=value;gain.connect(bus);stages[name]=gain
    }
    ctx.onstatechange=status
   }
   if(ctx.state!=='running')await ctx.resume()
   status()
   if(queued){const [event,stamp]=queued;queued=null;if(performance.now()-stamp<300)sound(...event)}
  }catch{status()}
 }
 for(const evt of ['keydown','pointerdown','gamepadconnected'])window.addEventListener(evt,e=>{if(e.target!==button&&ctx?.state!=='running')start()},{passive:true})
 button.onclick=async()=>{
  if(ctx?.state==='running'&&!muted){muted=true;await ctx.suspend().catch(()=>{});status()}
  else{muted=false;await start();sound('ui')}
 }
 status()
 function sample(id){
  if(cache.has(id))return cache.get(id)
  const [hz,encoded]=bank[id],str=atob(encoded),b=ctx.createBuffer(1,str.length/2,hz),out=b.getChannelData(0)
  for(let i=0;i<out.length;i++)out[i]=((str.charCodeAt(2*i+1)<<24>>16)+str.charCodeAt(i*2))/32768
  cache.set(id,b);return b
 }
 function play(id,vol,rate,pos,limit=.6,cut=17000,offset=0,channel="combate"){
  if(!ctx||ctx.state!=='running'||muted||voices>=(channel==="barrio"?7:16))return
  const src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner(),t=ctx.currentTime+offset
  src.buffer=sample(id);src.playbackRate.value=rate*(.963+Math.random()*.074)
  const len=Math.min(limit,src.buffer.duration/src.playbackRate.value)
  g.gain.setValueAtTime(vol/(1+.075*pos*pos),t);g.gain.setValueAtTime(vol/(1+.075*pos*pos),t+len*.6);g.gain.linearRampToValueAtTime(0,t+len)
  pan.pan.value=Math.tanh(pos*.29)
  if(cut<16000){const f=ctx.createBiquadFilter();f.frequency.value=cut;src.connect(f).connect(g)}else src.connect(g)
  g.connect(pan).connect(stages[channel]);voices++
  src.onended=()=>{voices--;src.disconnect();g.disconnect();pan.disconnect()}
  src.start(t);src.stop(t+len+.005)
 }
 function pick(prefix,variants){
  const n=recent[prefix]===undefined?Math.floor(Math.random()*variants.length):(recent[prefix]+1+Math.floor(Math.random()*(variants.length-1)))%variants.length
  recent[prefix]=n;return prefix+variants[n]
 }
 function sound(kind,x=0,power=1,bounce=0){
  if(muted)return
  if(ctx?.state!=='running'){if(!['step','court'].includes(kind))queued=[[kind,x,power],performance.now()];return}
  if(kind==='case')play(power===1?pick('C_45_0',[2,3]):pick('C_9mm_0',[1,2,3]),bounce?.085:.33,bounce?1.19:1,x,.48,14500,0,'armas')
  if(kind==='mag')play(pick(power===1?'MAG_pistol_0':'MAG_smg_0',[1,2]),bounce?.11:.53,1,x,.65,13500,0,'armas')
  if(kind.startsWith('rel'))play((power===1?'P1_':'S1_')+kind,.54,1,x,.52,15000,0,'armas')
  if(kind==='brasa')play(pick('P1_shot_0',[2,3]),.76,.91,x,.79,13000,0,'armas')
  if(kind==='marea')play(pick('S1_shot_0',[2,3]),.48,1.14,x,.5,11000,0,'armas')
  if(kind==='equip')play(power===1?'P1_equip':'S1_equip',.46,1,x,.48,13000,0,'armas')
  if(kind==='ui')play(pick('C_links_0',[1,2]),.24,1.32,0,.18,6400,0,'interfaz')
  if(kind==='court')play(pick('IMP_plastic_0',[1,2]),.19,.67,x,.18,740,0,'barrio')
  if(kind==='spark')play(pick('IMP_metal_0',[1,2]),.24,1.18,x,.21,5200,.023,'armas')
  if(kind==='rush')play(pick('DASH_hold_0',[1,2]),.10,.88,x,.36,2600,0,'pasos')
  if(kind==='step')play('STEP_walk_0'+(1+step++%2),.135*power,.97+.09*power,x,.25,16000,0,'pasos')
  if(kind==='swing'||kind==='dodge')play('DASH_start_0'+(1+swish++%2),kind==='dodge'?.26:.13,kind==='dodge'?1:1.55,x,.25,4400)
  if(kind==='hit'||kind==='block'){
   play('BRK_sandbag',.68*power,kind==='block'?1.04:.75,x,.24,kind==='block'?560:1150)
   play('IMP_wood_01',.24*power,.81,x,.098,2300)
   if(kind==='hit')play('HIT_marker',.115,1,x,.1,5400,.012)
  }
  if(kind==='fall'){play('IMP_ground',.46,.75,x,.42,1600);play('IMP_sand',.28,.78,x,.38,3400,.031);play('HIT_kill',.09,.92,x,.24)}
  if(kind==='safe')play('DEB_metal',.24,1.32,x,.26,5900)
 }

 let last=0,display=0,peakHold=0
 sound.tick=(pad)=>{
  if(ctx?.state!=='running'&&!muted&&pad?.buttons.some(b=>b.pressed)&&performance.now()-last>1000){last=performance.now();start()}
  if(!meter||muted||ctx.state!=='running')return
  meter.getByteTimeDomainData(data)
  let peak=0;for(const x of data)peak=Math.max(peak,Math.abs(x-128))
  peakHold=Math.max(peakHold*.87,Math.min(100,peak*2))
  const value=Math.round(peakHold/5)*5
  if(display!==value){display=value;button.style.setProperty('--level',value+'%')}
 }
 return sound
}
