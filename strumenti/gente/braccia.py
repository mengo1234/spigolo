# Le braccia nude rifatte in Blender: anelli puliti e fitti al gomito, l'osso della punta, i due ossicini ai lati, il polso che combacia con la mano.
# Uso: blender -b -P strumenti/gente/braccia.py -- <da.json> <cartella d'uscita> [foto.png]     (da.json lo scrive strumenti/gente/braccia-da.mjs)
# Il disegno della pelle resta quello: le sue coordinate sono un cilindro attorno al braccio (u l'angolo, v la lunghezza).
import bpy, sys, json, os, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
da, fuori, *foto = sys.argv[sys.argv.index('--') + 1:]; d = json.load(open(da)); os.makedirs(fuori, exist_ok=True)
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G = lambda x, c, l: np.exp(-((x - c) / l) ** 2); uni = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
OM, GO, PO = (np.array(d['ossa'][k][1]) for k in ('L_UpperArm', 'L_Forearm', 'L_Hand')); u1, u2 = uni(GO - OM), uni(PO - GO); L1, L2 = np.linalg.norm(GO - OM), np.linalg.norm(PO - GO)
src = d['braccia_vicino']; V = np.array(src['V'], float); T = np.array(src['I']).reshape(-1, 3); T = T[(V[T, 0] > 0).all(1)]
bv = BVHTree.FromPolygons([Vector(p) for p in V[:, :3]], T.tolist()); a = uni(np.cross([0, 0, 1.], u2)); b = np.cross(u2, a)
f0 = (V[:, :3] - GO) @ u2 / L2; q = V[(V[:, 0] > 0) & (abs(f0 - .5) < .4)]; r = q[:, :3] - GO; an = np.degrees(np.arctan2(r @ a, r @ b)); an = np.where(an < -96, an + 360, an); k = (an > -85) & (an < 250)
U = np.polyfit(an[k], q[k, 7], 1); g = np.c_[f0[(V[:, 0] > 0) & (abs(f0 - .5) < .4)], np.ones(len(q))]; W_ = np.linalg.lstsq(g, q[:, 8], rcond=None)[0]; print('u', U, 'v', W_)
def centro(s):
    """Punto e verso dell'asse a s metri dal gomito (- verso la spalla): la piega di riposo e' arrotondata."""
    h = .035; k = np.clip((s + h) / (2 * h), 0, 1); t = uni(u1 * (1 - S(0, 1, k)) + u2 * S(0, 1, k)); p = GO + (u1 * s if s < 0 else u2 * s); c = (1 - abs(s) / h) ** 2 * h * .25 if abs(s) < h else 0
    return p + (u2 - u1) * c, t
def raggio(s, w):
    p, t = centro(s); x = uni(a - t * (a @ t)); y = np.cross(t, x); y = y if y @ b > 0 else -y; d_ = x * math.sin(w) + y * math.cos(w); o = p + d_ * .12; h = bv.ray_cast(Vector(o), Vector(-d_), .12)
    return (.12 - h[3] if h[0] is not None else np.nan), p, d_, t
# la forma di partenza, misurata fitta e lisciata: cosi' i triangoli accavallati spariscono
NS, NA = 220, 96; ss = np.linspace(-L1 * .86, L2 * .955, NS); aa = np.radians(np.linspace(-96, 264, NA, endpoint=False)); R = np.array([[raggio(s, w)[0] for w in aa] for s in ss])
for j in range(NA): c = R[:, j]; ok = ~np.isnan(c); R[:, j] = np.interp(ss, ss[ok], c[ok])
from numpy.fft import fft, ifft
def liscia(R, gs, ga):
    x = np.arange(-20, 21); k = np.exp(-(x / gs) ** 2 / 2); k /= k.sum(); Q = np.pad(R, ((20, 20), (0, 0)), 'reflect', reflect_type='odd'); Q = np.stack([np.convolve(Q[:, j], k, 'valid') for j in range(NA)], 1); f = np.fft.fftfreq(NA) * NA; return ifft(fft(Q, axis=1) * np.exp(-(f * ga * 2 * np.pi / NA) ** 2 / 2), axis=1).real
M = np.stack([np.median(np.stack([np.roll(np.roll(R, i, 0), j, 1) for i in (-3, -1, 0, 1, 3) for j in (-1, 0, 1)]), 0)])[0]; M[:4], M[-4:] = R[:4], R[-4:]; R = liscia(M, 3.2, 2.2)
# il gomito scolpito (metri): de = da che parte si chiude
de = uni(u2 - u1 * (u1 @ u2)); wd = math.atan2(de @ a, de @ b); f = np.cos(aa - wd); lat = np.sin(aa - wd); s_ = ss[:, None]; di, av = np.maximum(0, -f), np.maximum(0, f)
R = R + .0016 * G(s_, .006, .015) * di ** 5 + .0024 * G(s_, -.010, .014) * np.maximum(0, lat) ** 6 + .0020 * G(s_, -.008, .013) * np.maximum(0, -lat) ** 6 - .0022 * G(s_, .004, .020) * av ** 2 + .0022 * G(s_, .062, .035) * np.maximum(0, np.cos(aa - wd - .9)) ** 2
def leggi(s, w):
    i = np.interp(s, ss, np.arange(NS)); j = ((w - aa[0]) / (2 * np.pi) * NA) % NA; i0 = min(int(i), NS - 2); j0 = int(j) % NA; j1 = (j0 + 1) % NA; x, y = i - i0, j - int(j); return (R[i0, j0] * (1 - y) + R[i0, j1] * y) * (1 - x) + (R[i0 + 1, j0] * (1 - y) + R[i0 + 1, j1] * y) * x
