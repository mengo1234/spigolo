# Il foglio del sangue sulla neve: sedici disegni da 512, ognuno è un "campo" (0 = lontano, 0.5 = bordo, 1 = pozza piena).
# Il gioco ne taglia il bordo a una soglia che si allarga: così la macchia cresce e si imbeve invece di comparire. python3 strumenti/sangue.py public/sangue.webp
import sys
import numpy as np
from PIL import Image
N = 512; Y, X = np.mgrid[0:N, 0:N].astype(np.float32); X = X / N * 2 - 1; Y = Y / N * 2 - 1
G = np.random.default_rng(7)
def rumore(f, s, ott=5):
    "Rumore a valori, morbido, somma di ottave: -1..1"
    r = np.random.default_rng(s); o = np.zeros((N, N), np.float32); a = 1; tot = 0
    for k in range(ott):
        n = int(f * 2 ** k) + 3; t = r.random((n, n), dtype=np.float32); u = (X * .5 + .5) * (n - 2); v = (Y * .5 + .5) * (n - 2); i = u.astype(int); j = v.astype(int); p = u - i; q = v - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q)
        o += a * ((t[j, i] * (1 - p) + t[j, i + 1] * p) * (1 - q) + (t[j + 1, i] * (1 - p) + t[j + 1, i + 1] * p) * q); tot += a; a *= .5
    return o / tot * 2 - 1
def goccia(F, x, y, r, a=0, lunga=1, coda=0):
    "Una goccia: ellisse col bordo morbido, e la coda dalla parte dove andava"
    R = r * max(1, lunga) * (2.6 + coda * 2) + .02; i0, i1 = [int(np.clip((c + 1) * N / 2, 0, N)) for c in (x - R, x + R)]; j0, j1 = [int(np.clip((c + 1) * N / 2, 0, N)) for c in (y - R, y + R)]
    if i1 <= i0 or j1 <= j0: return
    s = (slice(j0, j1), slice(i0, i1)); dx = X[s] - x; dy = Y[s] - y; u = dx * np.cos(a) + dy * np.sin(a); v = -dx * np.sin(a) + dy * np.cos(a)
    largo = r * (1 - .85 * np.clip(u / (r * lunga * (1 + coda)), 0, 1) ** .8) if coda else r
    d = np.hypot(u / (lunga * (1 + coda * (u > 0))), v * (r / np.maximum(largo, r * .3))) / r; F[s] = np.maximum(F[s], np.clip(1 - .5 * d, 0, 1) * min(1, .62 + r * 5))
def corona(F, x, y, r, n, s):
    "Gocciolina caduta dall'alto: tonda, con gli spruzzi attorno"
    q = np.random.default_rng(s); goccia(F, x, y, r)
    for _ in range(n): a = q.random() * 6.283; d = r * (1.2 + 2.4 * q.random() ** 1.6); goccia(F, x + np.cos(a) * d, y + np.sin(a) * d, r * (.04 + .13 * q.random() ** 2), a, 1.3, .3)
def pozza(s):
    a = np.arctan2(Y, X); R = np.hypot(X, Y); q = np.random.default_rng(s); bordo = .52 + .20 * rumore(3, s, 2) + .13 * rumore(8, s + 1, 5) + .05 * np.sin(a * 2 + s)
    F = np.clip(1 - .5 * (R / bordo) ** 1.25, 0, 1) + .05 * rumore(12, s + 2, 4) * np.exp(-((R / bordo - 1) / .4) ** 2)
    for _ in range(46): t = q.random() * 6.283; d = .62 + .33 * q.random() ** 1.5; goccia(F, np.cos(t) * d, np.sin(t) * d, .005 + .03 * q.random() ** 3, t, 1 + q.random(), .4)
    return F
def spruzzo(s):
    "Il colpo: parte dall'alto del riquadro e si apre a ventaglio, gocce sempre più lunghe e rade"
    F = np.zeros((N, N), np.float32); q = np.random.default_rng(s)
    for _ in range(9): goccia(F, .15 * (q.random() - .5) * 2, -.66 + .34 * q.random(), .025 + .06 * q.random() ** 2, 1.57 + .5 * (q.random() - .5), 1.6, .3)
    for _ in range(230):
        u = q.random() ** 1.3; a = 1.5708 + (q.normal() * .27); d = .16 + 1.5 * u; r = (.004 + .034 * q.random() ** 3.2) * (1.1 - .55 * u); goccia(F, np.cos(a) * d, -.78 + np.sin(a) * d, r, a + q.normal() * .07, 1.3 + 2.4 * u * q.random(), .9)
    return F
