# Mette insieme tutto quello che serve al gioco: public/gente/persone.bin + persone.json + le texture. Uso: COTTO=cartella python3 cuci.py pezzi|cuci|mostra
import numpy as np, cv2, json, os, sys, pickle, base, testa, stoffa as S, capi, pelle, accessori
from PIL import Image
QUI = capi.QUI; FUORI = os.path.join(base.QUI, '..', '..', 'public', 'gente'); os.makedirs(FUORI, exist_ok=True)
STRATI = ['giacca', 'piumino', 'maglione', 'calzoni', 'cuoio', 'dirndl', 'corpo', 'accessori', 'testa_tu', 'testa_maestro', 'mani', 'rughe']; CAPI = STRATI[:6]; LIV = 4
def orlo(V, F, N, W, iu, uv, T, dentro=.009, giu=.018):
    """Lo spessore della stoffa ai bordi: un risvolto che gira all'interno."""
    b = S.bordo_di(F); k = np.unique(b); lato = {}
    for a, c in np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]]: lato[(a, c)] = 1
    A, B, c = S.vicini(F, len(V)); verso = np.stack([np.bincount(A, V[B, i], len(V)) / c for i in range(3)], 1) - V; verso -= N * (verso * N).sum(1, keepdims=True); verso /= np.maximum(np.linalg.norm(verso, axis=1, keepdims=True), 1e-6)
    aa, cc = np.r_[b[:, 0], b[:, 1]], np.r_[b[:, 1], b[:, 0]]; nb = np.maximum(np.bincount(aa, minlength=len(V)), 1)[:, None]; N = N.copy(); N0 = N.copy()   # il risvolto gira tutto dalla stessa parte: si media lungo l'orlo
    for _ in range(10):
        for q in (verso, N0): m = np.stack([np.bincount(aa, q[cc, i], len(V)) for i in range(3)], 1) / nb; q[k] = q[k] * .4 + m[k] * .6
    verso /= np.maximum(np.linalg.norm(verso, axis=1, keepdims=True), 1e-6); N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-6); Nv, N = N, N0
    primo = {}; [primo.setdefault(i, j) for j, i in enumerate(iu)]; n = len(iu); P = V[iu]; NN = Nv[iu]; m1 = {i: n + j for j, i in enumerate(k)}; m2 = {i: n + len(k) + j for j, i in enumerate(k)}
    P = np.r_[P, V[k] - N[k] * dentro * .5 - verso[k] * .004, V[k] - N[k] * dentro + verso[k] * giu]; NN = np.r_[NN, -verso[k], -N[k]]; uu = uv[[primo[i] for i in k]]; f = []
    for a, c in b:
        if (a, c) not in lato: a, c = c, a
        for q, r in ((primo, m1), (m1, m2)): f += [(q[c], q[a], r[a]), (q[c], r[a], r[c])]
    return P, NN, np.r_[uv, uu, uu], np.r_[W[iu], W[k], W[k]], np.r_[T, np.array(f)]
def liscia_bordo(V, F, giri=14):
    """L'orlo corre liscio: si fa scivolare lungo se stesso, non sfrangiato dalla semplificazione."""
    b = S.bordo_di(F); a, c = np.r_[b[:, 0], b[:, 1]], np.r_[b[:, 1], b[:, 0]]; n = np.bincount(a, minlength=len(V)); q = n == 2; V = V.copy()
    for _ in range(giri): m = np.stack([np.bincount(a, V[c, i], len(V)) / np.maximum(n, 1) for i in range(3)], 1); V[q] = V[q] * .5 + m[q] * .5
    return V
def senza_punte(V, F, W, giri=4):
    """Via i triangoli attaccati per un lato solo (le punte della frangia), poi l'orlo si liscia senza accorciarsi."""
    for _ in range(giri):
        b = S.bordo_di(F); h = lambda a: a[..., 0].astype(np.int64) * len(V) + a[..., 1]; B = set(h(b).tolist()); e = np.stack([np.isin(h(np.sort(F[:, [i, (i + 1) % 3]], 1)), list(B)) for i in range(3)], 1); via = e.sum(1) >= 2
        if not via.any(): break
        F = F[~via]
    u, inv = np.unique(F, return_inverse=True); V, W, F = V[u].copy(), W[u], inv.reshape(-1, 3); b = S.bordo_di(F)
    if len(b):
        a, c = np.r_[b[:, 0], b[:, 1]], np.r_[b[:, 1], b[:, 0]]; n = np.bincount(a, minlength=len(V)); q = np.where(n == 2)[0]
        for k in range(24): m = np.stack([np.bincount(a, V[c, i], len(V)) for i in range(3)], 1)[q] / 2; V[q] += (m - V[q]) * (.5 if k % 2 == 0 else -.5)
    return V, F, W
