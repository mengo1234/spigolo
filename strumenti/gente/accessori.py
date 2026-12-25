# Tutto quello che non è un vestito cucito: cappuccio, capelli, barbe, berretti e cappelli, testa della marmotta. Tutti in un solo foglio di rilievo.
import numpy as np, cv2, pickle, sys, os, stoffa as S, capi
from stoffa import liscio, fondi
QUI = capi.QUI
RIQ = {  # posto nel foglio: x, y, w, h
 'cappuccio': (0, 0, .5, .25), 'berretto': (0, .25, .5, .25), 'tirolese': (.5, 0, .5, .25), 'colbacco': (.5, .25, .5, .25), 'marmotta': (0, .5, .5, .25), 'fascia': (.5, .5, .5, .10), 'corna': (.5, .60, .5, .15), 'barbone': (0, .75, .3, .25),
 'corti': (.3, .75, .175, .25), 'lunghi': (.475, .75, .175, .25), 'coda': (.65, .75, .175, .25), 'ricci': (.825, .75, .175, .25)}
def carta(n, y0, y1): x, y, w, h = RIQ[n]; m = .006; return [S.Carta(np.array([0, y0 - .004, .008]), np.array([0, y1 + .004, .008]), x + m, y + m, w - 2 * m, h - 2 * m)], lambda C, N: np.zeros(len(C), int)
def attaccatura(R, avanti=1.742, tempia=1.712, orecchio=1.672, nuca=1.572): a = np.abs(np.degrees(R.th)); return np.interp(a, [0, 38, 58, 74, 80, 100, 116, 150, 180], [avanti, avanti - .004, tempia, tempia - .02, orecchio, orecchio + .028, orecchio - .02, nuca + .012, nuca])
def ciocche(R, n, forte, seme=2): r = np.random.default_rng(seme); f = r.uniform(0, 6.3, 6); return forte * (np.sin(R.th * n + 7 * R.y * f[0] + f[1]) * .6 + np.sin(R.th * n * 1.9 + 16 * R.y + f[2]) * .4)
def corti(R):
    h = attaccatura(R); t = R.y - h; pieno = liscio(-.004, .040, t); ciuffo = np.exp(-((R.y - 1.785) / .026) ** 2) * liscio(-.01, .07, R.z) * (1 + .35 * np.sin(R.x * 55 + 9 * R.y)); D = R.D + .003 - (.015 + .012 * liscio(1.74, 1.80, R.y) + ciocche(R, 17, .0045) + .018 * ciuffo) * pieno; return R.fai(D, t + .003 + .006 * np.sin(R.th * 31) * np.sin(R.th * 13), .6)
def lunghi(R):
    a = np.abs(np.degrees(R.th)); onda = .010 * np.sin(R.y * 46 + np.sign(R.x) * 1.2 + R.th * 2); h = np.interp(a, [0, 5, 20, 38, 54, 68, 82, 180], [1.768, 1.764, 1.744, 1.722, 1.66, 1.50, 1.415, 1.405]); t = R.y - h; pieno = np.where(R.y > 1.70, liscio(-.004, .035, t), 1.); riga = np.exp(-((R.x - .018) / .007) ** 2) * (R.z > -.05) * .008; casco = R.D + .002 - (.021 + ciocche(R, 21, .0048) - riga) * pieno
    r = np.hypot(R.x * .98, R.z + .020) - onda * liscio(1.68, 1.55, R.y); giu = np.clip((1.68 - R.y) / .25, 0, 1); tenda = np.maximum(np.abs(r - (.088 + .010 * np.sin(giu * 3.0) + ciocche(R, 19, .007))) - .015 * (1 - .55 * giu), np.maximum(R.y - 1.715, (np.radians(64) - np.abs(R.th)) * .09)); D = fondi(np.where(R.y > 1.60, casco, .05), tenda, .018); return R.fai(D, t - .016 * np.sin(R.th * 11 + 1) * (R.y < 1.55), .7)
