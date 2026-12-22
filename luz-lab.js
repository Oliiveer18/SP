// Se incluye únicamente en la versión de comparación.
const rim=new T.DirectionalLight(0xffe6c4,0)
rim.position.set(-5,4,-8)
scene.add(rim)
const ui=document.getElementById('lightLab')
function lighting(mode){
 const b=mode==='b'
 vestirLab(mode==='c')
 sun.color.set(b?0xffdfb5:0xffca91)
 sun.position.set(...(b?[18,16,9]:[12,13,16]))
 sun.intensity=b?4.05:3.54
 sky.color.set(b?0xb6d6ff:0xb0d5ff)
 sky.groundColor.set(b?0xd59b77:0xb78a70)
 sky.intensity=b?1.92:1.56
 warm.intensity=b?17:13
 rim.intensity=b?1.26:0
 scene.fog.color.set(b?0xafbbcb:0xb08d76)
 scene.fog.near=b?35:37
 scene.fog.far=b?59:64
 ui.dataset.mode=mode
 renderedPose='';dirtySize=true
}
ui.children[0].onclick=()=>lighting('a')
ui.children[1].onclick=()=>lighting('b')
ui.children[2].onclick=()=>lighting('c')
ui.children[3].onclick=()=>{
 if(paused&&zoom>2)detalleLab.click()
 paused=!paused
 ui.children[3].textContent=paused?'▶ Jugar':'Ⅱ Pausa'
}
addEventListener('keydown',e=>{
 if(e.code==='KeyL'&&!e.repeat)lighting(ui.dataset.mode==='c'?'a':'c')
})
lighting('c')
for(let i=0;i<24;i++)update(1/60)
paused=true
zoom=3.45
const detalleLab=document.getElementById('detalleLab')
detalleLab.onclick=()=>{zoom=zoom>2?1.26:3.45;detalleLab.textContent=zoom>2?'Ver calle':'Primer plano'}
