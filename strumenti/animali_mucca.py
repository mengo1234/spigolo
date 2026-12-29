"""La mucca dei Krampus: una razza di montagna inventata, grigia e marrone, sui seicento chili e 1,38 m al garrese.
Le altre bestie condividono i muscoli di animali_anatomia.py; qui ogni osso e ogni fascio è messo a mano, dritto da un capo all'altro
(un tubo che piega più stretto della sua larghezza fa una lama sulla pelle). Più occhi, corna, unghioni, ciuffi di pelo, targhetta e campanaccio.
z avanti, y in alto, x di lato: si scolpisce solo x > 0."""
import numpy as np
from animali import Scultura, A3, liscio, mescola, nuvole, curva, nastro_tubo, sfera, specchio, orecchio, pesi, semplifica
from animali_forme import ossa, segmenti, verso as verso_comune, srgb, base, naso, corno_colore, macchia
L = lambda a, b, t: A3(a) + (A3(b) - A3(a)) * t
def uno(v): v = A3(v); return v / (np.linalg.norm(v) + 1e-9)
AV = (0, 0, 1)

# ───────── Il corpo
def scolpisci(S):
    s = Scultura(); d = A3(S['fianchi']); S['dorso'] = [tuple(v[:4]) for v in d]; n = A3(S['colloN']); S['collo'] = [(v[0], v[1], (v[3] + v[4]) / 2, v[2]) for v in n]
    T = S['testa']; a = np.radians(T['giu']); av, su = np.array([0, -np.sin(a), np.cos(a)]), np.array([0, np.cos(a), np.sin(a)]); o = np.array([0, T['nuca'][1], T['nuca'][0]]); H = lambda q, h, x=0: o + av * q + su * h + np.array([x, 0, 0])
    J = S['ossa'](S, H); S['_s'] = s; P, T_ = s.palla, s.tubo
    c = d[:, 2] + (d[:, 1] - d[:, 2]) * d[:, 4]; T_(np.column_stack([0 * c, c, d[:, 0], d[:, 3], d[:, 1] - c, c - d[:, 2], d[:, 5], d[:, 6]]), .05, 'tronco')
    T_(np.column_stack([0 * n[:, 0], n[:, 1], n[:, 0], n[:, 2:]]), .13, 'collo')
    # ── la schiena: spina, punta dell'anca, reni che sporgono sul fianco vuoto, ischio, attacco della coda
    P((.205, 1.318, -.335), (.045, .032, .060), .060, 'tronco', asse=(-.35, .10, 1)); P((.140, 1.325, -.17), (.060, .030, .17), .07, 'tronco', asse=(.05, -.03, 1))
    P((.100, 1.262, -.785), (.038, .040, .045), .055, 'tronco'); P((0, 1.372, -.700), (.055, .040, .12), .06, 'tronco')
    P((.330, 1.175, -.235), (.050, .125, .100), .100, 'tronco', asse=(0, .35, 1), meno=True) # la fossa del fianco
    P((.175, 1.330, -.560), (.09, .05, .16), .08, 'tronco', asse=(0, .12, 1))
    # ── costato: quattro coste appena accennate
    for i in range(4):
        z = .060 - .092 * i; y0, y1 = 1.12 - .01 * i, .80 + .025 * i; X = [L((0, y0, z), (0, y1, z - .055), t) for t in (0, .33, .66, 1)]; x = s.fianco([q[2] for q in X], [q[1] for q in X])
        T_([[x[j] - (.0260, .0185, .0180, .0260)[j], X[j][1], X[j][2], .016, .030] for j in range(4)], .045, 'tronco')
    # ── spalla: scapola con la spina, punta della spalla, tricipite, petto
    T_([[.128, 1.270, .425, .052, .100], [.196, 1.020, .575, .055, .105]], .09, 'Am'); T_([[.186, 1.230, .430, .015, .016], [.243, 1.010, .600, .015, .016]], .045, 'Am')
    P((.198, .945, .672), (.062, .080, .072), .075, 'Am'); T_([[.178, 1.080, .375, .055, .085], [.192, .800, .455, .052, .078]], .08, 'Am'); T_([[.200, .945, .640, .060, .085], [.184, .775, .520, .056, .080]], .07, 'Am')
    P((.182, .752, .418), (.030, .045, .032), .035, 'Am') # il gomito
    P((.088, .800, .690), (.085, .130, .100), .09, 'tronco'); P((0, .690, .640), (.075, .075, .15), .08, 'tronco')
    # ── giogaia: una piega che scende dalla gola al petto e fa le onde
    T_([[0, y, z - .05, x, r] for x, y, z, r in ((.012, 1.110, 1.120, .030), (.013, 1.005, 1.000, .050), (.016, .885, .895, .060), (.022, .770, .800, .062), (.034, .690, .710, .055), (.045, .640, .600, .040))], .050, 'collo')
    # ── anteriore
    no, pu = J['piedeAS'], J['puntaAS']
    T_([[.183, .765, .500, .060, .088], [.172, .610, .512, .046, .062]], .05, 'A', su=AV); T_([[.175, .640, .510, .046, .062], [.160, .455, .512, .039, .043]], .04, 'A', su=AV); P((.186, .690, .548), (.042, .095, .036), .05, 'A') # l'estensore, davanti
    T_([[.158, .462, .512, .046, .044, .042, 2.9, 2.6], [.154, .372, .508, .041, .040, .038, 2.9, 2.6]], .032, 'A', su=AV); P((.155, .420, .462), (.020, .036, .018), .022, 'A') # il ginocchio squadrato, l'osso dietro
    T_([[.153, .372, .506, .032, .033], [.150, .190, .500, .030, .031]], .030, 'A', su=AV); T_([[.153, .355, .474, .015, .013], [.150, .185, .466, .016, .014]], .014, 'A', su=AV) # stinco e tendine
    nodello(s, no, pu, .043, 'A')
    # ── posteriore: natica, coscia, grassella davanti alla linea del ventre, gamba che va indietro, calcagno
    T_([[.125, 1.215, -.725, .080, .080], [.165, .960, -.690, .082, .092]], .08, 'Pm'); T_([[.168, .985, -.688, .080, .092], [.178, .765, -.610, .062, .088]], .08, 'Pm')
    P((.172, 1.090, -.520), (.115, .210, .180), .10, 'Pm'); T_([[.195, 1.060, -.430, .078, .125], [.208, .830, -.385, .066, .098]], .09, 'Pm'); P((.212, .792, -.318), (.040, .052, .042), .055, 'Pm') # la rotula
    P((.200, .835, -.250), (.030, .085, .110), .09, 'tronco', asse=(0, .25, 1)); P((.110, .860, -.560), (.070, .160, .130), .08, 'Pm') # la piega del fianco; l'interno della coscia
    T_([[.204, .810, -.430, .068, .110], [.182, .680, -.560, .052, .078]], .07, 'P', su=AV); T_([[.186, .700, -.545, .052, .078], [.160, .555, -.680, .036, .046]], .045, 'P', su=AV)
    k = S['_calcagno'] = A3((.156, .575, -.772)); T_([[.176, .745, -.665, .026, .034], [*L((.176, .745, -.665), k, .96), .0185, .020]], .040, 'P', su=AV); T_([[.170, .690, -.635, .016, .050], [.158, .580, -.728, .018, .042]], .030, 'P', su=AV) # tendine d'Achille e la pelle tesa davanti
    P(k, (.023, .028, .024), .020, 'P'); T_([[.157, .570, -.752, .024, .028], [.152, .455, -.712, .025, .026]], .024, 'P', su=AV); T_([[.156, .560, -.698, .041, .044, .044, 2.7, 2.4], [.151, .440, -.676, .037, .036, .036, 2.7, 2.4]], .028, 'P', su=AV) # il garretto
    T_([[.150, .450, -.674, .029, .035], [.145, .195, -.655, .028, .034]], .026, 'P', su=AV); T_([[.150, .440, -.714, .015, .014], [.145, .190, -.694, .016, .015]], .014, 'P', su=AV)
    nodello(s, J['piedePS'], J['puntaPS'], .042, 'P')
    # ── mammella, capezzoli, le vene
    P((.064, .705, -.515), (.100, .130, .155), .07, 'tronco'); P((.058, .645, -.420), (.088, .095, .140), .05, 'tronco'); P((.050, .860, -.655), (.060, .120, .060), .06, 'tronco'); P((.045, .670, -.270), (.060, .045, .130), .07, 'tronco')
    for x, z in ((.080, -.365), (.070, -.525)): T_([[x, .585, z, .0175, .0175], [x * 1.06, .505, z + .006, .0120, .0120]], .018, 'tronco')
    V = [(.105, .665, -.250), (.135, .640, -.150), (.128, .618, -.060), (.150, .610, .030), (.138, .612, .120)]; T_([[x, y - .010, z, .008, .008] for x, y, z in V], .016, 'tronco')
    V = [(.132, .745, -.400), (.142, .700, -.440), (.126, .650, -.415), (.128, .610, -.450)]; T_([[x + .012, y, z, .006, .006] for x, y, z in V], .012, 'tronco')
    # ── coda: solo la parte di carne; i peli del fiocco sono peli
    cd = A3(S['coda']); T_(np.column_stack([0 * cd[:, 0], cd[:, 1], cd[:, 0], cd[:, 2:]]), .028, 'coda', su=(0, 1, -1))
    testa(s, S, H, av, su); return s, J, H, av, su

