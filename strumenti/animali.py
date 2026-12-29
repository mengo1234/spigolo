"""Scolpisce gli animali di Spigolo da zero: nessun modello scaricato.
python3 strumenti/animali.py [specie ...]   → public/animali/<specie>.dat (gzip) e <specie>.webp

Ogni animale è una scheda di misure (animali_forme.py): profilo di schiena e pancia, collo, testa, articolazioni, corna, colori del pelo.
Qui le misure diventano muscoli morbidi fusi insieme (un campo di distanze), poi una maglia, uno scheletro con i pesi, il verso e la
lunghezza del pelo punto per punto, una texture dipinta seguendo il verso del pelo, e tre livelli di dettaglio sugli stessi vertici.
Serve: numpy scipy scikit-image fast-simplification meshoptimizer xatlas pillow
Assi: +z avanti, y in alto, x di lato. La forma è simmetrica: si scolpisce mezzo animale."""
import gzip, json, os, struct, sys, time
from pathlib import Path
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage import measure
import fast_simplification, meshoptimizer, xatlas
from PIL import Image

import ctypes; from meshoptimizer._loader import lib as _lib # la libreria non dichiara i tipi di questa funzione
_lib.meshopt_simplifyWithAttributes.argtypes = [ctypes.POINTER(ctypes.c_uint)] * 2 + [ctypes.c_size_t, ctypes.POINTER(ctypes.c_float), ctypes.c_size_t, ctypes.c_size_t, ctypes.POINTER(ctypes.c_float), ctypes.c_size_t, ctypes.POINTER(ctypes.c_float), ctypes.c_size_t, ctypes.POINTER(ctypes.c_ubyte), ctypes.c_size_t, ctypes.c_float, ctypes.c_uint, ctypes.POINTER(ctypes.c_float)]
_lib.meshopt_simplifyWithAttributes.restype = ctypes.c_size_t
QUI = Path(__file__).resolve().parent
FUORI = QUI.parent / 'public' / 'animali'
OSSA = ['bacino', 'lombi', 'torace', 'collo1', 'collo2', 'testa', 'mascella', 'orecchioS', 'orecchioD', 'coda1', 'coda2', 'coda3',
        'scapolaS', 'omeroS', 'radioS', 'metaAS', 'piedeAS', 'scapolaD', 'omeroD', 'radioD', 'metaAD', 'piedeAD',
        'femoreS', 'tibiaS', 'metaPS', 'piedePS', 'femoreD', 'tibiaD', 'metaPD', 'piedePD', 'corna', 'libero']
ID = {n: i for i, n in enumerate(OSSA)}
A3 = lambda v: np.asarray(v, float)

# ───────── Rumore
def _h(i, j, k):
    n = (i * 73856093 ^ j * 19349663 ^ k * 83492791) & 0x7fffffff
    n = (n ^ (n >> 13)) * 1274126177 & 0x7fffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0
def rumore(p):
    """0–1, liscio, passo 1."""
    q = np.floor(p).astype(np.int64); f = p - q; f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
                s = s + w * _h(q[:, 0] + a, q[:, 1] + b, q[:, 2] + c)
    return s
def nuvole(p, ott=3): 
    s, a, t = 0, .5, 0
    for o in range(ott): s = s + a * rumore(p * 2 ** o + 17.3 * o); t += a; a *= .5
    return s / t
def liscio(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mescola(a, b, t): t = np.asarray(t)[..., None]; return a * (1 - t) + A3(b) * t

# ───────── Muscoli: tubi a sezione ellittica lungo una linea curva
def curva(P, n=4):
    """Catmull-Rom su tutte le colonne (posizione e raggi insieme)."""
    P = A3(P)
    if len(P) < 3: return P
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
    for i in range(1, len(Q) - 2):
        for t in np.arange(n) / n:
            a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-1]])

