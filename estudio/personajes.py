"""Nico y Oli para la partida, desde los mismos modelos aprobados en el taller.

Añade solo lo que la partida necesita. Marcha en cualquier dirección, agachado y velocidad real.
Los acabados, el carácter y los ajustes de equipo se montan en personajes.js.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from pelo import fundido,fundir,n,bundle

def cambiar(t,a,b):
    assert t.count(a)==1,(t.count(a),a)
    return t.replace(a,b)

def generar(movimiento):
    for nombre,src in (('oli',fundido),('nico',fundir(n)+'\nconst outfits=inicial;export function nicoReal(){return create(profiles[0],0)}')):
        antes=src
        src=movimiento(src)
        for clave in ('avanceOblicuo','lateral*.28','apoyoLateral(p,g)','-.79*(m.duck||0)','.29*(m.duck||0)'):
            assert clave in src or clave=='avanceOblicuo',clave
        src=cambiar(src,'import {gait,mix,step,pelvis} from','import {gait,mix,step,pelvis,apoyoLateral,avanceOblicuo} from')
        src=cambiar(src,'pose(dt,want,t){','pose(dt,want,t,direction=0){')
        src=cambiar(src,'  locomotion(m);','  const diff=direction-(m.direction||0);m.direction=(m.direction||0)+Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*21));locomotion(m);')
        src=cambiar(src,'  }\n }}\n}','  }\n  return avanceOblicuo(g,Math.sin(m.direction),1+.013*sin(t*1.72+id))*.32\n }}\n}')
        assert src!=antes
        bundle(src,f'estudio/{nombre}-partida.js')
