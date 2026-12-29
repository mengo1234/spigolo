# La stoffa: dal corpo a un capo vero. Guscio spesso attorno al corpo (campo di distanza), simulazione di Blender per le pieghe,
# livelli semplificati, carte UV ricavate dalla posizione (uguali per tutti i livelli) e rilievo + ombre cotti in texture.
import bpy, numpy as np, cv2, base, vista, numba
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.interpolate import LinearNDInterpolator
from skimage.measure import marching_cubes
PASSO = .009
def liscio(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class Corpo:
    """Il corpo nudo (o quasi) come campo di distanza su una griglia, più le ossa e i pesi da passare ai vestiti."""
    def __init__(s, nome='tu', sfuma=1.1, piedi=False):
        d = base.leggi(nome); s.ossa, s.nomi, s.padri = d['ossa'], list(d['nomi']), d['padri']; c, t = d['corpo'], d['testa']; q = np.ones(len(t['P']), bool)
        s.P = np.r_[c['P'], t['P']]; s.N = np.r_[c['N'], t['N']]; s.W = np.r_[c['W'], t['W']]; s.I = np.r_[np.asarray(c['I']).reshape(-1, 3), np.asarray(t['I']).reshape(-1, 3) + len(c['P'])]
        F = s.P[s.I]; A = np.linalg.norm(np.cross(F[:, 1] - F[:, 0], F[:, 2] - F[:, 0]), axis=1); R = np.random.default_rng(1); k = R.choice(len(F), 260000, p=A / A.sum()); a, b = R.random((2, len(k), 1)); sw = a + b > 1; a, b = np.where(sw, 1 - a, a), np.where(sw, 1 - b, b)
        S = F[k, 0] + (F[k, 1] - F[k, 0]) * a + (F[k, 2] - F[k, 0]) * b; M = s.N[s.I[k]]; M = M[:, 0] + (M[:, 1] - M[:, 0]) * a + (M[:, 2] - M[:, 0]) * b
        s.da = np.array([-.78, -.06, -.45]); s.dim = np.ceil((np.array([.78, 1.9, .45]) - s.da) / PASSO).astype(int); G = np.stack(np.meshgrid(*[s.da[i] + np.arange(s.dim[i]) * PASSO for i in range(3)], indexing='ij'), -1); s.G = G
        d_, j = cKDTree(S).query(G.reshape(-1, 3), k=4, workers=-1, distance_upper_bound=.16); ok = np.isfinite(d_[:, 0]); D = np.full(len(d_), .16); g = G.reshape(-1, 3)[ok]; jj = np.where(j[ok] < len(S), j[ok], j[ok][:, :1]); segno = np.sign(np.einsum('nkj,nkj->n', g[:, None] - S[jj], M[jj])); D[ok] = d_[ok, 0] * np.where(segno == 0, 1, segno)
        s.D = gaussian_filter(D.reshape(s.dim), sfuma); L = gaussian_filter(D.reshape(s.dim), 2.2); V, F, _, _ = marching_cubes(L[::1], .001, spacing=(PASSO,) * 3); V, F = pezzi_grossi(V + s.da, F, .1); F = verso_fuori(V, F); s.liscio = (V, F)   # il corpo levigato: l'ostacolo per la stoffa
    def o(s, n): return np.asarray(s.ossa[n] if isinstance(s.ossa, dict) else s.ossa[s.nomi.index(n)], float)[:3]
    def distanza(s, P): return map_coordinates(s.D, ((P - s.da) / PASSO).T, order=1, mode='nearest')
def segmento(P, a, b):
    """Quanto si è avanti lungo a->b (0..1), distanza dall'asse e angolo attorno (0 = su)."""
    a, b = np.asarray(a, float), np.asarray(b, float); u = b - a; L = np.linalg.norm(u); u /= L; q = P - a; t = q @ u; r = q - t[..., None] * u; su = np.array([0, 1., 0]) if abs(u[1]) < .97 else np.array([0, 0, 1.]); su = su - u * (u @ su); su /= np.linalg.norm(su); av = np.cross(u, su); return t / L, np.linalg.norm(r, axis=-1), np.arctan2(r @ av, r @ su), t
def verso_fuori(V, F): return F if np.einsum('ij,ij->i', V[F[:, 0]], np.cross(V[F[:, 1]], V[F[:, 2]])).sum() > 0 else F[:, ::-1]
def guscio(D, dentro, da, passo=None):
    """Superficie D = 0 tagliata dove `dentro` (campo, positivo = si tiene) cambia segno, con il bordo ben allineato al taglio."""
    PASSO = passo or globals()['PASSO']
    V, F, _, _ = marching_cubes(D, 0, spacing=(PASSO,) * 3); V = V.astype(float); F = verso_fuori(V, F)
    r = map_coordinates(dentro, (V / PASSO).T, order=1); V += da; g = np.stack(np.gradient(dentro, PASSO), 0)
    F = F[(r[F] > 0).sum(1) >= 2]; bordo = np.unique(F[(r[F] > 0).sum(1) == 2]); bordo = bordo[np.abs(r[bordo]) < PASSO * 1.6]
    e = np.stack([map_coordinates(g[i], ((V[bordo] - da) / PASSO).T, order=1) for i in range(3)], 1); V[bordo] -= e * (r[bordo] / np.maximum((e * e).sum(1), .05))[:, None]
    u, inv = np.unique(F, return_inverse=True); V, F = V[u], inv.reshape(-1, 3); return pezzi_grossi(V, F)
def regola(V, F, minimo=.45, giri=14, PASSO=PASSO):
    """Maglia regolare: fonde i vertici troppo vicini e fa scivolare gli altri sulla superficie (i triangoli a scheggia fanno esplodere la stoffa)."""
    import bmesh; bm = bmesh.new(); vs = [bm.verts.new(p) for p in V]
    for f in F:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=PASSO * minimo); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=PASSO * .15); bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.index_update(); V = np.array([v.co for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); V, F = pezzi_grossi(V, F)
    b = np.unique(bordo_di(F)); a, e, c = vicini(F, len(V))
    for _ in range(giri):
        N = normali(V, F); d = np.stack([np.bincount(a, V[e, i], len(V)) / c for i in range(3)], 1) - V; d -= N * (d * N).sum(1, keepdims=True); d[b] = 0; V = V + .5 * d
    return V, F
def pezzi_grossi(V, F, minimo=.04):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    n = len(V); k, l = connected_components(coo_matrix((np.ones(F.size), (F.ravel(), np.roll(F, 1, 1).ravel())), shape=(n, n)), directed=False); c = np.bincount(l); F = F[c[l[F[:, 0]]] > minimo * n]; u, inv = np.unique(F, return_inverse=True); return V[u], inv.reshape(-1, 3)
def normali(V, F):
    f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, F[:, i], f)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def vicini(F, n):
    e = np.unique(np.sort(np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]], 1), axis=0); a, b = np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]]; return a, b, np.maximum(np.bincount(a, minlength=n), 1)
