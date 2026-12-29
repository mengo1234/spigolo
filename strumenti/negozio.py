"""Il negozio di sci sotto la Stub'n, da dentro: muri, mobili, luci e vetrine, con la luce calcolata da Cycles punto per punto (come strumenti/stubn.py,
di cui usa gli attrezzi e il finale). La merce che si compra non è qui: la appende il gioco (src/negozio-merce.js); qui ci sono solo le sue ombre e i cartellini.

  node  … > strumenti/negozio-merce.json            posti e prezzi, da src/negozio-reparti.js e src/progressi.js (vedi prove/negozio-merce-json.mjs)
  FONT=<cartella coi ttf di Barlow Condensed> blender -b --python-exit-code 1 -P strumenti/negozio.py -- 2 [campioni] [vista.png]      public/interni/negozio.bin

Assi: x a destra, y verso il fondo (la facciata è a y = 0), z in su dal piano della strada. Il pavimento sta a PIANO. Nomi e disegni sono inventati.
"""
import sys, os
QUI = os.path.dirname(os.path.abspath(__file__)); _t = open(os.path.join(QUI, 'stubn.py'), encoding='utf8').read()
_a, _b = _t.index("q = stanza(3, QUALE)"), _t.index("# ───────── La maglia"); exec(compile(_t[:_a], 'stubn.py', 'exec'), globals())

W, D, H, PIANO, MURO = 6.2, 6.0, 2.88, .19, .27
APERTURE = [(-4.35, 3.1, .32, 1.98), (0, 2.1, 0, 2.3), (4.35, 3.1, .32, 1.98)]; MERCE = {r['fila']: r['capi'] for r in json.load(open(os.path.join(QUI, 'negozio-merce.json')))}
q = dict(X=W, Y=D, Z=H); pi = math.pi; R0 = random.Random(9)
FONT = {k: bpy.data.fonts.load(os.path.join(os.environ['FONT'], f)) for k, f in (('n', 'bc-600-normal.ttf'), ('c', 'bc-800-italic.ttf'))}
# ───────── Materie
rovere = mat('rovere', '#d8b584', .46, tipo='legno', col2='#b98d58'); rovereS = mat('rovereS', '#a97a4a', .5, tipo='legno', col2='#7f5630'); bianco = mat('muro', '#f1efe9', .9, tipo='intonaco', col2='#e7e4dc'); soff = mat('soffitto', '#f4f3ef', .95)
gres = mat('gres', '#8b8a86', .3, tipo='intonaco', col2='#74736f'); nero = mat('ferroN', '#1d2023', .42, .55); fondo = mat('fondoN', '#24272b', .85); acc = mat('posate', '#c9ccd0', .22, 1); ott = mat('ottone', '#b08a48', .28, 1); blu = mat('blu', '#173a78', .42); giallo = mat('giallo', '#f5c02c', .45)
pietra = mat('piano', '#e9e6df', .16, tipo='intonaco', col2='#d9d5cb'); carta = mat('carta', '#f7f5ef', .8); testo = mat('testo', '#1c2430', .7); rosso = mat('rossoP', '#a8322c', .7); led = mat('led', '#fff0d8', em=5); ledF = mat('ledF', '#fff6e8', em=11); lana = mat('passatoia', '#8e2a28', .97, tipo='stoffa', col2='#742020'); bordoL = mat('passatoiaB', '#d8cdb8', .97, tipo='stoffa', col2='#c5b89f')
cuoio = mat('cuoio', '#8a4b2c', .52); gomma = mat('gomma', '#191a1c', .8); specchio = mat('specchio', '#e8edf0', .02, 1); laguna = mat('laguna', '#0f8f86', .35); verdeM = mat('verdeM', '#2f8f5a', .35); vetroB = mat('vetroB', '#ffffff', .05, trans=1)

