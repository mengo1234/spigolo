# Prepara il mondo aperto di Racines: rilievo vicino e lontano, piste, impianti e rifugi alle coordinate vere.
# Uso: python -I aperto.py cartella_dati  (dentro servono scaricati/area.tif, largo.tif, osm.json)
import sys, json, math, gzip, re, os
import numpy as np
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
DATI = sys.argv[1]; USCITA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'racines')
os.makedirs(USCITA, exist_ok=True)

def utm32(lat, lon):
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); ep = e2 / (1 - e2); k = 0.9996
    p, l = math.radians(lat), math.radians(lon - 9)
    N = a / math.sqrt(1 - e2 * math.sin(p) ** 2); T = math.tan(p) ** 2; C = ep * math.cos(p) ** 2; A = l * math.cos(p)
    M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * math.sin(4 * p) - (35 * e2 ** 3 / 3072) * math.sin(6 * p))
    return (k * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5 / 120) + 500000,
            k * (M + N * math.tan(p) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep) * A ** 6 / 720)))

def tif(nome):
    im = Image.open(os.path.join(DATI, 'scaricati', nome)); a = np.array(im).astype(np.float64); t = im.tag_v2[34264]
    buono = (a > 100) & (a < 5000); a = np.where(buono, a, np.min(a[buono]))
    return dict(a=a, x0=t[3], y0=t[7], d=t[0])
A, L = tif('area.tif'), tif('largo.tif')

def campiona(T, E, N):
    """Interpolazione bilineare; E e N sono matrici. Restituisce quote e quanto il punto è dentro (metri dal bordo)."""
    a = T['a']; i = (E - T['x0']) / T['d'] - .5; j = (T['y0'] - N) / T['d'] - .5
    dentro = np.minimum.reduce([i, a.shape[1] - 1 - i, j, a.shape[0] - 1 - j]) * T['d']
    i = np.clip(i, 0, a.shape[1] - 1.001); j = np.clip(j, 0, a.shape[0] - 1.001); I = i.astype(int); J = j.astype(int); u = i - I; v = j - J
    h = a[J, I] * (1 - u) * (1 - v) + a[J, I + 1] * u * (1 - v) + a[J + 1, I] * (1 - u) * v + a[J + 1, I + 1] * u * v
    return h, dentro

def quota(E, N):
    h, d = campiona(A, np.asarray(E, float), np.asarray(N, float)); g, _ = campiona(L, np.asarray(E, float), np.asarray(N, float))
    k = np.clip(d / 120, 0, 1)
    return g + (h - g) * k

riq = json.load(open(os.path.join(DATI, 'lavoro', 'riquadri.json')))
x1, y1, x2, y2 = riq['area']; CE, CN = round((x1 + x2) / 2), round((y1 + y2) / 2); H0 = 1800
PASSO = 5; MARG = 480
W = int((x2 - x1 + 2 * MARG) / PASSO) + 1; H = int((y2 - y1 + 2 * MARG) / PASSO) + 1
ex0, nz0 = x1 - MARG, y2 + MARG   # angolo nord-ovest
E, N = np.meshgrid(ex0 + np.arange(W) * PASSO, nz0 - np.arange(H) * PASSO)
vicino = quota(E, N)
# lontano: 26 km a 100 m
CE, CN = round((x1 + x2) / 2), round((y1 + y2) / 2)
def anello(passo, mezzo):   # quadrato di lato 2*mezzo centrato sulla zona, nodi allineati a multipli di 200 m
    n = int(2 * mezzo / passo) + 1
    ee, nn = np.meshgrid(CE - mezzo + np.arange(n) * passo, CN + mezzo - np.arange(n) * passo)
    return dict(h=quota(ee, nn), passo=passo, w=n, x0=-mezzo, z0=-mezzo)
anelli = [anello(50, 5200), anello(200, 12800)]

def impacca(h):
    q = np.clip(np.round((h - 500) * 10), 0, 65535).astype(np.int64)
    d = np.diff(np.concatenate([np.zeros((q.shape[0], 1), np.int64), q], axis=1), axis=1)   # differenze lungo la riga: si comprimono bene
    return (d % 65536).astype('<u2').tobytes()
with open(os.path.join(USCITA, 'rilievo.dat'), 'wb') as f: f.write(gzip.compress(impacca(vicino), 9, mtime=0))   # le montagne lontane stanno in paesaggio.dat

# x = est, z = sud (come nel gioco)
loc = lambda e, n: [round(e - CE, 1), round(CN - n, 1)]
d = json.load(open(os.path.join(DATI, 'scaricati', 'osm.json'), encoding='utf8'))['elements']
def linea(e): return [utm32(g['lat'], g['lon']) for g in e['geometry']]
def q1(p): return float(quota(np.array([p[0]]), np.array([p[1]]))[0])
def dentro(p): return ex0 + 40 < p[0] < ex0 + (W - 1) * PASSO - 40 and nz0 - (H - 1) * PASSO + 40 < p[1] < nz0 - 40

COLORE = dict(novice='blu', easy='blu', intermediate='rossa', advanced='nera', expert='nera')
piste = []
for e in d:
    t = e.get('tags', {})
    if e['type'] != 'way' or t.get('piste:type') not in ('downhill', 'connection') or t.get('area') == 'yes': continue
    l = linea(e)
    if not all(dentro(p) for p in l): continue
    if q1(l[0]) < q1(l[-1]): l = l[::-1]     # dall'alto in basso
    nome = (t.get('piste:name') or t.get('name') or '').split(' - ')[0]
    nome = re.sub(r'^\d+\w?\s+', '', nome)
    ref = t.get('piste:ref') or t.get('ref') or ''
    collega = t.get('piste:type') == 'connection' or nome.startswith('Verbindung')
    if nome.startswith('Verbindung'): nome = 'Collegamento ' + nome[11:]
    piste.append(dict(n=nome, r=ref, c=COLORE.get(t.get('piste:difficulty'), 'rossa'), w=22 if collega else dict(blu=40, rossa=34, nera=30)[COLORE.get(t.get('piste:difficulty'), 'rossa')], p=[loc(*p) for p in l]))

