# I cumuli di Racines: volumi di vapore veri, attraversati dalla luce da sei lati.
# Una nuvola cresce come un cavolfiore: bolle grandi, su ognuna bolle più piccole, su quelle altre ancora; poi il vento rode i fianchi e sfilaccia la base.
# Ogni nuvola diventa due riquadri: quanta luce manda verso chi guarda se il sole sta a destra, a sinistra, sopra (primo) o sotto, dietro, davanti (secondo).
# Il gioco li mescola secondo dove sta il sole (src/nuvole.js), così le stesse nuvole valgono dall'alba alla luna.
# Uso: python3 strumenti/nuvole.py public/cielo/nuvole.webp [quali=0,1,…] [passo=1: 2 = prova veloce]     (serve numba: pip install numba)
import sys
import numpy as np
from numba import njit, prange
from PIL import Image

OUT = sys.argv[1]; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 1
W, H, D = 768 // Q, 384 // Q, 288 // Q   # larga, alta, profonda: il lato lungo vale 2 unità
F = np.float32
# torri: quante bolle madri · largo, alto, fondo: quanto si allargano · r: la bolla madre · figli: quante bolle nascono da ognuna · base: 1 piatta, 0 sfilacciata · rode: quanto la mangia il vento
STAMPI = [
    dict(torri=13, largo=0.86, alto=.50, r=.17, figli=15, base=1, rode=.55, seme=3),     # cumulo pieno
    dict(torri=17, largo=0.97, alto=.28, r=.13, figli=14, base=1, rode=.65, seme=11),    # banco largo e basso
    dict(torri=15, largo=0.60, alto=.74, r=.19, figli=17, base=1, rode=.45, seme=23),    # torre che cresce
    dict(torri=11, largo=0.95, alto=.22, r=.10, figli=12, base=.7, rode=1.0, seme=31),   # fila di batuffoli
    dict(torri=16, largo=0.88, alto=.40, r=.15, figli=16, base=1, rode=.60, seme=47),    # due teste
    dict(torri=9, largo=0.77, alto=.20, r=.10, figli=9, base=.15, rode=1.7, seme=59),    # brandello
    dict(torri=20, largo=1.00, alto=.44, r=.15, figli=15, base=1, rode=.55, seme=61),    # nuvolone
    dict(torri=8, largo=0.90, alto=.16, r=.085, figli=8, base=.05, rode=2.1, seme=79),   # sfilaccio
]

@njit(cache=True, fastmath=True)
def h3(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 1440662683 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return n ^ (n >> 16)

@njit(cache=True, fastmath=True)
def grad(h, x, y, z):
    h &= 15; u = x if h < 8 else y; v = y if h < 4 else (x if h == 12 or h == 14 else z)
    return (u if h & 1 == 0 else -u) + (v if h & 2 == 0 else -v)

@njit(cache=True, fastmath=True)
def rumore(x, y, z, s):
    i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); x -= i; y -= j; z -= k
    u = x * x * x * (x * (x * 6 - 15) + 10); v = y * y * y * (y * (y * 6 - 15) + 10); w = z * z * z * (z * (z * 6 - 15) + 10); t = 0.0
    for a in range(2):
        for b in range(2):
            for c in range(2): t += grad(h3(i + a, j + b, k + c, s), x - a, y - b, z - c) * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return t

@njit(cache=True, fastmath=True)
def onde(x, y, z, f, giri, s):
    t = 0.0; a = 1.0; n = 0.0
    for g in range(giri): t += a * rumore(x * f, y * f, z * f, s + g); n += a; a *= .55; f *= 2.07
    return t / n * 1.5

@njit(parallel=True, cache=True, fastmath=True)
def bolle(P, H, W, D, passo, y0, z0):
    """Quanto si è dentro alla bolla più vicina (metri della scatola, negativo fuori)."""
    f = np.full((H, W, D), -.12, np.float32)
    for j in prange(H):
        y = y0 + j * passo
        for q in range(P.shape[0]):
            cx, cy, cz, r = P[q]; m = r + .12; dy = y - cy
            if abs(dy) >= m: continue
            i0 = max(0, int((cx - m + 1) / passo)); i1 = min(W, int((cx + m + 1) / passo) + 2); k0 = max(0, int((cz - m - z0) / passo)); k1 = min(D, int((cz + m - z0) / passo) + 2)
            for i in range(i0, i1):
                dx = -1 + i * passo - cx; e = dx * dx + dy * dy
                if e >= m * m: continue
                for k in range(k0, k1):
                    dz = z0 + k * passo - cz; v = r - np.sqrt(e + dz * dz)
                    if v > f[j, i, k]: f[j, i, k] = v
    return f

