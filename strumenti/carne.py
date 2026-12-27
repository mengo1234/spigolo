# La carne: monconi, torace aperto, ventre aperto, brandelli. Scolpiti come volumi (distanze con segno), poi sfoltiti.
# Colore, lucido, incavo e mollezza stanno nei vertici: niente immagini. Uso: python strumenti/carne.py public/carne [pezzo…]
# Raggio 1 = l'orlo dello strappo; +y esce dal corpo, z va verso la testa.
import sys, json, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

class Banco:
    def __init__(s, n, lo, hi, seme):
        s.lo = np.array(lo, float); hi = np.array(hi, float); s.h = (hi - s.lo).max() / n; s.dim = np.ceil((hi - s.lo) / s.h).astype(int) + 1
        s.r = np.random.default_rng(seme); s.X, s.Y, s.Z = [a.astype(np.float32) for a in np.meshgrid(*[s.lo[i] + np.arange(s.dim[i]) * s.h for i in range(3)], indexing='ij')]; s.mat = []
    def rumore(s, passo):
        """Rumore morbido, circa -1…1, con macchie larghe `passo`."""
        k = max(1, passo / s.h / 2); g = gaussian_filter(s.r.standard_normal(s.dim).astype(np.float32), k, mode='wrap'); return g / (g.std() * 2 + 1e-9)
    def tubo(s, punti, raggi):
        """Corda morbida lungo dei punti, raggio che cambia."""
        p = np.array(punti, np.float32); r = np.broadcast_to(np.array(raggi, np.float32), len(p)); d = np.full(s.dim, 9., np.float32); t = np.zeros(s.dim, np.float32)
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]; m = max(r[i], r[i + 1]) + .35; lo = np.maximum(0, ((np.minimum(a, b) - m - s.lo) / s.h).astype(int)); hi = np.minimum(s.dim, ((np.maximum(a, b) + m - s.lo) / s.h).astype(int) + 2)
            if (hi <= lo).any(): continue
            q = tuple(slice(l, h) for l, h in zip(lo, hi)); x, y, z = s.X[q] - a[0], s.Y[q] - a[1], s.Z[q] - a[2]; u = b - a; k = np.clip((x * u[0] + y * u[1] + z * u[2]) / (u @ u + 1e-9), 0, 1)
            e = np.sqrt((x - k * u[0]) ** 2 + (y - k * u[1]) ** 2 + (z - k * u[2]) ** 2) - (r[i] + (r[i + 1] - r[i]) * k); meno = e < d[q]; d[q] = np.where(meno, e, d[q]); t[q] = np.where(meno, i + k, t[q])
        return d, t
    def palla(s, c, r):
        r = np.broadcast_to(np.array(r, float), 3); k = np.sqrt(((s.X - c[0]) / r[0]) ** 2 + ((s.Y - c[1]) / r[1]) ** 2 + ((s.Z - c[2]) / r[2]) ** 2); return (k - 1) * r.min()
    def metti(s, d, colore, lucido=.3, molle=0.):
        """colore: funzione(punti, campiona) → rgb lineare, o una terna."""
        s.mat.append((d.astype(np.float32), colore, lucido, molle))
    def campiona(s, a, p): return map_coordinates(a, ((p - s.lo) / s.h).T, order=1, mode='nearest')
    def esce(s, facce, tieni=None, fuso=.018):
        D = s.mat[0][0].copy()
        for d, *_ in s.mat[1:]: h = np.clip(.5 + .5 * (D - d) / fuso, 0, 1); D = D * (1 - h) + d * h - fuso * h * (1 - h)
        D = gaussian_filter(D, .6); v, f, _, _ = marching_cubes(D, 0, spacing=(s.h,) * 3); v += s.lo; f = f[:, ::-1]
        if tieni is not None: f = f[tieni(v)[f].all(1)]
        v, f = pulisci(v, f); v, f = sfoltisci(v, f, facce)
        g = np.stack([s.campiona(q, v) for q in np.gradient(D)], 1); n = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
        o = np.ones(len(v)); 
        for k, w in ((.05, .9), (.12, .8), (.26, .65), (.5, .45)):
            m = np.zeros(len(v)); T = np.cross(n, [.3, .8, .52]); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; B = np.cross(n, T)
            for j in range(6): q = n * .75 + (T * np.cos(j * 1.047) + B * np.sin(j * 1.047)) * .66; m += np.clip(s.campiona(D, v + q * k) / k, 0, 1) / 6
            o *= 1 - w * (1 - np.clip(m * 1.25, 0, 1)) * .75
        dd = np.stack([s.campiona(d, v) for d, *_ in s.mat]); w = np.exp(-(dd - dd.min(0)) / .012); w /= w.sum(0); C = np.zeros((len(v), 3)); L = np.zeros(len(v)); M = np.zeros(len(v))
        for (d, col, l, mo), k in zip(s.mat, w): C += (col(v) if callable(col) else np.array(col)[None, :]) * k[:, None]; L += (l(v) if callable(l) else l) * k; M += (mo(v) if callable(mo) else mo) * k
        return v, f, n, np.clip(C, 0, 1), np.clip(o, .04, 1), np.clip(L, 0, 1), np.clip(M, 0, 1)

