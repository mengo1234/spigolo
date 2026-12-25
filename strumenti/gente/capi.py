# I capi: ogni funzione restituisce guscio, cosa tenere fermo, quanta stoffa in più, carte UV e disegno di cuciture e zip.
import numpy as np, cv2, os, pickle, sys, time, stoffa as S
from stoffa import liscio, segmento
QUI = os.environ.get('COTTO', '/tmp/cotto'); os.makedirs(QUI, exist_ok=True)
def corpo(nome='tu'):
    f = f'{QUI}/corpo_{nome}.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    c = S.Corpo(nome); pickle.dump(c, open(f, 'wb')); return c
def taglia(c, V, lungo=.16, manica=.22, su=1.42, largo=.03):
    """La forma a riposo: busto e maniche più lunghi di quanto serve."""
    R = V.copy(); u, _ = braccio(c, V); x = np.abs(V[:, 0]); m = liscio(.17, .24, x - np.clip(V[:, 1] - 1.40, 0, 1) * .3); R[:, 1] -= (1 - m) * np.maximum(su - V[:, 1], 0) * lungo; R[:, [0, 2]] += ((1 - m) * largo)[:, None] * V[:, [0, 2]]
    for v in (1, -1): p, q = bracci(c, v); d = (q - p) / np.linalg.norm(q - p); k = V[:, 0] * v > 0; t = (V - p) @ d; R[k] += (m * np.maximum(t, 0) * manica)[k, None] * d
    return R
def taglia_gambe(c, V, lungo=.14): R = V.copy(); R[:, 1] -= np.maximum(.95 - V[:, 1], 0) * lungo; return R
def braccio(c, P):
    """Lungo il braccio (0 spalla, 1 polso), distanza dall'asse; vale per i due lati."""
    Q = P * np.array([1, 1, 1.]); Q = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1); a, g, m = c.o('L_UpperArm'), c.o('L_Forearm'), c.o('L_Hand'); a, g, m = [np.array([abs(v[0]), v[1], v[2]]) for v in (a, g, m)]
    t1, r1, _, l1 = segmento(Q, a, g); t2, r2, _, l2 = segmento(Q, g, m); L1, L2 = np.linalg.norm(g - a), np.linalg.norm(m - g); u = np.where(l2 > 0, L1 + l2, np.minimum(l1, L1)) / (L1 + L2); return u, np.where(t2 > 0, r2, r1)
def bracci(c, verso): return [np.array([verso * abs(v[0]), v[1], v[2]]) for v in (c.o('L_UpperArm'), c.o('L_Hand'))]
def giacca(c, spessa=.016, largo=.02, orlo=.80, collo=1.555):
    G = c.G; u, r = braccio(c, G); y = G[..., 1]; x = np.abs(G[..., 0]); man = liscio(.02, .22, u) * (x > .2)
    pancia = np.exp(-((y - .93) / .13) ** 2) * largo; vita = np.exp(-((y - orlo) / .035) ** 2) * largo * .5
    off = spessa + (1 - man) * (pancia - vita + .006) + man * (.010 * np.sin(np.clip(u, 0, 1) * np.pi) + .004) * (1 - liscio(.88, .97, u))
    D = c.D - off; no = c.o('Neck'); t, rc, _, l = segmento(G, no + [0, -.045, -.012], no + [0, .055, .012]); D = np.minimum(D, np.maximum(rc - (.088 + .1 * np.clip(-(l - .03), 0, 1)), np.maximum(-l, y - 1.7)))   # il collo alto
    from scipy.ndimage import gaussian_filter; D = gaussian_filter(D, .9)
    dentro = np.minimum(np.where(x > .3, .2, y - orlo), np.where(x > .2, (.965 - u) * .55, .2)); dentro = np.minimum(dentro, (collo + (G[..., 2]) * -.12 - y)); V, F = S.guscio(D, dentro, c.da); V, F = S.regola(S.spiana(V, F, 4), F)
    u, _ = braccio(c, V); y, x = V[:, 1], np.abs(V[:, 0]); m = x > .3
    fermo = np.maximum.reduce([(1 - liscio(.004, .028, y - orlo)) * ~m, liscio(.93, .957, u) * m, liscio(1.495, 1.53, y), .22 * liscio(1.42, 1.47, y) * (x < .2)])
    abb = np.where(m, .085, .075) * (1 - liscio(1.40, 1.5, y) * .7); return V, F, fermo, abb
