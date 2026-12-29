# Le sostanze degli oggetti di pista (tela gonfiata, PVC, zinco, legno, gomma, pellicola rifrangente…), calcolate qui e non copiate da nessuna foto.
# python3 strumenti/sostanze.py  →  public/attrezzi/sostanze.webp : 16 riquadri con pendenza (R, G) e chiaro/scuro (B), poi 16 con la ruvidità.
# L'ordine dei riquadri è quello di SOSTANZE in src/sostanze.js. Ogni riquadro si ripete senza cuciture.
import numpy as np
from PIL import Image
N = 512
rng = np.random.default_rng(7)
Y, X = np.mgrid[0:N, 0:N] / N
fx = np.fft.fftfreq(N) * N; FX, FY = np.meshgrid(fx, fx); FR = np.hypot(FX, FY)

def uno(a): a = a - a.min(); return a / (a.max() + 1e-9)
def rumore(f0, largo=0.5, ax=1, ay=1):
    """Rumore periodico attorno alla frequenza f0 (cicli per riquadro); ax, ay lo stirano."""
    R = np.hypot(FX * ax, FY * ay); w = np.exp(-((np.log((R + 1e-6) / f0)) / largo) ** 2); w[0, 0] = 0
    s = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * w).real; return s / (s.std() + 1e-9)
def nube(f0=3, ottave=5, ax=1, ay=1, giu=0.55): return sum(rumore(f0 * 2 ** k, 0.45, ax, ay) * giu ** k for k in range(ottave))
def sfuma(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * FR * s / N) ** 2)).real
def leva(a, da, al): t = np.clip((a - da) / (al - da), 0, 1); return t * t * (3 - 2 * t)
def celle(n, scarto=1.0):
    """Voronoi periodico: (indice della cella, distanza dal bordo)."""
    P = np.array([[(i + 0.5 + scarto * (rng.random() - 0.5)) / n, (j + 0.5 + scarto * (rng.random() - 0.5)) / n] for j in range(n) for i in range(n)])
    a = np.full((N, N), 9.0); b = a.copy(); q = np.zeros((N, N), int)
    for k, (px, py) in enumerate(P):
        dx = np.abs(X - px); dx = np.minimum(dx, 1 - dx); dy = np.abs(Y - py); dy = np.minimum(dy, 1 - dy); d = np.hypot(dx, dy)
        m = d < a; b = np.where(m, a, np.minimum(b, d)); q = np.where(m, k, q); a = np.where(m, d, a)
    return q, (b - a) * n
def graffi(quanti, lungo=0.25, spesso=0.8, verso=None):
    """Graffi sottili sparsi, periodici."""
    out = np.zeros((N, N))
    for _ in range(quanti):
        x, y = rng.random(2) * N; a = rng.random() * 6.28 if verso is None else verso + rng.normal() * 0.12; L = rng.random() * lungo * N; f = 0.3 + 0.7 * rng.random(); c = rng.normal() * 0.004
        for t in np.arange(0, L, 0.7):
            a += c * 0.2; x += np.cos(a) * 0.7; y += np.sin(a) * 0.7; out[int(y) % N, int(x) % N] = max(out[int(y) % N, int(x) % N], f)
    return np.clip(sfuma(out, spesso) * 3, 0, 1)
def pend(h, forza):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    return np.clip(0.5 + gx * forza, 0, 1), np.clip(0.5 + gy * forza, 0, 1)
fuori = []
def esce(h, forza, tono, ruv):
    a, b = pend(h, forza); fuori.append((np.dstack([a, b, np.clip(tono, 0, 1)]), np.clip(ruv * np.ones((N, N)), 0, 1)))
S = lambda f, t=X: np.sin(2 * np.pi * f * t)

