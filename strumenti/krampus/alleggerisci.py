# python strumenti/krampus/alleggerisci.py   Riscrive le immagini di public/krampus a qualità 75 (errore medio 1,5-2 livelli su 255): tutta la cartella deve stare sotto 30 MB. Chi lo è già resta com'è.
import glob,os,io
from PIL import Image
RIF=Image.new('RGB',(8,8)); b=io.BytesIO(); RIF.save(b,'JPEG',quality=77); LIM=sum(Image.open(b).quantization[0]); prima=dopo=0
for p in sorted(glob.glob('public/krampus/*.jpg')):
    a=os.path.getsize(p); prima+=a; I=Image.open(p); I.load()
    if sum(I.quantization[0])<LIM:
        b=io.BytesIO(); I.save(b,'JPEG',quality=75,subsampling=0 if p.endswith('-n.jpg') else 2,optimize=True,progressive=True)
        if len(b.getvalue())<a: open(p,'wb').write(b.getvalue())
    dopo+=os.path.getsize(p)
print('immagini MB',round(prima/1e6,1),'->',round(dopo/1e6,1),'tutta la cartella',round(sum(os.path.getsize(f) for f in glob.glob('public/krampus/*'))/1e6,1))