class Scultura:
    def __init__(s): s.pezzi = []
    def tubo(s, P, k, tag, n=4, uovo=0., meno=False, su=(0, 1, 0)):
        """P: righe x y z e poi i raggi: di lato, nel piano [oppure: di lato, sopra, sotto, forma sopra, forma sotto]. k: quanto si fonde col resto.
        Forma: 2 ellisse, meno di 2 a tetto, più di 2 squadrata. su: da che parte guarda il «sopra» (per le zampe: avanti)."""
        P = A3(P)
        if P.shape[1] == 5: P = np.column_stack([P, P[:, 4], np.full(len(P), 2.), np.full(len(P), 2.)])
        P = curva(P, max(n, 9)) if n > 1 else P; P[:, 3:6] = np.maximum(P[:, 3:6], 1e-3); P[:, 6:] = np.clip(P[:, 6:], 1.3, 5); s.pezzi.append((P, k, tag, (uovo, A3(su)), meno))
    def palla(s, c, r, k, tag, asse=(0, 0, 1), meno=False):
        """Ellissoide: r = (di lato, su, lungo l'asse)."""
        a = A3(asse) / np.linalg.norm(asse); L = max(r[2] - .5 * (r[0] + r[1]), 1e-3) if r[2] > max(r[0], r[1]) else 0
        c = A3(c); s.pezzi.append((('e', c, A3(r), a), k, tag, 0, meno))

    def distanza(s, X):
        """Distanza (approssimata) di ogni punto X dalla pelle, e da quale pezzo viene."""
        d = np.full(len(X), 9.); chi = np.full(len(X), -1, int); dm = np.full(len(X), 9.)
        for i, (P, k, tag, uovo, meno) in enumerate(s.pezzi):
            if isinstance(P, tuple): lo, hi = P[1] - P[2].max(), P[1] + P[2].max()
            else: lo, hi = (P[:, :3] - P[:, 3:6].max(1)[:, None]).min(0), (P[:, :3] + P[:, 3:6].max(1)[:, None]).max(0)
            m = np.all((X > lo - k - .03) & (X < hi + k + .03), axis=1)
            if not m.any(): continue
            q = X[m]; e = s._ell(q, *P[1:]) if isinstance(P, tuple) else np.concatenate([s._tubo(q[i:i + 200000], P, *uovo) for i in range(0, len(q), 200000)])
            if meno: a = d[m]; h = np.clip(.5 - .5 * (a + e) / k, 0, 1); d[m] = a * (1 - h) - e * h + k * h * (1 - h); continue
            a = d[m]; h = np.clip(.5 + .5 * (a - e) / k, 0, 1); d[m] = a * (1 - h) + e * h - k * h * (1 - h)
            c = chi[m]; dd = dm[m]; v = e < dd; c[v] = i; dd[v] = e[v]; chi[m] = c; dm[m] = dd
        return d, chi
    @staticmethod
    def _k(c, r): k0 = np.sqrt(((c / r) ** 2).sum(-1)) + 1e-9; k1 = np.sqrt(((c / r ** 2) ** 2).sum(-1)) + 1e-9; return k0 * (k0 - 1) / k1
    @staticmethod
    def _ell(q, c, r, a):
        v = q - c; l = np.array([1., 0, 0]); l = l - a * (l @ a); l /= np.linalg.norm(l); u = np.cross(a, l)
        return Scultura._k(np.stack([v @ l, v @ u, v @ a], -1), r)
    @staticmethod
    def _tubo(q, P, uovo, su):
        n = len(P); T = np.gradient(P[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; l = np.array([1., 0, 0]) - T * T[:, :1]; l /= np.linalg.norm(l, axis=1)[:, None] + 1e-9; u = np.cross(T, l); u *= np.where(u @ su < 0, -1., 1.)[:, None]
        i = np.clip(cKDTree(P[:, :3]).query(q)[1], 0, n - 1); best = None
        for j in (np.clip(i - 1, 0, n - 2), np.clip(i, 0, n - 2)): # il pezzetto di curva prima o dopo: vince il più vicino
            a, ab = P[j, :3], P[j + 1, :3] - P[j, :3]; h = np.clip(((q - a) * ab).sum(1) / ((ab * ab).sum(1) + 1e-14), 0, 1); w = q - a - ab * h[:, None]; d = (w * w).sum(1)
            if best is None: best = [d, j, h, w]
            else: m = d < best[0]; best = [np.where(m, d, best[0]), np.where(m, j, best[1]), np.where(m, h, best[2]), np.where(m[:, None], w, best[3])]
        _, j, h, w = best; mix = lambda A: A[j] * (1 - h)[:, None] + A[j + 1] * h[:, None]; r = mix(P[:, 3:]); t, L, U = mix(T), mix(l), mix(u); a, b, z = (w * L).sum(1), (w * U).sum(1), (w * t).sum(1)
        sopra = b > 0; ry = np.where(sopra, r[:, 1], r[:, 2]); p = np.where(sopra, r[:, 3], r[:, 4]); rx = r[:, 0] * (1 + uovo * np.clip(b / ry, -1, 1)); rc = np.minimum(rx, ry)
        A, B = np.abs(a) / rx + 1e-6, np.abs(b) / ry + 1e-6; ro = (A ** p + B ** p) ** (1 / p); g = ro ** (1 - p) * np.sqrt((A ** (p - 1) / rx) ** 2 + (B ** (p - 1) / ry) ** 2)
        Z = z / rc; r2 = np.sqrt(ro ** 2 + Z ** 2); return (r2 - 1) / np.sqrt((ro / r2 * g) ** 2 + (Z / r2 / rc) ** 2 + 1e-9)
    def fianco(s, z, y, da=.0, a=.45):
        """Dove sta la pelle di lato, all'altezza y e alla quota z lungo il corpo."""
        z, y = np.atleast_1d(A3(z)), np.atleast_1d(A3(y)); t = np.linspace(a, da, 260); X = np.stack(np.broadcast_arrays(t[None, :], y[:, None], z[:, None]), -1).reshape(-1, 3); d = s.distanza(X)[0].reshape(len(z), -1); j = np.argmax(d < 0, axis=1); return np.where((d < 0).any(1), t[j], da)
    def muscolo(s, P, k, tag, spesso=.55, meno=False):
        """Un muscolo disegnato sul fianco: righe z y mezza-larghezza rilievo. La pelle sotto decide da sola quanto sta in fuori."""
        P = curva(A3(P), 5); x = s.fianco(P[:, 0], P[:, 1]); x = ndimage.gaussian_filter1d(x, 1.5, mode='nearest'); sp = np.maximum(P[:, 2] * spesso, np.abs(P[:, 3]) * 1.6)
        s.tubo(np.column_stack([x + (P[:, 3] - sp) * (-1 if meno else 1), P[:, 1], P[:, 0], sp, P[:, 2]]), k, tag, n=2, meno=meno)
s_k = Scultura._k

# ───────── Maglie disegnate a mano: orecchie, corna, occhi, denti
def nastro_tubo(P, lati, tappo=True, anelli=None):
    """Un tubo lungo una curva: righe x y z raggio [raggio2]. Per corna e palchi."""
    P = A3(P); n = len(P); T = np.gradient(P[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    u = np.cross(T[0], [0, 0, 1.]); u = np.cross(T[0], [1., 0, 0]) if np.linalg.norm(u) < .1 else u; u /= np.linalg.norm(u); V = []; F = []
    for i in range(n):
        u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); w = np.cross(T[i], u); r = P[i, 3]; r2 = P[i, 4] if P.shape[1] > 4 else r
        for j in range(lati): a = 2 * np.pi * j / lati; V.append(P[i, :3] + u * np.cos(a) * r + w * np.sin(a) * r2)
    for i in range(n - 1):
        for j in range(lati): a, b = i * lati + j, i * lati + (j + 1) % lati; F += [[a, b, a + lati], [b, b + lati, a + lati]]
    if tappo: V.append(P[-1, :3] + T[-1] * P[-1, 3] * .6); c = len(V) - 1; F += [[c - lati + j, c - lati + (j + 1) % lati, c] for j in range(lati)]
    return np.array(V), np.array(F)
def sfera(c, r, n=10):
    V = [[0, 1, 0]]; F = []
    for i in range(1, n): 
        for j in range(n * 2 - 4): a, b = np.pi * i / n, 2 * np.pi * j / (n * 2 - 4); V.append([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)])
    m = n * 2 - 4; V.append([0, -1, 0])
    for j in range(m): F.append([0, 1 + (j + 1) % m, 1 + j]); F.append([len(V) - 1, 1 + (n - 2) * m + j, 1 + (n - 2) * m + (j + 1) % m])
    for i in range(n - 2):
        for j in range(m): a, b = 1 + i * m + j, 1 + i * m + (j + 1) % m; F += [[a, b, a + m], [b, b + m, a + m]]
    return A3(c) + np.array(V) * r, np.array(F)
def orecchio(base, punta, largo, conca, avanti, spesso=.006, lungo=9, giro=7, forma=.62):
    """Una foglia arrotolata: base e punta, larghezza, quanto è a conca, verso in cui guarda l'apertura."""
    base, punta, avanti = A3(base), A3(punta), A3(avanti); t = punta - base; L = np.linalg.norm(t); t /= L; f = avanti - t * (avanti @ t); f /= np.linalg.norm(f); l = np.cross(t, f)
    V = []; F = []
    for lato in (0, 1):
        for i in range(lungo + 1):
            s = i / lungo; w = largo * (np.sin(np.pi * min(1, s ** forma)) ** .8 * .92 + .30 * (1 - s) ** 2 + .015); ang = conca * (1.25 - .55 * s)
            for j in range(giro + 1):
                a = (j / giro * 2 - 1); R = w / max(ang, .2); x = np.sin(a * ang) * R; z = (1 - np.cos(a * ang)) * R - .45 * w * ang * .5 
                orlo = (1 - abs(a) ** 6) * (1 - s ** 8); V.append(base + t * L * s + l * x + f * (z + (0 if lato == 0 else -spesso * orlo - .0004)))
    m = giro + 1
    for lato in (0, 1):
        o = lato * m * (lungo + 1)
        for i in range(lungo):
            for j in range(giro):
                a = o + i * m + j; q = [[a, a + 1, a + m], [a + 1, a + m + 1, a + m]]; F += q if lato == 0 else [k[::-1] for k in q]
    o = m * (lungo + 1); bordo = [i * m for i in range(lungo + 1)] + [lungo * m + j for j in range(1, m)] + [i * m + giro for i in range(lungo - 1, -1, -1)]
    for a, b in zip(bordo[:-1], bordo[1:]): F += [[a, a + o, b], [b, a + o, b + o]]
    return np.array(V), np.array(F)
def specchio(V, F): return V * [-1, 1, 1], F[:, ::-1]

def palpebre(s, c, g, r, alto=.54, basso=.44, largo=.95, avanti=(0, 0, 1), giro=26, obliquo=0.):
    """Un anello di pelle attorno all'occhio: il bordo a mandorla tocca il bulbo, l'orlo esterno si perde nella testa."""
    lat = A3(avanti); lat = lat - g * (lat @ g); lat /= np.linalg.norm(lat); up = np.cross(g, lat); up = up if up[1] > 0 else -up; lat, up = lat * np.cos(obliquo) - up * np.sin(obliquo), up * np.cos(obliquo) + lat * np.sin(obliquo); V, F, M = [], [], []
    for quanto, rr, mat in ((.97, .985, 9), (1.0, 1.085, 9), (1.20, 1.10, 9), (1.45, 1.02, 0), (1.95, None, 0)):
        for i in range(giro):
            a = 2 * np.pi * i / giro; x = np.cos(a) * largo * quanto; y = np.sin(a); y = (alto if y > 0 else basso) * np.sign(y) * abs(y) ** 1.05 * (quanto if quanto < 1.1 else quanto * 1.12); y += .10 * x * (1 if quanto < 1.5 else 0) * 0
            if rr is not None: p = np.array([x, y]); m = np.hypot(*p); p = p / max(1, m / (rr * .96)); V.append(c + (lat * p[0] + up * p[1] + g * np.sqrt(max(rr * rr - p @ p, .02))) * r)
            else:
                b = c + (lat * x + up * y) * r; t = np.linspace(1.6, -2.4, 200) * r; e, _ = s.distanza(b + g * t[:, None]); j = np.argmax(e < 0) if (e < 0).any() else 120; V.append(b + g * (t[j] - .05 * r))
            M.append(mat)
    for k in range(4):
        for i in range(giro): a, b = k * giro + i, k * giro + (i + 1) % giro; F += [[a, b, a + giro], [b, b + giro, a + giro]]
    V, F = np.array(V), np.array(F); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]).sum(0); return V, (F if n @ g > 0 else F[:, ::-1]), np.array(M, float)

