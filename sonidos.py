from pathlib import Path
import zipfile,io,json,wave,array,math,base64,sys
def banco():
 if not Path('recursos/Pack_Sonidos_KK.zip').exists():
  return Path('recursos/banco.json').read_text(encoding='utf-8')
 with zipfile.ZipFile('recursos/Pack_Sonidos_KK.zip') as z:
  m=json.loads(z.read('Pack_Sonidos_KK/_proyecto/manifest.json'))
  files={Path(p).name:p for p in z.namelist() if p.endswith('.wav')}
  assert len(files)==151
  bank={}
  for k in 'STEP_walk_01 STEP_walk_02 DASH_start_01 DASH_start_02 BRK_sandbag IMP_sand IMP_ground HIT_marker HIT_kill DEB_metal IMP_wood_01 P1_equip S1_equip P1_shot_02 P1_shot_03 S1_shot_02 S1_shot_03 P1_rel1 P1_rel2 P1_rel3 S1_rel1 S1_rel2 S1_rel3 MAG_pistol_01 MAG_pistol_02 MAG_smg_01 MAG_smg_02 C_9mm_01 C_9mm_02 C_9mm_03 C_45_02 C_45_03 IMP_metal_01 IMP_metal_02 IMP_plastic_01 IMP_plastic_02 C_links_01 C_links_02 DASH_hold_01 DASH_hold_02'.split():
   info=m[k]
   with wave.open(io.BytesIO(z.read(files[Path(info['src']).name]))) as f:
    assert f.getsampwidth()==2
    rate=f.getframerate();n=f.getnchannels()
    x=array.array('h',f.readframes(int(rate*info['trim'])))
   if sys.byteorder!='little':x.byteswap()
   if n>1:x=array.array('h',(sum(x[i:i+n])//n for i in range(0,len(x),n)))
   peak=max(map(abs,x)) or 1
   gain=32766*10**(info['peak']/20)/peak
   y=array.array('h',(int(v*gain*min(1,i/32,(len(x)-1-i)/(rate*info['fade']))) for i,v in enumerate(x)))
   if sys.byteorder!='little':y.byteswap()
   bank[k]=[rate,base64.b64encode(y.tobytes()).decode()]
  return json.dumps(bank,separators=(',',':'))
if __name__=='__main__':print(len(banco()))
