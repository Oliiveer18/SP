import {alto} from '../mirillas.js'
// Lo propio de cada personaje. Uno nuevo solo tiene que añadir su línea.
export const ajustes={
 oli:{mira:{ojo:[.146,.431,.353],inclina:-.08,1:{alto:alto[1],lejos:.62,torso:.17,cuello:.08},2:{alto:alto[2],lejos:.78,torso:.28,cuello:.13}},
  // Guardia alta. Pieza junto al hombro y cuerpo de perfil.
  guardia:{1:{pos:[.42,1.3,.9],giro:[-1.05,-.3,0]},2:{pos:[.12,1.05,1],giro:[-.7,-.75,0]}},
  mejilla:.17,apoyo:.2,bultos:[{x:.615,y:.27,z:.46,a:.22,b:.26,c:.13}],funda:{tela:0x5c1c34,ribete:0x85304d}},
 nico:{mira:{ojo:[.138,.43,.353],inclina:-.08,1:{alto:alto[1],lejos:.62,torso:.17,cuello:.08},2:{alto:alto[2],lejos:.78,torso:.28,cuello:.13}},
  // Guardia baja. Pieza recogida al vientre, lista para subir.
  guardia:{1:{pos:[.1,1,1.05],giro:[.5,-.1,0]},2:{pos:[.14,1.25,1],giro:[.45,-.4,0]}},
  mejilla:.17,apoyo:.18}
}
