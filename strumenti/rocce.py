# Le rocce del fuoripista, scolpite da zero: blocchi di gneiss divisi da strati e fratture, spigoli rotti, neve posata sulle cenge.
# Ogni forma nasce in un volume fitto; da lì escono tre maglie leggere e una carta con direzioni, ombra, neve e spigoli.
#   python3 strumenti/rocce.py [--vedi cartella] [--solo n]     (vuole numpy scipy scikit-image fast-simplification xatlas pillow)
# Scrive public/rocce/rocce.bin, rocce.json, direzioni.webp, tinte.webp. Niente viene da foto o da modelli di altri.
import sys, os, json
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy import ndimage as nd
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__)); FUORI = os.path.join(QUI, '..', 'public', 'rocce')
PASSO = .0135
# nome, seme, mezze misure del volume (x, y sotto, y sopra, z), facce dei tre livelli
FORME = [
    dict(nome='blocco', seme=11, tipo='masso', vol=(1.25, -.75, 1.15, 1.2), facce=(3000, 560, 110)),
    dict(nome='lastra', seme=23, tipo='masso', vol=(1.4, -.6, .95, 1.2), facce=(3000, 560, 110)),
    dict(nome='spaccato', seme=37, tipo='masso', vol=(1.4, -.75, 1.25, 1.25), facce=(3400, 620, 120)),
    dict(nome='gradoni', seme=41, tipo='affioramento', vol=(1.6, -1.6, 1.45, 1.35), facce=(5600, 1050, 190)),
    dict(nome='pinnacoli', seme=53, tipo='affioramento', vol=(1.45, -1.15, 1.5, 1.2), facce=(5000, 960, 170)),
    dict(nome='dorso', seme=67, tipo='affioramento', vol=(1.65, -.95, 1.0, 1.35), facce=(4800, 900, 160)),
]
GIACITURA = np.array([.34, 1., .16]); GIACITURA /= np.linalg.norm(GIACITURA)   # gli strati pendono come nella trama di src/pietra.js

liscio = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def rumore(P, f, seme):
    """Rumore morbido 0-1 nei punti P (..., 3)."""
    g = np.random.default_rng(seme).random((32, 32, 32), dtype=np.float32); q = P * f + 100.; i = np.floor(q).astype(np.int32); t = (q - i).astype(np.float32); t = t * t * (3 - 2 * t); i &= 31; j = (i + 1) & 31
    X, Y, Z = i[..., 0], i[..., 1], i[..., 2]; A, B, C = j[..., 0], j[..., 1], j[..., 2]; u, v, w = t[..., 0], t[..., 1], t[..., 2]
    a = g[X, Y, Z] * (1 - u) + g[A, Y, Z] * u; b = g[X, B, Z] * (1 - u) + g[A, B, Z] * u; c = g[X, Y, C] * (1 - u) + g[A, Y, C] * u; d = g[X, B, C] * (1 - u) + g[A, B, C] * u
    return (a * (1 - v) + b * v) * (1 - w) + (c * (1 - v) + d * v) * w

def base(giro):
    """Gli assi dei blocchi: y perpendicolare agli strati, x e z lungo le due famiglie di fratture."""
    y = GIACITURA; x = np.array([np.cos(giro), 0, np.sin(giro)]); x -= y * x.dot(y); x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)])

def busta(F, C):
    """Quanto un punto sta dentro la sagoma generale (positivo = dentro)."""
    x, y, z = C[..., 0], C[..., 1], C[..., 2]
    if F['nome'] == 'gradoni':    # gradoni che escono da un pendio di 45 gradi: +z e' valle
        gobba = .56 * (1 - liscio(.75, 1.42, np.abs(x))) * (1 - liscio(.75, 1.25, np.abs(z))) - .16 - .4 * liscio(1.05, 1.5, np.maximum(np.abs(x), np.abs(z) * 1.18)); return gobba * 1.15 - (y + z * .95)
    if F['nome'] == 'pinnacoli':
        cresta = 1.12 * (1 - liscio(.62, 1.3, np.abs(x + .05 + .2 * z))) * (1 - liscio(.22, .95, np.abs(z + .1 * np.sin(x * 4)))) * (1 - .30 * liscio(-.2, .9, x)) + .13 * np.sin(x * 6.1 + 1) * (1 - liscio(.5, 1.1, np.abs(x))); return cresta - .30 - .45 * liscio(.85, 1.35, np.hypot(x * .95, z * 1.15)) - (y + z * .32)
    if F['nome'] == 'dorso':
        gobba = .62 * (1 - liscio(.45, 1.5, np.hypot(x * .92, z * 1.08))) - .1 - .4 * liscio(1.0, 1.5, np.hypot(x * .9, z * 1.1)); return gobba - (y + z * .42)
    return None

