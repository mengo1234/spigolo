# Gli alberi veri di tutta la montagna → public/racines/alberi.dat e i contorni del bosco in public/racines/bosco.dat.
# Dati della Provincia di Bolzano (licenza CC0): modello laser della superficie meno quello del terreno (2,5 m) = altezza delle piante; la foto aerea 2023 dice
# quali ci sono ancora. Uso: python3 -I strumenti/alberi-laser.py cartella   (scarica lì una volta sola, circa 20 MB)
import gzip, json, math, os, struct, subprocess, sys, zlib
import numpy as np
from PIL import Image
from numpy.lib.stride_tricks import sliding_window_view
CART = sys.argv[1]; QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'racines'); os.makedirs(CART, exist_ok=True)
CE, CN = 675715.46, 5191350.06             # l'origine del gioco in UTM 32 (EPSG:25832)
M = json.load(open(os.path.join(QUI, 'mappa.json'))); D = 2.5
X0, Z0 = M['x0'], M['z0']; W, H = int((M['w'] - 1) * M['passo'] / D) // 2 * 2, int((M['h'] - 1) * M['passo'] / D) // 2 * 2

def prendi(nome, url):
    f = os.path.join(CART, nome)
    if not os.path.exists(f): subprocess.run(['curl', '-sS', '-f', '-m', '100', '-o', f, url], check=True)
    return f

def tif(f):
    """GeoTIFF a 32 bit a tessere compresse, che PIL legge con i byte al contrario."""
    b = open(f, 'rb').read(); e = '>' if b[:2] == b'MM' else '<'; o = struct.unpack(e + 'I', b[4:8])[0]; T = {}
    F, Z = {3: 'H', 4: 'I', 12: 'd', 11: 'f'}, {3: 2, 4: 4, 12: 8, 11: 4}
    for i in range(struct.unpack(e + 'H', b[o:o + 2])[0]):
        k, t, c = struct.unpack(e + 'HHI', b[o + 2 + i * 12:o + 10 + i * 12]); z = Z.get(t, 1) * c; q = o + 10 + i * 12
        if z > 4: q = struct.unpack(e + 'I', b[q:q + 4])[0]
        if t in F: T[k] = struct.unpack(e + str(c) + F[t], b[q:q + z])
    w, h, tw, th = T[256][0], T[257][0], T[322][0], T[323][0]; assert T.get(317, (1,))[0] == 1
    A = np.zeros((h, w), np.float32); nx = -(-w // tw)
    for i, (p, l) in enumerate(zip(T[324], T[325])):
        a = np.frombuffer(zlib.decompress(b[p:p + l]), e + 'f4').reshape(th, tw)
        y, x = i // nx * th, i % nx * tw; A[y:y + th, x:x + tw] = a[:h - y, :w - x]
    m = T[34264]; return A, m[3] - CE, CN - m[7]

E = [CE + X0, CE + X0 + W * D, CN - Z0 - H * D, CN - Z0]
def rilievo(quale):
    a, x, z = tif(prendi(f'{quale}.tif', f'https://geoservices9.civis.bz.it/geoserver/ows?service=WCS&version=2.0.1&request=GetCoverage&coverageId=p_bz-Elevation__Digital{quale}Model-2.5m&format=image/geotiff&subset=E({E[0]:.2f},{E[1]:.2f})&subset=N({E[2]:.2f},{E[3]:.2f})&geotiff:compression=DEFLATE'))
    return a, x, z
(sopra, x0, z0), (sotto, _, _) = rilievo('Elevation'), rilievo('Terrain'); H, W = [v // 2 * 2 for v in sopra.shape]; sopra, sotto = sopra[:H, :W], sotto[:H, :W]
alto = np.where((sopra > 0) & (sotto > 0), sopra - sotto, 0).clip(0, 45)
# la foto, a quarti, mezzo passo del rilievo
foto = np.zeros((H * 2, W * 2, 3), np.uint8)
for j in range(2):
    for i in range(2):
        a, b = CE + x0 + i * W / 2 * D, CN - z0 - (j + 1) * H / 2 * D
        f = prendi(f'foto{i}{j}.jpg', f'https://geoservices.buergernetz.bz.it/mapproxy/ows?service=WMS&version=1.3.0&request=GetMap&layers=p_bz-Orthoimagery:Aerial-2023-RGB&styles=&crs=EPSG:25832&bbox={a},{b},{a + W / 2 * D},{b + H / 2 * D}&width={W}&height={H}&format=image/jpeg')
        foto[j * H:(j + 1) * H, i * W:(i + 1) * W] = np.array(Image.open(f).convert('RGB'))
def media(a, r): # media su un quadrato di lato 2r+1
    c = np.cumsum(np.cumsum(np.pad(a.astype(np.float64), ((r + 1, r), (r + 1, r)), 'edge'), 0), 1); n = 2 * r + 1; return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n]) / n ** 2