# ───────── Attrezzi: `Parete` è un piano appoggiato a un muro. u a destra di chi lo guarda, v verso chi guarda, z in su
class Parete:
    def __init__(s, x, y, giro): s.x, s.y, s.g = x, y, giro; s.r = (math.cos(giro), math.sin(giro)); s.o = (math.sin(giro), -math.cos(giro))
    def p(s, u, v, z=0): return (s.x+u*s.r[0]+v*s.o[0], s.y+u*s.r[1]+v*s.o[1], z)
    def box(s, u, v, z, w, d, h, m, sm=.004, lungo=None, giro=0): a = s.p(u, v); return cubo(a[0], a[1], z, w, d, h, m, s.g+giro, sm, lungo)
    def asse(s, a, b, r, m): return asse(s.p(*a), s.p(*b), r, m)
    def poli(s, P, v, m, sp=0): # un foglio ritagliato, visto di fronte
        me = bpy.data.meshes.new('f'); me.from_pydata([s.p(u, v, z) for u, z in P], [], [list(range(len(P)))]); return ogg('f', me, m)
    def scritta(s, t, u, v, z, alto, m, font='n', sp=.006, dove='CENTER'):
        c = bpy.data.curves.new('s', 'FONT'); c.body = t; c.font = FONT[font]; c.size = alto*1.42; c.align_x = dove; c.align_y = 'CENTER'; c.extrude = sp/2; c.resolution_u = 2 if alto < .09 else 4
        o = bpy.data.objects.new('s', c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear()
        o = ogg('s', me, m); o.matrix_world = Matrix.Translation(s.p(u, v+sp/2, z)) @ Matrix.Rotation(s.g, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'X'); return o
F0 = Parete(0, D, 0); SX = Parete(-W, 0, pi/2); DX = Parete(W, 0, -pi/2)   # fondo · sinistra (u = y) · destra (u = −y)
def faretto(x, y, z, ax, ay, az, watt, angolo=62, r=.05):
    """Un faretto da binario: cilindro nero col suo snodo, il vetro acceso, e la luce vera."""
    a, b = Vector((x, y, z)), Vector((ax, ay, az)); d = (b-a).normalized(); asse((x, y, H-.055), (x, y, z), .009, nero); o = tornito(0, 0, 0, [(0, -.09), (.034, -.09), (.04, -.082), (.04, .062), (.036, .066), (.033, .05), (0, .046)], nero, 22); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    v = tornito(0, 0, 0, [(0, .049), (.032, .049)], ledF, 18); v.matrix_world = o.matrix_world
    l = bpy.data.lights.new('l', 'SPOT'); l.energy = watt; l.color = lin('#ffe9cf')[:3]; l.shadow_soft_size = r; l.spot_size = math.radians(angolo); l.spot_blend = .75; s = bpy.data.objects.new('l', l); s.matrix_world = Matrix.Translation(a+d*.075) @ d.to_track_quat('-Z', 'Y').to_matrix().to_4x4(); bpy.context.collection.objects.link(s)
def cartellino(P, u, v, z, costa, w=.105):
    """Il cartellino col prezzo del gioco: la monetina e il numero; senza prezzo, un filo."""
    P.box(u, v, z, w, .003, .05, carta, .001, 0)
    if costa: tornito(0, 0, 0, [(0, 0), (.0125, 0), (.0125, .0015), (0, .0015)], giallo, 14).matrix_world = Matrix.Translation(P.p(u-w/2+.022, v+.002, z+.025)) @ Matrix.Rotation(P.g, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'X'); P.scritta(str(costa), u+.014, v+.0018, z+.0245, .028, testo, sp=.0008)
    else: P.scritta('di serie', u, v+.0018, z+.0245, .017, testo, sp=.0008)
def titolo(P, u, z, w, a, b):
    """La fascia azzurra sopra un reparto, staccata dal muro, col filo di luce che le scende dietro."""
    P.box(u, .07, z, w, .05, .3, blu, .006); P.box(u, .03, z-.004, w-.06, .02, .012, led, 0); P.scritta(a, u-w/2+.16, .095, z+.152, .15, giallo, 'c', .014, 'LEFT'); P.scritta(b, u+w/2-.16, .095, z+.145, .08, carta, 'n', .006, 'RIGHT')
    P.box(u, .068, z+.3, w+.01, .062, .014, nero, .002); P.box(u, .068, z-.014, w+.01, .062, .014, nero, .002)
def listelli(P, u0, u1, z0, z1):
    """Listelli di rovere in piedi su un fondo nero: la parete dove si appende."""
    n = round((u1-u0)/.074); p = (u1-u0)/n; P.box((u0+u1)/2, .008, z0, u1-u0, .016, z1-z0, fondo, 0)
    for k in range(n): P.box(u0+(k+.5)*p, .034, z0, p-.022, .036, z1-z0, rovere, .004, 2)
    P.box((u0+u1)/2, .03, z0-.02, u1-u0+.02, .06, .02, nero, .002); P.box((u0+u1)/2, .03, z1, u1-u0+.02, .06, .02, nero, .002)
def mensola_luce(P, u, z, w, prof=.4, m=rovere):
    P.box(u, prof/2+.02, z-.03, w, prof, .028, m, .004, 0); P.box(u, prof+.012, z-.034, w, .01, .036, nero, .001); P.box(u, prof-.03, z-.037, w-.04, .014, .006, led, 0)

# ───────── La scatola: pavimento a lastre, muri, la facciata vista da dentro, il soffitto
nx, ny = 15, 8; a, b = 2*W/nx, (D+.05)/ny
for i in range(nx):
    for j in range(ny): cubo(-W+(i+.5)*a, -.05+(j+.5)*b, PIANO-.02, a-.004, b-.004, .02, gres, sm=.0012, lungo=0)
cubo(0, D/2, PIANO-.03, 2*W, D, .022, mat('fuga', '#5c5b58', .9), sm=0)
cubo(0, D+.02, 0, 2*W, .04, H, bianco, sm=0); [cubo(l*(W+.02), D/2, 0, .04, D, H, bianco, sm=0) for l in (-1, 1)]; cubo(0, D/2, H, 2*W, D, .03, soff, sm=0)
u = -W
for x, w, y0, h in APERTURE+[(W, 0, 0, 0)]:
    l, r = x-w/2, x+w/2
    if l > u+.001: cubo((u+l)/2, MURO/2+.005, 0, l-u, MURO-.01, H, bianco, sm=.008)
    if w:
        if y0: cubo(x, MURO/2+.005, 0, w, MURO-.01, y0-.012, bianco, sm=0); cubo(x, MURO/2+.02, y0-.012, w+.04, MURO+.03, .03, pietra, sm=.006)
        cubo(x, MURO/2+.005, y0+h, w, MURO-.01, H-y0-h, bianco, sm=.006); pannello(x, .03, y0+h/2+.1, w*.95, h*.9, 60*w, Matrix.Rotation(pi/2, 4, 'X'), '#d9e8ff')
    u = r
cubo(0, -.04, 0, 2*W, .04, H, mat('retro', '#8f97a2', .9), sm=0)
zoc = nero; cubo(0, D-.008, PIANO, 2*W, .016, .08, zoc, sm=.002); [cubo(l*(W-.008), D/2, PIANO, .016, D, .08, zoc, sm=.002) for l in (-1, 1)]; [cubo(x, MURO+.008, PIANO, w, .016, .08, zoc, sm=.002) for x, w in ((-6.05, .3), (-1.925, 1.75), (1.925, 1.75), (6.05, .3))]
# il tappeto di ingresso incassato, le passatoie rosse col bordo chiaro
cubo(0, .86, PIANO, 1.86, 1.12, .006, acc, sm=.001); cubo(0, .86, PIANO+.002, 1.82, 1.08, .008, gomma, sm=.002); [cubo(-.88+.04*k, .86, PIANO+.008, .016, 1.06, .006, mat('zerbino', '#2b2d30', .98), sm=.002) for k in range(45)]
for x, y, w, d in ((-4.72, 3.2, 1.15, 4.3), (4.35, 3.4, 1.05, 3.5)): cubo(x, y, PIANO, w, d, .011, bordoL, sm=.004, lungo=1); cubo(x, y, PIANO+.004, w-.1, d-.1, .011, lana, sm=.003, lungo=1)
for x in (-1.75, 1.75): tornito(x, 3.1, PIANO, [(.2, 0), (.2, .07), (.165, .08), (.16, .1), (.16, H-PIANO-.05), (.19, H-PIANO-.03), (.19, H-PIANO)], bianco, 44); tornito(x, 3.1, PIANO, [(.206, 0), (.206, .055), (.2, .06)], nero, 44)
# il cielino di listelli sopra il passaggio, coi fili di luce in mezzo; i binari coi faretti
for k in range(21): cubo(-1.9+k*.19, 3.1, H-.16, .045, 4.7, .11, rovere, sm=.004)
for y in (1.2, 3.1, 5.0): cubo(0, y, H-.05, 3.9, .03, .045, nero, sm=.002)
for x in (-1.045, .095, 1.235): cubo(x, 3.1, H-.045, .05, 4.5, .02, led, sm=0); pannello(x, 3.1, H-.055, .08, 4.4, 34, Matrix(), '#fff0dc'); LAMPADE.append([x, H-.06, -3.1, 30])
for l in (-1, 1): cubo(l*4.05, 3.0, H-.055, .036, 5.3, .034, nero, sm=.003)
for k in range(5):
    y = .95+k*1.02
    faretto(-4.05, y, H-.2, -6.05, y+.1, 1.15, 60); faretto(4.05, y, H-.2, 6.0, y, .95, 48)
    if k in (1, 3): LAMPADE.append([-4.05, H-.2, -y, 26]); LAMPADE.append([4.05, H-.2, -y, 22])
cubo(-3.9, 4.35, H-.055, 3.3, .036, .034, nero, sm=.003); cubo(4.1, 4.3, H-.055, 3.6, .036, .034, nero, sm=.003); [faretto(-5.1+k*.8, 4.35, H-.2, -5.1+k*.8, 5.95, 1.25, 44) for k in range(4)]; [faretto(2.7+k*.95, 4.3, H-.2, 2.7+k*.95, 5.9, 1.45, 30) for k in range(4)]
faretto(-2.9, 1.35, H-.2, -2.85, 2.45, 1.2, 40); faretto(-1.95, 1.35, H-.2, -2.0, 2.45, 1.2, 40); faretto(2.6, 1.6, H-.2, 2.6, 2.65, 1.25, 30); faretto(3.7, 1.6, H-.2, 3.6, 2.65, 1.25, 30)
[faretto(x, 1.45, H-.2, x, .75, 1.1, 34, 50) for x in (-4.9, -3.75, 3.75, 4.9)]

# ───────── Gli sci: listelli, canalina coi ganci, il piede illuminato, un cartellino per paio
listelli(SX, .42, 5.72, PIANO+.1, 2.36); titolo(SX, 3.07, 2.42, 5.3, 'SCI', 'Ski · Alpin'); SX.box(3.07, .062, 1.4, 5.24, .022, .05, nero, .003)
SX.box(3.07, .16, PIANO, 5.3, .3, .15, nero, .006); SX.box(3.07, .315, PIANO+.09, 5.3, .012, .085, nero, .003); SX.box(3.07, .165, PIANO+.148, 5.24, .27, .012, gomma, .003); SX.box(3.07, .296, PIANO+.152, 5.2, .008, .006, led, 0)
for c in MERCE['sci']:
    y = -c['p'][2]
    for l in (-1, 1): SX.asse((y+l*.13, .06, 1.43), (y+l*.13, .2, 1.445), .0065, nero); SX.asse((y+l*.13, .2, 1.445), (y+l*.13, .206, 1.475), .0065, nero); tornito(*SX.p(y+l*.13, .206, 1.47), [(0, 0), (.011, .001), (.011, .016), (0, .02)], rosso, 12)
    SX.box(y, .325, PIANO+.095, .12, .004, .06, nero, .001); cartellino(SX, y, .33, PIANO+.1, c['costa'])
# ───────── Le tavole
listelli(F0, -5.62, -2.12, PIANO+.1, 2.36); titolo(F0, -3.87, 2.42, 3.5, 'TAVOLE', 'Boards · Freeride'); F0.box(-3.87, .15, .33, 3.5, .28, .16, nero, .006); F0.box(-3.87, .295, .43, 3.5, .012, .08, nero, .003); F0.box(-3.87, .155, .488, 3.44, .25, .01, gomma, .003); F0.box(-3.87, .276, .49, 3.4, .008, .006, led, 0)
for c in MERCE['tavola']: F0.box(c['p'][0], .306, .39, .12, .004, .06, nero, .001); cartellino(F0, c['p'][0], .311, .395, c['costa'])
for k in range(3): F0.box(-5.02+k*1.15, .2, PIANO, 1.1, .36, .125, rovereS, .004); F0.box(-5.02+k*1.15, .385, PIANO+.05, .22, .014, .016, nero, .003)
# ───────── I caschi: nicchie di rovere illuminate da dietro, sotto i cassetti
titolo(F0, 4.12, 2.42, 3.9, 'CASCHI', 'Helme · Sicher'); F0.box(4.12, .012, 1.07, 3.74, .024, 1.18, mat('fondoC', '#ece2cf', .9), 0)
for z in (1.1, 1.55, 2.02): F0.box(4.12, .2, z+(.025 if z > 1.2 else .035), 3.76, .38, .03, rovere, .003); F0.box(4.12, .03, z+(.06 if z < 2 else .012), 3.66, .012, .012 if z < 2 else .008, led, 0)
for k in range(7): F0.box(2.32+k*.6, .2, 1.13, .028, .38, .95, rovere, .003, 2)
for z in (1.6, 2.03): F0.box(4.12, .37, z-.005, 3.7, .01, .007, led, 0)
for c in MERCE['testa']:
    x, z = c['p'][0], c['p'][1]; tornito(x, D-.28, z-.02, [(0, 0), (.075, 0), (.075, .008), (.012, .012), (.012, .1), (.05, .13), (.045, .15), (0, .155)], nero, 20); cartellino(F0, x+.18, .395, z-.052, c['costa'], .1)
for k in range(4): F0.box(2.69+k*.95, .22, PIANO+.1, .93, .42, .74, bianco, .006); F0.box(2.69+k*.95, .22, PIANO, .93, .36, .1, nero, 0); [F0.box(2.69+k*.95, .436, PIANO+.13+j*.35, .89, .014, .33, rovere, .004) for j in (0, 1)]; [F0.box(2.69+k*.95, .452, PIANO+.41+j*.35, .3, .018, .012, nero, .003) for j in (0, 1)]
F0.box(4.12, .22, PIANO+.84, 3.84, .45, .025, pietra, .005)
# ───────── Gli scarponi: due mensole illuminate, sopra le scatole
listelli(DX, -5.45, -.42, PIANO+.1, 2.36); titolo(DX, -2.94, 2.42, 5.03, 'SCARPONI', 'Schuhe · Boots')
for z in (1.2, .66): mensola_luce(DX, -2.94, z, 4.95)
mensola_luce(DX, -2.94, 1.76, 4.95, .34)
for f, z in (('scarponi', 1.2), ('morbidi', .66)): [cartellino(DX, c['p'][2]+.24, .425, z-.045, c['costa'], .1) for c in MERCE[f]]
scat = [mat('scatola'+c, c, .75) for c in ('#22303f', '#d9d2c2', '#8f2d2a', '#2f6f8a', '#d9a63a')]
u = -5.3; k = 0
while u < -.6:
    w = R0.uniform(.3, .36); n = R0.choice((1, 2, 2)); m = scat[k*2 % 5]
    for j in range(n): DX.box(u+w/2, .17, 1.762+j*.125, w-.012, .24, .12, m, .004); DX.box(u+w/2, .17, 1.762+j*.125+.09, w-.006, .246, .032, m, .003); DX.box(u+w/2, .292, 1.79+j*.125, .11, .002, .045, carta, 0); DX.scritta('LAMINA', u+w/2, .294, 1.812+j*.125, .02, testo, 'c', .0006)
    u += w+R0.choice((.01, .01, .22)); k += 1

# ───────── L'isola delle racchette e, dietro, i guanti; l'isola degli occhiali con lo specchio
I = Parete(-2.35, 2.55, 0); I.box(0, 0, PIANO, 2.34, .62, .1, nero, .008); I.box(0, 0, PIANO+.1, 2.36, .64, .03, rovere, .005); [I.box(l*1.13, 0, PIANO+.13, .05, .06, 1.72, nero, .004, 2) for l in (-1, 1)]; I.box(0, 0, PIANO+.17, 2.2, .03, 1.62, rovere, .003, 0); I.box(0, 0, PIANO+1.85, 2.36, .1, .05, nero, .005)
I.box(0, .05, 1.92, 2.3, .03, .16, blu, .004); I.scritta('RACCHETTE', 0, .068, 2.0, .085, giallo, 'c', .008); I.box(0, .07, 1.655, 2.16, .05, .022, nero, .004); I.box(0, .09, 1.63, 2.1, .006, .006, led, 0)
for c in MERCE['racchette']: cartellino(I, c['p'][0]+2.35, .325, PIANO+.112, c['costa'], .1); [I.asse((c['p'][0]+2.35+l*.055, .06, 1.6), (c['p'][0]+2.35+l*.055, .17, 1.6), .005, nero) for l in (-1.7, 1.7)]
B = Parete(-2.35, 2.55, pi); B.box(0, .05, 1.92, 2.3, .03, .16, blu, .004); B.scritta('GUANTI', 0, .068, 2.0, .085, giallo, 'c', .008)
def guanto(P, u, z, m, m2):
    for l in (-1, 1):
        def pezzo(a, b, r, mm, sch=.55): # un salsicciotto schiacciato
            a, b = Vector(a), Vector(b); L = (b-a).length; o = tornito(0, 0, 0, [(0, -r*.8), (r*.6, -r*.55), (r, 0), (r*1.04, L*.5), (r*.95, L), (r*.6, L+r*.55), (0, L+r*.8)], mm, 12); o.matrix_world = Matrix.Translation(P.p(a.x, a.y, a.z)) @ Matrix.Rotation(P.g, 4, 'Z') @ (b-a).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, sch, 1, 1))
        x = u+l*.062; v = .075; pezzo((x, v, z-.05), (x, v, z-.13), .042, m); pezzo((x, v, z-.005), (x, v, z-.04), .036, m2, .7); [pezzo((x-.028+k*.019, v, z-.16), (x-.03+k*.02, v+.012, z-.225+abs(k-1.4)*.01), .0115, m, .9) for k in range(4)]; pezzo((x+l*.034, v+.01, z-.09), (x+l*.056, v+.02, z-.145), .013, m, .9)
    P.asse((u, .02, z+.03), (u, .1, z+.035), .005, nero)
