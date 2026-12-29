"""Le punte dei rami di mugo d'inverno, ago per ago: python3 strumenti/mugo-punta.py → due punte e due cespugli interi negli angoli liberi
di public/alberi/atlante.webp. Una punta è lunga circa 30 cm e larga 14. Disegnate da zero, niente foto. Da rifare dopo strumenti/alberi.py; le usa src/mughi.js."""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H, K = 120, 256, 6
def punta(seme, secco):
    r = random.Random(seme); im = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    asse = lambda t: ((W / 2 + 7 * math.sin(t * 2.6 + seme) * t) * K, (H - 3 - t * (H * .80)) * K)
    def ago(t, lato, giro, lungo, buio):
        x, y = asse(t); a = math.radians(giro) * lato; L = lungo * K; curva = r.uniform(-.25, .1) * lato; P = []
        for i in range(7): q = i / 6; b = a + curva * q; P.append((x + math.sin(b) * L * q, y - math.cos(b) * L * q))
        c = r.random(); base = (104, 88, 64) if c < secco else (80, 82, 63) if c < .62 else (94, 91, 72) if c < .9 else (116, 112, 92)
        for i in range(6):
            q = i / 6; f = buio * (.72 + .42 * q) * r.uniform(.93, 1.07); s = K * (1.75 - 1.0 * q)
            d.line([P[i], P[i + 1]], fill=tuple(int(min(255, v * f)) for v in base) + (255,), width=max(1, int(s)))
    # dietro gli aghi in ombra, poi il rametto, poi quelli davanti
    for _ in range(150): t = r.random() ** .8; ago(t * .97, r.choice((-1, 1)), r.uniform(18, 74) * (1 - .35 * t), r.uniform(34, 56) * (1 - .25 * t), .48)
    for i in range(40): d.line([asse(i / 40), asse((i + 1) / 40)], fill=(92, 74, 58, 255), width=int(K * (4.6 - 2.6 * i / 40)))
    for _ in range(190): t = r.random() ** .75; ago(t, r.choice((-1, 1)), r.uniform(6, 66) * (1 - .45 * t), r.uniform(30, 52) * (1 - .22 * t), r.uniform(.78, 1.12))
    for _ in range(26): ago(r.uniform(.93, 1), r.choice((-1, 1)), r.uniform(0, 34), r.uniform(26, 44), 1.12)
    # brina e granelli rimasti fra gli aghi, più su che giù
    brina = Image.new('L', im.size, 0); b = ImageDraw.Draw(brina)
    for _ in range(46): t = r.uniform(.15, 1.05); x, y = asse(t); x += r.gauss(0, 17) * K; y += r.gauss(0, 9) * K; s = r.uniform(1.6, 5.2) * K; b.ellipse([x - s * 1.5, y - s * .7, x + s * 1.5, y + s * .7], fill=int(r.uniform(90, 220)))
    brina = ImageChops.multiply(brina.filter(ImageFilter.GaussianBlur(1.2 * K)), im.split()[3]); im.paste(Image.new('RGBA', im.size, (214, 220, 230, 255)), (0, 0), brina.point(lambda v: int(v * .8)))
    p = im.convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA'); a = p.split()[3]
    # sotto l'alfa vuota resta la tinta degli aghi: nelle versioni piccole l'orlo non diventa scuro
    pieno = Image.new('RGBA', p.size, (84, 82, 66, 255)); pieno.alpha_composite(p); pieno.putalpha(a.point(lambda v: min(255, int(v * 1.15)))); return pieno
def sfuma(im, w, h, tinta):
    """Riduce e riempie sotto l'alfa vuota, così nelle versioni piccole l'orlo non cambia colore."""
    p = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); a = p.split()[3]; pieno = Image.new('RGBA', p.size, tinta + (255,)); pieno.alpha_composite(p); pieno.putalpha(a); return pieno
def posa(im, q, X, Y, giro, f):
    q = Image.merge('RGBA', [c.point(lambda v, f=f: int(min(255, v * f))) for c in q.split()[:3]] + [q.split()[3]]).rotate(giro, expand=True, resample=Image.BICUBIC)
    im.alpha_composite(q, (int(max(0, min(X - q.width / 2, im.width - q.width))), int(max(0, min(Y - q.height / 2, im.height - q.height)))))
def neve(im, macchie, r, tinta, sfoca):
    n = Image.new('L', im.size, 0); d = ImageDraw.Draw(n)
    for x, y, a, piatta in macchie:
        for _ in range(10): u, v, s = r.gauss(0, a * .7), r.gauss(0, a * .7 * piatta), a * r.uniform(.15, .42); d.ellipse([x + u - s, y + v - s * piatta, x + u + s, y + v + s * piatta], fill=int(r.uniform(150, 235)))
    n = ImageChops.multiply(n.filter(ImageFilter.GaussianBlur(sfoca)), im.split()[3]); im.paste(Image.new('RGBA', im.size, tinta + (255,)), (0, 0), n)
