"""I pezzi del negozio che si guardano da vicino: guanti, laboratorio, banco, neve di vetrina. Lo legge strumenti/negozio.py, di cui usa materie e attrezzi (`Parete`, `tornito`, `cubo`, `ogg`)."""
from mathutils import noise
def ellisse(P, r, giri=14, anelli=8):
    """Un ovetto coi tre raggi `r`, centrato in P."""
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=giri, v_segments=anelli, radius=1); bmesh.ops.scale(b, vec=r, verts=b.verts); bmesh.ops.translate(b, vec=P, verts=b.verts); me = bpy.data.meshes.new('e'); b.to_mesh(me); b.free(); return me
def salsiccia(a, b, ra, rb, sch=1.):
    """Un tronco dalle punte tonde fra due punti."""
    a, b = Vector(a), Vector(b); L = (b-a).length; n, V = 14, []
    prof = [(ra*math.sin(t), -ra*math.cos(t)) for t in np.linspace(.12, pi/2, 5)]+[(rb*math.cos(t), L+rb*math.sin(t)) for t in np.linspace(0, pi/2-.12, 5)]
    V = [Vector((r*math.cos(2*pi*k/n), r*sch*math.sin(2*pi*k/n), h)) for r, h in prof for k in range(n)]; F = [(j*n+k, j*n+(k+1) % n, (j+1)*n+(k+1) % n, (j+1)*n+k) for j in range(len(prof)-1) for k in range(n)]+[tuple(range(n))[::-1], tuple((len(prof)-1)*n+k for k in range(n))]
    me = bpy.data.meshes.new('s'); M = Matrix.Translation(a) @ (b-a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); me.from_pydata([M @ v for v in V], [], F); return me
def impasto(forme, voxel, facce, liscia=6, muovi=None):
    """Tante forme che si toccano diventano una pelle sola, coi raccordi morbidi; `muovi(p, n)` dice quanto spostare ogni punto lungo la sua normale."""
    b = bmesh.new()
    for me in forme: b.from_mesh(me)
    me = bpy.data.meshes.new('i'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('i', me); bpy.context.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = liscia; s.factor = .5
    def posa(): bpy.context.view_layer.update(); return bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    me = posa()
    if muovi:
        N = [v.normal.copy() for v in me.vertices]
        for v, n in zip(me.vertices, N): v.co += n*muovi(v.co, n)
        me.update()
    o.modifiers.clear(); o.data = me; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, facce/max(1, len(me.polygons)*2)); me = posa(); bpy.data.objects.remove(o); return me
def taglia(me, z):
    """La stessa pelle in due pezzi, sopra e sotto una quota: il taglio è netto."""
    fuori = []
    for sopra in (1, 0):
        b = bmesh.new(); b.from_mesh(me); bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=bool(sopra), clear_outer=not sopra); m = bpy.data.meshes.new('g'); b.to_mesh(m); b.free(); fuori.append(m)
    return fuori

# ───────── I guanti: pelle sola gonfia d'imbottitura, dita piegate, punta rinforzata, polsino a coste, cinturino, passante per appenderli
def _guanto():
    f = [ellisse((0, 0, -.075), (.047, .021, .052)), salsiccia((0, 0, -.02), (0, 0, -.06), .036, .043, .55)]
    for k, L in enumerate((.074, .086, .080, .060)):
        x = -.0355+k*.0236; r = .0112-(.0012 if k == 3 else 0); a = Vector((x*.92, 0, -.105)); m = Vector((x*1.14, -.004, -.118-L*.45)); c = Vector((x*1.24, -.017, -.114-L)); f += [salsiccia(a, m, r*1.05, r, .95), salsiccia(m, c, r, r*.92, .95)]
    f += [salsiccia((.036, 0, -.055), (.060, -.008, -.092), .018, .0145, .9), salsiccia((.060, -.008, -.092), (.066, -.017, -.124), .0145, .0128, .9)]
    def pieghe(p, n):
        s = 0
        for q in (-.128, -.150, -.172): s -= .0012*math.exp(-((p.z-q-.004*math.sin(p.x*90))/.0028)**2)          # le pieghe alle nocche
        s -= .0013*math.exp(-((p.z+.098-.10*p.x*p.x*40)/.003)**2)*(n.y < 0); s -= .0010*math.exp(-((abs(p.x)-.017)/.0022)**2)*(-.095 < p.z < -.03)*(n.y < 0)   # le cuciture del dorso
        return s+.0016*noise.noise(p*55)+.0007*noise.noise(p*140)
    me = impasto(f, .0021, 3000, 4, pieghe); return taglia(me, -.176)