def pulisci(v, f):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k, l = connected_components(coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (len(v),) * 2)); c = np.bincount(l[f[:, 0]], minlength=k); f = f[c[l[f[:, 0]]] > 150]; u, i = np.unique(f, return_inverse=True); return v[u], i.reshape(-1, 3)
def sfoltisci(v, f, quante):
    import bpy
    m = bpy.data.meshes.new('q'); m.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('q', m); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, quante / len(f)); q = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); q.calc_loop_triangles()
    V = np.empty(len(q.vertices) * 3); q.vertices.foreach_get('co', V); F = np.empty(len(q.loop_triangles) * 3, int); q.loop_triangles.foreach_get('vertices', F); return V.reshape(-1, 3), F.reshape(-1, 3)

def misto(a, b, k): k = np.clip(k, 0, 1)[:, None]; return np.array(a) * (1 - k) + np.array(b) * k
def cella(p, semi): """Celle: distanza dal seme più vicino, dal secondo, e quale."""; d, i = cKDTree(semi).query(p, k=2); return d[:, 0], d[:, 1], i[:, 0]
def griglia(b): return np.stack([b.X.ravel(), b.Y.ravel(), b.Z.ravel()], 1)
ROSSO, BUIO, GRASSO, OSSO, TENDINE = (.44, .030, .022), (.15, .006, .007), (.66, .34, .085), (.70, .52, .33), (.62, .42, .32)

def grasso(b, passo=.1):
    """Un volume a palline: quanto sporge e il suo colore."""
    s = b.r.uniform(b.lo, b.lo + b.dim * b.h, (int(np.prod(b.dim * b.h) / passo ** 3), 3)); d, _, _ = cella(griglia(b), s); macchia = b.rumore(.3)
    return (passo * .55 - d.reshape(b.dim).astype(np.float32)) * .55, lambda p: misto(GRASSO, (.42, .05, .025), .34 + .55 * b.campiona(macchia, p) + .6 * np.clip(cella(p, s)[0] / passo - .45, 0, 1))
def fibre(b, asse, chiaro=1.):
    """Colore del muscolo: fasci lungo un asse, con le guaine chiare."""
    a = np.array(asse, float); a /= np.linalg.norm(a); u = np.cross(a, [.31, .52, .8]); u /= np.linalg.norm(u); w = np.cross(a, u); s = b.r.uniform(-2, 2, (3200, 2)); m = b.rumore(.4); t = b.rumore(.07)
    def f(p): q = np.stack([p @ u, p @ w], 1) + .02 * b.campiona(t, p)[:, None]; d1, d2, i = cella(q, s); k = (i * 7919 % 97) / 97; c = misto(BUIO, ROSSO, .5 + .45 * k + .4 * b.campiona(m, p)) * chiaro; return misto(c, (.46, .16, .11), np.clip(1 - (d2 - d1) / .012, 0, 1) * .35) 
    return f
def osso_col(b): m = b.rumore(.16); n = b.rumore(.5); return lambda p: misto(OSSO, (.34, .035, .025), .30 + .55 * b.campiona(m, p) + .4 * b.campiona(n, p))

def scheggia(b, ang, semi, forte):
    """Il profilo di un osso rotto, attorno: punte e cali netti."""
    k = np.interp((ang % (2 * np.pi)) / (2 * np.pi) * semi, np.arange(semi + 1), np.r_[(q := b.r.uniform(0, 1, semi) ** 1.6), q[0]]); return (k * forte).astype(np.float32)