tinte = [('guantoN', '#23262b'), ('guantoR', '#a32f2a'), ('guantoB', '#2c5c8c'), ('guantoG', '#d99b2b'), ('guantoV', '#3d6b4d')]
for j, z in enumerate((1.68, 1.27, .86)): [guanto(B, -.9+k*.3, z, mat(*tinte[(k+j*2) % 5], .8), mat(*tinte[0 if (k+j) % 5 else 1], .8)) for k in range(7)]
O = Parete(3.12, 2.75, 0); O.box(0, 0, PIANO, 2.36, .56, .08, nero, .004); O.box(0, 0, PIANO+.08, 2.4, .6, .76, bianco, .01); [O.box(-.9+k*.6, .306, PIANO+.12, .58, .014, .68, rovere, .004, 2) for k in range(4)]; [O.box(-.9+k*.6, .322, PIANO+.68, .16, .016, .012, nero, .003) for k in range(4)]
O.box(0, .02, PIANO+.84, 2.46, .68, .03, pietra, .006); O.box(0, -.03, 1.06, 2.4, .04, .84, fondo, .003); O.box(0, -.02, 1.9, 2.44, .1, .05, nero, .005); O.box(0, .02, 1.72, 2.36, .03, .17, blu, .004); O.scritta('OCCHIALI', 0, .038, 1.805, .09, giallo, 'c', .008); O.box(0, .035, 1.7, 2.3, .008, .008, led, 0)
for z in (1.425, 1.125): O.box(0, .11, z-.012, 2.34, .24, .014, vetroB, .001); O.box(0, .232, z-.016, 2.34, .008, .022, nero, .001); O.box(0, 0, z-.02, 2.3, .012, .008, led, 0)
for c in MERCE['occhiali']: cartellino(O, c['p'][0]-3.12, .238, c['p'][1]-.108, c['costa'], .085)
S2 = Parete(3.12, 2.75, pi); S2.box(0, .035, 1.1, 2.3, .016, .74, specchio, .003); S2.box(0, .03, 1.08, 2.36, .014, .78, nero, .003)