def blocchi(F, P, r):
    """Unione dei blocchi: ogni strato ha le sue fratture, sfalsate; ogni blocco sporge o rientra e pende un filo per conto suo."""
    d = np.full(P.shape[:3], 9., np.float32); B = base(.35 + r.random() * .5); ass = P.shape[:3]; o = P[0, 0, 0]
    strati = [-2.4]; fitto = {'gradoni': (.12, .42), 'pinnacoli': (.24, .34), 'dorso': (.09, .36)}[F['nome']]
    while strati[-1] < 2.4: strati.append(strati[-1] + fitto[0] + fitto[1] * r.random() ** 1.6)
    lx, lz = {'gradoni': (.66, .50), 'pinnacoli': (.36, .34), 'dorso': (.86, .62)}[F['nome']]
    for a, b in zip(strati, strati[1:]):
        xs = -2.6 + r.random() * lx
        while xs < 2.6:
            L = lx * (.35 + 1.5 * r.random() ** 1.4); zs = -2.6 + r.random() * lz
            while zs < 2.6:
                W = lz * (.6 + 1.0 * r.random()); c = np.array([xs + L / 2, (a + b) / 2, zs + W / 2]); m = np.array([L / 2, (b - a) / 2, W / 2]); zs += W
                cm = B.T @ c; v = float(busta(F, cm)) + (r.random() - .5) * (.42 if F['nome'] == 'pinnacoli' else .16)
                if v < 0 or abs(cm[0]) > 1.9 or abs(cm[2]) > 1.8 or cm[1] < -1.9: continue
                m = m * (1 + np.array([.06, .0, .06]) * r.random(3)) - .006; c = c + (r.random(3) - .5) * np.array([.07, .015, .07])
                g = (r.random(3) - .5) * np.array([.10, .16, .10]); R = np.array([[1, -g[2], g[1]], [g[2], 1, -g[0]], [-g[1], g[0], 1]]) @ B; cm = B.T @ c
                q = np.abs(R.T) @ m + .05; s = tuple(slice(max(0, int((cm[k] - q[k] - o[k]) / PASSO)), min(ass[k], int((cm[k] + q[k] - o[k]) / PASSO) + 2)) for k in range(3))
                if any(k.stop <= k.start for k in s): continue
                l = (P[s] - cm.astype(np.float32)) @ R.T.astype(np.float32); e = np.abs(l) - m.astype(np.float32); k = np.maximum(np.maximum(e[..., 0], e[..., 1]), e[..., 2])
                for _ in range(3):   # angoli saltati: un piano a caso taglia via uno spigolo
                    n = np.sign(r.random(3) - .5) * (.35 + r.random(3)); n[1] *= .8; n /= np.linalg.norm(n); k = np.maximum(k, l @ n.astype(np.float32) - float(np.abs(n) @ m) * (.70 + .26 * r.random()))
                d[s] = np.minimum(d[s], k)
            xs += L
    # il cuore chiude le fughe in fondo: le fratture sono profonde, ma non si vede attraverso
    cuore = -busta(F, P).astype(np.float32) * .72 + (.30 if F['nome'] == 'pinnacoli' else .085); return np.maximum(np.minimum(d, cuore), -busta(F, P).astype(np.float32) - (.34 if F['nome'] == 'pinnacoli' else .24))   # niente resta in piedi da solo fuori dalla sagoma

