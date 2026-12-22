import {Vector3,Quaternion,Euler} from 'three'
// Referencia común en el espacio de la chaqueta, incluso durante la zancada.
export const origenFunda=new Vector3(-.745,.29,.49)
export const giroFunda=new Quaternion().setFromEuler(new Euler(.04,.64,.08,'YXZ'))