_G = {1: _guanto()}
def _specchia(me): m = me.copy(); m.transform(Matrix.Diagonal((-1, 1, 1, 1))); m.flip_normals(); return m
_G[-1] = [_specchia(m) for m in _G[1]]
def _ovale(M, prof, m, sch, n=30, onda=0):
    o = tornito(0, 0, 0, prof, m, n)
    if onda:
        for v in o.data.vertices: k = 1+onda*math.cos(15*math.atan2(v.co.y, v.co.x)); v.co.x *= k; v.co.y *= k
    o.matrix_world = M @ Matrix.Diagonal((1, sch, 1, 1)); return o
def guanto(P, u, z, m, m2, cuoioG):
    for l in (-1, 1):
        M = Matrix.Translation(P.p(u+l*.066, .062, z)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(l*.05, 4, 'Y')
        for me, mm in zip(_G[l], (m, cuoioG)): ogg('g', me.copy(), mm, True).matrix_world = M
        _ovale(M, [(.034, -.034), (.0375, -.030), (.0385, -.018), (.0375, -.006), (.034, -.002)], cuoioG, .62)                                           # l'elastico del polso
        _ovale(M, [(.0355, -.004), (.043, .004), (.046, .024), (.0485, .052), (.0495, .056), (.0475, .058), (.045, .052), (.036, .012), (0, .01)], m2, .62, 45, .012)     # il polsino a coste, aperto in cima
        o = tornito(0, 0, 0, [(0, 0), (.0135, 0), (.0135, .0016), (.0125, .0026), (0, .0028)], cuoioG, 20); o.matrix_world = M @ Matrix.Translation((l*.008, -.0235, -.018)) @ Matrix.Rotation(pi/2, 4, 'X') @ Matrix.Diagonal((1.5, .62, 1, 1))   # la linguetta
    for l in (-1, 1): P.asse((u+l*.066, .062, z+.05), (u, .085, z+.074), .0016, cuoioG)
    P.asse((u, .015, z+.071), (u, .098, z+.074), .0042, acc); P.asse((u, .098, z+.073), (u, .102, z+.086), .0042, acc); P.box(u, .017, z+.055, .03, .004, .034, nero, .002)

# ───────── Il banco: le paraffine nella cassetta, il tampone di sughero, la spatola, il campanello
def paraffina(P, u, v, z, m, giro):
    P.box(u, v, z, .082, .040, .026, m, .0045, 0, giro); P.box(u, v, z-.0006, .046, .0415, .0274, carta, .001, 0, giro); P.box(u, v, z+.0268, .040, .016, .0004, m, 0, 0, giro)
def cassetta(P, u, v, z):
    sugh = mat('sughero', '#b98a5a', .92, tipo='intonaco', col2='#8f6438'); setola = mat('setola', '#cdb98f', .95)
    P.box(u, v, z, .40, .25, .008, rovereS, .002); [P.box(u, v+l*.121, z+.008, .40, .008, .034, rovereS, .002, 0) for l in (-1, 1)]; [P.box(u+l*.196, v, z+.008, .008, .234, .034, rovereS, .002, 1) for l in (-1, 1)]; P.box(u+.055, v, z+.008, .006, .234, .026, rovereS, .001, 1)
    tin = [mat('cera'+c, c, .38) for c in ('#b9483d', '#d9b14a', '#4d7f9e', '#5d8a63', '#d8d2c0')]
    for k in range(5):
        for j in range(2):
            for h in range(1 if (k+j) % 3 == 0 else 2): paraffina(P, u-.142+j*.094+.003*math.sin(k*5+h), v-.094+k*.047, z+.0085+h*.028, tin[(k+j*2) % 5], .05*math.sin(k*7+j*3+h*5))
    P.box(u+.125, v+.065, z+.008, .085, .05, .032, sugh, .007, 0, .12); P.box(u+.125, v-.005, z+.008, .092, .045, .018, setola, .001, 0, -.05); P.box(u+.125, v-.005, z+.026, .098, .050, .018, rovere, .007, 0, -.05); P.box(u+.125, v-.075, z+.010, .11, .06, .004, mat('plexi', '#bfe0e6', .12), .0015, 0, .2)
def campanello(P, u, v, z):
    tornito(*P.p(u, v, z), [(0, 0), (.043, 0), (.045, .003), (.044, .008), (.036, .011), (0, .011)], nero, 40)
    tornito(*P.p(u, v, z), [(.0375, .012), (.0385, .0135), (.038, .018), (.0355, .027), (.030, .036), (.022, .0425), (.012, .046), (.006, .047), (.0055, .052), (.009, .0535), (.0098, .057), (.008, .0605), (.004, .062), (0, .0622)], acc, 44)

# ───────── Il laboratorio: la macchina a pietra con carter, rulli e vasca, lo sci in lavorazione, gli attrezzi appesi
def carter(P, u, w, prof, m, sm=.018):
    """Una lamiera piegata: profilo (v, z) tirato lungo u, con gli spigoli tondi."""
    n = len(prof); V = [P.p(u+l*w/2, v, z) for l in (-1, 1) for v, z in prof]; F = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(k, n+k, n+(k+1) % n, (k+1) % n) for k in range(n)]; me = bpy.data.meshes.new('k'); b = bmesh.new(); v = [b.verts.new(p) for p in V]; [b.faces.new([v[i] for i in f]) for f in F]
    bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.bevel(b, geom=b.edges[:], offset=sm, segments=4, affect='EDGES', profile=.5); b.to_mesh(me); b.free(); return ogg('k', me, m, True)