def carte_busto(c, y0, y1, manica=(.0, 1.02), lung=.62, giro=.5):
    """Davanti, dietro e due maniche in un foglio 1 x 1 (unità: metri / 1.28)."""
    k = 1.28; h = (y1 - y0); a, b = np.array([0, y0, .0]), np.array([0, y1, .0]); L = []
    # l'angolo 0 del segmento verticale guarda avanti o dietro a seconda dell'asse: si misura
    an = 0; q = np.pi / 2      # con l'asse in piedi l'angolo 0 guarda avanti
    L.append(S.Carta(a, b, .012, .012, .478, h / k, (-q * 1.1, q * 1.1), volta=an)); L.append(S.Carta(a, b, .51, .012, .478, h / k, (-q * 1.1, q * 1.1), volta=an + np.pi)); y = .012 + h / k + .012
    for i, v in enumerate((1, -1)): p, m = bracci(c, v); d = m - p; p = p - d * .22; L.append(S.Carta(p, m, .012 + .498 * i, y, .478, .985 - y, (-np.pi, np.pi), lungo=(0, 1.02), volta=0))
    def scegli(C, N):
        x = np.abs(C[:, 0]); g = braccio(c, C)[0]; man = (x > .185 + np.clip(1.42 - C[:, 1], 0, .2) * .12) & (C[:, 1] < 1.5); return np.where(man, np.where(C[:, 0] > 0, 2, 3), np.where(np.arctan2(C[:, 0], C[:, 2]) ** 2 < q * q, 0, 1))
    return L, scegli
def segni_giacca(F):
    y = lambda m: (m - .78) / .80
    for i in (0, 1):
        F.cucitura(i, [(-1, y(1.36)), (-.5, y(1.325)), (0, y(1.315)), (.5, y(1.325)), (1, y(1.36))]); F.zona(i, [(-1.2, y(1.36)), (-.5, y(1.325)), (0, y(1.315)), (.5, y(1.325)), (1.2, y(1.36)), (1.2, 1.1), (-1.2, 1.1)]); F.cucitura(i, [(-1, y(.835)), (1, y(.835))], 1.2, False); F.cucitura(i, [(-1, y(1.485)), (1, y(1.485))], 1.4)
    F.zip(0, [(0, y(1.545)), (0, y(.80))], 1.6)
    for s in (-1, 1): F.zip(0, [(s * .50, y(1.05)), (s * .62, y(.90))], 1.1); F.cucitura(1, [(s * .62, y(1.32)), (s * .52, y(1.08)), (s * .6, y(.84))], 1.2)
    F.zip(0, [(.34, y(1.275)), (.35, y(1.13))], .9)
    for i in (2, 3):
        F.zona(i, [(-1.1, -.1), (1.1, -.1), (1.1, .27), (-1.1, .27)]); F.cucitura(i, [(-1, .27), (1, .27)], 1.2); F.cucitura(i, [(-.98, .80), (0, .82), (.98, .80)], 1.3); F.cucitura(i, [(-.45, .24), (-.40, .55), (-.34, .97)], 1.1); F.zona(i, [(-.45, .1), (-.40, .55), (-.34, .97), (-.28, 1.1), (.28, 1.1), (.34, .97), (.40, .55), (.45, .1)]); F.cucitura(i, [(.45, .24), (.40, .55), (.34, .97)], 1.1)
        F.pezza(i, [(-.1, .915), (.62, .915), (.62, .955), (-.1, .955)], 2, 1)
def cuoci(nome, c, V, F, fermo, abb, carte, scegli, disegno=None, facce=(5200, 1500, 420), lato=1024, sim={}, liscia=2, esagera=1.7, forza=1.25):
    t = time.time(); ost = c.liscio; Q = S.simula(V, F, ost, fermo, abb, **sim); print(nome, len(V), 'vertici, simulata', round(time.time() - t, 1), flush=True); base_ = S.spiana(Q, F, 45); Q = S.scosta(S.spiana(base_ + (Q - base_) * esagera, F, liscia), c); pickle.dump((Q, F), open(f'{QUI}/alto_{nome}.pkl', 'wb')); return finisci(nome, c, Q, F, carte, scegli, disegno, facce, lato, forza)