def macigno(F, P, r):
    """Un masso caduto: un pezzo di quella roccia, tagliato da piani, con gli strati che sporgono e una spaccatura."""
    n = F['nome']; mis = {'blocco': (.98, .80, .86), 'lastra': (1.18, .50, .95), 'spaccato': (1.05, .92, .92)}[n]; B = base(.4 + r.random()).astype(np.float32); l = P @ B.T
    e = np.abs(l) - np.array(mis, np.float32) * .86; d = np.maximum(np.maximum(e[..., 0], e[..., 1]), e[..., 2])
    for k in range(13):
        y = 1 - 1.75 * (k + r.random()) / 13; a = k * 2.4 + r.random() * 1.6; q = np.array([np.sqrt(1 - y * y) * np.cos(a), y, np.sqrt(1 - y * y) * np.sin(a)]); d = np.maximum(d, l @ q.astype(np.float32) - float(np.linalg.norm(q * mis)) * (.80 + .16 * r.random()))
    # gli strati: ogni lamina rientra di quanto vuole, con la fuga in mezzo
    s = l[..., 1] + .05 * (rumore(P, 1.7, F['seme']) - .5); tagli = [-1.4]
    while tagli[-1] < 1.4: tagli.append(tagli[-1] + .09 + .24 * r.random() ** 1.5)
    tagli = np.array(tagli); i = np.searchsorted(tagli, s.ravel()).reshape(s.shape); rientro = (r.random(len(tagli) + 2) ** 1.7 * .105).astype(np.float32)[i]; fuga = np.min([np.abs(s - t) for t in tagli], 0)
    lato = np.maximum(np.maximum(e[..., 0], e[..., 2]), -.3); d = np.maximum(d, d + rientro * liscio(-.35, -.05, lato) + .045 * np.exp(-(fuga / .013) ** 2) * liscio(-.3, 0, lato))
    if n == 'spaccato':
        g = l[..., 0] * .86 + l[..., 2] * .5 + .10 * (rumore(P, 2.3, 5) - .5) + .10 * l[..., 1] - .12; d = np.maximum(d, .055 + .035 * l[..., 1] - np.abs(g))
        q = (P - np.array([.98, -.28, .62], np.float32)) @ base(1.9).astype(np.float32).T; e = np.abs(q) - np.array([.36, .25, .30], np.float32); k = np.maximum(np.maximum(e[..., 0], e[..., 1]), e[..., 2]); k = np.maximum(k, np.abs(q).sum(-1) - .62); d = np.minimum(d, k)
    return d

