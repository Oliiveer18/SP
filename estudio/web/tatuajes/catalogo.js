import {pantera} from './pantera.js'
import {libertad} from './libertad.js'
export const catalogo=[{id:'libertad',nombre:'Libertad',zona:'antebrazo-mano',lado:'izquierdo',dibujar:libertad},{id:'pantera',nombre:'Pantera',zona:'antebrazo',lado:'izquierdo',dibujar:pantera}]
export function crearTinta(T,modelo,escala=2){
 const canvas=document.createElement('canvas')
 canvas.width=512*escala;canvas.height=1024*escala
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.scale(escala,escala);modelo.dibujar(c)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.NoColorSpace;tex.anisotropy=4
 return tex
}
