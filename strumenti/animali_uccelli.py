"""Aquila reale e gracchio alpino: il corpo è scolpito come gli altri, le ali sono fatte di penne vere, una per una.
Lo scheletro usa gli stessi 32 posti: scapola = omero, omero = avambraccio, radio = mano, metaA = ala chiusa, femore = zampa."""
import numpy as np
from animali import A3, ID, Scultura, curva, nastro_tubo, sfera, specchio, liscio, mescola, nuvole, rumore, palpebre
from animali_forme import SPECIE, srgb, base, pelame

def misto(**k): # pesi uguali per tutti i vertici: si riempiono con zeros(n, 32)
    return k
def pesi_di(n, d):
    w = np.zeros((n, 32))
    for k, v in d.items(): w[:, ID[k]] = v
    return w / w.sum(1)[:, None]
def scambia(W):
    """Gli stessi pesi per l'altro lato."""
    U = W.copy()
    for k in ('scapola', 'omero', 'radio', 'metaA', 'femore'): U[:, ID[k + 'S']], U[:, ID[k + 'D']] = W[:, ID[k + 'D']].copy(), W[:, ID[k + 'S']].copy()
    return U
def penna(r, d, L, w, su=(0, 1, 0), dita=False, cade=.0, righe=7, sp=.0007):
    """Una penna: stelo più spesso, vessilli ai lati, punta tonda. dita: si stringe verso la punta, come le remiganti dell'aquila."""
    r, d, su = A3(r), A3(d) / np.linalg.norm(d), A3(su); l = np.cross(su, d); l /= np.linalg.norm(l); u = np.cross(d, l); V = []; F = []
    for f, segno in ((0, 1), (1, -1)):
        for i in range(righe):
            s = i / (righe - 1); g = w * (.35 + .65 * np.sin(min(1, s / .45) * np.pi / 2)) * np.sqrt(max(0, 1 - max(0, (s - .82) / .18) ** 2)) * (1 - (.42 * liscio(.42, .62, s) if dita else 0)); c = r + d * L * s + u * (-cade * L * s * s)
            for j, k in ((0, -.62), (1, 0), (2, 1)): V.append(c + l * g * k * .5 + u * (segno * sp + (.0022 * (1 - s) if j == 1 and segno > 0 else 0) - abs(k) * g * .05))
        o = f * righe * 3
        for i in range(righe - 1):
            for j in range(2): a = o + i * 3 + j; q = [[a, a + 1, a + 3], [a + 1, a + 4, a + 3]]; F += q if segno < 0 else [z[::-1] for z in q]
    V, F = np.array(V), np.array(F); n = np.cross(V[F[0, 1]] - V[F[0, 0]], V[F[0, 2]] - V[F[0, 0]]); return V, (F if n @ u > 0 else F[:, ::-1])