def coda(R):
    h = attaccatura(R, 1.752, 1.728, 1.69, 1.60); t = R.y - h; D = R.D + .002 - (.0095 + ciocche(R, 30, .0022)) * liscio(-.004, .030, t); c = R.filo([(0, 1.735, -.098), (0, 1.752, -.130), (0, 1.71, -.158), (.004, 1.63, -.158), (.012, 1.54, -.140), (.010, 1.45, -.128)], [.012, .021, .028, .026, .018, .004]) - ciocche(R, 9, .004); c = np.minimum(c, R.filo([(0, 1.738, -.10), (0, 1.747, -.122)], [.019, .019])); return R.fai(fondi(D, c, .010), np.where((R.z < -.095) & (c < .012), 1., np.where(R.y > 1.56, t, -1.)), .6)
def ricci(R):
    q = R.G / .0125; b = np.sin(q[..., 0] + 1.5 * np.sin(q[..., 1] * .6 + 1)) * np.sin(q[..., 1] + 1.3 * np.sin(q[..., 2] * .7)) + .7 * np.sin(q[..., 2] * 1.3 + 1.2 * np.sin(q[..., 0] * .5)) * np.sin(q[..., 1] * .9); h = attaccatura(R, 1.752, 1.705, 1.62, 1.555); t = R.y - h; D = np.minimum(R.D + .002 - .030 * liscio(-.004, .03, t), R.palla((0, 1.752, -.022), (.128, .118, .128)) + .03 * (1 - liscio(-.004, .045, t))) - .0085 * b * liscio(0, .03, t); return R.fai(D, t, .5, 1)
def barbone(R):
    a = np.abs(np.degrees(R.th)); su = np.interp(a, [0, 11, 18, 26, 34, 55, 74, 84], [1.6065, 1.609, 1.622, 1.640, 1.642, 1.652, 1.69, 1.70]); sp = liscio(-.002, .03, su - R.y); punta = R.y - 1.49 + .02 * np.sin(R.x * 160) * np.sin(R.x * 73 + 1); giu = R.palla((0, 1.568, .088), (.055, .078, .046)) + .006 * np.sin(R.x * 210 + 8 * R.y); D = fondi(R.D + .001 - .013 * sp, giu, .03) - ciocche(R, 30, .004) * sp; d = np.minimum(su - R.y, np.minimum((84 - a) * .002, np.minimum(punta, R.y - np.interp(a, [0, 40, 86], [1.40, 1.55, 1.605])))); V, F = R.fai(D, d, .6)
    b = R.filo([(-.043, 1.614, .108), (-.020, 1.629, .131), (0, 1.6325, .1375), (.020, 1.629, .131), (.043, 1.614, .108)], [.003, .0085, .0070, .0085, .003]) - ciocche(R, 46, .0016); v, f = R.fai(b, None, .5, 2); return np.r_[V, v], np.r_[F, f + len(V)]
def berretto(R):
    q = 1.80 + .075; k = liscio(1.75, 1.86, R.y); D = fondi(R.D - .013 - .012 * k, R.palla((0, 1.80, -.022), (.092, .083, .108)), .02); risvolto = R.y - (1.713 - .004 * np.cos(R.th)); D = D - .006 * liscio(0, .004, risvolto) * liscio(.052, .046, risvolto); D -= .002 * np.sin(R.th * 40) * liscio(.05, .03, risvolto) * 0; pom = R.palla((0, 1.915, -.026), (.034, .034, .034)) - .003 * np.sin(R.x * 420) * np.sin(R.y * 400) * np.sin(R.z * 440); return R.fai(np.minimum(D, pom), risvolto + .004, .5, 2)
