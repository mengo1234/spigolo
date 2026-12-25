# Le trame dei muri e la forma dei loro pezzi, tutte calcolate qui (nessuna immagine copiata): assi, scandole, muro di sassi, intonaco,
# conci, sasso spaccato, trave vissuta, teste dei tronchi. Prima nasce il rilievo (in metri), poi colore, normali e ombra nelle fessure.
# I contorni di sassi, conci e scandole finiscono in src/muri-forme.js: la geometria vera di src/pezzi.js sta esattamente sul disegno.
# python3 strumenti/muri.py [fogli…] [2k]     (serve numpy, scipy, pillow; con 2k gli stessi fogli al doppio, in public/muri/2k, solo per i PC)
import json, sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd

QUI = Path(__file__).resolve().parent.parent
N = 2048 if '2k' in sys.argv else 1024
rng = np.random.default_rng(7)
U, V = np.meshgrid((np.arange(N) + 0.5) / N, (np.arange(N) + 0.5) / N)  # v cresce verso l'alto, come nel gioco


def rumore(nx, ny, seme, u=U, v=V):
    """Rumore a celle che si richiude: nx × ny celle nel foglio, da 0 a 1."""
    g = np.random.default_rng(seme).random((ny, nx))
    x, y = u * nx, v * ny
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    a, b = x - i, y - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    q = lambda p, r: g[(j + r) % ny, (i + p) % nx]
    return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b


def fbm(nx, ny, seme, ottave=4, u=U, v=V, cala=0.5):
    s, a, t = 0, 1, 0
    for o in range(ottave):
        s = s + a * rumore(nx << o, ny << o, seme + o * 17, u, v); t += a; a *= cala
    return s / t


gauss = lambda h, s: nd.gaussian_filter(h, s, mode='wrap')
punti_ = N / 1024  # le sfumature in punti si allargano col foglio
passo = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a * (1 - t) + b * t


def cavita(h, metri, larghe=(0.004, 0.014, 0.04)):
    """Quanta luce arriva in fondo: il rilievo confrontato con quello attorno, a tre larghezze."""
    px, o = metri / N, np.ones_like(h)
    for l in larghe:
        s = max(0.7, l / px); o *= np.clip(1 - np.maximum(0, gauss(h, s) - h) / (l * 1.15), 0.12, 1)
    return o


def scrivi(nome, col, h, metri, forza=1.0, ombra=True):
    """Colore e rilievo (normale in x e y, luce nelle fessure in blu)."""
    px = metri / N
    if N > 1024: g = fbm(420, 420, 7001, 2) - 0.5; h = h + 0.0011 * g; col = col * (1 + 0.09 * g)[..., None]  # la grana che nel foglio piccolo non ci sta
    dx = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) / (2 * px) * forza; dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) / (2 * px) * forza
    l = np.sqrt(dx * dx + dy * dy + 1); c = cavita(h, metri) if ombra else np.ones_like(h)
    col = np.clip(col * (0.45 + 0.55 * c)[..., None], 0, 1)
    R = np.stack([0.5 + 0.5 * dx / l, 0.5 + 0.5 * dy / l, c], -1)
    d = QUI / ('public/muri/2k' if N > 1024 else 'public/muri'); d.mkdir(exist_ok=True)
    for a, n, q in ((col, 'c', 80), (R, 'r', 84)):  # la prima riga del file è l'alto (v = 1)
        Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + 0.5).astype(np.uint8)).save(d / f'{nome}_{n}.webp', quality=q, method=6)
    m = (col ** 2.2).reshape(-1, 3).mean(0) ** (1 / 2.2) * 255
    print(f'{nome:9} media {m.round()}  rilievo {h.min():.4f}..{h.max():.4f} m  {sum((d / f"{nome}_{n}.webp").stat().st_size for n in "cr") // 1024} KB')
    return col


rgb = lambda *c: np.array(c, float) / 255
FORME = {}


