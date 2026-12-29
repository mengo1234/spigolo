"""Gli uccelli piccoli e grandi delle montagne, costruiti da zero: nessun modello, foto o disegno preso da altri.
python strumenti/uccelli.py [specie ...]   → public/uccelli/<specie>.dat (gzip) e <specie>.webp

Ogni specie è una scheda di misure vere (public/uccelli/LICENZE.md): sezioni del corpo lungo la schiena, becco, zampe, penne contate una
per una. La maglia è a griglia, quindi i livelli lontani usano gli stessi vertici; le penne sono dipinte una sopra l'altra come tegole.
Il file ha lo stesso formato di strumenti/animali.py, così lo disegna src/animali-disegno.js. Serve solo: numpy pillow.
Assi: +z avanti, y in alto, x di lato, metri veri. L'origine sta fra le anche."""
import gzip, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
QUI = Path(__file__).resolve().parent; FUORI = QUI.parent / 'public' / 'uccelli'
OSSA = ['bacino', 'lombi', 'torace', 'collo1', 'collo2', 'testa', 'mascella', 'orecchioS', 'orecchioD', 'coda1', 'coda2', 'coda3', 'scapolaS', 'omeroS', 'radioS', 'metaAS', 'piedeAS', 'scapolaD', 'omeroD', 'radioD', 'metaAD', 'piedeAD', 'femoreS', 'tibiaS', 'metaPS', 'piedePS', 'femoreD', 'tibiaD', 'metaPD', 'piedePD', 'corna', 'libero']
ID = {n: i for i, n in enumerate(OSSA)}; A3 = lambda v: np.asarray(v, float); L = 1024
ALTRO = np.arange(32)
for n, i in ID.items():
    if n[-1] == 'S': ALTRO[i] = ID[n[:-1] + 'D']
    elif n[-1] == 'D': ALTRO[i] = ID[n[:-1] + 'S']
ALTRO[ID['coda2']], ALTRO[ID['coda3']] = ID['coda3'], ID['coda2']
def liscio(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lin(h): c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def mescola(a, b, t): t = np.asarray(t, float)[..., None]; return a * (1 - t) + b * t
def caso(*k):
    n = np.zeros(np.broadcast(*k).shape, np.int64)
    for q, m in zip(k, (73856093, 19349663, 83492791)): n = n ^ (np.asarray(q).astype(np.int64) * m)
    n &= 0x7fffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0x7fffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.
def rumore(x, y):
    i, j = np.floor(x), np.floor(y); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (caso(i, j) * (1 - f) + caso(i + 1, j) * f) * (1 - g) + (caso(i, j + 1) * (1 - f) + caso(i + 1, j + 1) * f) * g
def curva(P, n):
    """Catmull-Rom su tutte le colonne, n punti in tutto."""
    P = A3(P); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); t = np.linspace(0, len(P) - 1 - 1e-9, n); i = t.astype(int); f = (t - i)[:, None]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)

# ───────── Le tegole di penne: di ogni punto, la penna che si vede e dove cade dentro di lei
def tegole(q, b, passo, lunga=2.5, larga=.74, seme=0):
    """q: metri verso la coda; b: metri di traverso; passo: quanto dista una fila dall'altra lì. Torna s (0 radice, 1 punta), t (−1…1), numero."""
    giri = np.concatenate([np.zeros_like(q[:1]), np.cumsum(np.diff(q, axis=0) / ((passo[1:] + passo[:-1]) / 2), axis=0)], 0) if q.shape[0] > 1 else q / passo
    S = np.ones_like(q); T = np.zeros_like(q); N = np.zeros_like(q); fatto = np.zeros(q.shape, bool); r0 = np.floor(giri)
    for k in range(int(lunga) + 1, -1, -1): # vince la fila più vicina alla testa: copre quelle dietro
        r = r0 - k; w = passo * larga * 1.9; c = np.floor(b / w + .5 * (r % 2) + .5); cb = c - .5 * (r % 2); storta = (caso(r, c, r * 0 + seme) - .5)
        s = (giri - r + .35 * storta) / lunga; t = (b / w - cb) * 2 * (.5 / larga) * .86 + .10 * storta; orlo = np.sqrt(np.clip(1 - np.clip((s - .62) / .38, 0, 1) ** 2, 0, 1)); v = ~fatto & (s >= 0) & (s <= 1) & (np.abs(t) <= orlo)
        S = np.where(v, s, S); T = np.where(v, t / np.maximum(orlo, .2), T); N = np.where(v, r * 131 + c, N); fatto |= v
    return S, T, N
def penna_tinta(col, s, t, n, forza=1., stelo=.10):
    """La luce dentro una penna: scura alla radice sotto la fila prima, stelo, barbe oblique, orlo consumato, ognuna un po' diversa."""
    barbe = .5 + .5 * np.sin((s * 34 - np.abs(t) * 7) * 2.2 + n); k = 1 + forza * ((.34 * liscio(.25, .95, s) - .20) + .05 * (barbe - .5) + .16 * (caso(n, n * 0 + 3) - .5) - stelo * np.exp(-(t / .07) ** 2) - .16 * liscio(.72, 1., np.abs(t)) * liscio(.5, 1, s))
    return col * k[..., None]

def altezza(s, t, forza=1.): return .5 + forza * (.50 * np.clip(s, 0, 1) ** .8 * (1 - .45 * t * t) - .22 + .07 * np.exp(-(t / .09) ** 2) + .025 * np.sin((s * 34 - np.abs(t) * 7) * 2.2))

