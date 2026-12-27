# I cumuli di Racines: volumi di vapore veri (bolle su bolle, base piatta, bordi rosi), attraversati dalla luce da sei lati.
# Ogni nuvola diventa due riquadri: quanta luce manda verso chi guarda se il sole sta a destra, a sinistra, sopra (primo) o sotto, dietro, davanti (secondo).
# Il gioco li mescola secondo dove sta il sole (src/nuvole.js), così le stesse nuvole valgono dall'alba alla luna.
# Uso: python3 strumenti/nuvole.py public/cielo/nuvole.webp [quante=8] [passo=1: 2 = prova veloce]
import sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]; QUANTE = int(sys.argv[2]) if len(sys.argv) > 2 else 8; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 1
W, H, D = 512 // Q, 256 // Q, 192 // Q   # larga, alta, profonda: il lato lungo vale 2 unità
F = np.float32

def passa(n, s, caso):
    """Rumore morbido 3D a passo s (in celle), ottenuto allargando un reticolo a caso con una curva liscia lungo i tre assi."""
    a = caso.random([max(2, int(np.ceil(m / s)) + 3) for m in n]).astype(F)
    for k, m in enumerate(n):
        x = np.arange(m) / s; i = x.astype(int); t = (x - i).astype(F); t = t * t * t * (t * (t * 6 - 15) + 10)
        f = [1, 1, 1]; f[k] = m; t = t.reshape(f); a = np.take(a, i, k) * (1 - t) + np.take(a, i + 1, k) * t
    return a

def bolle(n, s, caso):
    """1 al centro di ogni bolla, 0 fra una e l'altra: celle di Worley."""
    g = [int(np.ceil(m / s)) + 2 for m in n]; c = caso.random(g + [3]).astype(F); d = np.full(n, 9, F)
    ass = [np.arange(m) / s + 1 for m in n]; I = [a.astype(int) for a in ass]; R = [(a - i).astype(F) for a, i in zip(ass, I)]
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for e in (-1, 0, 1):
                J = [np.clip(i + o, 0, m - 1) for i, o, m in zip(I, (a, b, e), g)]; p = c[np.ix_(*J)]
                d = np.minimum(d, (a + p[..., 0] - R[0][:, None, None]) ** 2 + (b + p[..., 1] - R[1][None, :, None]) ** 2 + (e + p[..., 2] - R[2][None, None, :]) ** 2)
    return 1 - np.minimum(1, np.sqrt(d))

def nuvola(k):
    caso = np.random.default_rng(100 + k * 7); n = (H, W, D)
    y = np.linspace(0, 1, H, dtype=F)[:, None, None]; x = np.linspace(-1, 1, W, dtype=F)[None, :, None]; z = np.linspace(-.75, .75, D, dtype=F)[None, None, :]
    # le torri: poche grandi al centro, tante piccole attorno; ognuna sale dalla stessa base
    larga, alta = [(.60, .58), (.72, .40), (.50, .74), (.76, .30), (.66, .47), (.40, .40), (.78, .46), (.62, .26)][k % 8]
    campo = np.full(n, -9, F)
    quante = [34, 30, 34, 26, 32, 14, 40, 20][k % 8]; posti = caso.normal(0, 1, (quante, 2)); posti -= posti.mean(0)
    for j in range(quante):
        g = caso.random() ** 1.6; cx = np.clip(posti[j, 0] * .42, -.95, .95) * larga; cz = np.clip(posti[j, 1] * .24, -.6, .6) * larga; lontano = min(1, abs(cx) / larga)
        r = (.10 + .20 * (1 - g)) * (1 - .45 * lontano) * (.7 + .5 * larga); su = .12 + (alta - r - .12) * caso.random() ** .8 * (1 - lontano ** 1.5) * (1 if j > 8 else .9)
        d = np.sqrt((x - cx) ** 2 + ((y * 1.0 - su) * 1.05) ** 2 + (z - cz) ** 2); campo = np.maximum(campo, 1 - d / r) if j % 3 else np.logaddexp(campo * 5, (1 - d / r) * 5) / 5
        # sotto ogni torre c'è il suo piede, più largo: fa la base unita
        d = np.sqrt(((x - cx) / 1.5) ** 2 + ((y - .13) * 1.9) ** 2 + ((z - cz) / 1.35) ** 2); campo = np.maximum(campo, 1 - d / (r * .82))
    s = H / 256
    storto = (passa(n, 46 * s, caso) - .5) * .7 + (passa(n, 22 * s, caso) - .5) * .4
    cavolo = bolle(n, 40 * s, caso) * .50 + bolle(n, 19 * s, caso) * .30 + bolle(n, 9 * s, caso) * .20
    sfila = passa(n, 11 * s, caso) * .5 + passa(n, 5.5 * s, caso) * .32 + passa(n, 2.8 * s, caso) * .18
    alto = np.clip((y - .10) / .28, 0, 1); rode = (k % 8 in (5, 7)) * .10 + (cavolo * alto + (1 - sfila) * (1 - alto) * .8 + sfila * .16 - .30)
    f = campo + storto * .42 - (.62 - rode * 1.35) * .62
    piatta = np.clip((y - .07 - (passa(n, 60 * s, caso) - .5) * .05 - (1 - sfila) * .09) / .10, 0, 1) # la base è piana ma sfrangiata
    dens = np.clip(f * 3.4, 0, 1) * piatta * (.55 + .45 * np.clip(f * 1.4, 0, 1))
    # niente tagli ai lati del riquadro
    orlo = np.minimum(1, (1 - np.abs(x)) / .10) * np.minimum(1, (.75 - np.abs(z)) / .08) * np.minimum(1, (1 - y) / .06); dens *= np.clip(orlo, 0, 1)
    return dens.astype(F)