def moncone(seme, ossa, n=236):
    b = Banco(n, (-1.18, -.62, -1.18), (1.18, 1.12, 1.18), seme); X, Y, Z = b.X, b.Y, b.Z; R = np.sqrt(X * X + Z * Z); A = np.arctan2(Z, X); n1, n2, n3 = b.rumore(.5), b.rumore(.14), b.rumore(.05)
    # muscoli: una decina di ventri, ognuno tagliato a un'altezza sua, a fasci
    s = b.r.uniform(-.8, .8, (400, 2)); s = s[np.hypot(*s.T) < .72]; t = [s[0]]
    for q in s:
        if min(np.hypot(*(q - k)) for k in t) > .33: t.append(q)
    t = np.array(t); w = np.stack([X[:, 0, :].ravel(), Z[:, 0, :].ravel()], 1); jw = np.stack([n1[:, 20, :].ravel(), n1[:, 40, :].ravel()], 1) * .05; d1, d2, i = cella(w + jw, t); alti = b.r.uniform(-.10, .20, len(t)); sol = np.clip((d2 - d1) / .16, 0, 1) ** .55
    f = b.r.uniform(-1, 1, (900, 2)); e1, e2, j = cella(w, f); fa = b.r.uniform(-.07, .07, len(f)); H = (alti[i] + .20 * sol - .16 + (fa[j] * np.clip((e2 - e1) / .02, 0, 1)) * sol).reshape(X.shape[0], X.shape[2])[:, None, :]
    musc = np.maximum(np.maximum(Y - H - .035 * n2 - .02 * n3, R - .80), -Y - .6) * .7
    fc = fibre(b, (0, 1, 0)); guaina = sol.reshape(X.shape[0], X.shape[2])
    def cm(p): q = np.clip(((p[:, [0, 2]] - b.lo[[0, 2]]) / b.h).astype(int), 0, np.array(guaina.shape) - 1); g = guaina[q[:, 0], q[:, 1]]; return misto(fc(p) * 1.15, (.50, .24, .15), np.clip(.55 - g, 0, .55) * 1.1)
    b.metti(musc, cm, .72)
    # grasso e pelle: anelli strappati a lembi
    gr, gc = grasso(b, .10); on = lambda k, a: np.interp((A + np.pi) / (2 * np.pi) * k, np.arange(k + 1), np.r_[(q := b.r.uniform(-1, 1, k)), q[0]]).astype(np.float32) * a
    o1 = on(13, .10) + on(31, .05); b.metti(np.maximum(np.maximum(Y - .02 - o1 - .04 * n2, np.abs(R - .82) - .085 - .03 * n1), -Y - .6) * .8 - gr * .5, gc, .62)
    lem = on(9, .17) + on(27, .075); piega = .10 * np.clip(Y + .05, 0, 1); b.metti(np.maximum(np.maximum(Y - .05 - lem - .02 * n3, np.abs(R - .925 - piega - .02 * n1) - .028), -Y - .6) * .8, lambda p: misto((.50, .25, .18), (.25, .02, .018), .42 + .5 * b.campiona(n2, p) + 1.6 * np.clip(p[:, 1], 0, .3)), .45)
    # ossa: guscio duro scheggiato, spugna e midollo dentro
    oc = osso_col(b)
    for x, z, r, alto, tri in ossa:
        dx, dz = X - x, Z - z; a = np.arctan2(dz, dx); rr = np.sqrt(dx * dx + dz * dz) / (1 + tri * np.cos(3 * a)); top = alto * .55 + scheggia(b, a, 17, alto * .62) + .02 * n3
        b.metti(np.maximum(np.maximum(np.abs(rr - r * .83) - r * .17, Y - top - .25 * (rr - r * .83)), -Y - .6) * .75, oc, .5); b.metti(np.maximum(np.maximum(rr - r * .70, Y - alto * .34 - .07 * n2 - .05 * n3), -Y - .6) * .7, lambda p: misto((.42, .05, .03), (.12, .004, .005), .5 + .6 * b.campiona(n2, p)), .8)
        b.metti(np.maximum(np.maximum(np.abs(rr - r * 1.10) - .022, Y - alto * .22 - .09 * n1 - .05 * n2), -Y - .6) * .8, (.52, .22, .16), .6) # il periostio
    # vasi e tendini che pendono
    for _ in range(4):
        g, q = b.r.uniform(0, 6.28), b.r.uniform(.28, .6); x, z = np.cos(g) * q, np.sin(g) * q; d, _t = b.tubo([(x, -.4, z), (x * 1.02, .06, z), (x * 1.1, .16 + b.r.uniform(0, .10), z * 1.1)], .043); b.metti(np.maximum(d, -(np.sqrt((X - x * 1.1) ** 2 + (Z - z * 1.1) ** 2) - .022 + 9 * (Y < .05))), lambda p: misto((.44, .10, .09), (.16, .008, .012), .35 + .6 * b.campiona(n2, p)), .8)
    for _ in range(5):
        g, q, l = b.r.uniform(0, 6.28), b.r.uniform(.35, .66), b.r.uniform(.22, .5); x, z = np.cos(g) * q, np.sin(g) * q; w = b.r.uniform(-.14, .14, 2); P = [(x * (1 + .55 * (k / 6) ** 2 * l * 2) + w[0] * (k / 6) ** 2, -.12 + (l + .25) * np.sin(k / 6 * 1.9) * .85, z * (1 + .55 * (k / 6) ** 2 * l * 2) + w[1] * (k / 6) ** 2) for k in range(7)]; d, u = b.tubo(P, np.linspace(.05, .022, 7)); b.metti(d - .008 * n3, lambda p: misto(TENDINE, (.32, .03, .025), .35 + .6 * b.campiona(n2, p)), .6, .25)
    grumi(b, 9, lambda: (lambda g, q: (np.cos(g) * q, b.r.uniform(-.08, .04), np.sin(g) * q))(b.r.uniform(0, 6.28), b.r.uniform(.1, .7)), n2)
    return b.esce(16000, lambda v: v[:, 1] > -.56)