def monta(V, F, W, carte, scegli, bordo=True):
    if len(F) > 300: V, F, W = senza_punte(V, F, W)
    N = S.normali(V, F); i, uv, T, _ = S.srotola(V, F, N, carte, scegli); return orlo(V, F, N, W, i, uv, T) if bordo and len(S.bordo_di(F)) else (V[i], N[i], uv, W[i], T)
def pezzi():
    c = capi.corpo(); nomi = list(c.nomi); out, img, mas = {}, {}, {}
    def quarto(liv, n): return liv + [S.riduci(*liv[-1], n)]
    import warnings; warnings.filterwarnings('ignore')
    for n in CAPI:
        r = getattr(capi, 'fai_' + n)(c, False); L = quarto(r['livelli'], 130); img[n], mas[n] = r['img'], r['masch']; giri = 40 if n == 'dirndl' else 6; quali = (lambda P: np.abs(P[:, 0]) < .3) if n in ('calzoni', 'cuoio') else None
        out[n] = [monta(v, f, S.pesi(v, c, quali, F=f, giri=max(2, giri // (1 + 2 * k))), r['carte'], r['scegli'], k < 2) + (0,) for k, (v, f) in enumerate(L)]; print(n, [len(o[4]) for o in out[n]], flush=True)
    o, img['corpo'], mas['corpo'] = pelle.corpo(c)
    for n, p in o.items(): out[n] = [monta(v, f, S.pesi(v, c, (lambda P: np.abs(P[:, 0]) < .3) if n in ('gambe', 'bacino') else None, F=f, giri=3), p['carte'], p['scegli'], False) + (0,) for v, f in quarto(p['livelli'], 40)]
    H, tutti = pelle.teste(nomi); Z = lambda W: np.c_[W, np.zeros((len(W), len(tutti) - W.shape[1]))]
    for n in out: out[n] = [(P, N, u, Z(W), F, t) for P, N, u, W, F, t in out[n]]
    for n, l in H.items(): out[n] = [(P, N, u, W, F, 0) for P, N, u, W, F in l + [pelle.riduci_uv(l[2][0], l[2][4], l[2][2], l[2][3], 70)]]
    M = pelle.mani(c, nomi); U = np.concatenate([M['guanti'][0][2], M['mani'][0][2]]); a, b = U.min(0) - .004, U.max(0) + .004; print('mani uv', a, b)
    for n, l in M.items(): out[n] = [(P, N, (u - a) / (b - a), Z(W), F, 0) for P, N, u, W, F in l + [pelle.riduci_uv(l[2][0], l[2][4], l[2][2], l[2][3], 24)]]
    def pezzo_uv(f): I = Image.open(f'{base.ATLETI}/{f}').convert('RGB'); w, h = I.size; return I.crop([int(v) for v in (a[0] * w, a[1] * h, b[0] * w, b[1] * h)]).resize((1024, 1024), Image.LANCZOS)
    g = lambda I: np.dstack([(q := np.asarray(I).astype(np.float32) / 255)[..., 0], 1 - q[..., 1], np.ones(q.shape[:2])]); img['mani'], mas['mani'] = g(pezzo_uv('tu_n.jpg')), np.asarray(pezzo_uv('tu_c.jpg')) / 255
    for n in ('tu', 'maestro'):
        t = base.leggi(n)['testa']; I = Image.open(f'{base.ATLETI}/{n}_tn.jpg').convert('RGB').resize((1024, 1024)); im = g(I); u, inv = np.unique(np.round(t['P'], 5), axis=0, return_inverse=True); ao = S.ombra(u, inv.ravel()[t['I']], [], .05, 64)[inv.ravel()]; q, p = S.stendi(t['UV'], t['I'], np.clip(ao, 0, 1)[:, None], 1024); q = S.allarga(np.dstack([q, q]), p)[..., 0]
        capo = np.asarray(Image.open(QUI + '/maschere.png'))[..., 0:1] / 255.; capo = np.where(np.mgrid[0:1024, 0:1024][0][..., None] < 560, capo, 0); im[..., :2] = im[..., :2] * (1 - capo) + .5 * capo; im[..., 2] = np.where(q > 0, .25 + .75 * q, 1); img['testa_' + n] = im; mas['testa_' + n] = np.asarray(Image.open(f'{QUI}/pelle_{n}.png')) / 255
    r = g(Image.open(QUI + '/rughe_n.png')); img['rughe'] = r; mas['rughe'] = np.asarray(Image.open(QUI + '/maschere.png'))[..., :3] / 255
    acc, img['accessori'], mas['accessori'] = pickle.load(open(QUI + '/accessori.pkl', 'rb')); k = {n: i for i, n in enumerate(tutti)}
    for n, o in acc.items():
        L, sc = accessori.carta(n, o['alto'][0][:, 1].min(), o['alto'][0][:, 1].max()); out[n] = []
        for q, (v, f) in enumerate(quarto(o['livelli'], 36)):
            W = np.zeros((len(v), len(tutti))); y = v[:, 1]
            if n == 'cappuccio': W[:, k['Spine2']] = .7; W[:, k['Neck']] = .3
            elif n == 'barbone': j = S.liscio(1.632, 1.60, y); W[:, k['Mandibola']] = j; W[:, k['Head']] = 1 - j
            elif n in ('lunghi', 'coda'): j = S.liscio(1.62, 1.44, y) * .55; W[:, k['Neck']] = j; W[:, k['Head']] = 1 - j
            else: W[:, k['Head']] = 1
            N = S.normali(v, f); i, uv, T, _ = S.srotola(v, f, N, L, sc); z = accessori.zone(n, v[f].mean(1)); key = i[T] * 8 + z[:, None]                                # la tinta sta sulle facce: si sdoppiano i vertici di confine
            kk = np.c_[T.ravel(), np.repeat(z, 3)]; uq, inv = np.unique(kk, axis=0, return_inverse=True); a = uq[:, 0]; out[n].append((v[i][a], N[i][a], uv[a], W[i][a], inv.reshape(-1, 3), uq[:, 1]))
    out['scarponi'] = []
    for l in pelle.scarponi(c): o = np.cumsum([0] + [len(g[0]) for g in l]); out['scarponi'].append(tuple(np.concatenate([g[i] for g in l]) for i in range(3)) + (Z(np.concatenate([g[3] for g in l])), np.concatenate([g[4] + d for g, d in zip(l, o)]), np.concatenate([g[5] for g in l])))
    pickle.dump((out, img, mas, tutti), open(QUI + '/pezzi.pkl', 'wb')); print({n: [len(o[4]) for o in l] for n, l in out.items()})
def strato(n): return STRATI.index(n) if n in STRATI else 6 if n in pelle.PEZZI else 10 if n == 'guanti' else 255 if n == 'scarponi' else 7
def alta(lato=2048):
    """Le stesse stoffe a 2048, solo per i computer: stesse forme e stesse UV, pieghe, cuciture e trapunte più fini. I telefoni non le scaricano."""
    import functools, warnings; warnings.filterwarnings('ignore'); c = capi.corpo(); capi.finisci = functools.partial(capi.finisci, lato=lato); d = FUORI + '/alta'; os.makedirs(d, exist_ok=True)
    j = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{d}/{f}', quality=q, optimize=True)
    for n in CAPI: r = getattr(capi, 'fai_' + n)(c, False); k = STRATI.index(n); j(r['img'], f'r{k}.jpg', 80); j(r['masch'], f'c{k}.jpg', 74); print(n, flush=True)
    _, i, m = pelle.corpo(c, lato); k = STRATI.index('corpo'); j(i, f'r{k}.jpg', 78); j(m, f'c{k}.jpg', 74); _, i, m = accessori.tutti(c, lato=lato); k = STRATI.index('accessori'); j(i, f'r{k}.jpg', 80); j(m, f'c{k}.jpg', 78)
    print('alta', sum(os.path.getsize(f'{d}/{f}') for f in os.listdir(d)) // 1024, 'kB')
def nel_polsino(c, P):
    """Il gambale del guanto si stringe dove entra nella manica: prima spuntava a macchie dalla stoffa."""
    P = P.copy(); u, _ = capi.braccio(c, P)
    for v in (1, -1): p, q = capi.bracci(c, v); d = (q - p) / np.linalg.norm(q - p); k = P[:, 0] * v > 0; C = p + ((P - p) @ d)[:, None] * d; m = (.42 * S.liscio(.985, .945, u))[:, None]; P[k] = (P * (1 - m) + C * m)[k]
    return P
def spalle_tonde(W, tutti):
    """Due ossa d'aiuto in coda (vedi AIUTI in src/persone-corpo.js): girano a metà fra clavicola e braccio. Prendono i punti contesi fra petto e braccio, così il deltoide resta tondo e la manica fa la piega sotto l'ascella invece di schiacciarsi."""
    k = {n: i for i, n in enumerate(tutti)}; W = np.c_[W, np.zeros((len(W), 2))]; petto = [k[n] for n in ('Spine', 'Spine1', 'Spine2', 'Neck')]
    for j, l in enumerate('LR'):
        b = k[l + '_UpperArm']; T = petto + [k[l + '_Clavicle']]; wt = W[:, T].sum(1); m = np.minimum(W[:, b], wt) * .92; W[:, T] *= (1 - m / np.maximum(wt, 1e-6))[:, None]; W[:, b] -= m; W[:, len(tutti) + j] = 2 * m
    return W
def cuci():
    out, img, mas, tutti = pickle.load(open(QUI + '/pezzi.pkl', 'rb')); c = capi.corpo(); VV, II, meta, nv, ni = [], [], {}, 0, 0
    for n, l in out.items():
        meta[n] = dict(strato=strato(n), liv=[])
        for P, N, uv, W, F, t in l:
            W = spalle_tonde(W, tutti)
            if n == 'guanti': P = nel_polsino(c, P)
            o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); q = np.floor(w * 255).astype(int); q[:, 0] += 255 - q.sum(1); o = np.where(q > 0, o, o[:, :1]); r = np.zeros(len(P), np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('t', 'u1'), ('u', '<u2', 2), ('b', 'u1', 4), ('w', 'u1', 4)]))
            r['p'] = np.round(P / 2.2 * 32767); r['n'] = np.round(np.clip(N, -1, 1) * 127); r['t'] = t; r['u'] = np.round(np.clip(uv, 0, 1) * 65535); r['b'] = o; r['w'] = q; F = F[np.ptp(F, axis=1) > 0]; VV.append(r.tobytes()); II.append(F.astype('<u2').tobytes()); meta[n]['liv'].append([nv, len(P), ni, F.size]); nv += len(P); ni += F.size
    v, i = b''.join(VV), b''.join(II); open(FUORI + '/persone.bin', 'wb').write(v + i); P0 = c.ossa; ossa = [[n, tutti.index(pa) if (pa := c.padri[n] if n in P0 else testa.OSSA_VISO[n][0]) in tutti else -1, *[round(float(x), 5) for x in (P0[n] if n in P0 else testa.OSSA_VISO[n][1])]] for n in tutti]
    json.dump(dict(passo=22, vertici=nv, indici=ni, scala=2.2, strati=STRATI + ['pelle_donna'], ossa=ossa, pezzi=meta), open(FUORI + '/persone.json', 'w'), separators=(',', ':'))
    j = lambda a, f, q: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{FUORI}/{f}', quality=q, subsampling=0, optimize=True)
    for f in os.listdir(FUORI): f.endswith('.jpg') and os.remove(f'{FUORI}/{f}')
    for k, n in enumerate(STRATI): j(img[n], f'r{k}.jpg', 78); j(mas[n], f'c{k}.jpg', 84 if k in (8, 9, 10) else 72)
    j(np.asarray(Image.open(QUI + '/pelle_donna.png')) / 255, 'c12.jpg', 84); print('vertici', nv, 'triangoli', ni // 3, 'bin', len(v + i) // 1024, 'kB; totale', sum(os.path.getsize(f'{FUORI}/{f}') for f in os.listdir(FUORI)) // 1024, 'kB')
if __name__ == '__main__': globals()[sys.argv[1]]()