# ───────── Il quadrupede
def sculture(S):
    import animali_anatomia; return animali_anatomia.sculture(S)
def quadrupede(S):
    """Dalla scheda alle sculture e allo scheletro. Torna scultura, posizioni delle articolazioni, segmenti d'osso con raggio."""
    if 'scolpisci' in S: return S['scolpisci'](S)
    if 'fianchi' in S: return sculture(S)
    s = Scultura(); d = np.array(S['dorso'], float); go, R = S['jA']['gomito'], (d_ := A3(S['dorso']), (d_[:, 1] - d_[:, 2]).max() / 2)[1]; st_ = liscio(go[2] - .55 * R, go[2] + .35 * R, d[:, 0]) * S.get('petto', 1.); d[:, 3] *= 1 - .24 * st_; d[:, 2] += .22 * R * st_; S['dorso'] = [tuple(v) for v in d]
    s.tubo(np.stack([0 * d[:, 0], (d[:, 1] + d[:, 2]) / 2, d[:, 0], d[:, 3], (d[:, 1] - d[:, 2]) / 2], 1), .05, 'tronco', uovo=S.get('uovo', .18))
    c = A3(S['collo']); K = S.get('morbido', 1.)
    s.tubo(np.stack([0 * c[:, 0], c[:, 1], c[:, 0], c[:, 3], c[:, 2]], 1), .11 * K, 'collo', uovo=S.get('uovoCollo', -.1))
    T = S['testa']; a = np.radians(T['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); su = np.array([0, np.cos(a), np.sin(a)]); o = np.array([0, T['nuca'][1], T['nuca'][0]])
    H = lambda q, h, x=0: o + av * q + su * h + np.array([x, 0, 0])
    st = A3(T['profilo']); s.tubo(np.array([[*H(q, (u + g) / 2), w, (u - g) / 2] for q, u, g, w in st]), T.get('k', .035), 'testa', uovo=T.get('uovo', .12))
    if 'sotto' in T: # la mandibola separata, modellata un po' aperta
        ce, ap = T['cerniera'], T['aperta']; Hm = lambda q, h, x=0: H(ce[0] + (q - ce[0]) * np.cos(ap) + (h - ce[1]) * np.sin(ap), ce[1] + (h - ce[1]) * np.cos(ap) - (q - ce[0]) * np.sin(ap), x); S['_Hm'] = Hm
        m = A3(T['sotto']); s.tubo(np.array([[*Hm(q, (u + g) / 2), w, (u - g) / 2] for q, u, g, w in m]), T.get('kSotto', .006), 'mascella')
    for lb in T.get('labbro', []): # il labbro di sopra, che scende a coprire i denti: uno per parte (l'altro lo fa lo specchio)
        s.tubo(np.array([[*H(q, h, x), rx, rh] for q, h, x, rx, rh in lb]), .006, 'testa')
    for (q, h, x, r, k) in T.get('palle', []): s.palla(H(q, h, x), r, k, 'testa', asse=av)
    for (q, h, x, r, k) in T.get('scavi', []): s.palla(H(q, h, x), r, k, 'testa', asse=av, meno=True)
    J = {}
    # zampe
    for nome, tag, L in (('ant', 'A', S['ant']), ('post', 'P', S['post'])):
        for P in L['tubi']: P = A3(P); s.tubo(np.stack([P[:, 0], P[:, 1], P[:, 2], P[:, 3], P[:, 4]], 1), P[0, 5] if P.shape[1] > 5 else .03, tag, n=4)
        for (c0, r, k, asse) in L.get('muscoli', []): s.palla(c0, r, k, tag + 'm', asse=asse)
        for (c0, r, k, asse) in L.get('piede', []): s.palla(c0, r, k, tag + 'p', asse=asse)
    cd = A3(S['coda']); s.tubo(np.array([[0, y, z, r, r2] for z, y, r, r2 in cd]), S.get('kCoda', .03), 'coda')
    for (c0, r, k, asse) in S.get('altro', []): s.palla(c0, r, k, 'tronco', asse=asse)
    J.update(S['ossa'](S, H)); anatomia(s, S, J, H, av, su); S['_s'] = s; return s, J, H, av, su

def anatomia(s, S, J, H, av, su):
    """Quello che distingue un animale da un cuscino: fianchi scavati, punta dell'anca, solco dietro la spalla, petto, tendini, narici, labbra, orbite."""
    d = A3(S['dorso']); k = S['scala']; f = S.get('scolpito', 1.); su_, giu_, la = (lambda z, i=i: float(np.interp(z, d[:, 0], d[:, i])) for i in (1, 2, 3)); an, sp, go, sc = J['femoreS'], J['omeroS'], J['radioS'], J['scapolaS']; R = (d[:, 1] - d[:, 2]).max() / 2
    if f > 0:
        z = an[2] + .52 * R; y = su_(z) - .72 * R; s.palla((la(z) * (1.42 - .06 * f), y, z), (la(z) * .50, R * .52, R * .40), .10 * k, 'tronco', asse=(0, .35, 1), meno=True) # il fianco vuoto
        z = go[2] - .34 * R; y = (su_(z) + giu_(z)) / 2 + .05 * R; s.palla((la(z) * (1.36 - .04 * f), y, z), (la(z) * .40, R * .70, R * .20), .08 * k, 'tronco', asse=(0, -.25, 1), meno=True) # dietro la spalla
        z = an[2] + .10 * R; s.palla((la(z) * .66, su_(z) - .17 * R, z + .06 * R), (R * .13, R * .12, R * .20), .075 * k, 'tronco', asse=(.2, -.3, 1)) # punta dell'anca
        s.palla((la(sp[2]) * .40, sp[1] - .02 * R, sp[2] + .02 * R), (R * .24, R * .36, R * .24), .06 * k, 'tronco', asse=(0, -.3, 1)) # il petto
        s.tubo([[0, su_(z) - .035 * k, z, .030 * k, .040 * k] for z in np.linspace(an[2] - .1 * R, sc[2], 6)], .06 * k, 'tronco') # la spina
        m = sc * .55 + sp * .45; s.palla(m + [S['rA']['spalla'][0] * .55, .03 * k, .01 * k], (.016 * k, .030 * k, np.linalg.norm(sp - sc) * .42), .035 * k, 'Am', asse=sp - sc) # la spina della scapola
    for a, b, r, t in (('tibiaS', 'metaPS', S['rP']['garretto'], 'P'), ('metaPS', 'piedePS', S['rP']['stinco'], 'P'), ('metaAS', 'piedeAS', S['rA']['stinco'], 'A')): # il solco fra osso e tendine
        if S.get('solchi', 1) and k > .5: A, B = J[a], J[b]; u = (.62, .94) if a == 'tibiaS' else (.18, .84); s.tubo([[*(A + (B - A) * q + [r[0] * 1.42, 0, -r[1] * .28]), r[0] * .62, r[0] * .42] for q in np.linspace(*u, 4)], .010 * k, t, meno=True)
    T = S['testa']; q, h, x, r = T['occhio']; g = A3(T.get('sguardo', (.86, .12, .5))); g = g / np.linalg.norm(g)
    s.palla(H(q - r * .2, h + r * 1.05, x * .80), (r * .62, r * .55, r * 1.35), r * 1.0, 'testa', asse=av + [.25, 0, 0]) # l'arcata
    s.palla(H(q + r * .5, h - r * 1.55, x * .84), (r * .55, r * .50, r * 1.9), r * 1.2, 'testa', asse=av + [-.22, 0, 0]) # lo zigomo
    t = np.linspace(0, .5, 400) * k * .6; e, _ = s.distanza(H(q, h) + np.array([1., 0, 0]) * t[:, None]); xs = t[np.argmax(e > 0)] if (e > 0).any() else x
    c = H(q, h, xs) - g * r * T.get('fondo', .50); S['_occhio'] = (c, g, r); s.palla(c + g * r * .62, (r * 1.02,) * 3, r * .28, 'testa', asse=g, meno=True)
    for q, h, r in T.get('narici', []): # scavate di lato alla punta del muso
        t = np.linspace(0, .06, 160) * max(k, .3); e, _ = s.distanza(H(q, h) + np.array([1., 0, 0]) * t[:, None]); xs = t[np.argmax(e > 0)] if (e > 0).any() else r * 2
        s.palla(H(q, h + r * .1, xs + r * .10), (r * .95, r * .62, r * 1.25), r * .5, 'testa', asse=av + [-.45, .25, 0], meno=True); s.palla(H(q - r * .5, h + r * 1.15, xs - r * .35), (r * .55, r * .40, r * 1.3), r * .8, 'testa', asse=av + [-.3, .1, 0])
    for riga in T.get('labbra', []): # il solco della bocca
        P = []
        for q, h, r in riga:
            t = np.linspace(0, .12, 200) * max(k, .3); e, _ = s.distanza(H(q, h) + np.array([1., 0, 0]) * t[:, None]); P.append([*H(q, h, t[np.argmax(e > 0)] if (e > 0).any() else 0), r, r * .62])
        s.tubo(P, .006 * k, 'testa', meno=True)
    if 'fronte' in T: s.pezzi += []

def maglia(s, vox, lo, hi):
    n = np.ceil((hi - lo) / vox).astype(int); xs = np.arange(n[0] // 2 + 2) * vox; ys, zs = lo[1] + np.arange(n[1]) * vox, lo[2] + np.arange(n[2]) * vox
    g = 5; gx, gy, gz = (np.arange(-(-len(a) // g) + 1) * vox * g + a[0] for a in (xs, ys, zs)); G = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).reshape(-1, 3); d, _ = s.distanza(G); d = d.reshape(len(gx), len(gy), len(gz))
    A = [np.interp(np.arange(len(a)) / g, np.arange(d.shape[i]), np.arange(d.shape[i])) for i, a in enumerate((xs, ys, zs))]; D = ndimage.map_coordinates(np.clip(d, -.2, .2), np.meshgrid(*A, indexing='ij'), order=1)
    m = np.abs(D) < vox * g * 1.6; i, j, k = np.nonzero(m); D[m], _ = s.distanza(np.stack([xs[i], ys[j], zs[k]], 1))
    D = np.maximum(D, -ys[None, :, None] - .0005) if ys[0] < .01 and s.__dict__.get('piatto', 1) else D; D = np.concatenate([D[:0:-1], D], 0); D = ndimage.gaussian_filter(D, .7)
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(vox,) * 3); V += [-xs[-1], lo[1], lo[2]]
    # tiene solo il pezzo più grande
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.vstack([F[:, :2], F[:, 1:]]); _, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(V),) * 2)); g = np.bincount(lab).argmax(); keep = lab[F[:, 0]] == g; F = F[keep]
    u, F = np.unique(F, return_inverse=True); V = V[u]; F = F.reshape(-1, 3)
    return V, F[:, ::-1] if volume(V, F) < 0 else F
def volume(V, F): a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; return (a * np.cross(b, c)).sum() / 6
def normali(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, F[:, i], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
def semplifica(V, F, quanti):
    V2, F2 = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_count=int(quanti), agg=4.); return V2.astype(float), F2.astype(int)

# ───────── Pesi: ogni osso ha segmenti con un raggio d'influenza
def dist_seg(X, a, b): ab = b - a; h = np.clip((X - a) @ ab / (ab @ ab + 1e-12), 0, 1); return np.linalg.norm(X - a - ab * h[:, None], axis=1)
def pesi(X, segm, F, esclusi, giri=5, exp=5):
    W = np.zeros((len(X), 32))
    for nome, a, b, r in segm:
        d = dist_seg(X, A3(a), A3(b)) / r; w = 1 / (d + .02) ** exp; i = ID[nome]; W[:, i] = np.maximum(W[:, i], w * esclusi(nome, X))
    W /= W.sum(1)[:, None]
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.vstack([e, e[:, ::-1]]); g = np.bincount(e[:, 0], minlength=len(X))[:, None]
    for _ in range(giri): M = np.zeros_like(W); np.add.at(M, e[:, 0], W[e[:, 1]]); W = .5 * W + .5 * M / np.maximum(g, 1)
    return W / W.sum(1)[:, None]
def quattro(W):
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1)[:, None]; q = np.round(w * 255).astype(int); q[:, 0] += 255 - q.sum(1); return o.astype(np.uint8), q.astype(np.uint8)

# ───────── La texture: a ogni punto dell'atlante si chiede il colore alla scheda, poi si pettina
def rasterizza(uv, F, N):
    tri = np.full((N, N), -1, int); bar = np.zeros((N, N, 3)); P = uv * N
    for t, (a, b, c) in enumerate(F):
        A, B, C = P[a], P[b], P[c]; x0, y0 = np.floor(np.minimum(np.minimum(A, B), C) - 1).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(A, B), C) + 1).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, N), min(y1, N)
        if x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1])
        if abs(den) < 1e-12: continue
        l0 = ((B[1] - C[1]) * (X - C[0]) + (C[0] - B[0]) * (Y - C[1])) / den; l1 = ((C[1] - A[1]) * (X - C[0]) + (A[0] - C[0]) * (Y - C[1])) / den; l2 = 1 - l0 - l1
        m = (l0 >= -.001) & (l1 >= -.001) & (l2 >= -.001); yy, xx = np.nonzero(m); tri[yy + y0, xx + x0] = t; bar[yy + y0, xx + x0] = np.stack([l0[m], l1[m], l2[m]], -1)
    return tri, bar