def grumi(b, quanti, dove, n2):
    d = np.full(b.dim, 9., np.float32)
    for _ in range(quanti): d = np.minimum(d, b.palla(dove(), b.r.uniform(.05, .12, 3)))
    b.metti(d - .03 * n2, (.06, .002, .004), .97)

def conca(b, fondo, n1, n2):
    """Lo strappo nel corpo: la superficie è curva (il busto è un cilindro), la conca è irregolare. Torna quota della pelle, distanza dal vuoto e raggio."""
    X, Y, Z = b.X, b.Y, b.Z; giu = -.30 * X * X; A = np.arctan2(Z, X); k = 19; orlo = np.interp((A + np.pi) / 6.2832 * k, np.arange(k + 1), np.r_[(q := b.r.uniform(-.13, .10, k)), q[0]]).astype(np.float32); y = np.minimum(Y - giu, 0)
    R = np.sqrt(X * X + Z * Z) - orlo - .05 * n2; vuoto = 1 - np.sqrt((R / 1.0) ** 2 + (y / fondo) ** 2); return giu, vuoto - .05 * n1, R
def strati(b, giu, vuoto, R, spesso, n1, n2, n3, asse):
    """Pelle, grasso, muscolo attorno allo strappo, dall'orlo in giù."""
    p = b.Y - giu; fuori = np.sqrt(b.X ** 2 + b.Z ** 2 + (p * .8) ** 2) - 1.34; gr, gc = grasso(b, .10); a = p + .045 * n1
    b.metti(np.maximum.reduce([vuoto + .03, a + .055 + spesso, fuori]) * .7 - .02 * n2 - .012 * n3, fibre(b, asse), .72)
    b.metti(np.maximum.reduce([vuoto - .02, a + .045, -(a + .06 + spesso), fuori]) * .75 - gr * .55, gc, .62)
    b.metti(np.maximum.reduce([vuoto - .075 - .05 * n2, a, -(a + .05), fuori]) * .8, lambda q: misto((.50, .25, .18), (.24, .018, .016), .55 + .5 * b.campiona(n2, q)), .45)
def tieni_conca(v): r = np.sqrt(v[:, 0] ** 2 + v[:, 2] ** 2); g = np.sqrt(v[:, 0] ** 2 + v[:, 2] ** 2 + ((v[:, 1] + .3 * v[:, 0] ** 2) * .8) ** 2); return (g < 1.30) & (v[:, 1] > -1.24)