def nodello(s, no, pu, r, t):
    """Nodello e pastorale: due dita già separate, inclinate in avanti; gli unghioni sono maglie loro."""
    x, y, z = no; s.palla((x, y + .006, z), (r, .050, r * .98), .026, t); s.palla((x, y - .004, z - r * .72), (r * .72, .026, .018), .018, t)
    for l in (-1, 1): s.tubo([[x + l * .017, y - .012, z + .006, .026, .032], [pu[0] + l * .026, .086, pu[2] - .074, .025, .031]], .010, t + 'p', su=AV)
    s.palla((pu[0], .066, pu[2] - .108), (.034, .024, .022), .014, t + 'p') # il tallone

LATI = 40
def quadro(S, av):
    """Le due direzioni sulla palpebra: verso il muso e verso l'alto, un po' obliqua."""
    g = S['_occhio'][1]; la = uno(av - g * (av @ g)); up = np.cross(g, la); up = up if up[1] > 0 else -up; o = S['testa']['obliquo']; return la * np.cos(o) - up * np.sin(o), up * np.cos(o) + la * np.sin(o)
def orlo(a, q):
    """L'apertura a mandorla, q volte più grande; allargandosi diventa tonda come l'orbita."""
    y = np.sin(a); return np.cos(a) * .98 * q, (np.where(y > 0, .57, .47) + .40 * np.clip((q - 1.1) / 1.0, 0, 1)) * np.sign(y) * np.abs(y) ** .9 * q

def testa(s, S, H, av, su):
    T = S['testa']; t = A3(T['profilo']); c = t[:, 2] + (t[:, 1] - t[:, 2]) * .5; X = np.array([H(q, h) for q, h in zip(t[:, 0], c)]); s.tubo(np.column_stack([X, t[:, 3], t[:, 1] - c, c - t[:, 2], t[:, 4:]]), .05, 'testa', su=su)
    B = lambda q, h, x, r, k, di=0., giu=0.: s.palla(H(q, h, x), r, k, 'testa', asse=av + A3((di, 0, 0)) + su * giu)
    def fascia(R, k, meno=False): s.tubo([[*H(q, h, x), rx, ry] for q, h, x, rx, ry in R], k, 'testa', n=3, meno=meno)
    B(.000, .046, 0, (.085, .024, .050), .040) # la cresta fra le corna
    B(.175, -.112, .078, (.036, .078, .098), .050, giu=-.10); B(.105, -.120, .078, (.030, .072, .050), .050) # il massetere e l'angolo della mascella
    B(.290, -.098, .058, (.028, .040, .080), .045) # la guancia
    B(.185, .008, .094, (.040, .052, .058), .040); fascia([(.130, .040, .094, .015, .012), (.175, .049, .101, .017, .013), (.222, .034, .094, .014, .011)], .030) # l'orbita e l'arcata sopra
    fascia([(.225, -.018, .094, .016, .016), (.290, -.034, .080, .014, .014), (.350, -.044, .070, .010, .010)], .034) # l'osso sotto l'occhio, che si perde nella guancia
    fascia([(.300, .026, .030, .024, .012), (.430, .012, .036, .024, .012)], .030) # la canna del naso, piatta sopra
    B(.515, -.030, .046, (.040, .046, .036), .032); B(.530, -.078, .030, (.044, .030, .026), .026); B(.478, -.128, 0, (.052, .024, .048), .026) # narice, labbro di sopra, mento
    fuori = lambda q, h, m=.20: (lambda t: (lambda e: t[np.argmax(e > 0)] if (e > 0).any() else 0.)(s.distanza(H(q, h) + A3([1., 0, 0]) * t[:, None])[0]))(np.linspace(0, m, 500))
    q, h, r = T['occhio']; g = uno(T['sguardo']); x = fuori(q, h); c = H(q, h, x) - g * r * .62; S['_occhio'] = (c, g, r); la, up = quadro(S, av); E = np.arange(LATI) * 2 * np.pi / LATI # la pelle attorno all'occhio com'è prima di scavarlo: le palpebre ci si posano sopra
    def pelle(q): x, y = orlo(E, q); b = c + (la * x[:, None] + up * y[:, None]) * r; t = np.linspace(1.6, -2.4, 240) * r; e = s.distanza((b[:, None] + g * t[None, :, None]).reshape(-1, 3))[0].reshape(LATI, -1); return np.where((e < 0).any(1), t[np.argmax(e < 0, 1)], -1.2 * r) / r
    S['_pelle'] = {q: pelle(q) for q in (1.20, 1.45, 1.80, 2.20)}; s.palla(c + g * r * .55, (r * 1.10,) * 3, r * .30, 'testa', asse=g, meno=True)
    # la narice: una virgola che si apre in avanti e di lato e gira all'indietro
    N = [(.550, -.044, .0150), (.537, -.024, .0150), (.517, -.015, .0105), (.498, -.024, .0060)]; W = [[*(H(q, h, fuori(q, h)) + A3((.002, 0, 0))), r, r] for q, h, r in N]; S['_narice'] = [(A3(w[:3]), w[3]) for w in W] + [(H(.560, -.040, .050), .018)]; s.tubo(W, .009, 'testa', n=3, meno=True); s.palla(H(.560, -.040, .050), (.016, .020, .022), .010, 'testa', asse=av + A3((.4, 0, 0)), meno=True)
    s.tubo([[*H(q, h, fuori(q, h)), r, r * .6] for q, h, r in T['labbra'][0]], .006, 'testa', n=3, meno=True)

