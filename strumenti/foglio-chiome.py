# Il foglio per il voto dei capelli: sopra prima, sotto dopo, stesse persone. python strumenti/foglio-chiome.py <cartella con chiome-prima e chiome-dopo> <uscita>
import sys, glob, os
from PIL import Image, ImageDraw
D, F = sys.argv[1], sys.argv[2]; os.makedirs(F, exist_ok=True)
def trova(v): return {os.path.basename(p): p for p in glob.glob(f'{D}/**/chiome-{v}/*.jpg', recursive=True)}
A, B = trova('prima'), trova('dopo')
for n in sorted(B):
    L = [(t, Image.open(q[n])) for t, q in (('PRIMA', A), ('DOPO', B)) if n in q]; w = max(i.width for _, i in L); o = Image.new('RGB', (w, sum(i.height + 26 for _, i in L)), '#111'); y = 0
    for t, i in L: ImageDraw.Draw(o).text((8, y + 6), f'{t} - {n[:-4]}', fill='#fff'); o.paste(i, (0, y + 26)); y += i.height + 26
    o.save(f'{F}/{n}', quality=90)
print(len(B), 'fogli,', sum(n in A for n in B), 'con prima e dopo')