def luci(dens):
    """Per ognuno dei sei versi: quanta luce arriva in ogni punto (con i rimbalzi dentro il vapore) e quanta ne esce verso chi guarda, che sta davanti (z = -)."""
    passo = 2.0 / W; sig = 62 * passo; tau = dens * sig
    vista = np.cumsum(tau, 2) - tau * .5; T = np.exp(-vista); peso = T * (1 - np.exp(-tau)); alfa = 1 - np.exp(-tau.sum(2))
    esce = []
    for asse, verso in ((1, -1), (1, 1), (0, -1), (0, 1), (2, -1), (2, 1)): # il sole a destra, a sinistra, sopra, sotto, dietro, davanti
        t = np.flip(np.cumsum(np.flip(tau, asse), asse), asse) if verso < 0 else np.cumsum(tau, asse)
        # la luce che ha già rimbalzato penetra di più e non sa più da dove veniva
        L = sum(a * np.exp(-t * b) for a, b in ((.50, 1.0), (.28, .32), (.16, .10), (.06, .025)))
        # sul bordo sottile manca il primo rimbalzo: è quello che disegna i cavolfiori scuri negli incavi e chiari sulle teste
        polvere = 1 - np.exp(-(vista * 1.6 + t * .8 + .22)); L = L * (.42 + .58 * polvere)
        esce.append((L * peso).sum(2) / np.maximum(peso.sum(2), 1e-4))
    return esce, alfa

righe = []
for k in range(QUANTE):
    d = nuvola(k); L, a = luci(d); L = [np.flipud(q) for q in L]; a = np.flipud(a); print(k, 'pieno %.2f' % a.mean(), 'luci', ['%.2f' % (q[a > .5].mean()) for q in L], flush=True)
    a = np.clip((a - .015) / .95, 0, 1)
    # fuori dalla nuvola il colore continua quello del bordo, se no i contorni diventano neri rimpicciolendo
    def allarga(q):
        m = (a > .04).astype(F); v = q * m
        for g in range(5):
            r = 2 ** g; S = lambda b: sum(np.roll(np.roll(b, i * r, 0), j * r, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)); mm = S(m); v = np.where(m > 0, v, S(v) / np.maximum(mm, 1e-3)); m = np.maximum(m, (mm > 0).astype(F))
        return v
    R = lambda c: np.stack([np.sqrt(np.clip(allarga(q), 0, 1)) for q in c] + [a], 2); righe.append((R(L[:3]), R(L[3:])))
# atlante: due colonne di nuvole; a sinistra il primo riquadro di tutte, a destra il secondo
B = np.concatenate([np.concatenate([p for p, _ in righe], 0), np.concatenate([s for _, s in righe], 0)], 1)
im = Image.fromarray((B * 255 + .5).astype(np.uint8), 'RGBA')
im.save(OUT, quality=86, alpha_quality=92, method=6, exact=True) if OUT.endswith('webp') else im.save(OUT); print(im.size)