def scolpisci(F):
    r = np.random.default_rng(F['seme']); X, y0, y1, Z = F['vol']; ax = [np.arange(-X, X, PASSO, np.float32), np.arange(y0, y1, PASSO, np.float32), np.arange(-Z, Z, PASSO, np.float32)]
    P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); S = F['seme']
    W = P + .045 * np.stack([rumore(P, 2.1, S + k) - .5 for k in (1, 2, 3)], -1) + .014 * np.stack([rumore(P, 7., S + k) - .5 for k in (4, 5, 6)], -1)
    d = blocchi(F, W, r) if F['tipo'] == 'affioramento' else macigno(F, W, r)
    # niente tettoie: sotto uno spigolo la roccia rientra solo un poco, poi continua fino a terra
    rientra = (.30 if F['tipo'] == 'affioramento' else .75) * PASSO
    for j in range(d.shape[1] - 2, -1, -1): d[:, j] = np.minimum(d[:, j], d[:, j + 1] + rientra)
    # spigoli consumati a tratti: dove il gelo ha lavorato si arrotondano, altrove restano vivi
    vivo = liscio(.40, .62, rumore(P, 1.9, S + 9)); d = nd.gaussian_filter(d, .6) * vivo + nd.gaussian_filter(d, 2.0) * (1 - vivo)
    cresta = 1 - np.abs(rumore(W, 5.2, S + 12) * 2 - 1); squame = 1 - np.abs(rumore(W * np.array([1, 2.6, 1], np.float32), 9., S + 13) * 2 - 1)
    d = d + .030 * (cresta - .5) + .015 * (squame - .5) + .007 * (rumore(P, 26., S + 14) - .5)
    # ───── la neve: scende dall'alto, si ferma dove il piano regge, tonda sull'orlo e un poco sporgente
    pieno = d < 0; giu = np.zeros(d.shape, np.float32); conta = np.full((d.shape[0], d.shape[2]), 99., np.float32)
    for j in range(d.shape[1]): conta = np.where(pieno[:, j], 0, conta + 1); giu[:, j] = conta
    cielo = np.zeros(d.shape, bool); aperto = np.zeros((d.shape[0], d.shape[2]), np.float32)
    for j in range(d.shape[1] - 1, -1, -1): aperto = np.where(pieno[:, j], 0, aperto + 1); cielo[:, j] = aperto > 0
    alto = np.zeros(d.shape, np.float32); al = np.zeros((d.shape[0], d.shape[2]), np.float32)
    for j in range(d.shape[1] - 1, -1, -1): al = np.where(pieno[:, j], 0, al + 1); alto[:, j] = al
    ny = np.gradient(nd.gaussian_filter(d, 2.2), axis=1) / PASSO; ny = np.clip(ny, -1, 1)
    piano = ((giu > 0) & (giu <= 3) & (ny > .80)).astype(np.float32)   # appena sopra una superficie quasi piana
    regge = nd.gaussian_filter(piano, (4.5, 2.2, 4.5)); regge = regge / (regge.max() + 1e-6)
    # il livello di appoggio si porta in su lungo la colonna
    porta = np.zeros(d.shape, np.float32); c = np.zeros((d.shape[0], d.shape[2]), np.float32)
    for j in range(d.shape[1]): c = np.where(pieno[:, j], 0, np.where(giu[:, j] <= 2, np.maximum(c, regge[:, j]), c)); porta[:, j] = c
    largo = F['vol'][0]; spesso = (.010 + .052 * liscio(.22, .85, porta)) * liscio(.12, .42, porta) * (.35 + .8 * rumore(P, 1.6, S + 21) + .5 * rumore(P * np.array([1, .3, 2.6], np.float32), 4.2, S + 22)) * liscio(.24, .46, rumore(P, 3.1, S + 23) * .7 + rumore(P, 8.5, S + 24) * .3 + .22 * liscio(.45, .9, porta)) / PASSO   # soffiata: sottile, a onde, con la pietra che buca
   
    libera = liscio(8, 26, alto + giu); neve = (~pieno) & (giu * 1. <= spesso * libera)
    sotto = pieno & (nd.maximum_filter(neve, (1, 9, 1), origin=(0, 4 - 1, 0)) if False else nd.binary_dilation(neve, iterations=4)); corpo = nd.gaussian_filter((neve | sotto).astype(np.float32), 1.7)
    n = -(corpo - .47) * 1.7 * 2.5 * PASSO; via = nd.gaussian_filter(neve.astype(np.float32), 3.) > .10; n = np.where(via, n, .05)
    isole, k = nd.label(neve); 
    if k: peso = nd.sum(neve, isole, np.arange(k + 1)); poche = peso[isole] < 900; n = np.where(nd.binary_dilation(poche & neve, iterations=5) & ~nd.binary_dilation(neve & ~poche, iterations=2), .05, n)
    return P, ax, d.astype(np.float32), n.astype(np.float32)

def volume(k):
    """Il volume scolpito; con ROCCE_CACHE si tiene da una volta all'altra, finche' la ricetta non cambia."""
    import hashlib, inspect
    dove = os.environ.get('ROCCE_CACHE'); firma = hashlib.md5((str(FORME[k]['seme']) + str(FORME[k]['vol']) + str(PASSO) + ''.join(inspect.getsource(f) for f in (rumore, base, busta, blocchi if FORME[k]['tipo'] != 'masso' else macigno, scolpisci))).encode()).hexdigest()[:10]
    f = dove and f'{dove}/{FORME[k]["nome"]}-{firma}.npz'
    if f and os.path.exists(f): q = np.load(f); return [q['x'], q['y'], q['z']], q['d'], q['n']
    _, ax, d, n = scolpisci(FORME[k])
    if f: np.savez(f, x=ax[0], y=ax[1], z=ax[2], d=d, n=n)
    return ax, d, n