# 0 liscio: vernice a polvere, buccia d'arancia appena accennata
h = rumore(60, 0.35); esce(h, 0.035, 0.5 + 0.012 * nube(3), 0.42 + 0.03 * nube(4))
# 1 pvc: telone stampato, trama della rete sotto la pellicola e pieghe morbide di quando era arrotolato
tr = S(64) * S(64, Y); onde = nube(2, 3, 1, 1.6); esce(0.10 * tr + 0.9 * onde + 0.12 * rumore(40), 0.16, 0.5 + 0.02 * onde + 0.012 * tr - 0.05 * leva(nube(6), 1.6, 3), 0.40 + 0.05 * nube(4) + 0.02 * tr)
# 2 gonfiato: un pannello lungo un riquadro (Y): a Y=0 la cucitura con le grinze che partono da lì
d = np.minimum(Y, 1 - Y); r1 = rumore(16, 0.35, 1, 40); r2 = rumore(34, 0.3, 1, 60); grinze = (r1 * np.exp(-d / 0.10) + 0.6 * r2 * np.exp(-d / 0.045))
cuc = np.exp(-((d - 0.012) / 0.004) ** 2); punti = cuc * (S(90) > -0.2); nastro = leva(-d, -0.028, -0.022)
esce(1.0 * grinze + 1.5 * nastro - 1.6 * punti + 0.35 * nube(2, 3) + 0.05 * S(110) * S(110, Y), 0.17, 0.5 - 0.10 * sfuma(punti, 0.8) - 0.07 * np.exp(-d / 0.02) + 0.012 * nube(3) - 0.02 * grinze * np.exp(-d / 0.06), 0.36 + 0.05 * nube(4) + 0.12 * nastro)
# 3 zinco: fiori di zinco, ognuno con la sua luce, colature e puntini d'ossido
q, bordo = celle(15); v = rng.random(300)[q]; v2 = rng.random(300)[q]; dirz = np.cos(v2 * 6.28) * X * 90 + np.sin(v2 * 6.28) * Y * 90
ox = leva(nube(5), 0.9, 2.2); esce(0.25 * v + 0.12 * np.sin(dirz * 6.28) + 0.05 * rumore(90) - 0.3 * (bordo < 0.06), 0.12, 0.50 + 0.15 * (v - 0.5) + 0.05 * ox + 0.03 * nube(2, 3, 3, 1), 0.44 + 0.22 * (v2 - 0.5) + 0.2 * ox)
# 4 alluminio: righe d'estrusione lungo Y, qualche graffio
ri = rumore(70, 0.7, 1, 60); g = graffi(60, 0.3); esce(ri * 0.5 - g * 1.2, 0.05, 0.5 + 0.035 * ri - 0.05 * leva(nube(4), 1, 2.4) + 0.12 * g, 0.36 + 0.05 * ri + 0.07 * nube(3) + 0.1 * g)
# 5 legno: abete invecchiato, vena lungo Y, nodi e spaccature
u = X + 0.02 * rumore(1.5, 0.4, 1, 2.5) + 0.006 * rumore(4, 0.4, 1, 5); nodo = np.zeros((N, N))
for (nx, ny, nr) in [(0.27, 0.36, 0.030), (0.71, 0.78, 0.022), (0.55, 0.12, 0.014)]:
    dx = (X - nx + 0.5) % 1 - 0.5; dy = (Y - ny + 0.5) % 1 - 0.5; rr = np.hypot(dx, dy * 0.55); u = u + np.sign(dx) * 0.045 * np.exp(-rr / (nr * 2.0)); nodo = np.maximum(nodo, leva(-rr, -nr, -nr * 0.6))
