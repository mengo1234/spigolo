# Le piste come sono. Centro e larghezza vengono da quattro segni messi insieme: gli alberi (alberi.dat, da strumenti/alberi-laser.py, che va fatto prima),
# il registro ufficiale delle piste da sci della Provincia di Bolzano (CC0) con le sue isole fuori pista, il terreno spianato (il laser lo vede liscio, il resto è gobbe)
# e i cespugli scuri nella foto aerea 2023. In public/racines/mappa.json `l` è la larghezza punto per punto; `w` resta quella buona per tutta la pista.
# Uso: python3 -I strumenti/piste-laser.py cartella   (la stessa di alberi-laser.py; lì resta la copia dei tracciati di OpenStreetMap)
import gzip, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from provincia import CE, CN, prendi, tif
CART = sys.argv[1]; QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'racines')
M = json.load(open(os.path.join(QUI, 'mappa.json'))); copia = os.path.join(CART, 'piste-osm.json')
if not os.path.exists(copia): assert not any('l' in p for p in M['piste']); json.dump(M['piste'], open(copia, 'w'))
P0 = json.load(open(copia)); A = M['alberi']; q = np.frombuffer(gzip.decompress(open(os.path.join(QUI, 'alberi.dat'), 'rb').read()), np.uint8).reshape(2, A['h'], A['w'])
j, i = np.nonzero(q[0]); T = np.stack([A['x0'] + (i + ((q[1][j, i] >> 4) + .5) / 16) * 5, A['z0'] + (j + ((q[1][j, i] & 15) + .5) / 16) * 5], 1)
G = {}
for t in T: G.setdefault((int(t[0] // 40), int(t[1] // 40)), []).append(t)
G = {k: np.array(v) for k, v in G.items()}
# dove si può battere, su una griglia di 2,5 m
Z, zx, zz = tif(os.path.join(CART, 'Terrain.tif')); D = 2.5; HH, WW = [v // 2 * 2 for v in Z.shape]; Z = Z[:HH, :WW]
def media(a, r): b = np.pad(a.astype(np.float64), r + 1, 'edge').cumsum(0).cumsum(1); n = 2 * r + 1; return ((b[n:, n:] - b[:-n, n:] - b[n:, :-n] + b[:-n, :-n]) / n / n)[:a.shape[0], :a.shape[1]]
g = Z - media(Z, 3); mosso = media(np.sqrt(media(g * g, 2)), 1)
f = prendi(CART, 'piste-ufficiali.json', f'https://geoservices1.civis.bz.it/geoserver/p_bz-TerritorialPlans/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=p_bz-TerritorialPlans:SkiPlan-SkiRuns&outputFormat=application/json&srsName=EPSG:25832&bbox={CE + zx},{CN - zz - HH * D},{CE + zx + WW * D},{CN - zz},EPSG:25832')
I = Image.new('L', (WW, HH)); d = ImageDraw.Draw(I)
for F in json.load(open(f))['features']:
    for c in ([F['geometry']['coordinates']] if F['geometry']['type'] == 'Polygon' else F['geometry']['coordinates']):
        for k, a in enumerate(c): d.polygon([((x - CE - zx) / D, (CN - y - zz) / D) for x, y, *_ in a], fill=0 if k else 255)
dentro = np.array(I) > 0
foto = np.vstack([np.hstack([np.array(Image.open(os.path.join(CART, f'foto{i}{j}.jpg')).convert('L')) for i in range(2)]) for j in range(2)]).astype(float); foto = foto.reshape(HH, 2, WW, 2).mean((1, 3))
bosco = np.zeros((HH, WW)); a, b = ((T - [zx, zz]) / D).astype(int).T; k = (a >= 0) & (b >= 0) & (a < WW) & (b < HH); bosco[b[k], a[k]] = 1
scuro = (media(foto, 1) < media(foto, 24) * 0.8) & (media(bosco, 9) * 361 < 3) # cespugli in mezzo al prato; vicino agli alberi lo scuro è la loro ombra
media9 = media(dentro, 4); libero = dentro & (mosso < 0.4) & ~scuro
for R in M['rifugi']: a, b = (R['p'][0] - zx) / D, (R['p'][1] - zz) / D; jj, ii = np.ogrid[:HH, :WW]; libero &= (ii - a) ** 2 + (jj - b) ** 2 > (17 / D) ** 2 # attorno ai rifugi si cammina
def campo(c, n):
    """Quanti metri si può battere dai due lati di un punto: ci si ferma dove per 7 metri di fila non è pista."""
    o = []
    for v in (-1, 1):
        fermo, r = 0, 0.0
        while r < 40 and fermo < 3:
            r += D; a, b = int((c[0] + n[0] * v * r - zx) / D), int((c[1] + n[1] * v * r - zz) / D); fermo = 0 if 0 <= a < WW and 0 <= b < HH and libero[b, a] else fermo + 1
        o.append(r - fermo * D)
    return o
PASSO, ARIA = 12, 2.2      # metri fra un punto e l'altro; metri fra il bordo e i primi rami
def fila(P, passo):
    L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); s = np.linspace(0, L[-1], max(2, int(round(L[-1] / passo)) + 1)); return np.stack([np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])], 1), s
def liscia(a, r):
    k = np.exp(-(np.arange(-3 * r, 3 * r + 1) / r) ** 2 / 2); b = np.pad(a, 3 * r, 'edge'); return np.convolve(b, k / k.sum(), 'valid')
def mediana(a, r): b = np.pad(a, r, 'edge'); return np.median(np.stack([b[k:k + len(a)] for k in range(2 * r + 1)]), 0)
def lati(c, n, t):
    L = []
    for u in (-2, -1, 0, 1, 2):
        for v in (-2, -1, 0, 1, 2):
            g = G.get((int(c[0] // 40) + u, int(c[1] // 40) + v))
            if g is not None: L.append(g)
    if not L: return 99, 99
    d = np.vstack(L) - c; a = d @ n; qui = np.abs(d @ t) < PASSO * 0.6; s, r = -a[qui & (a <= 0)], a[qui & (a > 0)]; return min(99, s.min()) if len(s) else 99, min(99, r.min()) if len(r) else 99
nuove = []
for p in P0:
    P, s = fila(np.array([c[:2] for c in p['p']], float), PASSO); w = np.full(len(P), p['w'] / 2, float); tocca = 0
    if len(P) < 5: nuove.append(p); continue
    orlo = np.clip(np.minimum(s, s[-1] - s) / 40, 0, 1)        # ai capi resta dov'è: lì si attaccano le altre piste
    vera = [0 <= (x - zx) / D < WW and 0 <= (z - zz) / D < HH and media9[int((z - zz) / D), int((x - zx) / D)] > 0.2 for x, z in P] # il tratto è nel registro
    for giro in range(3):
        t = np.gradient(P, axis=0); t /= np.maximum(1e-6, np.hypot(*t.T))[:, None]; n = np.stack([-t[:, 1], t[:, 0]], 1); sposta, mezza = np.zeros(len(P)), np.full(len(P), p['w'] / 2, float); quanti, prato = 0, np.zeros(len(P))
        for k in range(len(P)):
            a, b = lati(P[k], n[k], t[k]); prato[k] = min(a, b) > 45
            if vera[k]:
                u, v = campo(P[k], n[k])
                if u + v > 14: a, b = min(a, u + ARIA), min(b, v + ARIA)
            if a + b < 15: continue                            # più stretto di così è un rilievo vecchio: la pista è venuta dopo
            if a < 58 and b < 58: sposta[k] = (b - a) / 2; mezza[k] = (a + b) / 2 - ARIA; quanti += 1
            elif min(a, b) < p['w'] / 2 + ARIA: sposta[k] = (p['w'] / 2 + ARIA - min(a, b)) * (1 if a < b else -1); quanti += 1
        if giro == 0: tocca = quanti
        def dolce(a, r): u = liscia(prato, 2); return liscia(a, r) * (1 - u) + liscia(mediana(a, 2), 4) * u # sui prati curve larghe, nel bosco si segue il bordo
        P = P + n * (dolce(mediana(np.clip(sposta, -16, 16), 1), 1) * orlo)[:, None]
        m = np.pad(np.clip(mediana(mezza, 1), 8, 30), 1, 'edge'); w = dolce(np.minimum(np.minimum(m[:-2], m[2:]) + 3, m[1:-1]), 2) # slarghi e strettoie dolci
        P = np.stack([np.concatenate([[P[0, c]], (P[:-2, c] + 2 * P[1:-1, c] + P[2:, c]) / 4, [P[-1, c]]]) for c in (0, 1)], 1)
    if tocca < 3: nuove.append(p); continue
    w = p['w'] / 2 + (w - p['w'] / 2) * np.clip(np.minimum(s, s[-1] - s) / 25, 0, 1)
    nuove.append({**p, 'w': int(round(min(p['w'], 2 * np.percentile(w, 15)))), 'p': [[round(float(a), 1), round(float(b), 1)] for a, b in P], 'l': [round(float(v) * 2, 1) for v in w]})
    print(p['n'] or '-', p['w'], '→', nuove[-1]['w'], 'larga da %.0f a %.0f' % (2 * w.min(), 2 * w.max()), 'punti', len(p['p']), '→', len(P))
M['piste'] = nuove; json.dump(M, open(os.path.join(QUI, 'mappa.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