def snellisci(V, T, facce):
    import fast_simplification
    v, t = V.astype(np.float32), T.astype(np.int32)
    for forza in (3, 4, 5, 6, 7, 8, 9, 10):   # piano piano: prima i tratti piatti, gli spigoli per ultimi
        if len(t) > facce * 1.05: v, t = fast_simplification.simplify(v, t, target_count=facce, agg=forza)
    # le schegge: vertici tirati via dalla superficie si riportano al vicino piu' prossimo
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; area = np.linalg.norm(np.cross(b - a, c - a), axis=1); lungo = np.max([np.linalg.norm(b - a, axis=1), np.linalg.norm(c - b, axis=1), np.linalg.norm(a - c, axis=1)], 0)
    return v, t[area / (lungo ** 2 + 1e-9) > .012]

def cuoci(k):
    import xatlas
    from skimage import measure
    F = FORME[k]; ax, d, n = volume(k); o = np.array([a[0] for a in ax]); f = np.minimum(d, n); f = np.pad(f[1:-1, 1:-1, 1:-1], 1, constant_values=.05)
    # la maglia si prende dal volume appena disteso: le fughe sottili restano nella carta, non in schegge di faccette
    fm = nd.gaussian_filter(f, .8); V, T, _, _ = measure.marching_cubes(fm, 0)   # le facce guardano gia' in fuori
    # si tiene il pezzo piu' grande e si butta quel che sta in fondo, sotto terra
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, q = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(V), len(V))), directed=False); peso = np.bincount(q); T = T[(peso > peso.max() * .02)[q[T[:, 0]]]]
    u, T = np.unique(T, return_inverse=True); V = V[u]; T = T.reshape(-1, 3)
    G = np.stack(np.gradient(nd.gaussian_filter(f, .55)), 0); Gn = np.stack([nd.gaussian_filter(q, 2.4) for q in G], 0); occ = (f < 0).astype(np.float32); occ[:, 0] = 1; sf = [nd.gaussian_filter(occ, s) for s in (4., 11., 24.)]; curva = nd.gaussian_filter(d, 1.) - nd.gaussian_filter(d, 3.4)
    leggi = lambda A, x: nd.map_coordinates(A, x.T, order=1, mode='nearest')
    lati = []
    for liv, (facce, lato) in enumerate(zip(F['facce'], (512, 256, 128))):
        v, t = snellisci(V, T, facce); t = t[v[t][:, :, 1].max(1) > 5]; u, t = np.unique(t, return_inverse=True); v = v[u]; t = t.reshape(-1, 3).astype(np.uint32)   # il fondo, sotto terra, non serve
        at = xatlas.Atlas(); at.add_mesh(v, t); co = xatlas.ChartOptions(); co.max_iterations = 4; po = xatlas.PackOptions(); po.resolution = lato; po.padding = 4 if liv < 2 else 3; po.bilinear = True; at.generate(co, po)
        mp, t2, uv = at[0]; scala = max(at.width, at.height); uv = uv * np.array([at.width, at.height]) / scala; v2 = v[mp]
        # ogni punto della carta: dove cade sulla maglia, poi tre passi fino alla superficie scolpita
        pos = np.zeros((lato, lato, 3), np.float32); c = np.zeros((lato, lato), bool); U = uv * lato - .5
        for a, b, e in t2:
            A, B, C = U[a], U[b], U[e]; x0, y0 = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int); D = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])
            if abs(D) < 1e-9: continue
            gx, gy = np.meshgrid(np.arange(max(0, x0), min(lato, x1 + 1)), np.arange(max(0, y0), min(lato, y1 + 1))); w1 = ((gx - A[0]) * (C[1] - A[1]) - (gy - A[1]) * (C[0] - A[0])) / D; w2 = ((B[0] - A[0]) * (gy - A[1]) - (B[1] - A[1]) * (gx - A[0])) / D; ok = (w1 >= -.02) & (w2 >= -.02) & (w1 + w2 <= 1.02)
            pos[gy[ok], gx[ok]] = v2[a] + w1[ok][:, None] * (v2[b] - v2[a]) + w2[ok][:, None] * (v2[e] - v2[a]); c[gy[ok], gx[ok]] = True
        x = pos[c]
        for _ in range(5): g = np.stack([leggi(G[i], x) for i in range(3)], -1); gl = np.linalg.norm(g, axis=1, keepdims=True) + 1e-6; x = x - np.clip(leggi(f, x)[:, None] / gl, -2.5, 2.5) * g / gl * .8
        if liv: G1 = np.stack([nd.gaussian_filter(G[i], 1.2 * liv) for i in range(3)], 0); g = np.stack([leggi(G1[i], x) for i in range(3)], -1)
        else: g = np.stack([leggi(G[i], x) for i in range(3)], -1)
        g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; m = np.stack([leggi(Gn[i], x) for i in range(3)], -1); m /= np.linalg.norm(m, axis=1, keepdims=True) + 1e-9; q = liscio(.0, .02, leggi(d, x) - leggi(n, x))[:, None]; g = g + (m - g) * q; g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9   # la neve e' liscia
        ao = np.ones(len(x), np.float32)
        for A, s, p in zip(sf, (4., 11., 24.), (.45, .6, .5)): ao *= 1 - p * np.clip(leggi(A, x + g * s * .9) * 2.6 - .28, 0, 1)
        neve = liscio(-.016, .016, leggi(d, x) - leggi(n, x)); cv = np.clip(.5 + leggi(curva, x) / PASSO * -.55, 0, 1)
        carte = np.zeros((lato, lato, 6), np.float32); carte[c] = np.concatenate([g * .5 + .5, ao[:, None], neve[:, None], cv[:, None]], 1)
        _, (iy, ix) = nd.distance_transform_edt(~c, return_indices=True); carte = carte[iy, ix]
        lati.append((v2 * PASSO + o, uv, t2, carte))
    return k, lati, (len(V), len(T))