def torace(seme):
    b = Banco(210, (-1.36, -1.3, -1.36), (1.36, .42, 1.36), seme); X, Y, Z = b.X, b.Y, b.Z; n1, n2, n3, n4 = b.rumore(.55), b.rumore(.16), b.rumore(.055), b.rumore(.28); giu, vuoto, R = conca(b, .98, n1, n2); strati(b, giu, vuoto, R, .06, n1, n2, n3, (1, 0, .35)); oc = osso_col(b)
    # polmone: due lobi con la scissura, spugnoso, venato di scuro, strappato in mezzo
    lob = np.minimum(b.palla((-.18, -1.02, -.34), (1.0, .52, .60)), b.palla((-.10, -1.0, .60), (1.0, .50, .50))); s = b.r.uniform(b.lo, b.lo + b.dim * b.h, (9000, 3)); d1, d2, _ = cella(griglia(b), s); ret = np.clip((d2 - d1) / .03, 0, 1).reshape(b.dim).astype(np.float32); cr = b.palla((.05, -.52, -.12), (.30, .26, .24)) - .10 * n2
    def pol(p): u = cella(p, s); q = np.clip(1 - (u[1] - u[0]) / .022, 0, 1); c = misto((.46, .145, .125), (.20, .022, .026), .40 + .62 * b.campiona(n4, p)); return misto(misto(c, (.13, .022, .03), q * .55), (.10, .003, .005), 1.1 - b.campiona(cr, p) / .07)
    b.metti(np.maximum(lob - .014 * ret - .035 * n4, -cr) * .8, pol, .82, .35)
    # cuore, da una parte: rosso scuro, col grasso e i vasi sopra
    cu = b.palla((.62, -.86, -.06), (.40, .36, .52)); v = [b.tubo([(.40, -.55, .36), (.52, -.50, .10), (.60, -.49, -.18), (.72, -.54, -.44)], [.035, .032, .026, .015])[0], b.tubo([(.52, -.50, .10), (.70, -.50, .02), (.86, -.58, -.12)], [.026, .02, .012])[0]]; gg = cu - .05 * n4 - .035; b.metti(cu - .012 * n2, lambda p: misto((.27, .018, .016), (.13, .006, .008), .4 + .6 * b.campiona(n4, p)), .9, .2); b.metti(np.maximum(gg, np.minimum(*v) - .075 - .04 * n2) , lambda p: misto(GRASSO, (.40, .06, .03), .45 + .5 * b.campiona(n2, p)), .75, .2); b.metti(np.minimum(*v), (.22, .010, .016), .9, .2)
    # costole rotte: moncherini scheggiati che spuntano dai lati, uno spezzone storto in mezzo, e i muscoli fra l'una e l'altra
    for z0, sx, dx in ((-.72, -.10, .20), (-.24, -.46, .40), (.24, -.30, .56), (.72, -.02, .16)):
        for v0, lato in ((sx, -1), (dx, 1)):
            e = np.clip((X * lato - v0 * lato) / .8, 0, 1); zc = z0 + .20 * X; yc = giu - .24 - .16 * (1 - e) ** 2 * b.r.uniform(.4, 1.3); dz, dy = (Z - zc) / .125, (Y - yc) / .078; q = np.sqrt(dz * dz + dy * dy); a = np.arctan2(dy, dz); taglio = (v0 * lato + scheggia(b, a, 13, .24) - .05) - X * lato + .02 * n3; dentro = np.maximum((q - .62) * .08, taglio + .07)
            b.metti(np.maximum(np.maximum((q - 1) * .08, taglio), -np.maximum((q - .60) * .08, X * lato - (v0 * lato + .30))) * .85, oc, .5); b.metti(np.maximum((q - .66) * .08, taglio + .06 + .03 * n3), (.26, .02, .016), .8)
    d, _ = b.tubo([(-.20, -.42, -.02), (.02, -.34, .06), (.22, -.37, .15)], [.07, .085, .06]); b.metti(d * .9 - .02 * n3 - .02 * n2, oc, .5)
    fb = fibre(b, (.3, 0, 1))
    for zc in (-.48, 0., .48): d = np.maximum(np.abs(Y - giu + .27 + .03 * n4) - .03, np.abs(Z - zc - .20 * X) - .15); buco = .52 + .16 * n4 + .10 * n2 + .05 * n3 - np.abs(X + .06 * n1); b.metti(np.maximum(d, buco) * .7, fb, .72, .1)
    for _ in range(9): # filamenti tesi e penzolanti
        g = b.r.uniform(0, 6.28); x, z = np.cos(g) * .86, np.sin(g) * .86; q = b.r.uniform(.35, .65); P = [(x * (1 - k * (1 - q)), -.3 * (x * (1 - k * (1 - q))) ** 2 - .16 - .42 * k - .12 * np.sin(k * 3), z * (1 - k * (1 - q)) + .05 * np.sin(k * 5)) for k in np.linspace(0, 1, 7)]; d, _ = b.tubo(P, np.linspace(.04, .012, 7)); b.metti(d - .006 * n3, lambda p: misto((.42, .12, .09), (.20, .012, .012), .5 + .5 * b.campiona(n2, p)), .75, .3)
    grumi(b, 16, lambda: (b.r.uniform(-.7, .6), b.r.uniform(-.62, -.45), b.r.uniform(-.7, .7)), n2); return b.esce(22000, tieni_conca)