def finisci(nome, c, Q, F, carte, scegli, disegno=None, facce=(5200, 1500, 420), lato=1024, forza=1.5):
    t = time.time(); ost = (c.P, c.I)
    if nome in ('giacca', 'piumino', 'maglione'): k = (S.liscio(1.30, 1.41, Q[:, 1]) * (np.abs(Q[:, 0]) < .26) * .85)[:, None]; Q = S.scosta(Q * (1 - k) + S.spiana(Q, F, 60) * k, c, .010)   # sulle spalle la stoffa è tesa
    if nome in ('giacca', 'piumino', 'maglione'): Q = deltoide(c, Q, F, .002 if nome == 'maglione' else .009)
    if nome == 'piumino': Q, F = camere(c, Q, F)
    Q = S.orlo_liscio(Q, F); liv = [S.riduci(S.spiana(Q, F, 2 if nome == 'piumino' else 9), F, n) for n in facce]; ao = S.ombra(Q, F, [ost]); fo = S.Foglio(lato, carte, 1.28); disegno and disegno(fo); img, ok = S.rilievo((Q, F), liv[0], carte, scegli, lato, ao, fo.alt, forza); print(nome, [len(f) for _, f in liv], 'cotta', round(time.time() - t, 1), flush=True)
    r = dict(nome=nome, alto=(Q, F), livelli=liv, carte=carte, scegli=scegli, masch=fo.m, img=img, ok=ok, W=[S.pesi(v, c, F=f, giri=4) for v, f in liv]); return r
def guarda(r, file, col=(.75, .12, .08), extra=(), viste=None):
    import vista; from PIL import Image
    im = (np.dstack([r['img'][..., :2], np.sqrt(np.maximum(1 - (r['img'][..., :2] * 2 - 1) ** 2 @ np.ones(2), 0)) * .5 + .5]).clip(0, 1) * 255).astype(np.uint8); Image.fromarray(im[::-1]).save(f'{QUI}/_n{os.getpid()}.png'); vista.pulisci()
    v, f = r['livelli'][0]; i, uv, T, _ = S.srotola(v, f, S.normali(v, f), r['carte'], r['scegli']); m = vista.materiale(col, normale=f'{QUI}/_n{os.getpid()}.png', ruvido=.55)
    a, fa = r['alto']; o = vista.oggetto('alto', a, fa); o.data.materials.append(vista.materiale(col, ruvido=.55)); o = vista.oggetto('basso', v[i] + [1.7, 0, 0], T, uv * [1, 1]); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(T))
    for P, I, cc in extra:
        for dx in (0, 1.7): vista.oggetto('e', P + [dx, 0, 0], I).data.materials.append(vista.materiale(cc))
    vista.scatta(file, viste or [((0, 1.18, 0), 20, 2.6, .12, 30), ((0, 1.18, 0), 200, 2.6, .12, 30), ((1.7, 1.18, 0), 20, 2.6, .12, 30), ((1.7, 1.18, 0), 200, 2.6, .12, 30)], 460, 440, 8)
def corri(nome, c, prepara, carte, disegno, rifai, **k):
    """Simula e cuoce, oppure (rifai = False) riparte dalla stoffa già simulata."""
    L, sc = carte; sim = k.pop('sim', {}); riposo = k.pop('riposo', None); la = k.pop('largo', 1.)
    if not rifai: k.pop('esagera', 0); k.pop('liscia', 0); return finisci(nome, c, *pickle.load(open(f'{QUI}/alto_{nome}.pkl', 'rb')), L, sc, disegno, **k)
    V, F, fe, ab = prepara(); return cuoci(nome, c, V, F, fe, ab * la, L, sc, disegno, sim=dict(dict(riposo=riposo(V) if riposo else None, passi=22, qualita=5, piega=1.5, gravita=.4), **sim), **k)
