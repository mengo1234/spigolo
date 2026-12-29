"""I pezzi del negozio che si guardano da vicino: guanti, laboratorio, banco, neve di vetrina. Lo legge strumenti/negozio.py, di cui usa materie e attrezzi (`Parete`, `tornito`, `cubo`, `ogg`)."""
from mathutils import noise
def _lisci(b, nuove):
    for f in b.faces: f.smooth = False
    for f in nuove: f.smooth = True
def cubo(x, y, z, w, d, h, m, giro=0, sm=.006, lungo=None):
    """Come in stanze.py, ma le facce restano piane e solo lo spigolo è tondo: è lì che si accende il riflesso."""
    q = [w, d, h]; a = q.index(max(q)) if lungo is None else lungo; R = [Matrix(), Matrix.Rotation(math.pi/2, 4, 'Z'), Matrix.Rotation(-math.pi/2, 4, 'Y')][a]; v = [(w, d, h), (d, w, h), (h, d, w)][a]
    me = bpy.data.meshes.new('c'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=v, verts=b.verts)
    if sm: r = bmesh.ops.bevel(b, geom=b.edges[:], offset=min(sm, min(v)*.3), segments=2, affect='EDGES', profile=.5); _lisci(b, r['faces'])
    b.to_mesh(me); b.free(); o = ogg('c', me, m); o.matrix_world = Matrix.Translation((x, y, z+h/2)) @ Matrix.Rotation(giro, 4, 'Z') @ R; return o
def spigola(gradi=38):
    """Le cose al tornio: lisce dove curvano, nette dove il profilo piega. Se no i bordi si spalmano e sembra gomma."""
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.polygons and o.data.polygons[0].use_smooth and o.name[0] in 'tpu': o.data.set_sharp_from_angle(angle=math.radians(gradi))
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

# ───────── I sostegni degli occhiali: misure vere, da strumenti/negozio-occhiali.json (prove/occhiali-misure.mjs)
OCCHI = {tuple(round(v, 2) for v in q['p']): q for q in json.load(open(os.path.join(QUI, 'negozio-occhiali.json'))).values()}
ferroS = mat('acciaioN', '#1b1d1f', .42)
def sostegno(P, c):
    q = OCCHI[tuple(round(v, 2) for v in c['p'])]; u, z, v = c['p'][0]-3.12, c['p'][1], .15; sotto = z-.073; p = lambda a, d, h: P.p(u+a, v+d, z+h)
    base = lambda d, r: (tornito(*P.p(u, v+d, sotto), [(0, 0), (r-.002, 0), (r, .002), (r, .011), (r-.003, .014), (0, .014)], rovereS, 40), tornito(*P.p(u, v+d, sotto+.014), [(0, 0), (.016, 0), (.016, .003), (.012, .006), (0, .006)], ferroS, 24))
    if max(q['dentro']) < 1:     # una maschera: calza su una forma di feltro, come su una testa
        r = q['dentro']; n = 48; k0, k1 = min(-.01, q['alto'][18][0]-.03), q['alto'][6][1]-.006
        def raggio(t):           # il contorno interno, liscio, tre millimetri più stretto
            a = (t/(2*pi)+.5)*24; i = math.floor(a); f = a-i; f = f*f*(3-2*f); m = lambda i: min(r[(i-1) % 24], r[i % 24], r[(i+1) % 24]); return (m(i)*(1-f)+m(i+1)*f)-.003
        prof = [(.0, 0), (.80, 0), (.93, .004), (.985, .013), (1, .026)]+[(1, h) for h in np.linspace(.04, k1-k0-.034, 4)]+[(.975, k1-k0-.018), (.90, k1-k0-.006), (.74, k1-k0+.002), (.40, k1-k0+.009), (0, k1-k0+.012)]
        V = [p(s*raggio(2*pi*j/n)*math.cos(2*pi*j/n), s*raggio(2*pi*j/n)*math.sin(2*pi*j/n), k0+h) for s, h in prof for j in range(n)]
        F = [(i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n) for i in range(len(prof)-1) for j in range(n)]; me = bpy.data.meshes.new('u'); me.from_pydata(V, [], F); b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); ogg('u', me, feltro, True)
        base(-.01, .062); P.asse((u, v-.01, sotto+.012), (u, v-.01, z+k0+.004), .009, ferroS)
    else:                        # un occhiale: il ponte su un nasello, le stanghette sulla barra
        ha, (n0, n1, d0, d1) = q['alto'][0][0]-.0045, q['naso']; largo = min(q['dentro'][0], q['dentro'][12])+.012; d = d0-.009; su = n0+.45*(n1-n0)
        base(.03, .05)
        tubo(P, [(u, v+.03, sotto+.018), (u, v+.03, z-.02), (u, v+.012, z+ha-.012), (u, v, z+ha)], .0042, ferroS); P.asse((u-largo, v, z+ha), (u+largo, v, z+ha), .0036, ferroS)
        for l in (-1, 1): ogg('e', ellisse(P.p(u+l*largo, v, z+ha), (.0062, .0062, .0062)), nero, True)
        tubo(P, [(u, v+.03, z-.022), (u, v+.045, z-.010), (u, v+d-.006, z+n0-.012), (u, v+d, z+n0-.002)], .0036, ferroS)
        ogg('s', salsiccia(P.p(u, v+d, z+n0-.006), P.p(u, v+d, z+su), .0072, .0048), feltro, True)