SPEC = {'Enzian': dict(nome='Enzian', posti=8, cupola=True, colore=0x1aa6b4), 'Rinneralm': dict(nome='Rinneralm', posti=6, cupola=True, colore=0x3c444d), 'Saxner': dict(nome='Saxner', posti=6, cupola=True, colore=0x1aa6b4),
        'Kalcher': dict(nome='Malga Calice', posti=4, cupola=True, colore=0x1d55b8), 'Wasserfaller': dict(nome='Wasserfalleralm', posti=4, cupola=True, colore=0x1aa6b4), 'Blosegg': dict(nome='Blosegg', posti=2, cupola=False, colore=0x1657b8),
        'Ratschings': dict(nome='Racines-Giovo', posti=8, tipo='cabinovia', colore=0xc4161c)}
impianti = []
for e in d:
    t = e.get('tags', {}); tipo = t.get('aerialway')
    if e['type'] != 'way' or tipo not in ('chair_lift', 'gondola'): continue
    l = linea(e)
    if q1(l[0]) > q1(l[-1]): l = l[::-1]     # da valle a monte
    nome = next((s for k, s in SPEC.items() if k.lower() in t.get('name', '').lower()), None)
    if not nome: continue
    impianti.append(dict(**nome, valle=loc(*l[0]), monte=loc(*l[-1])))

rifugi = []; visti = set()
for e in d:
    t = e.get('tags', {})
    if not t.get('name') or not (t.get('tourism') == 'alpine_hut' or t.get('amenity') == 'restaurant'): continue
    g = e.get('geometry') or ([e] if 'lat' in e else None)
    if not g and 'bounds' in e: b = e['bounds']; g = [dict(lat=(b['minlat'] + b['maxlat']) / 2, lon=(b['minlon'] + b['maxlon']) / 2)]
    if not g: continue
    p = utm32(sum(q['lat'] for q in g) / len(g), sum(q['lon'] for q in g) / len(g))
    nome = t['name'].split(' -')[0].strip()
    if not dentro(p) or any(math.dist(p, v) < 25 for v, _ in visti) or any(n == nome for _, n in visti): continue
    visti.add((p, nome)); rifugi.append(dict(n=nome, p=loc(*p)))

# i boschi veri (OpenStreetMap): quanta parte di ogni cella di 10 m è bosco, sul quadrato dell'anello vicino
def anelli_chiusi(pezzi):
    """I contorni di un multipoligono arrivano a tratti: si cuciono capo con capo."""
    pezzi = [[(g['lat'], g['lon']) for g in p] for p in pezzi]; fuori = []
    while pezzi:
        a = pezzi.pop()
        while a[0] != a[-1]:
            for k, b in enumerate(pezzi):
                if b[0] == a[-1]: a = a + b[1:]
                elif b[-1] == a[-1]: a = a + b[::-1][1:]
                else: continue
                pezzi.pop(k); break
            else: break
        if len(a) > 2: fuori.append(a)
    return fuori
BP, BM, S = 10, 5200, 4    # passo, mezzo lato, sovracampionamento
BW = int(2 * BM / BP) + 1
tela = Image.new('L', (BW * S, BW * S), 0); penna = ImageDraw.Draw(tela)
def disegna(giro, v):
    pt = []
    for la, lo in giro:
        e, n = utm32(la, lo); pt.append(((e - (CE - BM)) / BP * S + S / 2, ((CN + BM) - n) / BP * S + S / 2))
    penna.polygon(pt, fill=v)
foreste = json.load(open(os.path.join(DATI, 'boschi', 'boschi.json'), encoding='utf8'))['elements']
rel = [e for e in foreste if e['type'] == 'relation']; usate = set()
for ruolo, v in (('outer', 255), ('inner', 0)):
    for e in rel:
        m = [x for x in e['members'] if x['type'] == 'way' and x.get('geometry') and (x.get('role') or 'outer') == ruolo]
        usate.update(x['ref'] for x in m)
        for g in anelli_chiusi([x['geometry'] for x in m]): disegna(g, v)
for e in foreste:
    if e['type'] == 'way' and e['id'] not in usate and e.get('geometry'): disegna([(g['lat'], g['lon']) for g in e['geometry']], 255)
bosco = np.array(tela.resize((BW, BW), Image.BOX))
with open(os.path.join(USCITA, 'bosco.dat'), 'wb') as f: f.write(gzip.compress(bosco.tobytes(), 9, mtime=0))
print('boschi', BW, 'coperto', round(float((bosco > 127).mean()), 3))

json.dump(dict(bosco=dict(passo=BP, w=BW, x0=-BM, z0=-BM), passo=PASSO, w=W, h=H, x0=round(ex0 - CE, 1), z0=round(CN - nz0, 1), h0=H0, anelli=[dict(passo=a['passo'], w=a['w'], x0=a['x0'], z0=a['z0']) for a in anelli],
               piste=piste, impianti=impianti, rifugi=rifugi), open(os.path.join(USCITA, 'mappa.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('vicino', W, H, round(float(vicino.min())), round(float(vicino.max())), 'anelli', [a['w'] for a in anelli], round(float(anelli[1]['h'].max())))
print('piste', len(piste), 'impianti', [i['nome'] for i in impianti], 'rifugi', [r['n'] for r in rifugi])
