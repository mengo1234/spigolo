"""Le stanze che si vedono dietro i vetri dei rifugi: costruite in 3D e illuminate davvero (Blender, Cycles). Niente fotografie: tutto è fatto qui.

  python3 strumenti/stanze.py <gente.json> <cartella> [caselle: 0.0 2.1 …] [campioni]     una immagine .npy per casella
  python3 strumenti/stanze.py monta <cartella>                                              public/interni/stanze.webp e stanze-piccole.webp

Il foglio ha otto file, a coppie spenta e accesa, come lo legge disegni.js: 0-1 quattro finestre, 2-3 due stube, 4-5 due sale chiare,
6-7 due sale di larice scuro. Il canale alfa è la profondità: 1 sul vetro, 0 a FONDO metri. Il davanti della stanza è il piano del vetro;
l'occhio sta a D metri fuori, e la finestra occupa K del lato dell'immagine: gli stessi numeri stanno nello shader dei vetri.
La gente seduta viene dalle maglie del gioco (gente.json: posizioni per posa, triangoli, zona).
"""
import sys, os, json, math, random
import numpy as np
FONDO, D = 6.0, 3.0
PICCOLA = dict(K=.6, W=1.10, H=1.15, da=.95, X=2.3, Y=4.2, Z=2.45, px=512)
GRANDE = dict(K=.74, W=3.9, H=2.15, da=.05, X=4.6, Y=5.6, Z=2.75, px=1024)

if sys.argv[1] == 'monta':
    from PIL import Image, ImageFilter
    c = sys.argv[2]; A = np.zeros((4096, 2048, 4), np.float32)
    for r in range(8):
        n = 4 if r < 2 else 2; w = 2048 // n
        for k in range(n):
            q = np.load(f'{c}/{r}.{k}.npy'); g = next((j for j in range(511, 300, -1) if q[j, :, 3].max() < FONDO-.01 and q[j, :, :3].sum() > 1), 511); q[g:] = q[max(g-2, 0)]; A[r*512:(r+1)*512, k*w:(k+1)*w] = q
    rgb = np.clip(A[..., :3], 0, None); L = (rgb @ [.2126, .7152, .0722])[..., None]; rgb = np.clip(L + (rgb-L)*.86, 0, None)
    x = rgb * .85; x = (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14)                        # la stessa curva del gioco
    s = np.where(x <= .0031308, 12.92*x, 1.055*np.power(np.clip(x, 1e-6, 1), 1/2.4)-.055)
    al = np.clip(1 - A[..., 3] / FONDO, .06, 1)
    # le distanze che il vetro usa per spostare la stanza: quelle della scatola vuota (pareti, soffitto, pavimento), con chi sta davanti che sporge appena. Con le distanze vere di sbieco sedie e persone si strappano
    for r in range(8):
        n = 4 if r < 2 else 2; w = 2048 // n; G = PICCOLA if r < 2 else GRANDE
        x0, z0 = np.meshgrid(((np.arange(w)+.5)/w-.5)*G['W']/G['K'], (.5-(np.arange(512)+.5)/512)*G['H']/G['K']); c = G['da']+G['H']/2
        t = np.minimum(np.minimum(np.maximum(G['X']/np.abs(x0)-1, 0)*D, np.where(z0 > 0, np.maximum((G['Z']-.17-c)/np.maximum(z0, 1e-6)-1, 0), np.maximum(c/np.maximum(-z0, 1e-6)-1, 0))*D), G['Y'])
        for k in range(n):
            q = np.asarray(Image.fromarray((al[r*512:(r+1)*512, k*w:(k+1)*w]*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(22)))/255; v = 1-t/FONDO; al[r*512:(r+1)*512, k*w:(k+1)*w] = np.clip(v+.16*np.maximum(q-v, 0), .06, 1)
    im = Image.fromarray((np.clip(np.dstack([s, al]), 0, 1)*255+.5).astype(np.uint8), 'RGBA')
    os.makedirs('public/interni', exist_ok=True)
    im.save('public/interni/stanze.webp', quality=82, alpha_quality=90, method=6, exact=True)
    im.resize((1024, 2048), Image.LANCZOS).save('public/interni/stanze-piccole.webp', quality=82, alpha_quality=90, method=6, exact=True)
    print([os.path.getsize(f'public/interni/{n}.webp') for n in ('stanze', 'stanze-piccole')]); sys.exit()

import bpy, bmesh
from mathutils import Matrix, Vector
GENTE = json.load(open(sys.argv[1])); FUORI = sys.argv[2]; os.makedirs(FUORI, exist_ok=True)
TUTTE = [f'{r}.{k}' for r in range(8) for k in range(4 if r < 2 else 2)]
caselle = [a for a in sys.argv[3:] if '.' in a] or TUTTE; campioni = next((int(a) for a in sys.argv[3:] if '.' not in a), 160)

MAT = {}
def lin(h): return tuple(((int(h[i:i+2], 16)/255+.055)/1.055)**2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16)/3294.6 for i in (1, 3, 5)) + (1,)
def mat(nome, col='#888888', rough=.6, met=0., tipo=None, em=0., trans=0., col2=None, scala=1.):
    if nome in MAT: return MAT[nome]
    m = MAT[nome] = bpy.data.materials.new(nome); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = met
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = 1.45
    if em: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = em
    if tipo:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); oi = N.new('ShaderNodeObjectInfo'); mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        mix.inputs[6].default_value = lin(col); mix.inputs[7].default_value = lin(col2 or col); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .25
        if tipo == 'legno':   # vene lungo x del pezzo, tono diverso per ogni asse
            va = N.new('ShaderNodeVectorMath'); L.new(mp.outputs[0], va.inputs[0]); cb = N.new('ShaderNodeCombineXYZ'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 37; L.new(oi.outputs['Random'], mu.inputs[0]); L.new(mu.outputs[0], cb.inputs[0]); L.new(mu.outputs[0], cb.inputs[1]); L.new(cb.outputs[0], va.inputs[1])
            sc = N.new('ShaderNodeVectorMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = (1.3, 22, 22); L.new(va.outputs[0], sc.inputs[0])
            n = N.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = .7; n.inputs['Scale'].default_value = 1; L.new(sc.outputs[0], n.inputs['Vector'])
            r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .32; r.inputs[2].default_value = .72; L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], mix.inputs[0]); L.new(n.outputs[0], bu.inputs['Height']); bu.inputs['Distance'].default_value = .004
            hs = N.new('ShaderNodeHueSaturation'); rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .74; rr.inputs[4].default_value = 1.2; L.new(oi.outputs['Random'], rr.inputs[0]); L.new(rr.outputs[0], hs.inputs['Value']); L.new(mix.outputs[2], hs.inputs['Color']); L.new(hs.outputs[0], b.inputs['Base Color'])
        elif tipo == 'quadri':
            sx = N.new('ShaderNodeSeparateXYZ'); L.new(mp.outputs[0], sx.inputs[0]); f = []
            for i in (0, 1):
                a = N.new('ShaderNodeMath'); a.operation = 'PINGPONG'; a.inputs[1].default_value = .035*scala; L.new(sx.outputs[i], a.inputs[0]); g = N.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .0175*scala; L.new(a.outputs[0], g.inputs[0]); f.append(g)
            ad = N.new('ShaderNodeMath'); L.new(f[0].outputs[0], ad.inputs[0]); L.new(f[1].outputs[0], ad.inputs[1]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .5; L.new(ad.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], mix.inputs[0]); L.new(mix.outputs[2], b.inputs['Base Color'])
        else:                 # intonaco, pietra, stoffa: rumore
            n = N.new('ShaderNodeTexNoise' if tipo != 'pietra' else 'ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value = {'intonaco': 14, 'stoffa': 90, 'pietra': 4.5}[tipo]*scala; L.new(mp.outputs[0], n.inputs['Vector'])
            L.new(n.outputs[0], mix.inputs[0]); L.new(mix.outputs[2], b.inputs['Base Color']); L.new(n.outputs[0], bu.inputs['Height']); bu.inputs['Distance'].default_value = .02 if tipo == 'pietra' else .003
            if tipo == 'pietra': bu.invert = True; bu.inputs['Strength'].default_value = .9
        L.new(bu.outputs[0], b.inputs['Normal'])
    return m

def ogg(nome, me, m, liscio=False):
    o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    if liscio: me.shade_smooth()
    return o
def cubo(x, y, z, w, d, h, m, giro=0, sm=.006, lungo=None):
    """Una scatola smussata col centro in (x, y) e la base a z; la vena corre sul lato più lungo."""
    q = [w, d, h]; a = q.index(max(q)) if lungo is None else lungo; R = [Matrix(), Matrix.Rotation(math.pi/2, 4, 'Z'), Matrix.Rotation(-math.pi/2, 4, 'Y')][a]; v = [(w, d, h), (d, w, h), (h, d, w)][a]
    me = bpy.data.meshes.new('c'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=v, verts=b.verts)
    if sm: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(sm, min(v)*.3), segments=2, affect='EDGES', profile=.5)
    b.to_mesh(me); b.free(); o = ogg('c', me, m); o.matrix_world = Matrix.Translation((x, y, z+h/2)) @ Matrix.Rotation(giro, 4, 'Z') @ R; return o
