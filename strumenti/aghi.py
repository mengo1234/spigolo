# I rami dell'atlante degli alberi, ago per ago: abete rosso da sopra e da sotto, ciuffo di cirmolo, larice spoglio.
# Riscrive solo quei quattro riquadri di public/alberi/atlante.webp; le sagome intere restano quelle di alberi.py.
# Uso: python3 strumenti/aghi.py public/alberi/atlante.webp [uscita.webp]
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Q = 3  # si disegna tre volte più grande e si rimpicciolisce
ENTRA, ESCE = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]

class Foglio:
    def __init__(s, w, h): s.w, s.h = w, h; s.im = Image.new('RGBA', (w * Q, h * Q), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def ago(s, x, y, a, L, g, col, punta):  # sottile, più largo a un terzo, con la costa chiara da un lato
        c, n = math.cos(a), math.sin(a); X, Y = x * Q, y * Q; L *= Q; g *= Q * .5
        p = lambda t, l: (X + c * L * t - n * g * l, Y + n * L * t + c * g * l)
        s.d.polygon([p(0, -.55), p(.35, -1), p(.8, -.75), p(1, 0), p(.8, .75), p(.35, 1), p(0, .55)], fill=(*col, 255))
        s.d.polygon([p(.08, 0), p(.4, -.85), p(.95, -.1), p(.4, .05)], fill=(*punta, 255))
    def legno(s, P, g0, g1, col, luce):
        for i in range(len(P) - 1):
            (x, y), (X, Y) = P[i], P[i + 1]; g = (g0 + (g1 - g0) * i / max(1, len(P) - 2)) * Q
            s.d.line([x * Q, y * Q, X * Q, Y * Q], fill=(*col, 255), width=max(1, round(g))); r = g / 2; s.d.ellipse([X * Q - r, Y * Q - r, X * Q + r, Y * Q + r], fill=(*col, 255))
            s.d.line([x * Q - g * .22, y * Q, X * Q - g * .22, Y * Q], fill=(*luce, 255), width=max(1, round(g * .35)))
    def ombra(s, buio, sposta=3, sfuma=3):  # quello che verrà sopra fa ombra su quello che c'è già
        a = s.im.getchannel('A'); n = Image.new('RGBA', s.im.size, (0, 0, 0, 0)); rgb = np.asarray(s.im).astype(np.float32); rgb[..., :3] *= buio; s.im = Image.fromarray(rgb.clip(0, 255).astype(np.uint8), 'RGBA'); s.d = ImageDraw.Draw(s.im)
    def brina(s, P, g, R):  # un filo di neve sul lato alto del legno nudo, a tratti
        for (x, y), (X, Y) in zip(P, P[1:]):
            if math.sin(x * .11 + y * .043) + .6 * math.sin(y * .13) > .25: q = R.random() * .3; s.d.line([(x + (X - x) * q) * Q, (y - g * .45) * Q, X * Q, (Y - g * .45) * Q], fill=(206, 213, 225, 255), width=max(1, round(g * .62 * Q)))
    def fine(s):  # i colori continuano anche dove è vuoto: niente orli scuri quando la trama si rimpicciolisce
        a = np.asarray(s.im).astype(np.float32); A = a[..., 3:] / 255; pr = a[..., :3] * A; f = lambda m: m.reshape(s.h, Q, s.w, Q, -1).mean((1, 3)); A, pr = f(A), f(pr); C, K = pr.copy(), A.copy()
        for _ in range(7):
            for asse in (0, 1):
                C = C + .5 * (np.roll(C, 1, asse) + np.roll(C, -1, asse)); K = K + .5 * (np.roll(K, 1, asse) + np.roll(K, -1, asse))
            m = np.maximum(K.max(), 1e-6); C /= m; K /= m
        fuori = C / np.maximum(K, 1e-5); medio = pr.sum((0, 1)) / A.sum(); fuori = np.where(K > 1e-4, fuori, medio); rgb = np.where(A > .02, pr / np.maximum(A, .02), fuori); return Image.fromarray(np.concatenate([rgb, A * 255], -1).clip(0, 255).astype(np.uint8), 'RGBA')

GR = np.random.default_rng(4).random((3, 64, 64))
def rumore(x, y, passo, k):  # morbido, da 0 a 1
    x /= passo; y /= passo; i, j = int(math.floor(x)), int(math.floor(y)); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); g = GR[k]; q = lambda a, b: g[a % 64][b % 64]
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
def polvere(x, y, su):  # quanta neve porta un ago: a chiazze, su quelli rivolti in alto
    v = .55 * rumore(x, y, 46, 0) + .30 * rumore(x, y, 17, 1) + .15 * rumore(x, y, 6, 2); return max(0, min(1, (v - .53) * 7)) * max(0, min(1, su * 2.2 - .5))