@njit(parallel=True, cache=True, fastmath=True)
def vapore(f, passo, z0, base, rode, s):
    H, W, D = f.shape
    for j in prange(H):
        y = j * passo
        for i in range(W):
            x = -1 + i * passo
            for k in range(D):
                v = f[j, i, k]
                if v <= -.119: f[j, i, k] = 0.; continue
                z = z0 + k * passo; su = min(1., max(0., (y - .10) / .30))
                piano = (y - .075 - .035 * onde(x, 0., z, 3.1, 3, s + 40) - .030 * onde(x, y, z, 13., 3, s + 50)) * base + (1 - base) * 9.
                if min(v, piano) < -.085: f[j, i, k] = 0.; continue
                g = onde(x, y, z, 5.5, 2, s); c = onde(x + g * .05, y + g * .04, z, 15., 5, s + 9); cre = 1 - 2 * abs(onde(x, y, z, 24., 3, s + 20))
                fianco = 1 - su * .75
                v += .034 * g + c * (.032 + .026 * rode * fianco) + .024 * onde(x, y, z, 9.3, 2, s + 30) + cre * .012 * su - .030 * rode * fianco * (.5 + abs(g))
                morbido = .016 + .050 * fianco * (.35 + .65 * min(1.6, rode)); d = min(1., max(0., v / morbido)); d = d * d * (3 - 2 * d)
                velo = max(0., min(1., (v + .055) / .06)) * max(0., c + .12 * g - .02) * (.10 + .30 * rode) * fianco     # il vapore che si stacca dai fianchi
                d = max(d, min(.35, velo)); b = min(1., max(0., piano / (.035 + .045 * (1 - base)))); d *= b * b * (3 - 2 * b)
                orlo = min(1., (1 - abs(x)) / .06) * min(1., (z - z0) / .05) * min(1., (-z0 - z) / .05) * min(1., (H * passo - y) / .05)
                f[j, i, k] = d * max(0., orlo) * (.30 + .70 * min(1., max(0., v) / .05))
    return f

@njit(parallel=True, cache=True, fastmath=True)
def luci(t, W):
    """Per ognuno dei sei versi: quanta luce arriva in ogni punto (coi rimbalzi dentro il vapore) e quanta ne esce verso chi guarda, che sta davanti (z = -)."""
    H, W, D = t.shape; esce = np.zeros((6, H, W), np.float32); alfa = np.zeros((H, W), np.float32)
    lati = np.zeros((6, H, W, D), np.float32)
    for j in prange(H):
        for k in range(D):
            a = 0.
            for i in range(W): a += t[j, i, k]; lati[1, j, i, k] = a
            a = 0.
            for i in range(W - 1, -1, -1): a += t[j, i, k]; lati[0, j, i, k] = a
        for i in range(W):
            a = 0.
            for k in range(D): a += t[j, i, k]; lati[5, j, i, k] = a
            a = 0.
            for k in range(D - 1, -1, -1): a += t[j, i, k]; lati[4, j, i, k] = a
    for i in prange(W):
        for k in range(D):
            a = 0.
            for j in range(H): a += t[j, i, k]; lati[3, j, i, k] = a
            a = 0.
            for j in range(H - 1, -1, -1): a += t[j, i, k]; lati[2, j, i, k] = a
    for j in prange(H):
        for i in range(W):
            T = 1.; n = 0.; vista = 0.
            for k in range(D):
                q = t[j, i, k]
                if q < 1e-5: continue
                p = T * (1 - np.exp(-q)); vista += q; T *= np.exp(-q); n += p
                for s in range(6):
                    # la luce viene da un cono, non da una riga: si mescola un po' di quella che arriva da sopra e dai lati
                    a = lati[s, j, i, k] - q * .5; o = .80 * a + .20 * min(lati[2, j, i, k], min(lati[0, j, i, k], lati[1, j, i, k]))
                    L = .46 * np.exp(-o) + .27 * np.exp(-o * .30) + .18 * np.exp(-o * .085) + .09 * np.exp(-o * .02)
                    L *= .46 + .54 * (1 - np.exp(-(vista * 1.3 + a * .7 + .25))); esce[s, j, i] += L * p
                if T < .003: break
            alfa[j, i] = 1 - T
            for s in range(6): esce[s, j, i] /= max(n, 1e-4)
    return esce, alfa