# ───────── I pezzi aggiunti
def due(V, F, osso, mat, d):
    o = (osso[:-1] + 'D') if osso[-1] == 'S' else osso; V2, F2 = specchio(V, F); return [((V, F), osso, mat, d), ((V2, F2), o, mat, A3(d) * [-1, 1, 1])]
def occhio(S, H, av):
    """Il bulbo grande e scuro, palpebre spesse che gli girano sopra e sotto, ciglia lunghe sulla palpebra alta."""
    c, g, r = S['_occhio']; V, F = sfera(c, r, 16); out = due(V, F, 'testa', 4, g); la, up = quadro(S, av); n = LATI; V, M = [], []; Q = S['_pelle']
    for q, rr, k, mat in ((.93, .97, 0, 9), (.95, 1.09, 0, 9), (1.02, 1.17, 0, 9), (1.12, 1.215, 0, 9), (1.20, 1.21, .25, 0), (1.45, 1.10, .72, 0), (1.80, .9, .97, 0), (2.20, .9, 1, 0), (2.21, .5, 1, 0)):
        for i in range(n):
            a = 2 * np.pi * i / n; x, y = orlo(a, q); R = rr * (1 + (.045 if y > 0 else -.01) * (q > 1)); m = np.hypot(x, y); f = min(1, R * .985 / m) if k == 0 else 1; z = np.sqrt(max(R * R - (m * f) ** 2, .03)); z = z * (1 - k) + k * (Q[min(Q, key=lambda v: abs(v - q))][i] + (.07 if q < 2 else -.05 if q < 2.205 else -.45)); V.append(c + (la * x * f + up * y + g * z) * r); M.append(mat)
    F = [f for k in range(8) for i in range(n) for a, b in ((k * n + i, k * n + (i + 1) % n),) for f in ([a, b, a + n], [b, b + n, a + n])]; V, F = np.array(V), np.array(F); q = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]).sum(0); F = F if q @ g > 0 else F[:, ::-1]; M = np.array(M, float); out += [((V, F), 'testa', M, -av), ((V * [-1, 1, 1], F[:, ::-1]), 'testa', M, -av)]
    for i in range(24): # le ciglia
        a = np.pi * (.10 + .80 * i / 23); x, y = orlo(a, 1.04); p = c + (la * x + up * y + g * np.sqrt(max(1.32 - x * x - y * y, .05))) * r; l = r * (.95 + .35 * np.sin(a) + .15 * ((i * 7) % 3 - 1)); d = uno(g * .9 + la * x * .7 + up * .05); q = [[*(p + d * l * u + up * l * (.55 * u * u - .18 * u)), .0011 * (1.02 - .85 * u)] for u in (0, .35, .7, 1)]; V, F = nastro_tubo(q, 3, False); out += due(V, F, 'testa', 10.2, uno(d))
    return out
def corna(S, H):
    b = H(-.002, .040, .078); P = lambda *v: b + A3(v); q = curva(A3([[*P(-.034, -.012, -.006), .0330], [*P(.012, .000, .000), .0315], [*P(.056, .010, .016), .0272], [*P(.094, .030, .042), .0215], [*P(.115, .062, .064), .0150], [*P(.119, .094, .072), .0085], [*P(.116, .114, .070), .0025]]), 7); s = np.arange(len(q)); q[:, 3] *= 1 + .035 * np.sin(s * 1.9) * (s < 17); V, F = nastro_tubo(q, 14)
    S.setdefault('dati', {})['corno'] = [round(float(v), 4) for v in P(.030, .003, .006)]; return due(V, F, 'corna', 3, (0, 1, 0))
def orecchie(S, H):
    o = S['testa']['orecchio']; b = H(*o['base']); d = uno(o['verso']); p = b + d * o['lungo']; V, F = orecchio(b, p, o['largo'], o['conca'], o['guarda'], spesso=o['spesso'], forma=o['forma'], lungo=14, giro=10); n = len(V) // 2; mat = np.r_[np.full(n, 5.), np.full(n, 0.)]; out = [((V, F), 'orecchioS', mat, d), (specchio(V, F), 'orecchioD', mat, d * [-1, 1, 1])]
    f = uno(A3(o['guarda']) - d * (A3(o['guarda']) @ d)); l = np.cross(d, f); rng = np.random.default_rng(4) # i peli lunghi e chiari dentro l'orecchio e sull'orlo di sotto
    for i in range(54):
        u = .10 + .72 * rng.random(); w = rng.uniform(-1, 1); a = b + d * o['lungo'] * u + l * w * o['largo'] * .72 * np.sin(np.pi * min(1, u ** .5)) + f * (.012 * abs(w) - .004); L_ = rng.uniform(.030, .058); v = uno(d * .55 + f * .55 - l * w * .55 + A3((0, -.35, 0)) + rng.normal(0, .15, 3)); q = [[*(a + v * L_ * t + A3((0, -.4 * L_ * t * t, 0))), .0011 * (1.02 - .9 * t)] for t in (0, .5, 1)]; V, F = nastro_tubo(q, 3, False); out += due(V, F, 'orecchioS', 10.3, v)
    return out