def lungo_pelo(p, verso, freq, passi=11, passo=.006):
    """Rumore stirato nel verso del pelo: le ciocche."""
    s = 0
    for i in range(passi): s = s + rumore((p + verso * (i - passi // 2) * passo) * freq)
    s = s / passi; return np.clip((s - .5) * 2.6 + .5, 0, 1)

BOZZA = bool(os.environ.get('BOZZA')) # per provare in fretta: texture piccola
def costruisci(nome, S, verboso=True):
    if BOZZA: S['lato'] = 512
    t0 = time.time(); s, J, H, av, su = quadrupede(S) if S.get('tipo', 'quadrupede') == 'quadrupede' else S['scolpisci'](S)
    allP = [q[0] if not isinstance(q[0], tuple) else np.array([[*q[0][1], *q[0][2][:2]]]) for q in s.pezzi]; pt = np.vstack([p[:, :3] for p in allP]); r = max(p[:, 3:6].max() for p in allP)
    lo, hi = pt.min(0) - r - .02, pt.max(0) + r + .02; m = max(abs(lo[0]), hi[0]); lo[0], hi[0] = -m, m
    V, F = maglia(s, S['voxel'] * (.86 if BOZZA else .66), lo, hi)
    V, F = S.get('lente', semplifica)(V, F, S.get('triangoli', 11000)) # lente: la mucca tiene più facce sulla testa
    d, chi = s.distanza(np.abs(V) * [1, 0, 0] + V * [0, 1, 1]); tag = np.array([s.pezzi[i][2] if i >= 0 else '' for i in chi])
    # pezzi aggiunti: orecchie, occhi, corna, denti. [maglia, osso, materia]
    extra = S['pezzi'](S, H) if 'pezzi' in S else []
    segm = S['segmenti'](S, J, H)
    lato = lambda X: X[:, 0]
    def esclusi(n, X):
        w = np.ones(len(X)); corpo = np.isin(tag, ['tronco', 'collo', 'testa', 'mascella', 'coda']); t_a, t_p = np.char.startswith(tag, 'A'), np.char.startswith(tag, 'P')
        if n[-1] in 'SD' and n not in ('orecchioS', 'orecchioD'): w = w * liscio(-.02, .02, X[:, 0] * (1 if n[-1] == 'S' else -1))
        if n[:-1] in ('radio', 'metaA', 'piedeA'): w = np.where(t_a, w, 0)
        if n[:-1] in ('tibia', 'metaP', 'piedeP'): w = np.where(t_p, w, 0)
        if n[:-1] in ('scapola', 'omero') : w = np.where(t_p, 0, np.where(t_a, w, w * S.get('legaA', .25)))
        if n[:-1] == 'femore': w = np.where(t_a, 0, np.where(t_p, w, w * S.get('legaP', .25)))
        if n in ('bacino', 'lombi', 'torace', 'collo1', 'collo2', 'testa'):
            basso = np.where(t_a, liscio(J['radioS'][1] + S.get('sfuma', .02), J['radioS'][1] + S.get('sfuma', .02) * 5 + .03, X[:, 1]), np.where(t_p, liscio(J['tibiaS'][1] - .02, J['tibiaS'][1] + S.get('sfuma', .02) * 5, X[:, 1]), 1)); w = w * basso
        if n == 'mascella': w = np.where(tag == 'mascella', w, w * S.get('legaBocca', .02))
        if n in ('testa', 'collo2', 'collo1') and S.get('separa'): w = np.where(tag == 'mascella', w * .002, w)
        if n[:4] == 'coda': w = np.where(tag == 'coda', w, w * .02)
        if S.get('separa') and n != 'mascella': w = np.where(tag == 'mascella', w * .0005, w)
        return w
    W = pesi(V, segm, F, esclusi)
    lisce = S['verso'](V, J, H, av, W)
    N = normali(V, F); verso = lisce - N * (lisce * N).sum(1)[:, None]; verso /= np.linalg.norm(verso, axis=1)[:, None] + 1e-9
    materia = np.zeros(len(V)) # 0 pelo, 1 pelle umida, 2 zoccolo, 3 corno, 4 occhio, 5 orecchio dentro, 6 denti, 7 unghia, 8 bocca
    Vs, Fs, Ws, Ds, Ms = [V], [F], [W], [verso], [materia]; n = len(V)
    for (v, f), osso, mat, dirp in extra:
        if callable(osso): osso = osso(V, W, v) # chi sta appoggiato alla pelle (la cinghia della mucca) chiede i pesi a quella
        w = np.zeros((len(v), 32)); w[:, ID[osso] if isinstance(osso, str) else 0] = 1; w = w if isinstance(osso, str) else osso
        if (not isinstance(osso, str) or osso != 'testa' or np.isscalar(mat) or 9 not in np.unique(mat)) and not (np.isscalar(mat) and mat == 11): f = f[:, ::-1] if volume_locale(v, f) < 0 else f
        Vs.append(v); Fs.append(f + n); Ws.append(w); Ds.append(np.tile(A3(dirp), (len(v), 1)) if np.ndim(dirp) == 1 else dirp); Ms.append(np.full(len(v), mat) if np.isscalar(mat) else mat); n += len(v)
    V, F, W, D, M = map(np.vstack, (Vs, Fs, Ws, Ds, [m[:, None] for m in Ms])); M = M[:, 0]; N = normali(V, F)
    # atlante
    grande = 1 + S.get('testaFitta', .9) * np.clip(W[:, [ID[q] for q in ('testa', 'mascella', 'orecchioS', 'orecchioD')]].sum(1), 0, 1); VA = J['testa'] + (V - J['testa']) * grande[:, None]
    fili = np.round(M[F[:, 0]]) == 10 if 'fili' in S else np.zeros(len(F), bool) # le ciocche vere non prendono posto nell'atlante: un colore per tipo, in fondo
    if fili.any():
        u, F1 = np.unique(F[~fili], return_inverse=True); uf, Ff = np.unique(F[fili], return_inverse=True); ciocche = [a[uf] for a in (V, N, W, D, M)]; V, N, W, D, M, VA = (a[u] for a in (V, N, W, D, M, VA)); F, Ff = F1.reshape(-1, 3), Ff.reshape(-1, 3)
    at = xatlas.Atlas(); at.add_mesh(VA.astype(np.float32), F.astype(np.uint32), N.astype(np.float32)); co = xatlas.ChartOptions(); co.max_cost = 6.; co.normal_seam_weight = 1.; po = xatlas.PackOptions(); po.resolution = S.get('lato', 1024); po.padding = 3; po.bilinear = True
    at.generate(co, po); mappa, F, uv = at[0]; F = F.astype(int); V, N, W, D, M = V[mappa], N[mappa], W[mappa], D[mappa], M[mappa]
    if at.width != at.height: k = max(at.width, at.height); uv = uv * [at.width / k, at.height / k]
    NT = S.get('lato', 1024); uv = uv * [1, 1 - 14 / NT] if fili.any() else uv; tri, bar = rasterizza(uv, F, NT); ok = tri >= 0; ft = F[tri[ok]]; b = bar[ok]
    media = lambda A: np.einsum('ij,ijk->ik', b, A[ft]); p, nn, w, dd = media(V), media(N), media(W), media(D); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; mm = M[ft[np.arange(len(ft)), b.argmax(1)]]
    ctx = Contesto(S, J, H, av, su, p, nn, w, dd, mm); col, pelo = S['colore'](ctx)
    ao = 1 # ombra negli incavi, dal campo di distanze
    corpo_ = np.clip(ctx.tronco + ctx.coscia + ctx.spalla + ctx.collo, 0, 1) if 'fianchi' in S else 0; forza = .27 * (1 - S.get('schiarisci', .55) * corpo_) # sul tronco i solchi dei muscoli ingannano il campo e farebbero chiazze
    for h in S.get('ombra', (.02, .05, .10, .16)): e, _ = s.distanza(np.abs(p + nn * h) * [1, 0, 0] + (p + nn * h) * [0, 1, 1]); ao = ao - forza * np.clip(1 - np.clip(e, 0, h) / h, 0, 1)
    ao = np.where(np.isin(mm, (4,)), 1, np.clip(ao, S.get('fondo', .35), 1)); col = col * (.42 + .58 * ao)[:, None]
    def dipingi(colori, dove, tinte=None):
        img = np.zeros((NT, NT, 3)); img[ok] = np.clip(colori, 0, 1); manca = ~ok; idx = ndimage.distance_transform_edt(manca, return_distances=False, return_indices=True); img = img[tuple(idx)]
        if tinte is not None:
            for i, q in enumerate(tinte): img[-10:, i * 32:i * 32 + 32] = A3(q) * (.55 + .75 * np.linspace(0, 1, 32))[None, :, None]
        srgb = np.where(img <= .0031308, img * 12.92, 1.055 * np.maximum(img, 1e-9) ** (1 / 2.4) - .055); FUORI.mkdir(exist_ok=True, parents=True)
        Image.fromarray((srgb * 255 + .5).astype(np.uint8)).save(FUORI / f'{dove}.webp', quality=S.get('qualita', 84), method=6)
    dipingi(col, nome, S.get('fili'))
    for altro, colore, tinte in S.get('manti', []): dipingi(colore(ctx)[0] * (.42 + .58 * ao)[:, None], altro, tinte) # altre tinte sulla stessa maglia
    if fili.any(): # le ciocche tornano, ognuna col suo pezzetto di colore
        v, a, w, d_, m = ciocche; chiaro = rumore(v * 37) * .5 + .5 * np.clip(rumore(v * 11) * 1.4 - .2, 0, 1); uv = np.vstack([uv, np.stack([(np.round((m - 10) * 10) * 32 + 2 + 28 * chiaro) / NT, np.full(len(v), 1 - 5 / NT)], 1)]); F = np.vstack([F, Ff + len(V)]); V, N, W, D, M = np.vstack([V, v]), np.vstack([N, a]), np.vstack([W, w]), np.vstack([D, d_]), np.r_[M, m]
    # lunghezza del pelo per vertice
    cv = Contesto(S, J, H, av, su, V, N, W, D, M); _, pv = S['colore'](cv)
    if '_occhio' in S: c, g, r = S['_occhio']; q = np.linalg.norm(np.abs(V) * [1, 0, 0] + V * [0, 1, 1] - c, axis=1) / r; pv = np.where(q < 1.22, 0, pv * liscio(*S.get('peliOcchio', (1.3, 3.6)), q) + .0016 * liscio(1.2, 1.5, q))
    if 'materia' in S: M = np.where(M == 0, S['materia'](cv), M)
    pv = np.where(M == 0, pv, np.where(M == 5, pv if 'fianchi' in S else .3 * pv, 0))
    lod = [F]; Fv = F[~np.isin(np.round(M[F[:, 0]]), (10, 12))] if fili.any() else F # da lontano niente ciocche né targhetta
    for quanti, att in S.get('livelli', ((2600, .3), (700, .15))):
        dst = np.zeros(len(Fv) * 3, np.uint32); Vq = V.astype(np.float32); attr = np.hstack([N * .5, uv]).astype(np.float32)
        q = meshoptimizer.simplify_with_attributes(dst, Fv.astype(np.uint32).ravel(), Vq, attr, np.array([att] * 3 + [att] * 2, np.float32), target_index_count=quanti * 3, target_error=.2, options=0); L = dst[:q].reshape(-1, 3).astype(int)
        if len(L) > quanti * 1.35: dst2 = np.zeros(len(Fv) * 3, np.uint32); q = meshoptimizer.simplify_sloppy(dst2, Fv.astype(np.uint32).ravel(), Vq, target_index_count=quanti * 3, target_error=.3); L = dst2[:q].reshape(-1, 3).astype(int) if q > 60 else L
        lod.append(L)
    scrivi(nome, S, V, N, uv, W, D, M, pv, lod, J, H, av)
    if verboso: print(f"{nome}: {len(V)} vertici, triangoli {[len(f) for f in lod]}, alto {V[:,1].max():.2f}, lungo {np.ptp(V[:,2]):.2f}, texture {(FUORI/f'{nome}.webp').stat().st_size//1024} kB, dati {(FUORI/f'{nome}.dat').stat().st_size//1024} kB, {time.time()-t0:.0f} s", flush=True)

def volume_locale(v, f): c = v.mean(0); return volume(v - c, f)
class Contesto:
    """Quello che serve per scegliere il colore di un punto: dove sta sul corpo."""
    def __init__(c, S, J, H, av, su, p, n, w, verso, m):
        c.S, c.J, c.H, c.p, c.n, c.w, c.verso, c.m, c.av, c.su = S, J, H, p, n, w, verso, m, av, su; c.x, c.y, c.z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; o = H(0, 0); K = S.get('testaK', 1.); c.hs, c.hh = (p - o) @ av / K, (p - o) @ su / K; c.x = c.x / (1 + (K - 1) * sum(w[:, ID[q]] for q in ('testa', 'mascella', 'orecchioS', 'orecchioD')))
        c.osso = lambda *nomi: sum(w[:, ID[k]] for k in nomi)
        due = lambda k: c.osso(k + 'S', k + 'D')
        c.testa, c.collo, c.masc = c.osso('testa', 'mascella', 'orecchioS', 'orecchioD'), c.osso('collo1', 'collo2'), c.osso('mascella'); c.zA, c.zP = due('radio') + due('metaA') + due('piedeA'), due('tibia') + due('metaP') + due('piedeP')
        c.meta, c.piede, c.coscia, c.spalla, c.coda, c.orecchio = due('metaA') + due('metaP'), due('piedeA') + due('piedeP'), due('femore'), due('scapola') + due('omero'), c.osso('coda1', 'coda2', 'coda3'), due('orecchio')
        c.tronco = c.osso('bacino', 'lombi', 'torace')
        d = A3(S['dorso']) if 'dorso' in S else None
        if d is not None: top, bot = np.interp(c.z, d[:, 0], d[:, 1]), np.interp(c.z, d[:, 0], d[:, 2]); c.alto = np.clip((c.y - bot) / np.maximum(top - bot, .02), -.5, 1.5)
        c.nv = nuvole(p * S.get('macchie', 7)); c.fine = rumore(p * 60); c.ciocche = lungo_pelo(p, verso, S.get('trama', 260)); c.ciocche2 = lungo_pelo(p, verso, S.get('trama', 260) * .33, passo=.011)

def scrivi(nome, S, V, N, uv, W, D, M, pelo, lod, J, H, av):
    lo, hi = V.min(0), V.max(0); scala = (hi - lo).max(); o, q = quattro(W); pos = np.round((V - lo) / scala * 65535).astype('<u2')
    # ordine dei vertici: prima quelli del livello più rado, così i lontani leggono poca memoria
    ordine = np.full(len(V), -1); n = 0
    for L in lod[::-1]:
        for i in L.ravel():
            if ordine[i] < 0: ordine[i] = n; n += 1
    inv = np.argsort(ordine)[(ordine < 0).sum():]; lod = [ordine[L] for L in lod]
    b8 = lambda a: np.clip(np.round(a * 127), -127, 127).astype(np.int8)
    P = max(1e-3, float(pelo.max())); parti = [pos[inv], np.round(np.clip(uv[inv], 0, 1) * 65535).astype('<u2'), b8(N[inv]), b8(D[inv]), np.round(pelo[inv] / P * 255).astype(np.uint8), np.round(M[inv]).astype(np.uint8), o[inv], q[inv]] + [L.astype('<u2') for L in lod]
    testa = dict(nome=nome, da=[round(float(v), 5) for v in lo], scala=round(float(scala), 6), n=int(n), lod=[len(L) for L in lod], pelo=round(P, 4), giunti={k: [round(float(x), 4) for x in v] for k, v in J.items()}, **S.get('dati', {}))
    j = json.dumps(testa, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); corpo = b''
    for a in parti: b = np.ascontiguousarray(a).tobytes(); corpo += b + b'\0' * (-len(b) % 4)
    # gzip senza data: stesso ingresso, stesso file
    (FUORI / f'{nome}.dat').write_bytes(gzip.compress(struct.pack('<I', len(j)) + j + corpo, 9, mtime=0))

def maglia_pelo(nome, quanti=None):
    """Una maglia in più nel file, per i soli gusci del pelo: più leggera e senza le parti nude (palchi, corna, zoccoli, occhi).
    Se è troppo grezza, sulle curve il pelo finisce sotto la pelle e si vedono chiazze lisce: le bestie grandi ne vogliono di più (`gusci` nella scheda)."""
    from animali_forme import SPECIE; quanti = quanti or SPECIE.get(nome, {}).get('gusci', 5000)
    b = gzip.decompress((FUORI / f'{nome}.dat').read_bytes()); L = struct.unpack_from('<I', b)[0]; T = json.loads(b[4:4 + L]); n = T['n']; o = 4 + L; dove = {}
    for k, tipo, c in (('pos', '<u2', 3), ('uv', '<u2', 2), ('nor', 'i1', 3), ('ver', 'i1', 3), ('pelo', 'u1', 1), ('mat', 'u1', 1), ('osso', 'u1', 4), ('peso', 'u1', 4)): a = np.frombuffer(b, tipo, n * c, o); o += (a.nbytes + 3) & ~3; dove[k] = a.reshape(n, c)
    if 'lodGusci' in T: T['lod'] = T['lod'][:T['lodGusci']]
    lod = []
    for q in T['lod']: a = np.frombuffer(b, '<u2', q * 3, o); o += (a.nbytes + 3) & ~3; lod.append(a)
    F = lod[0].reshape(-1, 3).astype(np.uint32); F = F[(dove['pelo'][:, 0][F] > 2).any(1)]; V = (dove['pos'] / 65535. * T['scala']).astype(np.float32)
    dst = np.zeros(F.size, np.uint32); attr = np.hstack([dove['nor'] / 127. * .5, dove['uv'] / 65535.]).astype(np.float32); sicuro = np.ascontiguousarray(F).ravel()
    q = meshoptimizer.simplify_with_attributes(dst, sicuro, V, attr, np.array([.3] * 3 + [.3] * 2, np.float32), target_index_count=quanti * 3, target_error=.004, options=0) if len(F) > quanti else 0
    P = (dst[:q] if q else sicuro).astype('<u2'); T['lodGusci'] = len(lod); T['lod'] = T['lod'] + [len(P) // 3]; fine = b[4 + L:o]
    j = json.dumps(T, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); g = P.tobytes(); (FUORI / f'{nome}.dat').write_bytes(gzip.compress(struct.pack('<I', len(j)) + j + fine + g + b'\0' * (-len(g) % 4), 9, mtime=0)); print(nome, 'gusci', T['lod'])

if __name__ == '__main__':
    sys.path.insert(0, str(QUI)); from animali_forme import SPECIE; import animali_uccelli
    chi = sys.argv[1:] or list(SPECIE)
    if chi[0] == 'pelo': [maglia_pelo(q) for q in chi[1:] or SPECIE if (FUORI / f'{q}.dat').exists() and not SPECIE[q].get('uccello')]
    elif len(chi) == 1: costruisci(chi[0], SPECIE[chi[0]]); SPECIE[chi[0]].get('uccello') or maglia_pelo(chi[0])
    else:
        import subprocess
        inCorso = []; coda = list(chi)
        while coda or inCorso: # quattro per volta
            while coda and len(inCorso) < min(4, os.cpu_count() or 1): inCorso.append(subprocess.Popen([sys.executable, __file__, coda.pop(0)]))
            time.sleep(.3); inCorso = [p for p in inCorso if p.poll() is None]