def ali(S):
    A = S['ala']; P = [A3(A[k]) for k in ('spalla', 'gomito', 'polso', 'punta')]; out = []; J = {}
    def metti(V, F, W, m, d): out.append(((V, F), W, m, d)); out.append((specchio(V, F), scambia(W), m, A3(d) * [-1, 1, 1] if np.ndim(d) == 1 else d * [-1, 1, 1]))
    n = A['primarie']
    for i in range(n): # dalla punta della mano verso il polso
        t = i / (n - 1); r = P[3] + (P[2] - P[3]) * t ** .9 + [0, -.0014 * i * S['scala'], 0]; a = np.radians(A['ventaglio'][0] + (A['ventaglio'][1] - A['ventaglio'][0]) * t ** .85); L = A['lunghe'] * np.interp(t, [0, .25, .6, 1], [.90, 1., .97, .86]); V, F = penna(r, (np.cos(a), .02 - .03 * t, -np.sin(a)), L, A['larga'] * (1. if t > .5 else .92), dita=i < A['dita'], cade=-.05 * (1 - t))
        metti(V, F, pesi_di(len(V), {'radioS': 1 - .35 * t * (t > .7), 'omeroS': .35 * t * (t > .7) + 1e-6}), 11, (np.cos(a), 0, -np.sin(a)))
    n = A['secondarie']
    for i in range(n): # lungo l'avambraccio e l'omero, dal polso al corpo
        t = (i + .6) / n; q = P[2] + (P[1] - P[2]) * min(1, t / .62) if t < .62 else P[1] + (P[0] - P[1]) * (t - .62) / .38 * .92; a = np.radians(np.interp(t, [0, .3, 1], [A['ventaglio'][1] + 2, 93, 97])); L = A['corte'] * np.interp(t, [0, .5, 1], [1., .97, .80]); V, F = penna(q + [0, -.0014 * (A['primarie'] + i) * S['scala'] * .6, 0], (np.cos(a), -.03, -np.sin(a)), L, A['larga'] * 1.12)
        w = {'radioS': max(0, .5 - t * 4), 'omeroS': 1 - max(0, .5 - t * 4) - liscio(.52, .78, t), 'scapolaS': liscio(.52, .78, t)}; metti(V, F, pesi_di(len(V), {k: v + 1e-6 for k, v in w.items()}), 11, (np.cos(a), 0, -np.sin(a)))
    # le copritrici: un'ala sottile, spessa davanti
    ns, nc = 22, 8; bordo = curva(np.array([[*p, 0, 0] for p in (P[0] + [-.03 * S['scala'], 0, .01], P[0] * .5 + P[1] * .5 + [0, 0, A['patagio']], P[2] + [-.02, 0, .012 * S['scala']], P[2] * .4 + P[3] * .6 + [0, 0, .006], P[3] + [.02 * S['scala'], 0, 0])]), 24)[:, :3]
    x = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bordo, axis=0), axis=1))]; x /= x[-1]; V = []; W = []; D = []
    for lato in (1, -1):
        for i in range(ns):
            t = i / (ns - 1); b = np.array([np.interp(t, x, bordo[:, k]) for k in range(3)]); tp = (P[2][0] - P[0][0]) / (P[3][0] - P[0][0] + .02); L = A['copre'] * np.interp(t, [0, .5, .8, 1], [.92, 1., .72, .12]); a = np.radians(np.interp(t, [0, .62, 1], [96, 92, 42])); d = np.array([np.cos(a), 0, -np.sin(a)]); sp = A['spesso'] * np.interp(t, [0, .5, 1], [1., .62, .16])
            for j in range(nc):
                s = j / (nc - 1); al = sp * (2.6 * np.sqrt(s + 1e-9) * (1 - s) ** 1.15); V.append(b + d * L * s + [0, lato * (al * (.62 if lato > 0 else .38) + .0010) + .10 * L * s * (1 - s) - .0016, 0]); wx = b[0] + d[0] * L * s * .5
                g = liscio(P[1][0] - .10 * A['lunghe'], P[1][0] + .22 * A['lunghe'], wx); h = liscio(P[2][0] - .10 * A['lunghe'], P[2][0] + .16 * A['lunghe'], wx); W.append({'scapolaS': (1 - g) + 1e-6, 'omeroS': g * (1 - h) + 1e-6, 'radioS': h + 1e-6}); D.append(d)
    F = []
    for l in range(2):
        for i in range(ns - 1):
            for j in range(nc - 1): a = l * ns * nc + i * nc + j; q = [[a, a + 1, a + nc], [a + 1, a + nc + 1, a + nc]]; F += q if l else [z[::-1] for z in q]
    for i in range(ns - 1): a, b = i * nc, ns * nc + i * nc; F += [[a, a + nc, b], [a + nc, b + nc, b]]
    V, F = np.array(V), np.array(F); n = np.cross(V[F[0, 1]] - V[F[0, 0]], V[F[0, 2]] - V[F[0, 0]]); F = F if n[1] > 0 else F[:, ::-1]
    metti(V, F, np.vstack([pesi_di(1, w) for w in W]), 11, np.array(D))
    # l'ala chiusa, appoggiata al fianco
    C = A['chiusa']; ns, ng = 14, 9; V = []; q = curva(np.array(C['linea'], float), 5); x = np.linspace(0, 1, len(q))
    for i in range(ns):
        s = i / (ns - 1); c = np.array([np.interp(s, x, q[:, k]) for k in range(5)])
        for j in range(ng): a = np.pi * (j / (ng - 1) - .5); V.append([c[0] + np.cos(a) * c[3], c[1] + np.sin(a) * c[4], c[2]])
    F = [z for i in range(ns - 1) for j in range(ng - 1) for a in [i * ng + j] for z in ([a, a + 1, a + ng], [a + 1, a + ng + 1, a + ng])]; V, F = np.array(V), np.array(F); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]).sum(0); F = F if n[0] > 0 else F[:, ::-1]
    metti(V, F, pesi_di(len(V), {'metaAS': 1}), 11, (0, -.05, -1)); r = A3(q[-1][:3]) * .35 + A3(q[-8][:3]) * .65
    for i in range(6): V, F = penna(r + [.004 - .0016 * i, -.004 * i * S['scala'], .03 * i * S['scala']], (-.10, -.10 - .012 * i, -1), C['punte'] * (1 - .07 * i), A['larga'] * .8, su=(1, .25, 0)); metti(V, F, pesi_di(len(V), {'metaAS': 1}), 11, (0, -.1, -1))
    J.update(scapolaS=P[0], omeroS=P[1], radioS=P[2], metaAS=P[0]); return out, J