def targhe(S, H):
    """Quattro targhette gialle nello stesso posto, ognuna col suo numero: krampus-mucche.js ne tiene una per mucca. Il verso dice quale."""
    o = S['testa']['orecchio']; b = H(*o['base']); d = uno(o['verso']); f = uno(A3(o['guarda']) - d * (A3(o['guarda']) @ d)); g = uno(A3((0, -1, 0)) + f * f[1]); c = b + d * o['lungo'] * .50 + f * .016 + g * .034; l = np.cross(g, f); S['_targa'] = (c, l, g, f); out = []
    P = [(-.6, -1), (.6, -1), (1, -.55), (1, 1), (-1, 1), (-1, -.55)]; n = len(P); V = [c + l * x * .025 + g * y * .032 + f * z for z in (.0012, -.0012) for x, y in P]; F = [[0, i, i + 1] for i in range(1, n - 1)] + [[n, n + i + 1, n + i] for i in range(1, n - 1)] + [q for i in range(n) for q in ([i, i + n, (i + 1) % n], [(i + 1) % n, i + n, (i + 1) % n + n])]; V2 = []; F2 = []
    for t in F: F2.append([len(V2), len(V2) + 1, len(V2) + 2]); V2 += [V[i] for i in t] # facce a spigolo vivo
    for i in range(4): a = i * np.pi / 2; out.append(((np.array(V2) + g * .0012 * i, np.array(F2)), 'orecchioS', 12.1 + .1 * i, (np.cos(a), np.sin(a), 0)))
    V, F = sfera(c - g * .024 + f * .002, .0055, 6); out.append(((V, F), 'orecchioS', 7, f)); return out
def unghioni(S, J):
    """Due unghioni per piede, piatti sotto e dritti dalla parte dove si toccano, e gli unghielli dietro il nodello."""
    out = []
    for t, k in (('A', 1.), ('P', .94)):
        no, pu = J[f'piede{t}S'], J[f'punta{t}S']
        for l in (-1, 1): # l: +1 il dito di fuori
            G = [(-.112, .010), (-.108, .036), (-.082, .053), (-.045, .054), (-.018, .044), (-.001, .024), (.000, .003), (-.02, .0025), (-.06, .003), (-.095, .004)]; V = []; n = len(G)
            for y, xs in ((.0, 1.), (.006, 1.02), (.030, .95), (.058, .90), (.084, .84), (.090, .72)): # la parete davanti è inclinata di cinquanta gradi
                for z, x in G: V.append([pu[0] + l * (.0035 + x * k * xs), y, pu[2] + (z * (1 - 2.4 * y) - .54 * y) * k])
            m = 6; F = [q for r in range(m - 1) for i in range(n) for a, b in ((r * n + i, r * n + (i + 1) % n),) for q in ([a, b, a + n], [b, b + n, a + n])]; V += [np.mean(V[:n], 0), np.mean(V[-n:], 0)]; F += [[len(V) - 2, (i + 1) % n, i] for i in range(n)] + [[len(V) - 1, (m - 1) * n + i, (m - 1) * n + (i + 1) % n] for i in range(n)]
            out += due(np.array(V), np.array(F), f'piede{t}S', 2, (0, -1, .3))
            q = [[no[0] + l * .021, no[1] - .012, no[2] - .038, .0135], [no[0] + l * .024, no[1] - .028, no[2] - .048, .0125], [no[0] + l * .025, no[1] - .043, no[2] - .052, .0065]]; V, F = nastro_tubo(q, 8); out += due(V, F, f'piede{t}S', 2, (0, -1, 0))
    return out
def ciocca(p, v, l, r, cade, rng, passi=4, onda=.06):
    """Una ciocca sottile: parte dritta, poi il peso la tira giù."""
    a = rng.normal(0, onda, 3); return nastro_tubo([[*(p + v * l * t + A3((0, -cade * l * t * t, 0)) + a * l * np.sin(3.1 * t)), r * (1.03 - .9 * t ** 2.2)] for t in np.linspace(0, 1, passi)], 3, False)
def ciuffi(S, J, H):
    out = []; rng = np.random.default_rng(11); cd = curva(A3([(0, q[1], q[0], q[2], q[2]) for q in S['coda']]), 6); al = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cd[:, :3], axis=0), axis=1))]; al /= al[-1]
    for i in range(150): # il fiocco della coda
        u = .66 + .34 * rng.random() ** .7; p = np.array([np.interp(u, al, cd[:, k]) for k in range(3)]); a = rng.uniform(0, 2 * np.pi); v = uno((np.cos(a) * .30, -1, np.sin(a) * .30)); V, F = ciocca(p + A3((np.cos(a), 0, np.sin(a))) * .011, v, rng.uniform(.17, .34) * (1.1 - .3 * (u - .66) / .34), rng.uniform(.0020, .0036), .25, rng, 5, .035); out.append(((V, F), 'coda3', 10.0, (0, -1, 0)))
    V, F = nastro_tubo([[0, .760, -.858, .010], [0, .690, -.862, .020], [0, .600, -.866, .026], [0, .500, -.868, .020], [0, .430, -.868, .005]], 8); out.append(((V, F), 'coda3', 0, (0, -1, 0))) # il folto del fiocco, che resta anche da lontano
    s = S['_s']; av, su = H(1, 0) - H(0, 0), H(0, 1) - H(0, 0)
    for i in range(130): # il ciuffo fra le corna, che ricade sulla fronte
        q, x = rng.uniform(-.030, .075), rng.normal(0, .032); t = np.linspace(.14, -.02, 200); X = H(q, 0, x) + su * t[:, None]; e, _ = s.distanza(np.abs(X) * [1, 0, 0] + X * [0, 1, 1]); p = H(q, t[np.argmax(e < 0)] - .003, x); v = uno(av * .75 + su * rng.uniform(.25, .7) + A3((x * 7 + rng.normal(0, .25), 0, 0))); V, F = ciocca(p, v, rng.uniform(.045, .095) * (1 - .4 * max(q, 0) / .075), rng.uniform(.0014, .0026), .45, rng, 4, .09); out.append(((V, F), 'testa', 10.1, v))
    return out
def paglia(S, J, H):
    """Fili di paglia rimasti nel pelo: sulla pancia, le cosce, le ginocchia."""
    s = S['_s']; rng = np.random.default_rng(5); g = segmenti(S, J, H); out = []
    for y, z, n in ((.72, -.05, 7), (.95, -.62, 6), (.68, .30, 4), (.45, .51, 3), (1.05, .10, 4), (.88, -.45, 4)):
        for i in range(n):
            yy, zz = y + rng.normal(0, .06), z + rng.normal(0, .07 if n > 3 else .01); x = float(s.fianco([zz], [yy])[0]); l = -1 if rng.random() < .5 else 1; v = uno((.25, rng.normal(0, .6), rng.normal(0, .8))); L_ = rng.uniform(.05, .13)
            if x < .03: continue
            def conta(n_, X):
                if n_[:4] == 'coda' or n_[-1] == 'D' or n_ in ('testa', 'mascella') or (yy > .6 and n_[:-1] in ('radio', 'metaA', 'piedeA', 'metaP', 'piedeP')): return np.zeros(len(X))
                return np.ones(len(X))
            V, F = nastro_tubo([[*(A3((x + .012, yy, zz)) + v * L_ * t + A3((0, -.12 * L_ * t * t, 0))), .0013] for t in (-.5, 0, .5)], 3, False); W = pesi(V, g, F, conta); W[:] = W.mean(0)
            if l < 0:
                from animali import OSSA, ID
                V, F = specchio(V, F); W = W[:, [ID[o[:-1] + 'D'] if o[-1] == 'S' and o[:-1] + 'D' in ID else ID[o[:-1] + 'S'] if o[-1] == 'D' and o[:-1] + 'S' in ID else k for k, o in enumerate(OSSA)]]
            out.append(((V, F), W, 10.4, v * [l, 1, 1]))
    return out