def fai_giacca(c, r=True): return corri('giacca', c, lambda: giacca(c), carte_busto(c, .78, 1.58), segni_giacca, r, largo=0, riposo=lambda V: taglia(c, V, .2, .26, largo=-.01), sim=dict(piega=2, gravita=.12, passi=26))
# --- piumino: salsicciotti trapuntati, gonfi davvero nella forma
def deltoide(c, Q, F, largo):
    """La spalla è tonda: la manica parte da una capsula attorno al deltoide, più piena della stoffa appoggiata sull'osso."""
    Q = Q.copy(); D = np.zeros_like(Q)
    for v in (1, -1):
        p, q = bracci(c, v); a = p + [-.012 * v, -.022, -.004]; b = p + (q - p) * .42; t, rr, _, _ = segmento(Q, a, b); k = np.clip(t, 0, 1); C = a + (b - a) * k[:, None]; d = Q - C; r = np.maximum(np.linalg.norm(d, axis=1), 1e-5); R = .070 + largo - .012 * k
        n = d / r[:, None]; fuori = liscio(-.55, .25, n[:, 0] * v + n[:, 1] * .7) * (Q[:, 0] * v > .10); g = R - r; g = np.where(g > -.03, .5 * (g + np.sqrt(g * g + .009 ** 2)), 0) * fuori * (1 - liscio(.8, 1.25, t)); D += n * g[:, None]
    a, b, c_ = S.vicini(F, len(Q))
    for _ in range(12): D = .5 * D + .5 * np.stack([np.bincount(a, D[b, i], len(Q)) / c_ for i in range(3)], 1)
    return Q + D
def camere(c, Q, F):
    """Le camere di piuma: dalla stoffa simulata restano il taglio e un'ombra di pieghe, poi ogni camera si gonfia fra due cuciture e lì si strozza. Gonfia la forma, non solo il rilievo: si vede nel profilo."""
    e = np.sort(np.r_[F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]], 1); L, inv = np.unique(e, axis=0, return_inverse=True); a, b, d = (inv.ravel() + len(Q)).reshape(3, -1); Q = np.r_[Q, Q[L].mean(1)]; F = np.r_[np.c_[F[:, 0], a, d], np.c_[a, F[:, 1], b], np.c_[d, b, F[:, 2]], np.c_[a, b, d]]
    k = (1 - liscio(.88, .98, Q[:, 1]))[:, None] * (np.abs(Q[:, 0]) < .3)[:, None]; Q = Q * (1 - k) + S.spiana(Q, F, 40, .5, 0) * k   # all'orlo la stoffa simulata si accavallava: ombre a puntini
    B = S.spiana(Q, F, 160); B = B + (S.spiana(Q, F, 12) - B) * .10; N = S.normali(S.spiana(B, F, 30), F); u, _ = braccio(c, B); x, y = np.abs(B[:, 0]), B[:, 1]
    m = liscio(-.012, .012, x - (.185 + np.clip(1.42 - y, 0, .2) * .12)) * (y < 1.5); tb, tm = (y - .80) / .078, u * 8.5; giro = np.arctan2(B[:, 0], B[:, 2]) * 11 + np.sin(B[:, 2] * 40)
    def gonfio(t, w, k): f = np.abs(np.sin(t * np.pi)); n = np.floor(t); return (f ** .52) * (1 + .10 * np.sin(n * 2.4 + k)) - .05 * np.exp(-(f / .30) ** 2) * (1 + np.sin(w * 3.1 + n * 1.7) * np.sin(w * 1.3 + n)) + .03 * f * np.sin(w * .5 + n * 2.1)
    g = (1 - m) * gonfio(tb, giro, 0) * liscio(.79, .815, y) * (1 - .55 * liscio(1.46, 1.53, y)) + m * gonfio(tm, giro * .8, 1) * .84 * (1 - liscio(.90, .955, u)); return S.scosta(B + N * (.0215 * g - .003)[:, None], c, .008), F
def piumino(c):
    G = c.G; u, _ = braccio(c, G); x = np.abs(G[..., 0]); m = liscio(.17, .26, x - np.clip(G[..., 1] - 1.42, 0, 1)); gon = (1 - m) * np.abs(np.sin((G[..., 1] - .80) / .078 * np.pi)) ** .55 + m * np.abs(np.sin(u * 8.5 * np.pi)) ** .55
    D0 = c.D; c.D = D0 - .017 * gon * (1 - liscio(1.47, 1.53, G[..., 1]) * .4)
    try: return giacca(c, .015, .008, .80, 1.565)
    finally: c.D = D0
