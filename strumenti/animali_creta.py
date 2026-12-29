"""Vista veloce della sola forma, senza pelo né colori: python3 strumenti/animali_creta.py lupo[,volpe] file.jpg [testa|corpo|tutto]
Serve mentre si scolpisce: pochi secondi invece di minuti."""
import os, sys, time
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
from PIL import Image, ImageDraw
import animali as A

def forma(nome, fine=1.25):
    from animali_forme import SPECIE
    S = SPECIE[nome]; s, J, H, av, su = A.quadrupede(S); P = [q[0] if not isinstance(q[0], tuple) else np.array([[*q[0][1], *q[0][2][:2]]]) for q in s.pezzi]
    pt = np.vstack([p[:, :3] for p in P]); r = max(p[:, 3:6].max() for p in P); lo, hi = pt.min(0) - r - .02, pt.max(0) + r + .02; m = max(abs(lo[0]), hi[0]); lo[0], hi[0] = -m, m
    V, F = A.maglia(s, S['voxel'] * fine, lo, hi); N = A.normali(V, F); pezzi = [(V, F, N, np.full(len(V), .62))]
    for (v, f), osso, mat, _ in S['pezzi'](S, H):
        if (np.isscalar(osso) or isinstance(osso, str)) and (np.isscalar(mat) or 9 not in np.unique(mat)): f = f[:, ::-1] if A.volume_locale(v, f) < 0 else f
        g = np.full(len(v), mat, float) if np.isscalar(mat) else mat; pezzi.append((v, f, A.normali(v, f), np.where(g == 4, .04, np.where(g == 3, .35, np.where(g == 9, .25, .55)))))
    return S, J, H, pezzi

def ritratto(pezzi, az, alzo, centro, largo, W, Hh, seme=0):
    a, e = np.radians(az), np.radians(alzo); d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); r = np.array([np.cos(a), 0, -np.sin(a)]); u = np.cross(d, r); u = u if u[1] > 0 else -u
    r = np.cross(u, d); rng = np.random.default_rng(seme); px = largo / W; img = np.full(W * Hh, .30); X, Z, C, NN = [], [], [], []
    for V, F, N, c in pezzi:
        a_, b_, c_ = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; ar = np.linalg.norm(np.cross(b_ - a_, c_ - a_), axis=1) / 2; vede = ((np.cross(b_ - a_, c_ - a_) @ d) > 0) | True; q = np.maximum(1, np.ceil(ar / px ** 2 * 2.6).astype(int)) * vede; t = np.repeat(np.arange(len(F)), q)
        s1, s2 = np.sqrt(rng.random(len(t))), rng.random(len(t)); w = np.stack([1 - s1, s1 * (1 - s2), s1 * s2], 1); P = np.einsum('ij,ijk->ik', w, V[F[t]]); n = np.einsum('ij,ijk->ik', w, N[F[t]])
        X.append(np.stack([(P - centro) @ r, (P - centro) @ u], 1)); Z.append((P - centro) @ d); NN.append(n); C.append(np.einsum('ij,ij->i', w, c[F[t]]))
    X, Z, C, NN = np.vstack(X), np.concatenate(Z), np.concatenate(C), np.vstack(NN); NN /= np.linalg.norm(NN, axis=1)[:, None] + 1e-9
    i, j = np.floor(X[:, 0] / px + W / 2).astype(int), np.floor(Hh / 2 - X[:, 1] / px).astype(int); ok = (i >= 0) & (i < W) & (j >= 0) & (j < Hh); L = r * -.45 + u * .75 + d * .5; L /= np.linalg.norm(L); luce = C * (.22 + .85 * np.clip(NN @ L, 0, 1) + .22 * np.clip(NN @ -r, -1, 1).clip(0) + .15 * NN[:, 1].clip(0)); lucido = np.clip(NN @ ((L + d) / np.linalg.norm(L + d)), 0, 1) ** 40; luce = luce + .18 * lucido
    k = np.nonzero(ok)[0]; k = k[np.argsort(Z[k])]; img[j[k] * W + i[k]] = luce[k]; return Image.fromarray((np.clip(img.reshape(Hh, W), 0, 1) ** (1 / 2.0) * 255).astype(np.uint8))

if __name__ == '__main__':
    fuori, cosa = sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'tutto'); righe = []
    for nome in sys.argv[1].split(','):
        t = time.time(); S, J, H, pz = forma(nome, float(os.environ.get('FINE', 1.25))); V = pz[0][0]; lo, hi = V.min(0), V.max(0); c = (lo + hi) / 2; L = max(hi[2] - lo[2], (hi[1] - lo[1]) * 1.25) * 1.06; W, Hh = 620, 500; te = J['testa'] * .45 + J['muso'] * .55; lt = np.linalg.norm(J['muso'] - J['testa']) * 2.3; b = np.array([0, c[1], c[2]])
        corpo = [(90, 4, b, L), (52, 12, b, L), (0, 5, np.array([0, c[1], 0]), L * .9), (180, 5, np.array([0, c[1], 0]), L * .9)]; testa = [(90, 2, te, lt), (48, 8, te, lt), (0, 4, te, lt * .9), (30, 40, te, lt)]
        for q in ((corpo,) if cosa == 'corpo' else (testa,) if cosa == 'testa' else (corpo, testa)):
            R = Image.new('L', (W * 4, Hh)); [R.paste(ritratto(pz, *v, W, Hh), (i * W, 0)) for i, v in enumerate(q)]; ImageDraw.Draw(R).text((8, 6), nome, fill=255); righe.append(R)
        print(nome, f"{time.time() - t:.1f} s  alto {hi[1]:.2f}  garrese {np.interp(J['scapolaS'][2], [q[0] for q in S['dorso']], [q[1] for q in S['dorso']]):.2f}  largo {hi[0] * 2:.2f}  lungo {hi[2] - lo[2]:.2f}  testa {np.linalg.norm(J['muso'] - H(S['testa']['profilo'][0][0], 0)):.3f}", flush=True)
    f = Image.new('L', (righe[0].width, sum(r.height for r in righe))); y = 0
    for r in righe: f.paste(r, (0, y)); y += r.height
    f.save(fuori, quality=88)
