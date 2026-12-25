import assert from 'node:assert/strict'
import {libre,toca} from './camara-hombro.js'
const v=(x,y,z)=>({x,y,z})
// Muro del taller: frena la cámara antes de tocarlo y no afecta en la acera.
const t=libre(v(-4,1.5,2),v(-4,1.5,-1))
assert(Math.abs(2-3*t-.5)<1e-6,'se detiene delante del muro')
assert.equal(libre(v(-4,1.5,2),v(4,1.5,2)),1)
assert.equal(libre(v(5,1.5,-4),v(5,1.5,-1)),1,'dentro de la cancha')
assert(libre(v(5,1.5,-8),v(5,1.5,-11))<.7,'edificio del fondo')
assert(libre(v(10.5,1.5,-3),v(13,1.5,-3))<.3,'lateral de la cancha')
// Rayo de la mira contra el cuerpo de Darío.
const d=v(0,0,1),p=v(0,0,4)
assert(Math.abs(toca(v(0,1.2,0),d,p)-3.64)<1e-6)
assert.equal(toca(v(.5,1.2,0),d,p),Infinity,'al lado')
assert.equal(toca(v(0,2.2,0),d,p),Infinity,'por encima')
assert.equal(toca(v(0,1.2,6),d,p),Infinity,'detrás')
console.log('OK · cámara al hombro: paredes y punto de mira')