# ───────── Legno: si taglia davvero una tavola da un tronco finto, così la vena fa le fiamme da sola
def tavola(x, y, seme, cuore, storta=1.0, fitto=170, nodi=2, largo=0.17):
    """x lungo il tronco e y di traverso, in metri; `cuore` = quanto è lontano il midollo. Torna vena 0..1, nodi, onda."""
    r = np.random.default_rng(seme)
    ax = x / 2.3
    px = lambda k, s: np.sin(2 * np.pi * (k * ax) + s)
    f = r.random(8) * 6.28
    yy = y + storta * (0.012 * px(1, f[0]) + 0.006 * px(2, f[1]) + 0.003 * px(5, f[2]))
    zz = cuore + storta * (0.022 * px(1, f[3]) + 0.012 * px(3, f[4]))
    N_ = np.zeros_like(x)
    for k in range(nodi):
        cx, cy, rr = r.random() * 2.3, (r.random() - 0.5) * largo * 0.7, 0.008 + 0.012 * r.random()
        dx = (x - cx + 1.15) % 2.3 - 1.15; q = np.exp(-((dx / (rr * 3.4)) ** 2 + ((y - cy) / (rr * 2.2)) ** 2)); N_ = np.maximum(N_, passo(1.25, 0.75, np.hypot(dx * 0.75, y - cy) / rr))
        zz = zz + 0.05 * q; yy = yy + 0.6 * (y - cy) * q
    R = np.hypot(yy, zz) * fitto + 0.35 * rumore(23, 40, seme + 5) + 0.15 * rumore(90, 60, seme + 6)
    a = R - np.floor(R)
    return passo(0.15, 0.82, a) * (1 - passo(0.86, 1.0, a)), N_, R


def legno():
    metri, n = 2.3, 14
    h = np.zeros((N, N)); C = np.zeros((N, N, 3)); lar = metri / n
    k = np.floor(V * n).astype(int); y = (V * n - k - 0.5) * lar; x = U * metri
    fib = 0.5 * rumore(12, 512, 3) + 0.3 * rumore(40, 700, 4) + 0.2 * rumore(110, 900, 5)  # le fibre: lunghe e sottili
    grosso = fbm(4, 28, 9, 3)
    for i in range(n):
        m = k == i; r = np.random.default_rng(100 + i)
        s, nodo, R = tavola(x, y, 200 + i, 0.02 + 0.09 * r.random(), 1, 120 + 90 * r.random(), int(r.integers(0, 4)))
        base = mix(rgb(208, 184, 154), rgb(226, 206, 180), r.random()) * (0.86 + 0.2 * r.random()); scura = base * rgb(176, 142, 108) * 1.28
        c = mix(base[None, None], scura[None, None], (0.75 * s * (0.55 + 0.45 * grosso))[..., None])
        c = mix(c, rgb(92, 60, 38)[None, None] * (0.75 + 0.5 * R % 1)[..., None], (nodo * 0.85)[..., None])
        c = c * (0.86 + 0.28 * fib)[..., None]
        c = mix(c, c.mean(-1, keepdims=True) * np.array([0.99, 1.0, 1.0]) * 0.92, (0.35 * passo(0.45, 0.75, fbm(3, 60, 300 + i, 2)))[..., None])  # striate di grigio
        hh = -0.0009 * (1 - s) - 0.0011 * fib - 0.0016 * passo(0.6, 0.9, fib) + 0.0012 * nodo + 0.004 * -((y / lar * 2) ** 8)  # il tenero si consuma, i nodi restano
        # la tavola s'imbarca
        hh = hh + 0.0022 * (0.5 - (y / lar * 2) ** 2) * (1 if r.random() > 0.4 else -1)
        for q in range(int(r.integers(1, 4))):  # le fessure da ritiro, lungo la vena
            x0, L, y0 = r.random() * metri, 0.25 + 0.8 * r.random(), (r.random() - 0.5) * lar * 0.66
            dx = (x - x0 + metri / 2) % metri - metri / 2; w = np.clip(1 - np.abs(dx) / (L / 2), 0, 1) ** 0.6 * 0.0021
            yc = y0 + 0.003 * np.sin(dx * 9 + i) + 0.0016 * np.sin(dx * 31 + q)
            f = np.exp(-(np.abs(y - yc) / np.maximum(w, 1e-5)) ** 1.6) * (w > 1e-4); hh = hh - 0.006 * f; c = c * (1 - 0.72 * f)[..., None]
        giunto = passo(lar * 0.5 - 0.0028, lar * 0.5 - 0.0005, np.abs(y)); hh = hh - 0.012 * giunto; c = c * (1 - 0.8 * giunto)[..., None]
        h[m] = hh[m]; C[m] = c[m]
    scrivi('legno', C, h, metri, 1.0)