def campanaccio(S, J, H):
    """La cinghia di cuoio segue la pelle del collo appena dietro la gola, con la fibbia; la campana di lamiera sta su un osso suo e pende."""
    s = S['_s']; o, u = A3(S['cinghia'][0]), uno(S['cinghia'][1]); av = np.cross([1., 0, 0], u); n = 56; R = []; D = [A3((np.sin(a), 0, 0)) + u * np.cos(a) for a in 2 * np.pi * np.arange(n) / n]
    for d in D: t = np.linspace(.03, .52, 700); q = o + d * t[:, None]; e, _ = s.distanza(np.abs(q) * [1, 0, 0] + q * [0, 1, 1]); R.append(t[np.argmax(e > 0)])
    R = np.array(R)
    for _ in range(3): R = (np.roll(R, 1) + 2 * R + np.roll(R, -1)) / 4
    R += .010; V, F = [], []; giri = [(-.030, -.006), (-.030, .0050), (-.026, .0066), (.026, .0066), (.030, .0050), (.030, -.006)]; m = len(giri)
    for i in range(n):
        for w, h in giri: V.append(o + D[i] * (R[i] + h) + av * w)
    for i in range(n):
        for j in range(m - 1): a, b = i * m + j, ((i + 1) % n) * m + j; F += [[a, b, a + 1], [b, b + 1, a + 1]]
    V, F = np.array(V), np.array(F); anello = V.reshape(n, m, 3).mean(1); giu = n // 2; piv = o + D[giu] * (R[giu] + .004)
    def pelle(Vp, Wp, v): # ogni pezzo di cinghia si muove come la pelle che ha sotto, un po' ammorbidita lungo il giro
        w = np.array([(lambda d: (Wp[(i := np.argsort(d)[:12])] / (d[i, None] + .01)).sum(0) / (1 / (d[i] + .01)).sum())(np.linalg.norm(Vp - a, axis=1)) for a in anello])
        for _ in range(3): w = (np.roll(w, 1, 0) + 2 * w + np.roll(w, -1, 0)) / 4
        c = np.where(w[giu] >= max(np.sort(w[giu])[-4], .02), w[giu], 0); S['dati']['campanaPesi'] = [[int(k), round(float(c[k] / c.sum()), 3)] for k in np.nonzero(c)[0]]; return w[np.linalg.norm(v[:, None] - anello[None], axis=2).argmin(1)]
    out = [((V, F), pelle, 7.1, (0, 1, 0))]
    # la fibbia, sul fianco sinistro: cornice e ardiglione
    i = n // 4 - 3; c, d, l = o + D[i] * (R[i] + .010), D[i], uno(D[i + 1] * R[i + 1] - D[i - 1] * R[i - 1]); Q = lambda *v: c + l * v[0] + av * v[1] + d * v[2]; C = [Q(-.024, -.038, 0), Q(.024, -.038, 0), Q(.024, .038, 0), Q(-.024, .038, 0)]
    for a, b in [(C[k], C[(k + 1) % 4]) for k in range(4)] + [(Q(-.024, 0, .003), Q(.030, 0, .004))]: V, F = nastro_tubo([[*(a + (a - b) * .04), .0042], [*L(a, b, .5), .0042], [*(b + (b - a) * .04), .0042]], 6); out.append(((V, F), pelle, 7.2, d))
    # la campana
    S.setdefault('dati', {})['campana'] = [round(float(v), 4) for v in piv]
    c = piv + A3((0, -.030, 0)); prof = [(-.004, .010, .010, 1.), (-.006, .046, .026, .75), (-.014, .055, .033, .62), (-.060, .063, .041, .62), (-.110, .071, .048, .66), (-.148, .079, .055, .70), (-.156, .086, .061, .75), (-.161, .086, .061, .75), (-.160, .080, .055, .72), (-.150, .073, .049, .70), (-.100, .066, .043, .66), (-.020, .050, .028, .62)]; V, F, m = [], [], 32; rng = np.random.default_rng(2); botte = [(rng.uniform(0, 6.28), rng.uniform(-.13, -.03), rng.uniform(.0015, .0035)) for _ in range(26)]
    for y, rx, rz, p in prof:
        for j in range(m): a = 2 * np.pi * j / m; f = lambda v: np.sign(v) * abs(v) ** p; am = sum(q * np.exp(-((np.angle(np.exp(1j * (a - a0)))) / .30) ** 2 - ((y - y0) / .014) ** 2) for a0, y0, q in botte); V.append(c + A3((f(np.sin(a)) * (rx - am), y, f(np.cos(a)) * (rz - am))))
    for i in range(len(prof) - 1):
        for j in range(m): a, b = i * m + j, i * m + (j + 1) % m; F += [[a, b, a + m], [b, b + m, a + m]]
    out.append(((np.array(V), np.array(F)), 'libero', 7.3, (0, 1, 0)))
    for l in (-1, 1): # i risvolti ribattuti coi chiodi, ai lati
        V, F = nastro_tubo([[*(c + A3((l * x, y, 0))), .0035, .011] for x, y in ((.0555, -.016), (.0640, -.062), (.0720, -.112), (.0790, -.146))], 6); out.append(((V, F), 'libero', 7.3, (0, 1, 0)))
        for x, y in ((.0605, -.034), (.0690, -.080), (.0770, -.126)): V, F = sfera(c + A3((l * x, y, .004)), .0052, 5); out.append(((V, F), 'libero', 7.4, (0, 1, 0)))
    V, F = nastro_tubo([[*(c + A3((np.cos(a) * .024, np.sin(a) * .034 - .004, 0))), .0050] for a in np.linspace(-.15, np.pi + .15, 9)], 7); out.append(((V, F), 'libero', 7.4, (0, 1, 0))) # il manico
    V, F = nastro_tubo([[*(c + A3((0, y, 0))), .0035] for y in (-.03, -.09, -.150)], 6); out.append(((V, F), 'libero', 7.4, (0, 1, 0))); V, F = sfera(c + A3((0, -.168, 0)), .0175, 8); out.append(((V, F), 'libero', 7.4, (0, 1, 0))); return out # il batacchio
