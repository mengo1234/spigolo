# L'immagine del pelo della tuta: quattro ciuffi di peli sottili, arruffati, ognuno lungo a modo suo. Disegnata da noi, numeri a caso con seme fisso.
#   python strumenti/krampus/pelo.py public/krampus/pelo.png      rosso = pelo per pelo la macchia, verde = chiaro e scuro, trasparenza = dove c'è pelo. In alto la radice.
import sys
import numpy as np
from PIL import Image
L, Q = 1024, 2; H = L * Q; C = H // 4; r = np.random.default_rng(41)
col = np.zeros((H, H, 2), np.float32); alfa = np.zeros((H, H), np.float32); fondo = np.zeros((H, H, 2), np.float32); y = np.arange(H); t0 = y / H
for k, quanti in enumerate([120, 100, 84, 68]):
    x0 = k * C; m = .04 * C; peli = []
    punte = [(r.uniform(.2, .8), r.uniform(.55, .97)) for _ in range(5 + k)]  # i peli si riuniscono in punte sparse, non in una sola
    for i in range(quanti):
        a = r.uniform(.03, .97); b, fine = min(punte, key=lambda q: abs(q[0] - a) + r.uniform(0, .25)); fine = np.clip(fine * r.uniform(.62, 1.06), .3, .985); libero = r.random() < .16
        if libero: b = np.clip(a + r.uniform(-.35, .35), .04, .96); fine = r.uniform(.5, .98)
        peli.append((r.random(), a, b, fine, r.uniform(2.6, 5.4) * Q * (.75 if libero else 1), r.uniform(0, 6.3), r.uniform(.006, .028), r.uniform(1.2, 3.4), r.uniform(.15, 1), np.clip(r.normal(.55, .24), .08, 1)))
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