def trave():
    """Superficie continua di larice vissuto: vena, colpi d'ascia, crepe lunghe. Va su travi squadrate e tronchi tondi."""
    metri = 2.3; x, y = U * metri, V * metri
    fib = 0.45 * rumore(9, 512, 23) + 0.35 * rumore(30, 800, 24) + 0.2 * rumore(110, 1000, 25)
    onda = 0.02 * np.sin(2 * np.pi * (U + 0.3 * rumore(3, 6, 31))) + 0.012 * np.sin(2 * np.pi * (3 * U + rumore(2, 9, 32)))
    q = (y + onda) * 62 + 2.2 * fbm(3, 9, 33, 3); a = q - np.floor(q); s = passo(0.1, 0.8, a) * (1 - passo(0.86, 1, a))
    tono = fbm(3, 14, 35, 4)
    c = mix(rgb(222, 200, 172)[None, None], rgb(160, 126, 94)[None, None], (0.62 * s * (0.5 + 0.7 * tono))[..., None]) * (0.82 + 0.34 * fib)[..., None] * (0.86 + 0.26 * tono)[..., None]
    h = -0.0012 * (1 - s) - 0.0018 * fib + 0.004 * (fbm(5, 11, 37, 3) - 0.5)
    r = np.random.default_rng(41)
    for _ in range(26):  # nodi
        cx, cy, rr = r.random() * metri, r.random() * metri, 0.009 + 0.014 * r.random(); dx = (x - cx + metri / 2) % metri - metri / 2; dy = (y - cy + metri / 2) % metri - metri / 2
        d = np.hypot(dx * 0.7, dy) / rr; nd_ = passo(1.2, 0.7, d); c = mix(c, (rgb(84, 54, 34)[None, None] * (0.7 + 0.5 * ((d * 4) % 1))[..., None]), (0.85 * nd_)[..., None]); h = h + 0.002 * nd_ - 0.0022 * np.exp(-((d - 1.15) / 0.18) ** 2)
    for i in range(44):  # crepe da ritiro: poche lunghe e aperte, tante corte
        grande = i < 13; x0, y0 = r.random() * metri, (i + 0.5 * r.random()) / 13 * metri if grande else r.random() * metri; L = (0.7 + 1.1 * r.random()) if grande else 0.12 + 0.35 * r.random(); W = (0.0035 + 0.0035 * r.random()) if grande else 0.0012 + 0.001 * r.random()
        dx = (x - x0 + metri / 2) % metri - metri / 2; dy = (y - y0 + metri / 2) % metri - metri / 2; t = np.clip(1 - np.abs(dx) / (L / 2), 0, 1); w = W * t ** 0.55 * (0.7 + 0.6 * rumore(37, 3, 50 + i))
        yc = 0.006 * np.sin(dx * 4.1 + i) + 0.0012 * np.sin(dx * 17 + i * 2) + 0.0005 * np.sin(dx * 53 + i * 3); f = np.exp(-(np.abs(dy - yc) / np.maximum(w, 1e-5)) ** 1.8) * (t > 0)
        h = h - (0.014 if grande else 0.005) * f; c = c * (1 - (0.86 if grande else 0.6) * f)[..., None]
    scrivi('trave', C := c, h, metri, 0.95)