def tirolese(R):
    r = np.hypot(R.x * 1.10, R.z + .012); y0 = 1.752 + .010 * np.cos(R.th * 2) + .008 * np.cos(R.th); cup = np.maximum(r - np.interp(R.y, [1.74, 1.80, 1.86, 1.885], [.119, .110, .092, .072]), R.y - (1.872 + .012 * np.cos(R.th) - .024 * np.exp(-(R.x / .018) ** 2) * (np.abs(R.z + .01) < .08))); D = np.maximum(cup, 1.745 - R.y); tesa = np.maximum(np.abs(R.y - y0 - .25 * np.maximum(r - .12, 0)) - .0042, r - .167); D = fondi(D, tesa, .006); nastro = np.maximum(np.abs(R.y - y0 - .017) - .011, r - .1225); D = np.minimum(D, nastro)
    piuma = R.filo([(.098, 1.775, -.045), (.108, 1.84, -.075), (.106, 1.91, -.12)], [.010, .020, .004]); return R.fai(np.minimum(D, piuma), np.minimum(1., np.maximum(R.y - 1.747, r - .10)), .4, 2)
def colbacco(R): n = np.sin(R.x * 210 + 2 * np.sin(R.y * 90)) * np.sin(R.y * 200 + 2 * np.sin(R.z * 80)) * np.sin(R.z * 190); r = np.hypot(R.x * 1.08, R.z + .014); D = np.maximum(r - .124 - .010 * np.sin(np.clip((R.y - 1.70) / .16, 0, 1) * np.pi), np.maximum(R.y - 1.872, 1.704 - R.y)); par = [R.palla((s * .098, 1.655, .004), (.026, .068, .046)) for s in (1, -1)]; D = np.minimum(D, np.minimum(*par)) - .004 * n; return R.fai(np.maximum(D, -(R.D - .004)), None, .7, 2)
def fascia(R): t = R.y - (1.744 - .004 * np.cos(R.th)); return R.fai(R.D - .012 - .003 * np.sin(np.clip(t / .07, 0, 1) * np.pi), np.minimum(t + .034, .040 - t), .6)
def corna(R):
    D = fondi(R.D - .016, R.palla((0, 1.79, -.02), (.10, .085, .115)), .02); c = [R.filo([(s * .095, 1.80, -.01), (s * .135, 1.825, -.005), (s * .160, 1.87, .01), (s * .155, 1.92, .03)], [.024, .021, .014, .003]) for s in (1, -1)]; D = np.minimum(np.where(R.y > 1.725 - .01 * np.cos(R.th), D, 1.), np.minimum(*c)); return R.fai(D, R.y - (1.732 - .012 * np.cos(R.th)), .5, 2)
def marmotta(R):
    D = R.palla((0, 1.70, -.005), (.155, .165, .165)); D = fondi(D, R.palla((0, 1.645, .115), (.088, .066, .085)), .05)
    for s in (1, -1): D = fondi(D, R.palla((s * .075, 1.625, .085), (.062, .058, .062)), .04); D = np.minimum(D, np.maximum(R.palla((s * .118, 1.835, -.01), (.042, .046, .020)), -R.palla((s * .120, 1.838, .016), (.026, .029, .014)))); D = np.minimum(D, R.palla((s * .058, 1.735, .143), (.017, .021, .014)))
    D = np.minimum(D, R.palla((0, 1.688, .192), (.024, .017, .016))); D = np.minimum(D, np.maximum(np.maximum(np.abs(R.x) - .016, np.abs(R.y - 1.583) - .024), np.abs(R.z - .178) - .006)); bocca = R.palla((0, 1.585, .165), (.055, .030, .06)); D = np.where(np.abs(R.x) < .02, D, np.maximum(D, -bocca)); D += .0022 * np.sin(R.x * 260 + 3 * np.sin(R.y * 60)) * np.sin(R.y * 240) * np.sin(R.z * 250); return R.fai(np.maximum(D, 1.50 - R.y), None, .5, 2)
