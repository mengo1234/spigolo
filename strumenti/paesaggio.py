# Il paesaggio naturale di Racines, dal rilievo vero: rocce al dettaglio di 2,5 m, montagne lontane a 25 m, torrenti.
# Uso: python -I paesaggio.py cartella_dati  (dentro servono scaricati/area.tif e largo.tif; va fatto dopo aperto.py)
import sys, os, json, gzip, heapq
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
DATI = sys.argv[1]; USCITA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'racines')
M = json.load(open(os.path.join(USCITA, 'mappa.json'), encoding='utf8'))
x1, y1, x2, y2 = json.load(open(os.path.join(DATI, 'lavoro', 'riquadri.json')))['area']
CE, CN = round((x1 + x2) / 2), round((y1 + y2) / 2)

def tif(nome):
    im = Image.open(os.path.join(DATI, 'scaricati', nome)); a = np.array(im).astype(np.float64); t = im.tag_v2[34264]
    buono = (a > 100) & (a < 5000); a = np.where(buono, a, np.min(a[buono]))
    return dict(a=a, x0=t[3], y0=t[7], d=t[0], buono=buono)
A, L = tif('area.tif'), tif('largo.tif')

# ───────── Oltre il confine il modello della Provincia non c'è (la Zuckerhütl, i Feuerstein, i Tribulaun): lì le quote vere sono quelle di Copernicus
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orizzonte import quota as copernicus
def cuci(vero, buono, x, z, giri=400):
    """Dove manca il modello mette Copernicus, corretto perché al confine combaci."""
    t = copernicus(x, z); s = np.where(buono, vero - t, 0.0)
    for _ in range(giri):
        p = np.pad(s, 1, mode='edge'); s = np.where(buono, vero - t, (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) * .2475)
    return np.where(buono, vero, t + s)
_n, _m = L['a'].shape; _E, _N = np.meshgrid(L['x0'] + (np.arange(_m) + .5) * L['d'], L['y0'] - (np.arange(_n) + .5) * L['d'])
_k = 190; L['a'][:_k, :_k] = cuci(L['a'][:_k, :_k], L['buono'][:_k, :_k], _E[:_k, :_k] - CE, CN - _N[:_k, :_k])

def campiona(T, E, N):
    a = T['a']; i = (E - T['x0']) / T['d'] - .5; j = (T['y0'] - N) / T['d'] - .5
    dentro = np.minimum.reduce([i, a.shape[1] - 1 - i, j, a.shape[0] - 1 - j]) * T['d']
    i = np.clip(i, 0, a.shape[1] - 1.001); j = np.clip(j, 0, a.shape[0] - 1.001); I = i.astype(int); J = j.astype(int); u = i - I; v = j - J
    return a[J, I] * (1 - u) * (1 - v) + a[J, I + 1] * u * (1 - v) + a[J + 1, I] * (1 - u) * v + a[J + 1, I + 1] * u * v, dentro

def quota(x, z):
    """Quota nelle coordinate del gioco (x = est, z = sud), come in aperto.py."""
    E, N = CE + x, CN - z; h, d = campiona(A, E, N); g, _ = campiona(L, E, N)
    return g + (h - g) * np.clip(d / 120, 0, 1), d