NEVE = (198, 206, 219)
def sfuma(a, b, t): return tuple(int(x + (y - x) * t) for x, y in zip(a, b))
def linea(x, y, a, L, curva, n, R, trema=0.05):
    P = [(x, y)]
    for i in range(n): a += curva / n + (R.random() - .5) * trema; x += math.cos(a) * L / n; y += math.sin(a) * L / n; P.append((x, y))
    return P

def abete(sotto):
    R = random.Random(5); W, H = 640, 1024; F = Foglio(W, H); rametti = []  # (punti, grossezza, piano): i rami vengono prima, così sopra e sotto hanno la stessa forma
    asse = linea(W / 2, H - 6, -math.pi / 2, H * .93, 0, 30, R, .035); rametti.append((asse, 9, 2))
    def dove(P, t): i = min(len(P) - 2, int(t * (len(P) - 1))); f = t * (len(P) - 1) - i; (x, y), (X, Y) = P[i], P[i + 1]; return x + (X - x) * f, y + (Y - y) * f, math.atan2(Y - y, X - x)
    n = 27
    for i in range(n):
        for l in (-1, 1):
            t = .035 + .93 * (i + .45 * (l > 0) + .5 * R.random()) / n; x, y, a = dove(asse, t); largo = 372 * min(1, .50 + 1.5 * t) * (1 - t) ** .52 * (.72 + .42 * R.random())
            if largo < 30: largo = 30
            P = linea(x, y, a + l * (1.12 - .38 * t + .16 * R.random()), largo, -l * (.34 + .2 * R.random()), 12, R, .10); rametti.append((P, 3.6, 0 if R.random() < .45 else 1))
            m = int(largo / 27)
            for j in range(m):
                for q in (-1, 1):
                    if R.random() < .16: continue
                    u = .16 + .80 * (j + .5 * (q > 0) + .3 * R.random()) / m; X, Y, b = dove(P, u); corto = largo * .40 * (1 - u) ** .7 * (.7 + .5 * R.random()) + 12
                    rametti.append((linea(X, Y, b + q * (.80 + .2 * R.random()), corto, -q * .3, 6, R, .10), 2.2, 0 if R.random() < .5 else 1))
    scuro, medio, vivo = ((50, 62, 50), (72, 88, 66), (108, 122, 86)) if sotto else ((33, 45, 34), (62, 79, 52), (112, 130, 84)); bruno = (92, 66, 48)
    for piano in (0, 1, 2):
        for P, g, pp in R.sample(rametti, len(rametti)):
            if pp != piano: continue
            Lt = sum(math.dist(P[k], P[k + 1]) for k in range(len(P) - 1)); m = int(Lt / 1.55); aghi = []
            for k in range(m):
                t = (k + R.random()) / m; x, y, a = dove(P, t); l = R.choice((-1, 1)); su = R.random()  # su: quanto l'ago guarda verso di noi
                ap = l * (.98 - .55 * t * t) * (1 - .75 * su * su) + (R.random() - .5) * .3; L = (13 + 6.5 * R.random()) * (1 - .30 * su) * (1 - .25 * t ** 6); aghi.append((su, x, y, a + ap, L, t))
            if not sotto: F.legno(P, g, g * .5, sfuma(bruno, (0, 0, 0), .45), bruno)
            tinta = R.random()
            for su, x, y, a, L, t in sorted(aghi):
                luce = (.18 + .30 * piano + .42 * su + .22 * (R.random() - .5)) * (.75 if sotto else 1); base = sfuma(scuro, medio, min(1, luce * 1.25)); base = sfuma(base, (58, 74, 62), .30 * tinta); cima = sfuma(base, vivo, min(1, .25 + .55 * luce + .35 * max(0, t - .7))); b = 0 if sotto else polvere(x, y, su) * (.35 + .4 * piano); F.ago(x, y, a, L, 2.15 + .5 * b, sfuma(base, NEVE, .8 * b), sfuma(cima, NEVE, b))
            if sotto: F.legno(P, g * 1.15, g * .6, sfuma(bruno, (0, 0, 0), .35), sfuma(bruno, (150, 120, 96), .3))
        if piano < 2: F.ombra(.82 if sotto else .74)
    return F.fine()