def ventre(seme):
    b = Banco(210, (-1.36, -1.3, -1.36), (1.36, .52, 1.36), seme); X, Y, Z = b.X, b.Y, b.Z; n1, n2, n3, n4 = b.rumore(.55), b.rumore(.16), b.rumore(.055), b.rumore(.28); giu, vuoto, R = conca(b, .92, n1, n2); strati(b, giu, vuoto, R, .15, n1, n2, n3, (0, 0, 1))
    # il fondo: peritoneo lucido
    b.metti(np.maximum(b.palla((0, -1.25, 0), (1.25, .50, 1.25)), -9) - .03 * n4, (.26, .022, .020), .85)
    # intestino: anse vere, una corda sola che si ripiega, con le strozzature e i vasi sopra
    def anse(y, righe, passo, r, a0, storto):
        P = []; ca, sa = np.cos(a0), np.sin(a0)
        for i, z in enumerate(np.linspace(-righe, righe, int(2 * righe / passo) + 1)):
            m = np.sqrt(max(.02, 1.02 - z * z)) * .86; xs = np.linspace(-m, m, 9) * (1 if i % 2 else -1)
            for x in xs: P.append((x, y, z + .10 * np.sin(x * 4.1 + i * 2.3) + .05 * np.sin(x * 9 + i)))
        P = np.array(P); u = np.arange(len(P)); P[:, 1] += storto * np.sin(u * .61 + a0) * .5 + storto * np.sin(u * .23 + 1.7 * a0) * .6 - .22 * (P[:, 0] ** 2 + P[:, 2] ** 2); x, z = P[:, 0] * ca - P[:, 2] * sa, P[:, 0] * sa + P[:, 2] * ca; P[:, 0], P[:, 2] = x, z
        for _ in range(3): P[1:-1] = P[1:-1] * .5 + (P[:-2] + P[2:]) * .25
        t = np.linspace(0, len(P) - 1, len(P) * 3); return np.stack([np.interp(t, u, P[:, k]) for k in range(3)], 1), r
    def budello(P, r, tinta, molle):
        k = len(P); ra = r * (1 + .10 * np.sin(np.arange(k) * 1.15) + .07 * np.sin(np.arange(k) * .37)); d, t = b.tubo(P, ra); vene = b.rumore(.11); macchia = b.rumore(.5)
        def c(p): v = np.clip(1 - np.abs(b.campiona(vene, p)) / .11, 0, 1) ** 2; q = misto(tinta, (.36, .05, .045), .36 + .55 * b.campiona(macchia, p)); return misto(q, (.17, .008, .020), v * .62)
        b.metti(d - .010 * n2, c, .93, molle)
    P, r = anse(-.60, .90, .29, .165, .5, .12); budello(P, r, (.50, .17, .125), .3); P, r = anse(-.27, .74, .28, .150, 1.9, .20); P = P[5:-4]; budello(P, r, (.60, .235, .17), .55)
    q = [(-.30, -.34, -.40), (-.18, -.10, -.55), (-.02, .10, -.72), (.17, .17, -.90), (.34, .06, -.98), (.42, -.02, -.84), (.36, -.06, -.62), (.30, -.24, -.44)]; q = np.array(q); u = np.linspace(0, len(q) - 1, 40); from scipy.interpolate import CubicSpline; budello(CubicSpline(np.arange(len(q)), q)(u), .135, (.62, .25, .18), 1.) # l'ansa che è uscita
    # fegato in alto, liscio e quasi nero; il grembiule di grasso che scende
    f = np.maximum(b.palla((-.30, -.62, .92), (.95, .40, .52)), -(b.palla((.10, -.20, .42), (.5, .2, .2)))); b.metti(f - .012 * n1, lambda p: misto((.125, .012, .010), (.055, .003, .004), .4 + .6 * b.campiona(n4, p)), .97, .15)
    gr, gc = grasso(b, .085); om = np.maximum(np.abs(Y + .30 + .22 * (X ** 2 + Z ** 2) + .09 * n4) - .035, np.maximum(b.palla((.42, -.35, .30), (.52, .6, .46)), -(.35 + n2 * .9 + .3 * n4) * .10)); b.metti(om * .7 - gr * .5, gc, .75, .6)
    for _ in range(8):
        g = b.r.uniform(0, 6.28); x, z = np.cos(g) * .9, np.sin(g) * .9; q = b.r.uniform(.45, .7); P = [(x * (1 - k * (1 - q)), -.3 * (x * (1 - k * (1 - q))) ** 2 - .2 - .30 * k - .1 * np.sin(k * 3), z * (1 - k * (1 - q)) + .05 * np.sin(k * 5)) for k in np.linspace(0, 1, 7)]; d, _ = b.tubo(P, np.linspace(.045, .012, 7)); b.metti(d - .006 * n3, lambda p: misto((.42, .12, .09), (.20, .012, .012), .5 + .5 * b.campiona(n2, p)), .75, .35)
    grumi(b, 12, lambda: (b.r.uniform(-.7, .7), b.r.uniform(-.5, -.3), b.r.uniform(-.7, .5)), n2); return b.esce(22000, tieni_conca)

