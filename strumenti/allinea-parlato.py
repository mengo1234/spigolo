"""Allineamento forzato dei suoni alle voci incise. Lo lancia allinea-parlato.mjs.
Un modello a tre stati per suono, imparato da zero sulle sole registrazioni del gioco (partenza uniforme, poi Viterbi e riadattamento)."""
import os
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import json, subprocess, sys, time
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from scipy.fft import dct

DOVE = Path(sys.argv[1]); VOCI = Path('public/voci'); FS = 16000; SALTO = 80; FIN = 320
SUONI = '_aeiouyOQjwpbmfvtdnlrszSCGTkgNLhx'; S3 = 3 * len(SUONI)
PRONTO = sys.argv[sys.argv.index('--modello') + 1] if '--modello' in sys.argv else None # un modello già imparato: si salta l'addestramento
FILI = min(4, os.cpu_count() or 1)

def banco(n=26, nf=512):
    mel = lambda f: 1127 * np.log(1 + f / 700); inv = lambda m: 700 * (np.exp(m / 1127) - 1)
    p = inv(np.linspace(mel(90), mel(7600), n + 2)); f = np.arange(nf // 2 + 1) * FS / nf
    return np.maximum(0, np.minimum((f - p[:-2, None]) / (p[1:-1] - p[:-2])[:, None], (p[2:, None] - f) / (p[2:] - p[1:-1])[:, None]))
BANCO = banco()

def tratti(pacco_tagli):
    """Coefficienti cepstrali a passi di 5 ms, normalizzati sulla battuta."""
    pacco, tagli = pacco_tagli
    y = onda(pacco); out = []
    for i, da, dura in tagli:
        x = y[round(da * FS):round((da + dura) * FS)]; n = max(1, len(x) // SALTO)
        x = np.pad(x, (FIN // 2, FIN)); x = np.append(x[0], x[1:] - .97 * x[:-1])
        f = np.lib.stride_tricks.sliding_window_view(x, FIN)[::SALTO][:n] * np.hamming(FIN)
        P = np.abs(np.fft.rfft(f, 512)) ** 2; L = np.log(P @ BANCO.T + 1e-7); c = dct(L, axis=1, norm='ortho')[:, :13]
        e = c[:, 0].copy(); c[:, 1:] -= c[:, 1:].mean(0); c[:, 0] -= np.percentile(e, 95)
        def delta(a, k=4):
            q = np.pad(a, ((k, k), (0, 0)), 'edge'); return sum(j * (q[k + j:len(q) - k + j] - q[k - j:len(q) - k - j]) for j in range(1, k + 1)) / (2 * sum(j * j for j in range(1, k + 1)))
        d = delta(c); out.append((i, np.hstack([c, d * 3, delta(d) * 6]).astype(np.float32)))
    return out

def stati(parole):
    """Stati in fila, silenzio facoltativo prima, fra le parole e dopo. salta[i]: si può arrivare dallo stato i - salta[i]."""
    s, salta, chi = [], [], []
    def metti(c, k=0):
        n = SUONI.index(c)
        for j in range(3): s.append(3 * n + j); salta.append(k if j == 0 else 0); chi.append(c)
    metti('_')
    for w in parole:
        for j, c in enumerate(w): metti(c, 4 if j == 0 else 0)
        metti('_')
    return np.array(s), np.array(salta), chi

def viterbi(E, salta):
    T, N = E.shape; D = np.full(N, -1e9); D[0] = E[0, 0]; D[3] = E[0, 3] if N > 3 else -1e9
    B = np.zeros((T, N), np.int8); J = np.flatnonzero(salta)
    for t in range(1, T):
        a = np.empty(N); a[0] = -1e9; a[1:] = D[:-1]; m = a > D; best = np.where(m, a, D); b = m.astype(np.int8)
        j = J[J >= 4]; q = D[j - 4]; k = q > best[j]; best[j[k]] = q[k]; b[j[k]] = 4
        D = best + E[t]; B[t] = b
    n = N - 1 if D[N - 1] >= D[N - 4] else N - 4; P = np.empty(T, int)
    for t in range(T - 1, -1, -1): P[t] = n; n -= int(B[t, n])
    return P, D.max() / T

def verosimile(X, M, quali):
    """Log verosimiglianza di ogni quadro per gli stati chiesti."""
    u, inv = np.unique(quali, return_inverse=True); pesi, mu, prec, cost = M
    q = np.empty((len(X), len(u)), np.float32); X2 = X * X
    for k, s in enumerate(u):
        g = cost[s] - .5 * (X2 @ prec[s].T - 2 * X @ (mu[s] * prec[s]).T); m = g.max(1); q[:, k] = m + np.log(np.exp(g - m[:, None]).sum(1))
    return q[:, inv]

W = {}
def allinea(a):
    i, giro = a
    if W['giro'] != giro: W['M'] = None if giro == 0 else tuple(np.load(PRONTO or DOVE / f'modello-{giro}.npz').values()); W['giro'] = giro
    X = np.asarray(W['X'][i]); s, salta, chi = W['S'][i]
    if W['M'] is None: # partenza: silenzio dove l'energia è bassa, il resto in parti uguali
        e = X[:, 0]; vivi = np.flatnonzero(e > e.max() - 9); a0, b0 = (vivi[0], vivi[-1] + 1) if len(vivi) else (0, len(X))
        suona = np.flatnonzero(np.array(chi) != '_'); P = np.zeros(len(X), int); P[b0:] = len(s) - 1
        P[a0:b0] = suona[np.minimum(len(suona) - 1, np.arange(b0 - a0) * len(suona) // max(1, b0 - a0))]; return i, P, 0
    if len(X) < len(s): return i, None, 0
    P, v = viterbi(verosimile(X, W['M'], s), salta); return i, P, v

def prepara(dove, S):
    # I tratti stanno in un file solo, letto da tutti i processi senza copiarlo.
    T = np.load(Path(dove) / 'tratti.npy', mmap_mode='r'); W['X'] = Fette(T, np.load(Path(dove) / 'inizi.npy')); W['S'] = S; W['giro'] = -1

class Fette:
    def __init__(self, T, da): self.T, self.da = T, da
    def __getitem__(self, i): return self.T[self.da[i]:self.da[i + 1]]
    def __len__(self): return len(self.da) - 1

def adatta(X, S, vie, n, caso):
    """Nuove miscele di n gaussiane per stato, dai quadri assegnati."""
    tutti = [[] for _ in range(S3)]
    for i, P in vie.items():
        if P is None: continue
        s = S[i][0][P]; o = np.argsort(s, kind='stable'); u, dove = np.unique(s[o], return_index=True)
        for k, q in zip(u, np.split(X[i][o], dove[1:])): tutti[k].append(q)
    D = X.T.shape[1]; base = np.concatenate([np.concatenate(t) for t in tutti if t][:40]).var(0); mu = np.zeros((S3, n, D)); prec = np.ones((S3, n, D)); cost = np.full((S3, n), -1e6); pesi = np.zeros((S3, n))
    for k, t in enumerate(tutti):
        if not t: continue
        x = np.concatenate(t); x = x[caso.choice(len(x), 6000, False)] if len(x) > 6000 else x; m = min(n, max(1, len(x) // 40)); c = x[caso.choice(len(x), m, False)] if m > 1 else x.mean(0)[None]; sd = x.std(0) + 1e-3
        for _ in range(7 if m > 1 else 1):
            d = ((x / sd) ** 2).sum(1)[:, None] - 2 * (x / sd) @ (c / sd).T + ((c / sd) ** 2).sum(1); z = d.argmin(1); c = np.array([x[z == j].mean(0) if (z == j).any() else c[j] for j in range(m)])
        for j in range(m):
            y = x[z == j] if m > 1 else x
            if len(y) < 5: continue
            v = np.maximum(y.var(0), .06 * base); pesi[k, j] = len(y) / len(x); mu[k, j] = c[j]; prec[k, j] = 1 / v; cost[k, j] = np.log(pesi[k, j]) - .5 * (np.log(2 * np.pi * v).sum() + (c[j] ** 2 / v).sum())
    return pesi, mu.astype(np.float32), prec.astype(np.float32), cost.astype(np.float32)

def onda(pacco):
    """La registrazione a FS campioni al secondo. Quando il PC è carico Windows a volte rifiuta di avviare ffmpeg: si riprova."""
    for prova in range(5):
        try: return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-threads', '1', '-i', str(VOCI / (pacco + '.ogg')), '-f', 'f32le', '-ac', '1', '-ar', str(FS), 'pipe:1'], check=True, stdout=subprocess.PIPE).stdout, '<f4')
        except OSError:
            if prova == 4: raise
            time.sleep(1 + prova)

def rifinisci(a):
    """Il modello è in ritardo di due o tre centesimi quando un suono finisce: ogni confine va sul salto che si vede nell'onda (soffio delle s, chiusura e scoppio
    delle occlusive), se c'è ed è vicino. Inizio e fine della frase vanno dove la voce comincia e smette davvero."""
    pacco, tagli = a; y = onda(pacco); out = []; VOC, SOF, TAP = set('aeiouyOQjw'), set('szSTCGfx'), set('pbmtdkgnv')
    for i, da, dura, tempi, parole, pause in tagli:
        x = y[round(da * FS):round((da + dura) * FS)]; n = max(0, len(x) - 320) // 40; b = [q[1] for q in tempi]; nomi = [q[0] for q in tempi]
        if n > 60:
            P = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, 320)[::40][:n] * np.hanning(320))) ** 2; tot = P[:, 4:].sum(1) + 1e-9
            soffio = P[:, 70:].sum(1) / tot; voce = 10 * np.log10(P[:, 4:60].sum(1) + 1e-9); E = 10 * np.log10(tot); vivi = np.flatnonzero(E > np.percentile(E, 95) - 36); ora = lambda j: (j * 40 + 160) / FS
            for k in range(len(b) - 1):
                s0, s1, c = nomi[k], nomi[k + 1], b[k]; prova = (soffio, 1, .25) if s0 in VOC and s1 in SOF else (soffio, -1, .25) if s0 in SOF and s1 in VOC else (voce, -1, 6) if s0 in VOC and s1 in TAP else (voce, 1, 6) if s0 in TAP and s1 in VOC else None
                if not prova: continue
                A, segno, soglia = prova; primo = max((b[k - 1] if k else 0) + .02, c - .07); ultimo = min((b[k] + b[k + 1]) / 2, c + .05); j = np.arange(max(6, int((primo * FS - 160) / 40)), min(n - 7, int((ultimo * FS - 160) / 40)))
                if len(j) < 3: continue
                C = np.r_[0, np.cumsum(A)]; d = segno * (C[j + 6] - 2 * C[j] + C[j - 6]) / 6; m = int(np.argmax(d * np.exp(-((ora(j) - c) / .07) ** 2)))
                if d[m] > soglia: b[k] = float(ora(j[m]))
            # I tagli sono stretti e il modello spesso non lascia silenzio ai bordi: si mette qui, dove la voce non c'è ancora o non c'è più.
            if nomi[0] != '_': nomi.insert(0, '_'); b.insert(0, 0)
            if nomi[-1] != '_': nomi.append('_'); b.append(b[-1])
            b[0] = max(0, min(b[1] - .03, ora(vivi[0]) - (.05 if nomi[1] in TAP else .012))); b[-2] = max(b[-3] + .03, min(b[-2], ora(vivi[-1]) + .012))
            # Fra una parola e l'altra il modello dà il silenzio alla vocale di prima, e la bocca resterebbe aperta: dove la voce tace davvero si mette una pausa.
            if sum(q != '_' for q in nomi) == sum(map(len, parole)) and nomi[0] == nomi[-1] == '_' and '_' not in nomi[1:-1]:
                tace = np.r_[0, (E < np.percentile(E, 95) - 30).astype(int), 0]; salti = np.flatnonzero(np.diff(tace)); capi = np.cumsum([len(w) for w in parole])[:-1]; usati = set(); nuovi = []
                for p0, p1 in zip(salti[::2], salti[1::2]):
                    z0, z1 = float(ora(p0)), float(ora(p1 - 1))
                    if z0 < b[1] or z1 > b[-3]: continue
                    lontano = lambda c: max(z0 - b[c], b[c] - z1, 0) # c: ultimo suono della parola; il silenzio iniziale sta al posto 0
                    scelte = [(lontano(c) - (.12 if pause[w] else 0), c, w) for w, c in enumerate(capi) if c not in usati and lontano(c) < (.2 if pause[w] else .08) and z1 - z0 > (.07 if pause[w] else .13)]
                    if scelte: _, c, w = min(scelte); usati.add(c); nuovi.append((int(c), z0 + .015, z1 - (.05 if nomi[c + 1] in TAP else .01)))
                for c, z0, z1 in sorted(nuovi, reverse=True):
                    if z1 - z0 < .04: continue
                    prima, dopo = b[:c + 1], b[c + 1:]; prima[c] = z0
                    for k in range(c - 1, -1, -1): prima[k] = min(prima[k], prima[k + 1] - .025) if k else min(prima[k], prima[k + 1])
                    for k in range(len(dopo) - 1): dopo[k] = max(dopo[k], (dopo[k - 1] if k else z1) + .025)
                    if dopo[-1] < (dopo[-2] if len(dopo) > 1 else z1) or min(prima) < 0: continue
                    b = prima + [z1] + dopo; nomi = nomi[:c + 1] + ['_'] + nomi[c + 1:]
        out.append((i, [[s, round(q, 3)] for s, q in zip(nomi, b)]))
    return out

def finale(L, gruppi, fili):
    grezzi = json.loads((DOVE / 'tempi-grezzi.json').read_text()); esito = list(grezzi)
    for r in fili.imap_unordered(rifinisci, [(p, [(i, a, d, grezzi[i], L[i]['parole'], L[i]['pause']) for i, a, d in t if grezzi[i]]) for p, t in gruppi.items()], 4):
        for i, q in r: esito[i] = q
    (DOVE / 'tempi.json').write_text(json.dumps(esito))

if __name__ == '__main__':
    t0 = time.time(); L = json.loads((DOVE / 'lavoro.json').read_text('utf8')); gruppi = {}
    for i, q in enumerate(L): gruppi.setdefault(q['pacco'], []).append((i, q['da'], q['dura']))
    ora = lambda: f'{time.time() - t0:.0f} s'
    if '--rifinisci' in sys.argv:
        with Pool(FILI) as p: finale(L, gruppi, p)
        print('rifiniti in', ora()); sys.exit()
    if not (DOVE / 'tratti.npy').exists() or '--nuovi' in sys.argv:
        X = [None] * len(L)
        with Pool(FILI) as p:
            for r in p.imap_unordered(tratti, gruppi.items(), 4):
                for i, x in r: X[i] = x
        np.save(DOVE / 'inizi.npy', np.r_[0, np.cumsum([len(x) for x in X])]); np.save(DOVE / 'tratti.npy', np.concatenate(X)); del X
    X = Fette(np.load(DOVE / 'tratti.npy', mmap_mode='r'), np.load(DOVE / 'inizi.npy')); print('tratti', len(X.T), 'quadri', ora(), flush=True)
    S = [stati(q['parole']) for q in L]; caso = np.random.default_rng(28); campione = [i for i in caso.permutation(len(L)) if len(X[i]) < 700][:900]
    with Pool(FILI, prepara, (str(DOVE), S)) as p:
        for giro, n in [(9, 0)] if PRONTO else enumerate([1, 1, 1, 1, 2, 2, 4, 4, 8, 0]):
            quali = range(len(L)) if n == 0 else campione
            R = p.map(allinea, [(int(i), giro) for i in quali], 25); print(giro, n, 'verosimiglianza', round(float(np.mean([v for *_, v in R])), 3), ora(), flush=True)
            if n: np.savez(DOVE / f'modello-{giro + 1}.npz', *adatta(X, S, {i: P for i, P, _ in R}, n, caso))
    esito = [None] * len(L)
    for i, P, _ in R:
        if P is None: continue
        chi = S[i][2]; u = P // 3; cambi = np.flatnonzero(np.diff(u)) + 1; esito[i] = [[chi[3 * u[a]], round(b * SALTO / FS, 3)] for a, b in zip(np.r_[0, cambi], np.r_[cambi, len(P)])]
    (DOVE / 'tempi-grezzi.json').write_text(json.dumps(esito))
    with Pool(FILI) as p: finale(L, gruppi, p)
    print('saltati', sum(e is None for e in esito), 'in', ora())