# ───────── Il banco, chi ci sta dietro, il laboratorio
K = Parete(0, 4.35, 0); K.box(0, 0, PIANO, 2.42, .5, .1, nero, .003); K.box(0, .262, PIANO+.03, 2.3, .006, .01, led, 0); K.box(0, 0, PIANO+.1, 2.5, .58, .72, rovereS, .004)
for k in range(42): K.box(-1.23+k*.06, .285, PIANO+.11, .055, .05, .7, rovere, .022, 2)
[K.box(l*1.245, -.24+k*.06, PIANO+.11, .05, .055, .7, rovere, .022, 2) for l in (-1, 1) for k in range(9)]
K.box(0, .02, PIANO+.82, 2.66, .74, .045, pietra, .008); K.scritta('LAMINA', 0, .318, .62, .24, ott, 'c', .018)
T = PIANO+.865; K.box(-.72, -.08, T, .2, .16, .012, nero, .004); K.box(-.72, -.1, T+.01, .03, .02, .13, nero, .004); K.box(-.72, -.07, T+.1, .34, .016, .225, nero, .006, 0); K.box(-.72, -.079, T+.112, .315, .002, .2, mat('schermo', '#4f9bd6', .3, em=.9), 0); K.box(-.33, .1, T, .08, .15, .02, nero, .006, giro=.3); K.box(-.33, .1, T+.02, .064, .06, .004, mat('schermoP', '#cfe8ff', .3, em=.8), .001, giro=.3)
for k in range(4):
    for j in range(2): K.box(.55+k*.085, .18-j*.1, T, .075, .085, .035+.035*(k % 2), [rosso, giallo, laguna, blu][(k+j) % 4], .004) # le paraffine