def cappuccio(R):
    a = np.linspace(-1, 1, 15); th = a * 2.35 + np.pi; P = np.c_[np.sin(th) * (.112 + .02 * np.cos(a * 1.5)), 1.475 + .018 * np.cos(a * np.pi) + .02 * np.abs(a), np.cos(th) * .108 - .022]; r = .018 + .030 * np.cos(a * 1.45) ** 1.5; D = R.filo(P, r); borsa = R.palla((0, 1.445, -.135), (.095, .085, .040)); D = fondi(D, borsa, .05); D += .004 * np.sin(R.y * 130 + 5 * np.sin(R.th * 2)) * np.sin(R.th * 7 + 30 * R.y); cavo = R.filo(P[3:-3] + [0, .028, .004], r[3:-3] * .72); D = np.maximum(D, -cavo); return R.fai(np.maximum(D, -(R.D - .012)), None, 1.0)
FACCE = {'cappuccio': (1100, 380, 90), 'berretto': (1300, 380, 90), 'tirolese': (1500, 420, 110), 'colbacco': (1300, 380, 90), 'fascia': (500, 180, 50), 'corna': (1100, 340, 90), 'marmotta': (2600, 700, 160), 'barbone': (1000, 320, 70), 'corti': (1500, 420, 90), 'lunghi': (2200, 560, 120), 'coda': (1700, 480, 110), 'ricci': (2400, 600, 120)}
def peli(F, n, quanti, forte, ondula=.02):
    """Capelli e peli: solchi sottili lungo l'altezza del riquadro, con maschera chiaro/scuro."""
    x, y, w, h = [int(v * F.l) for v in RIQ[n]]; r = np.random.default_rng(len(n)); X, Y = np.meshgrid(np.arange(w) / w, np.arange(h) / h); X = X + ondula * np.sin(Y * 9 + X * 14) + ondula * .5 * np.sin(Y * 23 + X * 40); k = np.zeros((h, w), np.float32)
    for q, a in ((quanti * .3, .28), (quanti, .42), (quanti * 2.2, .42)): m = int(q); l = r.normal(size=(7, m)); l[:, -1] = l[:, 0]; k += a * cv2.remap(l.astype(np.float32), ((X % 1) * (m - 1)).astype(np.float32), (Y * 5).astype(np.float32), cv2.INTER_LINEAR)
    F.alt[y:y + h, x:x + w] += k * forte; F.m[y:y + h, x:x + w, 0] = np.clip(.5 + .28 * k, 0, 1)
def disegna(F):
    for n in ('corti', 'lunghi', 'coda'): peli(F, n, 105, .0006, .012)
    peli(F, 'ricci', 30, .0006, .06); peli(F, 'barbone', 60, .0007); [peli(F, n, 70, .0006, .03) for n in ('colbacco', 'marmotta')]
    x, y, w, h = [v * F.l for v in RIQ['berretto']]; q = (F.X > x) & (F.X < x + w) & (F.Y > y) & (F.Y < y + h); u, v = (F.X - x) / w, (F.Y - y) / h; F.alt += np.where(q, .0011 * np.abs(np.sin(u * 78 * np.pi)) + np.where(v < .24, 0, .0004 * np.sin(v * 210 + np.sin(u * 156 * np.pi) * 1.5)), 0); F.m[..., 0] = np.where(q, (v < .25) | (v > .80), F.m[..., 0]); F.m[..., 1] = np.where(q, v > .80, F.m[..., 1])
    x, y, w, h = [v * F.l for v in RIQ['fascia']]; q = (F.X > x) & (F.X < x + w) & (F.Y > y) & (F.Y < y + h); F.alt += np.where(q, .0009 * np.abs(np.sin((F.X - x) / w * 78 * np.pi)), 0)