def segni_piumino(F):
    y = lambda m: (m - .78) / .80; q = .80
    while q < 1.5:
        for i in (0, 1): F.cucitura(i, [(-1, y(q)), (1, y(q))], .8, False, .25)
        q += .078
    for i in (2, 3):
        F.zona(i, [(-1.1, -.1), (1.1, -.1), (1.1, .27), (-1.1, .27)])
        for k in range(1, 9): t = (k / 8.5 + .22 / 1.22 * 0) ; F.cucitura(i, [(-1, (t + .22) / 1.22 / 1.02), (1, (t + .22) / 1.22 / 1.02)], .8, False, .25)
        F.zona(i, [(-1.1, .86), (1.1, .86), (1.1, 1.1), (-1.1, 1.1)], 2)
    F.zip(0, [(0, y(1.555)), (0, y(.80))], 1.2); [F.zip(0, [(s * .52, y(1.02)), (s * .60, y(.90))], .8) for s in (-1, 1)]; [F.zona(i, [(-1.2, y(1.27)), (1.2, y(1.27)), (1.2, 1.1), (-1.2, 1.1)]) for i in (0, 1)]
def fai_piumino(c, r=True): return corri('piumino', c, lambda: piumino(c), carte_busto(c, .78, 1.58), segni_piumino, r, largo=.2, riposo=lambda V: taglia(c, V, .10, .14, largo=.05), facce=(8600, 2600, 520), sim=dict(passi=14), esagera=1.3)
# --- maglione e camicia
def maglione(c): return giacca(c, .008, .016, .84, 1.515)
def segni_maglione(F):
    y = lambda m: (m - .78) / .80
    for i in (0, 1): F.coste(i, y(.80), y(.905), 6, 1.6); F.coste(i, y(1.478), y(1.56), 6, 1.4)
    for i in (2, 3): F.coste(i, .875, 1, 6, 1.6); F.cucitura(i, [(-1, .23), (0, .20), (1, .23)], .9, False)
    for s in (-1, 1):
        for i in (0, 1): F.pezza(i, [(s * (.33 if i == 0 else .12 + .2), y(.8)), (s * .52, y(.8)), (s * .47, y(1.55)), (s * .27, y(1.55))], 1.8, 2)
    F.pezza(0, [(-.46, y(1.20)), (.46, y(1.20)), (.46, y(1.265)), (-.46, y(1.265))], 1.9, 2); F.zona(0, [(-.035, 0), (.035, 0), (.035, 1), (-.035, 1)], 1)
def fai_maglione(c, r=True): return corri('maglione', c, lambda: maglione(c), carte_busto(c, .78, 1.58), segni_maglione, r, largo=.1, riposo=lambda V: taglia(c, V, .13, .18, largo=0), facce=(4600, 1300, 380), sim=dict(piega=.8, gravita=.2))
# --- calzoni: da sci (fino allo scarpone) e di cuoio (al ginocchio)
def gamba(c, v, giu=.02): h, g, p = c.o('L_Thigh'), c.o('L_Calf'), c.o('L_Foot'); s = lambda q: np.array([v * abs(q[0]), q[1], q[2]]); return s(h), s(g), s(p)
def carte_gambe(c, y0, su=1.06, taglio=.86):
    k = 1.28; a, b = np.array([0, taglio - .035, 0]), np.array([0, su, 0]); q = np.pi / 2; h = (su - taglio + .035) / k; L = [S.Carta(a, b, .012 + .498 * i, .985 - h, .478, h, (-q * 1.1, q * 1.1), volta=i * np.pi) for i in (0, 1)]
    for i, v in enumerate((1, -1)):
        p, g, f = gamba(c, v); d = (p - f) / (p[1] - f[1]); A, B = f + d * (y0 - f[1]), f + d * (taglio + .035 - f[1]); L.append(S.Carta(A, B, .012 + .498 * i, .012, .478, .985 - h - .024, volta=0))
    return L, lambda C, N: np.where(C[:, 1] < taglio, np.where(C[:, 0] > 0, 2, 3), np.where(C[:, 2] > -.012, 0, 1))
