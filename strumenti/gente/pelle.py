# La pelle sotto i vestiti (gambe, bacino, busto, braccia), le mani nude e coi guanti, gli scarponi e le due teste a tre livelli.
import numpy as np, cv2, bpy, json, os, base, testa, vista, stoffa as S, capi
from stoffa import liscio, segmento
from scipy.spatial import cKDTree
def nudo(c):
    """Il corpo senza canottiera né pantaloncini: gambe dritte come sotto la stoffa, busto levigato."""
    from scipy.ndimage import gaussian_filter
    G = c.G; y, x, z = G[..., 1], np.abs(G[..., 0]), G[..., 2]; D = gaussian_filter(c.D, .7) + .004 * (y > .5) * (x < .3)
    for v in (1, -1):
        p, g, f = capi.gamba(c, v); _, r, _, _ = segmento(G, p, f); R = np.interp(y, [.44, .52, .62, .74, .84, .9], [.058, .064, .073, .083, .092, .098]); q = (y > .46) & (y < .86) & (G[..., 0] * v > -.004); D = np.where(q, np.maximum(D, (r - R) * liscio(.88, .78, y) - .02 * liscio(.78, .88, y)), D)
    for v in (1, -1): D = S.fondi(D, np.linalg.norm((G - np.array([v * .075, .875, -.075])) / [1, 1.05, .8], axis=-1) - .078, .03)
    return gaussian_filter(D, .8)
PEZZI = {'gambe': (1600, 490, 160), 'bacino': (700, 230, 64), 'busto': (1500, 420, 110), 'braccia': (1300, 400, 130)}
def carte(c):
    q = np.pi / 2; P = lambda y: np.array([0, y, 0.]); L = [S.Carta(P(.98), P(1.56), .01 + .25 * i, .51, .235, .30, (-q * 1.1, q * 1.1), volta=i * np.pi) for i in (0, 1)] + [S.Carta(P(.60), P(1.06), .01 + .25 * i, .01, .235, .235, (-q * 1.1, q * 1.1), volta=i * np.pi) for i in (0, 1)]
    for i, v in enumerate((1, -1)): p, g, f = capi.gamba(c, v); L.append(S.Carta(f + [0, -.08, 0], p, .51 + .25 * i, .01, .235, .48, volta=0, lungo=(0, .92)))   # fino all'inguine: più in basso il bacino avrebbe due cosce attorno a un asse solo
    for i, v in enumerate((1, -1)): p, m = capi.bracci(c, v); L.append(S.Carta(p - (m - p) * .15, m, .51 + .25 * i, .51, .235, .48, lungo=(0, 1.02)).piega(np.array([v * abs(c.o('L_Forearm')[0]), *c.o('L_Forearm')[1:]])))
    return L
SC = {'busto': lambda C, N: (np.abs(np.arctan2(C[:, 0], C[:, 2])) > np.pi / 2).astype(int), 'bacino': lambda C, N: 2 + (np.abs(np.arctan2(C[:, 0], C[:, 2])) > np.pi / 2), 'gambe': lambda C, N: np.where(C[:, 0] > 0, 4, 5), 'braccia': lambda C, N: np.where(C[:, 0] > 0, 6, 7)}
def segni(F):
    """Clavicole, sterno, ombelico, ginocchia: pochi millimetri. R = pelle più rossa, G = due pezzi, B = peli."""
    y = lambda m: (m - .98) / .58; b = lambda m: (m - .60) / .46
    def solco(i, pt, mm, largo): d = F.dist(F.curva(i, pt)); F.alt[:] += mm * .42e-3 * np.exp(-(d / largo) ** 2)
    for s in (-1, 1): solco(0, [(s * .06, y(1.452)), (s * .32, y(1.468)), (s * .62, y(1.485))], 5, 9); solco(0, [(s * .06, y(1.435)), (s * .32, y(1.448)), (s * .62, y(1.468))], -3.5, 9); solco(0, [(s * .08, y(1.262)), (s * .32, y(1.248)), (s * .58, y(1.285))], -4, 14); solco(1, [(s * .22, y(1.40)), (s * .30, y(1.30)), (s * .20, y(1.24))], -3.5, 16)
    solco(0, [(0, y(1.42)), (0, y(1.02))], -3, 13); solco(1, [(0, y(1.5)), (0, y(1.0))], -5, 13); d = F.dist(F.p(0, [(0, y(1.045)), (0, y(1.052))])); F.alt -= .007 * np.exp(-(d / 6) ** 2); F.m[..., 0] += .5 * np.exp(-(d / 8) ** 2)
    for i in (4, 5): F.m[..., 0] += .5 * np.exp(-(F.dist(F.p(i, [(-.1, .573), (.1, .573)])) / 28) ** 2); solco(i, [(-.18, .527), (0, .513), (.18, .527)], -2.5, 9); solco(i, [(-.16, .614), (0, .628), (.16, .614)], -2, 10)
    for i in (6, 7): F.m[..., 0] += .4 * np.exp(-(F.dist(F.p(i, [(.1, .55), (-.1, .55)])) / 26) ** 2)
    F.zona(0, [(-1.2, y(1.225)), (1.2, y(1.225)), (1.2, y(1.30)), (.55, y(1.335)), (.38, y(1.375)), (.14, y(1.315)), (-.14, y(1.315)), (-.38, y(1.375)), (-.55, y(1.335)), (-1.2, y(1.30))], 1); F.zona(1, [(-1.2, y(1.225)), (1.2, y(1.225)), (1.2, y(1.30)), (-1.2, y(1.30))], 1)
    for s in (-1, 1): [F.zona(i, [(s * .32, y(1.3)), (s * .41, y(1.3)), (s * .41, 1.1), (s * .32, 1.1)], 1) for i in (0, 1)]
    for i in (2, 3): F.zona(i, [(-1.2, b(.965)), (1.2, b(.965)), (1.2, b(.90)), (.60, b(.87)), (.24, b(.80)), (.0, b(.785)), (-.24, b(.80)), (-.60, b(.87)), (-1.2, b(.90))], 1)
    F.alt += .0016 * cv2.GaussianBlur(F.m[..., 1], (0, 0), 1.2); F.alt += .00016 * cv2.GaussianBlur(np.random.default_rng(5).normal(size=F.alt.shape).astype(np.float32), (0, 0), 1.1) * 3