def cespuglio(seme, w=124, h=104, k=5):
    """Il mugo intero visto di fianco: una cupola piena, punte corte e fitte più scure dentro, neve a spolvero sulle spalle."""
    r = random.Random(seme); im = Image.new('RGBA', (w * k, h * k), (0, 0, 0, 0)); P = [punta(seme * 7 + i, .2) for i in range(5)]
    cima = lambda x: .90 * max(0, 1 - abs(x) ** 2.2) ** .62 * (.86 + .08 * math.sin(x * 5 + seme) + .06 * math.sin(x * 13 + seme * 2))
    for fila in range(7):
        for i in range(46):
            x = -.90 + 1.8 * (i + r.random()) / 46; su = cima(x) * (1 - fila * .135) * r.uniform(.86, 1.02); lungo = r.uniform(.17, .25) * h * k; q = P[r.randrange(5)].resize((max(1, int(W * lungo / H * 1.5)), int(lungo)), Image.LANCZOS)
            posa(im, q, (x * .47 + .5) * w * k, (1 - su) * h * k + lungo * .5, -x * 58 + r.gauss(0, 14), (.52 + .085 * fila) * r.uniform(.86, 1.14))
        neve(im, [((x * .47 + .5) * w * k, (1 - cima(x) * (1 - fila * .135) * r.uniform(.78, .95)) * h * k, r.uniform(2.5, 6.5) * k, .42) for x in [r.uniform(-.8, .8) for _ in range(9)]], r, (188 + fila * 5, 197 + fila * 4, 212 + fila * 3), .7 * k)
    return sfuma(im, w, h, (78, 77, 64))
def dall_alto(seme, w=60, k=8):
    """Lo stesso visto dalla seggiovia: punte a raggiera, dal bordo al centro."""
    r = random.Random(seme); im = Image.new('RGBA', (w * k, w * k), (0, 0, 0, 0)); P = [punta(seme * 5 + i, .2) for i in range(5)]; orlo = lambda a: .80 + .10 * math.sin(a * 3 + seme) + .08 * math.sin(a * 7 + seme * 2)
    for fila in range(6):
        R = 1 - fila * .17
        for i in range(int(34 * R) + 5):
            a = (i + r.random()) / (int(34 * R) + 5) * 6.2832; q_ = R * orlo(a) * r.uniform(.8, 1.02) * .40 * w * k; lungo = r.uniform(.20, .28) * w * k; q = P[r.randrange(5)].resize((max(1, int(W * lungo / H * 1.6)), int(lungo)), Image.LANCZOS)
            posa(im, q, w * k / 2 + math.cos(a) * q_, w * k / 2 + math.sin(a) * q_, -math.degrees(a) - 90 + r.gauss(0, 16), (.56 + .09 * fila) * r.uniform(.86, 1.14))
        neve(im, [(w * k / 2 + math.cos(a) * R * .3 * w * k, w * k / 2 + math.sin(a) * R * .3 * w * k, r.uniform(1.6, 4) * k, .8) for a in [r.uniform(0, 6.28) for _ in range(6)]], r, (196 + fila * 5, 204 + fila * 4, 218 + fila * 3), .6 * k)
    return sfuma(im, w, w, (78, 77, 64))
def ontano_alto(seme, w=60, k=8):
    """L'ontano spoglio dall'alto: steli a raggiera che si biforcano, bruni, con poca brina."""
    r = random.Random(seme); im = Image.new('RGBA', (w * k, w * k), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def ramo(x, y, a, l, s, n):
        for i in range(6):
            X, Y = x + math.cos(a) * l / 6, y + math.sin(a) * l / 6; f = r.uniform(.8, 1.15); c = (150, 150, 152) if r.random() < .12 else (int(98 * f), int(84 * f), int(72 * f)); d.line([(x, y), (X, Y)], fill=c + (255,), width=max(2, int(s))); x, y = X, Y; a += r.gauss(0, .13)
            if n and i > 1 and r.random() < .75: ramo(x, y, a + r.choice((-1, 1)) * r.uniform(.4, .8), l * .5, s * .65, n - 1)
    for i in range(30): ramo(w * k / 2 + r.gauss(0, 2 * k), w * k / 2 + r.gauss(0, 2 * k), i / 30 * 6.2832 + r.gauss(0, .1), r.uniform(.24, .43) * w * k, 1.1 * k, 2)
    return sfuma(im, w, w, (98, 86, 76))
if __name__ == '__main__':
    A = 'public/alberi/atlante.webp'; o = Image.open(A).convert('RGBA')
    for im, dove in [(punta(5, .16), (1924, 1024)), (punta(12, .3), (1924, 1280)), (cespuglio(3), (1538, 1324)), (cespuglio(8), (1538, 1430)), (dall_alto(3), (1986, 2)), (dall_alto(8), (1986, 66)), (ontano_alto(4), (1986, 130)), (ontano_alto(9), (1986, 194))]: o.paste(im, dove)
    o.save(A, quality=92, exact=True)