def calzoni(c, fondo=.115, su=1.045, spessa=.014, sci=True):
    G = c.G; D = c.D - spessa - .012 * np.exp(-((G[..., 1] - .60) / .16) ** 2)
    if sci:
        for v in (1, -1):
            p, g, f = gamba(c, v); f = f + [0, 0, .012]; t, r, _, l = segmento(G, p, f + (f - p) * .12); y = G[..., 1]; R = np.interp(y, [.0, .12, .35, .52, .70, .86], [.103, .098, .086, .083, .085, .090]); D = np.minimum(D, np.maximum(r - R, np.maximum(y - .84, .04 - y)))
    from scipy.ndimage import gaussian_filter; D = gaussian_filter(D, 1.1); u, _ = braccio(c, G); dentro = np.minimum(np.minimum(G[..., 1] - fondo, su - G[..., 1]), np.where((np.abs(G[..., 0]) > .235) & (G[..., 1] > .75), -.05, .2))
    V, F = S.guscio(D, dentro, c.da); V, F = S.regola(S.spiana(V, F, 4), F); y = V[:, 1]; return V, F, np.maximum(liscio(su - .06, su - .02, y), 1 - liscio(fondo + .004, fondo + .03, y)), np.where(y > .85, .05, .10) * liscio(su, su - .1, y) if False else np.where(y > .85, .05, .10)
def segni_calzoni(F):
    for i in (2, 3):
        F.cucitura(i, [(.0, 0), (0, 1)], 1.3); F.zip(i, [(.5 if i == 2 else -.5, .97), (.5 if i == 2 else -.5, .62)], 1.) ; F.pezza(i, [(-.32, 0), (.32, 0), (.32, .09), (-.32, .09)], 1.4, 1); F.cucitura(i, [(-1, .335), (1, .335)], .8, False); F.pezza(i, [(-.75, .50), (-.25, .50), (-.25, .70), (-.75, .70)], .9)
    for i in (0, 1): F.pezza(i, [(-1.1, .80), (1.1, .80), (1.1, .97), (-1.1, .97)], 2, 1); F.cucitura(i, [(0, 0), (0, .8)], 1.4)
def fai_calzoni(c, r=True): return corri('calzoni', c, lambda: calzoni(c), carte_gambe(c, .10), segni_calzoni, r, largo=.3, riposo=lambda V: taglia_gambe(c, V, .15), sim=dict(piega=3), facce=(4200, 1200, 360))
def segni_cuoio(F):
    for i in (2, 3): F.cucitura(i, [(0, 0), (0, 1)], 2); F.pezza(i, [(-1.1, .0), (1.1, .0), (1.1, .07), (-1.1, .07)], 1.5, 0); [F.cucitura(i, [(a, .07), (a * 1.1, .30), (a * .7, .42)], 1.2) for a in (-.14, .14)]
    for i in (0, 1): F.pezza(i, [(-1.1, .72), (1.1, .72), (1.1, .97), (-1.1, .97)], 2.2, 0)
    F.pezza(0, [(-.55, .26), (.55, .26), (.62, .74), (-.62, .74)], 2.4, 0); [F.pezza_px(F.p(0, [(s * .5, .60)])[0], 7, 7, 2) for s in (-1, 1)]
def fai_cuoio(c, r=True): return corri('cuoio', c, lambda: calzoni(c, .535, 1.05, .013, False), carte_gambe(c, .50), segni_cuoio, r, largo=.8, facce=(2600, 800, 220), sim=dict(piega=8, passi=16))
# --- dirndl: corpetto, camicetta a palloncino, gonna a pieghe con grembiule
def dirndl(c):
    G = c.G; y, x = G[..., 1], np.abs(G[..., 0]); u, _ = braccio(c, G); man = (x > .19); th = np.arctan2(G[..., 0], G[..., 2] + .005)
    D = c.D - np.where(man, .008 + .038 * np.sin(np.clip((u + .1) / .52, 0, 1) * np.pi) ** .8, .009); r = np.hypot(G[..., 0], (G[..., 2] + .005) * 1.12); giu = np.clip((1.03 - y) / .53, 0, 1); R = .150 + .215 * giu ** .72 + .016 * giu ** .6 * np.cos(th * 26 + 1.5 * np.sin(th * 3)); gon = np.maximum(r - R, np.maximum(y - 1.035, .30 - y)); D = np.where(y < .99, gon, np.minimum(D, gon))
    from scipy.ndimage import gaussian_filter; D = gaussian_filter(D, .8); scollo = 1.43 - .055 * np.exp(-(x / .07) ** 4) * (G[..., 2] > 0) + .05 * liscio(.07, .15, x); dentro = np.minimum(np.where(x > .25, .2, scollo - y), np.where(man, (.405 - u) * .55, .2)); dentro = np.where((y < 1.0), y - .485, dentro)
    V, F = S.guscio(D, dentro, c.da); V, F = S.regola(S.spiana(V, F, 3), F); u, _ = braccio(c, V); y, x = V[:, 1], np.abs(V[:, 0]); m = x > .2; fe = np.where(m & (y > 1.02), np.maximum(liscio(.36, .40, u), .1), liscio(.97, 1.02, y)); return V, F, fe, np.where(m & (y > 1.02), .12, np.where(y < 1.0, .03, .0))