def ruota(P, u, v, z, prof, m, n=40): # un disco con l'asse verso chi guarda
    o = tornito(0, 0, 0, prof, m, n); o.matrix_world = Matrix.Translation(P.p(u, v, z)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'X'); return o
def rullo(P, u, v, z, r, L, m, n=26): # un rullo coricato, con l'asse lungo la parete
    o = tornito(0, 0, 0, [(0, 0), (r*.4, 0), (r*.4, .006), (r*.92, .006), (r, .01), (r, L-.01), (r*.92, L-.006), (r*.4, L-.006), (r*.4, L), (0, L)], m, n); o.matrix_world = Matrix.Translation(P.p(u-L/2, v, z)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'Y'); return o
def tubo(P, punti, r, m, anelli=0):
    """Un tubo flessibile per tanti punti (u, v, z), a spire se `anelli`."""
    Q = [Vector(P.p(*p)) for p in punti]; T, N = [], 10
    for i in range(len(Q)-1):
        a, b, c, d = Q[max(0, i-1)], Q[i], Q[i+1], Q[min(len(Q)-1, i+2)]
        for t in np.linspace(0, 1, 14, endpoint=False): t = float(t); T.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    T.append(Q[-1]); V = []
    for k, p in enumerate(T):
        d = (T[min(k+1, len(T)-1)]-T[max(k-1, 0)]).to_track_quat('Z', 'Y'); g = r*(1+(.10 if anelli and k % 2 else 0)); V += [p+d @ Vector((g*math.cos(2*pi*i/N), g*math.sin(2*pi*i/N), 0)) for i in range(N)]
    me = bpy.data.meshes.new('u'); me.from_pydata(V, [], [(k*N+i, k*N+(i+1) % N, (k+1)*N+(i+1) % N, (k+1)*N+i) for k in range(len(T)-1) for i in range(N)]); return ogg('u', me, m, True)