K.box(.68, .13, T-.001, .4, .24, .008, rovereS, .002); tornito(*K.p(1.08, .12, T), [(0, 0), (.045, 0), (.046, .01), (.02, .016), (.02, .02), (.042, .03), (.036, .055), (.012, .066), (.008, .078), (0, .08)], ott, 26); tornito(*K.p(.1, .02, T), [(0, 0), (.04, 0), (.043, .1), (.038, .1), (.036, .01), (0, .008)], blu, 22); [asse(K.p(.1+.012*math.cos(a), .02+.012*math.sin(a), T+.01), K.p(.1+.036*math.cos(a), .02+.036*math.sin(a), T+.16), .0035, m) for a, m in ((.3, rosso), (2.1, giallo), (4.2, testo))]; K.box(.12, .22, T, .21, .148, .004, carta, .001, giro=-.2)
for x in (-.75, 0, .75): asse((x, 4.3, H-.16), (x, 4.3, 2.18), .003, nero); tornito(x, 4.3, 2.03, [(.0, .15), (.02, .15), (.03, .13), (.09, .1), (.125, .04), (.13, 0), (.124, 0), (.118, .038), (.084, .092), (.02, .12)], blu, 34); tornito(x, 4.3, 2.045, [(0, 0), (.03, .012), (.034, .035), (.02, .06), (0, .07)], ledF, 16); luce(x, 4.3, 2.04, .05, 9, '#ffdcae')
# a sinistra gli scaffali delle scatole, a destra la macchina per le lamine sotto il pannello degli attrezzi
L = Parete(-1.05, D, 0); [L.box(x, .19, PIANO, .025, .36, 2.2, nero, .002, 2) for x in (-.93, 0, .93)]
for j in range(6):
    z = PIANO+.08+j*.41; L.box(0, .19, z, 1.86, .36, .025, rovere, .003, 0)
    if j == 5: break
    for s in (-1, 1):
        u = s*.465-.43
        while u < s*.465+.18: w = R0.uniform(.2, .3); h = R0.uniform(.11, .15); n = R0.choice((1, 2, 2)); m = R0.choice(scat); [(L.box(u+w/2, .2, z+.027+i*h, w-.01, .28, h-.004, m, .004), L.box(u+w/2, .343, z+.05+i*h, .09, .002, .045, carta, 0)) for i in range(n)]; u += w+.012
