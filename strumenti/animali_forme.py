"""Le schede degli animali: misure vere in metri, colori in luce lineare. Le legge animali.py."""
import numpy as np
from animali import A3, nastro_tubo, sfera, orecchio, specchio, liscio, mescola, nuvole, rumore, curva

L_ = lambda a, b, t: A3(a) + (A3(b) - A3(a)) * t
def srgb(e):
    v = np.array([int(e[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)

# ───────── Zampe
def zampa_ant(j, r, piede):
    """j: scap spalla gomito carpo nocca punta. r: spalla, braccio, avanti (in alto), polso, stinco, nocca — ciascuno (di lato, nel piano)."""
    sc, sp, go, ca, no, pu = (A3(j[k]) for k in ('scap', 'spalla', 'gomito', 'carpo', 'nocca', 'punta')); K = r.get('k', .05)
    m = [(L_(sc, sp, .52), (r['spalla'][0], r['spalla'][1], np.linalg.norm(sp - sc) * .60), K, sp - sc), # scapola e deltoide
         (L_(L_(sc, sp, .62), go, .52) + [r['spalla'][0] * .10, 0, -.02 * r['spalla'][1]], (r['spalla'][0] * .80, r['spalla'][1] * .78, np.linalg.norm(go - sc) * .40), K * .8, go - L_(sc, sp, .45)), # tricipite
         (L_(sp, go, .45), (r['braccio'][0], r['braccio'][1], np.linalg.norm(go - sp) * .72), K * .7, go - sp)]
    a, p, s, n = r['avanti'], r['polso'], r['stinco'], r['nocca']; f = ca - go
    t = [[[*(L_(go, ca, -.22) + [0, 0, .10 * a[1]]), a[0] * 1.18, a[1] * 1.32, K * .8], [*(L_(go, ca, .05) + [0, 0, .06 * a[1]]), a[0] * 1.14, a[1] * 1.20, 0], [*L_(go, ca, .34), a[0] * .86 + p[0] * .16, a[1] * .80 + p[1] * .22, 0], [*L_(go, ca, .72), a[0] * .22 + p[0] * .74, a[1] * .22 + p[1] * .74, 0], [*L_(go, ca, .93), p[0], p[1], 0], [*L_(ca, no, .06), p[0] * .93, p[1] * .92, 0],
          [*L_(ca, no, .24), s[0] * 1.06, s[1] * 1.08, 0], [*L_(ca, no, .72), *s, 0], [*L_(ca, no, .96), *n, 0], [*L_(no, pu, .30), n[0] * .86, n[1] * .86, 0]]]
    return dict(tubi=t, muscoli=m, piede=piede)
def zampa_post(j, r, piede, natica=1.):
    """j: anca ginocchio garretto nocca punta."""
    an, gi, ga, no, pu = (A3(j[k]) for k in ('anca', 'ginocchio', 'garretto', 'nocca', 'punta')); K = r.get('k', .05); c = r['coscia']
    m = [(L_(an, gi, .45) + [0, 0, -c[1] * .06], (c[0], c[1], np.linalg.norm(gi - an) * .80), K, gi - an)]
    a, g, s, n = r['gamba'], r['garretto'], r['stinco'], r['nocca']
    t = [[[*L_(gi, ga, -.05), a[0] * .95, a[1] * .9, K * .5], [*L_(gi, ga, .12), *a, 0], [*L_(gi, ga, .42), a[0] * .70 + g[0] * .3, a[1] * .66 + g[1] * .32, 0], [*L_(gi, ga, .75), a[0] * .22 + g[0] * .72, a[1] * .20 + g[1] * .70, 0], [*L_(gi, ga, .96), g[0], g[1], 0], [*L_(ga, no, .07), g[0] * .92, g[1] * .92, 0],
          [*L_(ga, no, .24), s[0] * 1.08, s[1] * 1.12, 0], [*L_(ga, no, .72), *s, 0], [*L_(ga, no, .96), *n, 0], [*L_(no, pu, .30), n[0] * .86, n[1] * .86, 0]]]
    # il davanti della coscia fino al ginocchio, e i muscoli dietro che scendono dalla natica al garretto in una curva sola
    t.append([[*(L_(an, gi, .10) + [-.012, 0, c[1] * .35]), c[0] * .72, c[1] * .55, K], [*(L_(an, gi, .55) + [0, 0, c[1] * .22]), c[0] * .74, c[1] * .50, 0], [*(gi + [-.004, .01, 0]), a[0] * 1.02, a[1] * .80, 0], [*(L_(gi, ga, .12)), a[0] * .8, a[1] * .7, 0]])
    na = an + [-.022, -.02, -c[1] * .92 * natica]; me = L_(gi, ga, .34) + [.002, 0, -a[1] * .55] # le masse dietro la coscia si chiudono sulla gamba, poi resta il tendine
    t.append([[*na, c[0] * .78, c[1] * .46, K], [*(L_(na, me, .5) + [.004, 0, -c[1] * .04]), c[0] * .84, c[1] * .54, 0], [*me, c[0] * .56, c[1] * .40, 0], [*(L_(me, ga, .55) + [0, 0, -g[1] * .15]), a[0] * .45 + g[0] * .3, g[1] * .85, 0], [*(L_(me, ga, .92) + [0, 0, -g[1] * .25]), g[0] * .85, g[1] * .7, 0]])
    m.append(((an + gi + L_(gi, ga, .3)) / 3 + [0, 0, -c[1] * .15], (c[0] * .86, c[1] * .74, c[1] * .95), K, [0, 1, .1]))
    # la punta del garretto sporge indietro
    p = [(ga + (ga - gi) / np.linalg.norm(ga - gi) * g[1] * .55 + [0, g[1] * .35, 0], (g[0] * .72, g[1] * .62, g[1] * 1.0), .012, [0, 1, -.35])]
    return dict(tubi=t, muscoli=m + p, piede=piede)
def zoccolo(no, pu, w, lungo, alto):
    """Due dita con l'unghia, e gli speroni dietro."""
    no, pu = A3(no), A3(pu); y = alto; out = []
    for l in (-1, 1):
        out.append((A3([pu[0] + l * w * .56, y * .50, pu[2] - lungo * .30]), (w * .50, y * .62, lungo * .54), .006, [l * .05, -.36, 1]))
        out.append((A3([no[0] + l * w * .5, no[1] * .52 + y * .30, (no[2] + pu[2] - lungo * .5) / 2]), (w * .52, w * .74, no[1] * .52), .012, (pu - [0, 0, lungo * .4]) - no))
        out.append((no + [l * w * .55, -.018, -w * 1.25], (w * .26, w * .34, w * .42), .006, [0, -1, -.4]))
    return out
def zampa(no, pu, w, alto, dita=4):
    """Il piede dei canidi e della lepre: cuscinetto e dita."""
    no, pu = A3(no), A3(pu); L = pu[2] - no[2]; out = [(A3([no[0], alto * .58, no[2] + L * .34]), (w * .86, alto * .62, L * .52), .018, [0, -.12, 1])]
    for i in range(dita): u = (i / (dita - 1) * 2 - 1); out.append((A3([no[0] + u * w * .70, alto * .42, pu[2] - L * (.24 + .16 * u * u)]), (w * .30, alto * .44, L * .30), .0055, [u * .18, -.10, 1]))
    return out

# ───────── Scheletro, influenze, verso del pelo: uguali per tutti
def ossa(S, H):
    B = S['schiena']; J = {'bacino': (0, B['bacino'][1], B['bacino'][0]), 'lombi': (0, B['lombi'][1], B['lombi'][0]), 'torace': (0, B['torace'][1], B['torace'][0]), 'collo1': (0, B['collo1'][1], B['collo1'][0]), 'collo2': (0, B['collo2'][1], B['collo2'][0]), 'testa': H(*S['testa'].get('perno', (-.02, -.03)))}
    T = S['testa']; J['mascella'] = H(*T['cerniera']); J['corna'] = H(*T.get('corna', (0, 0))); J['muso'] = H(T['profilo'][-1][0], (T['profilo'][-1][1] + T['profilo'][-1][2]) / 2)
    e = T['orecchio']['base']; J['orecchioS'], J['orecchioD'] = H(e[0], e[1], e[2]), H(e[0], e[1], -e[2])
    cd = curva(A3([(z, y, 0, 0, 0) for z, y, *_ in S['coda']]), 6); n = len(cd) - 1
    for i in range(3): q = cd[int(n * i / 3)]; J[f'coda{i + 1}'] = (0, q[1], q[0])
    J['codaF'] = (0, cd[-1][1], cd[-1][0])
    for l, s in (('S', 1), ('D', -1)):
        m = lambda v: A3(v) * [s, 1, 1]
        for o, k in (('scapola', 'scap'), ('omero', 'spalla'), ('radio', 'gomito'), ('metaA', 'carpo'), ('piedeA', 'nocca'), ('puntaA', 'punta')): J[o + l] = m(S['jA'][k])
        for o, k in (('femore', 'anca'), ('tibia', 'ginocchio'), ('metaP', 'garretto'), ('piedeP', 'nocca'), ('puntaP', 'punta')): J[o + l] = m(S['jP'][k])
    return {k: A3(v) for k, v in J.items()}
def segmenti(S, J, H):
    d = A3(S['dorso']); R = (d[:, 1] - d[:, 2]).max() / 2; g = [('bacino', J['bacino'] + [0, -.02, -R * .45], J['bacino'], R), ('lombi', J['bacino'] * .4 + J['lombi'] * .6, J['lombi'] * .55 + J['torace'] * .45, R * .95), ('torace', J['torace'], J['collo1'] * .8 + J['torace'] * .2 + [0, -R * .3, 0], R * 1.05),
         ('collo1', J['collo1'] * .8 + J['collo2'] * .2, J['collo2'], S['collo'][1][2] * .95), ('collo2', J['collo2'], J['testa'] * .8 + J['collo2'] * .2, S['collo'][-2][2] * .95), ('testa', J['testa'], J['muso'], .075 * S['scala']), ('mascella', J['mascella'], J['muso'] + (J['mascella'] - J['muso']) * .1, .04 * S['scala'])]
    for l in 'SD':
        a = S['rA']; b = S['rP']
        g += [('scapola' + l, J['scapola' + l], J['omero' + l], a['spalla'][1] * .8), ('omero' + l, J['omero' + l] * .7 + J['radio' + l] * .3, J['radio' + l], a['braccio'][1]), ('radio' + l, J['radio' + l] * .85 + J['metaA' + l] * .15, J['metaA' + l], a['avanti'][1] * .8), ('metaA' + l, J['metaA' + l], J['piedeA' + l], a['stinco'][1] * 1.4), ('piedeA' + l, J['piedeA' + l] * .8 + J['puntaA' + l] * .2, J['puntaA' + l], a['nocca'][1] * 1.2)]
        g += [('femore' + l, J['femore' + l], J['tibia' + l], b['coscia'][1] * .8), ('tibia' + l, J['tibia' + l] * .85 + J['metaP' + l] * .15, J['metaP' + l], b['gamba'][1] * .8), ('metaP' + l, J['metaP' + l], J['piedeP' + l], b['stinco'][1] * 1.4), ('piedeP' + l, J['piedeP' + l] * .8 + J['puntaP' + l] * .2, J['puntaP' + l], b['nocca'][1] * 1.2)]
    r = S['coda'][1][2]
    for i, (a, b) in enumerate((('coda1', 'coda2'), ('coda2', 'coda3'), ('coda3', 'codaF'))): g.append((a, J[a], J[b], r))
    return g
def verso(V, J, H, av, W):
    from animali import ID
    n = lambda v: A3(v) / np.linalg.norm(v); D = np.zeros_like(V); f = {'bacino': (0, -.45, -1), 'lombi': (0, -.28, -1), 'torace': (0, -.38, -1), 'collo1': n(J['torace'] - J['testa']) + [0, -.45, 0], 'collo2': n(J['collo1'] - J['testa']) + [0, -.35, 0], 'testa': -av, 'mascella': -av + [0, -.1, 0], 'coda1': J['coda2'] - J['coda1'], 'coda2': J['coda3'] - J['coda2'], 'coda3': J['codaF'] - J['coda3'], 'corna': (0, 1, 0)}
    for l in 'SD':
        for a, b in (('scapola', 'omero'), ('omero', 'radio'), ('radio', 'metaA'), ('metaA', 'piedeA'), ('piedeA', 'puntaA'), ('femore', 'metaP'), ('tibia', 'metaP'), ('metaP', 'piedeP'), ('piedeP', 'puntaP')): f[a + l] = J[b + l] - J[a + l] + ([0, 0, -.35] if a in ('scapola', 'omero') else 0)
        f['orecchio' + l] = (0, 1, 0)
    for k, v in f.items(): D += W[:, ID[k]][:, None] * n(v)
    return D

# ───────── Occhi, palpebre, orecchie
def occhi(S, H, av):
    from animali import palpebre
    c, g, r = S['_occhio']; T = S['testa']; ap = T.get('palpebra', .30); V, F = sfera(c, r, 12); out = [((V, F), 'testa', 4, g), ((V * [-1, 1, 1], F[:, ::-1]), 'testa', 4, g * [-1, 1, 1])]
    V, F, M = palpebre(S['_s'], c, g, r, alto=T.get('apre', (.56, .46))[0], basso=T.get('apre', (.56, .46))[1], avanti=av); d = -av
    return out + [((V, F), 'testa', M, d), ((V * [-1, 1, 1], F[:, ::-1]), 'testa', M, d)]
def orecchie(S, H, av):
    o = S['testa']['orecchio']; b = H(*o['base']); d = A3(o['verso']); p = b + d / np.linalg.norm(d) * o['lungo']; V, F = orecchio(b, p, o['largo'], o.get('conca', 1.15), o.get('guarda', (.55, .1, .85)), spesso=o.get('spesso', .006), forma=o.get('forma', .62), lungo=11, giro=8)
    n = len(V) // 2; mat = np.r_[np.full(n, 5.), np.full(len(V) - n, 0.)]; dd = d / np.linalg.norm(d); a = [((V, F), 'orecchioS', mat, dd)]; V2, F2 = specchio(V, F); a.append(((V2, F2), 'orecchioD', mat, dd * [-1, 1, 1])); return a
def colora_occhi(c, col, S, iride, tondo=False):
    """Il bulbo lo dipinge la scheda grafica (iride, pupilla, cornea): qui solo il colore per i lontani e la pelle scura delle palpebre."""
    S.setdefault('dati', {}).update(iride=[round(float(v), 4) for v in iride], pupilla=1. if tondo else 2.1, sguardo=[round(float(v), 3) for v in S['_occhio'][1]]); m = c.m == 4; col[m] = A3(iride) * .35
    m = c.m == 10; col[m] = A3(S.get('coloreBaffi', (.5, .48, .44)))
    m = c.m == 9; col[m] = np.array(S.get('colorePalpebra', (.016, .012, .011))) * (.7 + .6 * c.fine[m])[:, None]
    q = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - S['_occhio'][0], axis=1) / S['_occhio'][2]; return mescola(col, (.020, .015, .013), (1 - liscio(1.2, 1.62, q)) * (c.m == 0) * .9) # il contorno scuro
def corno_colore(c, col, a, b, freq=70):
    m = c.m == 3; t = nuvole(c.p * freq); col[m] = (A3(a) + (A3(b) - A3(a)) * t[:, None])[m]; return col
def naso(c, S, raggio, giu=0.):
    """0–1: quanto è tartufo, la pelle nuda e umida in punta al muso."""
    p = S['testa']['profilo'][-1]; dh = c.hs - p[0] + raggio * .35; q = np.sqrt((np.where(dh > 0, dh * S.get('nasoAvanti', 1.), dh) / raggio) ** 2 + ((c.hh - (p[1] * .55 + p[2] * .45) - giu) / (raggio * .9)) ** 2 + (c.x / (raggio * 1.25)) ** 2); return (1 - liscio(.86, 1.02, q)) * (c.testa > .5) * (c.m == 0)
def narici(c, S, col, q, h, x, r):
    d = np.sqrt(((c.hs - q) / (r * 1.5)) ** 2 + ((c.hh - h) / r) ** 2 + ((c.x - x) / r) ** 2); return mescola(col, (.006, .004, .004), (1 - liscio(.55, 1., d)) * (c.testa > .5) * (c.m == 0))
def bocca(c, S, col, q0, h0, h1, forte=.8, s=.0045):
    """La riga della bocca: da q0 (angolo) alla punta."""
    p = S['testa']['profilo'][-1]; t = np.clip((c.hs - q0) / (p[0] - q0), 0, 1); d = np.abs(c.hh - (h0 + (h1 - h0) * t)); return mescola(col, (.012, .008, .007), np.exp(-(d / s) ** 2) * liscio(-.01, .01, c.hs - q0) * forte * (c.testa > .5) * (c.m == 0))
def pelame(c, col, forza=.30, grosse=.26):
    """Le ciocche: chiaro e scuro nel verso del pelo, e una variazione larga."""
    q = 1 - .45 * np.clip(c.testa + c.orecchio, 0, 1); return col * (1 + q * (forza * .8 * (c.ciocche - .5) + grosse * (c.ciocche2 - .5)) + .16 * (c.nv - .5))[:, None]
def base(c, tinta): return np.tile(A3(tinta), (len(c.p), 1))
def baffi(S, H, av):
    """Peli lunghi e sottili ai lati del muso: (lungo, alto, quanti, lunghezza, chiari)."""
    out = []; q0, h0, n, L = S['baffi']; s, k = S['_s'], S['scala']
    for i in range(n):
        a = i / max(1, n - 1); q, h = q0 - .022 * k * (i % 3), h0 + .012 * k * (a - .5) * 2; t = np.linspace(0, .12, 160) * max(k, .3); e, _ = s.distanza(H(q, h) + np.array([1., 0, 0]) * t[:, None]); x = t[np.argmax(e > 0)] if (e > 0).any() else .01
        b = H(q, h, x - .001); l = L * (.65 + .35 * ((i * 7) % 5) / 4); d = np.array([.80, .10 + .35 * (a - .5), 0]) - av * (.35 + .25 * ((i * 3) % 4) / 3); d /= np.linalg.norm(d); P = [[*(b + d * l * u + np.array([0, -.16 * l * u * u, 0]) - av * l * .18 * u * u), .00050 * (1 - .8 * u)] for u in (0, .3, .65, 1)]
        V, F = nastro_tubo(P, 3, False); out += [((V, F), 'testa', 10, d), (specchio(V, F), 'testa', 10, d * [-1, 1, 1])]
    return out
def pezzi_comuni(S, H):
    a = np.radians(S['testa']['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); return occhi(S, H, av) + orecchie(S, H, av) + (baffi(S, H, av) if 'baffi' in S else [])
def materia_zoccoli(alto, r_naso, giu=0.):
    def f(c): return np.where(naso(c, c.S, r_naso, giu) > .5, 1., np.where((c.piede > .5) & (c.y < alto), 2., 0.))
    return f
def completa(S):
    S.setdefault('ossa', ossa); S.setdefault('segmenti', segmenti); S.setdefault('verso', verso); S.setdefault('pezzi', pezzi_comuni); S.setdefault('scala', 1.)
    S['ant'] = zampa_ant(S['jA'], S['rA'], S['piedeA']); S['post'] = zampa_post(S['jP'], S['rP'], S['piedeP'], S.get('natica', 1.)); return S

def lacrimale(c, b, forte=.8):
    """La fessura scura davanti all'occhio di cervi e caprioli."""
    q, h, x, r = c.S['testa']['occhio']; return mescola(b, (.020, .014, .012), np.exp(-(((c.hs - q - 1.55 * r) / (.62 * r)) ** 2 + ((c.hh - h + .55 * r + .35 * (c.hs - q - 1.5 * r)) / (.17 * r)) ** 2)) * forte * (c.testa > .5))
SPECIE = {}
# ═════════ Cervo (Cervus elaphus). Il maschio porta il palco; la femmina è la stessa maglia col collo sottile e senza corna.
def palco(S, H):
    out = []
    def ramo(P, k=8): return nastro_tubo(curva(A3(P), 5), k)
    b = H(.035, .050, .034); P = lambda *v: b + A3(v)
    asta = [[*P(0, -.012, .004), .021], [*P(.004, .012, 0), .0225], [*P(.045, .10, -.055), .0175], [*P(.135, .25, -.115), .0165], [*P(.215, .42, -.125), .0155], [*P(.245, .58, -.075), .0145], [*P(.235, .70, -.025), .012], [*P(.205, .80, .01), .008], [*P(.185, .87, .02), .003]]
    rami = [asta, [[*P(.004, .014, .006), .015], [*P(.018, .022, .075), .0125], [*P(.032, .065, .155), .0095], [*P(.034, .135, .205), .003]], # oculare
            [[*P(.030, .075, -.035), .012], [*P(.060, .090, .035), .010], [*P(.082, .135, .105), .0075], [*P(.086, .195, .140), .0025]], # ago
            [[*P(.195, .37, -.125), .012], [*P(.245, .385, -.04), .0105], [*P(.268, .44, .035), .0075], [*P(.262, .51, .070), .0025]], # mezzano
            [[*P(.245, .60, -.068), .0115], [*P(.300, .67, -.075), .009], [*P(.335, .76, -.075), .0025]], [[*P(.240, .66, -.042), .010], [*P(.220, .73, -.095), .0075], [*P(.205, .82, -.125), .0025]]]
    dentro = lambda V: V
    for r in rami:
        V, F = ramo(r); out += [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
    V, F = nastro_tubo([[*P(-.002, .002, .003), .018], [*P(.001, .006, .002), .0285], [*P(.004, .016, 0), .027], [*P(.006, .022, -.002), .019]], 12, False); out += [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))] # la rosa
    return out
def col_cervo(c):
    S = c.S; b = base(c, srgb('#a08a72')); b = mescola(b, srgb('#7d6852'), liscio(.62, 1.02, c.alto) * c.tronco * .75); b = mescola(b, srgb('#66543f'), (1 - liscio(.02, .30, c.alto)) * c.tronco * .8)
    gola = c.collo * liscio(.2, .75, -(c.n[:, 2] * -.5 + c.n[:, 1]) * .5 + .5); b = mescola(b, srgb('#7a614a'), np.clip(c.collo * .85, 0, 1)); b = mescola(b, srgb('#58452f'), np.clip(c.collo * liscio(-.15, .75, c.n[:, 2] * .6 - c.n[:, 1] * .8), 0, 1) * .85)
    b = mescola(b, srgb('#6f5e4e'), np.clip(c.zA + c.zP, 0, 1) * .85); b = mescola(b, srgb('#8a7862'), c.zP * liscio(0, .6, -c.n[:, 2]) * .5)
    # lo specchio: chiaro, con l'orlo scuro
    dz = c.J['bacino'][2]; q = np.sqrt((c.x / .135) ** 2 + ((c.y - 1.01) / .155) ** 2) + .16 * (c.nv - .5) + .05 * (c.ciocche2 - .5); dietro = liscio(.25, .55, -c.n[:, 2]) * (c.z < dz - .10); su = (1 - liscio(.88, 1.04, q)) * dietro; b = mescola(b, srgb('#2f241c'), np.exp(-((q - 1.07) / .10) ** 2) * dietro * .75); b = mescola(b, srgb('#dcc7a0'), su); b = mescola(b, srgb('#c09a62'), c.coda * .8)
    # muso
    t = c.testa; b = mescola(b, srgb('#94816c'), t * .9); b = mescola(b, srgb('#6d5a48'), t * liscio(.02, .07, c.hh + .10 * c.hs - .02) * .6); b = mescola(b, srgb('#b3a18c'), t * (1 - liscio(.8, 1.3, np.sqrt(((c.hs - .105) / .045) ** 2 + ((c.hh - .018) / .032) ** 2))) * .55)
    b = mescola(b, srgb('#5a493c'), t * liscio(.20, .33, c.hs) * liscio(-.055, -.02, c.hh) * .7); b = mescola(b, srgb('#cfc3b2'), t * liscio(.27, .33, c.hs) * (1 - liscio(-.066, -.052, c.hh)) * .85)
    b = pelame(c, b); b = np.where((c.m == 5)[:, None], pelame(c, base(c, srgb('#c2b29e')), .22, .12) * (.55 + .5 * liscio(1.55, 1.75, c.y))[:, None], b); b = np.where(((c.m == 0) & (c.orecchio > .9))[:, None], pelame(c, base(c, srgb('#8a7866'))), b)
    b = lacrimale(c, b); n = naso(c, S, .036); b = mescola(b, np.array((.010, .009, .010)), n); b = narici(c, S, b, .357, -.030, .020, .0095); b = bocca(c, S, b, .235, -.066, -.056)
    z = (c.piede > .5) * (c.y < .062) * (c.m == 0); b = mescola(b, (.012, .010, .009), z * 1.); b = colora_occhi(c, b, S, (.045, .020, .008)); b = corno_colore(c, b, srgb('#3d2c1f'), srgb('#7a624a')); m = c.m == 3; b[m] = mescola(b, srgb('#d6c8ae'), np.clip(liscio(.17, .30, np.linalg.norm(c.p - c.J['corna'], axis=1)) * 0 + (rumore(c.p * 25) > .8) * .15, 0, 1))[m]
    pelo = .016 + .006 * c.tronco + .034 * c.collo * liscio(-.35, .5, c.n[:, 2] * .55 - c.n[:, 1] * .8 + .1) + .010 * su - .0125 * t - .010 * np.clip(c.zA + c.zP, 0, 1) + .010 * c.coda; pelo = np.where((n > .3) | (z > 0), 0, np.clip(pelo, .0025, .06)); return b, pelo
jA = dict(scap=(.050, 1.155, .295), spalla=(.118, .850, .490), gomito=(.108, .715, .335), carpo=(.088, .400, .372), nocca=(.080, .108, .362), punta=(.080, 0, .432)); jP = dict(anca=(.100, .985, -.475), ginocchio=(.130, .755, -.315), garretto=(.090, .492, -.592), nocca=(.084, .116, -.554), punta=(.084, 0, -.484))
SPECIE['cervo'] = completa(dict(voxel=.0062, triangoli=11500, scala=1., colore=col_cervo, materia=materia_zoccoli(.060, .036),
    dorso=[(-.69, 1.045, .90, .07), (-.63, 1.115, .82, .120), (-.50, 1.178, .765, .160), (-.30, 1.182, .748, .166), (-.08, 1.165, .668, .190), (.14, 1.165, .585, .208), (.32, 1.205, .570, .195), (.45, 1.205, .590, .165), (.56, 1.165, .655, .125), (.64, 1.08, .75, .08)],
    collo=[(.40, 1.00, .235, .125), (.56, 1.13, .205, .115), (.70, 1.29, .160, .098), (.785, 1.44, .122, .080), (.825, 1.555, .092, .068)],
    testa=dict(nuca=(.815, 1.595), giu=33, k=.05, perno=(-.035, -.045), cerniera=(.04, -.06), corna=(.035, .050), profilo=[(-.055, .022, -.085, .046), (0, .046, -.112, .066), (.06, .058, -.124, .073), (.12, .050, -.122, .068), (.18, .031, -.106, .053), (.25, .013, -.088, .042), (.31, .000, -.080, .040), (.355, -.007, -.078, .039), (.380, -.018, -.068, .028)],
        palle=[((.085), .036, .052, (.020, .016, .034), .02), (.065, -.075, .050, (.024, .042, .055), .03)], occhio=(.108, .018, .0635, .0205), palpebra=.36, sguardo=(.90, .10, .42), narici=[(.362, -.034, .0105)], labbra=[[(.245, -.064, .0045), (.29, -.062, .0050), (.33, -.060, .0050), (.366, -.058, .0040)]], orecchio=dict(base=(-.012, .022, .058), verso=(.86, .52, -.30), lungo=.205, largo=.048, conca=1.25, guarda=(.35, .05, .94), forma=.60)),
    jA=jA, jP=jP, rA=dict(spalla=(.066, .125), braccio=(.058, .080), avanti=(.047, .064), polso=(.031, .036), stinco=(.0195, .0235), nocca=(.0245, .029), k=.055), rP=dict(coscia=(.078, .150), gamba=(.049, .064), garretto=(.027, .043), stinco=(.0205, .0265), nocca=(.0245, .030), k=.055),
    piedeA=zoccolo(jA['nocca'], jA['punta'], .031, .098, .060), piedeP=zoccolo(jP['nocca'], jP['punta'], .030, .096, .060), coda=[(-.655, 1.085, .030, .026), (-.705, 1.045, .034, .026), (-.735, .985, .028, .022), (-.745, .930, .012, .010)],
    schiena=dict(bacino=(-.44, 1.04), lombi=(-.16, 1.06), torace=(.16, 1.03), collo1=(.46, 1.05), collo2=(.68, 1.27)),
    pezzi=lambda S, H: pezzi_comuni(S, H) + palco(S, H), macchie=6))

# ═════════ Capriolo
def scala_scheda(S, k, **altro):
    """La stessa scheda più grande o più piccola, con le voci cambiate."""
    def f(v): return v * k if isinstance(v, (int, float)) else type(v)(f(q) for q in v) if isinstance(v, (tuple, list)) else v
    out = {n: ({a: (f(b) if a != 'k' else b * k) for a, b in v.items()} if isinstance(v, dict) and n != 'testa' else f(v) if n in ('dorso', 'collo', 'coda') else v) for n, v in S.items() if n not in ('ant', 'post')}
    T = S['testa']; out['testa'] = {a: (b if a in ('giu', 'uovo', 'palpebra', 'sguardo', 'apre', 'aperta') else {c: (e if c in ('verso', 'conca', 'guarda', 'forma') else f(e)) for c, e in b.items()} if a == 'orecchio' else f(b)) for a, b in T.items()}
    out['voxel'] = S['voxel'] * k; out['scala'] = S['scala'] * k; out.update(altro); return out
def specchio_anale(c, b, cy, ry, rx, prof, chiaro, orlo=None, mosso=.16):
    z0 = min(q[0] for q in c.S['dorso']); q = np.sqrt((c.x / rx) ** 2 + ((c.y - cy) / ry) ** 2) + mosso * (c.nv - .5) + .06 * (c.ciocche2 - .5); d = liscio(.10, .45, -c.n[:, 2]) * (1 - liscio(z0 + prof, z0 + prof * 1.5, c.z)); su = (1 - liscio(.88, 1.06, q)) * d
    if orlo is not None: b = mescola(b, orlo, np.exp(-((q - 1.1) / .12) ** 2) * d * .7)
    return mescola(b, chiaro, su), su
def finisci(c, b, pelo, S, n, z, iride, tondo=False, dentro='#c2b29e', fuori=None):
    fondo = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / S['testa']['orecchio']['lungo']; b = np.where((c.m == 5)[:, None], pelame(c, mescola(base(c, srgb(dentro)), srgb('#6b5548'), (1 - liscio(.18, .62, fondo)) * .75), .22, .12), b)
    if fuori: b = np.where(((c.m == 0) & (c.orecchio > .9))[:, None], pelame(c, base(c, srgb(fuori))), b)
    b = mescola(b, (.012, .010, .009), z * 1.); b = colora_occhi(c, b, S, iride, tondo); return b, np.where((n > .3) | (z > 0), 0, np.maximum(pelo, .002))
def col_capriolo(c):
    S = c.S; t = c.testa; b = base(c, srgb('#94836e')); b = mescola(b, srgb('#7b6a57'), liscio(.65, 1., c.alto) * c.tronco * .7); b = mescola(b, srgb('#b3a18a'), (1 - liscio(-.05, .2, c.alto)) * c.tronco * .8); b = mescola(b, srgb('#8f7a60'), np.clip(c.zA + c.zP, 0, 1) * .9)
    b, su = specchio_anale(c, b, .575, .105, .082, .075, srgb('#f4f0e8'))
    b = mescola(b, srgb('#d5cab9'), c.collo * np.exp(-((c.y - .80) / .03) ** 2) * liscio(.3, .7, c.n[:, 2]) * .75) # la macchia chiara sulla gola
    b = mescola(b, srgb('#8a7862'), t * .7); b = mescola(b, srgb('#5a4b3e'), t * liscio(.10, .15, c.hs) * liscio(-.030, -.012, c.hh) * .8); b = mescola(b, srgb('#efe9df'), t * liscio(.135, .165, c.hs) * (1 - liscio(-.040, -.030, c.hh)) * .95); b = mescola(b, srgb('#e6ddd0'), t * np.exp(-((c.hs - .186) / .006) ** 2) * liscio(.013, .020, c.x) * .8)
    b = mescola(b, srgb('#30261f'), t * np.exp(-((c.hs - .168) / .012) ** 2) * liscio(.010, .018, c.x) * (1 - liscio(-.036, -.028, -c.hh * 0 + c.hh * -1 - .06)) * .0)
    b = pelame(c, b); b = lacrimale(c, b, .6); n = naso(c, S, .0205); b = mescola(b, (.010, .009, .010), n); b = narici(c, S, b, .196, -.012, .0115, .0055); b = bocca(c, S, b, .125, -.036, -.031, s=.0025); b = corno_colore(c, b, srgb('#5c4a38'), srgb('#8d7860'))
    z = (c.piede > .5) * (c.y < .034) * (c.m == 0); pelo = .014 + .004 * c.tronco + .003 * c.collo + .012 * su - .0095 * t - .0085 * np.clip(c.zA + c.zP, 0, 1); return finisci(c, b, pelo, S, n, z, (.040, .018, .008), dentro='#d8cdbd', fuori='#86745f')
def velluto(S, H):
    """Il palco d'inverno del capriolo: corto, ancora nel velluto."""
    b = H(.018, .030, .017); P = lambda *v: b + A3(v); out = []
    for r in ([[*P(0, -.008, .002), .0088], [*P(.003, .02, 0), .0082], [*P(.010, .06, -.010), .0072], [*P(.018, .100, -.016), .0068], [*P(.020, .122, -.015), .0052]], [[*P(.012, .062, -.010), .0062], [*P(.013, .075, .008), .0060], [*P(.014, .086, .017), .0042]]):
        V, F = nastro_tubo(curva(A3(r), 4), 7); out += [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
    return out
jA = dict(scap=(.030, .665, .17), spalla=(.068, .505, .285), gomito=(.062, .425, .195), carpo=(.051, .240, .218), nocca=(.046, .066, .212), punta=(.046, 0, .254)); jP = dict(anca=(.058, .605, -.255), ginocchio=(.076, .470, -.166), garretto=(.052, .308, -.330), nocca=(.048, .072, -.303), punta=(.048, 0, -.260))
SPECIE['capriolo'] = completa(dict(voxel=.0040, scala=.55, colore=col_capriolo, materia=materia_zoccoli(.033, .0205), macchie=11, trama=420,
    dorso=[(-.385, .600, .50, .04), (-.35, .670, .475, .070), (-.27, .723, .452, .093), (-.15, .727, .445, .097), (-.02, .710, .402, .107), (.10, .695, .355, .115), (.20, .705, .35, .106), (.28, .700, .365, .090), (.34, .670, .41, .068), (.385, .620, .47, .045)],
    collo=[(.25, .60, .120, .064), (.34, .69, .096, .056), (.41, .80, .074, .047), (.45, .895, .060, .042), (.47, .955, .050, .038)],
    testa=dict(nuca=(.468, .985), giu=28, k=.028, perno=(-.02, -.025), cerniera=(.022, -.034), corna=(.018, .030), profilo=[(-.03, .012, -.050, .026), (0, .026, -.064, .037), (.033, .034, -.071, .0415), (.066, .029, -.070, .039), (.10, .018, -.062, .032), (.138, .009, -.053, .0265), (.17, .003, -.048, .0255), (.195, -.002, -.046, .0245), (.209, -.010, -.039, .0165)],
        palle=[(.048, .021, .030, (.012, .009, .019), .012), (.036, -.042, .029, (.014, .024, .031), .018)], occhio=(.061, .010, .0365, .0128), palpebra=.36, narici=[(.198, -.014, .0062)], labbra=[[(.130, -.036, .0026), (.160, -.034, .0030), (.198, -.032, .0026)]], orecchio=dict(base=(-.006, .012, .032), verso=(.66, .74, -.18), lungo=.142, largo=.036, conca=1.2, guarda=(.35, .05, .94), forma=.58, spesso=.004)),
    jA=jA, jP=jP, rA=dict(spalla=(.036, .072), braccio=(.032, .046), avanti=(.026, .036), polso=(.0165, .0195), stinco=(.0108, .0128), nocca=(.0135, .016), k=.03), rP=dict(coscia=(.044, .089), gamba=(.027, .037), garretto=(.0148, .024), stinco=(.0112, .0145), nocca=(.0135, .0165), k=.03),
    piedeA=zoccolo(jA['nocca'], jA['punta'], .0175, .056, .034), piedeP=zoccolo(jP['nocca'], jP['punta'], .017, .055, .034), coda=[(-.350, .635, .012, .012), (-.370, .612, .012, .011), (-.378, .59, .009, .008), (-.38, .575, .005, .005)],
    schiena=dict(bacino=(-.235, .635), lombi=(-.08, .640), torace=(.10, .615), collo1=(.29, .64), collo2=(.39, .78)), pezzi=lambda S, H: pezzi_comuni(S, H) + velluto(S, H)))

# ═════════ Camoscio: quasi nero d'inverno, la faccia chiara con la striscia scura, le corna a uncino
def col_camoscio(c):
    S = c.S; t = c.testa; b = base(c, srgb('#5a4a3d')); b = mescola(b, srgb('#3a2e26'), np.clip(liscio(.75, 1., c.alto) * c.tronco + c.collo * liscio(.1, .7, c.n[:, 1]) + (1 - liscio(.05, .35, c.alto)) * c.tronco * .5, 0, 1)); b = mescola(b, srgb('#403329'), np.clip(c.zA + c.zP, 0, 1) * .9); b = mescola(b, srgb('#ab977a'), c.collo * liscio(.35, .8, c.n[:, 2] * .7 - c.n[:, 1] * .6) * liscio(.80, .92, c.y) * .75)
    b = mescola(b, srgb('#cbb995'), (1 - liscio(-.12, .02, c.alto)) * c.tronco * liscio(.5, .9, -c.n[:, 1]) * .6); b, su = specchio_anale(c, b, .655, .085, .062, .07, srgb('#eadfc9'), srgb('#33291f'))
    f = base(c, srgb('#ecdfc4')); banda = np.exp(-((c.hh + .003 + .10 * (c.hs - .07)) / .0125) ** 2) * liscio(.030, .055, c.hs) * (1 - liscio(.195, .215, c.hs)) * liscio(.012, .022, c.x); f = mescola(f, srgb('#3a2c22'), np.clip(banda * 1.25, 0, 1)); f = mescola(f, srgb('#4d3d30'), (1 - liscio(.004, .030, c.hs)) * .95); f = mescola(f, srgb('#b59b74'), liscio(.03, .05, c.hh) * liscio(.02, .06, c.hs) * .4)
    b = b * (1 - t[:, None]) + f * t[:, None]; b = pelame(c, b); b = lacrimale(c, b, .4); n = naso(c, S, .022); b = mescola(b, (.012, .010, .011), n); b = narici(c, S, b, .230, -.018, .012, .0060); b = bocca(c, S, b, .150, -.046, -.040, s=.0028); b = corno_colore(c, b, (.010, .009, .008), (.040, .034, .029))
    z = (c.piede > .5) * (c.y < .040) * (c.m == 0); pelo = .022 + .008 * c.tronco * liscio(.6, 1., c.alto) + .012 * c.collo + .006 * su - .0185 * t - .013 * np.clip(c.zA + c.zP, 0, 1); return finisci(c, b, pelo, S, n, z, (.075, .036, .012), dentro='#d9cbb2', fuori='#4a3b2f')
def corna_camoscio(S, H):
    b = H(.040, .034, .019); P = lambda *v: b + A3(v); q = curva(A3([[*P(0, -.015, 0), .0130], [*P(.002, .03, .006), .0128], [*P(.008, .10, .016), .0112], [*P(.016, .160, .012), .0095], [*P(.022, .196, -.012), .0080], [*P(.025, .200, -.045), .0062], [*P(.026, .176, -.068), .0044], [*P(.026, .150, -.072), .0018]]), 6); s = np.arange(len(q)); q[:, 3] *= 1 + .05 * np.sin(s * 1.9) * (s < 22); V, F = nastro_tubo(q, 9); return [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
jA = dict(scap=(.038, .760, .20), spalla=(.084, .565, .325), gomito=(.078, .475, .225), carpo=(.066, .260, .252), nocca=(.060, .080, .246), punta=(.060, 0, .294)); jP = dict(anca=(.072, .665, -.305), ginocchio=(.094, .512, -.203), garretto=(.066, .325, -.382), nocca=(.062, .081, -.356), punta=(.062, 0, -.310))
SPECIE['camoscio'] = completa(dict(voxel=.0044, scala=.64, colore=col_camoscio, materia=materia_zoccoli(.040, .022), macchie=10, trama=380, palpebra=0,
    dorso=[(-.46, .680, .55, .05), (-.42, .748, .52, .088), (-.32, .802, .492, .117), (-.18, .804, .482, .126), (-.02, .796, .438, .138), (.12, .793, .385, .150), (.24, .808, .375, .140), (.33, .803, .385, .120), (.40, .770, .43, .088), (.45, .71, .50, .055)],
    collo=[(.28, .66, .152, .088), (.385, .755, .128, .079), (.465, .86, .102, .067), (.51, .945, .083, .057), (.53, 1.00, .066, .050)],
    testa=dict(nuca=(.525, 1.02), giu=36, k=.032, perno=(-.02, -.03), cerniera=(.026, -.042), corna=(.040, .034), profilo=[(-.035, .014, -.060, .034), (0, .032, -.078, .046), (.038, .040, -.085, .050), (.078, .034, -.082, .046), (.118, .021, -.072, .038), (.16, .009, -.062, .032), (.20, .001, -.056, .029), (.228, -.005, -.053, .028), (.244, -.014, -.045, .019)],
        palle=[(.058, .024, .036, (.014, .011, .022), .014), (.042, -.050, .035, (.016, .028, .037), .02)], occhio=(.072, .010, .0430, .0140), palpebra=.36, narici=[(.232, -.020, .0070)], labbra=[[(.150, -.046, .0030), (.190, -.043, .0034), (.232, -.041, .0028)]], orecchio=dict(base=(-.008, .010, .038), verso=(.62, .76, -.18), lungo=.118, largo=.027, conca=1.25, guarda=(.35, .05, .94), forma=.60, spesso=.004)),
    jA=jA, jP=jP, rA=dict(spalla=(.050, .090), braccio=(.045, .060), avanti=(.038, .050), polso=(.024, .028), stinco=(.0160, .0190), nocca=(.0200, .0235), k=.036), rP=dict(coscia=(.058, .109), gamba=(.038, .049), garretto=(.021, .033), stinco=(.0170, .0210), nocca=(.0200, .0245), k=.036),
    piedeA=zoccolo(jA['nocca'], jA['punta'], .0245, .068, .041), piedeP=zoccolo(jP['nocca'], jP['punta'], .024, .067, .041), coda=[(-.415, .725, .018, .016), (-.450, .695, .018, .016), (-.465, .655, .015, .013), (-.468, .625, .008, .007)],
    schiena=dict(bacino=(-.285, .705), lombi=(-.10, .715), torace=(.12, .690), collo1=(.33, .70), collo2=(.45, .84)), pezzi=lambda S, H: pezzi_comuni(S, H) + corna_camoscio(S, H)))

# ═════════ Stambecco: massiccio, corna a scimitarra coi nodi, barbetta
def col_stambecco(c):
    S = c.S; t = c.testa; b = base(c, srgb('#8b7862')); b = mescola(b, srgb('#a8957c'), liscio(.6, 1., c.alto) * c.tronco * .5); b = mescola(b, srgb('#5c4a3b'), np.exp(-((c.alto - .14) / .13) ** 2) * c.tronco * .85); b = mescola(b, srgb('#e6dccb'), (1 - liscio(-.12, .0, c.alto)) * c.tronco * liscio(.45, .85, -c.n[:, 1])); b = mescola(b, srgb('#6f5c4a'), c.collo * .55)
    g = np.clip(c.zA + c.zP, 0, 1); b = mescola(b, srgb('#4b3b2f'), g * .9); b = mescola(b, srgb('#cbbda6'), g * liscio(.2, .8, -c.n[:, 2]) * c.meta * .8); b, su = specchio_anale(c, b, .745, .080, .055, .06, srgb('#ddd0ba'))
    b = mescola(b, srgb('#8d7961'), t * .8); b = mescola(b, srgb('#66533f'), t * liscio(.012, .04, c.hh) * .6); b = mescola(b, srgb('#c4b299'), t * liscio(.19, .24, c.hs) * .6); b = pelame(c, b); n = naso(c, S, .026); b = mescola(b, (.020, .016, .016), n * .9); b = narici(c, S, b, .256, -.018, .016, .0075); b = bocca(c, S, b, .165, -.058, -.052, s=.0032); b = corno_colore(c, b, srgb('#4a3f35'), srgb('#8c7b68'))
    z = (c.piede > .5) * (c.y < .046) * (c.m == 0); pelo = .017 + .006 * c.collo - .013 * t - .010 * g + .055 * t * np.exp(-((c.hs - .16) / .035) ** 2) * liscio(.5, .95, -c.n[:, 1]) * (c.x < .022); return finisci(c, b, pelo, S, n, z, (.16, .085, .025), dentro='#d3c4ab', fuori='#7d6a55')
def corna_stambecco(S, H):
    b = H(.036, .040, .030); q = curva(A3([[*(b + A3(v)), r, r2] for v, r, r2 in (((-.002, -.022, .004), .028, .040), ((.010, .07, .012), .0275, .040), ((.034, .21, -.010), .0265, .038), ((.066, .34, -.075), .0245, .035), ((.102, .44, -.180), .0215, .031), ((.138, .490, -.310), .0180, .026), ((.168, .485, -.430), .0130, .019), ((.186, .445, -.520), .0070, .010), ((.194, .41, -.560), .002, .003))]), 14)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]; nodi = np.exp(-(((s / .047) % 1 - .5) / .20) ** 2) * liscio(.02, .06, s) * (1 - liscio(.60, .76, s)); V, F = nastro_tubo(np.c_[q[:, :3], q[:, 3] * (1 + .10 * nodi), q[:, 4] * (1 + .04 * nodi)], 12)
    n = len(q); T = np.gradient(q[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; av = np.cross([1., 0, 0], T); av *= np.sign(av[:, 2:3] + 1e-9); av /= np.linalg.norm(av, axis=1)[:, None] # i nodi stanno davanti
    for i in range(n):
        k = slice(i * 12, i * 12 + 12); d = V[k] - q[i, :3]; f = np.clip((d @ av[i]) / (np.linalg.norm(d, axis=1) + 1e-9), 0, 1); V[k] += av[i] * (.013 * nodi[i] * f ** 1.5 * (q[i, 3] / .027))[:, None]
    return [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
jA = dict(scap=(.046, .875, .24), spalla=(.106, .645, .395), gomito=(.100, .535, .275), carpo=(.086, .285, .306), nocca=(.080, .090, .299), punta=(.080, 0, .354)); jP = dict(anca=(.092, .750, -.355), ginocchio=(.120, .576, -.236), garretto=(.086, .355, -.442), nocca=(.082, .091, -.414), punta=(.082, 0, -.361))
SPECIE['stambecco'] = completa(dict(voxel=.0050, scala=.72, colore=col_stambecco, materia=materia_zoccoli(.046, .026), macchie=9, trama=340,
    dorso=[(-.54, .780, .62, .06), (-.49, .855, .57, .106), (-.37, .900, .528, .143), (-.20, .899, .515, .157), (-.02, .892, .46, .171), (.15, .898, .40, .184), (.29, .925, .39, .172), (.40, .918, .41, .148), (.48, .870, .47, .108), (.53, .79, .56, .065)],
    collo=[(.34, .74, .188, .112), (.45, .845, .168, .102), (.535, .94, .138, .090), (.59, 1.01, .113, .077), (.615, 1.055, .090, .066)],
    testa=dict(nuca=(.605, 1.08), giu=36, k=.036, perno=(-.025, -.035), cerniera=(.03, -.05), corna=(.036, .040), profilo=[(-.04, .018, -.075, .044), (0, .040, -.096, .058), (.045, .052, -.103, .063), (.09, .047, -.100, .058), (.135, .032, -.090, .048), (.18, .016, -.079, .042), (.222, .005, -.072, .040), (.255, -.002, -.068, .038), (.274, -.013, -.058, .027)],
        palle=[(.070, .030, .046, (.017, .014, .028), .016), (.05, -.060, .044, (.020, .034, .045), .024)], occhio=(.086, .014, .0545, .0155), palpebra=.32, narici=[(.260, -.021, .0085)], labbra=[[(.165, -.058, .0036), (.21, -.055, .0040), (.262, -.052, .0034)]], orecchio=dict(base=(-.012, .006, .050), verso=(.90, .34, -.24), lungo=.115, largo=.029, conca=1.2, guarda=(.35, .05, .94), forma=.60, spesso=.005)),
    jA=jA, jP=jP, rA=dict(spalla=(.062, .114), braccio=(.058, .078), avanti=(.050, .064), polso=(.033, .038), stinco=(.0235, .0270), nocca=(.0280, .0330), k=.045), rP=dict(coscia=(.073, .136), gamba=(.049, .061), garretto=(.028, .042), stinco=(.0240, .0290), nocca=(.0280, .0340), k=.045),
    piedeA=zoccolo(jA['nocca'], jA['punta'], .034, .082, .047), piedeP=zoccolo(jP['nocca'], jP['punta'], .033, .080, .047), coda=[(-.485, .835, .022, .018), (-.525, .80, .022, .018), (-.545, .75, .018, .015), (-.548, .71, .010, .008)],
    schiena=dict(bacino=(-.33, .795), lombi=(-.12, .800), torace=(.14, .775), collo1=(.39, .78), collo2=(.52, .92)), pezzi=lambda S, H: pezzi_comuni(S, H) + corna_stambecco(S, H)))

# ═════════ Lupo: bocca modellata socchiusa, coi denti; chiudendola in movimento le labbra combaciano
def denti(S, H, d):
    """d: righe (lungo, alto, lato, altezza, raggio, verso)."""
    out = []; a = np.radians(S['testa']['giu']); su = np.array([0, np.cos(a), np.sin(a)])
    for q, h, x, L, r, v in d:
        G = H if v < 0 else S['_Hm']; p = G(q, h, x); V, F = nastro_tubo([[*p, r], [*(p + su * v * L * .55), r * .72], [*(p + su * v * L), r * .12]], 6)
        for M in ((V, F), specchio(V, F)): out.append((M, 'testa' if v < 0 else 'mascella', 6, (0, 0, 1)))
    return out
def lingua(S, H, P):
    V, F = nastro_tubo(curva(A3([[*S['_Hm'](q, h), r, r * .32] for q, h, r in P]), 3), 8); return [((V, F), 'mascella', 8, (0, 0, 1))]
def bocca_dentro(c, b, alto, q0, h1, h2, x):
    """Dentro la bocca socchiusa: gengive e buio."""
    m = (c.testa > .5) * (c.m == 0) * liscio(q0 - .01, q0 + .01, c.hs) * liscio(.35, .75, np.abs(c.nn_su)) * (c.x < x) * (((c.hh > h1 - .006) & (c.nn_su < 0) & (c.masc < .5)) | ((c.masc >= .5) & (c.nn_su > 0))); b = mescola(b, (.050, .012, .012), m); b = np.where((c.m == 6)[:, None], A3((.62, .58, .48)) * np.ones_like(b), b); return np.where((c.m == 8)[:, None], A3((.33, .085, .085)) * (.8 + .4 * c.fine)[:, None], b)
def materia_zampe(alto, r_naso, giu=0.):
    def f(c): return np.where(naso(c, c.S, r_naso, giu) > .5, 1., np.where((c.piede > .5) & (c.hs * 0 + c.y < alto) & (c.n[:, 2] > .55), 7., 0.))
    return f
def col_lupo(c):
    S = c.S; t = c.testa; k = S['scala'] / .60; c.nn_su = c.n @ c.su; b = base(c, srgb('#b3a189')); mant = liscio(.52, .92, c.alto + .22 * (c.nv - .5)) * c.tronco + c.collo * liscio(-.05, .55, c.n[:, 1]) * .8; b = mescola(b, srgb('#6a5a4a'), np.clip(mant, 0, 1) * .9); b = mescola(b, srgb('#2a241f'), np.clip(mant, 0, 1) * liscio(.38, .80, c.ciocche2 * .6 + c.ciocche * .4 + .25 * (c.alto - .8)) * .85)
    b = mescola(b, srgb('#cbbca4'), (1 - liscio(.0, .30, c.alto)) * c.tronco * .85); b = mescola(b, srgb('#c9b99f'), c.collo * liscio(.0, .7, c.n[:, 2] * .5 - c.n[:, 1]) * .85); g = np.clip(c.zA + c.zP, 0, 1); b = mescola(b, srgb('#bba88c'), g * .95); b = mescola(b, srgb('#4d4238'), c.zA * np.exp(-((c.x - .062 * k) / (.010 * k)) ** 2) * liscio(.4, .8, c.n[:, 2]) * liscio(.12 * k, .2 * k, c.y) * .75)
    f = base(c, srgb('#a3917a')); f = mescola(f, srgb('#756656'), liscio(.018 * k, .042 * k, c.hh) * .7); f = mescola(f, srgb('#e4d9c6'), np.clip((1 - liscio(-.040 * k, -.012 * k, c.hh)) * liscio(.02 * k, .06 * k, c.hs), 0, 1)); f = mescola(f, srgb('#85725e'), np.exp(-(c.x / (.018 * k)) ** 2) * liscio(.11 * k, .15 * k, c.hs) * liscio(-.02 * k, 0, c.hh) * .8); f = mescola(f, srgb('#efe6d6'), np.exp(-(((c.hs - .100 * k) / (.012 * k)) ** 2 + ((c.hh - .034 * k) / (.007 * k)) ** 2)) * (c.x > .015 * k) * .7); f = mescola(f, srgb('#e4d9c6'), c.masc * .8)
    b = b * (1 - t[:, None]) + f * t[:, None]; b = mescola(b, srgb('#2c2621'), c.coda * np.clip(liscio(.36 * k, .30 * k, c.y) if False else 1 - liscio(.30 * k, .37 * k, c.y), 0, 1) * .85); b = mescola(b, srgb('#3a322b'), c.coda * liscio(.55, .8, c.ciocche2) * .5)
    b = pelame(c, b); n = naso(c, S, .0185 * k); b = mescola(b, (.008, .007, .008), n); b = narici(c, S, b, .248 * k, -.016 * k, .0095 * k, .0040 * k); b = mescola(b, (.012, .008, .008), t * (c.m == 0) * liscio(.085 * k, .105 * k, c.hs) * np.exp(-((c.hh + .0425 * k) / (.0035 * k)) ** 2) * .9 * (c.masc < .5)); b = bocca_dentro(c, b, 0, .075 * k, -.044 * k, -.06 * k, .024 * k)
    pelo = .026 + .014 * c.tronco * liscio(.55, 1., c.alto) + .022 * c.collo + .020 * c.coda - .020 * t + .016 * t * (1 - liscio(.02 * k, .07 * k, c.hs)) * liscio(.03 * k, .06 * k, c.x) - .018 * g + .006 * c.zP; pelo = pelo * k; dentro = (np.abs(c.nn_su) > .5) * (c.hs > .08 * k) * (c.x < .024 * k) * (c.hh < -.036 * k) * (c.hh > -.066 * k) * t > .5
    return finisci(c, b, np.where(dentro, .001, pelo), S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.42, .235, .055), True, dentro='#cbbba3', fuori='#806c58')
jA = dict(scap=(.040, .700, .19), spalla=(.074, .525, .315), gomito=(.071, .430, .205), carpo=(.067, .165, .234), nocca=(.065, .058, .262), punta=(.065, 0, .325)); jP = dict(anca=(.064, .605, -.315), ginocchio=(.084, .425, -.200), garretto=(.064, .225, -.420), nocca=(.062, .054, -.385), punta=(.062, 0, -.325))
LUPO = dict(voxel=.0042, triangoli=12500, scala=.60, colore=col_lupo, materia=materia_zampe(.030, .0185), macchie=10, trama=360, separa=True, legaBocca=.004, uovo=.10,
    dorso=[(-.47, .605, .52, .05), (-.43, .685, .47, .088), (-.33, .725, .455, .106), (-.18, .715, .455, .106), (-.02, .705, .41, .120), (.13, .715, .37, .130), (.25, .742, .37, .122), (.34, .735, .40, .102), (.41, .690, .46, .072), (.45, .64, .52, .045)],
    collo=[(.28, .62, .125, .088), (.38, .70, .120, .088), (.46, .775, .106, .084), (.52, .83, .092, .076), (.545, .855, .080, .069)],
    baffi=(.218, -.026, 7, .085), testa=dict(nuca=(.535, .870), giu=13, k=.030, kSotto=.004, perno=(-.02, -.025), cerniera=(.050, -.046), aperta=.20, corna=(0, .03), uovo=.05, profilo=[(-.04, .012, -.078, .056), (0, .040, -.088, .070), (.045, .050, -.080, .072), (.083, .042, -.064, .061), (.113, .023, -.050, .047), (.1405, .011, -.0445, .0385), (.1792, .006, -.0435, .0345), (.2179, .004, -.0420, .0305), (.2411, -.002, -.0385, .0240), (.2497, -.008, -.0330, .0165)],
        sotto=[(.05, -.036, -.092, .040), (.1, -.042, -.086, .034), (.1448, -.0445, -.076, .0265), (.1878, -.0440, -.070, .0215), (.2153, -.0430, -.064, .0165)],
        palle=[(.090, .030, .032, (.010, .008, .022), .012), (.045, -.040, .050, (.020, .034, .038), .018)], labbro=[[(.085, -.050, .046, .006, .013), (.113, -.046, .038, .0055, .0135), (.145, -.044, .0305, .005, .0135), (.180, -.043, .0265, .005, .0130), (.210, -.041, .0225, .005, .0115), (.232, -.037, .0150, .005, .0090)]], scavi=[(.098, .013, .053, (.012, .012, .016), .012)], occhio=(.094, .0125, .0350, .0100), sguardo=(.62, .16, .77), palpebra=.24, narici=[(.2463, -.0155, .0058)], orecchio=dict(base=(-.004, .030, .044), verso=(.26, .95, -.10), lungo=.098, largo=.038, conca=.95, guarda=(.50, .05, .86), forma=.50, spesso=.005)),
    jA=jA, jP=jP, rA=dict(spalla=(.046, .088), braccio=(.042, .056), avanti=(.032, .040), polso=(.0245, .0270), stinco=(.0220, .0235), nocca=(.0265, .0265), k=.036), rP=dict(coscia=(.052, .112), gamba=(.035, .054), garretto=(.0190, .0300), stinco=(.0190, .0225), nocca=(.0255, .0255), k=.036),
    piedeA=zampa(jA['nocca'], jA['punta'], .036, .048), piedeP=zampa(jP['nocca'], jP['punta'], .034, .045), coda=[(-.42, .665, .034, .030), (-.48, .615, .046, .046), (-.525, .52, .056, .056), (-.548, .41, .052, .052), (-.558, .315, .036, .036), (-.56, .255, .012, .012)],
    schiena=dict(bacino=(-.295, .640), lombi=(-.10, .635), torace=(.12, .610), collo1=(.32, .640), collo2=(.44, .755)), sfuma=.012,
    pezzi=lambda S, H: pezzi_comuni(S, H) + denti(S, H, [(.2188, -.0395, .0185, .019, .0042, -1), (.1861, -.0415, .0235, .007, .0036, -1), (.1637, -.0420, .0255, .008, .0042, -1), (.1362, -.0425, .0285, .011, .0056, -1), (.2377, -.036, .005, .006, .0028, -1), (.2386, -.036, .011, .007, .0030, -1), (.2102, -.0445, .0125, .016, .0036, 1), (.1749, -.0450, .0175, .007, .0036, 1), (.1448, -.0455, .0210, .009, .0046, 1)]) + lingua(S, H, [(.07, -.050, .018), (.1276, -.0455, .018), (.1706, -.0450, .015), (.1981, -.0450, .010)]))
SPECIE['lupo'] = completa(dict(LUPO))

# ═════════ Volpe rossa
def col_volpe(c):
    S = c.S; t = c.testa; c.nn_su = c.n @ c.su; b = base(c, srgb('#c07a3c')); b = mescola(b, srgb('#a5602b'), liscio(.6, .98, c.alto) * c.tronco * .8); b = mescola(b, srgb('#8f8176'), c.coscia * .35 + (1 - liscio(.1, .45, c.alto)) * c.tronco * .45); b = mescola(b, srgb('#ddd2c4'), (1 - liscio(-.05, .16, c.alto)) * c.tronco); b = mescola(b, srgb('#eee7dc'), c.collo * liscio(.05, .55, c.n[:, 2] * .55 - c.n[:, 1] * .9)); g = np.clip(c.zA + c.zP, 0, 1); b = mescola(b, srgb('#a8642f'), g * .7); b = mescola(b, srgb('#241d19'), np.clip(g * (1 - liscio(.075, .150, c.y + .03 * (c.nv - .5))), 0, 1) * .95)
    f = base(c, srgb('#c27c3e')); f = mescola(f, srgb('#f1ebe1'), np.clip((1 - liscio(-.020, -.004, c.hh + .10 * (c.hs - .05) - .25 * np.maximum(0, c.x - .020))) * liscio(-.01, .02, c.hs), 0, 1)); f = mescola(f, srgb('#5b3a26'), np.exp(-((c.hh + .004) / .006) ** 2) * liscio(.062, .078, c.hs) * (1 - liscio(.100, .115, c.hs)) * liscio(.006, .012, c.x) * .55); f = mescola(f, srgb('#efe8de'), c.masc * .9); b = b * (1 - t[:, None]) + f * t[:, None]
    fine = np.linalg.norm(c.p - c.J['codaF'], axis=1); b = mescola(b, srgb('#7d5a42'), c.coda * liscio(.5, .8, c.ciocche2) * .6); b = mescola(b, srgb('#f3eee6'), c.coda * (1 - liscio(.060, .085, fine + .03 * (c.nv - .5)))); b = pelame(c, b); n = naso(c, S, .0085); b = mescola(b, (.008, .007, .008), n); b = bocca(c, S, b, .070, -.0215, -.0185, s=.0016)
    pelo = .020 + .006 * c.tronco + .010 * c.collo + .026 * c.coda - .0150 * t + .008 * t * (1 - liscio(.0, .035, c.hs)) - .0150 * g; b, pelo = finisci(c, b, pelo, S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.40, .22, .050), True, dentro='#e6dbcc', fuori='#2a211c'); return b, pelo
VOLPE = scala_scheda(LUPO, .5, colore=col_volpe, materia=materia_zampe(.015, .0085), macchie=18, trama=620, separa=False, triangoli=10500, legaBocca=.02, sfuma=.006, coda=[(-.205, .335, .018, .018), (-.265, .295, .030, .030), (-.335, .235, .043, .043), (-.415, .175, .046, .046), (-.490, .135, .036, .036), (-.545, .115, .012, .012)], kCoda=.015, morbido=.5, pezzi=pezzi_comuni)
VOLPE['testa'] = dict(nuca=(.268, .430), giu=14, k=.016, perno=(-.01, -.012), cerniera=(.024, -.022), corna=(0, .015), uovo=.05, profilo=[(-.02, .004, -.036, .025), (0, .018, -.041, .034), (.022, .0225, -.040, .0355), (.044, .017, -.035, .029), (.064, .005, -.030, .0195), (.085, -.003, -.0265, .0140), (.110, -.008, -.0245, .0110), (.130, -.0105, -.0230, .0093), (.141, -.0135, -.0200, .0062)],
    palle=[(.046, .0135, .016, (.005, .004, .011), .006), (.022, -.019, .026, (.010, .016, .018), .010)], occhio=(.0475, .0065, .0180, .0056), sguardo=(.62, .16, .77), palpebra=.22, narici=[(.139, -.0148, .0026)], labbra=[[(.066, -.0225, .0016), (.095, -.0205, .0017), (.136, -.0190, .0013)]], orecchio=dict(base=(-.003, .013, .022), verso=(.32, .94, -.06), lungo=.078, largo=.0235, conca=.95, guarda=(.45, .05, .89), forma=.40, spesso=.003))
VOLPE['baffi'] = (.128, -.017, 7, .070); VOLPE['coloreBaffi'] = (.02, .018, .016)
VOLPE['collo'] = [(.14, .310, .060, .042), (.19, .350, .056, .040), (.23, .385, .049, .038), (.258, .412, .043, .035), (.268, .425, .038, .033)]
SPECIE['volpe'] = completa(VOLPE)

# ═════════ Il cane del rifugio: un bovaro bernese
def col_cane(c):
    S = c.S; t = c.testa; nero = base(c, (.013, .012, .012)); b = nero.copy(); g = np.clip(c.zA + c.zP, 0, 1); rosso = srgb('#8a4b22'); bianco = srgb('#efece6')
    b = mescola(b, bianco, np.clip(c.collo + c.tronco, 0, 1) * liscio(.35, .75, c.n[:, 2] * .8 - c.n[:, 1] * .35 + .15 * (c.nv - .5)) * (c.z > .18) * (1 - liscio(.050, .085, c.x))); b = mescola(b, rosso, g * liscio(.42, .30, c.y) if False else g * (1 - liscio(.30, .42, c.y)) * .95); b = mescola(b, bianco, np.clip(1 - liscio(.045, .085, c.y + .04 * (c.nv - .5)), 0, 1) * g)
    f = nero.copy(); f = mescola(f, rosso, np.clip((1 - liscio(-.045, -.018, c.hh)) * liscio(.02, .06, c.hs), 0, 1)); f = mescola(f, rosso, np.exp(-(((c.hs - .088) / .010) ** 2 + ((c.hh - .034) / .007) ** 2)) * (c.x > .014)); f = mescola(f, bianco, 1 - liscio(.006, .012, c.x - .016 * liscio(.12, .17, c.hs))); f = mescola(f, bianco, liscio(.15, .185, c.hs) * .95); b = b * (1 - t[:, None]) + f * t[:, None]
    b = mescola(b, bianco, c.coda * (1 - liscio(.03, .06, np.linalg.norm(c.p - c.J['codaF'], axis=1)))); b = pelame(c, b, .5, .25); n = naso(c, S, .027, .0055); b = mescola(b, (.010, .009, .010), n); b = bocca(c, S, b, .098, -.063, -.047, s=.003); pelo = .026 + .008 * c.tronco + .010 * c.collo + .022 * c.coda - .020 * t - .016 * g; return finisci(c, b, pelo, S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.065, .028, .011), True, dentro='#4a3a30', fuori='#1e1b1a')
CANE = scala_scheda(LUPO, .90, nasoAvanti=.3, colore=col_cane, materia=materia_zampe(.028, .027, .0055), macchie=9, trama=360, separa=False, legaBocca=.02, pezzi=pezzi_comuni, coda=[(-.38, .600, .032, .028), (-.44, .555, .042, .042), (-.485, .47, .050, .050), (-.515, .37, .046, .046), (-.545, .295, .032, .032), (-.570, .26, .012, .012)])
CANE['baffi'] = (.180, -.040, 5, .05)
CANE['dorso'] = [(z * .92, t, b - .028, w * 1.24) for z, t, b, w in CANE['dorso']]; CANE['collo'] = [(z, y, r * 1.06, w * 1.12) for z, y, r, w in CANE['collo']]
for q in ('jA', 'jP'): CANE[q] = {k: (v[0] * 1.16, v[1], v[2]) for k, v in CANE[q].items()}
for q in ('rA', 'rP'): CANE[q] = {k: (tuple(e * 1.18 for e in v) if k != 'k' else v) for k, v in CANE[q].items()}
CANE['piedeA'] = zampa(CANE['jA']['nocca'], CANE['jA']['punta'], .042, .050); CANE['piedeP'] = zampa(CANE['jP']['nocca'], CANE['jP']['punta'], .040, .047)
CANE['testa'] = dict(nuca=(.482, .795), giu=12, k=.026, perno=(-.02, -.025), cerniera=(.05, -.048), corna=(0, .03), uovo=.04, profilo=[(-.04, .014, -.080, .058), (0, .048, -.092, .076), (.045, .062, -.092, .082), (.080, .054, -.090, .073), (.103, .020, -.086, .055), (.130, .009, -.082, .048), (.162, .007, -.081, .047), (.183, .004, -.077, .040), (.202, -.002, -.066, .029), (.213, -.006, -.044, .017)],
    palle=[(.084, .040, .036, (.011, .010, .022), .012), (.045, -.045, .054, (.022, .036, .038), .018), (.216, -.017, 0, (.0175, .0125, .010), .004)], occhio=(.092, .021, .0420, .0118), sguardo=(.52, .10, .85), palpebra=.16, narici=[(.2245, -.018, .0070)], labbra=[[(.095, -.062, .0034), (.145, -.063, .0042), (.198, -.050, .0032)]], orecchio=dict(base=(.004, .028, .060), verso=(.46, -.86, .16), lungo=.125, largo=.047, conca=.55, guarda=(-.8, -.3, .3), forma=.5, spesso=.009))
SPECIE['cane'] = completa(CANE)

# ═════════ Lepre variabile, bianca con le punte delle orecchie nere
def col_lepre(c):
    S = c.S; t = c.testa; b = base(c, (.80, .80, .79)); b = mescola(b, srgb('#cfc6ba'), liscio(.7, 1., c.alto) * c.tronco * .30); b = mescola(b, srgb('#cbbfae'), t * liscio(.0, .02, c.hh) * .30); b = pelame(c, b, .22, .14); n = naso(c, S, .0075); b = mescola(b, srgb('#8b6b62'), n * .8); b = bocca(c, S, b, .074, -.027, -.0225, .7, s=.0012)
    pelo = .013 + .005 * c.tronco - .0090 * t - .006 * np.clip(c.zA, 0, 1) - .002 * c.zP + .008 * c.coda; b, pelo = finisci(c, b, pelo, S, n, (c.piede > 5) * 1., (.060, .028, .010), True, dentro='#d9cdc4', fuori='#ece8e2'); punta = (c.orecchio > .8) * (1 - liscio(.016, .022, np.linalg.norm(c.p * [0, 1, 1] - (c.J['orecchioS'] + A3(S['testa']['orecchio']['verso']) / np.linalg.norm(S['testa']['orecchio']['verso']) * S['testa']['orecchio']['lungo']) * [0, 1, 1], axis=1))); return mescola(b, (.015, .013, .012), punta), pelo
jA = dict(scap=(.018, .185, .085), spalla=(.036, .138, .135), gomito=(.034, .102, .088), carpo=(.031, .044, .108), nocca=(.029, .018, .114), punta=(.029, 0, .150)); jP = dict(anca=(.032, .158, -.125), ginocchio=(.054, .108, -.045), garretto=(.046, .036, -.152), nocca=(.043, .017, -.078), punta=(.043, 0, -.026))
SPECIE['lepre'] = completa(dict(baffi=(.092, -.019, 8, .062), petto=.5, voxel=.0019, triangoli=8500, scala=.24, colore=col_lepre, materia=materia_zampe(0., .0075), macchie=26, trama=900, sfuma=.006, morbido=.35, kCoda=.01, ombra=(.006, .014, .026), livelli=((1900, .3), (520, .15)),
    dorso=[(-.215, .160, .100, .030), (-.190, .207, .072, .057), (-.13, .238, .062, .069), (-.05, .232, .068, .065), (.03, .207, .083, .057), (.10, .197, .093, .050), (.145, .192, .105, .041), (.17, .175, .12, .025)], collo=[(.11, .165, .042, .034), (.15, .195, .037, .032), (.175, .22, .033, .030), (.185, .235, .029, .028)],
    testa=dict(nuca=(.18, .245), giu=22, k=.012, perno=(-.008, -.010), cerniera=(.012, -.018), corna=(0, .01), profilo=[(-.018, .006, -.032, .021), (0, .0145, -.038, .0265), (.022, .0185, -.040, .0285), (.045, .0160, -.0395, .0275), (.066, .0110, -.0375, .0250), (.084, .0055, -.0350, .0225), (.097, -.0015, -.0320, .0185), (.104, -.009, -.0265, .0110)],
        palle=[(.030, .010, .019, (.007, .005, .011), .005), (.024, -.022, .019, (.009, .013, .017), .008)], occhio=(.040, .0000, .0232, .0080), sguardo=(.97, .05, .22), palpebra=.40, narici=[(.101, -.0125, .0024)], labbra=[[(.076, -.0265, .0014), (.102, -.0225, .0014)]], orecchio=dict(base=(-.006, .009, .0115), verso=(.20, .92, -.38), lungo=.098, largo=.0175, conca=1.5, guarda=(.55, .05, .83), forma=.55, spesso=.0025)),
    jA=jA, jP=jP, rA=dict(spalla=(.018, .030), braccio=(.015, .020), avanti=(.0125, .0145), polso=(.0090, .0095), stinco=(.0088, .0090), nocca=(.0100, .0095), k=.012), rP=dict(coscia=(.028, .052), gamba=(.019, .025), garretto=(.0110, .0130), stinco=(.0105, .0110), nocca=(.0135, .0120), k=.014),
    piedeA=zampa(jA['nocca'], jA['punta'], .0125, .016), piedeP=zampa(jP['nocca'], jP['punta'], .0165, .018), coda=[(-.200, .165, .016, .016), (-.222, .168, .020, .020), (-.238, .175, .016, .016), (-.246, .182, .006, .006)], schiena=dict(bacino=(-.125, .185), lombi=(-.05, .175), torace=(.045, .155), collo1=(.12, .165), collo2=(.155, .200))))

# ═════════ Marmotta
def col_marmotta(c):
    S = c.S; t = c.testa; b = base(c, srgb('#9b8468')); b = mescola(b, srgb('#5f4d3c'), liscio(.55, .95, c.alto + .3 * (c.nv - .5)) * c.tronco * .7); b = mescola(b, srgb('#b98f5c'), (1 - liscio(.05, .4, c.alto)) * c.tronco * .8); b = mescola(b, srgb('#c09a66'), np.clip(c.zA + c.zP, 0, 1) * .7); f = mescola(base(c, srgb('#6a5746')), srgb('#cdbca2'), liscio(.060, .078, c.hs)); f = mescola(f, srgb('#a58c6e'), (1 - liscio(-.03, -.01, c.hh)) * .7); b = b * (1 - t[:, None]) + f * t[:, None]; b = mescola(b, srgb('#2e251e'), c.coda * liscio(.3, .9, (c.J['coda1'][2] - c.z) / .13) * .9)
    b = pelame(c, b); n = naso(c, S, .0085); b = mescola(b, (.018, .013, .012), n); b = bocca(c, S, b, .072, -.028, -.022, .8, s=.0014); m = (t > .5) * (c.m == 0) * (np.abs(c.hh + .0245) < .0035) * (c.x < .005) * (c.hs > .094); b = mescola(b, srgb('#e2a94e'), m * .9); pelo = .015 + .004 * c.tronco + .006 * c.coda - .0095 * t - .006 * np.clip(c.zA + c.zP, 0, 1); return finisci(c, b, pelo, S, n, (c.piede > .5) * (c.y < .010) * (c.n[:, 2] > .3) * 1., (.020, .010, .006), True, dentro='#7d6650', fuori='#6a5644')
jA = dict(scap=(.030, .165, .115), spalla=(.056, .112, .150), gomito=(.056, .078, .100), carpo=(.052, .034, .125), nocca=(.050, .014, .130), punta=(.050, 0, .168)); jP = dict(anca=(.044, .120, -.135), ginocchio=(.074, .080, -.075), garretto=(.060, .030, -.150), nocca=(.056, .014, -.098), punta=(.056, 0, -.052))
SPECIE['marmotta'] = completa(dict(baffi=(.092, -.018, 7, .050), petto=.4, coloreBaffi=(.03, .025, .02), voxel=.0021, triangoli=8500, scala=.28, colore=col_marmotta, materia=materia_zampe(.010, .0085), macchie=22, trama=800, sfuma=.006, morbido=.4, kCoda=.014, ombra=(.006, .014, .026), livelli=((1900, .3), (520, .15)),
    dorso=[(-.235, .13, .062, .040), (-.20, .175, .042, .078), (-.12, .207, .034, .101), (-.02, .207, .034, .105), (.08, .195, .040, .094), (.15, .185, .055, .076), (.19, .168, .08, .05)], collo=[(.14, .13, .056, .057), (.18, .155, .051, .052), (.205, .175, .046, .047), (.215, .185, .041, .042)],
    testa=dict(nuca=(.21, .19), giu=14, k=.014, perno=(-.008, -.012), cerniera=(.014, -.022), corna=(0, .015), profilo=[(-.02, .010, -.045, .033), (0, .0225, -.050, .041), (.025, .0275, -.051, .0445), (.05, .0215, -.047, .0395), (.072, .011, -.040, .0305), (.09, .001, -.036, .0240), (.102, -.007, -.030, .0155)],
        palle=[(.046, .013, .028, (.006, .005, .010), .005), (.036, -.022, .030, (.013, .016, .022), .010)], occhio=(.050, .0075, .0325, .0060), sguardo=(.88, .15, .42), palpebra=.35, narici=[(.101, -.0150, .0028)], labbra=[[(.072, -.028, .0016), (.100, -.024, .0018)]], orecchio=dict(base=(.000, .010, .037), verso=(.70, .66, -.30), lungo=.024, largo=.015, conca=.9, guarda=(.45, .05, .89), forma=.5, spesso=.003)),
    jA=jA, jP=jP, rA=dict(spalla=(.024, .034), braccio=(.021, .024), avanti=(.0185, .0200), polso=(.0140, .0140), stinco=(.0130, .0125), nocca=(.0145, .0120), k=.016), rP=dict(coscia=(.034, .046), gamba=(.024, .028), garretto=(.0155, .0160), stinco=(.0140, .0135), nocca=(.0160, .0130), k=.018),
    piedeA=zampa(jA['nocca'], jA['punta'], .0165, .016), piedeP=zampa(jP['nocca'], jP['punta'], .0175, .016), coda=[(-.215, .110, .020, .020), (-.265, .085, .024, .024), (-.320, .065, .024, .022), (-.362, .055, .010, .010)], schiena=dict(bacino=(-.135, .140), lombi=(-.05, .140), torace=(.05, .130), collo1=(.14, .135), collo2=(.18, .160))))