def bullone(P, u, v, z, r=.007): ruota(P, u, v, z, [(0, .004), (r*.5, .004), (r*.55, .006), (r, .006), (r, 0)], acc, 6)
def macchina(P):
    grigio = mat('verniceM', '#c3c8c9', .42); verde = mat('verniceV', '#1f5b55', .4); pietraM = mat('mola', '#8f8a80', .95, tipo='intonaco', col2='#6f6b62'); lam = mat('lamiera', '#a9adb0', .34, 1); Z = PIANO
    [P.box(a*.66, b*.2, Z, .06, .06, .06, gomma, .008) for a in (-1, 1) for b in (-1, 1)]; carter(P, 0, 1.46, [(-.27, Z+.055), (.25, Z+.055), (.25, Z+.70), (-.27, Z+.70)], grigio, .012); P.box(0, .252, Z+.10, 1.40, .004, .012, nero, 0)
    for x in (-.36, .36): P.box(x, .255, Z+.13, .69, .010, .50, verde, .006, 0); P.box(x+(.26 if x < 0 else -.26), .275, Z+.35, .018, .03, .12, nero, .007, 2); [bullone(P, x+a*.32, .262, Z+.38+b*.225) for a in (-1, 1) for b in (-1, 1)]
    P.scritta('LAMINA 4', .36, .262, Z+.55, .062, carta, 'c', .002); [P.box(-.50, .262, Z+.19+k*.022, .26, .006, .010, nero, .002, 0) for k in range(7)]
    # la vasca d'acciaio che raccoglie l'acqua, col bordo rialzato
    P.box(0, 0, Z+.70, 1.52, .64, .02, lam, .006, 0); [P.box(0, l*.312, Z+.72, 1.52, .014, .035, lam, .005, 0) for l in (-1, 1)]; [P.box(l*.753, 0, Z+.72, .014, .64, .035, lam, .005, 1) for l in (-1, 1)]
    # il carter della mola: aperto davanti, si vede la pietra
    y = Z+.72; carter(P, -.30, .44, [(-.26, y), (.12, y), (.12, y+.08), (.04, y+.30), (-.04, y+.40), (-.26, y+.40)], verde, .022); P.box(-.30, .13, y+.02, .30, .02, .15, nero, .012, 0)
    rullo(P, -.30, .085, y+.10, .085, .26, pietraM, 40); rullo(P, -.30, .165, y+.022, .020, .30, gomma); rullo(P, -.30, .02, y+.415, .022, .34, lam); [bullone(P, -.30+a*.19, .124, y+b) for a in (-1, 1) for b in (.025, .07)]
    P.box(-.30, .076, y+.245, .22, .012, .05, giallo, .003, 0)
    # il quadro inclinato: schermo, tre tasti, il fungo rosso su fondo giallo
    carter(P, .43, .34, [(-.26, y), (.06, y), (.06, y+.10), (-.05, y+.34), (-.26, y+.34)], grigio, .016); G = math.atan2(.11, .24)
    def sul(u, k, o): M = Matrix.Translation(P.p(u, .06-.11*k, y+.10+.24*k)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(-G, 4, 'X') @ Matrix.Rotation(pi/2, 4, 'X'); o.matrix_world = M; return o
    def piatto(u, k, w, h, sp, m): o = sul(u, k, tornito(0, 0, 0, [(0, 0), (.7071, 0), (.7071, 1), (0, 1)], m, 4)); o.data.polygons.foreach_set('use_smooth', [False]*len(o.data.polygons)); o.data.transform(Matrix.Diagonal((w, h, sp, 1)) @ Matrix.Rotation(pi/4, 4, 'Z'))
    piatto(.37, .62, .17, .115, .004, nero); piatto(.37, .62, .150, .095, .0055, mat('schermoM', '#2f6f86', .25, em=.35)); [piatto(.33+j*.04, .5+.12*j, .03+.01*j, .006, .0062, mat('schermoL', '#bfe9f2', .3, em=.8)) for j in range(3)]
    for k, mm in enumerate((mat('tastoV', '#3f7d4f', .4), carta, nero)): sul(.31+k*.045, .17, tornito(0, 0, 0, [(0, 0), (.0165, 0), (.0165, .004), (.0125, .005), (.0125, .010), (.011, .012), (0, .012)], mm, 22))
    sul(.53, .30, tornito(0, 0, 0, [(0, 0), (.030, 0), (.030, .003), (0, .003)], giallo, 30)); sul(.53, .30, tornito(0, 0, 0, [(0, .003), (.012, .003), (.012, .016), (.021, .017), (.022, .024), (.017, .031), (0, .033)], rosso, 30))
    tubo(P, [(-.12, -.06, y+.36), (-.02, -.02, y+.44), (.09, -.03, y+.36), (.13, -.06, y+.16), (.12, -.10, y)], .017, gomma, 1); tubo(P, [(-.46, .0, y+.36), (-.56, .06, y+.33), (-.60, .08, y+.2), (-.60, .06, y)], .010, mat('tuboB', '#4b6f8f', .4))
    # lo sci in lavorazione, a soletta in su nelle morse, con la lamina che luccica
    sol = mat('soletta', '#1b2430', .28); X = [.70*math.sin(t) for t in np.linspace(-pi/2, pi/2, 61)]; me = bpy.data.meshes.new('z'); V, F = [], []
    for x in X:
        k = abs(x)/.70; w = (.043+.012*k*k)*(1 if k < .82 else max(.02, 1-((k-.82)/.18)**2.4)**.5); h = y+.085+.012*(1-k*k)+.050*max(0, (k-.76)/.24)**2; V += [P.p(x, .235-w, h), P.p(x, .235+w, h), P.p(x, .235+w, h-.011), P.p(x, .235-w, h-.011)]
    n = len(X); F = [(4*i+a, 4*i+(a+1) % 4, 4*i+4+(a+1) % 4, 4*i+4+a) for i in range(n-1) for a in range(4)]+[(3, 2, 1, 0), (4*n-4, 4*n-3, 4*n-2, 4*n-1)]; b = bmesh.new(); vv = [b.verts.new(p) for p in V]; [b.faces.new([vv[i] for i in f]) for f in F]; bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); ogg('z', me, sol)
    me = bpy.data.meshes.new('l'); me.from_pydata([Vector(p)+Vector((0, 0, .0006)) for i in range(n) for p in (V[4*i+1], tuple(Vector(V[4*i+1])*.955+Vector(V[4*i])*.045))], [], [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(n-1)]); ogg('l', me, acc)
    for x in (-.05, .22): P.box(x, .235, Z+.72, .07, .09, .05, nero, .008); [P.box(x, .235+l*.062, Z+.755, .05, .016, .05, gomma, .005) for l in (-1, 1)]; rullo(P, x+.055, .235, Z+.745, .012, .05, acc, 14)