# ───────── Il banco: le paraffine nella cassetta, il tampone di sughero, la spatola, il campanello
def paraffina(P, u, v, z, m, giro):
    P.box(u, v, z, .082, .040, .026, m, .0045, 0, giro); P.box(u, v, z-.0006, .046, .0415, .0274, carta, .001, 0, giro); P.box(u, v, z+.0268, .044, .0022, .0004, m, 0, 0, giro)
    for t, d, alto in (('LAMINA', .0085, .0085), (R0.choice(('−2 / −8 °C', '0 / −4 °C', '−6 / −14 °C')), -.0070, .0062)): o = P.scritta(t, 0, 0, 0, alto, testo, 'c' if d > 0 else 'n', .0004); g = P.g+giro; o.matrix_world = Matrix.Translation(Vector(P.p(u, v, z+.0270))+Vector((-math.sin(g)*d, math.cos(g)*d, 0))) @ Matrix.Rotation(g, 4, 'Z')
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
    bmesh.ops.recalc_face_normals(b, faces=b.faces); r = bmesh.ops.bevel(b, geom=b.edges[:], offset=sm, segments=4, affect='EDGES', profile=.5); _lisci(b, r['faces']); b.to_mesh(me); b.free(); return ogg('k', me, m)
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
def ghiera(P, a, b, r, m): # il collare che stringe un tubo: da `a` verso `b`
    a, b = Vector(P.p(*a)), Vector(P.p(*b)); o = tornito(0, 0, 0, [(r*.9, 0), (r*1.35, 0), (r*1.35, .012), (r*1.2, .014), (r*1.2, .026), (r*.9, .026)], m, 6); o.matrix_world = Matrix.Translation(a) @ (b-a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def vite(P, u, v, z, r=.0055): # testa bombata con la croce
    ruota(P, u, v, z, [(0, .0026), (r*.55, .0024), (r*.9, .0014), (r, 0)], acc, 14); P.box(u, v+.0024, z-.0005, r*1.1, .0006, .001, nero, 0); P.box(u, v+.0024, z-r*.55, .001, .0006, r*1.1, nero, 0)
def targa(P, u, v, z, w, h, righe, m, viti=True):
    """Una targhetta avvitata: righe = [(testo, u, z, alto, materia)] dal suo centro."""
    P.box(u, v, z-h/2, w, .0024, h, m, .0008, 0); [P.scritta(t, u+a, v+.0013, z+b, alto, mm, 'n', .0005) for t, a, b, alto, mm in righe]
    if viti: [vite(P, u+a*(w/2-.008), v+.0012, z+b*(h/2-.008), .0036) for a in (-1, 1) for b in (-1, 1)]
def avviso(P, u, v, z, k):
    """Il triangolo giallo di pericolo."""
    for q, mm, d in ((k, nero, 0), (k*.80, giallo, .0006)): P.poli([(u-q, z-q*.58), (u+q, z-q*.58), (u, z+q*1.15)], v+d, mm)
    P.box(u, v+.0009, z-k*.14, k*.15, .0005, k*.72, nero, 0); P.box(u, v+.0009, z-k*.38, k*.16, .0005, k*.15, nero, 0)
def morsa(P, u, v, z):
    ghisa = mat('verniceG', '#3b4146', .5); P.box(u, v, z, .085, .13, .012, ghisa, .004)
    for a in (-1, 1): tornito(*P.p(u+a*.030, v+.052, z+.012), [(0, .005), (.0062, .005), (.0066, 0)], acc, 6)
    carter(P, u, .044, [(v-.030, z+.010), (v+.030, z+.010), (v+.018, z+.060), (v-.018, z+.060)], ghisa, .005); P.box(u, v, z+.055, .070, .132, .012, ghisa, .003)
    for l in (-1, 1): P.box(u, v+l*.054, z+.064, .066, .014, .040, ghisa, .004); P.box(u, v+l*.0455, z+.070, .060, .004, .030, gomma, .0012, 0)
    a = P.p(u, v+.060, z+.082); asse(a, P.p(u, v+.105, z+.082), .0055, acc); asse(P.p(u-.034, v+.100, z+.082), P.p(u+.034, v+.100, z+.082), .0036, acc); [tornito(*P.p(u+l*.034, v+.100, z+.075), [(0, 0), (.006, .002), (.0075, .007), (.006, .012), (0, .014)], gomma, 14) for l in (-1, 1)]
def straccio(P, u, v, z, w, d, m, seme):
    """Uno straccio buttato lì: pieghe vere, orlo che si alza."""
    n = 34; V = []
    for j in range(n+1):
        for i in range(n+1):
            a, b = i/n-.5, j/n-.5; q = Vector((a*3.1+seme, b*3.1, seme)); g = abs(noise.noise(q))*.055+abs(noise.noise(q*2.4))*.022; r = 1-.22*(abs(noise.noise(q*.8))); V.append(P.p(u+a*w*r+.012*noise.noise(q*3), v+b*d*r+.012*noise.noise(q*3+Vector((5, 1, 0))), z+.002+g*(1-.75*max(abs(a), abs(b))*2)))
    me = bpy.data.meshes.new('s'); me.from_pydata(V, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)]); return ogg('n', me, m, True)