def brandello(seme):
    b = Banco(90, (-1.1, -.6, -.7), (1.1, .6, .7), seme); n1, n2, n3 = b.rumore(.6), b.rumore(.2), b.rumore(.07); d = b.palla((0, 0, 0), (.85, .26, .42)) - .13 * n1 - .06 * n2 - .02 * n3; b.metti(d, fibre(b, (1, .1, 0), 1.1), .75); gr, gc = grasso(b, .14); b.metti(np.maximum(d - .03, -(b.Y - .10 + .12 * n1)) - gr * .4, gc, .6)
    P = [(.5 + .09 * k, .05 * np.sin(k), .10 * np.sin(k * .8)) for k in range(6)]; b.metti(b.tubo(P, np.linspace(.09, .03, 6))[0], TENDINE, .6); return b.esce(2400)

PEZZI = {'braccio': lambda: moncone(5, [(.30, .12, .20, .62, .05), (-.36, -.16, .17, .42, .08)]), 'gamba': lambda: moncone(11, [(.06, .34, .27, .66, .13), (-.44, -.02, .105, .40, .04)]), 'torace': lambda: torace(23), 'ventre': lambda: ventre(31), 'lembo': lambda: brandello(3)}
def scrivi(dove, nome, v, f, n, C, o, L, M):
    r = np.abs(v).max(); q = np.zeros(len(v), [('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('e', 'u1', 4)]); q['p'][:, :3] = np.round(v / r * 32767); q['n'][:, :3] = np.round(n * 127); q['c'][:, :3] = np.round(np.sqrt(C) * 255); q['c'][:, 3] = np.round(o * 255); q['e'][:, 0] = np.round(L * 255); q['e'][:, 1] = np.round(M * 255)
    open(f'{dove}/{nome}.bin', 'wb').write(np.array([len(v), len(f) * 3], '<u4').tobytes() + np.array([r, 0], '<f4').tobytes() + q.tobytes() + f.astype('<u2').tobytes()); print(nome, len(v), 'vertici', len(f), 'facce', len(q.tobytes()) + f.size * 2 >> 10, 'KB')
if __name__ == '__main__':
    import os; dove = sys.argv[1]; os.makedirs(dove, exist_ok=True)
    for k in sys.argv[2:] or PEZZI:
        q = PEZZI[k]()
        if k in ('torace', 'ventre'): v = q[0]; v[:, 1] -= 1.1 * np.clip(np.hypot(v[:, 0], v[:, 2]) - 1.0, 0, 1) * np.clip(1 + (v[:, 1] + .3 * v[:, 0] ** 2) * 2.5, 0, 1) # oltre lo strappo la pelle va sotto la giacca
        scrivi(dove, k, *q)