def spiana(V, F, giri=10, l=.5, m=-.52, tieni=None):
    a, b, c = vicini(F, len(V)); V = V.copy()
    for _ in range(giri):
        for q in (l, m):
            d = np.stack([np.bincount(a, V[b, i], len(V)) / c for i in range(3)], 1) - V
            if tieni is not None: d *= (1 - tieni)[:, None]
            V += q * d
    return V
def bordo_di(F): e = np.sort(np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]], 1); u, c = np.unique(e, axis=0, return_counts=True); return u[c == 1]
def simula(V, F, ostacolo, fermo, abbondanza, passi=45, massa=.35, tensione=18, piega=.4, pressione=0, qualita=7, attrito=12, gravita=1, auto=False, riposo=None):
    """Lascia cadere la stoffa sul corpo. fermo 0..1 per vertice; abbondanza = stoffa in più (0.08 = 8%), per vertice; riposo = forma tagliata dal sarto (più lunga del corpo: si ammucchia di traverso)."""
    vista.pulisci(); sc = bpy.context.scene; sc.gravity = (0, 0, -9.81 * gravita); o = vista.oggetto('capo', V, F, sm=False); c = vista.oggetto('corpo', *ostacolo, sm=False); c.modifiers.new('urto', 'COLLISION'); c.collision.thickness_outer = .002; c.collision.cloth_friction = attrito
    g = o.vertex_groups.new(name='fermo'); a = o.vertex_groups.new(name='largo'); abb = np.broadcast_to(abbondanza, len(V)); mx = max(abb.max(), 1e-4)
    for i in range(len(V)):
        if fermo[i] > .004: g.add([i], float(fermo[i]), 'REPLACE')
        a.add([i], float(abb[i] / mx), 'REPLACE')
    if riposo is not None:
        o.shape_key_add(name='base'); k = o.shape_key_add(name='riposo'); k.data.foreach_set('co', vista.B(riposo).astype(np.float32).ravel()); k.value = 0
    m = o.modifiers.new('stoffa', 'CLOTH'); s = m.settings
    if riposo is not None: s.rest_shape_key = o.data.shape_keys.key_blocks['riposo']
    s.vertex_group_mass = 'fermo'; s.quality = qualita; s.mass = massa; s.tension_stiffness = s.compression_stiffness = tensione; s.shear_stiffness = tensione * .35; s.bending_stiffness = piega; s.air_damping = 2; s.tension_damping = s.compression_damping = 8; s.bending_damping = .6
    s.vertex_group_mass = 'fermo'; s.pin_stiffness = 1.2; s.vertex_group_shrink = 'largo'; s.shrink_min = 0; s.shrink_max = -float(mx)
    if pressione: s.use_pressure = True; s.uniform_pressure_force = pressione
    k = m.collision_settings; k.collision_quality = 3; k.distance_min = .003; k.use_self_collision = auto; k.self_distance_min = .003; m.point_cache.frame_start = 1; m.point_cache.frame_end = passi + 1
    for f in range(1, passi + 1): sc.frame_set(f)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); Q = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', Q); return vista.G(Q.reshape(-1, 3))