F0.box(1.05, .012, 1.25, 1.9, .024, 1.1, mat('forato', '#d5d2ca', .6), .003); [tornito(0, 0, 0, [(0, 0), (.006, 0)], fondo, 8).__setattr__('matrix_world', Matrix.Translation(F0.p(.2+i*.1, .0255, 1.32+j*.1)) @ Matrix.Rotation(pi/2, 4, 'X')) for i in range(18) for j in range(10)]
for i, (u, h, m) in enumerate(((.3, .24, rosso), (.42, .2, giallo), (.53, .26, blu), (.64, .22, rosso))): F0.asse((u, .05, 1.92), (u, .05, 1.92-h*.45), .013, m); F0.asse((u, .05, 1.92-h*.45), (u, .05, 1.92-h), .005, acc)   # cacciaviti
for i, u in enumerate((.82, .96, 1.12)): F0.box(u, .045, 1.62, .03+.01*i, .02, .3, [nero, rovereS, acc][i], .004, 2); F0.box(u, .055, 1.6, .06+.02*i, .035, .05, [acc, nero, rosso][i], .006)   # lime e morsetti
F0.box(1.5, .06, 1.7, .34, .09, .16, nero, .01); F0.box(1.5, .11, 1.68, .36, .05, .02, acc, .004); F0.box(1.5, .06, 1.86, .1, .03, .06, rosso, .01)   # il ferro da sciolina
F0.scritta('LABORATORIO', 1.05, .026, 2.27, .075, blu, 'c', .006)
Q = Parete(1.12, 5.62, 0); Q.box(0, 0, PIANO, 1.46, .56, .1, nero, .006); Q.box(0, 0, PIANO+.1, 1.5, .6, .66, laguna, .03); Q.box(0, .02, PIANO+.76, 1.56, .68, .045, acc, .01); Q.box(-.46, -.08, PIANO+.8, .46, .4, .34, verdeM, .03); Q.box(.42, -.08, PIANO+.8, .38, .4, .28, laguna, .03)
for x, r in ((-.46, .13), (.42, .1)): o = tornito(0, 0, 0, [(0, -.05), (r*.96, -.05), (r, -.04), (r, .04), (r*.96, .05), (r*.3, .05), (r*.28, .06), (0, .06)], gomma if r > .11 else acc, 36); o.matrix_world = Matrix.Translation(Q.p(x, .14, PIANO+.93)) @ Matrix.Rotation(pi/2, 4, 'X')
Q.box(-.02, .06, PIANO+.86, .34, .1, .018, acc, .003); [Q.asse((x, .06, PIANO+.8), (x, .06, PIANO+.86), .012, acc) for x in (-.13, .1)]; Q.box(-.46, .125, PIANO+1.02, .2, .008, .08, nero, .004); [tornito(0, 0, 0, [(0, 0), (.013, 0), (.012, .012), (0, .013)], m, 14).__setattr__('matrix_world', Matrix.Translation(Q.p(-.52+k*.045, .13, PIANO+1.06)) @ Matrix.Rotation(pi/2, 4, 'X')) for k, m in enumerate((verdeM, giallo, rosso))]; Q.scritta('LAMINA 4', .1, .302, PIANO+.52, .12, carta, 'c', .004); [Q.box(.55, .302, PIANO+.24+k*.04, .24, .004, .016, nero, 0) for k in range(6)]; Q.box(-.55, .304, PIANO+.3, .22, .006, .16, nero, .004)
faretto(.7, 4.75, H-.2, .9, 5.6, 1.2, 34); faretto(1.6, 4.75, H-.2, 1.5, 5.6, 1.2, 30); faretto(-1.05, 4.75, H-.2, -1.05, 5.9, 1.3, 30)

