"""La Stubn da dentro, in 3D: le stesse due stanze che stanze.py dipinge per i vetri lontani (tipo 1: con la stufa, col bancone), costruite con le
stesse funzioni e gli stessi numeri, perché da vicino il vetro passi dall'immagine alla stanza vera senza che niente si sposti. Tutto è fatto qui.

  blender -b --python-exit-code 1 -P strumenti/stubn.py -- <0|1> [campioni 512] [vista.png]      public/interni/stubn-<0|1>.bin, poi node strumenti/interni-gradini.mjs stubn-<0|1>

La luce la calcola Cycles, punto per punto della maglia (niente immagini): lampade, finestre, rimbalzi e ombre morbide, anche quelle di chi è seduto.
Le persone non sono nel file: ci sono i loro posti, e le mette il gioco (src/stubn-viva.js) coi suoi corpi.
Il file, compresso: quattro byte con la lunghezza, la testa in JSON, poi punti (posizione 3×int16, materia, caso, normale, posto nel pezzo 3×int16, luce 3×uint16) e triangoli.
"""
import sys, os, math, random, json, gzip, struct
import numpy as np
A = sys.argv[sys.argv.index('--')+1:]; QUALE = int(A[0]); CAMPIONI = int(A[1]) if len(A) > 1 else 512; VISTA = A[2] if len(A) > 2 else None
QUI = os.path.dirname(os.path.abspath(__file__)); testo = open(os.path.join(QUI, 'stanze.py'), encoding='utf8').read()
testa, resto = testo.split("if sys.argv[1] == 'monta':")[0], testo[testo.index('import bpy, bmesh'):testo.index('for c in caselle:')]
resto = '\n'.join(r for r in resto.split('\n') if not r.startswith(('GENTE =', 'caselle =')))
G = globals(); exec(compile(testa+resto, 'stanze.py', 'exec'), G)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene

# ───────── Quello che da vicino si guarda davvero: rifatto, con gli stessi sorteggi di stanze.py perché tutto resti al suo posto
POSTI, LAMPADE, CELLA, X = [], [], {}, random.Random(77 + QUALE)
def persona(R, n, posa, x, y, giro, z=0):
    R.choice(range(7)); R.choice(range(4)); POSTI.append(dict(n=n, posa=posa, x=round(x, 3), z=round(-y, 3), giro=round(giro, 3)))
    # un manichino, solo per l'ombra e per la luce che toglie
    m = mat('manichino', '#6a5548', .9); c, s = math.cos(giro), math.sin(giro); P = lambda a, b, h: (x+a*c-b*s, y+a*s+b*c, h)
    def uovo(p, r): me = bpy.data.meshes.new('m'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=14, v_segments=10, radius=1); bmesh.ops.scale(b, vec=r, verts=b.verts); b.to_mesh(me); b.free(); o = ogg('manichino', me, m, True); o.matrix_world = Matrix.Translation(P(*p)) @ Matrix.Rotation(giro, 4, 'Z')
    if posa == 6: uovo((0, 0, 1.18), (.2, .13, .36)); uovo((0, 0, 1.64), (.09, .1, .13)); [uovo((l*.09, 0, .45), (.075, .08, .46)) for l in (-1, 1)]; return
    uovo((0, 0, .86), (.19, .13, .33)); uovo((0, -.03, 1.3), (.09, .1, .13))
    for l in (-1, 1): uovo((l*.1, -.2, .57), (.075, .25, .075)); uovo((l*.1, -.42, .28), (.06, .07, .28)); uovo((l*.22, -.2, .92), (.05, .17, .06))