def riduci(V, F, facce):
    vista.pulisci(); o = vista.oggetto('r', V, F); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, facce / len(F)); m.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); me.calc_loop_triangles()
    P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', P); T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T); return vista.G(P.reshape(-1, 3)), T.reshape(-1, 3)
def pesi(V, corpo, quali=None, k=10, F=None, giri=12):
    sel = np.arange(len(corpo.P)) if quali is None else np.where(quali(corpo.P))[0]; d, j = cKDTree(corpo.P[sel]).query(V, k=k); w = 1 / np.maximum(d, .004) ** 2; w /= w.sum(1, keepdims=True); W = np.einsum('nk,nkb->nb', w, corpo.W[sel][j])
    if F is not None:
        a, b, c = vicini(F, len(V))
        for _ in range(giri): W = .5 * W + .5 * np.stack([np.bincount(a, W[b, i], len(V)) / c for i in range(W.shape[1])], 1)
    return W / W.sum(1, keepdims=True)
# ---- le carte: ogni faccia sceglie la sua, ogni angolo di faccia ha la sua coordinata; i livelli hanno tutti le stesse perché dipendono solo dalla posizione
class Carta:
    """asse a->b, raggio medio, spigolo (angolo della cucitura), rettangolo nel foglio (x, y, w, h in metri di foglio) e finestra (angolo da, a; lungo da, a)."""
    def __init__(s, a, b, x, y, w, h, giro=(-np.pi, np.pi), lungo=(0, 1), volta=0): s.a, s.b, s.r, s.giro, s.lungo, s.volta = a, b, (x, y, w, h), giro, lungo, volta
    def piega(s, g):
        """L'asse passa anche da g (il gomito): si raddrizza il punto prima di srotolarlo, così l'asse non esce mai dal braccio."""
        u = s.b - s.a; s.tg = float((g - s.a) @ u / (u @ u)); s.og = g - s.a - s.tg * u; return s
    def uv(s, P, rif=None):
        if hasattr(s, 'og'): t = segmento(P, s.a, s.b)[0]; P = P - np.interp(t, [0, s.tg, 1], [0, 1, 0])[..., None] * s.og
        t, _, an, _ = segmento(P, s.a, s.b); an = (an - s.volta + np.pi) % (2 * np.pi) - np.pi
        if rif is not None: an = an + 2 * np.pi * np.round((rif - an) / (2 * np.pi))
        x, y, w, h = s.r; return np.stack([x + w * (an - s.giro[0]) / (s.giro[1] - s.giro[0]), y + h * (t - s.lungo[0]) / (s.lungo[1] - s.lungo[0])], -1), an