def liscio(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def scatola(a, r):
    """Media su un quadrato di lato 2r+1 (bordi ripetuti)."""
    for asse in (0, 1):
        p = np.pad(a, [(r + 1, r) if k == asse else (0, 0) for k in (0, 1)], mode='edge').cumsum(asse)
        n = a.shape[asse]; k = 2 * r + 1
        a = (np.take(p, range(k, k + n), asse) - np.take(p, range(0, n), asse)) / k
    return a

# ───────── Vicino: a 2,5 m, allineato alla griglia di 5 m del gioco
W, H, P = M['w'], M['h'], M['passo']; x0, z0 = M['x0'], M['z0']
q5 = np.round((quota(*np.meshgrid(x0 + np.arange(W) * P, z0 + np.arange(H) * P))[0] - 500) * 10) / 10 + 500
FW, FH = 2 * W - 1, 2 * H - 1
X, Z = np.meshgrid(x0 + np.arange(FW) * P / 2, z0 + np.arange(FH) * P / 2)
vero, dentro = quota(X, Z)

def mezzi(a, asse):
    """Catmull-Rom a metà fra i nodi, come nel gioco."""
    n = a.shape[asse]; t = lambda k: np.take(a, np.clip(np.arange(n - 1) + k, 0, n - 1), asse)
    m = (-t(-1) + 9 * t(0) + 9 * t(1) - t(2)) / 16
    out = np.zeros([2 * n - 1 if k == asse else a.shape[k] for k in (0, 1)])
    out[(slice(None),) * asse + (slice(0, None, 2),)] = a; out[(slice(None),) * asse + (slice(1, None, 2),)] = m
    return out
gioco = mezzi(mezzi(q5, 1), 0)

d = P / 2
gz, gx = np.gradient(vero, d); pend = np.degrees(np.arctan(np.hypot(gx, gz)))
fine = vero - scatola(scatola(vero, 3), 3)                       # le forme piccole: gradoni, massi, spigoli
ruvido = np.sqrt(scatola(fine ** 2, 3))
aspro = np.maximum(liscio(39, 49, scatola(pend, 1)), liscio(.42, 1.05, ruvido) * liscio(24, 36, scatola(pend, 3)))
aspro *= liscio(0, 40, dentro)                                   # fuori dal modello a 2,5 m non c'è dettaglio
res = np.clip(vero - gioco, -12, 12) * liscio(.05, .5, scatola(aspro, 3))
res[np.abs(res) < .15] = 0
res8 = np.round(res * 10).astype(np.int8)

# roccia: dove è aspro davvero, e, fuori dal modello fine, dove il pendio è da parete
gzl, gxl = np.gradient(scatola(scatola(vero, 8), 8), d); largo_pend = np.degrees(np.arctan(np.hypot(gxl, gzl)))   # spianato: il modello lontano è a gradini
roccia = np.maximum(aspro, liscio(37, 47, largo_pend) * (1 - liscio(0, 40, dentro)))
roccia = np.where(roccia < .08, 0, roccia)
roccia8 = (np.round(scatola(roccia, 1) * 15) * 17).astype(np.uint8)
print('roccia vicina: %.2f%% del terreno, residui veri %.1f%%, max %.1f m' % ((roccia > .5).mean() * 100, (res8 != 0).mean() * 100, np.abs(res).max()))

# ───────── Lontano: 25 m su 25,6 km (montagne, pareti, canaloni)
LP, LM = 25, 12800; LN = int(2 * LM / LP) + 1
LX, LZ = np.meshgrid(-LM + np.arange(LN) * LP, -LM + np.arange(LN) * LP)
lont = quota(LX, LZ)[0]
q = np.clip(np.round(lont - 500), 0, 65535).astype(np.int64)     # al metro, differenze nei due versi: si comprime bene
dq = (np.diff(np.diff(np.pad(q, ((1, 0), (1, 0))), axis=0), axis=1) % 65536).astype('<u2')

# le ombre proprie delle montagne: il sole del gioco è fisso (da sud-ovest, 28°), quindi si calcolano una volta
def a_passi(h, di, dj):
    n = h.shape[0]; J = np.clip(np.arange(n) + dj, 0, n - 1.001); I = np.clip(np.arange(n) + di, 0, n - 1.001)
    j = J.astype(int); i = I.astype(int); v = (J - j)[:, None]; u = (I - i)[None, :]
    return (h[j][:, i] * (1 - u) + h[j][:, i + 1] * u) * (1 - v) + (h[j + 1][:, i] * (1 - u) + h[j + 1][:, i + 1] * u) * v
sole = np.array([-.56, .47, .68]); orizz = np.hypot(sole[0], sole[2]); sx, sz, sale = sole[0] / orizz, sole[2] / orizz, sole[1] / orizz
oltre = np.full(lont.shape, -1e9); dist = 30.0
while dist < 4200:
    oltre = np.maximum(oltre, a_passi(lont, sx * dist / LP, sz * dist / LP) - lont - sale * dist); dist += max(22, dist * .06)
ombra8 = (np.round(scatola(liscio(-4, 22, oltre), 1) * 15) * 17).astype(np.uint8)

# ───────── Torrenti: dove scende l'acqua sul rilievo (riempiendo le conche e sommando i bacini)
def acqua(h):
    n, m = h.shape; N = n * m; piena = h.ravel().tolist(); da = [-1] * N; visto = bytearray(N); coda = []; ordine = []
    for k in range(N):
        i, j = divmod(k, m)
        if i in (0, n - 1) or j in (0, m - 1): visto[k] = 1; coda.append((piena[k], k))
    heapq.heapify(coda)
    vicini = (-m - 1, -m, -m + 1, -1, 1, m - 1, m, m + 1)
    while coda:
        v, k = heapq.heappop(coda); ordine.append(k)
        j = k % m
        for s in vicini:
            c = k + s
            if c < 0 or c >= N or visto[c] or abs(c % m - j) > 1: continue
            visto[c] = 1; da[c] = k
            if piena[c] <= v: piena[c] = v + .001
            heapq.heappush(coda, (piena[c], c))
    area = [1] * N
    for k in reversed(ordine):
        if da[k] >= 0: area[da[k]] += area[k]
    return np.array(da).reshape(n, m), np.array(area).reshape(n, m)

def rami(h, passo, ox, oz, soglia):
    """Catene di celle con abbastanza bacino, dalla sorgente fino a dove confluiscono o escono."""
    da, area = acqua(h); n, m = h.shape; si = area * passo * passo >= soglia
    figli = np.zeros(n * m, int); piatto = si.ravel(); scende = da.ravel()
    for k in np.flatnonzero(piatto):
        if scende[k] >= 0: figli[scende[k]] += 1
    teste = sorted([k for k in np.flatnonzero(piatto) if figli[k] == 0], key=lambda k: h.ravel()[k], reverse=True)
    usato = bytearray(n * m); out = []
    for k in teste:
        r = []
        while k >= 0 and not usato[k]: usato[k] = 1; r.append(k); k = scende[k]
        if k >= 0: r.append(k)
        if len(r) > 4: out.append([(ox + (c % m) * passo, oz + (c // m) * passo, float(area.ravel()[c]) * passo * passo) for c in r])
    return out

def smussa(r, giri=4):
    p = np.array(r, float)
    for _ in range(giri):
        q = p.copy(); q[1:-1, :2] = p[1:-1, :2] * .5 + (p[:-2, :2] + p[2:, :2]) * .25; p = q
    return p

def in_fondo(p, raggio):
    """Sposta ogni punto nel punto più basso di traverso: il letto vero sta lì."""
    out = p.copy()
    for i in range(len(p)):
        t = p[min(len(p) - 1, i + 1), :2] - p[max(0, i - 1), :2]; l = np.hypot(*t) or 1; nx, nz = -t[1] / l, t[0] / l
        o = np.arange(-raggio, raggio + 1, 2.5); hh = quota(p[i, 0] + nx * o, p[i, 1] + nz * o)[0] + .004 * o * o
        k = o[int(np.argmin(hh))]; out[i, 0] += nx * k; out[i, 1] += nz * k
    return out

torrenti = []
# nella zona sciabile, a 5 m: i rii che scendono fra le piste (bacino oltre 12 ettari)
for r in rami(q5, P, x0, z0, 120000):
    torrenti.append(r)
# più lontano, a 25 m: i fiumi delle valli (bacino oltre 2,5 km²), fuori dal riquadro vicino
c = int(5200 / LP); o = int(LM / LP)
for r in rami(lont[o - c:o + c + 1, o - c:o + c + 1], LP, -5200, -5200, 2.5e6):
    pezzo = []
    for p in r + [None]:
        if p is not None and not (x0 + 5 < p[0] < x0 + (W - 1) * P - 5 and z0 + 5 < p[1] < z0 + (H - 1) * P - 5): pezzo.append(p); continue
        if len(pezzo) > 6: torrenti.append(pezzo)
        pezzo = []
fiumi = []
for r in torrenti:
    p = smussa(r); p = smussa(in_fondo(p, 10), 3)
    tieni = [0]
    for i in range(1, len(p) - 1):
        if np.hypot(*(p[i, :2] - p[tieni[-1], :2])) >= 9: tieni.append(i)
    tieni.append(len(p) - 1); p = p[tieni]
    largo = np.clip(1.1 + np.sqrt(p[:, 2] / 1e6) * 2.1, 1.2, 8)
    fiumi.append([[round(float(a), 1), round(float(b), 1), round(float(w), 1)] for (a, b), w in zip(p[:, :2], largo)])

dati = res8.tobytes() + roccia8.tobytes() + dq.tobytes() + ombra8.tobytes()
with open(os.path.join(USCITA, 'paesaggio.dat'), 'wb') as f: f.write(gzip.compress(dati, 9, mtime=0))
json.dump(dict(fine=dict(w=FW, h=FH, passo=P / 2), lontano=dict(w=LN, passo=LP, x0=-LM), torrenti=fiumi), open(os.path.join(USCITA, 'paesaggio.json'), 'w'), separators=(',', ':'))
print('torrenti', len(fiumi), sum(map(len, fiumi)), 'punti; paesaggio.dat', os.path.getsize(os.path.join(USCITA, 'paesaggio.dat')), 'byte')

if '--vedi' in sys.argv:   # immagini di controllo: ombreggiatura con roccia (rosso) e torrenti (blu)
    from PIL import ImageDraw
    s = np.clip(.62 + (gx + gz) * .45, 0, 1) * 255; rgb = np.stack([s, s, s], -1)
    rgb[..., 0] += roccia * 160; rgb[..., 1] -= roccia * 90; rgb[..., 2] -= roccia * 90
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)); D = ImageDraw.Draw(im)
    for r in fiumi: D.line([((a - x0) / d, (b - z0) / d) for a, b, _ in r], fill=(30, 90, 255), width=3)
    im.save(sys.argv[sys.argv.index('--vedi') + 1])
