# I tre strati di neve della pagina iniziale: piastrelle che si ripetono senza cuciture. python -I strumenti/copertina-neve.py src/caricamento
# Ogni fiocco è una macchia un po' storta, come una pennellata; quelli vicini sono grandi e fuori fuoco. Bianchi, con un'ombra di pesca o di viola presa dal tramonto.
import math, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
TINTE = [(255, 255, 255)] * 5 + [(255, 236, 214), (236, 224, 255)]
def strato(nome, lato, quanti, r0, r1, a0, a1, fuoco, seme):
    c = random.Random(seme); k = 3; L = lato * k; o = Image.new('RGBA', (lato, lato), (255, 255, 255, 0)); posti = []
    for _ in range(quanti):
        for _ in range(200): # sparsi, ma non a griglia: due fiocchi non si toccano
            x, y = c.random() * lato, c.random() * lato
            if all(math.hypot(min(abs(x - a), lato - abs(x - a)), min(abs(y - b), lato - abs(y - b))) > lato / math.sqrt(quanti) * .42 for a, b in posti): break
        posti.append((x, y)); r = r0 + (r1 - r0) * c.random() ** 2.2; a = a0 + (a1 - a0) * c.random(); t = c.choice(TINTE); giro = c.random() * 6.3; lungo = 1 + .45 * c.random(); f = [1 + .22 * c.uniform(-1, 1) for _ in range(9)]
        p = []
        for i in range(36):
            u = i / 36 * 2 * math.pi; j = i / 4; q = f[int(j) % 9] * (1 - j % 1) + f[(int(j) + 1) % 9] * (j % 1); px, py = math.cos(u) * r * q * lungo, math.sin(u) * r * q; p.append((px * math.cos(giro) - py * math.sin(giro), px * math.sin(giro) + py * math.cos(giro)))
        m = Image.new('L', (L, L), 0); D = ImageDraw.Draw(m)
        for dx in (-lato, 0, lato):
            for dy in (-lato, 0, lato): D.polygon([((x + dx + a_) * k, (y + dy + b_) * k) for a_, b_ in p], fill=int(255 * a))
        m = m.resize((lato, lato), Image.LANCZOS); s = fuoco * r
        if s > .3: # sfoca anche attraverso il bordo, se no si vede la piastrella
            g = Image.new('L', (lato * 3, lato * 3))
            for dx in range(3):
                for dy in range(3): g.paste(m, (dx * lato, dy * lato))
            m = g.filter(ImageFilter.GaussianBlur(s)).crop((lato, lato, lato * 2, lato * 2))
        v = o.getchannel('A'); n = ImageChops.lighter(v, m); col = Image.new('RGB', (lato, lato), t); base = o.convert('RGB'); base.paste(col, (0, 0), m.point(lambda z: 255 if z else 0)); o = base.convert('RGBA'); o.putalpha(n)
    f = f'{sys.argv[1]}/neve-{nome}.webp'; o.save(f, quality=82, alpha_quality=80, method=6); print(f)
strato('lontana', 420, 46, .9, 2.4, .45, .95, .22, 4)
strato('media', 560, 24, 2.2, 6.5, .7, 1, .14, 9)
strato('vicina', 760, 8, 11, 30, .35, .62, .34, 17)