def macchina(P):
    grigio = mat('verniceM', '#aeb3b3', .48); scuro = mat('verniceS', '#33393d', .46); accento = mat('verniceV', '#2d5a63', .44); pietraM = mat('mola', '#8b857a', .92, col2='#5f5a51'); lam = mat('lamiera', '#a4a8aa', .36, 1); Z = PIANO; targaM = mat('lamieraT', '#c3c5c4', .42, 1); y = Z+.72
    # il mobile: telaio, due ante incassate con le cerniere, la maniglia a ponte, le feritoie, i piedini regolabili
    for a in (-1, 1):
        for b in (-1, 1): tornito(*P.p(a*.67, b*.21, Z), [(0, 0), (.026, 0), (.028, .004), (.028, .010), (.010, .016), (.008, .03), (.008, .058), (0, .058)], gomma, 22)
    carter(P, 0, 1.46, [(-.27, Z+.055), (.232, Z+.055), (.232, Z+.70), (-.27, Z+.70)], scuro, .004)
    for x in (-.363, .363):
        P.box(x, .240, Z+.125, .708, .016, .555, grigio, .005, 0); l = 1 if x > 0 else -1; h = x-l*.29
        for q in (-.19, .19): P.box(x+l*.345, .252, Z+.40+q-.03, .014, .014, .06, acc, .003, 2); [vite(P, x+l*.326, .248, Z+.40+q+d, .0045) for d in (-.016, .016)]
        tubo(P, [(h, .246, Z+.31), (h, .272, Z+.318), (h, .284, Z+.34), (h, .284, Z+.44), (h, .272, Z+.462), (h, .246, Z+.47)], .0062, acc); ruota(P, h, .248, Z+.545, [(0, .004), (.0085, .004), (.0095, 0)], acc, 22); P.box(h, .2524, Z+.541, .0016, .0006, .008, nero, 0)
    for k in range(9): P.box(-.45, .2484, Z+.175+k*.017, .24, .004, .0075, nero, .001, 0); carter(P, -.45, .246, [(.248, Z+.1835+k*.017), (.256, Z+.1795+k*.017), (.2545, Z+.1782+k*.017), (.248, Z+.181+k*.017)], grigio, .0006)
    targa(P, .47, .2492, Z+.215, .15, .085, [('LAMINA 4', -.0, .024, .015, testo), ('matr. 0417 · 230 V · 50 Hz', 0, .004, .0062, testo), ('1,1 kW · 1400 giri/min', 0, -.008, .0062, testo), ('acqua 6 l · 84 kg', 0, -.020, .0062, testo)], targaM); avviso(P, .33, .2492, Z+.215, .024)
    P.scritta('LAMINA', .55, .2486, Z+.615, .034, scuro, 'c', .001)
    # la vasca d'acciaio: fondo, bordo risvoltato, scarico
    P.box(0, 0, Z+.700, 1.500, .620, .016, lam, .002, 0)
    for l in (-1, 1): carter(P, 0, 1.52, [(l*.302, Z+.700), (l*.318, Z+.696), (l*.326, Z+.704), (l*.326, Z+.742), (l*.320, Z+.748), (l*.310, Z+.748), (l*.306, Z+.744), (l*.306, Z+.716)], lam, .0022); P.box(l*.755, 0, Z+.698, .010, .632, .049, lam, .004, 1)
    ruota_ = tornito(*P.p(.06, .10, y-.0035), [(.0, .002), (.020, .002), (.022, .005), (.028, .005), (.030, .003)], acc, 30); [tornito(*P.p(.06+.011*math.cos(a), .10+.011*math.sin(a), y-.0012), [(0, 0), (.0032, 0)], nero, 8) for a in np.linspace(0, 2*pi, 7)[:-1]]
    # il corpo della mola: guance spesse, gola aperta davanti, pietra fra due flange, albero, rulli di gomma
    u0, cass = -.32, [(-.25, y), (.135, y), (.135, y+.030), (.035, y+.036), (.022, y+.060), (.022, y+.182), (.040, y+.205), (.108, y+.212), (.110, y+.232), (.052, y+.322), (.020, y+.352), (-.030, y+.366), (-.25, y+.366)]
    carter(P, u0, .36, cass, grigio, .0045)
    for l in (-1, 1): carter(P, u0+l*.192, .022, [(-.258, y), (.155, y), (.160, y+.012), (.160, y+.120), (.118, y+.236), (.058, y+.332), (.022, y+.364), (-.028, y+.376), (-.258, y+.376)], scuro, .005); [vite(Parete(*P.p(u0+l*.2035, 0)[:2], P.g+l*pi/2), l*q, 0, y+w, .0062) for q, w in ((-.13, .02), (.22, .02), (.22, .34), (.0, .33), (-.06, .22))]
    rullo(P, u0, .078, y+.120, .078, .236, pietraM, 64); [rullo(P, u0+l*.125, .078, y+.120, .046, .012, lam, 40) for l in (-1, 1)]; rullo(P, u0, .078, y+.120, .013, .37, acc, 20)
    for zz, rr in ((y+.022, .017), (y+.205, .013)): rullo(P, u0, .148 if rr > .015 else .136, zz, rr, .34, gomma, 26); rullo(P, u0, .148 if rr > .015 else .136, zz, rr*.42, .375, acc, 14)
    # lo schermo trasparente incernierato davanti alla gola, col suo telaio
    plexi = mat('vetroB', '#ffffff', .05, trans=1); a, b = (.116, y+.238), (.176, y+.105)
    carter(P, u0, .340, [(a[0], a[1]), (b[0], b[1]), (b[0]-.0028, b[1]-.0012), (a[0]-.0028, a[1]-.0012)], plexi, .0004)
    carter(P, u0, .346, [(b[0]-.004, b[1]+.004), (b[0]+.004, b[1]+.005), (b[0]+.005, b[1]-.009), (b[0]-.004, b[1]-.009)], scuro, .0018); rullo(P, u0, a[0], a[1]+.002, .0055, .352, acc, 14); rullo(P, u0+.10, b[0]+.010, b[1]-.002, .007, .07, gomma, 16)
    # il coperchio: giunto, viti, maniglia, targa, avviso, rabbocco dell'acqua
    N0 = math.atan2(.058, .090)
    def sulcorpo(u, k, o, fuori=.0006): M = Matrix.Translation(P.p(u, .110-.058*k+fuori*.84, y+.232+.090*k+fuori*.54)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2-N0, 4, 'X'); o.matrix_world = M; return o
    def lastra(w, h, sp, m, r=.002): # una piastrina distesa, da posare su un piano inclinato
        me = bpy.data.meshes.new('c'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(w, h, sp), verts=b.verts); bmesh.ops.translate(b, vec=(0, 0, sp/2), verts=b.verts); q = bmesh.ops.bevel(b, geom=b.edges[:], offset=min(r, sp*.35), segments=2, affect='EDGES', profile=.5); _lisci(b, q['faces']); b.to_mesh(me); b.free(); return ogg('c', me, m)
    def testo_(t, alto, m, f='n'): return P.scritta(t, 0, 0, 0, alto, m, f, .0006)
    sulcorpo(u0-.055, .52, lastra(.175, .052, .0022, targaM)); sulcorpo(u0-.055, .52, testo_('LAMINA 4', .026, testo, 'c'), .0031)
    for l in (-1, 1): sulcorpo(u0-.055+l*.078, .52, tornito(0, 0, 0, [(0, .0022), (.0028, .002), (.0036, 0)], acc, 12), .0028)
    sulcorpo(u0+.112, .50, lastra(.062, .058, .0008, giallo, .0002)); sulcorpo(u0+.112, .58, testo_('PIETRA', .0095, testo), .0016); sulcorpo(u0+.112, .42, testo_('tenere le mani fuori', .0046, testo), .0016); sulcorpo(u0+.112, .28, testo_('Hände weg!', .0062, testo), .0016)
    P.box(u0, -.05, y+.3662, .352, .0016, .0012, nero, 0); [tornito(*P.p(u0+a*.160, q, y+.3655), [(0, .0032), (.0035, .003), (.0062, 0)], acc, 14) for a in (-1, 1) for q in (-.075, -.225)]
    tubo(P, [(u0-.085, -.150, y+.362), (u0-.085, -.150, y+.392), (u0-.070, -.150, y+.408), (u0+.070, -.150, y+.408), (u0+.085, -.150, y+.392), (u0+.085, -.150, y+.362)], .0085, gomma); [tornito(*P.p(u0+l*.085, -.150, y+.3655), [(0, .006), (.0125, .006), (.0145, .003), (.0145, 0)], acc, 22) for l in (-1, 1)]
    tornito(*P.p(u0+.135, -.155, y+.365), [(0, .026), (.017, .026), (.0195, .023), (.0195, .004), (.022, .002), (.022, 0)], mat('tappoB', '#2b567c', .5), 24)
    # il quadro: cassa, frontale d'acciaio, schermo con le sue righe, tasti scritti, fungo d'emergenza, chiave
    q0 = .45; carter(P, q0, .330, [(-.25, y), (.075, y), (.080, y+.010), (.080, y+.085), (-.045, y+.330), (-.060, y+.338), (-.25, y+.338)], scuro, .005); G = math.atan2(.125, .245)
    def sul(u, k, o, fuori=.0004): M = Matrix.Translation(P.p(u, .080-.125*k+fuori*.89, y+.085+.245*k+fuori*.45)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2-G, 4, 'X'); o.matrix_world = M; return o
    sul(q0, .5, lastra(.300, .245, .0024, lam)); [sul(q0+a*.140, .5+b*.41, tornito(0, 0, 0, [(0, .0028), (.0032, .0025), (.0052, 0)], acc, 14), .0026) for a in (-1, 1) for b in (-1, 1)]
    sul(q0-.040, .66, lastra(.186, .122, .009, nero, .004), .002); sul(q0-.040, .66, lastra(.166, .102, .0008, mat('schermoM', '#16323d', .16, em=.20), .0002), .0112); sch = mat('schermoL', '#a9e4ea', .4, em=.95); amb = mat('schermoA', '#f0b45a', .4, em=.9)
    for k, (t, dx, dz, alto, mm) in enumerate((('PIETRA', -.052, .036, .009, sch), ('1400', -.050, .012, .021, sch), ('giri/min', -.050, -.010, .0065, sch), ('ANGOLO', .034, .036, .009, sch), ('88,5°', .034, .012, .021, amb), ('ACQUA', -.052, -.032, .008, sch), ('passata 2 di 4', .036, -.034, .007, sch))): sul(q0-.040+dx, .66+dz/.275, testo_(t, alto, mm), .0125)
    sul(q0+.008, .66-.032/.275, lastra(.040, .006, .0004, sch, .0001), .0122); sul(q0-.040, .66-.020/.275, lastra(.150, .0010, .0004, sch, .0001), .0122)
    for k, (t, mm) in enumerate((('AVVIO', mat('tastoV', '#3c6b4a', .42)), ('ACQUA', mat('tastoB', '#355f85', .42)), ('STOP', nero))):
        u = q0-.105+k*.062; sul(u, .235, tornito(0, 0, 0, [(0, .0125), (.0095, .0125), (.0112, .0108), (.0112, .006), (.0135, .0055), (.0165, .0045), (.0172, 0)], mm, 30), .0026); sul(u, .235, tornito(0, 0, 0, [(.0118, .0062), (.0138, .0058), (.0170, .0046), (.0176, 0)], acc, 30), .0027); sul(u, .105, testo_(t, .0085, testo), .0030)
    sul(q0+.112, .72, tornito(0, 0, 0, [(0, .001), (.0285, .001), (.0290, 0)], giallo, 36), .0026); sul(q0+.112, .72, tornito(0, 0, 0, [(0, .0365), (.012, .036), (.0185, .033), (.0205, .028), (.0195, .022), (.0125, .018), (.0125, .004), (.0170, .003), (.0170, 0)], rosso, 36), .003); sul(q0+.112, .54, testo_('EMERGENZA', .0062, testo), .0030)
    sul(q0+.112, .27, tornito(0, 0, 0, [(0, .007), (.0100, .007), (.0125, .005), (.0135, 0)], acc, 26), .0026); sul(q0+.112, .27, lastra(.0022, .012, .0092, nero, .0002), .0028); sul(q0+.112, .27, lastra(.0030, .019, .024, acc, .0012), .0095); sul(q0+.112, .105, testo_('0 · I', .0085, testo), .0030)
    # tubi: aspirazione a spire, acqua, cavo dell'alta tensione; ognuno esce da un collare
    A = [(u0+.205, -.15, y+.265), (u0+.255, -.15, y+.285), (.035, -.13, y+.30), (.11, -.12, y+.20), (.12, -.14, y+.08), (.12, -.14, y)]; tubo(P, A, .0175, gomma, 1); ghiera(P, A[0], A[1], .0185, scuro); ghiera(P, A[-1], A[-2], .0185, scuro)
    B = [(u0-.205, -.05, y+.250), (u0-.240, -.045, y+.252), (-.605, .0, y+.215), (-.625, .03, y+.10), (-.622, .03, y)]; tubo(P, B, .0072, mat('tuboB', '#5f7d92', .5)); ghiera(P, B[0], B[1], .0078, acc); ghiera(P, B[-1], B[-2], .0078, acc)
    C_ = [(q0-.165, -.19, y+.06), (q0-.20, -.19, y+.06), (.20, -.21, y+.02), (.14, -.24, y+.006), (.02, -.25, y+.006), (u0+.205, -.20, y+.05)]; tubo(P, C_, .0048, gomma); ghiera(P, C_[0], C_[1], .0052, nero); ghiera(P, C_[-1], C_[-2], .0052, nero)
    # lo sci a soletta in su nelle due morse: fianco, lamine d'acciaio, soletta con la scritta incisa e la struttura
    n = 91; X = [.685*math.sin(t) for t in np.linspace(-pi/2, pi/2, n)]; me = bpy.data.meshes.new('z'); S_ = []; v0 = .238
    for x in X:
        k = abs(x)/.685; w = (.041+.013*k*k)*max(.05, 1-max(0, (k-.80)/.20)**2.6)**.5; h = y+.112+.010*(1-k*k)-.030*max(0, (k-.72)/.28)**2; S_.append((x, w, h))
    def striscia(f, m, liscia=True): # f(x, w, h) = il giro della sezione [(v, z)…]
        G_ = [[P.p(x, v0+a, b) for a, b in f(x, w, h)] for x, w, h in S_]; c = len(G_[0]); V = [p for r in G_ for p in r]; F = [(c*i+a, c*i+a+1, c*i+c+a+1, c*i+c+a) for i in range(n-1) for a in range(c-1)]; e = bpy.data.meshes.new('z'); e.from_pydata(V, [], F); o = ogg('z', e, m, liscia); e.set_sharp_from_angle(angle=math.radians(30)); return o
    striscia(lambda x, w, h: [(-w, h-.0025), (-w-.0004, h-.012), (w+.0004, h-.012), (w, h-.0025)], mat('verniceP', '#b8452f', .35)); striscia(lambda x, w, h: [(-w+.0028, h), (0, h+.0002), (w-.0028, h)], mat('soletta', '#1a1e23', .34))
    for l in (-1, 1): striscia(lambda x, w, h: [(l*(w+.0004), h-.0026), (l*(w+.0004), h-.0002), (l*(w-.0002), h+.0003), (l*(w-.0028), h+.0003)][::l], acc)
    o = P.scritta('LAMINA', 0, 0, 0, .046, mat('solettaS', '#a9adb0', .4), 'c', .0002); o.matrix_world = Matrix.Translation(P.p(-.02, v0, y+.1224)) @ Matrix.Rotation(P.g, 4, 'Z')
    morsa(P, -.085, v0-.004, Z+.716); morsa(P, .240, v0-.004, Z+.716)
    # il disordine di chi ci lavora: straccio, spruzzino, trucioli di paraffina
    straccio(P, .635, .175, Z+.717, .15, .17, mat('stracS', '#8a6f58', .95), 4.2); s0 = P.p(.665, -.06, Z+.717)
    tornito(*s0, [(0, 0), (.031, 0), (.034, .004), (.034, .105), (.031, .122), (.018, .142), (.0135, .148), (.0135, .160), (0, .160)], mat('plexiA', '#a9c7cf', .30), 34); tornito(*s0, [(.0345, .028), (.0348, .030), (.0348, .086), (.0345, .088)], carta, 34); tornito(s0[0], s0[1], s0[2]+.150, [(.0145, 0), (.0165, .002), (.0165, .018), (.0145, .021), (0, .021)], nero, 28)
    carter(P, .665, .020, [(-.090, y+.170), (-.030, y+.174), (-.014, y+.184), (-.014, y+.194), (-.026, y+.202), (-.088, y+.202), (-.096, y+.190)], nero, .004); carter(P, .665, .012, [(-.036, y+.174), (-.024, y+.174), (-.020, y+.146), (-.030, y+.132), (-.034, y+.134), (-.027, y+.148)], rosso, .002)
    R = random.Random(3); [P.box(-.02+R.gauss(0, .16), .13+R.gauss(0, .05), Z+.7165, R.uniform(.004, .013), R.uniform(.002, .004), .0014, mat('ceraT', '#c9564a', .5), .0004, giro=R.uniform(0, 3)) for _ in range(46)]