def corpo(c, lato=1024):
    D = nudo(c); G = c.G; y, x = G[..., 1], np.abs(G[..., 0]); u, vicino = capi.braccio(c, G); L = carte(c); braccio_ = (x > .185) & (y > .86) & (y < 1.52); F = S.Foglio(lato, L, 2.56); segni(F); img = np.zeros((lato, lato, 3), np.float32) + [.5, .5, 1]; out = {}
    reg = {'gambe': np.minimum(np.minimum(.815 - y, y - .15), np.where(x > .3, -1, 1)), 'bacino': np.minimum(np.minimum(1.03 - y, y - .74), np.where((braccio_ & (vicino < .115)) | (x > .3), -.2, .2)), 'busto': np.minimum(np.minimum(1.535 - y, y - .985), (.12 - u) * .5 + np.where((x < .15) | ((vicino > .115) & (x < .3)), 1, 0)), 'braccia': np.where((x < .15) | (vicino > .115), -.2, np.minimum((u - .10) * .5, (.985 - u) * .5))}
    for n, r in reg.items():
        V, T = S.guscio(D, r, c.da); V, T = S.regola(S.spiana(V, T, 6), T); liv = [S.riduci(V, T, k) for k in PEZZI[n]]; im, ok = S.rilievo((V, T), liv[0], L, SC[n], lato, np.ones(len(V)), F.alt, 1.); img[ok > 0] = im[ok > 0]; out[n] = dict(livelli=liv, carte=L, scegli=SC[n], alto=(V, T)); out[n]['ok'] = ok
    pieno = np.max([o.pop('ok') for o in out.values()], 0); return out, S.allarga(img, pieno), np.clip(F.m, 0, 1)
def riduci_uv(P, I, UV, W, facce):
    """Semplifica tenendo le UV originali; i pesi si prendono dal punto più vicino della stessa carta."""
    vista.pulisci(); u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel(); me = bpy.data.meshes.new('u'); me.from_pydata(vista.B(u).tolist(), [], inv[I].tolist()); l = me.uv_layers.new(name='uv'); buoni = len(me.polygons); vi = I.ravel(); l.data.foreach_set('uv', UV[vi].ravel()); o = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(o)
    if facce < len(I): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = facce / len(I); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); nv, nt = len(e.vertices), len(e.loop_triangles); Q = np.empty(nv * 3, np.float32); e.vertices.foreach_get('co', Q); T = np.empty(nt * 3, np.int32); e.loop_triangles.foreach_get('loops', T); lv = np.empty(len(e.loops), np.int32); e.loops.foreach_get('vertex_index', lv); lu = np.empty(len(e.loops) * 2, np.float32); e.uv_layers[0].data.foreach_get('uv', lu); lu = lu.reshape(-1, 2); Q = vista.G(Q.reshape(-1, 3))
    k = np.c_[lv[T], np.round(lu[T] * 8192)].astype(np.int64); _, pr, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); V, uv = Q[lv[T[pr]]], lu[T[pr]]; j = cKDTree(np.c_[P, UV * .15]).query(np.c_[V, uv * .15])[1]; F = inv.reshape(-1, 3); Vs = np.unique(np.round(V, 5), axis=0, return_inverse=True)[1].ravel(); N = S.normali(*(lambda a, b: (a, b))(np.array([V[np.where(Vs == i)[0][0]] for i in range(Vs.max() + 1)]), Vs[F]))[Vs]; return V, N, uv, W[j], F