def strisciata(s):
    "Il corpo che scivola: velature sottili nel verso, neve raschiata in mezzo, grumi"
    q = np.random.default_rng(s); r = np.random.default_rng(s + 9); n = 90; t = r.random((7, n + 2), dtype=np.float32); u = (X * .5 + .5) * n; i = u.astype(int); p = u - i; v = (Y * .5 + .5) * 5; j = v.astype(int); w = v - j; w = w * w * (3 - 2 * w)
    fili = (t[j, i] * (1 - p) + t[j, i + 1] * p) * (1 - w) + (t[j + 1, i] * (1 - p) + t[j + 1, i + 1] * p) * w
    m = 6; t2 = r.random((5, m + 2), dtype=np.float32); u = (X * .5 + .5) * m; i = u.astype(int); p = u - i; p = p * p * (3 - 2 * p); v = (Y * .5 + .5) * 3; j = v.astype(int); w = v - j; w = w * w * (3 - 2 * w); fasce = (t2[j, i] * (1 - p) + t2[j, i + 1] * p) * (1 - w) + (t2[j + 1, i] * (1 - p) + t2[j + 1, i + 1] * p) * w
    lato = np.clip((.82 + .12 * rumore(4, s + 3, 3) - np.abs(X)) / .5, 0, 1); punte = np.clip((1 - np.abs(Y)) / .45, 0, 1); punte = punte * punte * (3 - 2 * punte)
    F = (.10 + .52 * fasce + .42 * (fili - .5) + .20 * rumore(26, s + 5, 4)) * lato ** .6 * (.25 + .75 * punte) + .0
    F *= punte ** .35
    for _ in range(16): goccia(F, (q.random() - .5) * 1.3, (q.random() - .5) * 1.5, .012 + .03 * q.random() ** 2, 1.57, 2.5, 1.2)
    return np.clip(F, 0, 1)
def gocce(s, n):
    F = np.zeros((N, N), np.float32); q = np.random.default_rng(s)
    for k in range(n): a = q.random() * 6.283; d = .72 * q.random() ** .7; corona(F, np.cos(a) * d, np.sin(a) * d, .02 + .1 * q.random() ** 2.4, 9, s * 50 + k)
    return F
def nebbia(s):
    F = np.zeros((N, N), np.float32); q = np.random.default_rng(s)
    for _ in range(520): a = 1.5708 + q.normal() * .42; d = 1.5 * q.random() ** .8; goccia(F, np.cos(a) * d, -.7 + np.sin(a) * d, .003 + .011 * q.random() ** 3, a, 1 + q.random(), .4)
    return F
def mano(s):
    "Una mano che si è appoggiata ed è scivolata"
    F = np.zeros((N, N), np.float32); q = np.random.default_rng(s)
    for k, (x, y, l) in enumerate([(-.27, -.2, .26), (-.1, -.34, .32), (.08, -.35, .32), (.25, -.24, .27)]): goccia(F, x, y, .062, -1.57 + (k - 1.5) * .13, 2.1, 0); goccia(F, x * 1.04, y - l, .058)
    goccia(F, 0, .1, .25, 0, 1.05); goccia(F, -.38, .1, .068, -2.4, 2, 0); goccia(F, 0, .4, .2, 1.57, 1.8, .8)
    tr = .62 + .55 * rumore(30, s, 4) + .3 * rumore(5, s + 1, 2); F = F * np.clip(tr, .25, 1)
    for _ in range(12): goccia(F, (q.random() - .5) * 1.4, (q.random() - .5) * 1.4, .008 + .016 * q.random(), 1.57, 1.3, .3)
    return F
T = [pozza(1), pozza(2), pozza(3), spruzzo(4), spruzzo(5), spruzzo(6), strisciata(7), strisciata(8), strisciata(9), gocce(10, 7), gocce(11, 11), gocce(12, 4), nebbia(13), nebbia(14), mano(15), gocce(16, 16)]
def storta(F, s):
    "Piega leggermente il disegno: niente gocce tutte uguali"
    a = N * (.011 * rumore(7, s, 3) + .005 * rumore(34, s + 1, 3)); b = N * (.011 * rumore(7, s + 2, 3) + .005 * rumore(34, s + 3, 3)); J, I = np.mgrid[0:N, 0:N]
    u = np.clip(I + a, 0, N - 1.001); v = np.clip(J + b, 0, N - 1.001); i = u.astype(int); j = v.astype(int); p = u - i; q = v - j; return (F[j, i] * (1 - p) + F[j, i + 1] * p) * (1 - q) + (F[j + 1, i] * (1 - p) + F[j + 1, i + 1] * p) * q
T = [storta(t, 60 + k * 5) for k, t in enumerate(T)]
bordo = np.clip((1 - np.maximum(np.abs(X), np.abs(Y))) / .06, 0, 1)
F = np.zeros((N * 4, N * 4), np.float32)
for k, t in enumerate(T): F[k // 4 * N:(k // 4 + 1) * N, k % 4 * N:(k % 4 + 1) * N] = np.clip(t, 0, 1) * bordo
im = Image.fromarray((F * 255 + .5).astype(np.uint8)); im.save(sys.argv[1], quality=88, method=6); print(sys.argv[1], im.size)