def chiave(L_, k): # una chiave combinata: anello, gambo, forcella
    r = .011*k; A = [(r*math.cos(a), r*math.sin(a)) for a in np.linspace(pi/2+.45, 2.5*pi-.45, 20)]; w = .0052*k; f = .0125*k; C2 = [(w, -L_+f*1.05), (f, -L_+f*.45), (f*1.02, -L_-f*.5), (f*.62, -L_-f*1.05), (f*.46, -L_-f*.25), (-f*.30, -L_-f*.05), (-f*.62, -L_-f*.85), (-f*1.05, -L_-f*.35), (-f, -L_+f*.5), (-w, -L_+f*1.05)]
    lato = [(-r*math.cos(t), r*math.sin(t)) for t in np.linspace(-.9, pi+.9, 22)]; return [lato+C2, [(r*.60*math.cos(a), r*.60*math.sin(a)) for a in np.linspace(0, 2*pi, 13)[:-1]][::-1]]
def appeso(P, u, v, z): return Matrix.Translation(P.p(u, v, z)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'X')
def gancio(P, u, z, sp=.05): tubo(P, [(u, .024, z), (u, .024+sp*.55, z-.001), (u, .024+sp*.92, z+.001), (u, .024+sp, z+.012)], .0022, acc)
def attrezziAppesi(P):
    man = [mat('manico'+c, c, .5) for c in ('#7d2f28', '#a98436', '#31506f')]; ferroA = mat('lamieraF', '#8c9093', .40, 1); faggio = mat('faggio', '#b98f5e', .55, tipo='legno', col2='#9a7244')
    # la cornice del pannello e le sue viti
    for z in (1.247, 2.342): P.box(1.05, .020, z, 1.93, .030, .012, ferroA, .002, 0)
    for l in (-1, 1): P.box(1.05+l*.959, .020, 1.247, .012, .030, 1.107, ferroA, .002, 2)
    [vite(P, 1.05+a*.92, .0245, z, .007) for a in (-1, 0, 1) for z in (1.275, 2.325)]
    for i, (u, h) in enumerate(((.28, .13), (.35, .10), (.42, .15), (.49, .12))): # cacciaviti: impugnatura a due materie, gola, stelo, punta piatta
        o = tornito(0, 0, 0, [(0, 0), (.0085, .0008), (.0120, .006), (.0136, .018), (.0132, .040), (.0116, .062), (.0092, .076), (.0098, .086), (.0112, .092), (.0112, .098), (.0065, .103), (0, .103)], man[i % 3], 48); g = tornito(0, 0, 0, [(.0118, .014), (.0142, .018), (.0139, .040), (.0123, .060), (.0112, .062)], gomma, 48)
        for q in (o, g):
            for v in q.data.vertices: k = 1-.13*(.5+.5*math.cos(6*math.atan2(v.co.y, v.co.x)))**2*(.010 < v.co.z < .070); v.co.x *= k; v.co.y *= k
        s = tornito(0, 0, 0, [(.0032, .100), (.0032, .092+h), (.0030, .096+h)], acc, 18); t = ogg('t', salsiccia((0, 0, .094+h), (0, 0, .108+h), .0032, .0026, .34), acc, True)
        for q in (o, g, s, t): q.matrix_world = Matrix.Translation(P.p(u, .052, 1.97)) @ Matrix.Rotation(pi, 4, 'X')
        P.box(u, .038, 1.866, .040, .030, .004, ferroA, .001); P.box(u, .0245, 1.858, .040, .003, .030, ferroA, .001)
    for i, (u, L_, k) in enumerate(((.575, .125, .85), (.625, .145, 1.0), (.680, .168, 1.18))): sagoma(chiave(L_, k), .0055, ferroA, appeso(P, u, .040, 1.955), .0012); gancio(P, u, 1.955)
    for i, u in enumerate((.755, .825)): # lime: manico di faggio, ghiera, codolo, lama a taglio incrociato
        o = tornito(0, 0, 0, [(0, 0), (.0075, .0008), (.0118, .007), (.0135, .020), (.0118, .046), (.0125, .066), (.0142, .082), (.0105, .098), (.0088, .100)], faggio, 34); g = tornito(0, 0, 0, [(.0092, .098), (.0094, .112), (.0040, .1125)], acc, 28)
        for q in (o, g): q.matrix_world = Matrix.Translation(P.p(u, .046, 1.97)) @ Matrix.Rotation(pi, 4, 'X')
        w = .011+.003*i; sagoma([[(-.0035, 0), (-w, -.030), (-w, -.225), (-w*.8, -.236), (w*.8, -.236), (w, -.225), (w, -.030), (.0035, 0)]], .0046, mat('limaS', '#74797c', .5, 1), appeso(P, u, .046, 1.860), .0006); gancio(P, u, 1.862, .034)
    # la pinza: due ganasce incrociate sul perno, i manici guainati
    for l in (-1, 1):
        sagoma([[(l*x, zz) for x, zz in ((.0005, .040), (.0065, .038), (.0125, .020), (.0135, .002), (.0100, -.012), (-.0070, -.020), (-.0120, -.012), (-.0080, 0), (.0004, .006))]], .0075, ferroA, appeso(P, .915, .046+l*.0012, 1.915), .0012)
        tubo(P, [(.915-l*.0085, .046, 1.898), (.915-l*.0165, .046, 1.880), (.915-l*.0215, .046, 1.845), (.915-l*.0190, .046, 1.800), (.915-l*.0165, .046, 1.768)], .0062, man[0])
    ruota(P, .915, .050, 1.915, [(0, .005), (.0050, .0045), (.0068, .002), (.0068, 0)], acc, 22); gancio(P, .915, 1.888, .040)
    # il mazzuolo di gomma, le spazzole col manico
    o = tornito(0, 0, 0, [(0, 0), (.0095, .001), (.0125, .010), (.0115, .060), (.0090, .120), (.0088, .215)], faggio, 26); o.matrix_world = Matrix.Translation(P.p(1.03, .058, 1.70)); rullo(P, 1.03, .058, 1.935, .0245, .088, gomma, 36); [rullo(P, 1.03+l*.040, .058, 1.935, .0262, .010, gomma, 36) for l in (-1, 1)]; [gancio(P, 1.03+l*.018, 1.895, .062) for l in (-1, 1)]
    for i, u in enumerate((1.145, 1.235)):
        sagoma([[(-.030, 0), (.030, 0), (.033, -.010), (.033, -.135), (.026, -.150), (-.026, -.150), (-.033, -.135), (-.033, -.010)]], .020, faggio, appeso(P, u, .062, 1.975), .004); R = random.Random(7+i); se = mat('setola', '#c4ad82', .95) if i else mat('setolaN', '#4a3b2c', .95)
        for a in range(7):
            for b in range(16): x, zz = u-.024+a*.008, 1.832+b*.0084; asse(P.p(x, .052, zz), P.p(x+R.uniform(-.003, .003), .030+R.uniform(-.002, .002), zz+R.uniform(-.003, .003)), .0027, se)
        gancio(P, u, 1.978, .044)
    # il ferro da sciolina sulla sua mensolina: piastra spessa, corpo, manopola dei gradi, impugnatura, cavo con la spina
    u, z = 1.50, 1.70; ner = mat('verniceN', '#25282b', .5); P.box(u, .068, z-.016, .330, .130, .014, faggio, .003, 0); [carter(P, u+l*.135, .004, [(.026, z-.016), (.120, z-.016), (.026, z-.105)], ferroA, .0008) for l in (-1, 1)]
    P.box(u, .068, z, .250, .112, .012, ferroA, .0022, 0); P.box(u, .068, z+.0125, .226, .094, .005, nero, .001, 0); carter(P, u, .206, [(.026, z+.018), (.110, z+.018), (.108, z+.046), (.096, z+.060), (.040, z+.060), (.028, z+.046)], ner, .006)
    [carter(P, u+l*.078, .022, [(.052, z+.056), (.084, z+.056), (.079, z+.104), (.057, z+.104)], ner, .004) for l in (-1, 1)]; o = ogg('t', salsiccia(P.p(u-.098, .068, z+.112), P.p(u+.098, .068, z+.112), .0165, .0165), man[0], True)
    ruota(P, u+.045, .1095, z+.036, [(0, .009), (.0135, .009), (.0150, .007), (.0158, 0)], gomma, 30); P.box(u+.045, .1188, z+.040, .0016, .0008, .009, carta, 0); targa(P, u-.040, .1095, z+.036, .070, .018, [('110–160 °C', 0, 0, .0095, testo)], mat('lamieraT', '#c3c5c4', .42, 1), False)
    c = [(u-.100, .060, z+.050), (u-.128, .056, z+.052), (u-.185, .050, z+.010), (u-.178, .040, z-.100), (u-.080, .038, z-.170), (u+.050, .036, z-.150), (u+.120, .036, z-.210), (u+.126, .036, z-.300)]; tubo(P, c, .0036, gomma); ghiera(P, c[0], c[1], .0050, nero); ogg('t', salsiccia(P.p(u+.126, .036, z-.296), P.p(u+.126, .036, z-.340), .0100, .0135), gomma, True); [P.asse((u+.126+l*.0065, .036, z-.350), (u+.126+l*.0065, .036, z-.372), .0022, acc) for l in (-1, 1)]
    tubo(P, [(u+.126, .024, z-.285), (u+.126, .046, z-.286), (u+.126, .050, z-.276)], .0022, acc)