def anelli(n, fitto):
    x = np.linspace(ss[0], ss[-1], 4000); de_ = 1 + fitto * G(x, 0, .040) + .5 * fitto * G(x, L2 * .95, .03); c = np.r_[0, np.cumsum((de_[1:] + de_[:-1]) / 2)]; return np.interp(np.linspace(0, c[-1], n), c, x)
from collections import OrderedDict
src_p = V[V[:, 0] > 0]; I_ = {k: v[0] for k, v in d['ossa'].items()}
def pesi(p, s):
    """Spalla: quelli di prima, mediati. Gomito e polso: passaggi netti e uguali tutt'attorno (gli stessi di ossa() in src/corpo-nudo.js)."""
    q = np.zeros(80); D2 = ((src_p[:, :3] - p) ** 2).sum(1); o = np.argsort(D2)[:12]
    for i in o:
        for c in range(4): q[int(src_p[i, 9 + c])] += src_p[i, 13 + c] / (D2[i] + 4e-5)
    q /= q.sum(); A, B, C = I_['L_UpperArm'], I_['L_Forearm'], I_['L_Hand']; br = q[A] + q[B] + q[C]; e = float(S(-.040, .040, s)); m = float(S(-.022, .022, s - L2)); alto = float(S(-.12, -.06, s)); w = q.copy(); w[[A, B, C]] = 0; w *= 1 - alto; r = 1 - w.sum(); w[A] += r * (1 - e); w[B] += r * e * (1 - m); w[C] += r * e * m
    o = np.argsort(-w)[:4]; k = np.round(255 * w[o] / w[o].sum()).astype(int); k[0] += 255 - k.sum(); return o.tolist(), k.tolist()
def braccio(n, na, fitto):
    P, UV, OS, F = [], [], [], []; rr = anelli(n, fitto) if np.isscalar(fitto) else np.array(fitto); n = len(rr)
    for i, s in enumerate(rr):
        for j in range(na + 1):
            w = math.radians(-96 + 360 * j / na); _, p, d_, t = raggio(s, w); P.append(p + d_ * leggi(s, w)); UV.append((U[0] * (-96 + 360 * j / na) + U[1], W_[0] * s / L2 + W_[1])); OS.append(None)
    for i in range(n - 1):
        for j in range(na): k = i * (na + 1) + j; q = (k, k + 1, k + na + 2, k + na + 1); F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])] if (i + j) % 2 else [(q[0], q[1], q[3]), (q[1], q[2], q[3])]
    P = np.array(P); OS = [pesi(P[i * (na + 1) + (j % na)], rr[i]) for i in range(n) for j in range(na + 1)]; return P, np.array(UV), OS, np.array(F), rr
def blender(nome, P, F):
    """In Blender: saldato, normali verso fuori, un'ultima lisciata che non sgonfia. Torna punti e normali nell'ordine di partenza."""
    k = np.round(P * 1e5).astype(int); _, pr, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); me = bpy.data.meshes.new(nome); me.from_pydata(P[pr].tolist(), [], inv[F].tolist()); ob = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); ob.select_set(False)
    m = ob.modifiers.new('l', 'CORRECTIVE_SMOOTH'); m.iterations = 0; dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); Q = np.array([v.co[:] for v in e.vertices]); N = np.array([v.normal[:] for v in e.vertices]); t = np.array([x.vertices[:] for x in e.loop_triangles])
    for p in me.polygons: p.use_smooth = True
    return Q[inv], N[inv], ob, inv, t
out = {'scala': d['scala'], 'livelli': []}
for l, (n, na, fi) in enumerate([(64, 26, 3.2), (0, 9, [ss[0], -.19, -.135, -.085, -.052, -.030, -.014, 0, .014, .030, .055, .10, .155, .21, ss[-1]])]):
    P, UV, OS, F, rr = braccio(n, na, fi); Q, N, ob, inv, t = blender(f'braccio{l}', P, F); c = Q[F]; nf = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); F = F if (nf * N[F].mean(1)).sum() > 0 else F[:, ::-1]; print('livello', l, 'punti', len(Q), 'triangoli', len(F), 'polso r', [round(float(leggi(rr[-1], x)), 4) for x in np.radians([0, 90, 180, 270])])
    out['livelli'].append(dict(p=np.round(Q, 6).tolist(), n=np.round(N, 4).tolist(), uv=np.round(UV, 5).tolist(), o=[x[0] for x in OS], w=[x[1] for x in OS], t=F.ravel().tolist()))
json.dump(out, open(os.path.join(fuori, 'braccia.json'), 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(fuori, 'braccia.blend'))
