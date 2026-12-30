# python strumenti/krampus/stringi.py   Le immagini di public/krampus in AVIF, alla stessa grandezza di prima: circa un terzo del peso. Colore pieno (4:4:4), perché i rilievi stanno nei tre colori. Le .jpg e .png di partenza si tolgono; chi è già .avif non si tocca.
import glob,os,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Q={'n':49,'c':52,'r':47}; D='public/krampus/'
def fa(p):
    n=p[:-4]; I=Image.open(p); I.load(); b=io.BytesIO(); I.save(b,'AVIF',quality=Q.get(n[-1],80) if p.endswith('.jpg') else 80,subsampling='4:4:4',speed=3); a=os.path.getsize(p); I.close(); open(n+'.avif','wb').write(b.getvalue()); os.remove(p); return a,len(b.getvalue())
with ThreadPoolExecutor(4) as T: L=list(T.map(fa,sorted(glob.glob(D+'*.jpg')+glob.glob(D+'*.png'))))
print('immagini MB',round(sum(a for a,_ in L)/1e6,2),'->',round(sum(b for _,b in L)/1e6,2),'tutta la cartella',round(sum(os.path.getsize(f) for f in glob.glob(D+'*'))/1e6,2))
