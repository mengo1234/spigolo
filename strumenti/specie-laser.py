# Di che specie è ogni albero di public/racines/alberi.dat (che va fatto prima, con strumenti/alberi-laser.py): aggiunge al file un terzo piano.
# Dati della Provincia di Bolzano (CC0). Nella foto all'infrarosso del 2023 il rapporto fra verde e infrarosso è sempre lo stesso per l'abete, al sole e all'ombra, ed è più alto
# per larici, latifoglie e ontani; i secchi in piedi sono grigi. La carta dei tipi di bosco dice dove crescono cirmoli e ontani verdi. Le chiome nella foto sono spostate
# di qualche metro, quindi si guarda a macchie di una ventina di metri. Uso: python3 -I strumenti/specie-laser.py cartella
# Codici: 0 abete, 1 larice, 2 cirmolo, 3 latifoglia, 4 secco in piedi, 5 cespuglio d'ontano.
import gzip, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from provincia import CE, CN, infrarosso, media, prendi, tif
CART = sys.argv[1]; QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'racines')
M = json.load(open(os.path.join(QUI, 'mappa.json'))); A = M['alberi']; w, h, x0, z0 = A['w'], A['h'], A['x0'], A['z0']; W, H = w * 2, h * 2; f = os.path.join(QUI, 'alberi.dat')
q = np.frombuffer(gzip.decompress(open(f, 'rb').read()), np.uint8)[:2 * w * h].reshape(2, h, w); j, i = np.nonzero(q[0])
x, z, alto = (i + ((q[1][j, i] >> 4) + .5) / 16) * 5, (j + ((q[1][j, i] & 15) + .5) / 16) * 5, q[0][j, i] * 0.18 # metri dall'angolo
sopra, terra = [tif(os.path.join(CART, n + '.tif'))[0][:H, :W] for n in ('Elevation', 'Terrain')]
F = infrarosso(CART, x0, z0, W, H).astype(np.float32); luce = F.sum(2); alte = np.kron(np.where((sopra > 0) & (terra > 0), sopra - terra, 0) > 3.5, np.ones((2, 2))) > 0
chiome = alte & ((media(alte, 5) > 0.93) | (np.kron(terra, np.ones((2, 2))) < 1500)) # in alto si guarda solo dentro il bosco: sui bordi l'erba e le strade sembrano larici
def alsole(v, r): # media delle sole chiome, della sola parte al sole
    n = media(chiome, r); s = chiome & (luce > media(luce * chiome, r) / np.maximum(n, 1e-3)); k = media(s, r); return media(v * s, r) / np.maximum(k, 1e-3), k
tinta, quanto = alsole(F[..., 2] / np.maximum(F[..., 0], 1), 6); chiaro, _ = alsole(luce, 6)
a, b = np.clip((x / 1.25).astype(int), 0, W * 2 - 1), np.clip((z / 1.25).astype(int), 0, H * 2 - 1); m = lambda v: v[b, a]; quota = terra[np.clip((z / 2.5).astype(int), 0, H - 1), np.clip((x / 2.5).astype(int), 0, W - 1)]
def zona(*codici):
    I = Image.new('L', (W, H)); d = ImageDraw.Draw(I)
    g = prendi(CART, 'ForestTypes.json', f"https://geoservices6.civis.bz.it/geoserver/p_bz-Forestry/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=p_bz-Forestry:ForestTypes&outputFormat=application/json&srsName=EPSG:25832&bbox={CE + x0},{CN - z0 - h * 5},{CE + x0 + w * 5},{CN - z0},EPSG:25832")
    for t in json.load(open(g))['features']:
        if not codici or t['properties']['WTYP_CODE'] in codici:
            c = t['geometry']['coordinates']
            for p in ([c] if t['geometry']['type'] == 'Polygon' else c): d.polygon([((u - CE - x0) / 2.5, (CN - v - z0) / 2.5) for u, v, *_ in p[0]], fill=255)
    return (np.array(I) > 0)[np.clip((z / 2.5).astype(int), 0, H - 1), np.clip((x / 2.5).astype(int), 0, W - 1)]
caso = np.random.default_rng(11).uniform(0, 1, (h, w))[j, i]; specie = np.zeros(len(x), np.uint8)
spoglio = (m(tinta) > 0.635) & (m(quanto) > 0.04) & (m(chiaro) > 340); macchia = np.clip((m(tinta) - 0.60) / 0.07, 0, 1) # ai bordi della macchia si mescolano
spoglio |= (m(quanto) > 0.04) & (m(chiaro) > 340) & (caso < macchia)
selva = zona() # tutto quello che la carta chiama bosco: a valle lì dentro comandano ancora gli abeti, fuori (rive, siepi, boschetti fra i prati) le chiome chiare sono latifoglie
spoglio |= (quota < 1500) & (m(quanto) > 0.03) & (caso < np.where(selva, (m(chiaro) - 430) / 90, (m(chiaro) - 380) / 50))
specie[spoglio & (quota < 1500)] = 3; specie[spoglio & (quota >= 1500)] = 1
ontano = zona('Ge1', 'Fs10'); specie[ontano & spoglio & (alto < 7)] = 5; specie[zona('Ge1') & (alto < 7)] = 5
specie[(specie == 0) & (quota > 1500) & (caso < 0.035)] = 1                               # il larice solo in mezzo agli abeti, che a macchie non si vede
specie[(specie == 0) & (caso > 0.6) & zona('Zi1')] = 2; specie[(specie == 0) & (quota > 1900) & (caso > 0.94)] = 2 # i cirmoli: la carta ne segna un bosco solo, più qualcuno al limite
# i secchi: una chioma grigia in mezzo al verde, non una strada
vivo = (F[..., 0] - F[..., 1]) / np.maximum(1, F[..., 0] + F[..., 1]); grigio = (media(vivo, 1) < 0.2) & (media(luce, 1) > 0.8 * chiaro) & (media(alte, 4) > 0.97) & (media(vivo, 5) > 0.27) & alte
v = np.kron(np.add.reduceat(np.add.reduceat(grigio, np.arange(0, H * 2, 4), 0), np.arange(0, W * 2, 4), 1), np.ones((4, 4)))[:H * 2, :W * 2]; secco = (m(v) >= 3) & (alto > 9) & (specie == 0); specie[secco] = 4
piano = np.zeros((h, w), np.uint8); piano[j, i] = specie; open(f, 'wb').write(gzip.compress(q.tobytes() + piano.tobytes(), 9, mtime=0))
n = len(x); print(n, {k: f'{100 * (specie == c).sum() / n:.1f}%' for c, k in enumerate(('abete', 'larice', 'cirmolo', 'latifoglia', 'secco', 'ontano'))}, os.path.getsize(f))