def sagoma(contorni, sp, m, matrice, sm=.003):
    """Un'asse ritagliata: il contorno e, se c'è, il buco."""
    cu = bpy.data.curves.new('a', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = sp/2-sm; cu.bevel_depth = sm; cu.bevel_resolution = 1
    for q in contorni:
        s = cu.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u = True
        for p, (a, b) in zip(s.points, q): p.co = (a, b, 0, 1)
    t = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear()
    o = ogg('a', me, m); o.matrix_world = matrice; return o
def cuore(x, y, k): return [(x+k*16*math.sin(t)**3/17, y+k*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17) for t in np.linspace(0, 2*math.pi, 26, endpoint=False)]
def gamba(a, b, r, m, n=10):
    """Una gamba tornita, con la pancia e il collarino."""
    a, b = Vector(a), Vector(b); d = b-a; L = d.length; o = tornito(0, 0, 0, [(0, 0), (r*.72, 0), (r*.8, .02), (r*1.08, L*.42), (r, L*.62), (r*.7, L*.68), (r*.98, L*.71), (r*.98, L*.75), (r*.72, L*.79), (r*.85, L), (0, L)], m, n); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
def sedia(x, y, giro, m):
    """La sedia di stube: sedile smussato, quattro gambe tornite e divaricate, lo schienale intagliato col cuore."""
    T = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(giro, 4, 'Z')
    sagoma([[(-.17, -.2), (.17, -.2), (.2, -.17), (.215, .15), (.19, .19), (-.19, .19), (-.215, .15), (-.2, -.17)]], .034, m, T @ Matrix.Translation((0, 0, .44)), .009)
    for i in (-1, 1):
        for j in (-1, 1): gamba(T @ Vector((i*.205, j*.2, 0)), T @ Vector((i*.135, j*.125, .428)), .019, m)
    for i in (-1, 1): cubo(*(T @ Vector((i*.1, 0, 0)))[:2], .405, .035, .3, .02, m, giro)
    mezza = [(.075, 0), (.085, .05), (.075, .09), (.12, .13), (.175, .19), (.2, .27), (.185, .34), (.15, .375), (.14, .415), (.1, .445), (.05, .43), (0, .455)]; mezza = [(a*.88, h) for a, h in mezza]
    sagoma([mezza+[(-a, h) for a, h in mezza[::-1][1:]], cuore(0, .29, .047)], .022, m, T @ Matrix.Translation((0, .165, .452)) @ Matrix.Rotation(-.17, 4, 'X') @ Matrix.Rotation(math.pi/2, 4, 'X'))
def panca(x, y, w, giro, m):
    """La panca col suo schienale a specchi e i cuscini a quadri."""
    c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c)
    cubo(x, y, .42, w, .4, .045, m, giro, .01); cubo(*P(0, .2), .47, w, .022, .5, m, giro); cubo(*P(0, .195), .93, w+.05, .05, .055, m, giro, .014); cubo(*P(0, .19), .5, w, .03, .06, m, giro)
    n = max(2, round(w/.62)); [cubo(*P(-w/2+k*w/n, .19), .5, .055, .032, .44, m, giro) for k in range(n+1)]
    for i in (-1, 1): sagoma([[(-.18, 0), (-.13, .0), (-.1, .1), (.1, .1), (.13, 0), (.19, 0), (.17, .2), (.19, .42), (-.18, .42), (-.14, .2)]], .04, m, Matrix.Translation((*P(i*(w/2-.1), 0), 0)) @ Matrix.Rotation(giro+math.pi/2, 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'X'))
    st = mat('cuscino', '#a5302a', .95, tipo='quadri', col2='#f0e6d6', scala=1.2)
    for k in range(int(w/.5)): cubo(*P(-w/2+.27+k*.5, -.01), .465, .43, .37, .05, st, giro+X.uniform(-.05, .05), .024, 0)
