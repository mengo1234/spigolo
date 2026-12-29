# Il nome del gioco, staccato dai disegni: si cambia tutto con un comando.   python -I strumenti/nome-gioco.py spigolo [anteprima.png]
# Ogni lettera è un poligono disegnato da noi, con gli angoli smussati. Scrive src/caricamento/nome.svg e il nome in index.html e nel manifesto; con l'anteprima non tocca niente.
import json, re, sys
from PIL import Image, ImageChops, ImageDraw
A = {  # alte 100: [largo, contorno, buchi…]
 'G': [66, [(12,0),(58,0),(66,8),(66,34),(42,34),(42,24),(38,20),(29,20),(25,24),(25,76),(29,80),(38,80),(42,76),(42,64),(34,64),(34,46),(66,46),(66,92),(58,100),(12,100),(0,88),(0,12)]],
 'T': [62, [(0,0),(62,0),(62,24),(44,24),(44,100),(18,100),(18,24),(0,24)]],
 'A': [68, [(18,0),(50,0),(68,100),(43,100),(40.5,82),(27.5,82),(25,100),(0,100)], [(34,24),(29.6,62),(38.4,62)]],
 'S': [64, [(12,0),(56,0),(64,8),(64,32),(40,32),(40,24),(37,20),(27,20),(24,24),(24,32),(28,37),(56,44),(64,54),(64,90),(54,100),(10,100),(0,90),(0,66),(24,66),(24,76),(28,80),(37,80),(40,76),(40,68),(36,63),(8,56),(0,46),(0,12)]],
 'P': [66, [(0,0),(56,0),(66,10),(66,56),(56,66),(25,66),(25,100),(0,100)], [(25,20),(38,20),(41,23),(41,43),(38,46),(25,46)]],
 'I': [25, [(0,0),(25,0),(25,100),(0,100)]],
 'O': [68, [(12,0),(56,0),(68,12),(68,88),(56,100),(12,100),(0,88),(0,12)], [(29,20),(39,20),(43,24),(43,76),(39,80),(29,80),(25,76),(25,24)]],
 'L': [56, [(0,0),(25,0),(25,78),(56,78),(56,100),(0,100)]],
}
N = {  # i numeri: alti 150, con le grazie
 'V': [102, [(-6,0),(44,0),(44,20),(37,20),(52,96),(67,20),(60,20),(60,0),(108,0),(108,20),(99,20),(70,150),(31,150),(3,20),(-6,20)]],
 'I': [50, [(0,0),(50,0),(50,20),(42,20),(42,130),(50,130),(50,150),(0,150),(0,130),(8,130),(8,20),(0,20)]],
}
def fila(L, parola, x, y, aria):
    o = []
    for c in parola: o.append((L[c][1:], x, y)); x += L[c][0] + aria
    return o
NOMI = {  # bianche, colorate, titolo, corto
 'spigolo': ([], fila(A, 'SPIGOLO', 0, 0, 9), 'Spigolo Sant Racines', 'Spigolo', 100),
}
TINTE = [(0, '#ffd95c'), (.36, '#ff9a4d'), (.66, '#ef5f86'), (1, '#8d47b8')]; NERO = '#0b1018'
quale = sys.argv[1]; bianche, colore, titolo, corto, alto = NOMI[quale]; tutte = bianche + colore
xs = [a + x for L, x, y in tutte for a, _ in L[0]]; mx, Mx = min(xs) - 14, max(xs) + 20; w = Mx - mx; h = max(w / 2.5, alto + 36); w = max(w, h * 2.5); mx = (min(xs) + max(xs) + 4) / 2 - w / 2; my = (alto + 6) / 2 - h / 2 # sempre 5:2, così la pagina non cambia
d = lambda F: ''.join('M' + 'L'.join(f'{round(a + x, 1):g} {round(b + y, 1):g}' for a, b in q) + 'Z' for L, x, y in F for q in L)
g, n = d(bianche), d(colore); stops = ''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a, c in TINTE)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{mx:g} {my:g} {w:g} {h:g}"><defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="{alto}" gradientUnits="userSpaceOnUse">{stops}</linearGradient></defs><g stroke-linejoin="round" fill-rule="evenodd"><path d="{n}{g}" transform="translate(4 6)" stroke="{NERO}" stroke-width="24" fill="{NERO}"/><path d="{n}" stroke="{NERO}" stroke-width="20" fill="{NERO}"/><path d="{n}" stroke="#fff" stroke-width="9" fill="#fff"/><path d="{n}" fill="url(#t)"/>' + (f'<path d="{g}" stroke="{NERO}" stroke-width="20" fill="{NERO}"/><path d="{g}" fill="#fff"/>' if g else '') + '</g></svg>\n'
if len(sys.argv) > 2: # anteprima: lo stesso disegno, a mano, sul rosa
    k = 4; W, H = int(w * k), int(h * k); o = Image.new('RGB', (W, H), '#e58c78'); esa = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)); G = Image.new('RGB', (1, H))
    for y in range(H):
        u = min(1, max(0, (y / k + my) / alto))
        for (a, p), (b, q) in zip(TINTE, TINTE[1:]):
            if a <= u <= b: G.putpixel((0, y), tuple(int(i + (j - i) * (u - a) / (b - a)) for i, j in zip(esa(p), esa(q))))
    def ms(F, s, dx=0, dy=0):
        m = Image.new('L', (W, H), 0)
        for L, x, y in F:
            l = Image.new('L', (W, H), 0); D = ImageDraw.Draw(l); R = [[((a + x - mx + dx) * k, (b + y - my + dy) * k) for a, b in q] for q in L]; D.polygon(R[0], fill=255)
            for q in R[1:]: D.polygon(q, fill=0)
            if s:
                for q in R: D.line(q + q[:2], fill=255, width=int(s * k), joint='curve')
            m = ImageChops.lighter(m, l)
        return m
    pieno = lambda c: Image.new('RGB', (W, H), c)
    for F, s, c, dx, dy in ((tutte, 24, pieno(NERO), 4, 6), (colore, 20, pieno(NERO), 0, 0), (colore, 9, pieno('#fff'), 0, 0), (colore, 0, G.resize((W, H)), 0, 0), (bianche, 20, pieno(NERO), 0, 0), (bianche, 0, pieno('#fff'), 0, 0)): o.paste(c, (0, 0), ms(F, s, dx, dy))
    o.resize((W // 2, H // 2), Image.LANCZOS).save(sys.argv[2])
else:
    scrivi = lambda f, t: open(f, 'w', encoding='utf8', newline='\n').write(t); scrivi('src/caricamento/nome.svg', svg); t = open('index.html', encoding='utf8').read()
    for r, v in ((r'(<title>).*?(</title>)', titolo), (r'(<header class="logo">\s*)<h1.*?(</h1>)', f'<h1 style="--bordo: {-(my + 12) / h * 100:.1f}%">{corto}'), (r'(<p><b>)[^<]*(</b><span id="attesaT")', corto)): t, c = re.subn(r, lambda m: m[1] + v + m[2], t, count=1); assert c, r
    scrivi('index.html', t); m = json.load(open('public/manifest.webmanifest', encoding='utf8')); m['name'], m['short_name'] = titolo, corto; scrivi('public/manifest.webmanifest', json.dumps(m, ensure_ascii=False, separators=(',', ':')) + '\n'); print(titolo)