def carte_dirndl(c):
    k = 1.28; q = np.pi / 2; P = lambda y: np.array([0, y, 0.]); L = [S.Carta(P(.96), P(1.5), .012 + .498 * i, .60, .30, .385, (-q * 1.1, q * 1.1), volta=i * np.pi) for i in (0, 1)] + [S.Carta(P(.47), P(1.04), .012 + .498 * i, .012, .478, .57, (-q * 1.1, q * 1.1), volta=i * np.pi) for i in (0, 1)]
    for i, v in enumerate((1, -1)): p, m = bracci(c, v); d = m - p; L.append(S.Carta(p - d * .2, m, .325 + .498 * i, .60, .165, .385, lungo=(0, .56)))
    def scegli(C, N): u = braccio(c, C)[0]; x = np.abs(C[:, 0]); m = (x > .20) & (C[:, 1] > 1.02) & (C[:, 1] < 1.5); d = (C[:, 2] <= 0).astype(int); return np.where(m, np.where(C[:, 0] > 0, 4, 5), np.where(C[:, 1] < 1.0, 2 + d, d))
    return L, scegli
def segni_dirndl(F):
    y = lambda m: (m - .96) / .54; g = lambda m: (m - .47) / .57
    F.zona(2, [(-.52, g(.53)), (.52, g(.53)), (.24, 1.05), (-.24, 1.05)], 1); F.cucitura(2, [(-.52, g(.53)), (-.24, 1)], 1); F.cucitura(2, [(.52, g(.53)), (.24, 1)], 1)
    for i in (0, 1): F.zona(i, [(-1.2, y(1.335)), (-.55, y(1.33)), (0, y(1.29)), (.55, y(1.33)), (1.2, y(1.335)), (1.2, 1.1), (-1.2, 1.1)], 2); F.cucitura(i, [(-1, y(1.335)), (-.55, y(1.33)), (0, y(1.29)), (.55, y(1.33)), (1, y(1.335))], 1.6); [F.cucitura(i, [(s * .35, y(1.02)), (s * .42, y(1.32))], 1.1) for s in (-1, 1)]; F.pezza(i, [(-1.1, y(1.0)), (1.1, y(1.0)), (1.1, y(1.035)), (-1.1, y(1.035))], 2, 1)
    for k in range(5): F.pezza_px(F.p(0, [(0, y(1.06 + .045 * k))])[0], 14, 1.6, 2.2)
    F.cucitura(2, [(-1, g(.525)), (1, g(.525))], 1.2); F.cucitura(3, [(-1, g(.525)), (1, g(.525))], 1.2); [F.zona(i, [(-1.1, -.1), (1.1, -.1), (1.1, 1.1), (-1.1, 1.1)], 2) for i in (4, 5)]
def fai_dirndl(c, r=True): return corri('dirndl', c, lambda: dirndl(c), carte_dirndl(c), segni_dirndl, r, facce=(6200, 1700, 460), sim=dict(passi=9, gravita=.25, piega=4), esagera=1.25)
if __name__ == '__main__':
    c = corpo(); n = sys.argv[1]; r = globals()['fai_' + n](c, 'solo' not in sys.argv); y = {'calzoni': .58, 'cuoio': .8, 'dirndl': .95}.get(n, 1.18); guarda(r, f'{QUI}/capo_{n}.jpg', extra=[(c.P, c.I[((c.P[c.I[:, 0]][:, 1] > 1.5) | (braccio(c, c.P[c.I[:, 0]])[0] > (.45 if n == 'dirndl' else .97)) & (np.abs(c.P[c.I[:, 0]][:, 0]) > .3))], (.5, .42, .38))], viste=[((d, y, 0), a, 2.6, .12, 30) for d in (0, 1.7) for a in (20, 200)]); cv2.imwrite(f'{QUI}/capo_{n}_n.png', (np.hstack([r['img'][..., ::-1], r['masch'][..., ::-1]]) * 255).clip(0, 255).astype(np.uint8))