def srotola(V, F, N, carte, scegli):
    """Restituisce i vertici raddoppiati alle cuciture: (indice originale, uv 0..1, facce)."""
    C = V[F].mean(1); q = scegli(C, N[F].mean(1)); UV = np.zeros((len(F), 3, 2))
    for i, c in enumerate(carte):
        f = np.where(q == i)[0]
        if len(f): _, rif = c.uv(C[f]); UV[f] = c.uv(V[F[f]].reshape(-1, 3), np.repeat(rif, 3))[0].reshape(-1, 3, 2)
    k = np.c_[F.ravel(), np.repeat(q, 3), np.round(UV.reshape(-1, 2) * 65535)].astype(np.int64); u, pr, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); return u[:, 0], UV.reshape(-1, 2)[pr], inv.reshape(-1, 3), u[:, 1]
@numba.njit(cache=True)
def _riempi(p, T, val, out, pieno, l):
    for f in range(len(T)):
        a, b, c = p[T[f, 0]], p[T[f, 1]], p[T[f, 2]]; ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(ar) < 1e-9: continue
        for y in range(max(int(np.floor(min(a[1], b[1], c[1]))), 0), min(int(np.ceil(max(a[1], b[1], c[1]))) + 1, l)):
            for x in range(max(int(np.floor(min(a[0], b[0], c[0]))), 0), min(int(np.ceil(max(a[0], b[0], c[0]))) + 1, l)):
                v = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / ar; w = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / ar; u = 1 - v - w
                if u >= -1e-4 and v >= -1e-4 and w >= -1e-4: out[y, x] = val[T[f, 0]] * u + val[T[f, 1]] * v + val[T[f, 2]] * w; pieno[y, x] = 1
def stendi(uv, T, valori, lato):
    """Stende sul foglio i triangoli veri, con i valori interpolati come farà la scheda video."""
    out = np.zeros((lato, lato, valori.shape[1])); pieno = np.zeros((lato, lato), np.uint8); _riempi(uv * lato - .5, T.astype(np.int64), valori.astype(float), out, pieno, lato); return out.astype(np.float32), pieno
def allarga(img, pieno, giri=12):
    img, p = img.copy(), pieno.astype(np.float32)
    for _ in range(giri):
        s = cv2.blur(img * p[..., None], (3, 3)); w = cv2.blur(p, (3, 3)); n = (p == 0) & (w > 0); s = s.reshape(*img.shape); img[n] = s[n] / w[n][:, None]; p[n] = 1
    return img
def ombra(V, F, altri=(), raggio=.12, campioni=40):
    """Occlusione per vertice (Cycles)."""
    vista.pulisci(); o = vista.oggetto('ao', V, F); o.data.materials.append(vista.materiale()); [vista.oggetto('x', *a) for a in altri]; sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = campioni; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = raggio
    a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); v = np.empty(len(V) * 4, np.float32); a.data.foreach_get('color', v); return v.reshape(-1, 4)[:, 0]
def da_dentro(V, F, N):
    """L'ordine in cui dipingere le facce che cadono sullo stesso punto del foglio: per ultima quella più in fuori, che è quella che si vede."""
    c, n = V[F].mean(1) - [0, 0, .008], N[F].mean(1); r = np.maximum(np.hypot(c[:, 0], c[:, 2]), 1e-6); return np.argsort(r + 1. * ((c[:, 0] * n[:, 0] + c[:, 2] * n[:, 2]) / r > -.1), kind='stable')
def rilievo(alto, basso, carte, scegli, lato, ao, altezza=None, forza=1., fuori=False):
    """RG = normale in tangente (alto rispetto a basso, stesse UV), B = occlusione. `altezza` (lato x lato, in metri) aggiunge cuciture, zip e trapunte."""
    (Vh, Fh), (Vb, Fb) = alto, basso; Nh, Nb = normali(Vh, Fh), normali(Vb, Fb); ih, uh, Th, _ = srotola(Vh, Fh, Nh, carte, scegli); ib, ub, Tb, _ = srotola(Vb, Fb, Nb, carte, scegli)
    if fuori: Th, Tb = Th[da_dentro(Vh, Fh, Nh)], Tb[da_dentro(Vb, Fb, Nb)]
    H, ph = stendi(uh, Th, np.c_[Nh[ih], ao[ih]], lato); L, pl = stendi(ub, Tb, np.c_[Nb[ib], Vb[ib]], lato); ok = (ph & pl).astype(np.uint8)
    P = L[..., 3:]; du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); Nl = L[..., :3] / np.maximum(np.linalg.norm(L[..., :3], axis=2, keepdims=True), 1e-6); T = du - Nl * (du * Nl).sum(2, keepdims=True); sc = np.linalg.norm(T, axis=2); T /= np.maximum(sc, 1e-9)[..., None]; Bt = np.cross(Nl, T); verso = np.sign((Bt * dv).sum(2)); Bt *= verso[..., None]
    h = H[..., :3]; x, y, z = (h * T).sum(2), (h * Bt).sum(2), np.maximum((h * Nl).sum(2), .15); x, y = x / z * forza, y / z * forza
    if altezza is not None: s = np.median(sc[(ok > 0) & (sc > 1e-6)]); x -= np.gradient(altezza, axis=1) / s; y -= np.gradient(altezza, axis=0) / s
    q = np.sqrt(x * x + y * y + 1); img = np.dstack([x / q * .5 + .5, y / q * .5 + .5, H[..., 3]]); img[ok == 0] = (.5, .5, 1); return allarga(img, ok), ok