# ───────── Il piumino: una pelle sola, camere gonfie fra le cuciture, grinze dove il filo tira
def piumino(x, y, z, giro, col, col2, asta=True):
    T0 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z'); m, m2 = mat('piuma'+col, col, .55), mat('piuma'+col2, col2, .55); BR = {l: [Vector((l*.150, 0, .565)), Vector((l*.262, .012, .36)), Vector((l*.262, -.055, .10))] for l in (-1, 1)}
    q = lambda P, t: P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t
    def anelli(R): V = [Vector((a*math.cos(2*pi*k/28), b*math.sin(2*pi*k/28), h)) for a, b, h in R for k in range(28)]; n = len(R); me = bpy.data.meshes.new('s'); me.from_pydata(V, [], [(j*28+k, j*28+(k+1) % 28, (j+1)*28+(k+1) % 28, (j+1)*28+k) for j in range(n-1) for k in range(28)]+[tuple(range(28))[::-1], tuple((n-1)*28+k for k in range(28))]); return me
    f = [anelli([(.190, .118, .0), (.202, .128, .04), (.198, .126, .18), (.196, .128, .34), (.202, .130, .46), (.190, .118, .55), (.150, .098, .61), (.092, .080, .645), (.080, .076, .69), (.082, .078, .735)])]
    for P in BR.values(): f += [salsiccia(q(P, k/7), q(P, (k+1)/7), .073-.0028*k, .070-.0028*k) for k in range(7)]
    def cuci(p, n):
        P = BR[1 if p.x > 0 else -1]; d, t = min(((p-q(P, k/24)).length, k/24) for k in range(25)); braccio = abs(p.x) > .165 and d < .115
        s = t*.52/.066 if braccio else p.z/.073; k = s-math.floor(s); a = math.sin(pi*k); g = max(0, 1-a)**2; ang = math.atan2(p.y, p.x)*(1.6 if braccio else 2.6)
        grinza = noise.noise(Vector((ang*7, s*2.2, p.x*3)))*.0065*(.25+g)+noise.noise(Vector((ang*17, s*4, 3)))*.0030*(.2+g); lampo = -.012*math.exp(-(p.x/.007)**2)*(p.y < -.03)*(not braccio); return .0165*a**.55-.006+grinza+lampo
    me = impasto(f, .0062, 11000, 5, cuci); alto, giu = taglia(me, .438); ogg('g', alto, m2, True).matrix_world = T0; ogg('g', giu, m, True).matrix_world = T0
    for l in (-1, 1):
        fine = q(BR[l], 1); d = (q(BR[l], 1)-q(BR[l], .9)).normalized(); o = tornito(0, 0, 0, [(.040, -.022), (.0485, -.016), (.0500, .000), (.0490, .024), (.0440, .032), (.0400, .030), (.0380, .010), (0, .008)], gomma, 34); o.matrix_world = T0 @ Matrix.Translation(fine+d*.030) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        c = cubo(0, 0, 0, .0055, .006, .145, gomma, sm=.002); c.matrix_world = T0 @ Matrix.Translation((l*.112, -.137, .165)) @ Matrix.Rotation(l*.30, 4, 'Y'); c = cubo(0, 0, 0, .007, .004, .026, acc, sm=.0015); c.matrix_world = T0 @ Matrix.Translation((l*.133, -.144, .222)) @ Matrix.Rotation(l*.30, 4, 'Y')
    for k in range(86): c = cubo(0, 0, 0, .0052, .0034, .0042, acc, sm=.001); c.matrix_world = T0 @ Matrix.Translation(((.0014 if k % 2 else -.0014), -.1325+.018*max(0, (k*.0078-.52)/.15)*2.2, .020+k*.0078))
    c = cubo(0, 0, 0, .008, .004, .030, acc, sm=.0015); c.matrix_world = T0 @ Matrix.Translation((.002, -.110, .650)); c = cubo(0, 0, 0, .046, .003, .016, carta, sm=.001); c.matrix_world = T0 @ Matrix.Translation((.095, -.139, .475))
    o = tornito(0, 0, 0, [(0, 0), (.050, 0), (.052, .03), (.053, .055), (.047, .064), (0, .066)], rovere, 34); o.matrix_world = T0 @ Matrix.Translation((0, 0, .705)); o = tornito(0, 0, 0, [(0, 0), (.007, 0), (.007, .022), (.012, .026), (.012, .034), (0, .036)], acc, 20); o.matrix_world = T0 @ Matrix.Translation((0, 0, .770))
    if asta: o = tornito(0, 0, 0, [(0, 0), (.150, 0), (.153, .004), (.150, .009), (.024, .016), (.016, .024), (.0125, .030), (.0125, z-PIANO-.3+.1), (0, z-PIANO-.3+.1)], nero, 44); o.matrix_world = Matrix.Translation((x, y, PIANO+.30))

