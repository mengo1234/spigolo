"""Il carattere dell'interfaccia: «Spigolo Scolpito». Parte da Barlow Condensed (OFL 1.1), taglia le curve a spigolo e divide ogni lettera
nelle facce di un prisma, ognuna col suo colore (font a colori COLR/CPAL): e' testo vero, non immagini.
  python -I strumenti/scolpito.py node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2 public/caratteri"""
import sys, os, math
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from shapely.geometry import Polygon, MultiPoint, MultiPolygon
from shapely.ops import unary_union, voronoi_diagram
from shapely import set_precision

SORG, DOVE = sys.argv[1:3]
LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÀÈÉÌÒÙàèéìòùÄÖÜäöüß°·.,:;!?'’«»()+-–/%&×"
f = TTFont(SORG); G = f.getGlyphSet(); mappa = f.getBestCmap(); upm = f['head'].unitsPerEm

def spezza(nome, passo):
    """I contorni della lettera come spezzate: le curve diventano pochi tagli netti."""
    p = DecomposingRecordingPen(G); G[nome].draw(p); giri, g = [], []
    for op, a in p.value:
        if op == 'moveTo': g = [a[0]]
        elif op == 'lineTo': g.append(a[0])
        elif op == 'qCurveTo':
            q = [g[-1], *a]; pezzi = []; da = q[0]
            for i in range(1, len(q) - 1):
                fine = q[-1] if i == len(q) - 2 else ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); pezzi.append((da, q[i], fine)); da = fine
            tutti = [(( 1-t)**2*A[0]+2*(1-t)*t*B[0]+t*t*C[0], (1-t)**2*A[1]+2*(1-t)*t*B[1]+t*t*C[1]) for A, B, C in pezzi for t in (.25, .5, .75, 1)]
            g += tutti
        elif op == 'curveTo':
            A, (B, C, D) = g[-1], a; g += [tuple((1-t)**3*A[k]+3*(1-t)**2*t*B[k]+3*(1-t)*t*t*C[k]+t**3*D[k] for k in (0, 1)) for t in (.125, .25, .375, .5, .625, .75, .875, 1)]
        elif op in ('closePath', 'endPath') and len(g) > 2: giri.append(g); g = []
    P = [Polygon(x).buffer(0) for x in giri]; P.sort(key=lambda x: -x.area); tutto = None
    for x in P: tutto = x if tutto is None else tutto.symmetric_difference(x)
    return tutto.simplify(passo, preserve_topology=True).buffer(0) if tutto else Polygon()

LUCE = math.radians(118)
def tono(nx, ny):
    k = nx * math.cos(LUCE) + ny * math.sin(LUCE)
    return 0 if k > .62 else 1 if k > 0 else 2 if k > -.62 else 3
def facce(forma):
    """Ogni punto della lettera va al bordo piu' vicino: ne escono le facce di un tetto, con lo spigolo in mezzo."""
    fuori = [[], [], [], []]
    for pezzo in getattr(forma, 'geoms', [forma]):
        punti, toni = [], []
        for anello in [pezzo.exterior, *pezzo.interiors]:
            c = list(anello.coords); giro = 1 if anello.is_ccw else -1; giro = giro if anello is pezzo.exterior or anello == pezzo.exterior else -giro
            for (ax, ay), (bx, by) in zip(c, c[1:]):
                L = math.hypot(bx - ax, by - ay)
                if L < 1: continue
                n = max(2, int(L / 7)); t = tono((by - ay) / L * giro, -(bx - ax) / L * giro)
                for i in range(n): k = (i + .5) / n; punti.append((round(ax + (bx - ax) * k, 3), round(ay + (by - ay) * k, 3))); toni.append(t)
        celle = voronoi_diagram(MultiPoint(punti), envelope=pezzo.buffer(80)).geoms; da = {p: t for p, t in zip(punti, toni)}
        from shapely.strtree import STRtree
        from shapely.geometry import Point
        P = [Point(p) for p in punti]; albero = STRtree(P); per = [[], [], [], []]
        for cella in celle:
            for i in albero.query(cella):
                if cella.covers(P[i]): per[toni[i]].append(cella); break
        for t in range(4):
            if per[t]:
                u = unary_union(per[t]).intersection(pezzo).simplify(3).buffer(0)
                if not u.is_empty: fuori[t].append(u)
    return [unary_union(x) if x else None for x in fuori]

def disegna(forma):
    pen = TTGlyphPen(None)
    if forma is None or forma.is_empty: return pen.glyph()
    for p in getattr(forma, 'geoms', [forma]):
        if p.geom_type != 'Polygon' or p.area < 40: continue
        for i, a in enumerate([p.exterior, *p.interiors]):
            c = list(a.coords)[:-1]
            if a.is_ccw == (i == 0): c = c[::-1]
            pen.moveTo((round(c[0][0]), round(c[0][1]))); [pen.lineTo((round(x), round(y))) for x, y in c[1:]]; pen.closePath()
    return pen.glyph()

nomi, glifi, metri, cmap, strati = ['.notdef', 'space'], {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0), 'space': (f['hmtx']['space'][0], 0)}, {32: 'space', 160: 'space'}, {}
for ch in LETTERE:
    n = mappa.get(ord(ch))
    if not n or n in glifi: 
        if n: cmap[ord(ch)] = n
        continue
    forma = spezza(n, 11); larga = f['hmtx'][n][0] + 14; F = facce(forma); nomi.append(n); glifi[n] = disegna(forma); metri[n] = (larga, 0); cmap[ord(ch)] = n
    strati[n] = [(n, 0)]
    for t, x in enumerate(F):
        if x is None or x.is_empty: continue
        k = f'{n}.f{t}'; nomi.append(k); glifi[k] = disegna(x); metri[k] = (larga, 0); strati[n].append((k, t))
b = FontBuilder(upm, isTTF=True); b.setupGlyphOrder(nomi); b.setupCharacterMap(cmap); b.setupGlyf(glifi)
b.setupHorizontalMetrics({k: (w, getattr(b.font['glyf'][k], 'xMin', 0) or 0) for k, (w, _) in metri.items()})
b.setupHorizontalHeader(ascent=f['hhea'].ascent, descent=f['hhea'].descent); b.setupOS2(sTypoAscender=f['hhea'].ascent, sTypoDescender=f['hhea'].descent, usWinAscent=f['OS/2'].usWinAscent, usWinDescent=f['OS/2'].usWinDescent, usWeightClass=800)
b.setupNameTable({'familyName': 'Spigolo Scolpito', 'styleName': 'Regular', 'copyright': 'Derivato da Barlow Condensed, Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow)', 'licenseDescription': 'SIL Open Font License, Version 1.1', 'licenseInfoURL': 'https://openfontlicense.org'}); b.setupPost()
if 'GPOS' in f: pass
b.font['COLR'] = buildCOLR(strati, version=0)
rgb = lambda s: tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)) + (1.,)
b.font['CPAL'] = buildCPAL([[rgb(c) for c in p.split()] for p in ('ffffff e9edf3 b3bdcb 8592a6', 'ffe2b4 ffa83c ee850e b25c02', 'fff3b8 ffd34a e09a12 a3650a', 'd5ffe2 6fe39a 1fa45c 0f6e3c', 'd5dbe5 566884 2b3b52 17222f', '4a5d7a 2b3b52 1b2636 0e151f')])
os.makedirs(DOVE, exist_ok=True); b.font.flavor = 'woff2'; p = os.path.join(DOVE, 'spigolo-scolpito.woff2'); b.save(p); print(len(nomi), 'glifi', os.path.getsize(p) // 1024, 'KB')
