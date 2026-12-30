# L'immagine del pelo della tuta: quattro gruppi di ciuffetti arruffati, ognuno lungo a modo suo, coi vuoti in mezzo. Disegnata da noi, numeri a caso con seme fisso.
#   python strumenti/krampus/pelo.py public/krampus/pelo.png      rosso = pelo per pelo la macchia, verde = chiaro e scuro, trasparenza = dove c'è pelo. In alto la radice.
import sys
import numpy as np
from PIL import Image
L, Q = 1024, 2; H = L * Q; C = H // 4; r = np.random.default_rng(41)
col = np.zeros((H, H, 2), np.float32); alfa = np.zeros((H, H), np.float32); fondo = np.zeros((H, H, 2), np.float32); y = np.arange(H); t0 = y / H
for k in range(4):
    x0 = k * C; m = .04 * C; peli = []
    # ciuffetti grossi abbastanza da vedersi a due metri, coi vuoti in mezzo: ognuno finisce a punta dove vuole lui
    n = [9, 8, 7, 6][k]
    for i in range(n):
        a0 = (i + r.uniform(.15, .85)) / n; b0 = np.clip(a0 + r.uniform(-.17, .17), .05, .95); lungo = r.uniform(.48, .97); ro = r.uniform(.1, 1); ve = np.clip(r.normal(.55, .30), .05, 1); f0, o0, g0 = r.uniform(0, 6.3), r.uniform(.010, .035), r.uniform(.7, 1.6); largo = .62 / n
        for j in range(26):
            e = r.uniform(-1, 1); peli.append((i * 1. + r.random(), np.clip(a0 + e * largo, .02, .98), b0 + e * largo * r.uniform(.05, .35), np.clip(lungo * (1 - .30 * abs(e) - .16 * r.random()), .25, .985), r.uniform(5, 9) * Q, f0 + e * .3, o0, g0, np.clip(ro + r.normal(0, .10), 0, 1), np.clip(ve + r.normal(0, .15), .04, 1)))
    for i in range(16):
        a = r.uniform(.04, .96); peli.append((99 + r.random(), a, np.clip(a + r.uniform(-.32, .32), .04, .96), r.uniform(.5, .985), r.uniform(3, 5) * Q, r.uniform(0, 6.3), r.uniform(.01, .03), r.uniform(1, 2.6), r.uniform(.2, 1), np.clip(r.normal(.65, .24), .1, 1)))
    peli.sort()
    for z, a, b, fine, w, fase, onda, giri, ro, ve in peli:
        t = t0 / fine; dentro = t < 1; s = t[dentro]; x = (a + (b - a) * (.75 * s ** 1.6) + onda * np.sin(s * giri * 6.3 + fase) * s) * (C - 2 * m) + m + x0
        mezzo = w * (1 - s ** 2.6 * .85) * .5
        for d in range(-int(w) - 2, int(w) + 3):
            xi = np.round(x).astype(int) + d; ok = (xi >= x0) & (xi < x0 + C); q = np.clip(mezzo - np.abs(xi - x) + .5, 0, 1); yy = y[dentro][ok]; xi = xi[ok]; q = q[ok]
            luce = np.clip(ve * (1.0 - .35 * np.abs(xi - x[ok]) / np.maximum(mezzo[ok], .5)) , 0, 1)
            col[yy, xi, 0] = col[yy, xi, 0] * (1 - q) + ro * q; col[yy, xi, 1] = col[yy, xi, 1] * (1 - q) + luce * q; alfa[yy, xi] = np.maximum(alfa[yy, xi], q)
def sfuma(c, k):
    for asse in (0, 1): z = np.cumsum(np.concatenate([np.zeros_like(c.take([0], asse)), np.pad(c, [(k, k) if i == asse else (0, 0) for i in (0, 1)])], asse), asse, dtype=np.float64); n = z.shape[asse]; c = (z.take(range(2 * k + 1, n), asse) - z.take(range(0, n - 2 * k - 1), asse)) / (2 * k + 1)
    return c
def giu(a): return a.reshape(L, Q, L, Q, -1).mean((1, 3))
A = giu(alfa)[..., 0]; P = giu(col * alfa[..., None]); RGB = P / np.maximum(A, 1e-3)[..., None]
# sotto le parti vuote il colore dei peli vicini: da lontano, mescolando, non deve venire scuro
pieno = A > .05; v = np.where(pieno[..., None], P, 0); p = np.where(pieno, A, 0); out = RGB.copy(); fatto = pieno.copy()
for raggio in (2, 5, 12, 30, 80):
    sf = lambda c: sfuma(c, raggio); pp = sf(p); cc = np.stack([sf(v[..., i]) for i in range(2)], -1) / np.maximum(pp, 1e-6)[..., None]; via = ~fatto & (pp > 1e-3); out[via] = cc[via]; fatto |= via
im = np.zeros((L, L, 4), np.uint8); im[..., :2] = np.clip(out, 0, 1) * 255; im[..., 3] = np.clip(A, 0, 1) * 255; Image.fromarray(im).save(sys.argv[1], optimize=True); print('coperto', [round(float((A[int(L * h)] > .4).mean()), 2) for h in (.05, .3, .5, .7, .85, .95)])