def coda_penne(S):
    C = S['codaPenne']; out = []; n = C['quante']
    for i in range(n): t = i / (n - 1) * 2 - 1; a = np.radians(C['apre']) * t; V, F = penna(A3(C['radice']) + [t * C['stretta'], .0012 * (abs(i - (n - 1) / 2)) * -1, 0], (np.sin(a), -.05, -np.cos(a)), C['lunga'] * (1 - .10 * t * t), C['larga'], righe=8); out.append(((V, F), pesi_di(len(V), {'coda1': 1}), 11, (0, 0, -1)))
    return out
def zampe(S):
    Z = S['zampa']; out = []; a = A3(Z['anca']); g = A3(Z['garretto']); p = A3(Z['piede'])
    def metti(V, F, m, d): out.append(((V, F), 'femoreS', m, d)); out.append((specchio(V, F), 'femoreD', m, A3(d) * [-1, 1, 1]))
    q = Z['grossa']; V, F = nastro_tubo(curva(np.array([[*(a + [0, .01, 0]), q * .9], [*(a * .6 + g * .4), q], [*(a * .15 + g * .85), q * .5], [*g, q * .34]]), 3), 9); metti(V, F, 0, g - a)
    V, F = nastro_tubo(np.array([[*g, Z['tarso'] * 1.1], [*(g * .5 + p * .5), Z['tarso']], [*p, Z['tarso'] * 1.15]]), 7); metti(V, F, 0 if Z.get('calze') else 12, (p - g))
    for ang, L in ((-28, 1.), (0, 1.12), (28, 1.), (180, .8)):
        d = np.array([np.sin(np.radians(ang)), 0, np.cos(np.radians(ang))]); L = L * Z['dito']; r = Z['tarso'] * .85; V, F = nastro_tubo(curva(np.array([[*p, r], [*(p + d * L * .5 + [0, r * .5, 0]), r * .9], [*(p + d * L), r * .7]]), 3), 6); metti(V, F, 12, d); e = p + d * L
        V, F = nastro_tubo(curva(np.array([[*e, r * .62], [*(e + d * Z['artiglio'] * .5 + [0, r * .5, 0]), r * .45], [*(e + d * Z['artiglio'] * .95 + [0, -r * 1.2, 0]), r * .08]]), 3), 5); metti(V, F, 3, d)
    return out