def attrezziAppesi(P):
    man = [mat('manico'+c, c, .45) for c in ('#93312b', '#c79a34', '#2f4f7d')]
    for i, (u, h) in enumerate(((.28, .13), (.36, .11), (.44, .15), (.52, .12))): # cacciaviti: manico scanalato, gola, stelo, punta
        o = tornito(0, 0, 0, [(0, 0), (.009, .001), (.0125, .008), (.0135, .03), (.0125, .07), (.009, .085), (.0105, .095), (.007, .102), (.0032, .103), (.0032, .1+h), (.0018, .106+h), (0, .106+h)], man[i % 3], 36)
        for v in o.data.vertices: k = 1-.09*(.5+.5*math.cos(8*math.atan2(v.co.y, v.co.x)))*(.012 < v.co.z < .08); v.co.x *= k; v.co.y *= k
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, 0, .103), plane_no=(0, 0, 1), clear_inner=True); me = bpy.data.meshes.new('p'); b.to_mesh(me); b.free(); s = ogg('p', me, acc, True)
        for q in (o, s): q.matrix_world = Matrix.Translation(P.p(u, .05, 1.95)) @ Matrix.Rotation(pi, 4, 'X')
        P.box(u, .037, 1.852, .034, .03, .006, acc, .002)
    for i, u in enumerate((.66, .75)): # lime: manico tornito di legno, codolo, lama rigata
        o = tornito(0, 0, 0, [(0, 0), (.009, .002), (.0135, .015), (.012, .05), (.0145, .08), (.009, .1), (.008, .108), (0, .108)], rovereS, 24); o.matrix_world = Matrix.Translation(P.p(u, .045, 1.95)) @ Matrix.Rotation(pi, 4, 'X'); P.box(u, .045, 1.61, .022+.006*i, .005, .235, acc, .001, 2); [P.box(u, .0478, 1.62+k*.0052, .0205+.006*i, .0005, .0011, mat('limaS', '#6d7276', .5), 0) for k in range(42)]; P.asse((u, .02, 1.93), (u, .05, 1.935), .003, nero)
    # la pinza e il filo a piombo delle molle
    for l in (-1, 1): tubo(P, [(.88+l*.006, .05, 1.90), (.88+l*.022, .05, 1.85), (.88+l*.026, .05, 1.77), (.88+l*.018, .05, 1.70)], .0075, man[0]); P.box(.88+l*.008, .05, 1.90, .014, .012, .055, acc, .004, 2)
    ruota(P, .88, .058, 1.90, [(0, .004), (.012, .003), (.013, 0)], acc, 20)
    # le spazzole tonde e il rullo di setola
    for i, u in enumerate((1.02, 1.13)): rullo(P, u, .07, 1.84, .032, .085, mat('setola', '#cdb98f', .95) if i else mat('setolaN', '#3a3633', .95), 34); rullo(P, u, .07, 1.84, .012, .1, acc)
    # il ferro da sciolina: piastra spessa, corpo di plastica, manico ad arco, cavo
    u, z = 1.42, 1.66; P.box(u, .055, z, .25, .115, .016, acc, .004, 0); carter(P, u, .20, [(.012, z+.016), (.098, z+.016), (.088, z+.058), (.022, z+.058)], nero, .009); tubo(P, [(u-.075, .055, z+.055), (u-.07, .055, z+.105), (u-.02, .055, z+.128), (u+.05, .055, z+.124), (u+.08, .055, z+.09), (u+.078, .055, z+.055)], .0125, man[0]); ruota(P, u+.03, .098, z+.037, [(0, .006), (.013, .005), (.015, 0)], carta, 24)
    tubo(P, [(u-.085, .05, z+.10), (u-.15, .06, z+.12), (u-.17, .05, z+.02), (u-.12, .04, z-.08), (u+.02, .035, z-.11), (u+.12, .03, z-.18), (u+.13, .03, z-.30)], .0036, gomma); P.box(u, .06, z-.014, .30, .12, .012, rovereS, .003, 0)

# ───────── La neve di vetrina: un velo solo, coi cumuli contro il vetro e il bordo che muore sul legno
def neveVetrina(x0, x1, y0, y1, z, m, seme):
    nx, ny = round((x1-x0)/.022), round((y1-y0)/.022); V = []
    for j in range(ny+1):
        for i in range(nx+1):
            x, y = x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny; a = min(i, nx-i, j, ny-j)/6; p = Vector((x*1.6+seme, y*2.6, seme)); g = noise.noise(p)+.45*noise.noise(p*2.3); fine = .004*noise.noise(Vector((x*22, y*22, seme)))+.0018*noise.noise(Vector((x*70, y*70, seme)))
            h = .115*max(0, .30+.62*g-.55*(y-y0)/(y1-y0))**1.3+fine; V.append((x, y, z-.006+h*min(1, a)-.008*(1-min(1, a))))
    me = bpy.data.meshes.new('n'); me.from_pydata(V, [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); return ogg('n', me, m, True)
