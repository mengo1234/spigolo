# I cumuli di Racines: volumi di vapore veri, attraversati dalla luce da sei lati.
# Una nuvola parte da poche bolle; poi l'aria la attraversa, la buca e la tira nel verso del vento (`velo`) finché resta vapore rado, col cielo che ci passa dentro.
# Ogni nuvola diventa due riquadri: quanta luce manda verso chi guarda se il sole sta a destra, a sinistra, sopra (primo) o sotto, dietro, davanti (secondo).
# Il gioco li mescola secondo dove sta il sole (src/nuvole.js), così le stesse nuvole valgono dall'alba alla luna.
# Uso: python3 strumenti/nuvole.py public/cielo/nuvole.webp [quali=0,1,…] [passo=1: 2 = prova veloce]     (serve numba: pip install numba)
import sys
import numpy as np
from numba import njit, prange
from PIL import Image

OUT = sys.argv[1]; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 1
W, H, D = 640 // Q, 320 // Q, 240 // Q   # larga, alta, profonda: il lato lungo vale 2 unità
F = np.float32
# torri: quante bolle madri · largo, alto, fondo: quanto si allargano · r: la bolla madre · figli: quante bolle nascono da ognuna · base: 1 piatta, 0 sfilacciata · rode: quanto la mangia il vento
STAMPI = [
    dict(torri=8, largo=0.72, alto=.26, r=.13, figli=7, base=.75, rode=1.3, seme=3, velo=.8, denso=.30),      # cumulo leggero
    dict(torri=9, largo=0.97, alto=.13, r=.09, figli=6, base=.5, rode=1.5, seme=11, velo=1., denso=.22),      # banco sottile, strappato
    dict(torri=12, largo=0.62, alto=.52, r=.17, figli=13, base=1, rode=1.05, seme=23, velo=.42, denso=.62),    # cumulo pieno che cresce: pochi, lontani
    dict(torri=8, largo=0.95, alto=.16, r=.08, figli=6, base=.4, rode=1.6, seme=31, velo=1., denso=.24),      # batuffoli sparsi
    dict(torri=13, largo=0.86, alto=.34, r=.15, figli=12, base=1, rode=1.1, seme=47, velo=.45, denso=.58),     # cumulo pieno, due teste
    dict(torri=6, largo=0.77, alto=.16, r=.09, figli=6, base=.1, rode=1.8, seme=59, velo=1.1, denso=.18),     # brandello
    dict(torri=17, largo=1.00, alto=.40, r=.15, figli=12, base=1, rode=1.1, seme=61, velo=.45, denso=.60),     # cumulo pieno, largo
    dict(torri=6, largo=0.90, alto=.14, r=.075, figli=6, base=.0, rode=2.1, seme=79, velo=1.2, denso=.15),    # sfilaccio
    dict(fili=(60, .80, .02, .0), base=0, rode=.6, seme=83, grana=.8, denso=.05, velo=.5),       # velatura tirata dal vento
    dict(torri=4, largo=.50, alto=.16, r=.12, figli=7, base=.7, rode=1.3, seme=97, velo=.9, denso=.26),       # cumulo piccolo di bel tempo
    dict(torri=7, largo=.50, alto=.36, r=.11, figli=7, base=.4, rode=1.5, seme=101, piega=.7, velo=1., denso=.22),    # il vento lo inclina e lo strappa
    dict(torri=16, largo=1.08, alto=.10, r=.085, figli=6, base=.4, rode=1.4, seme=113, velo=1., denso=.20),   # strato rotto
    dict(torri=46, largo=1.06, alto=.30, r=.045, figli=8, base=.0, rode=1.1, seme=127, sparse=1, denso=.22, velo=.8),   # pecorelle, alte
    dict(lente=[(0, .36, .84, .090), (.07, .425, .60, .070), (-.12, .315, .64, .050), (.16, .49, .30, .036)], base=0, rode=.6, seme=131, grana=.5, denso=.075, velo=.45),   # lenticolare: l'onda del vento dietro le creste
    dict(lente=[(-.08, .36, .86, .050), (.22, .42, .52, .034)], base=0, rode=.6, seme=137, grana=.5, denso=.085, velo=.35),       # lenticolare sottile
    dict(torri=8, largo=.88, alto=.22, r=.11, figli=7, base=.45, rode=1.6, seme=149, velo=1., denso=.22),   # cumulo che si disfa
    dict(fili=(34, .95, -.10, .0), base=0, rode=.6, seme=151, grana=.7, denso=.07, velo=.4),      # cirri pettinati
    dict(fili=(26, .62, -.34, .0), base=0, rode=.5, seme=163, grana=.55, denso=.10),      # cirri a uncino
    dict(fili=(44, 1.15, .05, .0), base=0, rode=.6, seme=167, grana=.7, denso=.07),       # cirri a fibre
    dict(lente=[(0, .17, .93, .070), (-.30, .21, .52, .060), (.36, .19, .50, .055)], base=.6, rode=.9, seme=173, grana=.9, denso=.20, velo=.8),   # banco basso, di valle
    dict(lente=[(0, .20, .60, .150), (.05, .33, .34, .070)], base=.3, rode=.45, seme=179, grana=.7, denso=.10, velo=.8),   # cappuccio posato su una cima
    dict(torri=11, largo=1.0, alto=.2, r=.12, figli=7, base=1, rode=.75, seme=181, strada=1, velo=1., denso=.22),     # strada di nuvole che si allontana
    dict(torri=7, largo=.72, alto=.22, r=.11, figli=7, base=0, rode=1.4, seme=191, velo=1., denso=.20, alza=.40, fili=(60, .10, -.25, .42)),   # cumulo con la neve che cade e non arriva a terra
    dict(lente=[(-.80 + .2 * i, .34 + .035 * np.sin(i * 1.9), .125 + .02 * np.cos(i * 2.7), .030 + .008 * np.sin(i * 1.3)) for i in range(9)] + [(-.62 + .21 * i, .47, .10, .022) for i in range(6)], base=0, rode=.7, seme=193, grana=.6, denso=.22, velo=.4),   # onde: rotoli in fila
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
def vapore(f, passo, z0, base, rode, grana, leggera, s):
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
                g = onde(x, y, z, 5.5, 2, s); c = onde(x + g * .05, y + g * .04, z, 15., 5, s + 9); cre = (1 - 2 * abs(onde(x, y, z, 24., 3, s + 20))) * grana; g *= grana; c *= grana
                fianco = 1 - su * .75
                if leggera > 0: v += leggera * (.13 * onde(x * .62 + y * .35, y * 1.25, z, 4.2, 6, s + 60) - .035)   # l'aria la attraversa: buchi, strappi e lembi lunghi nel verso del vento, non bolle
                v += .034 * g + c * (.032 + .026 * rode * fianco) + .024 * grana * onde(x, y, z, 9.3, 2, s + 30) + cre * .012 * su - .030 * rode * fianco * (.5 + abs(g))
                morbido = .016 + .045 * (1 - grana) + .050 * fianco * (.35 + .65 * min(1.6, rode)) + .075 * leggera; d = min(1., max(0., v / morbido)); d = d * d * (3 - 2 * d)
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
    c = np.random.default_rng(p['seme']); madri = []; alza = p.get('alza', .20 * (p['base'] < .9)) # i brandelli stanno a mezz'aria, non hanno una base comune
    for q in range(p.get('torri', 0)): # le torri stanno a gruppi: teste vicine e un vuoto, mai una fila regolare
        a = np.clip(c.normal(0, .50) + (.24 if q % 3 else -.34) * c.random(), -.84, .84); lontano = abs(a); r = p['r'] * (.62 + .62 * c.random()) * (1 - .45 * lontano ** 1.4)
        if p.get('sparse'): a = c.uniform(-.86, .86); r = p['r'] * c.uniform(.5, 1.2); madri.append((a * p['largo'], alza + p['alto'] * c.random(), c.uniform(-.5, .5), r)); continue
        if p.get('strada'): a = -.70 + 1.56 * (q / (p['torri'] - 1)) ** .8; r = p['r'] * (1.05 - .72 * q / p['torri']) * c.uniform(.75, 1.15); madri.append((a, .07 + r * .5 + .10 * q / p['torri'], c.normal(0, .06), r)); continue
        if p.get('guglie'): r *= .75 + .8 * (q % 4 == 0)
        su = .06 + alza + r * .55 + max(0, p['alto'] - r * 1.4) * c.random() ** 1.1 * (1 - lontano ** 1.3); madri.append((a * p['largo'], su, np.clip(c.normal(0, .20), -.42, .42) * p['largo'], r))
        n = int(max(0, su - alza - r * .6) / (r * .75)) # sotto una testa alta c'è il suo gambo, sempre più largo
        for g in range(n): madri.append((a * p['largo'] + c.normal(0, .25) * r, su - (g + 1) * r * .75, c.normal(0, .3) * r, r * (1.05 + .10 * g)))
    if p.get('guglie'): madri += [(x, .11, c.normal(0, .12), .10 * c.uniform(.8, 1.2)) for x in np.linspace(-.80, .80, 15)]
    if p.get('piega'): madri = [(x + p['piega'] * (y - .2), y, z, r) for x, y, z, r in madri]
    tutte = list(madri); giro = madri
    for g, (k, quota) in enumerate(((.50, 1.), (.46, .62), (.44, .40))):
        nuove = []
        for x, y, z, r in giro:
            for _ in range(int(p['figli'] * quota)):
                d = c.normal(0, 1, 3); d /= np.linalg.norm(d); d[1] = abs(d[1]) * .9 if c.random() < .72 else d[1]; d[2] -= .15; d /= np.linalg.norm(d)
                q = r * k * (.55 + .75 * c.random()); e = r * (.80 + .22 * c.random()); nuove.append((x + d[0] * e, max(.05 + alza, y + d[1] * e), z + d[2] * e, q))
        giro = nuove; tutte += nuove
        if len(tutte) > 26000: break
    if 'fili' in p: # fibre di ghiaccio: ognuna parte da un ciuffo e il vento la tira, sempre più sottile. quante, quanto lunghe, di quanto scendono, da che quota
        n, lunga, cala, quota = p['fili']
        for _ in range(n):
            x, y, z = (c.uniform(-.55, .55) * p['largo'], quota, c.uniform(-.2, .2)) if quota else (c.uniform(-.92, .75), c.uniform(.40, .74) if cala < 0 else c.uniform(.18, .70), c.uniform(-.45, .45))
            L = lunga * c.uniform(.45, 1.1); g = c.uniform(.6, 1.3); r = c.uniform(.012, .026) * (1.1 if quota else 1.25); m = int(max(24, L / .006)); storto = c.normal(0, .05)
            for k in np.linspace(0, 1, m if not quota else 70): tutte.append((x + (L * k if not quota else .10 * k * k), y + cala * g * k ** (1.8 if not quota else 1) + storto * np.sin(k * 3) * (not quota), z + .04 * np.sin(k * 5 + g * 9), r * (1.15 - k) * (.7 + .5 * c.random())))
    return np.array([t for t in tutte if t[3] > .006], np.float32)

quali = [int(q) for q in sys.argv[2].split(',')] if len(sys.argv) > 2 and sys.argv[2] else range(len(STAMPI))
righe = []; passo = 2.0 / W; z0 = -D * passo / 2
for k in quali:
    p = STAMPI[k]
    P = cavolfiore(p) if 'torri' in p or 'fili' in p else []; f = bolle(P, H, W, D, passo, 0., z0) if len(P) else np.full((H, W, D), -.12, F)
    if 'lente' in p: # piatti di vapore uno sull'altro, lisci e affilati ai lati, gonfi sopra
        y, x, z = np.ogrid[0:H, 0:W, 0:D]; y = (y * passo).astype(F); x = (x * passo - 1).astype(F); z = (z * passo + z0).astype(F)
        for cx, cy, a, b in p['lente']: v = y - cy - .05 * (x - cx) ** 2; f = np.maximum(f, b * (1 - np.sqrt(((x - cx) / a) ** 2 + (v / np.where(v > 0, b * 1.25, b * .7)) ** 2 + (z / (a * .55)) ** 2)))
        f = np.maximum(f, -.12).astype(F)
    t = vapore(f, passo, z0, F(p['base']), F(p['rode']), F(p.get('grana', 1)), F(p.get('velo', 0)), p['seme']); t *= 105 * passo * p.get('denso', 1) # quelle alte sono di ghiaccio: ci passa la luce
    L, a = luci(t, W); L = [np.flipud(q) for q in L]; a = np.flipud(a); print(k, len(P), 'bolle, pieno %.2f' % a.mean(), 'luci', ['%.2f' % (q[a > .5].mean()) for q in L], flush=True)
    a = np.clip((a - .012) / .97, 0, 1)
    # fuori dalla nuvola il colore continua quello del bordo, se no i contorni diventano neri rimpicciolendo
    def allarga(q):
        m = (a > .04).astype(F); v = q * m
        for g in range(6):
            r = 2 ** g; S = lambda b: sum(np.roll(np.roll(b, i * r, 0), j * r, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)); mm = S(m); v = np.where(m > 0, v, S(v) / np.maximum(mm, 1e-3)); m = np.maximum(m, (mm > 0).astype(F))
        return v
    R = lambda c: np.stack([np.sqrt(np.clip(allarga(q), 0, 1)) for q in c] + [a], 2); righe.append((R(L[:3]), R(L[3:])))
# atlante: otto nuvole per colonna; di ognuna a sinistra il primo riquadro, a destra il secondo
B = np.concatenate([np.concatenate([np.concatenate(r, 1) for r in righe[c:c + 8]], 0) for c in range(0, len(righe), 8)], 1)
im = Image.fromarray((B * 255 + .5).astype(np.uint8), 'RGBA')
if OUT.endswith('webp'):
    im.save(OUT, quality=84, alpha_quality=90, method=6, exact=True)
    for nome, k in (('-medie', .75), ('-piccole', .5)): # telefoni forti e telefoni deboli
        m = np.stack([np.asarray(Image.fromarray(B[..., c].astype(F)).resize((int(B.shape[1] * k), int(B.shape[0] * k)), Image.BOX)) for c in range(4)], 2); Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT.replace('.webp', nome + '.webp'), quality=84, alpha_quality=90, method=6, exact=True)
else: im.save(OUT)
print(im.size)