def teste(nomi):
    out = {}
    for n in ('tu', 'maestro'):
        t = base.leggi(n)['testa']; tutti, W = testa.pesi_viso(t, list(nomi)); I = t['I']; UV = t['UV']; a = (len(I), 1150, 260); liv = [(t['P'], t['N'], UV, W, I)]
        fuori = ~((UV[I].mean(1)[:, 1] > .62) & (t['P'][I].mean(1)[:, 1] > 1.55) & ~((UV[I].mean(1)[:, 0] > .2) & (UV[I].mean(1)[:, 1] > .87))); liv += [riduci_uv(t['P'], I[fuori], UV, W, k) for k in a[1:]]; out['testa_' + n] = liv
    return out, tutti
def mani(c, nomi):
    b = base.leggi('tu')['corpo']; u, _ = capi.braccio(c, b['P']); m = np.abs(b['P'][:, 0]) > .3; I = b['I']; out = {}; f = I[((u > .90) & m)[I].all(1)]
    def taglia(P, f, k, W=b['W']): q, i = np.unique(f, return_inverse=True); return riduci_uv(P[q], i.reshape(-1, 3), b['UV'][q], W[q], k)
    n0 = len(f); out['mani'] = [taglia(b['P'], f, k) for k in (n0, 420, 90)]; f = I[((u > .84) & m)[I].all(1)]; polso = liscio(1.0, .90, u); G = b['P'] + b['N'] * (.0052 + .010 * polso)[:, None]; out['guanti'] = [taglia(G, f, k) for k in (len(f), 420, 90)]; print('mani', n0, 'guanti', len(f)); return out
def scarponi(c, facce=(1500, 420, 110, 44)):
    """Lo scarpone già modellato, alleggerito: scafo legato al piede, gambale alla tibia. Tinte: 0 scafo, 1 gambale, 2 accento, 3 nero, 4 metallo."""
    TI = {'scafo': 0, 'c_gambale': 1, 'acceso': 2, 'c_acceso': 2, 'nero': 3, 'c_nero': 3, 'metallo': 4, 'c_metallo': 4}; liv = [[] for _ in facce]; R = os.path.join(base.QUI, '..', '..', 'public', 'attrezzi'); ks, kt = [list(c.nomi).index(f'{q}_Foot') for q in 'LR'], [list(c.nomi).index(f'{q}_Calf') for q in 'LR']
    for l, (lato, v) in enumerate((('s', 1), ('d', -1))):
        B = open(f'{R}/scarpone_{lato}.bin', 'rb').read(); o = 0; pie = capi.gamba(c, v)[2]; t = c.o('L_Toe0'); an = np.arctan2(v * (abs(t[0]) - abs(pie[0])), t[2] - pie[2]); G = []
        for g in json.load(open(f'{R}/scarpone_{lato}.json')):
            P = np.frombuffer(B, np.float32, g['v'] * 3, o).reshape(-1, 3).astype(float); o += g['v'] * 24; I = np.frombuffer(B, np.uint16, g['i'], o).reshape(-1, 3).astype(int); o += (g['i'] * 2 + 3) // 4 * 4
            if g['m'] in TI: G.append((g['m'], P, I))
        tot = sum(len(I) for _, _, I in G)
        for k, n in enumerate(facce):
            for m, P, I in G:
                q = max(n * len(I) / tot, 0) * (.45 if TI[m] == 4 else 1.15)
                if q < 10: continue
                u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); V, F = S.riduci(u, inv.ravel()[I], int(q)); V = V * [-1, 1, -1]; ca, sa = np.cos(an), np.sin(an); V = np.c_[V[:, 0] * ca + V[:, 2] * sa, V[:, 1], -V[:, 0] * sa + V[:, 2] * ca] + [pie[0], .0, pie[2] + .012]; W = np.zeros((len(V), len(c.nomi))); W[:, kt[l] if m.startswith('c_') else ks[l]] = 1; liv[k].append((V, S.normali(V, F), np.zeros((len(V), 2)), W, F, np.full(len(V), TI[m])))
    return liv