# ───────── La panca per provare, lo specchio grande, il metro per i piedi
cubo(4.35, 3.7, PIANO, .4, 1.5, .1, nero, sm=.004); cubo(4.35, 3.7, PIANO+.1, .46, 1.7, .2, rovere, sm=.008); [cubo(4.35, 3.7-.57+k*.57, PIANO+.3, .48, .56, .12, cuoio, sm=.035) for k in range(3)]; [tornito(4.35+a*.12, 3.7-.57+k*.57+b*.14, PIANO+.417, [(0, .004), (.009, .002), (.012, -.003)], mat('cuoioS', '#5e301b', .6), 10) for k in range(3) for a in (-1, 1) for b in (-1, 1)]
cubo(4.98, 2.9, PIANO+.011, .13, .34, .012, acc, sm=.004); cubo(4.98, 3.045, PIANO+.02, .13, .03, .05, nero, sm=.004); [cubo(4.98, 2.76+k*.03, PIANO+.0225, .05 if k % 2 else .08, .003, .001, testo, sm=0) for k in range(9)]
G = Parete(1.95, MURO, pi); G.box(0, .03, PIANO+.1, .82, .04, 2.02, rovere, .006, 2); G.box(0, .052, PIANO+.15, .73, .006, 1.92, specchio, .001)
# ───────── In parete, fra la porta e la vetrina: il manifesto delle cime
A2 = Parete(-1.95, MURO, pi); A2.box(0, .02, .95, .98, .03, 1.38, nero, .004)
def tinta_(h): return mat('manif'+h, h, .85)
A2.poli([(-.46, .98), (.46, .98), (.46, 2.3), (-.46, 2.3)], .037, tinta_('#f0c48a'))
for col, v, P in (('#e8975e', .038, [(-.46, 1.5), (-.3, 1.72), (-.17, 1.6), (.05, 1.95), (.2, 1.74), (.33, 1.85), (.46, 1.62)]), ('#7f8fb5', .039, [(-.46, 1.62), (-.28, 1.45), (-.1, 1.7), (.12, 1.42), (.3, 1.6), (.46, 1.4)]), ('#2f4a7c', .040, [(-.46, 1.3), (-.2, 1.42), (.08, 1.22), (.46, 1.36)]), ('#f7f5ef', .041, [(-.46, 1.2), (-.1, 1.26), (.2, 1.1), (.46, 1.18)])): A2.poli([(-.46, .98), (.46, .98)]+P[::-1], v, tinta_(col))
o = tornito(0, 0, 0, [(0, 0), (.09, 0)], tinta_('#f7f5ef'), 30); o.matrix_world = Matrix.Translation(A2.p(-.2, .0375, 2.08)) @ Matrix.Rotation(pi, 4, 'Z') @ Matrix.Rotation(pi/2, 4, 'X'); A2.scritta('PRIMA NEVE', 0, .042, 1.06, .085, blu, 'c', .001)

# ───────── Le vetrine: pedane, manichini col piumino, sci di traverso, neve finta
def piumino(x, y, z, giro, col, col2, asta=True):
    """Un piumino a cannelloni sul busto: ogni cannellone è gonfio da sé, le maniche scendono piegate, il colletto sta su, la lampo davanti."""
    T0 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z'); m, m2 = mat('piuma'+col, col, .5), mat('piuma'+col2, col2, .5)
    def tubo(centro, raggi, L, n, mm, giri=26, gonfia=.018, da=0):
        V, N = [], 8
        for k in range(n*N+1):
            t = k/(n*N); b = abs(math.sin(math.pi*k/N))**.5*gonfia; rx, ry = raggi(t)
            for i in range(giri): a = 2*math.pi*i/giri; piega = 1+.035*math.sin(a*9+k*.7+da)*b/gonfia; V.append(centro(t) @ Vector(((rx+b)*piega*math.cos(a), (ry+b)*piega*math.sin(a), 0)))
        me = bpy.data.meshes.new('p'); me.from_pydata(V, [], [(k*giri+i, k*giri+(i+1) % giri, (k+1)*giri+(i+1) % giri, (k+1)*giri+i) for k in range(n*N) for i in range(giri)]); ogg('p', me, mm, True).matrix_world = T0
    spalla = lambda t: .205-.02*math.sin(t*2.4)-.115*max(0, (t-.82)/.18)**1.6
    tubo(lambda t: Matrix.Translation((0, 0, .02+.62*t)), lambda t: (spalla(t), .125+.012*math.sin(t*3)-.045*max(0, (t-.82)/.18)**1.5), .62, 8, m); tubo(lambda t: Matrix.Translation((0, 0, .635+.085*t)), lambda t: (.083-.006*t, .078-.006*t), .1, 1, m2, 22, .014)
    for l in (-1, 1):
        P = [Vector((l*.19, 0, .575)), Vector((l*.275, .015, .35)), Vector((l*.268, -.07, .12))]
        def cen(t, l=l, P=P):
            a, b, c = P; p = a*(1-t)**2+b*2*t*(1-t)+c*t*t; d = ((b-a)*(1-t)+(c-b)*t).normalized(); return Matrix.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        tubo(cen, lambda t: (.068-.016*t, .066-.016*t), .5, 7, m2 if l > 0 else m, 18, .014, l); o = tornito(0, 0, 0, [(.045, 0), (.05, .005), (.05, .035), (.04, .04), (0, .04)], gomma, 16); o.matrix_world = T0 @ cen(1)
    for k in range(2): o = cubo(0, 0, 0, .006, .006, .62, acc if k else testo, sm=.001); o.matrix_world = T0 @ Matrix.Translation((.004*k, -.158, .35))
    o = tornito(0, 0, 0, [(0, .0), (.045, .0), (.05, .02), (.052, .05), (.03, .09), (0, .1)], rovere, 24); o.matrix_world = T0 @ Matrix.Translation((0, 0, .7))
    if asta: o = tornito(0, 0, 0, [(0, 0), (.15, 0), (.15, .008), (.014, .014), (.014, z-PIANO-.3+.1), (0, z-PIANO-.3+.1)], nero, 26); o.matrix_world = Matrix.Translation((x, y, PIANO+.29))