def tavolo(R, x, y, w=1.5, d=.8, tovaglia=None, m=None, giro=0, candela=True, accesa=False):
    m = m or mat('noce', '#7a4a28', .45, tipo='legno', col2='#5a3318'); c, s = math.cos(giro), math.sin(giro); P = lambda a, b: (x+a*c-b*s, y+a*s+b*c); n = 5
    for k in range(n): cubo(*P(0, (k+.5-n/2)*d/n), .722, w, d/n-.003, .043, m, giro, .005)     # il piano a tavole
    for j in (-1, 1): cubo(*P(0, j*(d/2-.09)), .62, w-.2, .026, .1, m, giro)
    for i in (-1, 1):
        cubo(*P(i*(w/2-.1), 0), .62, .026, d-.18, .1, m, giro)
        for j in (-1, 1): gamba((*P(i*(w/2-.07), j*(d/2-.06)), 0), (*P(i*(w/2-.11), j*(d/2-.1)), .722), .036, m, 14)
        cubo(*P(i*(w/2-.085), 0), .12, .045, d-.2, .06, m, giro)
    cubo(x, y, .13, w-.2, .06, .04, m, giro)
    if tovaglia:
        cubo(x, y, .766, w*.42, d+.02, .0035, tovaglia, giro, 0, 0)
        for j in (-1, 1):   # il telo che scende, con le sue onde
            k = 24; V = []; me = bpy.data.meshes.new('t')
            for i in range(k+1): a = (i/k-.5)*w*.42; o = .005*math.sin(i*1.1+x*3+j)+.004*math.sin(i*.43); V += [(*P(a, j*(d/2+.012)), .768), (*P(a, j*(d/2+.013+o*.6)), .66), (*P(a*1.015, j*(d/2+.014+o*1.7)), .555)]
            me.from_pydata(V, [], [((q := 3*i+h), q+1, q+4, q+3) if j < 0 else ((q := 3*i+h), q+3, q+4, q+1) for i in range(k) for h in (0, 1)]); ogg('telo', me, tovaglia, True)
    por = mat('ceramica', '#f0ece2', .25); vet = mat('vetroB', '#ffffff', .05, trans=1); acc = mat('posate', '#c9ccd0', .25, 1); lin = mat('lino', '#efe7d6', .9, tipo='stoffa', col2='#e2d8c4'); sot = mat('sottob', '#b98a5a', .9, tipo='stoffa', col2='#a67848')
    for i in range(int(w/.62)*2):
        a = -w/2+.36+(i//2)*.66+R.uniform(-.05, .05); b = (1 if i % 2 else -1)*(d/2-.2); q = P(a, b); l = 1 if i % 2 else -1
        t = R.random(); z = .7695 if tovaglia and abs(a) < w*.21 else .766
        if t < .55:
            tornito(*q, z, [(0, .002), (.06, .002), (.066, .004), (.115, .016), (.119, .019), (.114, .019), (.066, .008), (0, .007)], por, 36); cib = mat('cibo'+str(i % 3), ['#b9772f', '#c9a04a', '#8c4a26'][i % 3], .6, tipo='stoffa', col2='#6b3a1a')
            if i % 3 == 0: [tornito(q[0]+.03*math.cos(g), q[1]+.03*math.sin(g), z+.008, [(0, 0), (.022, .004), (.029, .02), (.024, .038), (0, .045)], cib, 14) for g in (.3, 2.4, 4.5)]             # canederli
            elif i % 3 == 1: cubo(q[0], q[1], z+.007, .12, .065, .034, cib, .5, .012); cubo(q[0]-.02, q[1]-.05, z+.007, .05, .03, .014, mat('panna', '#f8f2e4', .6), .3, .007)                            # una fetta di strudel e la panna
            else: tornito(*q, z+.006, [(0, 0), (.062, 0), (.066, .012), (.05, .02), (0, .024)], cib, 18); [tornito(q[0]+.05*math.cos(g), q[1]+.05*math.sin(g), z+.012, [(0, 0), (.013, .004), (.012, .016), (0, .02)], mat('erba', '#6f8a3a', .7), 8) for g in (.2, 1.1, 2.3)]
            for h, lar in ((-.155, .02), (.15, .015)): u = P(a+h, b); cubo(*u, z+.001, .009, .11, .003, acc, giro, .001); cubo(*P(a+h, b-l*.085), z+.001, lar, .07, .0025, acc, giro, .001)
            cubo(*P(a-.155, b), z, .075, .17, .0012 if X.random() < .5 else .004, lin, giro+X.uniform(-.1, .1), 0, 1)
        q = P(a+.17, b*.75)
        if t > .3:
            tornito(*q, z, [(0, 0), (.047, 0), (.047, .003), (0, .003)], sot, 24); z += .003
            tornito(*q, z, [(0, .004), (.034, .004), (.037, .13), (.0385, .131), (.0405, .13), (.0385, .02), (.040, 0), (0, 0)], vet, 28); tornito(*q, z+.008, [(0, 0), (.033, 0), (.0355, .097), (0, .097)], mat('birra', '#d98a1c', .2, trans=.5), 28); tornito(*q, z+.103, [(0, 0), (.0355, 0), (.037, .018), (.03, .026), (0, .028)], mat('schiuma', '#fff6e4', .8), 24)
            g = R0 = X.uniform(0, 6.28); an = [(q[0]+(.038+.03*math.sin(t2))*math.cos(g), q[1]+(.038+.03*math.sin(t2))*math.sin(g), z+.065-.04*math.cos(t2)) for t2 in np.linspace(0, math.pi, 8)]; [asse(an[k], an[k+1], .0055, vet) for k in range(7)]
    if candela:
        q = P(R.uniform(-.1, .1), 0); z = .7695 if tovaglia else .766; tornito(*q, z, [(0, 0), (.05, 0), (.053, .006), (.05, .012), (.02, .016), (.014, .03), (.017, .05), (0, .05)], mat('ottone', '#b08a48', .3, 1), 24); tornito(*q, .8, [(0, 0), (.012, 0), (.012, .148), (.008, .152), (0, .149)], mat('cera', '#f6ecd6', .5), 16)
        tornito(*q, .955, [(0, 0), (.006, .008), (.007, .018), (.004, .032), (0, .042)], mat('fiamma', '#ffb347', em=30 if accesa else 8), 12)
        for k, col in enumerate(('#e9e6df', '#4a3a30')): u = P(-.16-.05*k, .03); tornito(*u, z, [(0, 0), (.016, 0), (.018, .01), (.014, .05), (.016, .058), (.01, .068), (0, .07)], mat('sale'+str(k), col, .3), 14)
        u = P(.2, -.02); cubo(*u, z, .1, .055, .012, m, giro+.3, .003); cubo(*u, z+.008, .085, .003, .15, mat('menu', '#efe4c8', .8), giro+.3, 0)
era_lampada = lampada
def lampada(x, y, z, alto, accesa, tipo='cono', watt=26):
    era_lampada(x, y, z, alto, accesa, tipo, watt); LAMPADE.append([round(v, 3) for v in (x, z-.06, -y, watt if accesa else watt*.16)])
    if tipo == 'cono':
        tornito(x, y, z+.03, [(0, .075), (.018, .07), (.03, .045), (.03, .02), (.018, 0), (0, -.006)], mat('bulboC', '#ffd9a0', em=24), 14); tornito(x, y, z, [(.206, -.002), (.213, -.002), (.213, .006), (.206, .006)], mat('ottone', '#b08a48', .3, 1), 28)
era_stube = stube
def stube(x, y, col='#3f6f58'):
    """La stufa di maiolica, e attorno quello che ci sta sempre: lo sportello di ghisa, la panca coi cuscini, il paiolo ad asciugare."""
    era_stube(x, y, col); g = mat('ghisa', '#23211f', .5, .6); cubo(x, y-.475, .1, .34, .02, .26, g, sm=.008); cubo(x, y-.49, .13, .28, .015, .2, g, sm=.006); tornito(x+.1, y-.5, .23, [(0, 0), (.012, 0), (.012, .02), (.02, .03), (0, .036)], mat('ottone', '#b08a48', .3, 1), 12, Matrix.Rotation(math.pi/2, 4, 'X')); [cubo(x-.06+k*.03, y-.499, .17, .01, .004, .05, mat('brace', '#ff7a1c', em=5)) for k in range(4)]
    for i in (-1, 1): cubo(x+i*.62, y-.62, 0, .05, .24, .4, mat('pino', ''), sm=.01)
    st = mat('cuscino', '#a5302a', .95, tipo='quadri', col2='#f0e6d6', scala=1.2); [cubo(x+k*.46, y-.62, .445, .4, .26, .05, st, .04*k, .024, 0) for k in (-1, 0, 1)]
    tornito(x+.3, y-.1, 1.89, [(0, 0), (.1, 0), (.13, .05), (.13, .14), (.12, .14), (.12, .05), (0, .02)], mat('rame', '#b0623a', .25, 1), 26); tornito(x-.3, y-.05, 1.89, [(0, 0), (.06, 0), (.085, .07), (.06, .15), (.035, .19), (.045, .22), (0, .22)], mat('coccio0', '#b8322a', .3), 22)

q = stanza(3, QUALE)      # la stanza accesa, come la dipinge stanze.py
if QUALE == 1:            # al bancone: sgabelli, la spina a tre vie, i bicchieri puliti, il vassoio, la cassa
    noce, pino, ott, vet, acci = mat('noce', ''), mat('pino', ''), mat('ottone', ''), mat('vetroB', ''), mat('posate', '#c9ccd0', .25, 1)
    for k, x in enumerate((.35, 1.3, 2.25, 3.2)):
        y = 3.62+.04*(k % 2); tornito(x, y, .7, [(0, 0), (.13, 0), (.165, .012), (.17, .03), (.15, .042), (0, .036)], noce, 26); [gamba((x+.2*math.cos(a), y+.2*math.sin(a), 0), (x+.1*math.cos(a), y+.1*math.sin(a), .7), .02, noce) for a in (.785, 2.356, 3.927, 5.498)]
        an = [(x+.168*math.cos(a), y+.168*math.sin(a), .26) for a in np.linspace(0, 2*math.pi, 17)]; [asse(an[i], an[i+1], .009, ott) for i in range(16)]
    asse((-.2, 4.02, .2), (4.2, 4.02, .2), .018, ott); [asse((x, 4.09, .2), (x, 4.02, .2), .012, ott) for x in (0, 1.4, 2.8, 4.1)]
    for x in (1.0, 1.35): tornito(x, 4.4, 1.1, [(0, 0), (.055, 0), (.055, .015), (.03, .03), (.03, .3), (.045, .32), (.045, .36), (0, .38)], ott, 24)
    asse((.95, 4.4, 1.44), (1.4, 4.4, 1.44), .034, ott)
    for x in (1.02, 1.175, 1.33): asse((x, 4.38, 1.42), (x, 4.27, 1.41), .012, ott); asse((x, 4.275, 1.41), (x, 4.27, 1.35), .01, ott); asse((x, 4.35, 1.47), (x, 4.33, 1.6), .012, mat('leva', '#1f1a17', .3))
    cubo(1.175, 4.22, 1.1, .5, .2, .02, acci)
    for k in range(9): tornito(1.7+.095*(k % 5), 4.52-.1*(k//5), 1.1, [(0, .004), (.032, .004), (.036, .13), (.039, .13), (.038, 0), (0, 0)], vet, 22)
    tornito(2.55, 4.3, 1.1, [(0, 0), (.19, 0), (.2, .012), (.19, .012), (0, .006)], acci, 36)
    for k in range(4): a = k*1.57; p = (2.55+.09*math.cos(a), 4.3+.09*math.sin(a)); tornito(*p, 1.107, [(0, .004), (.034, .004), (.037, .13), (.040, .13), (.040, 0), (0, 0)], vet, 24); tornito(*p, 1.115, [(0, 0), (.033, 0), (.035, .1), (0, .1)], mat('birra', ''), 24); tornito(*p, 1.213, [(0, 0), (.0355, 0), (.036, .018), (0, .028)], mat('schiuma', ''), 20)
    cubo(3.5, 4.36, 1.1, .34, .3, .16, mat('cassa', '#2b2624', .4), .1, .02); cubo(3.5, 4.47, 1.25, .3, .03, .16, mat('cassa', ''), .1, .01)
    for i in range(12): tornito(2.75+.07*(i % 6), 4.58-.08*(i//6), 1.1, [(0, 0), (.024, 0), (.028, .02), (.03, .06), (.027, .06), (.022, .008)], mat('ceramica', ''), 16)
else:                     # vicino alla stufa: l'attaccapanni con le giacche, la cesta della legna
    noce = mat('noce', ''); cubo(4.52, 3.4, 1.6, .03, 1.4, .12, noce)
    for k in range(5): asse((4.5, 2.85+k*.27, 1.66), (4.4, 2.85+k*.27, 1.69), .013, noce)
    for k, col in ((0, '#7a2f2a'), (2, '#2f4a63'), (3, '#4c5a44')): tornito(4.41, 2.85+k*.27, .85, [(0, 0), (.12, .0), (.135, .2), (.11, .5), (.1, .7), (.03, .82), (0, .83)], mat('giacca'+col, col, .9, tipo='stoffa', col2=col), 18).scale = (.7, 1, 1)
    tornito(-2.35, 4.9, 0, [(0, .02), (.2, .02), (.25, .32), (.235, .32), (.19, .04), (0, .04)], mat('vimini', '#a87c4a', .8, tipo='stoffa', col2='#7d5830'), 22); [asse((-2.5+.05*k, 4.72+.07*(k % 3), .1), (-2.42+.05*k, 4.9+.05*(k % 2), .5), .045, mat('ceppo', '#6b4a2c', .9, tipo='legno', col2='#4a3018')) for k in range(5)]

# ───────── La maglia: ogni pezzo diviso in quadretti abbastanza fini da portare la luce
CLASSI = {'legno': 1, 'stoffa': 2, 'quadri': 3, 'intonaco': 4, 'pietra': 5}; bpy.context.view_layer.update()
nomi, tabella = [], []
def materia(m):
    if m.name in nomi: return nomi.index(m.name)
    b = m.node_tree.nodes['Principled BSDF']; mix = m.node_tree.nodes.get('Mix'); e = b.inputs['Emission Strength'].default_value; n = m.name; v = lambda k: b.inputs[k].default_value
    col, col2 = ([list(mix.inputs[i].default_value)[:3] for i in (6, 7)] if mix else [list(v('Base Color'))[:3]]*2); noises = [x for x in m.node_tree.nodes if x.type in ('TEX_NOISE',)]
    cl = 3 if any(x.type == 'MATH' and x.operation == 'PINGPONG' for x in m.node_tree.nodes) else 1 if any(x.type == 'HUE_SAT' for x in m.node_tree.nodes) else 2 if noises else 0
    if n.startswith('vetroB'): cl = 6
    elif n == 'birra': cl = 7
    elif n.startswith('fiamma') or n == 'brace': cl = 8
    elif n.startswith('fuori'): cl = 9
    elif n.startswith('bot'): cl = 10
    elif n.startswith(('pav',)): cl = 11
    nomi.append(n); tabella.append(dict(nome=n, col=[round(x, 4) for x in col], col2=[round(x, 4) for x in col2], ru=round(v('Roughness'), 3), me=round(v('Metallic'), 2), em=round(e, 3), cl=cl)); return len(nomi)-1
def passo(n, o):
    d = max(o.dimensions)
    if n == 'pav': return .07
    if n in ('retro',): return 9
    if n.startswith(('fuori', 'bot', 'etich', 'vetro', 'tappo', 'dip')): return .5
    if n in ('ceramica', 'posate', 'ottone', 'birra', 'schiuma'): return .2
    if max(o.location.z, 0) > 2.3: return .22
    return .05 if d < 2.4 else .1
pezzi, Xm, Ym, Zm = [], q['X'], q['Y'], q['Z']; caso_pezzo = random.Random(5)
for o in list(S.objects):
    if o.type != 'MESH' or not o.data.polygons: continue
    m = o.data.materials[0]
    if o.name.startswith('manichino') or m.name == 'retro': continue
    b = bmesh.new(); b.from_mesh(o.data); W = o.matrix_world
    if W.determinant() < 0: bmesh.ops.reverse_faces(b, faces=b.faces)
    # le facce che non può vedere nessuno: sotto il pavimento, dietro le pareti, girate verso il muro
    def nascosta(f):
        c = W @ f.calc_center_median(); return c.z < -.02 or c.z < .001 and (W.to_3x3() @ f.normal).z < .5 or c.z > Zm+.001 or abs(c.x) > Xm+.004 or c.y > Ym+.004 or c.y < -.001
    if not m.name.startswith('fuori'): bmesh.ops.delete(b, geom=[f for f in b.faces if nascosta(f)], context='FACES')
    p = passo(m.name, o)
    for giro in range(3):
        k = {}
        for e in b.edges:
            n = math.ceil((W.to_3x3() @ (e.verts[1].co-e.verts[0].co)).length/p)-1
            if n > 0: k.setdefault(min(n, 80), []).append(e)
        if not k or giro and len(b.faces) > 60000: break
        if giro == 0:
            for n, E in k.items(): bmesh.ops.subdivide_edges(b, edges=[e for e in E if e.is_valid], cuts=n, use_grid_fill=True)
    bmesh.ops.triangulate(b, faces=b.faces); me = bpy.data.meshes.new('p'); b.to_mesh(me); b.free()
    if not me.polygons: continue
    n = len(me.vertices); co = np.empty(n*3, np.float32); me.vertices.foreach_get('co', co); a = me.attributes.new('posto', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', co)
    a = me.attributes.new('materia', 'FLOAT', 'FACE'); a.data.foreach_set('value', np.full(len(me.polygons), materia(m)+caso_pezzo.random()*.98, np.float32))
    n2 = bpy.data.objects.new('stanza', me); me.materials.clear(); me.materials.append(m); n2.matrix_world = W; bpy.context.collection.objects.link(n2); pezzi.append((n2, m.name)); bpy.data.objects.remove(o)
print('pezzi', len(pezzi), 'materie', len(nomi), flush=True)

# prima della luce: vetro, metallo e vernici fanno da superfici opache, se no la luce che ricevono non si può leggere; i bicchieri non fanno ombra
if VISTA: # come la vede Cycles, per confronto
    cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); S.collection.objects.link(o); S.camera = o; px, py, pz, ax, ay, az, f = json.loads(os.environ.get('CAMERA', '[0,-0.6,1.5,0,3,1.1,70]')); o.location = (px, py, pz); o.rotation_euler = (Vector((ax, ay, az))-o.location).to_track_quat('-Z', 'Y').to_euler(); cam.angle = math.radians(f); cam.clip_start = max(.01, -py+.01)
    S.render.engine = 'CYCLES'; S.cycles.samples = 48; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 1200, 800; S.view_settings.view_transform = 'AgX'; S.render.filepath = os.path.abspath(VISTA); bpy.ops.render.render(write_still=True)
    if os.environ.get('SOLO_VISTA'): sys.exit()
for o, n in pezzi:
    if n.startswith('vetroB'): o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
for m in bpy.data.materials:
    b = m.node_tree and m.node_tree.nodes.get('Principled BSDF')
    if not b: continue
    b.inputs['Metallic'].default_value = 0; b.inputs['Transmission Weight'].default_value = 0; b.inputs['Specular IOR Level'].default_value = .2
    for l in list(b.inputs['Normal'].links): m.node_tree.links.remove(l)
# due tende di prova: sei facce al centro della sala dicono che luce prende chi ci sta (serve ai corpi del gioco)
sonda = []
for k, (n) in enumerate([(1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1), (0, -1, 0), (0, 1, 0)]):     # +x −x +y −y +z −z del gioco
    V = Vector(n)
    for p in POSTI[:6] or [dict(x=0, z=-2.5)]:
        c = Vector((p['x'], -p['z']-.34 if p.get('posa') != 6 else -p['z'], 1.2)) + V*.24; t = V.orthogonal().normalized(); u = V.cross(t); me = bpy.data.meshes.new('s'); me.from_pydata([c+t*.01, c+u*.01, c-t*.01], [], [(0, 1, 2)]); me.materials.append(mat('sonda', '#808080', .9)); o = bpy.data.objects.new('sonda', me); bpy.context.collection.objects.link(o); a = me.attributes.new('materia', 'FLOAT', 'FACE'); a.data[0].value = -1-k; me.attributes.new('posto', 'FLOAT_VECTOR', 'POINT'); sonda.append(o)
bpy.ops.object.select_all(action='DESELECT'); tutti = [o for o, _ in pezzi]+sonda
for o in tutti: o.select_set(True)
bpy.context.view_layer.objects.active = tutti[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; me = o.data; W = o.matrix_world.copy()
print('triangoli', len(me.polygons), 'angoli', len(me.loops), flush=True)
ca = me.color_attributes.new('luce', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = ca
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
S.render.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = CAMPIONI; y.max_bounces = 6; y.sample_clamp_indirect = 3; y.use_adaptive_sampling = False; y.caustics_reflective = y.caustics_refractive = False
if os.environ.get('FILI'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['FILI'])
b = S.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.target = 'VERTEX_COLORS'; b.margin = 0
bpy.ops.object.bake(type='DIFFUSE')

# ───────── Il file
nl = len(me.loops); L = np.empty(nl*4, np.float32); ca = me.color_attributes['luce']; ca.data.foreach_get('color', L); L = np.clip(L.reshape(-1, 4)[:, :3], 0, 16)
vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); nv = len(me.vertices); co = np.empty(nv*3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) @ np.array(W.to_3x3()).T + np.array(W.translation)
no = np.empty(nl*3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3) @ np.array(W.to_3x3()).T; no /= np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-6)
po = np.empty(nv*3, np.float32); me.attributes['posto'].data.foreach_get('vector', po); po = po.reshape(-1, 3)
mf = np.empty(len(me.polygons), np.float32); me.attributes['materia'].data.foreach_get('value', mf); ma = np.repeat(mf, 3)
sol = ma < 0; cubo_luce = [[round(float(v), 4) for v in L[sol][np.round(-ma[sol]-1) == k].mean(0)] for k in range(6)]; tieni = ~sol; L, vi, no, ma = L[tieni], vi[tieni], no[tieni], ma[tieni]
# la grana dei campioni: nello stesso punto e con la stessa faccia vale la media; poi una passata leggera fra vicini dello stesso pezzo e piano
P = co[vi]; Q = po[vi]; chiave = np.concatenate([np.round(P/.0008), np.round(no*12), np.floor(ma*250)[:, None]], 1).astype(np.int64); _, primo, inv = np.unique(chiave, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); n = len(primo); cont = np.bincount(inv, minlength=n)[:, None]
media = lambda v: np.stack([np.bincount(inv, v[:, i], n) for i in range(3)], 1)/cont
luce_v = media(L); T = inv.reshape(-1, 3)
for _ in range(2):
    s = luce_v.copy(); c = np.ones((n, 1))
    for a, b2 in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): np.add.at(s, T[:, a], luce_v[T[:, b2]]*.35); np.add.at(c, T[:, a], .35)
    luce_v = luce_v*.45+.55*s/c
P, N, Q, M = P[primo], no[primo], Q[primo], ma[primo]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
mid = np.floor(M).astype(int); trasparente = np.array([t['cl'] == 6 for t in tabella])[mid[T[:, 0]]]; T = np.concatenate([T[~trasparente], T[trasparente]]); solidi = int((~trasparente).sum())*3
# i punti nell'ordine in cui si disegnano: la scheda li rilegge meno volte
ordine = np.full(n, -1, np.int64); piatti = T.ravel(); _, pr = np.unique(piatti, return_index=True); seq = piatti[np.sort(pr)]; ordine[seq] = np.arange(len(seq)); T = ordine[T]; P, N, Q, M, mid, luce_v = P[seq], N[seq], Q[seq], M[seq], mid[seq], luce_v[seq]; n = len(seq)
g = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)     # dagli assi di Blender a quelli del gioco: x a destra, y in su, z verso chi guarda
D = np.zeros(n, np.dtype([('p', '<i2', 3), ('m', 'u1'), ('c', 'u1'), ('n', 'i1', 4), ('q', '<i2', 4), ('l', '<u2', 4)]))
D['p'] = np.round(np.clip(g(P)/8, -1, 1)*32767); D['m'] = mid; D['c'] = np.floor((M-mid)/.98*255.9); D['n'][:, :3] = np.round(g(N)*127); D['q'][:, :3] = np.round(np.clip(Q/6, -1, 1)*32767); D['l'][:, :3] = np.round(np.sqrt(np.clip(luce_v/16, 0, 1))*65535)
testa = dict(punti=n, indici=len(T)*3, solidi=solidi, stanza=[Xm, Ym, Zm], materie=tabella, posti=POSTI, lampade=LAMPADE, cubo=cubo_luce); t = json.dumps(testa, separators=(',', ':')).encode(); t += b' '*(-len(t) % 4)
fuori = os.path.join(QUI, '..', 'public', 'interni', f'stubn-{QUALE}.bin'); crudo = struct.pack('<I', len(t))+t+D.tobytes()+T.astype('<u4').tobytes()
with open(fuori, 'wb') as f: f.write(gzip.compress(crudo, 9, mtime=0))
print('fatta', QUALE, 'punti', n, 'triangoli', len(T), 'KB', os.path.getsize(fuori)//1024, 'cubo', cubo_luce, 'posti', len(POSTI), 'luce media', luce_v.mean(0).round(3), 'massima', luce_v.max(0).round(2), flush=True)