C = [media(foto[..., k], 2)[::2, ::2] for k in range(3)]; lume = 0.3 * C[0] + 0.59 * C[1] + 0.11 * C[2]
B = M['bosco']; vecchio = os.path.join(CART, 'bosco-osm.dat')   # i contorni di OpenStreetMap, com'erano prima di questo strumento
if not os.path.exists(vecchio): open(vecchio, 'wb').write(open(os.path.join(QUI, 'bosco.dat'), 'rb').read())
osm = np.frombuffer(gzip.decompress(open(vecchio, 'rb').read()), np.uint8).reshape(B['w'], B['w']); xs, zs = x0 + (np.arange(W) + .5) * D, z0 + (np.arange(H) + .5) * D
selva = osm[np.clip(((zs - B['z0']) / 10).round().astype(int), 0, B['w'] - 1)][:, np.clip(((xs - B['x0']) / 10).round().astype(int), 0, B['w'] - 1)] > 110
# c'è ancora? nel bosco basta che la foto non mostri un prato o un taglio; fuori dev'essere scuro e verde: così le case non diventano alberi
buio = media((foto @ np.array([.3, .59, .11]) < 60).astype(np.float32), 5)[::2, ::2] # quanta ombra c'è attorno (14 m): un bosco al sole ne è pieno, un prato o un taglio no
vivo = np.where(selva, (lume < 72) | (buio > 0.3) | ((buio > 0.17) & (lume < 96)), (lume < 74) & (C[1] >= C[0] - 1) & (C[1] > C[2]))
X, Z = np.meshgrid(xs, zs); paese = (X > -60) & (X < 530) & (Z > -1560) & (Z < -1235)   # lì gli alberi soli sono in src/alberi-paese.js
vivo &= ~(paese & ~selva)
h = np.where(vivo, alto, 0); finestra = sliding_window_view(np.pad(h, 1), (3, 3)).max((2, 3)); cima = (h > 2.6) & (h >= finestra)
# una cella ogni 5 m: altezza (0,18 m a passo; 0 niente) e dove sta dentro la cella (4 bit e 4 bit)
rng = np.random.default_rng(7); c = cima.reshape(H // 2, 2, W // 2, 2).transpose(0, 2, 1, 3).reshape(H // 2, W // 2, 4); q = h.reshape(H // 2, 2, W // 2, 2).transpose(0, 2, 1, 3).reshape(H // 2, W // 2, 4)
quale = np.argmax(np.where(c, q, 0), 2); ha = c.any(2); alt = np.where(ha, np.take_along_axis(q, quale[..., None], 2)[..., 0] * 1.06, 0)
u = (quale % 2 + 0.5) * 0.5 + rng.uniform(-.2, .2, alt.shape); v = (quale // 2 + 0.5) * 0.5 + rng.uniform(-.2, .2, alt.shape)
# nel folto due chiome vicine sono una cima sola, e le piante che al tempo del rilievo erano basse oggi sono cresciute: dove la chioma è piena, o dove la foto
# mostra bosco e il laser già vedeva qualcosa, e nessuna pianta è a meno di 3,6 m, ce n'è un'altra. Due passate, a caso ma sempre uguali
bassa = media(np.where(selva, alto, 0), 2) > 0.2; oggi = selva & bassa & (lume < 80) & (buio > 0.3) & (C[1] > C[0] - 6)
squadra = lambda a: a.reshape(H // 2, 2, W // 2, 2).transpose(0, 2, 1, 3).reshape(H // 2, W // 2, 4)
piena, cresciuta = squadra(h).min(2), squadra(oggi).mean(2) >= 0.5; conta = [int(ha.sum())]
r = lambda a, dj, di: np.roll(a, (-dj, -di), (0, 1))
for giro in range(3):
    u2, v2, turno = rng.uniform(.05, .95, alt.shape), rng.uniform(.05, .95, alt.shape), rng.uniform(0, 1, alt.shape); qui = alt > 0; vuole = ~qui & ((piena > 3.2) | cresciuta)
    for dj in (-1, 0, 1):
        for di in (-1, 0, 1):
            if dj or di: vuole &= ~((r(vuole, dj, di) & (r(turno, dj, di) > turno)) & (np.hypot(r(u2, dj, di) + di - u2, r(v2, dj, di) + dj - v2) * 5 < 3.6)) # fra due nuove vicine ne resta una
            vuole &= ~(r(qui, dj, di) & (np.hypot(r(u, dj, di) + di - u2, r(v, dj, di) + dj - v2) * 5 < 3.6))
    alt = np.where(vuole, np.maximum(q.mean(2) * 0.92, 4 + 6 * turno), alt); u = np.where(vuole, u2, u); v = np.where(vuole, v2, v); conta.append(int(vuole.sum()))
print('cime', conta[0], 'aggiunte', conta[1:])
alt = np.where(alt > 0, alt + 2.2 * np.clip(1 - alt / 16, 0, 1), 0) # quanto sono cresciute da allora le più giovani
dati = np.stack([np.clip(np.round(alt / 0.18), 0, 255), np.floor(np.clip(u, 0, .999) * 16) * 16 + np.floor(np.clip(v, 0, .999) * 16)]).astype(np.uint8); dati[1][dati[0] == 0] = 0
open(os.path.join(QUI, 'alberi.dat'), 'wb').write(gzip.compress(dati.tobytes(), 9, mtime=0))
M['alberi'] = dict(x0=round(x0, 2), z0=round(z0, 2), w=W // 2, h=H // 2, passo=5)
# quanto è bosco, ogni 10 m: la parte coperta dalle chiome attorno; fuori dal rilievo restano i contorni di OpenStreetMap
folto = np.clip(media((h > 2.6) | oggi, 3) * 1.4, 0, 1); nuovo = osm.copy(); gx, gz = B['x0'] + np.arange(B['w']) * 10, B['z0'] + np.arange(B['w']) * 10
i, j = np.round((gx - x0) / D - .5).astype(int), np.round((gz - z0) / D - .5).astype(int); a, b = (i >= 0) & (i < W), (j >= 0) & (j < H)
nuovo[np.ix_(b, a)] = np.round(folto[j[b]][:, i[a]] * 255); open(os.path.join(QUI, 'bosco.dat'), 'wb').write(gzip.compress(nuovo.tobytes(), 9, mtime=0))
json.dump(M, open(os.path.join(QUI, 'mappa.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
if len(sys.argv) > 2: # una veduta di controllo: foto con sopra gli alberi tenuti (azzurro) e quelli scartati (rosso)
    o = foto.copy(); jj, ii = np.nonzero(alt > 0); py, px = ((jj + v[jj, ii]) * 4).astype(int), ((ii + u[jj, ii]) * 4).astype(int); o[py.clip(0, H * 2 - 1), px.clip(0, W * 2 - 1)] = (0, 255, 255)
    a = np.pad(alto, 1); no = (alto > 2.6) & (alto >= sliding_window_view(a, (3, 3)).max((2, 3))) & ~vivo; jj, ii = np.nonzero(no); o[jj * 2, ii * 2] = (255, 40, 40); Image.fromarray(o).save(sys.argv[2])