def cavolfiore(p):
    c = np.random.default_rng(p['seme']); madri = []; alza = .20 * (p['base'] < .9) # i brandelli stanno a mezz'aria, non hanno una base comune
    for q in range(p['torri']): # le torri stanno a gruppi: teste vicine e un vuoto, mai una fila regolare
        a = np.clip(c.normal(0, .50) + (.24 if q % 3 else -.34) * c.random(), -.84, .84); lontano = abs(a); r = p['r'] * (.62 + .62 * c.random()) * (1 - .45 * lontano ** 1.4)
        su = .06 + alza + r * .55 + max(0, p['alto'] - r * 1.4) * c.random() ** 1.1 * (1 - lontano ** 1.3); madri.append((a * p['largo'], su, np.clip(c.normal(0, .20), -.42, .42) * p['largo'], r))
        n = int(max(0, su - alza - r * .6) / (r * .75)) # sotto una testa alta c'è il suo gambo, sempre più largo
        for g in range(n): madri.append((a * p['largo'] + c.normal(0, .25) * r, su - (g + 1) * r * .75, c.normal(0, .3) * r, r * (1.05 + .10 * g)))
    tutte = list(madri); giro = madri
    for g, (k, quota) in enumerate(((.50, 1.), (.46, .62), (.44, .40))):
        nuove = []
        for x, y, z, r in giro:
            for _ in range(int(p['figli'] * quota)):
                d = c.normal(0, 1, 3); d /= np.linalg.norm(d); d[1] = abs(d[1]) * .9 if c.random() < .72 else d[1]; d[2] -= .15; d /= np.linalg.norm(d)
                q = r * k * (.55 + .75 * c.random()); e = r * (.80 + .22 * c.random()); nuove.append((x + d[0] * e, max(.05 + alza, y + d[1] * e), z + d[2] * e, q))
        giro = nuove; tutte += nuove
        if len(tutte) > 26000: break
    return np.array([t for t in tutte if t[3] > .006], np.float32)

quali = [int(q) for q in sys.argv[2].split(',')] if len(sys.argv) > 2 and sys.argv[2] else range(len(STAMPI))
righe = []; passo = 2.0 / W; z0 = -D * passo / 2
for k in quali:
    p = STAMPI[k]; P = cavolfiore(p); t = vapore(bolle(P, H, W, D, passo, 0., z0), passo, z0, F(p['base']), F(p['rode']), p['seme']); t *= 105 * passo
    L, a = luci(t, W); L = [np.flipud(q) for q in L]; a = np.flipud(a); print(k, len(P), 'bolle, pieno %.2f' % a.mean(), 'luci', ['%.2f' % (q[a > .5].mean()) for q in L], flush=True)
    a = np.clip((a - .012) / .97, 0, 1)
    # fuori dalla nuvola il colore continua quello del bordo, se no i contorni diventano neri rimpicciolendo
    def allarga(q):
        m = (a > .04).astype(F); v = q * m
        for g in range(6):
            r = 2 ** g; S = lambda b: sum(np.roll(np.roll(b, i * r, 0), j * r, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)); mm = S(m); v = np.where(m > 0, v, S(v) / np.maximum(mm, 1e-3)); m = np.maximum(m, (mm > 0).astype(F))
        return v
    R = lambda c: np.stack([np.sqrt(np.clip(allarga(q), 0, 1)) for q in c] + [a], 2); righe.append((R(L[:3]), R(L[3:])))
# atlante: una nuvola per riga; a sinistra il primo riquadro, a destra il secondo
B = np.concatenate([np.concatenate([p for p, _ in righe], 0), np.concatenate([s for _, s in righe], 0)], 1)
im = Image.fromarray((B * 255 + .5).astype(np.uint8), 'RGBA')
if OUT.endswith('webp'):
    im.save(OUT, quality=84, alpha_quality=90, method=6, exact=True)
    m = (B[0::2, 0::2] + B[1::2, 0::2] + B[0::2, 1::2] + B[1::2, 1::2]) / 4; Image.fromarray((m * 255 + .5).astype(np.uint8)).save(OUT.replace('.webp', '-piccole.webp'), quality=84, alpha_quality=90, method=6, exact=True) # per i telefoni deboli
else: im.save(OUT)
print(im.size)