def scolpisci(S):
    s = Scultura(); k = S['scala']; b = A3(S['corpo']); s.tubo(np.stack([0 * b[:, 0], b[:, 1], b[:, 0], b[:, 2], b[:, 3]], 1), .03, 'tronco', uovo=S.get('uovo', .0))
    T = S['testa']; a = np.radians(T['giu']); av, su = np.array([0, -np.sin(a), np.cos(a)]), np.array([0, np.cos(a), np.sin(a)]); o = np.array([0, T['nuca'][1], T['nuca'][0]]); H = lambda q, h, x=0: o + av * q + su * h + np.array([x, 0, 0])
    p = A3(T['profilo']); s.tubo(np.array([[*H(q, (u + g) / 2), w, (u - g) / 2] for q, u, g, w in p]), T.get('k', .02), 'testa')
    q, h, x, r = T['occhio']; g = A3(T['sguardo']); g /= np.linalg.norm(g); s.palla(H(q - r * .1, h + r * 1.0, x * .86), (r * .5, r * .34, r * 1.6), r * .8, 'testa', asse=av + [.2, -.1, 0]); t = np.linspace(0, .08, 300); e, _ = s.distanza(H(q, h) + np.array([1., 0, 0]) * t[:, None]); xs = t[np.argmax(e > 0)]; c = H(q, h, xs) - g * r * .5; S['_occhio'] = (c, g, r); S['_s'] = s; s.palla(c + g * r * .62, (r * 1.02,) * 3, r * .28, 'testa', asse=g, meno=True)
    A = S['ala']; Z = S['zampa']; J = {n: np.zeros(3) for n in ID}
    J.update(bacino=A3([0, 0, 0]), lombi=A3([0, 0, 0]), torace=A3([0, 0, 0]), collo1=A3([0, *S['collo']]), collo2=A3([0, *S['collo']]), testa=H(-.01 * k, -.01 * k), mascella=H(0, 0), corna=H(0, 0), muso=H(p[-1][0], 0), coda1=A3(S['codaPenne']['radice']), coda2=A3(S['codaPenne']['radice']), coda3=A3(S['codaPenne']['radice']), codaF=A3(S['codaPenne']['radice']) + [0, 0, -.1], orecchioS=H(0, 0), orecchioD=H(0, 0))
    for l, m in (('S', 1), ('D', -1)):
        for n, v in (('scapola', A['spalla']), ('omero', A['gomito']), ('radio', A['polso']), ('metaA', A['spalla']), ('femore', Z['anca']), ('tibia', Z['garretto']), ('piedeP', Z['piede'])): J[n + l] = A3(v) * [m, 1, 1]
    J['puntaAS'], J['puntaAD'] = A3(A['punta']), A3(A['punta']) * [-1, 1, 1]; S['_J'] = J; return s, J, H, av, su
def segmenti(S, J, H): b = A3(S['corpo']); k = S['scala']; c = J['collo1']; return [('bacino', [0, b[2][1], b[1][0]], [0, b[-4][1], b[-4][0]], .10 * k), ('collo1', c, J['testa'] * .7 + c * .3, .05 * k), ('testa', J['testa'], J['muso'], .05 * k)]
def verso(V, J, H, av, W): D = np.tile([0, -.12, -1.], (len(V), 1)); return D
def becco(S, H):
    B = S['becco']; V, F = nastro_tubo(curva(np.array([[*H(q, h), r, r2] for q, h, r, r2 in B['sopra']]), 4), 9); out = [((V, F), 'testa', 3, (0, 0, 1))]; V, F = nastro_tubo(curva(np.array([[*H(q, h), r, r2] for q, h, r, r2 in B['sotto']]), 3), 7); return out + [((V, F), 'testa', 3, (0, 0, 1))]
