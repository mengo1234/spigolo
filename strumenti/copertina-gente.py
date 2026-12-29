# Il gruppo della pagina iniziale: prende le figure di prove/copertina-pose.json, le ridipinge e le mette tutte insieme, in metri. Fa due gruppi, per lo schermo largo e per il telefono in piedi, e Bomba da solo.
#   python -I strumenti/copertina-gente.py cartella-delle-foto cartella-di-lavoro src/caricamento
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
FOTO, LAV, ESCE = sys.argv[1:4]; POSE = json.load(open('prove/copertina-pose.json', encoding='utf8')); PX = 420; os.makedirs(LAV, exist_ok=True)
APRE = {'g-dj': .7, 'g-maresciallo': .7, 'g-sciatrice': .72, 'k-capo': .62, 'k-destro': .62, 'g-montanaro': .74, 'g-marmotta': .74, 'g-nonna': .74}
def pulisci(n): # le orme lasciate sulla neve dello studio non servono: in basso resta solo quello che sta sotto al corpo
    i = Image.open(f'{FOTO}/{n}.png').convert('RGBA'); w, h = i.size; a = i.getchannel('A').point(lambda v: 255 if v > 40 else 0); q = a.crop((0, 0, w, int(h * .93))).getbbox(); m = Image.new('L', i.size, 0)
    ImageDraw.Draw(m).rectangle((q[0] - 4, 0, q[2] + 4, h), fill=255); v = i.getchannel('A'); i.putalpha(Image.composite(v, Image.new('L', i.size, 0), m)); P = POSE[n]; a = int((P['alta'] - P['basso']) * PX * 1.25); i.resize((int(w * a / h), a), Image.LANCZOS).save(f'{LAV}/{n}.png') # poco più grande di come serve: dipingerla costa in proporzione
def dipingi(n):
    f = f'{LAV}/{n}-d.webp'
    if not os.path.exists(f) or os.path.getmtime(f) < os.path.getmtime(f'{FOTO}/{n}.png'):
        if not n.startswith('bomba'): pulisci(n)
        P = POSE[n]; k = 1.6 if n.startswith('bomba') else 1; r = subprocess.run([sys.executable, '-I', 'strumenti/caricamento-disegni.py', 'figura', f'{FOTO if n.startswith("bomba") else LAV}/{n}.png', f, str(int((P['alta'] - P['basso']) * PX * k)), str(APRE.get(n, .82))], capture_output=True, text=True)
        if r.returncode: print(n, r.stderr[-300:])
    return n
CI = [n for n in POSE if os.path.exists(f'{FOTO}/{n}.png')]
with ThreadPoolExecutor(5) as T: list(T.map(dipingi, CI))
print(len(CI), 'figure')
# x, y (metri, y: quanto sta su chi è dietro), scala, a specchio. Dal fondo in avanti
LARGO = (5.5, 2.95, [('k-capo', .82, .74, 1.12), ('g-cameriera', -2.12, .42, 1), ('g-maresciallo', -1.56, .42, 1), ('g-nonno', -.98, .5, .97), ('g-dj', -.42, .46, 1), ('g-tirolese', 1.22, .46, 1), ('g-montanaro', 1.78, .42, 1), ('g-leopardo', 2.32, .34, 1),
  ('g-maestro', -2.4, .06, 1), ('g-anni80', -1.84, .02, 1), ('g-marmotta', -1.24, .04, 1), ('g-nonna', -.72, .1, 1), ('g-dirndl', .84, .08, 1), ('g-mucca', 1.44, .02, 1), ('g-sciatrice', 1.98, .1, 1), ('g-bambino', 2.42, -.02, 1)])
ALTO = (3.1, 3.95, [('k-capo', .36, 1.42, 1.12), ('g-cameriera', -1.1, 1.3, 1), ('g-nonno', -.46, 1.36, .97), ('g-montanaro', 1.12, 1.26, 1),
  ('g-maresciallo', -1.14, .72, 1), ('g-dj', -.56, .78, 1), ('g-tirolese', .62, .8, 1), ('g-leopardo', 1.2, .68, 1), ('g-nonna', .06, .8, 1),
  ('g-anni80', -1.14, .1, 1), ('g-marmotta', -.58, .16, 1), ('g-dirndl', .56, .16, 1), ('g-mucca', 1.08, .1, 1), ('g-bambino', 1.32, -.16, .95)])
def gruppo(nome, G, qualita):
    W, H, L = G; o = Image.new('RGBA', (int(W * PX), int(H * PX)), (0, 0, 0, 0)); su = max(q[2] for q in L)
    for n, x, y, s in L:
        if n not in CI: print('manca', n); continue
        i = Image.open(f'{LAV}/{n}-d.webp').convert('RGBA'); i = i.resize((int(i.width * s), int(i.height * s)), Image.LANCZOS); t = Image.new('RGBA', i.size, (122, 66, 150, 255)); t.putalpha(i.getchannel('A')); i = Image.blend(i, t, .2 * max(0, y) / su) # chi sta dietro prende un po' del viola dell'aria
        o.alpha_composite(i, (max(0, int((W / 2 + x) * PX - i.width / 2)), int((H - y) * PX - i.height))) if (W / 2 + x) * PX - i.width / 2 >= 0 else o.alpha_composite(i.crop((int(i.width / 2 - (W / 2 + x) * PX), 0, i.width, i.height)), (0, int((H - y) * PX - i.height)))
    print(nome, o.size, o.getbbox()); o.save(f'{ESCE}/{nome}.webp', quality=qualita, alpha_quality=90, method=6)
gruppo('gente-larga', LARGO, 80); gruppo('gente-alta', ALTO, 78)
b = Image.open(f'{LAV}/bomba-scia-d.webp'); b = b.crop(b.getbbox()); print('bomba', b.size); b.save(f'{ESCE}/bomba-scia.webp', quality=86, method=6)