def testa():
    """Sedici teste di tronco (4 × 4): anelli, midollo fuori centro, spacchi a raggiera, segni di sega."""
    C = np.zeros((N, N, 3)); h = np.zeros((N, N)); L = N // 4
    v, u = np.mgrid[0:L, 0:L]; u = (u + 0.5) / L * 2 - 1; v = (v + 0.5) / L * 2 - 1
    for k in range(16):
        r = np.random.default_rng(400 + k); cx, cy = (r.random(2) - 0.5) * 0.36; a = np.arctan2(v - cy, u - cx); d = np.hypot(u - cx, v - cy)
        on = sum(np.sin(a * j + r.random() * 6.28) * (0.05 / j) for j in range(1, 6)); q = d * (1 + on) * (15 + 9 * r.random()); q = q + 1.1 * rumore(5, 5, 500 + k, u * 0.5 + 0.5, v * 0.5 + 0.5); f = q % 1
        s = passo(0.2, 0.85, f) * (1 - passo(0.88, 1, f)); base = mix(rgb(206, 178, 140), rgb(182, 160, 134), r.random()); c = mix(base[None, None], (base * rgb(188, 150, 112) * 1.1)[None, None], (0.75 * s)[..., None])
        c = mix(c, rgb(150, 104, 66)[None, None], (0.4 * passo(0.62, 0.2, d))[..., None]); g = rumore(64, 64, 600 + k, u * 0.5 + 0.5, v * 0.5 + 0.5); c = c * (0.93 + 0.13 * g)[..., None]; c = c * (1 - 0.3 * passo(0.75, 1.05, d))[..., None]
        hh = 0.0012 * s + 0.0012 * g
        for j in range(int(r.integers(3, 8))):  # gli spacchi
            b = r.random() * 6.28; R = 0.45 + 0.6 * r.random(); da = (a - b - 0.06 * np.sin(d * 9 + j) + np.pi) % (2 * np.pi) - np.pi; w = (0.006 + 0.016 * r.random() * (j < 1)) * np.clip(d / R, 0, 1) if r.random() > 0.35 else 0.007 * np.clip(1 - d / R, 0, 1)
            fs = np.exp(-(np.abs(da * d) / np.maximum(w, 1e-4)) ** 1.7) * (d < 1.6) * (np.cos(a - b) > 0); hh = hh - 0.008 * fs; c = c * (1 - 0.82 * fs)[..., None]
        seg = 0.5 + 0.5 * np.sin((u * np.cos(k) + v * np.sin(k)) * 60 + 3 * g); hh = hh + 0.0005 * seg; c = c * (0.95 + 0.07 * seg)[..., None]
        y0, x0 = (k // 4) * L, (k % 4) * L; C[y0:y0 + L, x0:x0 + L] = c; h[y0:y0 + L, x0:x0 + L] = hh
    scrivi('testa', C, h, 1.0, 1.0)


# ───────── Pietra
def gneiss(seme, grana=1.0):
    """La faccia rotta di un sasso: quanto sporge (0..1), le bande chiare e scure, i puntini di mica."""
    # facce di rottura: ogni scheggia è un piano storto suo, e gli spigoli fra l'una e l'altra restano vivi
    def schegge(n, s):
        r = np.random.default_rng(s); w = (fbm(6, 6, s + 1, 4) - 0.5) * 1.4; w2 = (fbm(6, 6, s + 2, 4) - 0.5) * 1.4; x, y = (U + w / n) % 1 * n, (V + w2 / n) % 1 * n; i, j = np.floor(x).astype(int), np.floor(y).astype(int); px, py, tx, ty, a0 = r.random((n, n)), r.random((n, n)), r.random((n, n)) - 0.5, r.random((n, n)) - 0.5, r.random((n, n)); best = np.full(U.shape, 9.0); o = np.zeros_like(U)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                I, J = (i + a) % n, (j + b) % n; dx, dy = x - i - a - px[J, I], y - j - b - py[J, I]; d = dx * dx + dy * dy; m = d < best; best = np.where(m, d, best); o = np.where(m, a0[J, I] * 0.5 + dx * tx[J, I] + dy * ty[J, I], o)
        return o
    f = np.clip(0.42 * fbm(5, 7, seme, 5, cala=0.55) + 0.55 * gauss(schegge(9, seme + 5), 1.6 * punti_) + 0.28 * gauss(schegge(26, seme + 6), 0.9 * punti_) - 0.02, 0, 1); g = 0.55 * (1 - np.abs(2 * fbm(20, 26, seme + 50, 4) - 1)) + 0.45 * fbm(90, 100, seme + 51, 3); m = rumore(400, 400, seme + 70); b = fbm(3, 22, seme + 80, 4, U + 0.06 * fbm(4, 4, seme + 90, 2), V + 0.09 * fbm(3, 3, seme + 91, 3)); return f, g, m, b


def poligoni(siti, pesi, sx, sy):
    """Le celle di Voronoi pesate sul foglio che si ripete; distanza stirata (sx, sy) perché i sassi stiano sdraiati."""
    from itertools import product
    P = []
    for i, (px, py) in enumerate(siti):
        q = [(-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)]
        vicini = []
        for j, (ax, ay) in enumerate(siti):
            for ox, oy in product((-1, 0, 1), repeat=2):
                dx, dy = (ax + ox - px) * sx, (ay + oy - py) * sy; d2 = dx * dx + dy * dy
                if d2 > 1e-9 and d2 < 0.6 * max(sx, sy) ** 2: vicini.append((d2, dx, dy, pesi[i] - pesi[j]))
        for d2, dx, dy, w in sorted(vicini):
            t = (d2 + w) / 2; o = []  # punti con p·d <= t
            for k in range(len(q)):
                a, b = q[k], q[(k + 1) % len(q)]; fa = a[0] * sx * dx + a[1] * sy * dy - t; fb = b[0] * sx * dx + b[1] * sy * dy - t
                if fa <= 0: o.append(a)
                if fa * fb < 0: s = fa / (fa - fb); o.append((a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s))
            q = o
            if len(q) < 3: break
        P.append(np.array([(x + px, y + py) for x, y in q]) if len(q) > 2 else None)
    return P


def smussa(P, r, taglio):
    """Toglie i lati cortissimi e scheggia qualche spigolo."""
    q = [P[0]]
    for a in P[1:]:
        if np.hypot(*(a - q[-1])) > 0.012: q.append(a)
    if len(q) > 3 and np.hypot(*(q[0] - q[-1])) < 0.012: q.pop()
    o = []
    for i, a in enumerate(q):
        p, n = q[i - 1], q[(i + 1) % len(q)]; l1, l2 = np.hypot(*(a - p)), np.hypot(*(n - a)); k = taglio * (0.35 + 0.65 * r.random())
        c = min(0.26, k * 0.011 / l1), min(0.26, k * 0.011 / l2); o += [a + (p - a) * c[0], a + (n - a) * c[1]]
    return np.array(o)


def pietra():
    metri = 3.0; r = np.random.default_rng(23); S = []; T = []
    # sassi grandi e piccoli: si buttano a caso tenendo ognuno la sua distanza, prima i grandi e poi i tappabuchi
    for raggio, quanti in ((0.07, 16), (0.052, 44), (0.036, 90), (0.024, 90)):
        for _ in range(9000):
            if quanti <= 0: break
            p = r.random(2); ok = True
            for (a, b), s in zip(S, T):
                dx, dy = abs(p[0] - a), abs(p[1] - b); dx, dy = min(dx, 1 - dx), min(dy, 1 - dy)
                if np.hypot(dx / 1.4, dy / 0.72) < (raggio + s) * 0.84: ok = False; break
            if ok: S.append(p); T.append(raggio); quanti -= 1
    S = np.array(S); T = np.array(T); sx, sy = 1 / 1.4, 1 / 0.72
    P = poligoni(S, T ** 2 * 1.0, sx, sy)
    TONI = [rgb(*c) for c in ((166, 163, 157), (182, 176, 165), (148, 146, 141), (170, 157, 138), (158, 140, 120), (196, 192, 184), (134, 133, 131), (164, 150, 132), (150, 128, 106), (176, 168, 152), (142, 148, 150))]
    f, g, m, b = gneiss(60); f2, g2, _, b2 = gneiss(160); sabbia = rumore(300, 300, 5) * 0.5 + rumore(512, 512, 6) * 0.5; onda = fbm(9, 9, 77, 3) - 0.5; onda2 = fbm(30, 30, 78, 3) - 0.5; fine = fbm(60, 60, 79, 3) - 0.5
    h = -0.012 + 0.004 * (fbm(12, 12, 8, 4) - 0.5) + 0.0016 * sabbia; malta = (rgb(170, 164, 152)[None, None] * (0.78 + 0.3 * sabbia + 0.16 * (fbm(7, 7, 12, 3) - 0.5))[..., None]); C = malta.copy(); lista = []
    RUG = [passo(0.56, 0.74, fbm(6, 6, 900 + i, 4)) for i in range(5)]; LIC = passo(0.66, 0.74, fbm(16, 16, 930, 4))
    for i, q in enumerate(P):
        if q is None: continue
        c = q.mean(0); q = smussa(q, r, 1.0); M = q * metri
        l = np.roll(q, -1, 0) - q; alto = 0.014 + 0.03 * r.random() * min(1, T[i] / 0.05) + 0.004; piega = (r.random(2) - 0.5) * 0.12
        # il riquadro del foglio attorno al sasso, richiuso ai bordi
        x0, x1 = int(np.floor(q[:, 0].min() * N)) - 6, int(np.ceil(q[:, 0].max() * N)) + 6; y0, y1 = int(np.floor(q[:, 1].min() * N)) - 6, int(np.ceil(q[:, 1].max() * N)) + 6
        jj, ii = np.mgrid[y0:y1, x0:x1]; J, I = jj % N, ii % N; X, Y = (ii + 0.5) / N * metri + 0.028 * onda[J, I] + 0.012 * onda2[J, I], (jj + 0.5) / N * metri + 0.024 * onda[I % N, J % N] + 0.012 * onda2[I % N, J % N]
        D = []
        for k in range(len(M)):
            a, e = M[k], M[(k + 1) % len(M)] - M[k]; L = np.hypot(*e); D.append(((X - a[0]) * -e[1] + (Y - a[1]) * e[0]) / L)
        D = np.array(D); morb = 0.0042; d = -morb * np.log(np.exp(-D / morb).sum(0)); d = d - 0.0045  # distanza dal bordo con gli angoli tondi
        sasso = passo(0.0005, 0.0055, d); gu = 1 - np.exp(-np.maximum(d, 0) / 0.0085)
        big = r.random() < 0.5; ff, gg, bb = (f, g, b) if big else (f2, g2, b2)
        rot = 0.03 * (ff[J, I] - 0.5) + 0.017 * (gg[J, I] - 0.5) + 0.0045 * fine[J, I] + 0.006 * np.abs(((bb[J, I] * 9) % 1) - 0.5)
        # piani di rottura: due o tre facce piatte tagliano la gobba
        piani = np.full(X.shape, 9.0)
        for _ in range(int(r.integers(2, 5))):
            an = r.random() * 6.28; piani = np.minimum(piani, 0.001 + 0.008 * r.random() + ((X - c[0] * metri) * np.cos(an) + (Y - c[1] * metri) * np.sin(an)) * (0.12 + 0.3 * r.random()))
        hh = alto * gu + rot * gu + np.minimum(0, piani) * 0.7 * gu + (X - c[0] * metri) * piega[0] * 0.3 + (Y - c[1] * metri) * piega[1] * 0.3
        t = TONI[int(r.integers(len(TONI)))] * (0.82 + 0.32 * r.random()); banda = passo(0.42, 0.62, bb[J, I])
        co = t[None, None] * (0.84 + 0.2 * ff[J, I] + 0.22 * (gg[J, I] - 0.5) + 0.2 * (m[J, I] - 0.5) + 0.14 * fine[J, I])[..., None]; co = mix(co, co * rgb(214, 208, 200) * 1.02, (0.5 * banda)[..., None]); rug = RUG[i % 5][J, I]; co = mix(co, co * rgb(236, 190, 140) * 1.0, (0.55 * rug * (r.random() < 0.6))[..., None])
        lic = LIC[J, I] * (r.random() < 0.35); co = mix(co, rgb(178, 182, 160)[None, None] * (0.8 + 0.3 * m[J, I])[..., None], (0.5 * lic)[..., None])
        val = sasso > h[J, I] * 0 + 0.001; hn = mix(h[J, I], hh, sasso); cn = mix(C[J, I], co, sasso[..., None]); h[J[val], I[val]] = hn[val]; C[J[val], I[val]] = cn[val]
        lista.append([[round(float(a) * 4096) for a in q.ravel()], round(alto * 1000, 1)])
    FORME['sassi'] = {'metri': metri, 'lista': lista}; print('sassi', len(lista))
    scrivi('pietra', C, h, metri, 0.75)


def conci():
    metri = 2.6; r = np.random.default_rng(51); alti = np.array([0.30, 0.20, 0.26, 0.16, 0.32, 0.22, 0.28, 0.18, 0.24, 0.30, 0.14]); y = np.concatenate([[0], np.cumsum(alti) / alti.sum()])
    f, g, m, b = gneiss(260); fine = fbm(80, 80, 279, 3) - 0.5; onda = fbm(14, 14, 281, 3) - 0.5; sabbia = rumore(420, 420, 283); h = np.full((N, N), -0.009) + 0.002 * sabbia; C = rgb(142, 137, 127)[None, None] * (0.8 + 0.3 * sabbia)[..., None]; lista = []
    RU = [fbm(7, 7, 290 + i, 4) for i in range(4)]
    for j in range(len(alti)):
        x = [r.random() * 0.2]
        while x[-1] < 1 + x[0] - 0.11: x.append(x[-1] + 0.11 + 0.2 * r.random())
        x[-1] = x[0] + 1
        for a, e in zip(x[:-1], x[1:]):
            q = np.array([[a, y[j]], [e, y[j]], [e, y[j + 1]], [a, y[j + 1]]]); q[:, 1] += (r.random(4) - 0.5) * 0.012; alto = 0.008 + 0.014 * r.random(); t = mix(rgb(176, 172, 164), rgb(206, 201, 191), r.random()) * (0.86 + 0.2 * r.random()); t = t * (rgb(255, 246, 232) if r.random() > 0.6 else 1)
            x0, x1, y0, y1 = int(a * N) - 5, int(e * N) + 5, int(y[j] * N) - 6, int(y[j + 1] * N) + 6; jj, ii = np.mgrid[y0:y1, x0:x1]; J, I = jj % N, ii % N; X, Y = (ii + 0.5) / N + 0.011 * onda[J, I], (jj + 0.5) / N + 0.010 * onda[I, J]
            d = np.minimum(np.minimum(X - a, e - X), np.minimum(Y - y[j], y[j + 1] - Y)) * metri - 0.0035 + 0.006 * fine[J, I]; s = passo(0.0005, 0.004, d); gu = 1 - np.exp(-np.maximum(d, 0) / 0.007)
            hh = alto * gu + 0.022 * (f[J, I] - 0.5) * gu + 0.012 * (g[J, I] - 0.5) + 0.004 * fine[J, I]; co = t[None, None] * (0.86 + 0.16 * f[J, I] + 0.2 * (g[J, I] - 0.5) + 0.18 * (m[J, I] - 0.5) + 0.12 * fine[J, I])[..., None]; co = mix(co, co * rgb(238, 212, 178), (0.4 * passo(0.55, 0.75, RU[int(r.integers(4))][J, I]))[..., None])
            val = s > 0.001; hn = mix(h[J, I], hh, s); cn = mix(C[J, I], co, s[..., None]); h[J[val], I[val]] = hn[val]; C[J[val], I[val]] = cn[val]; q = smussa(q, r, 0.5); lista.append([[round(float(w) * 4096) for w in q.ravel()], round(alto * 1000, 1)])
    FORME['conci'] = {'metri': metri, 'lista': lista}; print('conci', len(lista)); scrivi('conci', C, h, metri, 0.8)


def sasso():
    """La superficie di un blocco solo, senza giunti: cantonali, architravi, massi."""
    metri = 1.6; f, g, m, b = gneiss(360); fine = fbm(90, 90, 379, 3) - 0.5; h = 0.02 * (gauss(f, 3 * punti_) - 0.5) + 0.008 * (g - 0.5) + 0.004 * fine; r = np.random.default_rng(3)
    for k in range(9):  # colpi di mazza: conche piatte
        cx, cy, R = r.random(), r.random(), 0.05 + 0.07 * r.random(); d = np.hypot((U - cx + 0.5) % 1 - 0.5, (V - cy + 0.5) % 1 - 0.5) / R; h = h - 0.0035 * passo(1, 0.6, d)
    c = mix(rgb(188, 183, 173)[None, None], rgb(160, 156, 150)[None, None], passo(0.4, 0.62, b)[..., None]) * (0.86 + 0.18 * f + 0.22 * (g - 0.5) + 0.2 * (m - 0.5) + 0.14 * fine)[..., None]; c = mix(c, c * rgb(238, 200, 156), (0.5 * passo(0.55, 0.74, fbm(5, 5, 391, 4)))[..., None]); c = mix(c, rgb(176, 180, 158)[None, None] * (0.8 + 0.3 * m)[..., None], (0.45 * passo(0.67, 0.75, fbm(12, 12, 395, 4)))[..., None])
    scrivi('sasso', c, h, metri, 0.7)


def intonaco():
    metri = 3.0; larga = fbm(3, 3, 501, 3); mano = fbm(9, 13, 511, 3, U + 0.05 * fbm(4, 4, 515, 2), V + 0.05 * fbm(4, 4, 517, 2)); grana = fbm(180, 180, 521, 2); punti = passo(0.72, 0.9, rumore(256, 256, 523))
    h = 0.010 * (larga - 0.5) + 0.0065 * (mano - 0.5) + 0.0016 * (grana - 0.5) + 0.0010 * punti
    st = fbm(26, 7, 531, 3, U + 0.1 * V, V + 0.08 * fbm(3, 3, 533, 2)); h = h + 0.0014 * passo(0.55, 0.7, st)  # le passate della cazzuola
    c = np.ones((N, N, 3)) * rgb(243, 241, 236); c = c * (0.93 + 0.09 * larga + 0.05 * (mano - 0.5) + 0.05 * (grana - 0.5))[..., None]; c = mix(c, c * rgb(238, 229, 214), (0.4 * passo(0.5, 0.75, fbm(4, 6, 541, 4)))[..., None])
    r = np.random.default_rng(9)
    for k in range(5):  # capelli: crepe sottilissime
        p = r.random(2); a = r.random() * 6.28; pts = []
        for _ in range(int(60 + 90 * r.random())): a += (r.random() - 0.5) * 0.9; p = p + np.array([np.cos(a), np.sin(a)]) * 0.003; pts.append(p % 1)
        G = np.zeros((N, N)); ix = (np.array(pts) * N).astype(int) % N; G[ix[:, 1], ix[:, 0]] = 1; G = np.clip(gauss(G, 1.1 * punti_) * 5 * punti_, 0, 1); h = h - 0.0012 * G; c = c * (1 - 0.18 * G)[..., None]
    scrivi('intonaco', c, h, metri, 1.0)


def scandole():
    metri, file = 2.0, 12; r = np.random.default_rng(71); a = 1 / file; h = np.zeros((N, N)); C = np.zeros((N, N, 3)); lista = []; fib = 0.5 * rumore(512, 8, 603) + 0.3 * rumore(800, 30, 604) + 0.2 * rumore(1000, 90, 605); gr = fbm(40, 5, 607, 3)
    R200, R300 = rumore(200, 3, 610), rumore(300, 2, 611); h[:] = -0.02; C[:] = rgb(60, 52, 46)
    for j in range(file + 1):  # dal basso in su: ogni fila copre la testa di quella sotto
        jj0 = j; x = r.random() * 0.05; x0 = x; pezzi = []
        rr = np.random.default_rng(800 + (jj0 % file)); x = rr.random() * 0.05; x0 = x
        while x < 1 + x0 - 0.035: l = 0.036 + 0.052 * rr.random(); pezzi.append([x, x + l]); x += l
        pezzi[-1][1] = 1 + x0
        for k, (p, q) in enumerate(pezzi):
            giu = 0.012 * rr.random(); y0, y1 = jj0 * a - giu, (jj0 + 1) * a + 0.012; sp = 0.009 + 0.008 * rr.random(); tono = 0.74 + 0.36 * rr.random(); ro = rr.random(); st = (rr.random() - 0.5) * 0.004
            I0, I1, J0, J1 = int(p * N) - 1, int(q * N) + 1, int(y0 * N) - 2, int(y1 * N) + 1; jj, ii = np.mgrid[J0:J1, I0:I1]; J, I = jj % N, ii % N; X, Y = (ii + 0.5) / N, (jj + 0.5) / N; bordo = 0.0016 * (R200[J, I] - 0.5) + 0.0022 * (R300[J, I] - 0.5)
            d = np.minimum(np.minimum(X - p, q - X) - 0.0011, Y - y0 + bordo) * metri; s = passo(0, 0.003, d); t = np.clip((Y - y0) / (y1 - y0), 0, 1); hh = sp * (1 - t) * (1 - np.exp(-np.maximum(d, 0) / 0.004)) - 0.0022 * fib[J, I] + st * (X - p) / (q - p) + 0.002 * np.abs((X - p) / (q - p) - 0.5)
            base = mix(rgb(204, 196, 184), rgb(216, 192, 162), ro) * tono; co = base[None, None] * (0.7 + 0.42 * fib[J, I] + 0.16 * gr[J, I])[..., None] * (0.8 + 0.26 * passo(1.0, 0.3, t))[..., None]; co = co * (1 - 0.45 * passo(0.78, 0.98, t))[..., None]; co = mix(co, co.mean(-1, keepdims=True) * rgb(236, 240, 246), (0.4 * passo(0.5, 0.0, t))[..., None])
            if rr.random() < 0.3: cr = p + (q - p) * (0.3 + 0.4 * rr.random()); fs = np.exp(-(np.abs(X - cr - 0.0016 * np.sin(Y * (60 + 90 * ro) + 9 * ro) - (Y - y0) * 0.06 * (ro - 0.5)) / 0.0011) ** 2) * passo(0.3 + 0.6 * tono - 0.3, 0.1, t); hh = hh - 0.006 * fs; co = co * (1 - 0.7 * fs)[..., None]
            val = (s > 0.02) & ((j < file) | (Y < 1 + 0.4 * a)); hn = mix(h[J, I], hh, s); cn = mix(C[J, I], co, s[..., None]); h[J[val], I[val]] = hn[val]; C[J[val], I[val]] = cn[val]
            if j < file: lista.append([round(p * 4096), round(q * 4096), jj0, round(giu * 4096), round(sp * 1000, 1)])
    FORME['scandole'] = {'metri': metri, 'file': file, 'lista': lista}; print('scandole', len(lista)); scrivi('scandole', C, h, metri, 0.9)


fogli = dict(legno=legno, scandole=scandole, pietra=pietra, intonaco=intonaco, conci=conci, sasso=sasso, trave=trave, testa=testa)
def uno(n): fogli[n](); return FORME
if __name__ == '__main__':
    from multiprocessing import Pool
    solo = [a for a in sys.argv[1:] if a in fogli]; fatti = solo or list(fogli)
    with Pool(4) as P:
        for f in P.map(uno, fatti, 1): FORME.update(f)
    if N > 1024: sys.exit()  # le forme sono quelle del foglio da 1024
    d = QUI / 'src/muri-forme.js'; vecchie = {r.split()[2]: r for r in d.read_text().splitlines()[1:]} if d.exists() else {}
    for n, f in FORME.items(): vecchie[n.upper()] = f'export const {n.upper()} = {json.dumps(f, separators=(",", ":"))}'
    d.write_text('// Fatto da strumenti/muri.py: i contorni dei pezzi disegnati nelle trame (in 4096esimi di foglio) e quanto sporgono (mm). Non si tocca a mano.\n' + '\n'.join(vecchie.values()) + '\n')
