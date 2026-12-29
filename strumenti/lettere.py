"""I contorni delle lettere per le insegne in rilievo (src/lettere.js). Scrive src/lettere-forme.js.

Caratteri con licenza libera SIL OFL 1.1, presi dai pacchetti @fontsource su npm:
  gotica  UnifrakturCook 700      serif  Bitter 700      dritta  Barlow Condensed 600      marca  Barlow Condensed 800 corsivo (stazioni)
Uso: python3 strumenti/lettere.py <cartella coi pacchetti scompattati>
Le curve diventano spezzate con lo scarto massimo di 3 millesimi del corpo; i numeri sono in millesimi del corpo.
"""
import sys, math, json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

BASE = sys.argv[1]
FONT = {'gotica': 'unifrakturcook/package/files/unifrakturcook-latin-700-normal.woff2',
        'serif': 'bitter/package/files/bitter-latin-700-normal.woff2',
        'marca': 'barlow-condensed/package/files/barlow-condensed-latin-800-italic.woff2',
        'dritta': 'barlow-condensed/package/files/barlow-condensed-latin-600-normal.woff2'}
SEGNI = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzäöüÄÖÜßàèéìòùÈ0123456789-–'’·.,&!:/"
SCARTO = 3.0

def quad(a, b, c):
    d = math.hypot(a[0] - 2*b[0] + c[0], a[1] - 2*b[1] + c[1]) / 4
    n = max(1, math.ceil(math.sqrt(d / SCARTO)))
    return [((1-t)**2*a[0] + 2*t*(1-t)*b[0] + t*t*c[0], (1-t)**2*a[1] + 2*t*(1-t)*b[1] + t*t*c[1]) for t in (k/n for k in range(1, n+1))]

def cubica(a, b, c, d):
    e = max(math.hypot(a[0]-2*b[0]+c[0], a[1]-2*b[1]+c[1]), math.hypot(b[0]-2*c[0]+d[0], b[1]-2*c[1]+d[1])) * .75
    n = max(1, math.ceil(math.sqrt(e / SCARTO)))
    f = lambda t, i: (1-t)**3*a[i] + 3*t*(1-t)**2*b[i] + 3*t*t*(1-t)*c[i] + t**3*d[i]
    return [(f(k/n, 0), f(k/n, 1)) for k in range(1, n+1)]

def vivi(q, corto=17, vicino=22):
    """Gli spigoli arrotondati di pochi millesimi tornano vivi: lo smusso vero lo fa il gioco, e due smussi uno sull'altro si incrociano."""
    n = len(q); d = [math.dist(q[i], q[(i+1) % n]) for i in range(n)]
    if n < 5 or all(v < corto for v in d): return q
    s = next(i for i in range(n) if d[i-1] >= corto); q = q[s:] + q[:s]; d = d[s:] + d[:s]; out, i = [], 0
    while i < n:
        j = i
        while j < n-1 and d[j] < corto: j += 1
        if j > i:   # un ciuffo di punti fitti fra due lati lunghi
            a, b, c, e = q[i-1], q[i], q[j], q[(j+1) % n]
            u, v = (b[0]-a[0], b[1]-a[1]), (e[0]-c[0], e[1]-c[1]); k = u[0]*v[1] - u[1]*v[0]
            if abs(k) > .3 * math.hypot(*u) * math.hypot(*v):
                t = ((c[0]-b[0])*v[1] - (c[1]-b[1])*v[0]) / k; p = (round(b[0]+u[0]*t), round(b[1]+u[1]*t))
                if math.dist(p, b) < vicino and math.dist(p, c) < vicino: out.append(p); i = j + 1; continue
            m = [q[i]]
            for r in q[i+1:j+1]:
                if math.dist(m[-1], r) >= 9 or r == q[j]: m.append(r)
            if len(m) > 2 and math.dist(m[-1], m[-2]) < 9: m.pop(-2)
            out += m
        else: out.append(q[i])
        i = j + 1
    return out

def giri(gs, nome, k):
    pen = DecomposingRecordingPen(gs); gs[nome].draw(pen); fuori, ora = [], []
    for op, a in pen.value:
        a = [(p[0]*k, p[1]*k) if p else None for p in a]
        if op == 'moveTo': ora = [a[0]]
        elif op == 'lineTo': ora.append(a[0])
        elif op == 'curveTo': ora += cubica(ora[-1], *a)
        elif op == 'qCurveTo':
            if a[-1] is None:
                P = a[:-1]; m = ((P[-1][0]+P[0][0])/2, (P[-1][1]+P[0][1])/2); ora = [m]; a = P + [m]
            off = a[:-1]
            for i, b in enumerate(off):
                fine = a[-1] if i == len(off)-1 else ((b[0]+off[i+1][0])/2, (b[1]+off[i+1][1])/2)
                ora += quad(ora[-1], b, fine)
            if not off: ora.append(a[-1])
        elif op in ('closePath', 'endPath'):
            q = []
            for p in ora:
                r = (round(p[0]), round(p[1]))
                if not q or math.dist(q[-1], r) >= 3: q.append(r)
            while len(q) > 2 and math.dist(q[0], q[-1]) < 3: q.pop()
            if len(q) > 2: fuori.append(vivi(q))
    return fuori

out = {}
for tipo, f in FONT.items():
    F = TTFont(f'{BASE}/{f}'); gs = F.getGlyphSet(); mappa = F.getBestCmap(); k = 1000 / F['head'].unitsPerEm
    H = giri(gs, mappa[ord('H')], k); alto = max(p[1] for g in H for p in g)
    L = {' ': [round(F['hmtx'][mappa[32]][0]*k)]}
    for c in SEGNI:
        if ord(c) not in mappa: print('manca', tipo, c); continue
        n = mappa[ord(c)]; L[c] = [round(F['hmtx'][n][0]*k)] + [[v for p in g for v in p] for g in giri(gs, n, k)]
    out[tipo] = {'alto': alto, 'L': L}
    print(tipo, len(L), 'punti', sum(len(g)//2 for q in L.values() for g in q[1:]))
with open('src/lettere-forme.js', 'w', encoding='utf-8') as f:
    f.write("// Fatto da strumenti/lettere.py, non si tocca a mano. Contorni di UnifrakturCook, Bitter e Barlow Condensed (licenza SIL OFL 1.1):\n// per ogni segno l'avanzamento e poi un giro di punti x, y per contorno, in millesimi del corpo.\n")
    f.write('export const FORME = JSON.parse(' + repr(json.dumps(out, ensure_ascii=False, separators=(',', ':'))).replace('\\\\', '\\') + ')\n')
