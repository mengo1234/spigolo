from pathlib import Path
import runpy,numpy as np,soundfile as sf
from supertonic import TTS
import onnxruntime as rt
rt.disable_telemetry_events()
studio=runpy.run_path('strumenti/incidi-voci.py')
tts=TTS(model_dir='../audizioni/super',auto_download=False,intra_op_num_threads=1,inter_op_num_threads=1)
dir=Path('../audizioni')
for i,(v,ritmo,seme,battute,pause) in enumerate([
('M3',.955,3101,['Mi chiamo Tòni.','Ho insegnato qui, per cinquant’anni.','La curva la fa la làmina.','Se la tieni in presa… gira da sola.'],[.32,.52,.27,.15]),
('M3',.965,3205,['Io sono Tòni.','È da cinquant’anni che insegno qui.','Vedi? È la làmina che fa la curva.','Tienila in presa… e lo sci gira da solo.'],[.26,.52,.32,.16]),
('M4',.965,3301,['Mi chiamo Tòni.','Ho insegnato qui per cinquant’anni.','La curva, la fa la làmina.','Se la tieni in presa, gira da sola.'],[.26,.47,.29,.15])
]):
 clip=[]
 for j,s in enumerate(battute):
  np.random.seed(seme+j)
  x,_=tts.synthesize(s,tts.get_voice_style(v),lang='it',total_steps=12,speed=ritmo+[0,.015,-.025,.004][j])
  f=dir/f'toni-{i}-{j}.wav'
  sf.write(f,x.ravel(),tts.sample_rate,subtype='FLOAT')
  y=studio['monta'](f)
  clip.extend([y*[.95,.9,1,.92][j],np.zeros(int(pause[j]*24000))])
 sf.write(dir/f'toni-regia{i}.wav',np.concatenate(clip),24000)
 print(i,flush=True)