for l in (-1, 1): cubo(l*4.35-l*.05, .68, PIANO, 2.9, .72, .28, bianco, sm=.01); cubo(l*4.35-l*.05, .68, PIANO+.28, 2.94, .76, .02, rovere, sm=.004)
for x, g, a, b in ((-5.0, .25, '#c8452f', '#26364a'), (-3.75, -.2, '#e0a92e', '#2a2d33'), (3.7, .2, '#2d7f8d', '#1f3140'), (4.95, -.25, '#f0eee6', '#8c2f2b')): piumino(x, .72, 1.02, g, a, b)
neve = mat('neveF', '#f4f7fb', .85, tipo='intonaco', col2='#e6ecf4')
for x, y, r, h in ((-4.35, .55, .3, .09), (-5.55, .62, .2, .06), (-3.1, .8, .22, .07), (4.3, .56, .32, .1), (5.45, .7, .18, .06), (3.05, .75, .2, .07)): tornito(x, y, PIANO+.3, [(r*math.cos(a), h*math.sin(a)) for a in np.linspace(0, pi/2, 8)], neve, 26)
for x in (-4.38, 4.32): P = Parete(x, .5, 0); P.box(0, .06, PIANO+.36, .44, .03, .24, blu, .004); P.scritta('STAGIONE NUOVA', 0, .076, PIANO+.52, .043, carta, 'n', .003); P.scritta('Neue Saison', 0, .076, PIANO+.45, .034, giallo, 'n', .003)
for g in (pi,): # le stesse targhe lette dalla strada
    for x in (-4.38, 4.32): P = Parete(x, .43, 0); P.scritta('STAGIONE NUOVA', 0, .005, PIANO+.52, .05, carta, 'c', .003)

# ───────── Le ombre della merce: sagome che non finiscono nel file
def ombra(p, giro, w, d, h, z=0):
    o = cubo(p[0], -p[2], p[1]+z, w, d, h, mat('manichino', '#8a8078', .8), giro, .01); o.name = 'manichino'
for c in MERCE['sci']: [ombra((c['p'][0], c['p'][1], c['p'][2]+l*.082), pi/2, .1, .03, 1.7) for l in (-1, 1)]
for c in MERCE['tavola']: ombra(c['p'], 0, .28, .05, 1.5)
for c in MERCE['racchette']: [ombra((c['p'][0]+l*.055, .5, c['p'][2]), 0, .02, .02, 1.1) for l in (-1, 1)]
for f, w, d, h in (('testa', .22, .27, .22), ('occhiali', .17, .1, .09)): [ombra(c['p'], 0, w, d, h) for c in MERCE[f]]
for f in ('scarponi', 'morbidi'): [ombra((c['p'][0], c['p'][1], c['p'][2]+l*.085), 0, .3, .1, .3) for c in MERCE[f] for l in (-1, 1)]
POSTI.append(dict(n=0, posa=6, x=0, z=-2.2, giro=0)); POSTI.append(dict(n=0, posa=6, x=-4.6, z=-3, giro=0)); POSTI.append(dict(n=0, posa=6, x=4.9, z=-2, giro=0)); POSTI.append(dict(n=0, posa=6, x=.35, z=-5.05, giro=0))

# ───────── Il finale di stubn.py, con le misure di qui
_f = _t[_b:]
_f = _f.replace("elif n.startswith(('pav',)): cl = 11", "elif n == 'gres': cl = 12\n    elif n == 'specchio': cl = 13\n    elif n.startswith(('led', 'schermo')): cl = 14")
_f = _f.replace("    d = max(o.dimensions)\n", "    d = max(o.dimensions)\n    if n.startswith(('testo', 'carta', 'giallo', 'led', 'manif', 'ott', 'schermo', 'fondoN')) or o.name.startswith('s') and d < 1: return .4\n    if n == 'gres': return .085\n    if n in ('muro', 'soffitto') and d > 1.5: return .1\n    if n in ('rovere', 'rovereS', 'ferroN', 'blu', 'gomma', 'fondoC', 'forato'): return .14 if d > .6 else .3\n    if n.startswith(('piuma', 'scatola', 'guanto')): return .2\n    return .12\n")
_f = _f.replace("f'stubn-{QUALE}.bin'", "'negozio.bin'").replace("n == 'pav'", "n == 'gres'")
_f = _f.replace('S.cycles.samples = 48', 'S.cycles.samples = 20').replace('= 1200, 800', '= 960, 640')
exec(compile(_f, 'finale', 'exec'), globals())