def tornito(x, y, z, prof, m, n=28, giro=None):
    """Un pezzo al tornio: [(raggio, quota)…]."""
    me = bpy.data.meshes.new('t'); V = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), h) for r, h in prof for k in range(n)]
    F = [(j*n+k, j*n+(k+1) % n, (j+1)*n+(k+1) % n, (j+1)*n+k) for j in range(len(prof)-1) for k in range(n)]; me.from_pydata(V, [], F); o = ogg('t', me, m, True); o.matrix_world = Matrix.Translation((x, y, z)) @ (giro or Matrix()); return o
def asse(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b-a; o = tornito(0, 0, 0, [(0, 0), (r, 0), (r, d.length), (0, d.length)], m, 12); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def luce(x, y, z, r, watt, col='#ffc98a'):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = watt; l.color = lin(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (x, y, z); bpy.context.collection.objects.link(o)
def pannello(x, y, z, w, h, watt, giro, col='#dfeaff'):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h; l.energy = watt; l.color = lin(col)[:3]; o = bpy.data.objects.new('a', l); o.matrix_world = Matrix.Translation((x, y, z)) @ giro; bpy.context.collection.objects.link(o); o.visible_camera = False
ZONE = {1: 'giacca', 2: 'giacca', 3: 'calze', 4: 'pelle', 5: 'berretto', 7: 'berretto', 8: 'pelle', 9: 'calze', 12: 'capelli', 13: 'sciarpa', 17: 'giacca', 18: 'vetro', 19: 'birra', 20: 'giacca', 15: 'ceramica'}
def persona(R, n, posa, x, y, giro, z=0):
    g = GENTE[n]; P = np.array(g['posa'][str(posa)]).reshape(-1, 3); zona = np.array(g['zona']) >> 6; T = np.array(g['i']).reshape(-1, 3); T = T[zona[T[:, 0]] != 6]
    me = bpy.data.meshes.new('p'); me.from_pydata([(a, -c, b) for a, b, c in P.tolist()], [], T.tolist()); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
    maglia, capo = R.choice(['#7a2f2a', '#2f4a63', '#4c5a44', '#d8d0c0', '#8a6a3a', '#3a3a42', '#5b3550']), R.choice(['#2a2622', '#7a2a26', '#33485c', '#c9bfa8'])
    pal = {'giacca': mat('lana'+maglia, maglia, .9, tipo='stoffa', col2=maglia), 'calze': mat('calze', '#23262c', .85), 'pelle': mat('pelle', '#c98f6e', .5), 'berretto': mat('lana'+capo, capo, .95, tipo='stoffa', col2=capo), 'capelli': mat('capelli', '#3a2618', .6), 'sciarpa': mat('sciarpa', '#a8322c', .9), 'vetro': mat('vetroB', '#ffffff', .05, trans=1), 'birra': mat('birra', '#d98a1c', .2, trans=.5), 'ceramica': mat('ceramica', '#f0ece2', .25)}
    nomi = list(pal); [me.materials.append(pal[k]) for k in nomi]
    for f, t in zip(me.polygons, T): f.material_index = nomi.index(ZONE.get(int(zona[t[0]]), 'giacca'))
    me.shade_smooth(); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z')

# ───────── I mobili
def tavolo(R, x, y, w=1.5, d=.8, tovaglia=None, m=None, giro=0, candela=True, accesa=False):
    m = m or mat('noce', '#7a4a28', .45, tipo='legno', col2='#5a3318'); c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    cubo(x, y, .72, w, d, .045, m, giro)
    for i in (-1, 1):
        for j in (-1, 1): cubo(*P(i*(w/2-.09), j*(d/2-.08)), 0, .07, .07, .72, m, giro)
    if tovaglia: cubo(x, y, .766, w*.42, d+.02, .003, tovaglia, giro, 0, 0); [cubo(*P(0, j*(d/2+.006)), .56, w*.42, .004, .21, tovaglia, giro, 0, 0) for j in (-1, 1)]
    por = mat('ceramica', '#f0ece2', .25); vet = mat('vetroB', '#ffffff', .05, trans=1)
    for i in range(int(w/.62)*2):
        a = -w/2+.36+(i//2)*.66+R.uniform(-.05, .05); b = (1 if i % 2 else -1)*(d/2-.2); q = P(a, b)
        t = R.random()
        if t < .55: tornito(*q, .767, [(0, .002), (.06, .002), (.115, .016), (.118, .02), (.06, .007), (0, .007)], por); tornito(*q, .775, [(.07, 0), (.055, .03), (.02, .04), (0, .042)], mat('cibo'+str(i % 3), ['#b9772f', '#c9a04a', '#8c4a26'][i % 3], .6, tipo='stoffa', col2='#6b3a1a'))
        q = P(a+.17, b*.75)
        if t > .3: tornito(*q, .767, [(0, .004), (.034, .004), (.037, .13), (.040, .13), (.040, 0)], vet, 20); tornito(*q, .775, [(0, 0), (.033, 0), (.035, .1), (0, .1)], mat('birra', '#d98a1c', .2, trans=.5), 20); tornito(*q, .872, [(.035, 0), (.036, .02), (0, .026)], mat('schiuma', '#fff6e4', .8), 20)
    if candela:
        q = P(R.uniform(-.1, .1), 0); tornito(*q, .767, [(0, 0), (.05, 0), (.05, .012), (.02, .016), (.016, .05)], mat('ottone', '#b08a48', .3, 1)); tornito(*q, .8, [(0, 0), (.012, 0), (.012, .15), (0, .152)], mat('cera', '#f6ecd6', .5))
        tornito(*q, .955, [(0, 0), (.006, .008), (.007, .018), (0, .042)], mat('fiamma', '#ffb347', em=30 if accesa else 8), 10)
def sedia(x, y, giro, m):
    c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    cubo(x, y, .43, .43, .42, .035, m, giro, .012)
    for i in (-1, 1):
        for j in (-1, 1): cubo(*P(i*.17, j*.16), 0, .036, .036, .43, m, giro)
    me = bpy.data.meshes.new('s'); b = bmesh.new(); bordo = [(.15, 0), (.17, .16), (.21, .32), (.17, .44), (.08, .47), (0, .45)]; bordo = bordo+[(-a, h) for a, h in bordo[::-1][1:]]
    f = b.faces.new([b.verts.new((a, 0, h)) for a, h in bordo]); e = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, vec=(0, .024, 0), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    o = ogg('s', me, m); q = P(0, .2); o.matrix_world = Matrix.Translation((*q, .46)) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Rotation(-.14, 4, 'X')
def panca(x, y, w, giro, m):
    c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    cubo(x, y, .42, w, .4, .045, m, giro); cubo(*P(0, .2), .47, w, .03, .5, m, giro); [cubo(*P(i*(w/2-.1), 0), 0, .05, .36, .42, m, giro) for i in (-1, 1)]
    st = mat('cuscino', '#a5302a', .95, tipo='quadri', col2='#f0e6d6', scala=1.2)
    for k in range(int(w/.5)): cubo(*P(-w/2+.27+k*.5, -.01), .465, .42, .36, .05, st, giro, .024, 0)
def lampada(x, y, z, alto, accesa, tipo='cono', watt=26):
    asse((x, y, z+.2), (x, y, alto), .006, mat('nero', '#1a1512', .5))
    if tipo == 'cono': tornito(x, y, z, [(.05, .2), (.07, .19), (.21, .0), (.205, 0), (.065, .18)], mat('paralume'+str(accesa), '#e0b070' if accesa else '#c79a62', .8, em=1.6 if accesa else .12))
    elif tipo == 'tonda': tornito(x, y, z, [(.01, .28)]+[(.15*math.sin(a), .13-.15*math.cos(a)) for a in np.linspace(math.pi, 0, 14)], mat('globo'+str(accesa), '#ffe2b0', .3, em=2.2 if accesa else .3))
    else: tornito(x, y, z, [(.03, .2), (.05, .19), (.16, .05), (.17, 0), (.16, 0), (.045, .18)], mat('smalto', '#1f2a26', .3)); tornito(x, y, z+.04, [(.0, .08), (.035, .05), (.035, .02), (0, -.012)], mat('bulbo'+str(accesa), '#ffd9a0', em=26 if accesa else 1.5))
    luce(x, y, z-.06, .07, watt if accesa else watt*.16)
def quadro(R, x, y, z, giro, w=.42, h=.32):
    """Una cornice con un paesaggio di monti dipinto."""
    m = mat('noce', '#7a4a28', .45, tipo='legno', col2='#5a3318'); c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    for i in (-1, 1): cubo(*P(i*w/2, 0), z-h/2, .035, .03, h+.035, m, giro); cubo(*P(0, 0), z+i*h/2-.017, w, .03, .035, m, giro)
    def foglia(p, col, q): me = bpy.data.meshes.new('q'); me.from_pydata([(*P(a*w, -q), z+b*h) for a, b in p], [], [list(range(len(p)))]); ogg('q', me, mat('dip'+col, col, .7))
    foglia([(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)], R.choice(['#9fb9cc', '#d9c39a', '#b9c7cf']), .004); pr = [(-.5, -.1)]+[(-.5+k/7, R.uniform(-.1, .34)) for k in range(1, 7)]+[(.5, -.05)]; foglia([(-.5, -.5)]+[(.5, -.5)]+pr[::-1], '#e6e8ea', .007); foglia([(-.5, -.5), (.5, -.5), (.5, -.2), (.1, -.12), (-.2, -.26), (-.5, -.15)], '#4c6350', .010)
def corna(x, y, z, giro):
    o = mat('corno', '#8a7455', .55); c, s = math.cos(giro), math.sin(giro); P = lambda a, b, h: (x+a*c-b*s, y+a*s+b*c, z+h); tornito(x, y, z-.12, [(0, 0), (.07, .0), (.09, .1), (.06, .22), (0, .24)], mat('noce', '#7a4a28', .45, tipo='legno', col2='#5a3318'))
    for l in (-1, 1):
        a = [P(l*(.02+.20*math.sin(t*1.7)), -.04-.12*t, .08+.42*t) for t in np.linspace(0, 1, 7)]; [asse(a[k], a[k+1], .016-.0016*k, o) for k in range(6)]; asse(a[2], P(l*.12, -.22, .36), .009, o); asse(a[4], P(l*.32, -.2, .42), .008, o)
def bottiglia(R, x, y, z):
    h = R.uniform(.24, .33); r = R.uniform(.032, .042); c = R.choice(['#3a5a2a', '#6b3a14', '#b9772f', '#dfe8ea', '#7a1f1c', '#2a4a5a']); tornito(x, y, z, [(0, 0), (r, 0), (r, h*.6), (r*.36, h*.76), (r*.36, h), (0, h)], mat('bot'+c, c, .08, trans=.75), 16); tornito(x, y, z, [(r*1.02, h*.18), (r*1.02, h*.46)], mat('etich'+str(R.randrange(3)), R.choice(['#efe6cf', '#e8d9b0', '#d8d2c6']), .8), 16); tornito(x, y, z+h, [(r*.42, -.02), (r*.42, .012), (0, .014)], mat('tappo', '#b08a48', .3, 1), 12)
def mensola(R, x, y, z, w, cose, m, d=.2):
    cubo(x, y, z-.03, w, d, .03, m); a = x-w/2+.08
    while a < x+w/2-.07:
        t = R.choice(cose)
        if t == 'b': bottiglia(R, a, y, z); a += R.uniform(.085, .11)
        elif t == 'g': tornito(a, y, z, [(0, 0), (.028, 0), (.036, .1), (.034, .1), (.026, .006)], mat('vetroB', '#ffffff', .05, trans=1), 16); a += .085
        elif t == 'p': tornito(a+.1, y+.05, z+.11, [(0, .01), (.06, .008), (.105, -.008), (.108, -.004), (.06, .014), (0, .014)], mat('ceramica', '#f0ece2', .25), giro=Matrix.Rotation(1.35, 4, 'X')); a += .24
        elif t == 'l': h = R.uniform(.17, .25); cubo(a, y, z, .03, .14, h, mat('libro'+str(R.randrange(5)), R.choice(['#7a2f2a', '#2f4a63', '#4c5a44', '#c9b287', '#4a3426']), .8)); a += .036
        else: tornito(a+.03, y, z, [(0, 0), (.045, 0), (.05, .08), (.04, .1), (.036, .1), (.044, .08), (.04, .006)], mat('coccio'+str(R.randrange(3)), R.choice(['#b8322a', '#e8e0d0', '#3f6a55']), .3)); a += .14
def stube(x, y, col='#3f6f58'):
    """La stufa di maiolica, con le formelle tonde."""
    m = mat('maiolica'+col, col, .16); b = mat('basamento', '#e9e4d8', .8, tipo='intonaco', col2='#d8d0c0'); cubo(x, y, 0, 1.24, .94, .42, b, sm=.02)
    for j in range(6):
        for i in range(5): cubo(x-.46+i*.23, y-.41, .43+j*.232, .222, .06, .224, m, sm=.014); tornito(x-.46+i*.23, y-.44, .542+j*.232, [(.08, 0), (.074, .012), (.05, -.012), (0, -.016)], m, 20, Matrix.Rotation(math.pi/2, 4, 'X'))
        for i in range(3): [cubo(x+l*.55, y-.26+i*.27, .43+j*.232, .06, .262, .224, m, sm=.014) for l in (-1, 1)]
    cubo(x, y, .43, 1.06, .74, 1.38, m); cubo(x, y, 1.82, 1.26, .92, .07, m, sm=.03); cubo(x, y-.62, .4, 1.5, .28, .045, mat('pino', '#c99a63', .5, tipo='legno', col2='#a8753f'))
def finestra(x, y, z, w, h, giro, m, tende=True):
    """Dall'altra parte della sala: monti innevati, telaio e tendine."""
    c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    def foglia(p, col, em, q): me = bpy.data.meshes.new('q'); me.from_pydata([(*P(a*w, q), z+b*h) for a, b in p], [], [list(range(len(p)))]); ogg('q', me, mat('fuori'+col, col, 1, em=em))
    foglia([(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)], '#a9c6e6', 1.5, .014); foglia([(-.5, -.5), (.5, -.5), (.5, .12), (.32, .22), (.18, .05), (-.02, .3), (-.2, .08), (-.36, .16), (-.5, -.02)], '#e9eef6', 1.7, .009); foglia([(-.5, -.5), (.5, -.5), (.5, -.2), (.3, -.14), (.1, -.26), (-.2, -.12), (-.5, -.24)], '#39503f', .35, .004)
    for i in (-1, 0, 1): cubo(*P(i*w/2, -.02), z-h/2-.03, .06 if i else .045, .06, h+.06, m, giro)
    for i in (-1, .15, 1): cubo(*P(0, -.02), z+i*h/2-.025, w+.06, .06, .05 if abs(i) == 1 else .03, m, giro)
    if tende:
        t = mat('tenda', '#f4efe4', .95, tipo='stoffa', col2='#e9e2d2')
        for l in (-1, 1):
            n = 40; V = []
            for k in range(n+1): a = l*(w/2+.06-.30*w*k/n); V += [(*P(a, -.09-.02*math.sin(k*1.25)), z+h/2+.06), (*P(a+l*.09*w*(k/n), -.09-.026*math.sin(k*1.25+.3)), z-h/2-.02)]
            me = bpy.data.meshes.new('t'); me.from_pydata(V, [], [(2*k, 2*k+2, 2*k+3, 2*k+1) for k in range(n)]); ogg('t', me, t, True)
    pannello(*P(0, -.12), z, w*.9, h*.9, (9 if w > 1.55 else 24)*w*h, Matrix.Rotation(giro, 4, 'Z') @ Matrix.Rotation(-math.pi/2, 4, 'X'))
def camino(x, y, accesa):
    p = mat('sasso', '#8d867b', .85, tipo='pietra', col2='#5e584f'); [cubo(x+l*.72, y, 0, .36, .6, 1.15, p, sm=.03) for l in (-1, 1)]; cubo(x, y+.25, 0, 1.2, .1, 1.2, mat('fuliggine', '#17120f', .95)); cubo(x, y, 0, 1.2, .6, .14, p); cubo(x, y+.04, 1.3, 1.6, .54, 1.6, p, sm=.05); cubo(x, y-.03, 1.14, 1.95, .7, .16, mat('trave', '#5a3a22', .6, tipo='legno', col2='#3d2614'), sm=.02)
    for k, (a, h) in enumerate([(-.18, .2), (.0, .2), (.17, .2), (-.08, .3), (.1, .31)]): asse((x+a-.18, y-.1+.05*(k % 2), h), (x+a+.2, y+.05-.06*(k % 3), h+.02), .05, mat('ceppo', '#3b2415', .9))
    f = random.Random(4)
    for k in range(16): h = f.uniform(.16, .42); r = f.uniform(.025, .055); tornito(x+f.uniform(-.28, .28), y-.02+f.uniform(-.1, .1), .24, [(0, 0), (r, h*.18), (r*.8, h*.45), (r*.3, h*.8), (0, h)], mat('fuoco'+str(k % 3), ['#ff7a1c', '#ffb03a', '#ff9a2a'][k % 3], em=[16, 22, 12][k % 3]), 10)
    luce(x, y-.12, .45, .12, 60 if accesa else 34, '#ff8a3a')

# ───────── Le stanze
def scatola(R, q, muri, pav, soff, travi, passo=.16, listelli=True):
    X, Y, Z = q['X'], q['Y'], q['Z']; k = -X
    while k < X: w = R.uniform(.11, .2); cubo(k+w/2, Y/2, -.03, w-.004, Y, .03, pav, sm=.003); k += w
    def parete(n, L, posto, alto=Z, da=0):
        k = 0
        while k < L-.01: w = min(R.uniform(passo*.8, passo*1.25), L-k); x, y, g = posto(k+w/2); cubo(x, y, da, w-.005, .03, alto-da, muri, g, .005, 2); k += w
    if muri.name.startswith('intonaco'): cubo(0, Y+.02, 0, 2*X, .04, Z, muri, sm=0); [cubo(l*(X+.02), Y/2, 0, .04, Y, Z, muri, sm=0) for l in (-1, 1)]
    else: parete(0, 2*X, lambda k: (-X+k, Y+.015, 0)); parete(1, Y, lambda k: (-X-.015, k, math.pi/2)); parete(2, Y, lambda k: (X+.015, k, math.pi/2))
    cubo(0, Y/2, Z, 2*X, Y, .03, soff, sm=0)
    if travi: [cubo(0, y, Z-.17, 2*X, .15, .17, travi, sm=.012) for y in np.arange(.5, Y, 1.0)]
    z = mat('zocc', '#4a2f1c', .5, tipo='legno', col2='#38220f'); cubo(0, Y-.01, 0, 2*X, .03, .1, z); [cubo(l*(X-.01), Y/2, 0, .03, Y, .1, z) for l in (-1, 1)]
    cubo(0, -.04, 0, 2*X, .04, Z, mat('retro', '#9a8a74', .9), sm=0)    # dietro all'occhio: chiude la stanza e rimbalza la luce
    pannello(0, .02, q['da']+q['H']/2, q['W'], q['H'], (14 if muri.name.startswith('intonaco') and q is GRANDE else 40)*q['W']*q['H'], Matrix.Rotation(math.pi/2, 4, 'X'))
def stanza(r, k):
    tipo, acc = r >> 1, bool(r % 2); q = GRANDE if tipo else PICCOLA; R = random.Random(tipo*10+k+3); X, Y, Z = q['X'], q['Y'], q['Z']
    pino = mat('pino', '#c99a63', .5, tipo='legno', col2='#a8753f'); lar = mat('larice', '#8a5a34', .55, tipo='legno', col2='#64391c'); scu = mat('trave', '#5a3a22', .6, tipo='legno', col2='#3d2614'); noce = mat('noce', '#7a4a28', .45, tipo='legno', col2='#5a3318'); pav = mat('pav', '#8f6a45', .4, tipo='legno', col2='#6e4d2e')
    into = mat('intonaco', '#d9cfbe', .9, tipo='intonaco', col2='#cbbfab'); rq = mat('quadriR', '#b5302a', .9, tipo='quadri', col2='#f4ecde'); vq = mat('quadriV', '#3f6a55', .9, tipo='quadri', col2='#f4ecde'); lino = mat('lino', '#efe7d6', .9, tipo='stoffa', col2='#e2d8c4')
    if tipo == 0:
        scatola(R, q, [pino, pino, into, lar][k], pav, [pino, pino, into, lar][k], [noce, noce, scu, scu][k])
        if k == 0: stube(-1.45, 3.6); tavolo(R, .45, 2.5, 1.5, .85, rq, accesa=acc); panca(.45, 3.35, 2.0, 0, noce); sedia(.1, 1.75, math.pi, noce); sedia(.95, 1.78, math.pi+.2, noce); persona(R, 1, 7, .15, 3.2, 0); persona(R, 4, 8, .85, 3.2, .1); quadro(R, .3, Y-.02, 1.72, 0); quadro(R, 1.0, Y-.02, 1.7, 0, .3, .38); lampada(.45, 2.5, 1.5, Z, acc)
        if k == 1: cubo(0, 3.75, 0, 3.4, .6, .92, noce); cubo(0, 3.72, .92, 3.5, .7, .045, pino); [mensola(R, .1, Y-.12, z, 3.0, c, noce) for z, c in ((1.4, 'ppv'), (1.78, 'vbbv'), (2.12, 'pvb'))]; [tornito(-.9+i*.42, 3.62, .967, [(0, 0), (.08, 0), (.1, .1), (.09, .16), (.03, .18), (.02, .22), (0, .23)], mat('rame', '#b0623a', .25, 1)) for i in range(3)]; tavolo(R, -.2, 1.9, 1.3, .8, vq, accesa=acc); sedia(-.6, 1.25, math.pi, noce); sedia(.3, 1.2, math.pi-.2, noce); persona(R, 2, 6, .9, 3.25, .25); lampada(-.2, 1.9, 1.52, Z, acc, 'smalto')
        if k == 2: # la camera: letto col piumone, comodino, armadio
            cubo(-.3, 3.1, .2, 1.8, 2.0, .16, noce); cubo(-.3, Y-.1, 0, 1.95, .07, 1.25, noce, sm=.03); cubo(-.3, 3.05, .36, 1.72, 1.95, .2, lino, sm=.08, lungo=0); cubo(-.3, 2.85, .52, 1.82, 1.6, .17, lino, sm=.08, lungo=0); cubo(-.3, 2.35, .66, 1.86, .6, .05, rq, sm=.025, lungo=0); [cubo(-.3+l*.42, 3.86, .6, .66, .3, .34, lino, .06*l, .1, 0) for l in (-1, 1)]; cubo(1.05, Y-.3, 0, .5, .42, .5, noce); tornito(1.05, Y-.3, .5, [(0, 0), (.07, 0), (.03, .05), (.02, .2)], mat('ottone', '#b08a48', .3, 1)); tornito(1.05, Y-.3, .68, [(.16, 0), (.09, .2)], mat('abat'+str(acc), '#f0c98a', .8, em=3 if acc else .3)); luce(1.05, Y-.34, .86, .05, 16 if acc else 2); quadro(R, -.3, Y-.02, 1.75, 0, .7, .45); cubo(-1.9, 2.6, 0, .6, 1.3, 2.0, noce, sm=.02); lampada(.2, 2.0, 1.9, Z, acc, 'cono', 14)
        if k == 3: tavolo(R, 0, 2.4, 1.7, .85, vq, scu, accesa=acc); panca(0, 3.25, 2.2, 0, scu); persona(R, 0, 9, -.4, 3.1, 0); persona(R, 5, 7, .4, 3.1, -.1); persona(R, 3, 7, -.2, 1.7, math.pi); sedia(.6, 1.65, math.pi, scu); finestra(-1.2, Y-.02, 1.5, .8, .95, 0, scu); corna(.7, Y-.05, 1.85, 0); lampada(0, 2.4, 1.5, Z, acc)
    elif tipo == 1:
        scatola(R, q, pino, pav, pino, noce)
        for i, (x, y) in enumerate([(-2.6, 2.0), (.1, 2.3), (2.7, 1.9)] if k == 0 else [(-2.3, 1.9), (1.0, 2.2)]):
            tavolo(R, x, y, 1.7, .85, [rq, vq, lino][(i+k) % 3], noce, accesa=acc); sedia(x-.42, y-.72, math.pi+.1, noce); sedia(x+.42, y-.72, math.pi-.1, noce); panca(x, y+.8, 1.9, 0, noce); lampada(x, y, 1.55, Z, acc, watt=34)
            for a in (-.45, .42):
                if R.random() < .75: persona(R, R.randrange(6), R.choice([7, 7, 8, 7, 8, 9]), x+a, y+.68, R.uniform(-.2, .2))
            if R.random() < .6: persona(R, R.randrange(6), 7, x+.42, y-.62, math.pi)
        if k == 0: stube(-3.4, 4.9); finestra(-.6, Y-.02, 1.55, 1.2, 1.15, 0, noce); finestra(1.5, Y-.02, 1.55, 1.2, 1.15, 0, noce); corna(.45, Y-.05, 1.75, 0); quadro(R, 3.0, Y-.02, 1.6, 0, .6, .45); quadro(R, 3.8, Y-.02, 1.7, 0, .4, .5); mensola(R, -1.9, Y-.12, 2.0, 1.2, 'ppv', noce)
        else: cubo(2.0, 4.4, 0, 4.4, .62, 1.05, noce); cubo(2.0, 4.36, 1.05, 4.6, .78, .05, pino, sm=.014); [cubo(-.05+i*.62, 4.075, .12, .54, .03, .8, pino, sm=.012, lungo=2) for i in range(7)]; [mensola(R, 2.0, Y-.12, z, 4.0, c, noce) for z, c in ((1.45, 'bbbg'), (1.83, 'bbg'), (2.2, 'vpb'))]; persona(R, 2, 6, 1.4, 4.95, 0); persona(R, 4, 6, 3.0, 4.95, .4); tornito(.6, 4.35, 1.1, [(0, 0), (.05, 0), (.05, .3), (0, .3)], mat('ottone', '#b08a48', .3, 1)); [asse((.6+l*.09, 4.3, 1.36), (.6+l*.09, 4.18, 1.34), .012, mat('ottone', '')) for l in (-1, 1)]; finestra(-2.6, Y-.02, 1.55, 1.5, 1.2, 0, noce); [lampada(1.0+i*1.1, 4.3, 1.85, Z, acc, 'smalto', 16) for i in range(3)]; quadro(R, -4.0, Y-.02, 1.65, 0, .5, .6)
    elif tipo == 2:
        rov = mat('rovere', '#d2ae7e', .45, tipo='legno', col2='#b88f5c'); scatola(R, q, into, mat('rovpav', '#c2a077', .35, tipo='legno', col2='#a5835a'), into, rov); gri = mat('ferro', '#2c2f33', .4, .6)
        for i, (x, y) in enumerate([(-2.7, 1.9), (.0, 2.1), (2.7, 1.9)]):
            tavolo(R, x, y, 1.5, .85, None, rov, accesa=acc); [sedia(x+a, y+l*.72, 0 if l > 0 else math.pi, gri if k else rov) for a in (-.38, .38) for l in (-1, 1)]; lampada(x, y, 1.62, Z, acc, 'tonda', 13)
            for a in (-.38, .38):
                if R.random() < .6: persona(R, R.randrange(6), R.choice([7, 7, 8, 7, 9, 8]), x+a, y+.62, R.uniform(-.2, .2))
        if k == 0: cubo(-.9, 4.5, 0, 6.2, .6, 1.08, rov); cubo(-.9, 4.46, 1.08, 6.4, .76, .05, mat('marmo', '#e9e6e0', .15)); cubo(-.9, Y-.03, 1.25, 6.0, .03, 1.3, mat('ardesia', '#39403f', .7)); [mensola(R, -.9, Y-.14, z, 5.6, c, rov) for z, c in ((1.45, 'bbg'), (1.85, 'bgg'), (2.22, 'bbb'))]; cubo(.9, 4.5, 1.13, .75, .5, .42, mat('acciaio', '#c4c8cc', .22, 1), sm=.03); [cubo(.7+i*.2, 4.24, 1.2, .05, .1, .05, gri) for i in range(3)]; persona(R, 2, 6, -.6, 5.05, 0); persona(R, 1, 6, -2.4, 5.05, -.3); finestra(3.4, Y-.02, 1.4, 1.6, 1.7, 0, gri, False); [lampada(-3.0+i*1.4, 4.4, 1.95, Z, acc, 'smalto', 7) for i in range(4)]
        else: [finestra(-3.0+i*2.0, Y-.02, 1.35, 1.8, 2.1, 0, gri, False) for i in range(4)]; tornito(4.0, 4.8, 0, [(0, 0), (.2, 0), (.26, .5), (.24, .5), (0, .45)], mat('vaso', '#d8d2c6', .7)); [asse((4.0, 4.8, .45), (4.0+R.uniform(-.4, .3), 4.8+R.uniform(-.35, .3), R.uniform(1.0, 1.7)), .007, mat('pianta', '#3f5f38', .6)) for _ in range(40)]; tavolo(R, 1.3, 4.0, 1.5, .85, None, rov, accesa=acc); persona(R, 3, 7, 1.0, 4.6, 0); persona(R, 5, 8, 1.7, 4.6, 0); lampada(1.3, 4.0, 1.62, Z, acc, 'tonda', 11)
    else:
        scatola(R, q, lar, pav, lar, scu)
        for i, (x, y) in enumerate([(-2.6, 1.9), (2.5, 2.0)] if k == 0 else [(-2.7, 1.9), (.1, 2.2), (2.8, 2.0)]):
            tavolo(R, x, y, 1.6, .85, lino, scu, accesa=acc); sedia(x-.4, y-.72, math.pi, scu); sedia(x+.4, y-.72, math.pi, scu); panca(x, y+.8, 1.8, 0, scu); lampada(x, y, 1.52, Z, acc, watt=34)
            for a in (-.42, .42):
                if R.random() < .7: persona(R, R.randrange(6), R.choice([7, 7, 8, 7, 8, 9]), x+a, y+.68, R.uniform(-.2, .2))
        if k == 0: camino(.0, Y-.35, acc); [mensola(R, l*2.6, Y-.12, 1.75, 1.6, 'llv', scu) for l in (-1, 1)]; corna(0, Y-.62, 2.0, 0); cubo(0, 3.4, 0, 2.2, 1.5, .012, mat('tappeto', '#8a2f28', .95, tipo='quadri', col2='#d8c39a', scala=6), sm=0); [(cubo(l*1.25, 3.7, .2, .75, .75, .22, mat('pelleP', '#5a3420', .5), l*.5, .06), cubo(l*1.45, 3.95, .4, .75, .2, .5, mat('pelleP', ''), l*.9, .07)) for l in (-1, 1)]
        else:
            for a in range(14):
                for b in range(8): tornito(1.2+a*.2, Y-.36, .4+b*.24, [(0, 0), (.04, 0), (.04, .2), (.014, .26), (.014, .3), (0, .3)], mat('vino'+str((a+b) % 3), ['#2a3a1e', '#3a1c1c', '#4a3a14'][(a+b) % 3], .12), 14, Matrix.Rotation(math.pi/2, 4, 'X'))
            [cubo(1.1+a*.2, Y-.18, .25, .018, .34, 2.05, scu, sm=.003) for a in range(15)]; [cubo(2.5, Y-.18, .28+b*.24, 2.9, .34, .018, scu, sm=.003) for b in range(10)]; finestra(-2.4, Y-.02, 1.55, 1.7, 1.2, 0, scu); quadro(R, -.5, Y-.02, 1.65, 0, .8, .55); mensola(R, -.5, Y-.12, 2.2, 1.6, 'vpv', scu); luce(2.5, Y-.9, 2.3, .06, 14 if acc else 4)
    return q

for c in caselle:
    r, k = map(int, c.split('.')); bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear(); S = bpy.context.scene; q = stanza(r, k)
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); S.collection.objects.link(o); S.camera = o; o.matrix_world = Matrix.Translation((0, -D, q['da']+q['H']/2)) @ Matrix.Rotation(math.pi/2, 4, 'X')
    W, H = q['W']/q['K'], q['H']/q['K']; cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36*D/W; cam.clip_start = D-.005; cam.clip_end = 50
    S.render.resolution_x = q['px']; S.render.resolution_y = 512; a = (H/512)/(W/q['px']); S.render.pixel_aspect_x, S.render.pixel_aspect_y = (1, a) if a >= 1 else (1/a, 1)
    S.render.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = campioni; y.use_denoising = True; y.max_bounces = 7; y.sample_clamp_indirect = 4; y.use_adaptive_sampling = True; y.adaptive_threshold = .05; y.caustics_reflective = y.caustics_refractive = False
    if os.environ.get('FILI'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['FILI'])
    S.view_layers[0].use_pass_z = True; f = f'{FUORI}/{c}.exr'; S.render.filepath = f
    try: S.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    except Exception: pass
    S.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth = '16'; bpy.ops.render.render(write_still=True)
    import OpenImageIO as oiio
    e = oiio.ImageInput.open(f); strati = {}
    for i in range(9):
        if not e.seek_subimage(i, 0): break
        sp = e.spec(); strati[sp.channelnames[0]] = np.array(e.read_image(i, 0, 0, sp.nchannels, 'float')).reshape(sp.height, sp.width, sp.nchannels)
    e.close(); A = np.dstack([next(v for n, v in strati.items() if 'Combined' in n)[..., :3], next(v for n, v in strati.items() if 'Depth' in n)[..., :1]]); A[..., 3] = np.clip(A[..., 3]-D, 0, FONDO); np.save(f'{FUORI}/{c}.npy', A.astype(np.float32)); os.remove(f); print('fatta', c, flush=True)