class Uccello:
    def __init__(u, nome, S): u.nome, u.S = nome, S; u.V, u.N, u.UV, u.W, u.D, u.M, u.P = [], [], [], [], [], [], []; u.F = [[], [], []]; u.n = 0; u.img = np.zeros((L, L, 3)); u.alt = np.full((L, L), .5); u.J = {}; u.celle = 0
    def pesi(u, n, d):
        w = np.zeros((n, 32))
        for k, v in d.items(): w[:, ID[k]] = v
        return w / w.sum(1)[:, None]
    def griglia(u, X, uv, W, mat, verso, salti=((1, 1), (2, 2), (4, 4)), pelo=0., due=True, fuori=None, giro=False):
        """X: righe × colonne × 3. salti: per livello, ogni quante righe e colonne (None: il pezzo sparisce). due: anche lo specchio."""
        a, b = X.shape[:2]; du = np.gradient(X, axis=0); dv = np.gradient(X, axis=1) if not giro else (np.roll(X, -1, 1) - np.roll(X, 1, 1)); N = np.cross(du, dv); l = np.linalg.norm(N, axis=2)
        for r in (0, a - 1): # ai poli la griglia si chiude: vale la riga accanto
            m = l[r] < 1e-12 * 1 + l.max() * 1e-4; N[r][m] = N[1 if r == 0 else a - 2][m]
        N /= np.linalg.norm(N, axis=2)[..., None] + 1e-15; segno = 1. if (N * (fuori if fuori is not None else X - X.mean((0, 1)))).sum() > 0 else -1.; N *= segno; m = np.arange(a * b).reshape(a, b); D = np.broadcast_to(A3(verso), X.shape).reshape(-1, 3)
        for lato in ((1, -1) if due else (1,)):
            sp = A3([lato, 1, 1]); u.V.append(X.reshape(-1, 3) * sp); u.N.append(N.reshape(-1, 3) * sp); u.UV.append(np.asarray(uv).reshape(-1, 2)); u.W.append(W if lato > 0 else W[:, ALTRO]); u.D.append(D * sp); u.M.append(np.full(a * b, mat)); u.P.append(np.broadcast_to(np.asarray(pelo, float).reshape(-1) if np.ndim(pelo) else pelo, a * b))
            for liv, q in enumerate(salti):
                if q is None: continue
                i = sorted(set(range(0, a, q[0])) | {a - 1}); j = sorted(set(range(0, b, q[1])) | {b - 1}) if not giro else list(range(0, b, q[1])) + [0]
                A, B, C, E = m[np.ix_(i[:-1], j[:-1])], m[np.ix_(i[1:], j[:-1])], m[np.ix_(i[:-1], j[1:])], m[np.ix_(i[1:], j[1:])]
                T = np.concatenate([np.stack([A, B, C], -1).reshape(-1, 3), np.stack([C, B, E], -1).reshape(-1, 3)]); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; P = X.reshape(-1, 3)[T]; ar = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); T = T[ar > 1e-13]
                u.F[liv].append((T if segno * lato > 0 else T[:, ::-1]) + u.n)
            u.n += a * b
    def dipingi(u, x, y, C, H=None):
        h, w = C.shape[:2]; u.img[y:y + h, x:x + w] = C
        if H is not None: u.alt[y:y + h, x:x + w] = np.clip(H, 0, 1)
    def uv(u, x, y, w, h, s, t): return np.stack([(x + 1 + s * (w - 2)) / L, (y + 1 + t * (h - 2)) / L], -1)
    # il corpo, dalla radice della coda alla fronte
    def corpo(u):
        S = u.S; P = A3(S['corpo']); nr, nc = 49, 25; q = curva(P, nr); z, y, rx, su, giu = q.T; rx, su, giu = (np.maximum(v, 2e-5) for v in (rx, su, giu)); T = np.stack([np.gradient(y), np.gradient(z)], 1); T /= np.linalg.norm(T, axis=1)[:, None]; alto = np.stack([T[:, 1], -T[:, 0]], 1) # (y, z) del «sopra»
        def punto(i, a): r = np.where(np.cos(a) > 0, su[i], giu[i]); k = np.cos(a) * r; return np.stack([np.sin(a) * rx[i], y[i] + alto[i, 0] * k, z[i] + alto[i, 1] * k], -1)
        a = np.linspace(0, np.pi, nc); I, Aa = np.meshgrid(np.arange(nr), a, indexing='ij'); X = punto(I, Aa); s = np.r_[0, np.cumsum(np.hypot(np.diff(y), np.diff(z)))]; u.s = s; u.lung = s[-1]
        zc, zt = S['collo'][1], S['testa'][1]; wt = liscio(zc + .25 * (zt - zc), zt + .1 * (zt - zc), X[..., 2]).ravel(); wc = liscio(zc - 2. * (zt - zc), zc + .55 * (zt - zc), X[..., 2]).ravel() * (1 - wt); W = u.pesi(nr * nc, dict(bacino=1 - wt - wc + 1e-6, collo1=wc, testa=wt)); u.corpoX = X; u.corpoS = s; u.corpoPunto = punto
        u.punto = lambda zz, aa: (punto(np.full(1, int(np.argmin(np.abs(z - zz)))), np.full(1, aa * np.pi))[0], int(np.argmin(np.abs(z - zz))))
        w, h = 704, 320; st, tt = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h), indexing='ij'); ss = st * s[-1]; circ = np.interp(ss, s, np.pi * (rx + (su + giu) / 2) / 2); Z = np.interp(ss, s, z); passo = np.interp(Z, *zip(*S['passo'])); q_, b_ = (s[-1] - ss)[::-1], (tt * circ)[::-1]; te = [k[::-1] for k in tegole(q_, b_ + passo[::-1] * .7, passo[::-1])]
        i = np.interp(ss, s, np.arange(nr)); X3 = punto(np.clip(np.round(i).astype(int), 0, nr - 1), tt * np.pi); C = S['colore'](u, 'corpo', dict(z=Z, y=X3[..., 1], x=X3[..., 0], a=tt, s=te[0], t=te[1], n=te[2], qs=ss, cs=tt * circ))
        u.dipingi(0, 0, np.clip(C, 0, 1).transpose(1, 0, 2), altezza(te[0], te[1], (passo / passo.max()) ** .5).T); pelo = S['pelo'](X[..., 2], Aa / np.pi) if 'pelo' in S else 0.
        u.griglia(X, u.uv(0, 0, w, h, *np.meshgrid(s / s[-1], a / np.pi, indexing='ij')), W, 0, (0, -.10, -1), salti=((1, 1), (2, 3), (6, 6)), pelo=pelo); u.assi = (z, y, rx, su, giu, alto)
    def appoggia(u, X, ang):
        z, y, rx, su, giu, alto = u.assi; Y = X.copy(); Z_ = X[..., 2]; dentro = liscio(z[0], z[0] + .22 * (z[-1] - z[0]), Z_); a = (.47 - .27 * ang)[None] * np.pi; f = lambda v: np.interp(Z_, z, v); r = np.where(np.cos(a) > 0, f(su), f(giu)); k = (np.abs(ang) ** 2.2)[None] * dentro; sp = (1.03 + .075 * liscio(-.35, -.95, ang))[None]
        for c, v in ((0, np.sin(a) * f(rx) * sp), (1, f(y) + np.cos(a) * r * sp)): Y[..., c] = X[..., c] * (1 - k) + v * k
        return Y
    def macchia(u, x, y, w, h, tinta, grana=.12):
        i, j = np.meshgrid(np.arange(w), np.arange(h), indexing='ij'); g = 1 + grana * (rumore(i / 3., j / 9.) - .5) + grana * (rumore(i / 1.3, j / 2.) - .5); u.dipingi(x, y, (A3(tinta) * g[..., None]).transpose(1, 0, 2)); return lambda s, t: u.uv(x, y, w, h, s, t)
    def tubo(u, R, lati, uv, W, mat, verso, salti, su=(0, 1, 0), pelo=0., due=True, chiusa=True):
        """Tubo: righe x y z, raggio di lato, sopra, sotto."""
        R = A3(R); T = np.gradient(R[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-15; l = np.cross(A3(su), T); l /= np.linalg.norm(l, axis=1)[:, None] + 1e-15; n = np.cross(T, l); a = np.arange(lati) / lati * 2 * np.pi; c, s = np.cos(a), np.sin(a)
        X = R[:, None, :3] + l[:, None] * (s * R[:, 3:4])[..., None] + n[:, None] * (np.where(c > 0, c * R[:, 4:5], c * R[:, 5:6]))[..., None]; u.griglia(X, uv(*np.meshgrid(np.linspace(0, 1, len(R)), np.abs(a / np.pi - 1), indexing='ij')), W, mat, verso, salti, pelo=pelo, giro=True, due=due, fuori=X - R[:, None, :3]); return X
    def becco(u):
        B = u.S['becco']; o = A3(B['da']); g = np.radians(B.get('giu', 0)); av, su = A3([0, -np.sin(g), np.cos(g)]), A3([0, np.cos(g), np.sin(g)])
        for nome, osso, x in (('sopra', 'testa', 0), ('sotto', 'mascella', 64)):
            if nome == 'sotto': B = {**B, 'sotto': [(x_, np.interp(x_, [k[0] for k in B['sopra'][:-2]], [k[1] - k[4] for k in B['sopra'][:-2]]) - .72 * su_, l_, su_, gi_) for x_, _, l_, su_, gi_ in B['sotto']]} # becco chiuso: la mandibola combacia
            q = curva(B[nome], 15 if nome == 'sopra' else 11); R = np.column_stack([o + av * q[:, :1] + su * q[:, 1:2], np.maximum(q[:, 2:], 1e-5)]); i, j = np.meshgrid(np.linspace(0, 1, 64), np.linspace(0, 1, 40), indexing='ij'); u.dipingi(704 + x, 0, np.clip(u.S['colore'](u, nome, dict(s=i, t=j)), 0, 1).transpose(1, 0, 2)); u.tubo(R, 14, lambda s, t, x=x: u.uv(704 + x, 0, 64, 40, s, t), u.pesi(len(R) * 14, {osso: 1}), 3, av, ((1, 1), (2, 2), (4, 4)), due=False)
        u.J.update(mascella=o + su * B['sotto'][0][1] - av * .4 * B['sopra'][-1][0] * 0, muso=o + av * B['sopra'][-1][0] + su * B['sopra'][-1][1])
    def occhi(u):
        z, a, r = u.S['occhio']; p, i = u.punto(z, a); g = A3(u.S.get('sguardo', (.93, .06, .36))); g /= np.linalg.norm(g); c = p - g * r * .42; la = np.cross((0, 1, 0), g); la /= np.linalg.norm(la); up = np.cross(g, la); t, f = np.meshgrid(np.linspace(1e-4, np.pi * .62, 9), np.arange(16) / 16 * 2 * np.pi, indexing='ij'); giro = lambda R, rr, t: c + g * (np.cos(t) * rr)[..., None] + la * (np.sin(t) * np.cos(f_) * rr)[..., None] + up * (np.sin(t) * np.sin(f_) * rr)[..., None]
        f_ = f; X = giro(None, np.full_like(t, r), t); nero = u.macchia(832, 0, 16, 16, u.S['iride']); u.griglia(X, nero(t / np.pi, f / 7), u.pesi(t.size, dict(testa=1)), 4, g, ((1, 1), (2, 2), (4, 4)), giro=True, fuori=X - c)
        t, f_ = np.meshgrid(np.array([.80, .86, .98, 1.12, 1.35]), np.arange(16) / 16 * 2 * np.pi, indexing='ij'); rr = np.broadcast_to(np.array([1.00, 1.15, 1.24, 1.16, .90])[:, None] * r, t.shape); X = giro(None, rr, t); u.griglia(X, u.macchia(848, 0, 16, 16, u.S['palpebra'])(t / 2, f_ / 7), u.pesi(t.size, dict(testa=1)), 9, (0, 0, -1), ((1, 1), (2, 2), None), giro=True, fuori=X - c); u.sguardo = g
    # le penne lunghe: ognuna ha la sua striscia dipinta, sopra e sotto
    def penna(u, r, d, lunga, larga, W, chi, k, su=(0, 1, 0), dita=0., cade=.02, asim=.5, sp=None, mat=11, due=True, salti=((1, 1), (3, 1), (11, 1)), lira=0.):
        r, d = A3(r), A3(d) / np.linalg.norm(d); l = np.cross(A3(su), d); l /= np.linalg.norm(l); n = np.cross(d, l); s = np.linspace(0, 1, 12) ** .86; sp = sp or .0011 * u.S['scala']
        g = larga * (.42 + .58 * np.sin(np.minimum(1, s / .4) * np.pi / 2)) * (1 - dita * liscio(.40, .60, s)) * np.sqrt(np.clip(1 - np.clip((s - u.S.get('punta', .80)) / (1 - u.S.get('punta', .80)), 0, 1) ** 2, .012, 1))
        x = u.striscia; u.striscia += 1; col, riga = x % 36, x // 36; X0, Y0 = col * 28, 372 + riga * 200; ii, jj = np.meshgrid(np.linspace(0, 1, 200), np.linspace(-1, 1, 14), indexing='ij')
        for f, sg in ((0, 1), (1, -1)):
            C = u.S['colore'](u, chi, dict(s=ii, t=jj, k=k, sotto=f == 1)); orlo = 1 - .38 * liscio(.55, .95, np.abs(jj)) * liscio(1.2, .5, ii * .5); u.dipingi(X0 + f * 14, Y0, np.clip(C * orlo[..., None], 0, 1), .5 + .42 * (1 - np.abs(jj)) ** .8 - .2 + .10 * np.exp(-(jj / .14) ** 2)); q = np.array([-1., 0, 1]); X = r + d * (lunga * s)[:, None, None] + l * (g[:, None] * np.where(q < 0, q * asim, q * (1 - asim)))[..., None] + n * (sg * sp * (1 - .7 * s)[:, None] * (1 + .9 * (q == 0)) - cade * lunga * (s ** 2)[:, None] - .06 * g[:, None] * np.abs(q))[..., None] + (A3([1., 0, 0]) * (lira * lunga * s ** 2.6)[:, None] + d * (-.42 * abs(lira) * lunga * s ** 4)[:, None])[:, None]
            jt, it = np.meshgrid((q + 1) / 2, s); u.griglia(X, np.stack([(X0 + f * 14 + 1.5 + jt * 11) / L, (Y0 + 1 + it * 198) / L], -1), W(X.reshape(-1, 3)), mat, d, salti, fuori=np.broadcast_to(n * sg, X.shape), due=due)
    def ali(u):
        A = u.S['ala']; sp, go, po, pu = (A3(A[k]) for k in ('spalla', 'gomito', 'polso', 'punta')); u.striscia = 0; e = 1e-6; k_ = u.S['scala']; largo = A['lunghe'][0]
        def W(X, solo=None): x = np.abs(X[:, 0]); return x
        def mano(X, g, i): p = np.repeat(liscio(.12, .95, np.linspace(0, 1, 12) ** .86), 3) * (1 - .6 * i / 9); return u.pesi(len(X), dict(radioS=(1 - g) * (1 - p) + e, orecchioS=(1 - g) * p + e, omeroS=g + e))
        n = A['primarie']
        for i in range(n):
            t = i / (n - 1); r = pu + (po - pu) * t ** .9 + [0, -.0011 * i * k_, 0]; a = np.radians(A['ventaglio'][0] + (A['ventaglio'][1] - A['ventaglio'][0]) * t ** .85); Lu = np.interp(t, np.linspace(0, 1, len(A['lunghe'])), A['lunghe']); g = .35 * max(0, t - .7) / .3
            u.penna(r, (np.cos(a), .03 * (1 - t), -np.sin(a)), Lu, A['larga'], lambda X, g=g, i=i: mano(X, g, i), 'primaria', i, dita=A.get('ditaQuanto', .4) * (i < A['dita']), cade=-.045 * (1 - t), asim=.30 + .18 * t)
        n = A['secondarie']
        for i in range(n):
            t = (i + .6) / n; q = po + (go - po) * min(1, t / .58) if t < .58 else go + (sp - go) * (t - .58) / .42 * .94; a = np.radians(np.interp(t, [0, .3, 1], [A['ventaglio'][1] + 3, 92, 96])); Lu = A['corte'] * np.interp(t, [0, .5, .85, 1], [1., .98, .92, .70]); g = max(0, .5 - t * 4); h = liscio(.50, .80, t)
            u.penna(q + [0, -.0011 * (A['primarie'] + i * .6) * k_, 0], (np.cos(a), -.03, -np.sin(a)), Lu, A['larga'] * A.get('secLarga', 1.15), lambda X, g=g, h=h: u.pesi(len(X), dict(radioS=g + e, omeroS=max(0, 1 - g - h) + e, scapolaS=h + e)), 'secondaria', i, asim=.42)
        # le copritrici: l'ala piena, spessa davanti
        ns, nc = 25, 9; av = A['patagio']; bordo = curva([sp + [-.4 * sp[0], 0, .02 * k_], sp * .5 + go * .5 + [0, 0, av], po * .75 + go * .25 + [0, 0, av * .42], po + [0, 0, .016 * k_], po * .4 + pu * .6 + [0, 0, .010 * k_], pu + [.03 * k_, 0, 0]], ns); t = np.linspace(0, 1, ns); xx = bordo[:, 0]; tx = (xx - xx[0]) / (xx[-1] - xx[0]); tp = (po[0] - xx[0]) / (xx[-1] - xx[0]); Lc = A['copre'] * np.interp(tx, [0, .5 * tp, tp, tp + .5 * (1 - tp), 1], [.98, 1., .90, .52, .10]); a = np.radians(np.interp(tx, [0, tp, 1], [95, 90, A['ventaglio'][0] + 34])); d = np.stack([np.cos(a), 0 * a, -np.sin(a)], 1); s = np.linspace(0, 1, nc) ** 1.25; spes = A['spesso'] * np.interp(tx, [0, .5, 1], [1., .62, .14])
        for f, sg in ((0, 1), (1, -1)):
            pr = spes[:, None] * 2.6 * np.sqrt(s + 1e-9) * (1 - s) ** 1.1; X = bordo[:, None] + d[:, None] * (Lc[:, None] * s)[..., None]; X[..., 1] += sg * (pr * (.62 if f == 0 else .36) + .0010 * k_) + .10 * Lc[:, None] * s * (1 - s) + .0008 * k_
            wx = X[..., 0].ravel(); g = liscio(go[0] - .12 * largo, go[0] + .2 * largo, wx); h = liscio(po[0] - .10 * largo, po[0] + .15 * largo, wx); W_ = u.pesi(ns * nc, dict(scapolaS=1 - g + e, omeroS=g * (1 - h) + e, radioS=h * g + e)); w, hh = 448, 100; ii, jj = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, hh), indexing='ij'); lx = xx[-1] - xx[0]; q_ = jj * np.interp(ii, t, Lc); b_ = ii * lx; pas = np.interp(jj, [0, .4, .75, 1], [.35, .55, .95, 1.15]) * A['passo']; te = [k.T for k in tegole(q_.T, b_.T, pas.T, seme=f)]
            C = u.S['colore'](u, 'copritrici', dict(s=te[0], t=te[1], n=te[2], i=ii, j=jj, sotto=f == 1)); X0 = f * 450; u.dipingi(X0, 780, np.clip(C, 0, 1).transpose(1, 0, 2), altezza(te[0], te[1], .8).T); u.griglia(X, u.uv(X0, 780, w, hh, *np.meshgrid(t, s, indexing='ij')), W_, 11, d[:, None], ((1, 1), (3, 2), (6, 8)), fuori=np.broadcast_to(A3([0, sg, 0]), X.shape))
        # l'ala chiusa: un guscio sul fianco che segue il corpo, con le copritrici davanti e le remiganti che si allungano dietro
        C_ = A['chiusa']; q = curva(C_['linea'], 25); ang = np.linspace(-1, 1, 11); X = np.stack([np.stack([p[0] + np.cos(b * np.pi / 2) ** .7 * p[3], p[1] + np.sin(b * np.pi / 2) * p[4], p[2] + p[4] * .30 * b], -1) for p in q for b in ang]).reshape(25, 11, 3); X = u.appoggia(X, ang); w, hh = 448, 140; ii, jj = np.meshgrid(np.linspace(0, 1, w), np.linspace(-1, 1, hh), indexing='ij'); Lq = abs(q[-1][2] - q[0][2]); la = np.interp(ii, np.linspace(0, 1, 25), q[:, 4]); b_ = jj * la + ii * Lq * .10; pas = np.interp(ii, [0, .28, .42, .6, 1], [.38, .62, 1.3, 2.2, 2.6]) * A['passo']; te = tegole(ii * Lq, b_, pas, larga=np.interp(ii, [0, .35, .6, 1], [.74, .70, .34, .24]))
        u.dipingi(0, 882, np.clip(u.S['colore'](u, 'chiusa', dict(s=te[0], t=te[1], n=te[2], i=ii, j=jj)), 0, 1).transpose(1, 0, 2), altezza(te[0], te[1]).T); u.alaChiusa = X; labbro = X[:, :1] * [.86, 1, 1] + [0, .010 * k_, 0]; Xl = np.concatenate([labbro, X], 1); al = np.r_[-1., ang]; u.griglia(Xl, u.uv(0, 882, w, hh, *np.meshgrid(np.linspace(0, 1, 25), (al + 1) / 2, indexing='ij')), u.pesi(300, dict(metaAS=1)), 11, (0, -.06, -1), ((1, 1), (3, 2), (6, 5)), fuori=np.broadcast_to(A3([1., 0, 0]), Xl.shape)); r = A3(q[-9][:3])
        for i in range(C_['quante']): u.penna(r + [.003 * k_ - .0014 * i * k_, (.014 - .006 * i) * k_, .012 * i * k_], (-.075, C_.get('scende', -.05) - .010 * i, -1), C_['punte'] * (1 - .075 * i), A['larga'] * .74, lambda X: u.pesi(len(X), dict(metaAS=1)), 'punta', i, su=(1, .35, 0), asim=.4, cade=.0, salti=((1, 1), (3, 1), None if i else (11, 1)))
        u.J.update(orecchioS=pu, scapolaS=sp, omeroS=go, radioS=po, metaAS=sp, puntaAS=pu + [largo * np.cos(np.radians(A['ventaglio'][0])), 0, 0])
    def coda(u):
        C = u.S['coda']; r0 = A3(C['radice']); n = C['quante'] // 2
        for i in range(n): # dal centro in fuori; l'altra metà è lo specchio
            t = (i + .5) / n; a = np.radians(C['apre']) * t; Lu = np.interp(t, np.linspace(0, 1, len(C['lunghe'])), C['lunghe']); u.penna(r0 + [t * C['stretta'], -.0013 * i * u.S['scala'], 0], (np.sin(a), -.04 - .05 * t - C.get('giu', 0.) * t ** 1.5, -np.cos(a)), Lu, C['larga'], lambda X, t=t: u.pesi(len(X), dict(coda1=1 - t + 1e-6, coda2=t + 1e-6)), 'timoniera', i, asim=.48 - .14 * t, cade=C.get('cade', .02), su=((.30 + C.get('rotola', 0.)) * t, 1, 0), lira=np.interp(i, np.arange(len(C['lira'])), C['lira']) if 'lira' in C else 0.)
        for i, (x, y, Lu) in enumerate(C.get('sottocoda', [])): u.penna(r0 + [x, y, .030], (.10 + 2.2 * x, -.10, -1), Lu, Lu * .42, lambda X: u.pesi(len(X), dict(coda1=1)), 'sottocoda', i, su=(1.2 * x / .03, 1, 0), cade=-.06, salti=((1, 1), (3, 1), None)) # le piume bianche sotto la coda
        assert u.striscia <= 72, u.striscia
        u.J.update({k: r0 for k in ('coda1', 'coda2', 'coda3')}, codaF=r0 + [0, 0, -C['lunghe'][0]])
    def zampe(u):
        Z = u.S['zampa']; a, g, p = (A3(Z[k]) for k in ('anca', 'garretto', 'piede')); G = Z['grossa']; calze = Z.get('calze', False); u.J.update(femoreS=a, tibiaS=g, piedePS=p, metaPS=p + [0, 0, Z['dita'][1] * .45], piedeAS=p + [0, 0, -Z['dita'][3] * .45])
        w, h = 200, 60; ii, jj = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h), indexing='ij'); te = tegole(ii * .06 * u.S['scala'] * 2, jj * G * 3, np.full_like(ii, G * .30)); u.dipingi(864, 0, np.clip(u.S['colore'](u, 'coscia', dict(s=te[0], t=te[1], n=te[2], i=ii, j=jj)), 0, 1).transpose(1, 0, 2)[:, :160]); cu = lambda s, t: u.uv(864, 0, 160, h, s, t)
        R = curva([[*(a + [0, G * .5, .1 * G]), G * .7, G, G], [*(a * .62 + g * .38), G, G * 1.15, G * 1.1], [*(a * .22 + g * .78), G * .55, G * .6, G * .6], [*(g + (p - g) * (.12 if calze else 0.)), *(A3([1.5, 1.6, 1.6]) * Z['tarso'] * (2.15 if calze else 1.))]], 9); u.coscia = u.tubo(R, 10, cu, u.pesi(90, dict(femoreS=1)), 0, g - a, ((1, 1), (2, 2), (4, 3)), su=(0, 0, 1), pelo=u.S.get('peloCosce', 0.))
        sq = u.macchia(704, 44, 150, 60, (1, 1, 1)); ii, jj = np.meshgrid(np.arange(150), np.arange(60), indexing='ij'); u.dipingi(704, 44, (A3(u.S['pelle']) * (1 + .5 * (np.abs(((ii / 7.5) % 1) - .5) - .28) + .25 * (rumore(ii / 4., jj / 4.) - .5))[..., None]).transpose(1, 0, 2)); T = Z['tarso']; gr = 2.1 if calze else 1.; ma = 0 if calze else 12; muv = cu if calze else sq; pl = .75 if calze else 0.
        R = curva([[*(g + [0, 0, T * .3]), T * 1.35 * gr, T * 1.4 * gr, T * 1.4 * gr], [*(g * .5 + p * .5), T * gr, T * 1.1 * gr, T * 1.1 * gr], [*(p + [0, T * .5, 0]), T * 1.2 * gr, T * 1.2 * gr, T * 1.2 * gr]], 6); u.tubo(R, 8, muv, u.pesi(48, dict(tibiaS=1)), ma, p - g, ((1, 1), (2, 2), (5, 3)), su=(0, 0, 1), pelo=pl)
        gd = Z.get('ditaGrosse', 1.); dp = Z.get('piumato', False)
        for i, (ang, Ld) in enumerate(zip(Z.get('angoli', (-30, 0, 30, 180)), Z['dita'])): # tre dita avanti e una dietro (il picchio due e due); la metà in punta ha un osso suo, che stringe il ramo
            v = A3([np.sin(np.radians(ang)), 0, np.cos(np.radians(ang))]); t = np.linspace(0, 1, 8); rr = T * .82 * gd * (1 - .32 * t) * (1 + .13 * np.cos(t * 6 * np.pi)); R = np.column_stack([p + v * (t * Ld)[:, None] + A3([0, 1, 0]) * (rr * .9 + .25 * T * np.sin(t * np.pi))[:, None], rr, rr, rr * .9]); b = np.repeat(liscio(.38, .58, t), 7); osso = 'piedeAS' if abs(ang) > 90 else 'metaPS'
            u.tubo(R, 7, cu if dp else sq, u.pesi(56, {'piedePS': 1 - b + 1e-6, osso: b + 1e-6}), 0 if dp else 12, v, ((1, 1), (3, 2), (7, 3)), pelo=.9 if dp else 0.); e = R[-1, :3]; Lg = Z['artiglio'] * (1.2 if i == 3 else 1); r1 = rr[-1]; R = curva([[*(e - v * r1), r1 * .62, r1 * .7, r1 * .6], [*(e + v * Lg * .5 + [0, r1 * .35, 0]), r1 * .42, r1 * .5, r1 * .4], [*(e + v * Lg + [0, -r1 * .8, 0]), r1 * .06, r1 * .08, r1 * .06]], 6); u.tubo(R, 6, lambda s, t: u.uv(864, 62, 24, 16, s, t), u.pesi(36, {osso: 1}), 3, v, ((1, 1), (2, 2), None))
        u.macchia(864, 62, 24, 16, u.S.get('artigli', (.02, .018, .017)))
    # ───── Le piume che si staccano: petto, collo, dorso, spalla, calzoni. Ognuna è una linguetta con la sua penna dipinta
    def cella(u, parte, **d):
        n = u.celle; u.celle += 1; assert n < 80; x, y = 454 + n % 20 * 28, 884 + n // 20 * 34; s, t = np.meshgrid(np.linspace(0, 1, 34), np.linspace(-1, 1, 28), indexing='ij'); k = {q: np.full_like(s, v) for q, v in d.items() if q != 'sotto'}
        C = u.S['colore'](u, parte, dict(s=.12 + .88 * s, t=t, n=np.full_like(s, n * 7 + 3), **k)); o = (.62 + .38 * liscio(0, .5, s)) * (1 - .34 * liscio(.55, 1, np.maximum(np.abs(t), 1.08 * s - .06)) + .10 * np.exp(-((np.abs(t) - .5) / .2) ** 2)); u.dipingi(x, y, np.clip(C * o[..., None], 0, 1), altezza(s, t)); return x, y
    def linguetta(u, X, i, j, di, dj, alza, cella, W, base, mat=0, su=.0, storta=0.):
        """Una piuma stesa sulla griglia X dal punto (i, j), lunga di righe e larga dj colonne: segue la superficie e alza la punta."""
        s = A3([0, .4, .75, 1]); q = A3([-1., 0, 1]); pr = A3([.62, 1., .80, .16]); I = np.clip(i + di * s, 0, X.shape[0] - 1.001)[:, None] + 0 * q; J = np.clip(j + dj * pr[:, None] * q + storta * s[:, None], 0, X.shape[1] - 1.001); a, b = I.astype(int), J.astype(int); f, g = (I - a)[..., None], (J - b)[..., None]
        P = (X[a, b] * (1 - f) + X[a + 1, b] * f) * (1 - g) + (X[a, b + 1] * (1 - f) + X[a + 1, b + 1] * f) * g; T = P[-1, 1] - P[0, 1]; lu = np.linalg.norm(T) + 1e-9; B = P[1, 2] - P[1, 0]; N = np.cross(T, B); N /= np.linalg.norm(N) + 1e-15; c = X.mean(1)[a[0, 1]]; N *= 1. if (N * (P[1, 1] - c)).sum() > 0 else -1.
        P = P + N * (base + alza * lu * s ** 1.6 + .10 * lu * s)[:, None, None] - N * (.10 * np.linalg.norm(B) * q ** 2)[None, :, None]; x, y = cella; tt, ss = np.meshgrid((q + 1) / 2, s); uv = np.stack([(x + 2 + tt * 24) / L, (y + 1.5 + ss * 31) / L], -1); u.griglia(P, uv, W(P.reshape(-1, 3)), mat, T / lu, ((1, 1), (3, 1), None), fuori=np.broadcast_to(N, P.shape))
    def piume(u):
        S = u.S; r = np.random.default_rng(5); X = u.corpoX; nr, nc = X.shape[:2]; z = u.assi[0]; zc, zt = S['collo'][1], S['testa'][1]; spalla = S['ala']['spalla'][2]; fine = zt + .25 * (S['occhio'][0] - zt); inizio = z[0] + .16 * (z[-1] - z[0]); arr = S.get('arruffa', lambda z, a: 0.); k_ = S['scala']
        W = lambda P: (lambda wt, wc: u.pesi(len(P), dict(bacino=1 - wt - wc + 1e-6, collo1=wc, testa=wt)))(*(lambda wt: (wt, liscio(zc - 2. * (zt - zc), zc + .55 * (zt - zc), P[:, 2]) * (1 - wt)))(liscio(zc + .25 * (zt - zc), zt + .1 * (zt - zc), P[:, 2])))
        zb, ab = np.linspace(inizio, fine, 12), (.08, .36, .64, .90); celle = [[u.cella('corpo', z=q, a=a, x=u.corpoPunto(np.array([int(np.argmin(np.abs(z - q)))]), np.array([a * np.pi]))[0][0], y=u.corpoPunto(np.array([int(np.argmin(np.abs(z - q)))]), np.array([a * np.pi]))[0][1], qs=0., cs=0.) for a in ab] for q in zb]
        q, fila = inizio, 0; n = 0
        while q < fine:
            p = np.interp(q, *zip(*S['passo'])); i = float(np.interp(q, z, np.arange(nr))); m = int(i); giro = u.assi[2][m] * .5 * np.pi + (u.assi[3][m] + u.assi[4][m]) * .25 * np.pi; largo = p * S.get('piumaLarga', 1.15); cols = max(3, int(giro / (largo * 1.75))); dz = max(1e-5, z[min(nr - 1, m + 1)] - z[m])
            for c in range(cols + 1):
                a = (c + .5 * (fila % 2) + .3 * (r.random() - .5)) / cols
                if a > 1.02 or (q < spalla * 1.05 and .17 < a < .76): continue
                a = np.clip(a, .02, .98); ar = arr(q, a); u.linguetta(X, i, a * (nc - 1), -p * 2.7 * (1 + .22 * ar) / dz, largo / giro * (nc - 1) * (1 - .25 * ar), .05 + .06 * r.random() + ar * (.05 + .17 * r.random()), celle[int(np.argmin(np.abs(zb - q)))][int(np.argmin(np.abs(A3(ab) - a)))], W, .0006 * k_, storta=ar * (r.random() - .5) * 1.0); n += 1
            q += p * 1.55; fila += 1
        X = u.alaChiusa; W = lambda P: u.pesi(len(P), dict(metaAS=1)); celle = [[u.cella('chiusa', i=i, j=j) for j in (-.62, 0., .62)] for i in np.linspace(.12, .86, 7)]; Lq = np.linalg.norm(X[-1, 5] - X[0, 5]); t, fila = .06, 0; pas = S['ala']['passo'] / Lq
        while t < .80:
            p = pas * np.interp(t, [0, .3, .45, .8], [.9, 1.2, 1.9, 2.3]); m = X[int(t * 24)]; giro = np.linalg.norm(np.diff(m, axis=0), axis=1).sum(); largo = p * Lq * np.interp(t, [0, .4, .8], [.95, .85, .55]); cols = max(3, int(giro / (largo * 1.8)))
            for c in range(cols + 1):
                b = -.90 + 1.8 * (c + .5 * (fila % 2) + .2 * (r.random() - .5)) / cols
                if b < .93 and (t < .22 or abs(b) < .72): u.linguetta(X, t * 24, (b + 1) * 5, p * np.interp(t, [0, .4, .8], [2.4, 3., 3.4]) * 24, largo / giro * 10, (.03 + .04 * r.random()) * (1 - .9 * liscio(.30, .62, t)), celle[int(np.argmin(np.abs(np.linspace(.12, .86, 7) - t - p)))][int(np.clip(round((b + .62) / .62), 0, 2))], W, .0010 * k_, mat=11); n += 1
            t += p * 1.5; fila += 1
        X = np.concatenate([u.coscia, u.coscia[:, :1]], 1); W = lambda P: u.pesi(len(P), dict(femoreS=1)); ce = [u.cella('coscia', i=i, j=.5) for i in (.2, .6)]; cal = S['zampa'].get('calze', False); righe = 5 if cal else 3
        for f in range(righe):
            for c in range(6): u.linguetta(X, .8 + f * 5.6 / righe, (c + .5 * (f % 2)) * 10 / 6 % 10, 3.4, .95, (.16 if cal else .05) + .12 * r.random() * cal, ce[f > righe / 2], W, .0004 * k_); n += 1
        u.quante = n
    def cresta(u):
        for k, (z, a, L_, g, x) in enumerate(u.S.get('cresta', [])):
            p, _ = u.punto(z, a); d = A3([x, np.sin(np.radians(g)), -np.cos(np.radians(g))]); u.penna(p, d, L_, L_ * u.S.get('crestaLarga', .30), lambda X: u.pesi(len(X), dict(corna=1)), 'cresta', k, su=(.35, .3, 1) if u.S.get('crestaLarga') else (0, 1, .3), cade=.12 if u.S.get('crestaLarga') else .02, sp=.0004, salti=((1, 1), (3, 1), (11, 1)))
        u.J['corna'] = u.punto(*u.S['cresta'][0][:2])[0] * [0, 1, 1] if u.S.get('cresta') else A3([0, *u.S['testa']])
    def caruncola(u):
        """Il sopracciglio rosso del forcello: un rilievo vero sopra l'occhio, a grani."""
        zo, ao = u.S['occhio'][:2]; Lz, su, r = u.S['caruncola']; t = np.linspace(-1, 1, 12); ws = np.sqrt(np.clip(1 - t ** 2, .004, 1)); P = A3([u.punto(zo + q * Lz, ao - su + .05 * q * q)[0] for q in t]); X0, Y0, w, h = 908, 62, 40, 16; assert not u.img[Y0:Y0 + h, X0:X0 + w].any(); i, j = np.meshgrid(np.arange(w), np.arange(h), indexing='ij'); u.dipingi(X0, Y0, (A3((.62, .020, .012)) * (.62 + .75 * rumore(i / 1.6, j / 1.6))[..., None]).transpose(1, 0, 2), rumore(i / 1.6, j / 1.6).T)
        rr = r * ws * (1 + .16 * np.sin(np.arange(12) * 2.4)); u.tubo(np.column_stack([P, rr * .55, rr, rr]), 8, lambda s, t: u.uv(X0, Y0, w, h, s, t), u.pesi(96, dict(testa=1)), 0, (0, 0, 1), ((1, 1), (2, 2), (4, 3)))
    def fai(u):
        S = u.S; u.corpo(); u.J.update(bacino=A3([0, 0, 0]), lombi=A3([0, 0, 0]), torace=A3([0, 0, 0]), collo1=A3([0, *S['collo']]), collo2=A3([0, *S['collo']]), testa=A3([0, *S['testa']]), orecchioS=A3([0, *S['testa']]), orecchioD=A3([0, *S['testa']]))
        u.becco(); u.occhi(); u.ali(); u.coda(); u.cresta(); u.zampe(); u.piume(); 'caruncola' in S and u.caruncola()
        for k in [k for k in u.J if k[-1] == 'S']: u.J[k[:-1] + 'D'] = u.J[k] * [-1, 1, 1]
        u.scrivi(); return u
    def scrivi(u):
        V, N, uv, W, D, M, P = (np.concatenate(k) for k in (u.V, u.N, u.UV, u.W, u.D, u.M, u.P)); D = D / (np.linalg.norm(D, axis=1)[:, None] + 1e-12); lod = [np.concatenate(f) for f in u.F]; lo, hi = V.min(0), V.max(0); scala = (hi - lo).max(); o = np.argsort(-W, 1, kind='stable')[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1)[:, None]; q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1)
        ordine = np.full(len(V), -1); n = 0
        for F in lod[::-1]:
            for i in F.ravel():
                if ordine[i] < 0: ordine[i] = n; n += 1
        inv = np.argsort(ordine)[(ordine < 0).sum():]; lod = [ordine[F] for F in lod]; assert n < 65536; b8 = lambda a: np.clip(np.round(a * 127), -127, 127).astype(np.int8)
        parti = [np.round((V[inv] - lo) / scala * 65535).astype('<u2'), np.round(np.clip(uv[inv], 0, 1) * 65535).astype('<u2'), b8(N[inv]), b8(D[inv]), np.round(np.clip(P[inv], 0, 1) * 255).astype(np.uint8), M[inv].astype(np.uint8), o[inv].astype(np.uint8), q[inv].astype(np.uint8)] + [F.astype('<u2') for F in lod]
        testa = dict(nome=u.nome, da=[round(float(v), 6) for v in lo], scala=round(float(scala), 7), n=int(n), lod=[len(F) for F in lod], pelo=u.S.get('lungoPelo', .001), giunti={k: [round(float(x), 5) for x in v] for k, v in u.J.items()}, uccello=True, finito=True, iride=[round(float(v), 4) for v in u.S['iride']], pupilla=1, brina=u.S.get('brina', 0), ruvido=u.S.get('ruvido', .92), fitto=u.S.get('fitto', 9), lodGusci=1, rilievo=round(max(k[1] for k in u.S['passo']) * u.S.get('rilievo', .20), 6), lustro=u.S.get('lustro', (0, 0, 0)), opaco=u.S.get('opaco', .6))
        j = json.dumps(testa, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); c = b''
        for a in parti: b = np.ascontiguousarray(a).tobytes(); c += b + b'\0' * (-len(b) % 4)
        FUORI.mkdir(parents=True, exist_ok=True); (FUORI / f'{u.nome}.dat').write_bytes(gzip.compress(struct.pack('<I', len(j)) + j + c, 9, mtime=0)); im = np.clip(u.img, 0, 1); im = np.where(im <= .0031308, im * 12.92, 1.055 * np.maximum(im, 1e-9) ** (1 / 2.4) - .055); Image.fromarray(np.dstack([(im * 255 + .5), (.35 + .65 * u.alt) * 255]).astype(np.uint8), 'RGBA').save(FUORI / f'{u.nome}.webp', quality=92, alpha_quality=88, method=6, exact=True)
        print(f"{u.nome}: {u.quante} piume staccate, {n} vertici, triangoli {testa['lod']}, lungo {np.ptp(V[:, 2]):.3f}, apertura {np.ptp(V[:, 0]):.3f}, alto {V[:, 1].max() - V[:, 1].min():.3f}, {(FUORI / (u.nome + '.dat')).stat().st_size // 1024}+{(FUORI / (u.nome + '.webp')).stat().st_size // 1024} kB")

if __name__ == '__main__':
    sys.path.insert(0, str(QUI)); from uccelli_specie import SPECIE
    for n in sys.argv[1:] or SPECIE: Uccello(n, SPECIE[n]).fai()
