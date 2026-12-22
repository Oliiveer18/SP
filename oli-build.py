from pathlib import Path
import sys
sys.path.insert(0,str(Path('estudio').resolve()))
import pareja,ropa

def actores(profiles,normal,movimiento):
    modelo=movimiento(pareja.nico)
    oli=ropa.edition(profiles[profiles.index('function create('):].replace('/* MODELO */',modelo),True)
    oli=oli.replace('function create(look,id){','function crearOli(look,id){const sharedPaint=new Map(),sharedCloth=new Map()')
    oli=oli.replace("new T.TextureLoader().load('./tinta.png?v=2')","ink")
    assert 'tinta.png' not in oli and 'avanceOblicuo' in oli
    return pareja.base.splitlines()[0]+'\n'+profiles.replace('/* MODELO */',normal)+'\n'+oli