def scosta(V, c, minimo=.006):
    """Spinge fuori la stoffa che è finita dentro il corpo."""
    g = np.stack(np.gradient(c.D, PASSO), 0)
    for _ in range(3):
        d = c.distanza(V); q = np.where(d < minimo)[0]
        if not len(q): break
        n = np.stack([map_coordinates(g[i], ((V[q] - c.da) / PASSO).T, order=1) for i in range(3)], 1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6); V[q] += n * (minimo - d[q])[:, None]
    return V
class Foglio:
    """Il disegno sulle carte: altezze in metri (cuciture, zip, tasche) e tre maschere: R secondo colore, G finiture, B terzo colore."""
    def __init__(s, lato, carte, k): s.l, s.c, s.k = lato, carte, k; s.alt = np.zeros((lato, lato), np.float32); s.m = np.zeros((lato, lato, 3), np.float32); s.mm = lato / k / 1000; s.Y, s.X = np.mgrid[0:lato, 0:lato].astype(np.float32)
    def p(s, i, pt):
        """(giro -1..1, lungo 0..1) della carta i -> pixel"""
        x, y, w, h = s.c[i].r; pt = np.atleast_2d(np.asarray(pt, float)); return np.c_[x + w * (pt[:, 0] * .5 + .5), y + h * pt[:, 1]] * s.l
    def curva(s, i, pt, n=24):
        P = s.p(i, pt)
        if len(P) > 2: from scipy.interpolate import make_interp_spline; t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; P = make_interp_spline(t, P, k=2)(np.linspace(0, t[-1], n * 2))
        return P
    def dist(s, P, chiusa=False):
        m = np.full((s.l, s.l), 255, np.uint8); cv2.polylines(m, [np.round(P * 16).astype(np.int32)], chiusa, 0, 1, cv2.LINE_8, 4); return cv2.distanceTransform(m, cv2.DIST_L2, 5) / s.mm      # millimetri
    def dentro(s, i, pt): m = np.zeros((s.l, s.l), np.uint8); cv2.fillPoly(m, [np.round(s.p(i, pt) * 16).astype(np.int32)], 255, cv2.LINE_8, 4); return (cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - m, cv2.DIST_L2, 5)) / s.mm
    def cucitura(s, i, pt, fondo=1.6, doppia=True, arriccia=.5):
        P = s.curva(i, pt); d = s.dist(P); s.alt -= fondo * 1e-3 * np.exp(-(d / 1.9) ** 2); s.alt += fondo * .5e-3 * np.exp(-((d - 5) / 3.2) ** 2) * (1 + arriccia * cv2.GaussianBlur(np.random.default_rng(3).normal(size=s.alt.shape).astype(np.float32), (0, 0), 2.6 * s.mm) * 8)
        if doppia: s.alt -= .5e-3 * np.exp(-((d - 6.5) / 1.1) ** 2) * (np.sin((s.X + s.Y * 1.02) / s.mm * 1.7) > -.3)
    def zip(s, i, pt, patta=0):
        P = s.curva(i, pt, 40); d = s.dist(P); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))] / s.mm
        s.alt += 1.6e-3 * liscio(9, 6.5, d) - 1.5e-3 * liscio(5.5, 4, d) + (1.5e-3 + .8e-3 * np.sign(np.sin((s.X * .35 + s.Y) / s.mm * 2.1))) * liscio(3.4, 2.4, d); s.m[..., 1] = np.maximum(s.m[..., 1], liscio(4.6, 3.6, d))
        if patta: s.alt += patta * 1e-3 * liscio(patta * 7 + 6, patta * 7, d)
        c = P[0]; s.pezza_px(c, 3.2, 9, 2.4)
    def pezza_px(s, c, w, h, alto): d = np.maximum(np.abs(s.X - c[0]) / s.mm - w, np.abs(s.Y - c[1] - h * s.mm) / s.mm - h); s.alt += alto * 1e-3 * liscio(1, -1, d); s.m[..., 1] = np.maximum(s.m[..., 1], liscio(.6, -.6, d))
    def pezza(s, i, pt, alto=1.6, canale=None, cuci=True):
        d = s.dentro(i, pt); s.alt += alto * 1e-3 * liscio(-1.4, 1.4, d)
        if cuci: s.alt -= .6e-3 * np.exp(-((d - 5) / 1.1) ** 2)
        if canale is not None: s.m[..., canale] = np.maximum(s.m[..., canale], liscio(-.7, .7, d))
    def zona(s, i, pt, canale=0): s.m[..., canale] = np.maximum(s.m[..., canale], liscio(-.7, .7, s.dentro(i, pt)))
    def coste(s, i, da, a, passo=4.5, alto=1.2):
        x, y, w, h = s.c[i].r; q = (s.Y > (y + h * da) * s.l) & (s.Y < (y + h * a) * s.l) & (s.X > x * s.l - 6) & (s.X < (x + w) * s.l + 6); s.alt += np.where(q, alto * 1e-3 * np.abs(np.sin(s.X / s.mm / passo * np.pi)), 0)