def pezzi(S, H):
    J = S['ossa'](S, H); a = np.radians(S['testa']['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); return occhio(S, H, av) + corna(S, H) + orecchie(S, H) + targhe(S, H) + unghioni(S, J) + ciuffi(S, J, H) + paglia(S, J, H) + campanaccio(S, J, H)

def lente(V, F, quanti):
    """La testa è quella che si guarda da mezzo metro: si ingrandisce prima di semplificare, così le restano più facce, poi si rimette giusta."""
    c, R, g = A3((0, 1.215, 1.265)), .36, .95; d = V - c; r = np.linalg.norm(d, axis=1); f = lambda r: 1 + g * np.exp(-(r / R) ** 2); V2, F2 = semplifica(c + d * f(r)[:, None], F, quanti); d = V2 - c; r2 = np.linalg.norm(d, axis=1); t = np.linspace(0, 3, 6000); return c + d * (np.interp(r2, t * f(t), t) / (r2 + 1e-9))[:, None], F2

# ───────── Il pelo e i colori
MANTI = { # base, scuro (collo, spalle, cosce), zampe, chiaro (dorso, pancia), muso, faccia, ciuffo, fiocco della coda
    'grigia': dict(b='#998a79', s='#574a40', z='#4a3f37', c='#c0b29d', m='#c6b8a2', f='#6d5f53', ciu='#8a7762', coda='#3c332c'),
    'bruna': dict(b='#84593a', s='#4c2f1f', z='#3c271b', c='#b98d62', m='#c9ac84', f='#69442c', ciu='#a87146', coda='#33211a'),
    'pezzata': dict(b='#5c554f', s='#38332f', z='#d8d0c2', c='#7d746b', m='#ddd3c4', f='#46403b', ciu='#ddd4c5', coda='#ddd4c5', bianco='#dcd4c6')}
NUMERI = ('0417', '0423', '0438', '0491')
GLIFI = {'0': (7, 5, 5, 5, 5, 5, 7), '1': (2, 6, 2, 2, 2, 2, 7), '2': (7, 1, 1, 7, 4, 4, 7), '3': (7, 1, 1, 7, 1, 1, 7), '4': (5, 5, 5, 7, 1, 1, 1), '7': (7, 1, 1, 2, 2, 2, 2), '8': (7, 5, 5, 7, 5, 5, 7), '9': (7, 5, 5, 7, 1, 1, 7)}
def cifra(n, u, v):
    """Un numero stampato: u, v da 0 a 1."""
    T = np.zeros((7, len(n) * 4 - 1))
    for i, q in enumerate(n):
        for r, b in enumerate(GLIFI[q]):
            for k in range(3): T[r, i * 4 + k] = (b >> (2 - k)) & 1
    ok = (u >= 0) & (u < 1) & (v >= 0) & (v < 1); return ok * T[np.clip((v * 7).astype(int), 0, 6), np.clip((u * T.shape[1]).astype(int), 0, T.shape[1] - 1)]
def colore(K):
    P = MANTI[K]; C = {k: srgb(v) for k, v in P.items()}
    def f(c):
        S = c.S; t = np.clip(c.testa, 0, 1); g = np.clip(c.zA + c.zP, 0, 1); fuori = c.n[:, 0] * np.sign(c.p[:, 0]); m_ = .30 * (c.nv - .5) + .22 * (c.ciocche2 - .5); largo = nuvole(c.p * 3.1 + 5); B = mescola(base(c, C['b']), C['s'], liscio(.45, .80, largo) * .22)
        # collo e spalle scuri, che si spengono sul costato a ciocche e non a sfumatura; cosce scure dietro
        B = mescola(B, C['s'], np.clip(liscio(.22, .62, c.z + .5 * m_) * (1 - liscio(.84, 1.0, c.alto + .3 * m_) * c.tronco * .8), 0, 1) * .88); B = mescola(B, C['s'], np.clip(c.tronco + c.coscia, 0, 1) * liscio(.44, .72, -c.z - .4 * m_) * (1 - liscio(1.16, 1.32, c.y + .3 * m_)) * liscio(-.1, .5, fuori) * .72)
        B = mescola(B, C['s'], np.clip(c.tronco * (1 - liscio(.16, .40, np.abs(c.alto - .30) + .5 * m_)), 0, 1) * .30)
        B = mescola(B, C['c'], np.exp(-((c.x + .02 * m_) / .060) ** 2) * liscio(.45, .9, c.n[:, 1]) * np.clip(c.tronco + .4 * c.collo, 0, 1) * .85); B = mescola(B, C['c'], c.tronco * liscio(.80, 1.02, c.alto + .4 * m_) * .55) # la riga chiara della schiena
        B = mescola(B, C['c'], np.clip(c.tronco * (1 - liscio(-.02, .20, c.alto + .5 * m_)), 0, 1) * liscio(-.2, .5, -c.n[:, 1]) * .9); B = mescola(B, C['c'], np.clip(c.coscia + c.zP, 0, 1) * liscio(.15, .65, -fuori) * liscio(.55, .75, c.y) * .8)
        B = mescola(B, C['z'], g * (1 - liscio(.60, .80, c.y + .4 * m_)) * .9); B = mescola(B, C['c'], g * liscio(.2, .75, -fuori) * .45); B = mescola(B, C['c'], g * np.exp(-((c.y - .095) / .018) ** 2) * .55) # la corona chiara sopra l'unghione
        # la faccia: fronte scura, attorno agli occhi più chiaro, l'anello chiaro del muso, guance
        F = mescola(base(c, C['f']), C['s'], liscio(.10, .32, c.hs + .1 * m_) * liscio(-.09, -.02, c.hh) * .55); F = mescola(F, C['c'], macchia(c, .185, .010, .110, .062, .050, .05, .5) * .55); F = mescola(F, C['c'], (1 - liscio(-.155, -.10, c.hh + .05 * m_)) * .55); F = mescola(F, C['m'], liscio(.395, .485, c.hs + .16 * m_ - .10 * np.maximum(0, c.hh)) * .95); F = mescola(F, C['ciu'], np.exp(-((c.hs - .02) / .07) ** 2 - (c.x / .07) ** 2) * liscio(-.01, .03, c.hh) * .8)
        if 'bianco' in P: # le pezze: grandi, coi bordi a ciocche; la faccia con la lista bianca
            w = nuvole(c.p * A3((1.7, 2.0, 1.9)) + A3((3.1, .4, 7.7)), 2) + .05 * (c.ciocche2 - .5) + .03 * (c.ciocche - .5); q = np.maximum(liscio(.515, .530, w), 1 - liscio(.60, .66, c.y + .12 * m_)); B = mescola(B, C['bianco'], q); F = mescola(F, C['bianco'], (1 - liscio(.030, .044, c.x + .015 * m_ - .05 * liscio(.30, .46, c.hs))) * (c.hh > -.09)); F = mescola(F, C['bianco'], (1 - liscio(-.14, -.11, c.hh + .03 * m_)))
        B = B * (1 - t[:, None]) + F * t[:, None]
        B = mescola(B, C['coda'], c.coda * (1 - liscio(.74, .90, c.y + .3 * m_)) * .9)
        # il verso del pelo: ciocche chiare e scure, più larghe dove il pelo è lungo
        B = B * (1 + (1 - .4 * t) * (.42 * (c.ciocche - .5) + .34 * (c.ciocche2 - .5)) + .14 * (c.nv - .5) + .10 * (c.fine - .5))[:, None]
        mam = (1 - liscio(.92, 1.08, np.sqrt((c.x / .165) ** 2 + ((c.y - .705) / .175) ** 2 + ((c.z + .490) / .215) ** 2) + .10 * m_)) * (1 - g) * (1 - .9 * np.clip(c.coscia * liscio(.05, .4, fuori), 0, 1)) * (c.y < .86); B = mescola(B, srgb('#c79c88') * (.85 + .3 * c.fine)[:, None], mam * .92); B = mescola(B, srgb('#a9776a'), mam * (c.y < .60) * .5)
        # sporco: letame secco e fango a croste sulla pancia, le cosce, le ginocchia e i garretti
        dove = np.clip((c.tronco + c.coscia) * (1 - liscio(.12, .42, c.alto)) * .8 + np.clip(c.coscia + c.zP + c.tronco, 0, 1) * liscio(.50, .74, -c.z) * (1 - liscio(.95, 1.2, c.y)) * liscio(-.1, .4, fuori - .6 * c.n[:, 2]) + g * (1 - liscio(.34, .62, c.y)) * .75 + g * np.exp(-((c.y - .42) / .06) ** 2) * liscio(.1, .7, c.n[:, 2]) * .6, 0, 1) * (1 - mam) * (1 - t)
        cr = nuvole(c.p * 17 + 3, 4) * .62 + nuvole(c.p * 5.5 + 9, 2) * .38 + .10 * (c.ciocche - .5); sp = liscio(.575, .705, cr + .165 * dove - .075) * liscio(.05, .3, dove); B = mescola(B, mescola(base(c, srgb('#57452f')), srgb('#84705a'), liscio(.45, .7, c.fine)), sp * .88); B = mescola(B, srgb('#6b5844'), dove * .22); B = mescola(B, srgb('#cbd0d6'), g * (1 - liscio(.11, .20, c.y + .15 * m_)) * .25) # e un po' di neve alle caviglie
        # il naso umido, a scaglie; narici, bocca, occhi
        n = naso(c, S, .05); scaglie = nuvole(c.p * 150, 2); B = mescola(B, A3((.040, .034, .035)) * (.65 + .8 * scaglie)[:, None] if K != 'pezzata' else mescola(base(c, (.045, .038, .040)), srgb('#b98a84'), liscio(.50, .56, nuvole(c.p * 34, 2))), n); d = np.min([np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - w, axis=1) / r for w, r in S['_narice']], 0); B = mescola(B, (.007, .005, .005), (1 - liscio(.75, 1.25, d)) * (t > .5) * (c.m == 0))
        q0, h0 = S['testa']['labbra'][0][0][:2]; q1, h1 = S['testa']['labbra'][0][-1][:2]; u = np.clip((c.hs - q0) / (q1 - q0), 0, 1); B = mescola(B, (.020, .014, .013), np.exp(-((c.hh - h0 - (h1 - h0) * u) / .0050) ** 2) * liscio(-.01, .015, c.hs - q0) * (t > .5) * (c.m == 0) * .85)
        lung = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / S['testa']['orecchio']['lungo']; B = np.where(((c.m == 0) & (c.orecchio > .85))[:, None], mescola(mescola(base(c, C['b']), C['s'], .45 + .3 * m_), C['c'], liscio(.7, .95, lung) * .3) * (1 + .4 * (c.ciocche - .5))[:, None], B); B = np.where((c.m == 5)[:, None], mescola(mescola(base(c, C['m']), srgb('#a87d6c'), (1 - liscio(.30, .75, lung)) * .55), srgb('#4a342b'), (1 - liscio(.08, .34, lung)) * .7) * (1 + .3 * (c.ciocche - .5))[:, None], B)
        S.setdefault('dati', {}).update(iride=[.030, .0125, .0055], pupilla=1.7, sguardo=[round(float(v), 3) for v in S['_occhio'][1]]); B[c.m == 4] = (.012, .006, .004); w = c.m == 9; B[w] = np.array((.020, .015, .013)) * (.7 + .7 * c.fine[w])[:, None]; q = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - S['_occhio'][0], axis=1) / S['_occhio'][2]; B = mescola(B, (.030, .023, .019), (1 - liscio(1.22, 1.42, q)) * (c.m == 0) * .85)
        B = corno_colore(c, B, srgb('#9c8d70'), srgb('#c9bb9b'), 45); d = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.H(-.002, .040, .078), axis=1); w = c.m == 3; anelli = .82 + .18 * np.sin(d * 520 + 3 * c.nv); B[w] = (mescola(mescola(B, (.022, .018, .015), liscio(.105, .165, d + .02 * m_)), srgb('#7d6b53'), 1 - liscio(.0, .05, d)) * anelli[:, None])[w]
        w = c.m == 2; B[w] = (mescola(base(c, srgb('#2c2621')), srgb('#5d5143'), liscio(.35, .75, nuvole(c.p * A3((60, 9, 60)))) * .8) * (1 + .12 * np.sin(c.y * 420))[:, None])[w]
        cu = np.abs(c.m - 7.1) < .04; B[cu] = (mescola(base(c, srgb('#4f3120')), srgb('#8a6242'), liscio(.50, .75, nuvole(c.p * 28))) * (.72 + .5 * nuvole(c.p * 150, 2))[:, None])[cu]; fe = (np.abs(c.m - 7.2) < .04) | (np.abs(c.m - 7.4) < .04); B[fe] = (base(c, srgb('#6f675c')) * (.6 + .7 * nuvole(c.p * 90))[:, None])[fe]
        la = np.abs(c.m - 7.3) < .04; y = c.y - S['dati']['campana'][1] + .030; usura = np.clip(np.exp(-((y + .158) / .007) ** 2) + .55 * liscio(.60, .72, nuvole(c.p * 46, 2)), 0, 1); lam = mescola(mescola(base(c, srgb('#54452f')), srgb('#7d6238'), liscio(.35, .7, nuvole(c.p * 24, 3))), srgb('#5f3a22'), liscio(.60, .72, nuvole(c.p * 31 + 4, 3)) * .6); B[la] = (mescola(lam, srgb('#b59c68'), usura * .7) * (.8 + .35 * nuvole(c.p * 110, 2))[:, None])[la]
        if '_targa' in S:
            tc, tl, tg, tf = S['_targa']; q = c.p - tc; a, b, z = q @ tl / .025, q @ tg / .032, q @ tf
            for i, num in enumerate(NUMERI): w = np.abs(c.m - 12.1 - .1 * i) < .04; giallo = mescola(base(c, srgb('#d9a81c')), srgb('#8d7a4a'), liscio(.5, .72, nuvole(c.p * 120)) * .5); B[w] = mescola(giallo, (.012, .011, .010), np.maximum(cifra(num, (.82 - a * np.sign(z)) / 1.64, (b + .18) / .92), cifra('10', (.30 - a * np.sign(z)) / .60, (b + .66) / .34)) * .9)[w]
        # quanto è lungo il pelo: d'inverno di più su collo, dorso, petto, pancia e fronte; corto su muso e zampe
        z = (c.y < .078) * (c.piede > .5) * (c.m == 0); ciu = t * np.exp(-((c.hs - .015) / .060) ** 2 - (c.x / .060) ** 2) * liscio(-.01, .03, c.hh)
        pelo = .0125 + .0050 * c.tronco * liscio(.82, 1.02, c.alto) + .0060 * np.clip(c.tronco, 0, 1) * (1 - liscio(.0, .25, c.alto)) + .0075 * c.collo + .0040 * c.coscia * liscio(.1, .8, -c.n[:, 2]) + .004 * liscio(.55, .75, nuvole(c.p * 6.3 + 2)) * c.tronco; pelo = pelo * (1 - t) * (1 - .55 * g) + t * (.0050 + .0030 * (1 - liscio(.0, .30, c.hs)) - .0030 * liscio(.38, .50, c.hs)) + .024 * ciu + .020 * c.coda * (1 - liscio(.66, .85, c.y))
        pelo = pelo * (1 - .85 * mam) * (1 - .55 * sp); pelo = np.where((c.orecchio > .5) & (c.m == 0), .0060 + .006 * liscio(.3, .9, lung), pelo); pelo = np.where(c.m == 5, .0030, pelo); return B, np.where((n > .3) | (z > 0), 0, np.maximum(pelo, .002))
    return f