if __name__ == '__main__':
    solo = [int(sys.argv[sys.argv.index('--solo') + 1])] if '--solo' in sys.argv else range(len(FORME))
    with ProcessPoolExecutor(3) as e: fatti = dict((k, l) for k, l, q in e.map(cuoci, solo) if not print(FORME[k]['nome'], q, [len(x[2]) for x in l], flush=True))
    os.makedirs(FUORI, exist_ok=True); W, H = 2048, 1024; tela = np.zeros((H, W, 6), np.float32); tela[..., :3] = .5; tela[..., 3] = 1; dati = b''; indice = []
    posto = lambda k, l: [(k % 4 * 512, k // 4 * 512), (1024 + k % 4 * 256, 512 + k // 4 * 256), (1024 + 512 + k % 4 * 128, 768 + k // 4 * 128)][l]
    for k in fatti:
        L = []
        for l, (v, uv, t, c) in enumerate(fatti[k]):
            lato = c.shape[0]; a, b = posto(k, l); tela[b:b + lato, a:a + lato] = c; UV = (uv * lato + [a, b]) / [W, H]
            p = np.clip(np.round((v / 4 + .5) * 65535), 0, 65535).astype('<u2'); q = np.clip(np.round(UV * 65535), 0, 65535).astype('<u2'); L.append([len(dati), len(v), len(t) * 3]); dati += np.concatenate([p, q], 1).tobytes() + t.astype('<u2').tobytes()
        indice.append(dict(nome=FORME[k]['nome'], livelli=L))
    if '--solo' not in sys.argv:
        open(f'{FUORI}/rocce.bin', 'wb').write(dati); json.dump(dict(estensione=2, forme=indice), open(f'{FUORI}/rocce.json', 'w'), separators=(',', ':'))
        im = (np.clip(tela, 0, 1) * 255 + .5).astype(np.uint8); Image.fromarray(im[..., :3]).save(f'{FUORI}/direzioni.webp', quality=88, method=6); Image.fromarray(im[..., 3:]).save(f'{FUORI}/tinte.webp', quality=80, method=6)
        print({f: os.path.getsize(f'{FUORI}/{f}') for f in sorted(os.listdir(FUORI))})