class Riquadro:
    """Una griglia più fitta attorno alla testa: x, y, z, distanza dal corpo, giro (0 = davanti) attorno all'asse del cranio."""
    def __init__(s, c, da=(-.2, 1.36, -.24), a=(.2, 2.0, .24), passo=.0045):
        s.da, s.passo = np.array(da), passo; n = np.ceil((np.array(a) - s.da) / passo).astype(int); s.G = np.stack(np.meshgrid(*[s.da[i] + np.arange(n[i]) * passo for i in range(3)], indexing='ij'), -1); s.x, s.y, s.z = [s.G[..., i] for i in range(3)]; s.D = map_coordinates(c.D, ((s.G.reshape(-1, 3) - c.da) / PASSO).T, order=3, mode='nearest').reshape(n); s.th = np.arctan2(s.x, s.z - .008)
    def fai(s, D, dentro=None, sfuma=.8, giri=4):
        D = gaussian_filter(D, sfuma); V, F = guscio(D, np.full(D.shape, 1.) if dentro is None else dentro, s.da, s.passo); return regola(spiana(V, F, giri), F, PASSO=s.passo)
    def filo(s, punti, raggi):
        """Distanza da un tubo che passa per i punti."""
        out = np.full(s.x.shape, 9.); P = np.asarray(punti, float)
        for i in range(len(P) - 1):
            u = P[i + 1] - P[i]; q = s.G - P[i]; t = np.clip((q @ u) / (u @ u), 0, 1); out = np.minimum(out, np.linalg.norm(q - t[..., None] * u, axis=-1) - (raggi[i] * (1 - t) + raggi[i + 1] * t))
        return out
    def palla(s, c, r): q = (s.G - np.asarray(c)) / np.asarray(r); k = np.linalg.norm(q, axis=-1); return (k - 1) * np.min(r)
def fondi(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)

def orlo_liscio(V, F, giri=70, vicino=.022):
    """Il bordo corre come un taglio di forbici: si liscia lungo se stesso, poi la stoffa attorno si adegua."""
    b = bordo_di(F)
    if not len(b): return V
    V = V.copy(); a, c = np.r_[b[:, 0], b[:, 1]], np.r_[b[:, 1], b[:, 0]]; n = np.bincount(a, minlength=len(V)); q = np.where(n == 2)[0]
    for k in range(giri * 2): m = np.stack([np.bincount(a, V[c, i], len(V)) for i in range(3)], 1)[q] / 2; V[q] += (m - V[q]) * (.5 if k % 2 == 0 else -.51)
    d = cKDTree(V[np.unique(b)]).query(V)[0]; w = np.clip(1.4 - d / vicino, 0, 1) * (n == 0); A, B, C = vicini(F, len(V))
    for _ in range(14): m = np.stack([np.bincount(A, V[B, i], len(V)) / C for i in range(3)], 1); V += (m - V) * (.7 * w)[:, None]
    return V