def fili(K):
    """I colori delle ciocche vere: fiocco della coda, ciuffo, ciglia, orecchie, paglia."""
    C = {k: srgb(v) for k, v in MANTI[K].items()}; return [C['coda'], C['ciu'], A3((.012, .009, .008)), C['m'], srgb('#b79a57')]
def materia(c): return np.where(naso(c, c.S, .05) > .5, 1., 0.)

SCHEDA = dict(tipo='mucca', scolpisci=scolpisci, ossa=ossa, segmenti=segmenti, verso=verso_comune, pezzi=pezzi, lente=lente, voxel=.0070, triangoli=21000, gusci=10000, scala=1.15, lato=1536, testaFitta=1.1, colore=colore('grigia'), fili=fili('grigia'), manti=[('mucca-bruna', colore('bruna'), fili('bruna')), ('mucca-pezzata', colore('pezzata'), fili('pezzata'))], materia=materia, dati=dict(fascia=.12, brina=.16, lucido=.9, fitto=17), schiarisci=.6, fondo=.55, peliOcchio=(1.20, 1.75), sfuma=.03, macchie=4.5, trama=300, qualita=82, livelli=((2600, .3), (700, .15)), ombra=(.012, .035, .08, .16),
    fianchi=[(-.800, 1.260, 1.080, .060, .5, 2, 2), (-.765, 1.345, .985, .150, .55, 2.2, 2), (-.680, 1.378, .880, .215, .60, 2.4, 2), (-.520, 1.386, .770, .258, .60, 2.5, 2), (-.350, 1.380, .680, .290, .57, 2.4, 2.1), (-.180, 1.366, .600, .330, .50, 2.2, 2.2), (.000, 1.360, .562, .352, .46, 2.0, 2.3), (.180, 1.364, .566, .340, .45, 1.9, 2.3), (.340, 1.374, .600, .296, .46, 1.75, 2.2), (.500, 1.372, .640, .240, .47, 1.7, 2.1), (.640, 1.340, .700, .180, .47, 1.8, 2), (.740, 1.270, .800, .110, .5, 2, 2)],
    colloN=[(.360, 1.110, .150, .190, .330, 1.8, 2), (.520, 1.125, .165, .235, .345, 1.8, 2), (.680, 1.160, .152, .215, .310, 1.8, 2), (.830, 1.215, .134, .185, .262, 1.9, 2), (.950, 1.275, .118, .158, .215, 2, 2), (1.050, 1.330, .108, .132, .165, 2, 2), (1.130, 1.370, .092, .100, .115, 2, 2)],
    testa=dict(nuca=(1.150, 1.425), giu=52, perno=(-.02, -.06), cerniera=(.09, -.10), corna=(0, .040), profilo=[(-.040, .004, -.120, .072, 2, 2), (.000, .046, -.172, .104, 2.8, 2), (.060, .062, -.200, .122, 3.2, 2.1), (.125, .063, -.214, .124, 3.3, 2.1), (.190, .056, -.210, .117, 3.1, 2.2), (.260, .045, -.186, .099, 2.8, 2.3), (.330, .035, -.160, .084, 2.6, 2.4), (.400, .027, -.144, .079, 2.6, 2.5), (.460, .018, -.142, .090, 2.6, 2.6), (.510, .004, -.138, .099, 2.8, 2.6), (.542, -.014, -.126, .094, 2.7, 2.4), (.564, -.038, -.100, .066, 2.4, 2.2)],
        occhio=(.188, .008, .0275), sguardo=(.965, .10, .20), obliquo=-.22, tartufo=(.522, -.046, .046, .054, .086), labbra=[[(.385, -.108, .0060), (.440, -.100, .0060), (.500, -.098, .0060), (.548, -.096, .0050)]], orecchio=dict(base=(.030, -.012, .098), verso=(.95, -.02, -.30), lungo=.222, largo=.070, conca=1.15, guarda=(.22, -.22, .94), forma=.50, spesso=.011)),
    jA=dict(scap=(.080, 1.240, .410), spalla=(.200, .940, .660), gomito=(.182, .765, .480), carpo=(.155, .415, .508), nocca=(.150, .152, .498), punta=(.150, 0, .592)), jP=dict(anca=(.165, 1.090, -.560), ginocchio=(.208, .805, -.385), garretto=(.156, .520, -.690), nocca=(.145, .154, -.652), punta=(.145, 0, -.560)),
    rA=dict(spalla=(.100, .185), braccio=(.088, .105), avanti=(.0640, .0820), polso=(.0480, .0450), stinco=(.0320, .0350), nocca=(.0420, .0430), k=.075), rP=dict(coscia=(.118, .230), gamba=(.074, .115), garretto=(.0410, .0600), stinco=(.0300, .0360), nocca=(.0420, .0445), k=.075),
    coda=[(-.690, 1.372, .034, .030), (-.790, 1.382, .032, .030), (-.868, 1.318, .026, .025), (-.884, 1.180, .020, .020), (-.876, 1.010, .017, .017), (-.862, .850, .015, .015), (-.858, .720, .012, .012), (-.858, .640, .007, .007)],
    cinghia=((0, 1.262, .985), (0, .86, -.51)), schiena=dict(bacino=(-.500, 1.180), lombi=(-.170, 1.180), torace=(.210, 1.150), collo1=(.590, 1.150), collo2=(.880, 1.250)))