def pezzi(S, H):
    c, g, r = S['_occhio']; V, F = sfera(c, r, 10); out = [((V, F), 'testa', 4, g), ((V * [-1, 1, 1], F[:, ::-1]), 'testa', 4, g * [-1, 1, 1])]; a = np.radians(S['testa']['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); V, F, M = palpebre(S['_s'], c, g, r, alto=.70, basso=.72, largo=.90, avanti=av, giro=18); out += [((V, F), 'testa', M, -av), ((V * [-1, 1, 1], F[:, ::-1]), 'testa', M, -av)]
    A, J = ali(S); return out + becco(S, H) + A + coda_penne(S) + zampe(S)
def squame(c, passo): # il disegno delle copritrici, a file sfalsate
    u = c.z / passo + .35 * rumore(c.p * 40); r = np.floor(u); v = c.x / (passo * .8) + .5 * (r % 2) + c.y * 12; return np.clip(1 - ((u - r - .5) ** 2 * 2.2 + (v - np.floor(v) - .5) ** 2 * 1.6) * 1.6, 0, 1)
def occhio_dati(c, S, b, iride):
    S.setdefault('dati', {}).update(uccello=True, iride=[round(float(v), 4) for v in iride], pupilla=1., sguardo=[round(float(v), 3) for v in S['_occhio'][1]], punte=[round(float(v), 4) for v in S['_J']['puntaAS']]); m = c.m == 4; b[m] = A3(iride) * .35; m = c.m == 9; b[m] = S.get('colorePalpebra', (.02, .015, .012)); return b
def col_aquila(c):
    S = c.S; q = squame(c, .034); b = base(c, srgb('#4c3a2b')); b = b * (.62 + .62 * q)[:, None]; b = mescola(b, srgb('#a07c48'), np.clip(c.osso('testa', 'collo1') * liscio(-.7, .2, c.n[:, 1] - .3 * c.n[:, 2]) + .0, 0, 1) * .85 * (c.m == 0)); b = b * (1 + .5 * (c.ciocche - .5) + .3 * (c.nv - .5))[:, None]; p = c.m == 11; J = c.J
    lungo = c.x; coda = c.osso('coda1'); mano = c.osso('radioS', 'radioD'); dietro = np.clip((J['scapolaS'][2] - c.z) / .40, 0, 1); f = base(c, srgb('#3a2c22')) * (.66 + .5 * c.ciocche + .35 * (c.ciocche2 - .5))[:, None]; f = mescola(f, srgb('#8d7454'), liscio(.18, .30, dietro) * (1 - liscio(.42, .58, dietro)) * (1 - mano) * (c.n[:, 1] > 0) * (.35 + .5 * q)); f = mescola(f, srgb('#1a1411'), liscio(.4, .9, mano) * .65); sotto = c.n[:, 1] < 0; f = mescola(f, srgb('#77716a'), sotto * (.35 + .25 * np.sin(c.x * 150 + c.z * 60)) * (1 - coda) * liscio(.35, .7, dietro) * .75)
    s = (J['coda1'][2] - c.z) / S['codaPenne']['lunga']; t = mescola(base(c, srgb('#6e665c')) * (.75 + .35 * c.ciocche)[:, None], srgb('#17110e'), liscio(.60, .72, s + .05 * (c.nv - .5))); f = f * (1 - coda[:, None]) + t * coda[:, None]; b = np.where(p[:, None], f, b)
    b = np.where((c.m == 12)[:, None], base(c, srgb('#d8a52c')) * (.7 + .5 * c.fine)[:, None], b); d = np.linalg.norm(c.p - c.H(S['becco']['sopra'][0][0], S['becco']['sopra'][0][1]), axis=1); co = np.where((c.m == 3)[:, None], mescola(base(c, srgb('#2b2c30')), srgb('#d9a92f'), (1 - liscio(.016, .021, d)) * (c.osso('testa') > .5)), b); b = occhio_dati(c, S, co, (.36, .17, .035)); return b, np.where(c.m == 0, .010 + .005 * c.osso('collo1'), np.where(p, .0, 0))
SPECIE['aquila'] = dict(tipo='uccello', scolpisci=scolpisci, segmenti=segmenti, verso=verso, pezzi=pezzi, colore=col_aquila, voxel=.0040, triangoli=4200, scala=1., macchie=14, trama=260, testaFitta=.8, ombra=(.01, .03, .05), livelli=((2200, .2), (420, .1)),
    corpo=[(-.30, .000, .030, .024), (-.24, -.004, .058, .050), (-.12, -.016, .088, .084), (.02, -.018, .102, .100), (.13, .000, .092, .092), (.21, .026, .068, .068), (.265, .046, .053, .054), (.30, .058, .040, .042)], collo=(.028, .20),
    testa=dict(nuca=(.275, .062), giu=8, profilo=[(-.02, .028, -.030, .034), (.015, .040, -.034, .040), (.045, .038, -.032, .038), (.072, .026, -.026, .029), (.090, .014, -.020, .018)], occhio=(.052, .010, .034, .0095), sguardo=(.80, .02, .60)), becco=dict(sopra=[(.082, -.001, .0165, .0165), (.100, .001, .0140, .0150), (.120, -.003, .0095, .0120), (.133, -.014, .0050, .0075), (.135, -.028, .0012, .0018)], sotto=[(.080, -.014, .0125, .0065), (.100, -.017, .0090, .0050), (.118, -.017, .0040, .0028)]),
    ala=dict(spalla=(.070, .030, .125), gomito=(.290, .045, .040), polso=(.520, .045, .150), punta=(.690, .038, .105), primarie=10, dita=7, ventaglio=(-4, 76), lunghe=.43, larga=.066, secondarie=15, corte=.335, copre=.235, patagio=.115, spesso=.030, chiusa=dict(linea=[(.060, .030, .165, .030, .040), (.070, .015, .08, .040, .072), (.066, .005, -.06, .040, .078), (.052, .000, -.20, .032, .060), (.036, -.004, -.33, .020, .034), (.022, -.010, -.42, .008, .012)], punte=.26)),
    codaPenne=dict(radice=(0, .006, -.27), quante=12, apre=26, stretta=.026, lunga=.33, larga=.064), zampa=dict(anca=(.050, -.055, -.03), garretto=(.052, -.165, -.045), piede=(.054, -.245, -.020), grossa=.046, tarso=.0125, calze=True, dito=.062, artiglio=.034))
def col_gracchio(c):
    S = c.S; b = base(c, (.0085, .0088, .0105)); b = b * (.75 + .5 * c.ciocche + .3 * squame(c, .014))[:, None]; b = np.where((c.m == 11)[:, None], base(c, (.0080, .0084, .0105)) * (.55 + .9 * c.ciocche)[:, None], b); b = np.where((c.m == 12)[:, None], base(c, srgb('#c8431f')), b); b = np.where((c.m == 3)[:, None], mescola(base(c, srgb('#e6c23a')), (.02, .015, .01), 1. * (c.osso('testa') < .5)), b); return occhio_dati(c, S, b, (.045, .022, .012)), np.where(c.m == 0, .005, 0)
K = .40; f = lambda t: tuple(v * K for v in t)
SPECIE['gracchio'] = dict(tipo='uccello', scolpisci=scolpisci, segmenti=segmenti, verso=verso, pezzi=pezzi, colore=col_gracchio, voxel=.0019, triangoli=2600, scala=K, macchie=30, trama=600, testaFitta=.6, ombra=(.006, .015, .025), livelli=((1200, .2), (260, .1)), lato=512,
    corpo=[(z * .42, y * .42, w * .42, r * .42) for z, y, w, r in [(-.30, .002, .030, .024), (-.24, -.002, .055, .048), (-.12, -.010, .082, .080), (.02, -.012, .092, .092), (.13, .006, .082, .082), (.21, .034, .060, .062), (.265, .058, .052, .053), (.30, .072, .042, .044)]], collo=(.012, .084),
    testa=dict(nuca=(.116, .031), giu=6, k=.01, profilo=[(-.010, .012, -.014, .0150), (.007, .0175, -.0155, .0175), (.021, .0160, -.0140, .0160), (.033, .0100, -.0110, .0115), (.040, .0045, -.0080, .0070)], occhio=(.023, .0035, .0150, .0036), sguardo=(.88, .02, .47)), becco=dict(sopra=[(.036, -.0015, .0058, .0060), (.047, -.0012, .0046, .0052), (.058, -.0032, .0030, .0038), (.066, -.0085, .0007, .0010)], sotto=[(.036, -.0062, .0048, .0026), (.048, -.0068, .0032, .0020), (.060, -.0082, .0010, .0008)]),
    ala=dict(spalla=f((.070, .030, .125)), gomito=f((.250, .045, .050)), polso=f((.440, .045, .165)), punta=f((.590, .038, .115)), primarie=9, dita=5, ventaglio=(8, 78), lunghe=.40 * K * 1.12, larga=.064 * K, secondarie=11, corte=.31 * K, copre=.21 * K, patagio=.105 * K, spesso=.030 * K, chiusa=dict(linea=[f(q) for q in [(.058, .036, .170, .030, .036), (.068, .024, .09, .038, .064), (.064, .014, -.05, .038, .068), (.050, .006, -.19, .030, .052), (.034, 0, -.33, .018, .030), (.018, -.006, -.44, .006, .010)]], punte=.30 * K)),
    codaPenne=dict(radice=f((0, .006, -.27)), quante=10, apre=17, stretta=.020 * K, lunga=.42 * K, larga=.062 * K), zampa=dict(anca=f((.046, -.055, .0)), garretto=f((.050, -.130, -.020)), piede=f((.052, -.255, .010)), grossa=.028 * K, tarso=.0085 * K, dito=.060 * K, artiglio=.022 * K))