PELOSI = ('corti', 'lunghi', 'coda', 'ricci', 'barbone')
def zone(n, C):
    """Tinta di ogni faccia: 0 principale, 1 seconda, 2 terza, 3 nero, 4 avorio."""
    x, y, z = np.abs(C[:, 0]), C[:, 1], C[:, 2]; t = np.zeros(len(C), int); th = np.arctan2(C[:, 0], z - .008); r = np.hypot(C[:, 0] * 1.10, z + .012); d = lambda c, q: (((C * [np.sign(c[0]) if c[0] else 1, 1, 1] - np.abs(c) * [1, 1, 1] if False else np.c_[x if c[0] else C[:, 0], y, z] - c) / q) ** 2).sum(1) < 1
    if n == 'berretto': t[y > 1.880] = 1; t[y < 1.757 - .004 * np.cos(th[:])] = 1
    if n == 'tirolese': q = np.abs(y - (1.769 + .010 * np.cos(th * 2) + .008 * np.cos(th))) < .0115; t[q & (r > .104) & (r < .1245)] = 1; t[(C[:, 0] > .088) & (y > 1.79) & (r > .108)] = 2
    if n == 'corna': t[(x > .102) & (y > 1.795)] = 4
    if n == 'colbacco': t[y > 1.868] = 1; t[(y < 1.70) & (x < .098)] = 1
    if n == 'marmotta': t[d((0, 1.635, .135), (.105, .075, .085))] = 1; t[d((.120, 1.838, .022), (.028, .031, .022))] = 1; t[d((.058, 1.735, .143), (.0185, .0225, .0155))] = 3; t[d((0, 1.688, .192), (.026, .019, .018))] = 3; t[(x < .0175) & (y < 1.609) & (y > 1.555) & (z > .170)] = 4
    if n == 'coda': t[(z < -.098) & (z > -.128) & (y > 1.722) & (y < 1.77)] = 1
    return t
def tutti(c, quali=None, lato=1024):
    R = S.Riquadro(c); fo = S.Foglio(lato, [], 1.28); disegna(fo); img = np.zeros((lato, lato, 3), np.float32) + [.5, .5, 1]; out = {}; X = np.linalg.norm
    for n in quali or FACCE:
        V, F = globals()[n](R); V = S.orlo_liscio(V, F, 40, .012); L, sc = carta(n, V[:, 1].min(), V[:, 1].max()); liv = [S.riduci(S.spiana(V, F, 2 if k == 0 else 4), F, m) for k, m in enumerate(FACCE[n])]; ao = S.ombra(V, F, [] if n == 'marmotta' else [(c.P, c.I)], .06, 24); i, ok = S.rilievo((V, F), liv[0], L, sc, lato, ao, fo.alt, 1.2 if n in ('berretto', 'barbone', 'fascia', 'corti', 'lunghi') else 0., n != 'marmotta'); x, y, w, h = [int(v * lato) for v in RIQ[n]]; img[y:y + h, x:x + w] = i[y:y + h, x:x + w]; 
        if n in PELOSI:   # quanto manca al bordo: lo shader ci scioglie le ciocche
            from scipy.spatial import cKDTree; B = V[np.unique(S.bordo_di(F))]; b = np.minimum(cKDTree(B).query(V)[0] / .022, 1.) if len(B) else np.ones(len(V)); ii, uu, tt, _ = S.srotola(V, F, S.normali(V, F), L, sc); g, p = S.stendi(uu, tt[S.da_dentro(V, F, S.normali(V, F))], b[ii][:, None], lato); g = S.allarga(np.dstack([g, g]), p)[..., :1]; fo.m[y:y + h, x:x + w, 1] = g[y:y + h, x:x + w, 0]
        out[n] = dict(alto=(V, F), livelli=liv, carte=L, scegli=sc); print(n, len(V), [len(f) for _, f in liv], flush=True)
    return out, img, fo.m
