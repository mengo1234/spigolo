"""I blocchi scolpiti dell'interfaccia: cornici a nove pezzi con gli angoli tagliati, le facce in luce e in ombra e il fianco sotto. Scrive src/blocchi.css.
  python -I strumenti/blocchi.py src/blocchi.css"""
import sys, urllib.parse, math, random
# faccia, luce, chiaro (lato sinistro), ombra (destra), basso, fianco, fondo del fianco
TINTE = {
 'neve':  ('#f3f7f9', '#ffffff', '#ffffff', '#c9d8e1', '#b3c7d3', '#8ba6b6', '#6f8b9c'),
 'brace': ('#f4501f', '#ffb27d', '#ff7c42', '#cf3a10', '#b52d08', '#8a2004', '#651501'),
 'notte': ('#16384b', '#5d8ba3', '#2c5a71', '#0f2938', '#0b202d', '#06151e', '#030c12'),
 'bosco': ('#1f9d5a', '#8fe8b0', '#40c07b', '#167a44', '#10653a', '#0a4727', '#06331b'),
 'oro':   ('#ffc531', '#fff0ae', '#ffdc6c', '#e09a12', '#c57f08', '#8f5a04', '#6b4202'),
 'ghiaccio': ('#a9dcec', '#f2fcff', '#d2f0f8', '#77b9cf', '#5ea3bb', '#3d7d95', '#2c6278'),
 'rosso': ('#d92a24', '#ff9a8c', '#f0564b', '#a81a16', '#8f1310', '#650a08', '#480504'),
}
W, S, B, P = 120, 40, 9, 12   # lato, fetta, smusso, profondita' del fianco
def giro(d, r=38, n=11):
    """Il rettangolo dagli angoli tondi, rientrato di d: punti e direzione della faccia, in senso orario da in alto a sinistra."""
    a, z, y = d, W - d, W - P - d; r = max(3, r - d); q = []
    for cx, cy, da in ((a + r, a + r, 180), (z - r, a + r, 270), (z - r, y - r, 0), (a + r, y - r, 90)):
        for i in range(n + 1): t = math.radians(da + 90 * i / n); q.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return q
punti = lambda q: ' '.join(f'{x:.1f},{y:.1f}' for x, y in q)
mischia = lambda a, b, k: '#' + ''.join(f'{round(int(a[i:i+2], 16) * (1 - k) + int(b[i:i+2], 16) * k):02x}' for i in (1, 3, 5))
def blocco(t, alfa=1):
    """Il fianco sotto, il bordo smussato con la luce che gli gira intorno, la faccia."""
    f, luce, sin, om, giu, fia, fondo = TINTE[t]; A, C = giro(0), giro(B); n = len(A)
    s = f'<rect fill="{fondo}" y="{P}" width="{W}" height="{W - P}" rx="38"/><rect fill="{fia}" y="{P - 3}" width="{W}" height="{W - P}" rx="38"/><polygon fill="{f}" fill-opacity="{alfa}" points="{punti(C)}"/>'
    for i in range(n):
        j = (i + 1) % n; nx, ny = A[j][1] - A[i][1], -(A[j][0] - A[i][0]); L = math.hypot(nx, ny)
        if L < .01: continue
        k = (nx * -.42 + ny * -.91) / L; c = mischia(sin, luce, (k - .3) / .7) if k > .3 else mischia(om, sin, (k + .35) / .65) if k > -.35 else mischia(giu, om, (k + 1) / .65)
        s += f'<polygon fill="{c}" stroke="{c}" stroke-width=".5" points="{punti([A[i], A[j], C[j], C[i]])}"/>'
    return s
svg = lambda s, w=W, h=W: "url(\"data:image/svg+xml," + urllib.parse.quote(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{s}</svg>', safe=" =:/'(),.<>;+-").replace('"', '%22') + "\")"
def neve():
    """La neve posata sopra: gobbe diverse, un filo d'azzurro sotto e l'ombra che lascia sul blocco. Il mezzo si ripete."""
    random.seed(7); w, h = 300, 46; alto = lambda x: 17 - 6 * math.sin(math.pi * x / w) ** .4 - 2.4 * math.sin(x / 300 * math.tau * 3) - 1.5 * math.sin(x / 300 * math.tau * 7 + 1)
    su = [(4, 26), (7, 20)] + [(x, alto(x)) for x in range(14, w - 12, 6)] + [(w - 7, 20), (w - 3, 27)]
    giu = [(w - 4, 27)]; x = w - 6
    while x > 10: p = random.choice([10, 14, 19, 24]); q = random.choice([5, 8, 12, 16]); giu.append((x, 27, x - p / 2, 27 + q * 1.3, max(6, x - p), 27)); x -= p
    d = 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in su) + ''.join(f' L{g[0]:.1f} {g[1]:.1f}' if len(g) == 2 else f' Q{g[2]:.1f} {g[3]:.1f} {g[4]:.1f} {g[5]:.1f}' for g in giu) + 'Z'
    return f'<path fill="#06151e" fill-opacity=".28" transform="translate(1 4)" d="{d}"/><path fill="#a9c8d8" d="{d}"/><path fill="#fff" transform="translate(0 -3.2)" d="{d}"/>'
r = ['/* Fatto da strumenti/blocchi.py: non modificare a mano. */', ':root {'] + [f'  --b-{t}: {svg(blocco(t))};' for t in TINTE] + [f'  --b-vetro: {svg(blocco("notte", .8))};', f'  --b-coltre: {svg(neve(), 300, 46)};', '}']
COLLE = lambda c: svg(f'<path fill="{c}" d="M0 40V25C60 6 104 8 160 17S262 31 330 15 452-3 520 9 612 27 700 17 760 14 800 20V40Z"/>', 800, 40).replace("viewBox=", "preserveAspectRatio='none' viewBox=")
r[-1:] = [f'  --b-colle: {COLLE("#000")};', '}']
r += ['.blocco { border: solid transparent; border-width: var(--s, 14px) var(--s, 14px) calc(var(--s, 14px) * 1.12); border-image: var(--blocco, var(--b-neve)) 40 40 45 40 fill / 1 / 0 stretch; position: relative }', '.blocco::after { content: ""; position: absolute; z-index: -1; pointer-events: none; inset: calc(var(--s, 14px) * -.72) calc(var(--s, 14px) * -.72) calc(var(--s, 14px) * -.46); background: linear-gradient(112deg, rgba(255, 255, 255, var(--l, .15)) 0 var(--dove, 42%), transparent calc(var(--dove, 42%) + .5px)); clip-path: polygon(calc(var(--s, 14px) * .62) 0, 100% 0, 100% calc(100% - var(--s, 14px) * .62), calc(100% - var(--s, 14px) * .62) 100%, 0 100%, 0 calc(var(--s, 14px) * .62)) }', '.blocco { isolation: isolate }']
open(sys.argv[1], 'w', encoding='utf8', newline='\n').write('\n'.join(r) + '\n'); print(sum(map(len, r)) // 1024, 'KB')