# ───────── La neve di vetrina: cumuli tondi e spessi contro il vetro, che finiscono con un labbro morbido e non con un bordo di carta
def neveVetrina(x0, x1, y0, y1, z, m, seme):
    q = .013; nx, ny = round((x1-x0)/q), round((y1-y0)/q); V, S = [], []
    for j in range(ny+1):
        for i in range(nx+1):
            x, y = x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny; p = Vector((x*1.5+seme, y*1.7, seme)); g = noise.noise(p)+.30*noise.noise(p*2.6); s = .34+.42*g-1.5*max(0, (y-y0)/(y1-y0)-.10)
            s = min(s, 6*i/nx+.02, 6*(nx-i)/nx+.02); r = max(0, min(1, s/.20)); fine = .0035*noise.noise(Vector((x*16, y*16, seme)))+.0016*noise.noise(Vector((x*60, y*60, seme)))
            S.append(s); V.append((x, y, z-.004+math.sqrt(1-(1-r)**2)*(.050+.075*max(0, s)+fine)))
    F = [t for j in range(ny) for i in range(nx) for t in [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i)] if max(S[k] for k in t) > 0]; U = {v: n for n, v in enumerate(sorted({v for t in F for v in t}))}
    me = bpy.data.meshes.new('n'); me.from_pydata([V[v] for v in U], [], [tuple(U[v] for v in t) for t in F]); return ogg('n', me, m, True)