def cirmolo():
    R = random.Random(9); W = 448; F = Foglio(W, W); base = (W / 2, W - 8); punte = []
    for i in range(150):  # la chioma del mazzetto: un ventaglio tondo, più fitto fuori
        a = -math.pi / 2 + (R.random() - .5) * 2.5; r = W * (.20 + .63 * R.random() ** .7) * (1 - .10 * abs(a + math.pi / 2)); x, y = base[0] + math.cos(a) * r * .98, base[1] + math.sin(a) * r
        if 26 < x < W - 26 and y > 26 and all(math.hypot(x - X, y - Y) > 27 for X, Y, *_ in punte): punte.append((x, y, a, r))
    punte.sort(key=lambda p: p[3] + R.gauss(0, 60)); n = len(punte)
    for x, y, a, r in punte:
        P = [(base[0] + (x - base[0]) * t + math.sin(t * 3.1) * (R.random() - .5) * 8, base[1] + (y - base[1]) * t ** 1.12) for t in np.linspace(0, 1, 9)]; F.legno(P, 4.6, 2.6, (40, 33, 28), (70, 58, 48))
    for i, (x, y, a, r) in enumerate(punte):
        piano = i / n; aghi = []; tinta = R.random(); giro = a * .75 - math.pi / 2 * .25 + R.gauss(0, .22)
        for k in range(120):  # aghi lunghi, a pennello: indietro lungo il rametto quelli più bassi
            su = R.random(); t = R.random(); b = giro + R.gauss(0, .62) * (1.25 - .5 * su) + (R.random() - .5) * .3; X, Y = x - math.cos(giro) * 34 * t, y - math.sin(giro) * 34 * t; aghi.append((su, X, Y, b, 30 + 20 * R.random()))
        for su, X, Y, b, L in sorted(aghi):
            luce = .10 + .42 * piano + .40 * su + .2 * (R.random() - .5); c = sfuma((36, 50, 43), (92, 114, 98), max(0, min(1, luce))); c = sfuma(c, (84, 100, 92), .28 * tinta); v = min(1, 1.35 * polvere(X, Y - 60 * piano, su) * (.25 + piano) + .5 * max(0, piano - .75) * su); F.ago(X, Y, b, L, 1.75 + .4 * v, sfuma(c, NEVE, .8 * v), sfuma(sfuma(c, (136, 156, 132), max(0, min(1, .2 + .6 * luce))), NEVE, v))
        if i % 9 == 8: F.ombra(.80)
    return F.fine()

def larice():
    R = random.Random(3); W, H = 256, 512; F = Foglio(W, H); L0, B = (84, 78, 72), (142, 136, 128)
    asse = linea(W / 2, H - 3, -math.pi / 2, H * .95, .06, 24, R, .10); tutti = []
    for i in range(1, 23):
        for l in (-1, 1):
            if R.random() < .14: continue
            x, y = asse[i]; t = i / 24; L = 118 * min(1, .5 + 1.5 * t) * (1 - t) ** .6 * (.6 + .55 * R.random()) + 12; P = linea(x, y, -math.pi / 2 + l * (1.0 + .2 * R.random()), L, -l * .35, 9, R, .22); tutti.append((P, 2.6))
            for j in range(2, 9):
                if R.random() < .62: tutti.append((linea(*P[j], math.atan2(P[j][1] - P[j - 1][1], P[j][0] - P[j - 1][0]) + R.choice((-1, 1)) * (.7 + .3 * R.random()), L * .30 * (1.15 - j / 9) + 6, 0, 4, R, .25), 2.0))
    for P, g in tutti + [(asse, 5)]:
        F.legno(P, g, g * .6, L0, B)
        for (x, y), (X, Y) in zip(P, P[1:]):  # i rametti corti del larice: nocche lungo tutto il legno
            for _ in range(2 if g > 1.5 else 1): q = R.random(); r = (1.1 + .5 * R.random()) * Q; a, b = (x + (X - x) * q + R.choice((-1, 1)) * g * .6) * Q, (y + (Y - y) * q) * Q; F.d.ellipse([a - r, b - r, a + r, b + r], fill=(*sfuma(L0, (62, 56, 50), R.random()), 255))
        F.brina(P, g, R)
    return F.fine()

at = Image.open(ENTRA).convert('RGBA')
for im, dove_ in ((abete(False), (0, 0)), (abete(True).resize((320, 512), Image.LANCZOS), (0, 1024)), (cirmolo(), (1088, 576)), (larice(), (1664, 1024))): at.paste(im, dove_)
at.save(ESCE, 'WEBP', quality=86, method=6, exact=True, alpha_quality=92); print(ESCE, at.size)