anelli = np.sin(2 * np.pi * (17 * u)); tardo = leva(anelli, 0.1, 0.98); fibra = rumore(120, 0.6, 1, 34); venat = rumore(40, 0.5, 1, 20)
spac = leva(rumore(9, 0.35, 1, 14) * 0.7 + rumore(28, 0.4, 1, 26) * 0.5, 1.75, 2.3)
esce(0.9 * tardo + 0.28 * fibra + 0.35 * venat - 4.0 * spac + 1.0 * nodo, 0.13, 0.55 - 0.13 * tardo + 0.035 * fibra + 0.035 * venat - 0.33 * spac - 0.27 * nodo + 0.035 * nube(2, 3), 0.76 - 0.08 * tardo + 0.10 * spac)
# 6 neve: grumi e cristalli
h = 1.0 * nube(5, 6, giu=0.62); esce(h, 0.17, 0.5 + 0.02 * nube(6, 4) + 0.02 * rumore(150), 0.80 + 0.05 * rumore(90))
# 7 materasso: telo pesante su gommapiuma, conche larghe e grinze
h = 1.6 * nube(2, 3) + 0.9 * np.abs(rumore(7, 0.3)) + 0.10 * S(72) * S(72, Y); esce(h, 0.12, 0.5 + 0.015 * nube(3) - 0.05 * leva(nube(5), 1.3, 2.6), 0.46 + 0.05 * nube(5))
# 8 gomma: bugnata, impolverata di neve
bo = leva(S(20) * S(20, Y), 0.35, 0.7); esce(1.2 * bo + 0.12 * rumore(120), 0.20, 0.5 + 0.05 * bo + 0.05 * leva(nube(4), 0.8, 2.2), 0.80 - 0.12 * bo + 0.05 * nube(6))
# 9 tessuto: poliestere leggero, trama a coste e pieghe
co = S(96, Y) * 0.6 + S(96) * 0.4; h = 1.5 * nube(2, 3, 1, 1.8) + 0.08 * co; esce(h, 0.15, 0.5 + 0.02 * co + 0.012 * nube(3), 0.74 + 0.05 * co)
# 10 rifrangente: pellicola a nido d'ape, graffi e bordi consumati
k = 34; ay = round(k / 0.8660254 / 2) * 2; gx, gy = X * k, Y * ay
def esag(ox, oy): return np.hypot((gx - ox) - np.round(gx - ox), ((gy - oy) - 2 * np.round((gy - oy) / 2)) * 0.8660254)
m = np.minimum(esag(0, 0), esag(0.5, 1)); cella = leva(m, 0.40, 0.47); g = graffi(120, 0.22)
esce(-0.5 * cella - 0.9 * g + 0.10 * nube(4), 0.10, 0.52 - 0.05 * cella - 0.10 * g - 0.03 * leva(nube(3), 0.8, 2.4), 0.33 + 0.10 * cella + 0.28 * g + 0.05 * nube(3))
# 11 corda: trefoli ritorti (X attorno, Y lungo)
f = np.sin(2 * np.pi * (3 * X + 6 * Y)); ff = np.sin(2 * np.pi * (24 * X - 26 * Y)); esce(3.0 * np.sqrt(np.clip(1 - (f * 0.98) ** 2, 0, 1)) + 0.28 * ff, 0.14, 0.5 - 0.20 * np.abs(f) ** 6 + 0.06 * ff, 0.85)
# 12 vernice vissuta: colpi scrostati fino al metallo (il chiaro/scuro scende sotto 0.3 dove è saltata) e graffi
n1 = nube(9, 5); via = leva(n1, 2.95, 3.1); orlo = leva(n1, 2.7, 2.95) - via; g = graffi(80, 0.25)
esce(-1.8 * via + 0.10 * rumore(60) - 0.8 * g, 0.12, 0.5 + 0.02 * nube(3) - 0.34 * via + 0.08 * orlo + 0.08 * g, 0.40 + 0.28 * via + 0.18 * g + 0.04 * nube(4))
# 13 vetro: piano, con impronte, gocce gelate e polvere di neve
h = 0.05 * nube(3, 3); sp = leva(nube(22, 3), 2.7, 3.4); esce(h + 0.3 * sp, 0.05, 0.5 + 0.35 * sp, 0.06 + 0.10 * leva(nube(4), 0.2, 2.2) + 0.6 * sp)
# 14 oro: metallo coniato, minutissime ammaccature
g = graffi(140, 0.12); h = rumore(50, 0.5); esce(0.4 * h - g, 0.04, 0.5 + 0.02 * nube(4) - 0.05 * g, 0.26 + 0.05 * nube(5) + 0.12 * g)
# 15 ghiaccio: crepe a lama, bolle e brina
q, b1 = celle(5); q2, b2 = celle(11); cr = np.exp(-(b1 / 0.035) ** 2) + 0.45 * np.exp(-(b2 / 0.03) ** 2) * leva(nube(3), -0.2, 1.0); bol = leva(rumore(70, 0.25), 2.5, 3.2)
fac = rng.random(300)[q]; esce(1.5 * sfuma(fac, 2) * 1.2 + 0.8 * nube(3, 4) + 1.4 * cr, 0.09, 0.30 + 0.45 * cr + 0.35 * bol + 0.06 * nube(4), 0.12 + 0.35 * cr + 0.06 * nube(5))

# Ritocchi dopo il confronto a un metro: hanno il loro caso, così le altre trame restano le stesse.
rng = np.random.default_rng(31)
# 3 zinco: fiori piccoli (un centimetro e mezzo) e poco contrasto, com'è la zincatura a caldo dopo un inverno
q, bordo = celle(36); v = rng.random(1300)[q]; v2 = rng.random(1300)[q]; dirz = np.cos(v2 * 6.28) * X * 170 + np.sin(v2 * 6.28) * Y * 170; ox = leva(nube(5), 0.9, 2.2); cola = nube(2, 3, 4, 1)
fuori[3] = None; tieni = fuori; fuori = []; esce(0.10 * v + 0.03 * np.sin(dirz * 6.28) + 0.05 * rumore(90), 0.12, 0.50 + 0.055 * (v - 0.5) + 0.05 * ox + 0.035 * cola, 0.46 + 0.16 * (v2 - 0.5) + 0.2 * ox + 0.03 * cola)
# 12 vernice: colpi di pochi millimetri a gruppetti, righe fini, polvere negli angoli
n1 = nube(34, 4) + 0.55 * nube(3, 2); via = leva(n1, 3.35, 3.5); orlo = leva(n1, 3.0, 3.35) - via; g = graffi(110, 0.2, 0.6)
esce(-1.2 * via + 0.10 * rumore(60) - 0.6 * g, 0.12, 0.5 + 0.025 * nube(3) - 0.34 * via + 0.05 * orlo + 0.06 * g, 0.40 + 0.28 * via + 0.18 * g + 0.04 * nube(4)); tieni[3], tieni[12] = fuori; fuori = tieni

img = np.zeros((N * 8, N * 4, 3))
for i, (a, r) in enumerate(fuori):
    x, y = (i % 4) * N, (i // 4) * N; img[y:y + N, x:x + N] = a; img[y + 4 * N:y + 5 * N, x:x + N] = r[..., None]
o = Image.fromarray((img * 255 + 0.5).astype('uint8')); o.save('public/attrezzi/sostanze.webp', quality=84, method=6)
import os, sys; print(len(fuori), 'sostanze', os.path.getsize('public/attrezzi/sostanze.webp') // 1024, 'KB')
if len(sys.argv) > 1: o.resize((N * 2, N * 4)).save(sys.argv[1])
