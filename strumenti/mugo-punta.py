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
def cespuglio(seme, w=124, h=104, k=4):
    """Il mugo intero visto di fianco: punte fitte dal fondo al davanti, più scure dentro, con la neve ferma sulle spalle."""
    r = random.Random(seme); im = Image.new('RGBA', (w * k, h * k), (0, 0, 0, 0)); P = [punta(seme * 7 + i, .2) for i in range(4)]
    cima = lambda x: .93 * (1 - abs(x) ** 2.6) * (.82 + .1 * math.sin(x * 5 + seme) + .08 * math.sin(x * 11 + seme * 2))
    for fila in range(5):
        for _ in range(34 - fila * 2):
            x = r.uniform(-.93, .93); su = cima(x) * (1 - fila * .17) * r.uniform(.72, 1); lungo = r.uniform(.30, .42) * h * k; s = lungo / H
            q = P[r.randrange(4)].resize((max(1, int(W * s * 1.25)), int(lungo)), Image.LANCZOS); f = (.50 + .11 * fila) * r.uniform(.88, 1.12)
            q = Image.merge('RGBA', [c.point(lambda v, f=f: int(min(255, v * f))) for c in q.split()[:3]] + [q.split()[3]]).rotate(-x * 52 + r.gauss(0, 11), expand=True, resample=Image.BICUBIC)
            X, Y = int((x * .43 + .5) * w * k - q.width / 2), int((1 - su) * h * k); im.alpha_composite(q, (max(0, min(X, w * k - q.width)), max(0, min(Y, h * k - q.height))))
        # la neve si ferma sulla fila e la prossima ci cresce davanti
        n = Image.new('L', im.size, 0); d = ImageDraw.Draw(n)
        for _ in range(7):
            x = r.uniform(-.7, .7); y = (1 - cima(x) * (1 - fila * .17) * r.uniform(.72, .9)) * h * k; a = r.uniform(5, 12) * k
            for _ in range(9): u, v, s = r.gauss(0, a * .6), r.gauss(0, a * .16), a * r.uniform(.2, .5); d.ellipse([(x * .43 + .5) * w * k + u - s, y + v - s * .5, (x * .43 + .5) * w * k + u + s, y + v + s * .5], fill=235)
        n = ImageChops.multiply(n.filter(ImageFilter.GaussianBlur(.9 * k)), im.split()[3]); im.paste(Image.new('RGBA', im.size, (196 + fila * 6, 204 + fila * 5, 218 + fila * 4, 255)), (0, 0), n)
    p = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); a = p.split()[3]; pieno = Image.new('RGBA', p.size, (78, 77, 64, 255)); pieno.alpha_composite(p); pieno.putalpha(a); return pieno
if __name__ == '__main__':
    A = 'public/alberi/atlante.webp'; o = Image.open(A).convert('RGBA')
    o.paste(punta(5, .16), (1924, 1024)); o.paste(punta(12, .3), (1924, 1280)); o.paste(cespuglio(3), (1538, 1324)); o.paste(cespuglio(8), (1538, 1430)); o.save(A, quality=92, exact=True)