def mostra(quali):
    """Capelli e cappelli come nel gioco: bordi sciolti in ciocche e tinte."""
    import vista, bpy; from PIL import Image; out, img, m = pickle.load(open(QUI + '/accessori.pkl', 'rb')); c = capi.corpo(); z = np.sqrt(np.maximum(1 - ((img[..., :2] * 2 - 1) ** 2).sum(2), 0)) * .5 + .5; Image.fromarray((np.dstack([img[..., :2], z]).clip(0, 1) * 255).astype(np.uint8)[::-1]).save(QUI + '/_acc.png'); vista.pulisci()
    import base, testa; t = base.leggi('tu')['testa']; tin = {'cappuccio': [(.7, .1, .06)], 'berretto': [(.08, .25, .5), (.8, .8, .78)], 'tirolese': [(.07, .13, .07), (.35, .03, .03), (.75, .7, .6)], 'marmotta': [(.35, .2, .1), (.65, .5, .35), 0, (.01, .01, .01), (.8, .76, .65)], 'corna': [(.3, .3, .32), 0, 0, 0, (.75, .7, .55)], 'colbacco': [(.2, .13, .08), (.25, .05, .05)], 'fascia': [(.7, .4, .05)], 'coda': [(.22, .11, .05), (.6, .05, .1)]}; N = [n for n in quali]
    mascher = Image.fromarray((np.dstack([m, np.ones(m.shape[:2])]).clip(0, 1) * 255).astype(np.uint8)[::-1]); mascher.save(QUI + '/_masch.png'); pel = vista.materiale(immagine=QUI + '/pelle_tu.png', ruvido=.5)
    for k, n in enumerate(N):
        o = out[n]; v, f = o['livelli'][0]; L, sc = carta(n, o['alto'][0][:, 1].min(), o['alto'][0][:, 1].max()); i, uv, T, _ = S.srotola(v, f, S.normali(v, f), L, sc); d = np.array([k * .8, 0, 0]); ob = vista.oggetto(n, v[i] + d, T, uv); q = zone(n, v[i][T].mean(1)); cols = tin.get(n, [(.16, .08, .04)])
        for a in cols: ob.data.materials.append(vista.materiale(a if a else (1, 0, 1), normale=QUI + '/_acc.png', ruvido=.55))
        ob.data.polygons.foreach_set('material_index', np.minimum(q, len(cols) - 1))
        if n in PELOSI:
            for mt in ob.data.materials:
                nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(QUI + '/_masch.png', check_existing=True); tx.image.colorspace_settings.name = 'Non-Color'; sp = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(tx.outputs[0], sp.inputs[0]); a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 1.6; nt.links.new(sp.outputs[1], a.inputs[0]); nt.links.new(sp.outputs[0], a.inputs[2]); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .72; nt.links.new(a.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], bs.inputs['Alpha']); mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[1].default_value = bs.inputs['Base Color'].default_value; r = nt.nodes.new('ShaderNodeMath'); r.operation = 'MULTIPLY'; r.inputs[1].default_value = 1.9; nt.links.new(sp.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], bs.inputs['Base Color'])
        if n != 'marmotta': vista.oggetto('t', t['P'] + d, t['I'], t['UV'] * [1, -1] + [0, 1]).data.materials.append(pel)
    vista.scatta(QUI + '/_a.png', [((k * .8, 1.70, 0), a, 1.0, .1, 30) for k in range(len(N)) for a in (28, 215)], 300, 300, 6); I = Image.open(QUI + '/_a.png'); per = 6; G = Image.new('RGB', (300 * per, 300 * int(np.ceil(2 * len(N) / per))))
    for k in range(2 * len(N)): G.paste(I.crop((300 * k, 0, 300 * k + 300, 300)), (300 * (k % per), 300 * (k // per)))
    G.save(QUI + '/acc.jpg', quality=88)
if __name__ == '__main__':
    q = sys.argv[2].split(',') if len(sys.argv) > 2 else list(FACCE)
    if sys.argv[1] == 'fai': c = capi.corpo(); out, img, m = tutti(c, q); pickle.dump(({n: dict(alto=o['alto'], livelli=o['livelli']) for n, o in out.items()}, img, m), open(QUI + '/accessori.pkl', 'wb'))
    else: mostra(q)
