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
    V, F, M = palpebre(S['_s'], c, g, r, obliquo=T.get('obliquo', 0.), alto=T.get('apre', (.56, .46))[0], basso=T.get('apre', (.56, .46))[1], avanti=av); d = -av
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
    if 'tartufo' in S['testa']: # centro e misure del tartufo: lungo, alto, di lato
        q, h, r1, r2, r3 = S['testa']['tartufo']; e = np.sqrt((np.maximum(q - c.hs, 0) / r1) ** 2 + ((c.hh - h) / r2) ** 2 + (c.x / r3) ** 2); return (1 - liscio(.90, 1.02, e)) * (c.testa > .5) * (c.m == 0)
    p = S['testa']['profilo'][-1]; dh = c.hs - p[0] + raggio * .35; q = np.sqrt((np.where(dh > 0, dh * S.get('nasoAvanti', 1.), dh) / raggio) ** 2 + ((c.hh - (p[1] * .55 + p[2] * .45) - giu) / (raggio * .9)) ** 2 + (c.x / (raggio * 1.25)) ** 2); return (1 - liscio(.86, 1.02, q)) * (c.testa > .5) * (c.m == 0)
def narici(c, S, col, q, h, x, r):
    d = np.sqrt(((c.hs - q) / (r * 1.5)) ** 2 + ((c.hh - h) / r) ** 2 + ((c.x - x) / r) ** 2); return mescola(col, (.006, .004, .004), (1 - liscio(.55, 1., d)) * (c.testa > .5) * (c.m == 0))
def bocca(c, S, col, q0, h0, h1, forte=.8, s=.0045):
    """La riga della bocca: da q0 (angolo) alla punta."""
    p = S['testa']['profilo'][-1]; t = np.clip((c.hs - q0) / (p[0] - q0), 0, 1); d = np.abs(c.hh - (h0 + (h1 - h0) * t)); return mescola(col, (.012, .008, .007), np.exp(-(d / s) ** 2) * liscio(-.01, .01, c.hs - q0) * forte * (c.testa > .5) * (c.m == 0))
def pelame(c, col, forza=.30, grosse=.11):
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
def unghie(S):
    out = []
    for t, p, d, L, r in S.get('_unghie', []):
        d = A3(d) / np.linalg.norm(d); p = A3(p); V, F = nastro_tubo(curva(A3([[*(p - d * L * .45), r, r * 1.15], [*(p + d * L * .15), r * .92, r * 1.1], [*(p + d * L * .55 + [0, -L * .10, 0]), r * .6, r * .8], [*(p + d * L * .82 + [0, -L * .30, 0]), r * .15, r * .2]]), 3), 6); F = F[(V[F][:, :, 1] > -.05).all(1)]; V[:, 1] = np.maximum(V[:, 1], .0005)
        out += [((V, F), f'piede{t}S', 7, d), (specchio(V, F), f'piede{t}D', 7, d * [-1, 1, 1])]
    return out
def pezzi_comuni(S, H):
    a = np.radians(S['testa']['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); return unghie(S) + occhi(S, H, av) + orecchie(S, H, av) + (baffi(S, H, av) if 'baffi' in S else [])
def materia_zoccoli(alto, r_naso, giu=0.):
    def f(c): return np.where(naso(c, c.S, r_naso, giu) > .5, 1., np.where((c.piede > .5) & (c.y < alto), 2., 0.))
    return f
def completa(S):
    S.setdefault('ossa', ossa); S.setdefault('segmenti', segmenti); S.setdefault('verso', verso); S.setdefault('pezzi', pezzi_comuni); S.setdefault('scala', 1.)
    if 'fianchi' in S:
        k = S.get('testaK', 1.) # testa più grande o più piccola, senza toccare le proporzioni del muso
        if k != 1.:
            f = lambda v: v * k if isinstance(v, (int, float)) else type(v)(f(q) for q in v); T = S['testa']; o = T['orecchio']; g = lambda r, n: tuple(v * k if i < n else v for i, v in enumerate(r))
            T = {a: (b if a in ('giu', 'aperta', 'obliquo', 'sguardo', 'apre', 'palpebra', 'mezzo', 'nuca', 'fondo') else [g(r, 4) for r in b] if a == 'profilo' else [(*f(r[:5]), *r[5:]) for r in b] if a in ('palle', 'scavi') else {c: f(e) if c in ('base', 'lungo', 'largo', 'spesso') else e for c, e in b.items()} if a == 'orecchio' else f(b)) for a, b in T.items()}; S['testa'] = T
            if 'baffi' in S: q, h, n, l = S['baffi']; S['baffi'] = (q * k, h * k, n, l)
        return S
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
        V, F = ruvido(*ramo(r, 9), .0026, 90, (1, .30, 1)); out += [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
    V, F = nastro_tubo([[*P(-.002, .002, .003), .018], [*P(.001, .006, .002), .0285], [*P(.004, .016, 0), .027], [*P(.006, .022, -.002), .019]], 12, False); out += [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))] # la rosa
    return out
def col_cervo(c):
    S = c.S; b = base(c, srgb('#b39877')); b = mescola(b, srgb('#8d7354'), liscio(.62, 1.02, c.alto) * c.tronco * .75); b = mescola(b, srgb('#66543f'), (1 - liscio(.02, .30, c.alto)) * c.tronco * .8)
    gola = c.collo * liscio(.2, .75, -(c.n[:, 2] * -.5 + c.n[:, 1]) * .5 + .5); b = mescola(b, srgb('#8a6d4e'), np.clip(c.collo * .85, 0, 1)); b = mescola(b, srgb('#644c32'), np.clip(c.collo * liscio(-.15, .75, c.n[:, 2] * .6 - c.n[:, 1] * .8), 0, 1) * .85)
    b = mescola(b, srgb('#6f5e4e'), np.clip(c.zA + c.zP, 0, 1) * .85); b = mescola(b, srgb('#8a7862'), c.zP * liscio(0, .6, -c.n[:, 2]) * .5)
    # lo specchio: chiaro, con l'orlo scuro
    dz = c.J['bacino'][2]; q = np.sqrt((c.x / .135) ** 2 + ((c.y - 1.01) / .155) ** 2) + .16 * (c.nv - .5) + .05 * (c.ciocche2 - .5); dietro = liscio(.25, .55, -c.n[:, 2]) * (c.z < dz - .10); su = (1 - liscio(.88, 1.04, q)) * dietro; b = mescola(b, srgb('#2f241c'), np.exp(-((q - 1.07) / .10) ** 2) * dietro * .75); b = mescola(b, srgb('#dcc7a0'), su); b = mescola(b, srgb('#c09a62'), c.coda * .8)
    # muso
    t = c.testa; b = mescola(b, srgb('#94816c'), t * .9); b = mescola(b, srgb('#6d5a48'), t * liscio(.02, .07, c.hh + .10 * c.hs - .02) * .6); b = mescola(b, srgb('#b3a18c'), t * (1 - liscio(.8, 1.3, np.sqrt(((c.hs - .105) / .045) ** 2 + ((c.hh - .018) / .032) ** 2))) * .55)
    b = mescola(b, srgb('#5a493c'), t * liscio(.20, .33, c.hs) * liscio(-.055, -.02, c.hh) * .7); b = mescola(b, srgb('#cfc3b2'), t * liscio(.27, .33, c.hs) * (1 - liscio(-.066, -.052, c.hh)) * .85)
    b = pelame(c, b); b = np.where((c.m == 5)[:, None], pelame(c, base(c, srgb('#c2b29e')), .22, .12) * (.55 + .5 * liscio(1.55, 1.75, c.y))[:, None], b); b = np.where(((c.m == 0) & (c.orecchio > .9))[:, None], pelame(c, base(c, srgb('#8a7866'))), b)
    b = lacrimale(c, b); n = naso(c, S, .036); b = mescola(b, np.array((.010, .009, .010)), n); b = narici(c, S, b, .357, -.030, .020, .0095); b = bocca(c, S, b, .235, -.066, -.056)
    z = (c.piede > .5) * (c.y < .062) * (c.m == 0); b = mescola(b, (.012, .010, .009), z * 1.); b = colora_occhi(c, b, S, (.045, .020, .008)); b = corno_colore(c, b, srgb('#3d2c1f'), srgb('#7a624a')); m = c.m == 3; b[m] = mescola(b, srgb('#d6c8ae'), np.clip(liscio(.17, .30, np.linalg.norm(c.p - c.J['corna'], axis=1)) * 0 + (rumore(c.p * 25) > .8) * .15, 0, 1))[m]
    pelo = .016 + .006 * c.tronco + .034 * c.collo * liscio(-.35, .5, c.n[:, 2] * .55 - c.n[:, 1] * .8 + .1) + .010 * su - .0125 * t - .010 * np.clip(c.zA + c.zP, 0, 1) + .010 * c.coda; fondo = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / S['testa']['orecchio']['lungo']; pelo = np.where((n > .3) | (z > 0), 0, np.clip(pelo, .0025, .06)); return b, np.where(c.m == 5, .022 * (1 - liscio(.25, .85, fondo)) + .002, pelo)
def ruvido(V, F, amp, freq, stira=(1, 1, 1)):
    """Perle e solchi sulla superficie dei palchi e delle corna."""
    from animali import normali
    return V + normali(V, F) * ((nuvole(V * A3(stira) * freq, 2) - .5) * 2 * amp)[:, None], F
TESTA_CERVO = dict(palle=[(.085, -.060, .052, (.018, .050, .052), .028), (.028, .022, .042, (.020, .020, .036), .018)],
    tratti=[([(.080, .036, .050, .010, .008), (.106, .040, .0515, .010, .008), (.134, .028, .047, .009, .007)], .010), ([(.055, -.022, .071, .008, .010), (.115, -.022, .065, .009, .010), (.175, -.022, .050, .008, .009)], .014), ([(.352, -.024, .030, .007, .012), (.366, -.030, .022, .007, .012)], .006)],
    solchi=[([(.186, .000, .049, .010, .011), (.255, -.012, .042, .008, .010)], .018), ([(.137, .001, .055, .0045, .0040), (.166, -.013, .050, .0040, .0030)], .004), ([(.050, .066, 0, .010, .007), (.12, .058, 0, .010, .007)], .02), ([(.3790, -.034, 0, .0014, .006), (.3760, -.055, 0, .0014, .008)], .002)])
def testa_come(k, kx, larga=1.):
    """Gli stessi rilievi del muso di cervo, riportati alla testa di un'altra specie."""
    T = TESTA_CERVO; return dict(palle=[(q * k, h * k, x * kx, tuple(e * k for e in r), m * k) for q, h, x, r, m in T['palle']], **{n: [([(q * k, h * k, x * kx, a * k, b * k) for q, h, x, a, b in r], m * k) for r, m in T[n]] for n in ('tratti', 'solchi')})
jA = dict(scap=(.050, 1.150, .300), spalla=(.126, .835, .472), gomito=(.110, .705, .300), carpo=(.086, .388, .330), nocca=(.080, .114, .318), punta=(.080, 0, .402)); jP = dict(anca=(.105, .965, -.450), ginocchio=(.142, .748, -.300), garretto=(.092, .508, -.560), nocca=(.084, .120, -.530), punta=(.084, 0, -.446))
CERVO = dict(dati=dict(fascia=.35, brina=.55), voxel=.0062, triangoli=15000, scala=1., colore=col_cervo, materia=materia_zoccoli(.062, .036), rilievo=.36, schiarisci=.85, costole=0, natica=(.165, .045), kTronco=.06, macchie=6,
    fianchi=[(-.655, .985, .840, .050, .5, 2, 2), (-.625, 1.078, .800, .105, .52, 2, 2), (-.520, 1.158, .745, .152, .55, 1.9, 2), (-.360, 1.184, .738, .160, .55, 1.7, 2), (-.180, 1.180, .705, .164, .48, 1.65, 2), (.000, 1.178, .640, .186, .45, 1.6, 2.1), (.160, 1.188, .592, .194, .44, 1.55, 2.1), (.300, 1.206, .586, .176, .44, 1.5, 2), (.420, 1.196, .632, .142, .46, 1.6, 2), (.520, 1.140, .712, .105, .5, 2, 2), (.585, 1.040, .820, .058, .5, 2, 2)],
    colloN=[(.200, .980, .122, .190, .215, 1.7, 2), (.340, 1.030, .114, .172, .210, 1.7, 2), (.470, 1.110, .102, .142, .180, 1.8, 2), (.590, 1.230, .087, .112, .140, 1.9, 2), (.680, 1.355, .075, .090, .108, 2, 2), (.735, 1.455, .068, .094, .088, 2, 2), (.762, 1.515, .062, .082, .070, 2, 2), (.782, 1.545, .050, .058, .046, 2, 2)],
    testa=dict(nuca=(.772, 1.576), giu=31, k=.04, perno=(-.035, -.045), cerniera=(.04, -.06), corna=(.035, .050), profilo=[(-.022, .010, -.090, .044, 2, 2), (0, .046, -.112, .065, 1.9, 2), (.060, .060, -.126, .072, 2, 2.1), (.115, .052, -.124, .066, 2.1, 2.1), (.170, .034, -.110, .052, 2.2, 2.2), (.230, .019, -.093, .0415, 2.3, 2.4), (.290, .0085, -.082, .0380, 2.4, 2.4), (.335, .0015, -.078, .0380, 2.4, 2.3), (.365, -.010, -.070, .0320, 2.2, 2.1), (.378, -.022, -.060, .0210, 2, 2)],
        **testa_come(1., 1.), occhio=(.110, .0140, .066, .0215), sguardo=(.90, .08, .42), apre=(.58, .50), obliquo=.18, tartufo=(.366, -.026, .022, .026, .030), narici=[(.3690, -.0290, .0100)], labbra=[[(.235, -.071, .0042), (.29, -.067, .0046), (.335, -.064, .0046), (.370, -.058, .0036)]], orecchio=dict(base=(-.008, .016, .060), verso=(.86, .50, -.28), lungo=.205, largo=.052, conca=1.25, guarda=(.35, .05, .94), forma=.52, spesso=.010)),
    jA=jA, jP=jP, rA=dict(spalla=(.070, .130), braccio=(.064, .078), avanti=(.0450, .0620), polso=(.0330, .0340), stinco=(.0195, .0225), nocca=(.0255, .0270), k=.055), rP=dict(coscia=(.080, .155), gamba=(.049, .066), garretto=(.0270, .0420), stinco=(.0205, .0255), nocca=(.0255, .0280), k=.055),
    piede=dict(tipo='zoccolo', w=.034, alto=.060, lungo=.084), coda=[(-.600, 1.085, .024, .022), (-.660, 1.050, .026, .022), (-.695, .990, .022, .018), (-.708, .935, .010, .009)],
    schiena=dict(bacino=(-.42, 1.03), lombi=(-.16, 1.05), torace=(.15, 1.02), collo1=(.43, 1.06), collo2=(.64, 1.29)), pezzi=lambda S, H: pezzi_comuni(S, H) + palco(S, H))
def come_cervo(kx, ky, kz, zampe, giu=0., **altro):
    """Un altro ungulato a partire dal cervo: larghezza, altezza, lunghezza del corpo e grossezza delle zampe. giu: quanto porta più bassa la testa."""
    C, km = CERVO, (ky + kz) / 2; P = lambda v: (v[0] * kx, v[1] * ky, v[2] * kz); n = C['colloN']; t = lambda i: (max(0, i - 1) / (len(n) - 2)) ** 1.5
    out = dict(voxel=C['voxel'] * km, triangoli=14000, scala=km, rilievo=C['rilievo'], schiarisci=.85, costole=0, natica=(.165 * kz, .045 * ky), kTronco=.06 * km, sfuma=.02 * km, fianchi=[(z * kz, a * ky, b * ky, w * kx, f, u, d) for z, a, b, w, f, u, d in C['fianchi']], colloN=[(z * kz, y * ky - giu * t(i), w * kx, a * km, b * km, u, d) for i, (z, y, w, a, b, u, d) in enumerate(n)],
        jA={k: P(v) for k, v in C['jA'].items()}, jP={k: P(v) for k, v in C['jP'].items()}, rA={k: v * km if k == 'k' else tuple(e * (kx if k in ('spalla', 'braccio') and i == 0 else km if k in ('spalla', 'braccio') else zampe) for i, e in enumerate(v)) for k, v in C['rA'].items()}, rP={k: v * km if k == 'k' else tuple(e * (kx if k == 'coscia' and i == 0 else km if k == 'coscia' else zampe) for i, e in enumerate(v)) for k, v in C['rP'].items()},
        piede=dict(tipo='zoccolo', w=.034 * zampe, alto=.060 * ky, lungo=.084 * kz), coda=[(z * kz, y * ky, a * km, b * km) for z, y, a, b in C['coda']], schiena={k: (z * kz, y * ky - giu * (.35 if k == 'collo2' else 0)) for k, (z, y) in C['schiena'].items()}); out.update(altro); return out
SPECIE['cervo'] = completa(dict(CERVO))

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
    fondo = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / S['testa']['orecchio']['lungo']; b = np.where((c.m == 5)[:, None], pelame(c, mescola(base(c, srgb(dentro)), srgb('#6b5548'), (1 - liscio(.12, .45, fondo)) * .6), .22, .12), b)
    o = S['testa']['orecchio']; v = A3(o['verso']) / np.linalg.norm(o['verso']); q = np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS']; lungo = q @ v; largo = np.linalg.norm(q - lungo[:, None] * v, axis=1) / o['largo']
    conca = (1 - liscio(.25, .95, largo + .22 * (c.nv - .5))) * (1 - liscio(.45, .95, fondo)); b = np.where((c.m == 5)[:, None], mescola(b, b * [.40, .33, .29], conca * .85), b)
    if fuori: b = np.where(((c.m == 0) & (c.orecchio > .9))[:, None], pelame(c, base(c, srgb(fuori))), b)
    b = mescola(b, (.012, .010, .009), z * 1.); b = colora_occhi(c, b, S, iride, tondo); pelo = np.where(c.m == 5, S.get('peloOrecchio', .018 * S['scala'] ** .5) * (1 - liscio(.25, .85, fondo)) + .002, pelo) if 'fianchi' in S else pelo; return b, np.where((n > .3) | (z > 0), 0, np.maximum(pelo, .002))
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
NUCA = lambda ky, kz, giu, dz=0., dy=0.: (.772 * kz + dz, 1.576 * ky - giu + dy)
SPECIE['capriolo'] = completa(come_cervo(.56, .605, .575, .575, giu=-.004, dati=dict(fascia=.45, brina=.5), colore=col_capriolo, materia=materia_zoccoli(.037, .0205), macchie=11, trama=420, rilievo=.26,
    testa=dict(nuca=NUCA(.605, .575, -.004), giu=28, k=.024, perno=(-.02, -.025), cerniera=(.022, -.034), corna=(.018, .030), profilo=[(-.012, .006, -.050, .025, 2, 2), (0, .026, -.064, .037, 1.9, 2), (.033, .036, -.071, .0410, 2, 2.1), (.066, .0305, -.070, .0380, 2.1, 2.1), (.098, .0185, -.062, .0300, 2.2, 2.2), (.130, .0105, -.054, .0245, 2.3, 2.4), (.162, .0045, -.048, .0232, 2.4, 2.4), (.187, .0000, -.046, .0230, 2.4, 2.3), (.203, -.007, -.040, .0190, 2.2, 2.1), (.2095, -.0135, -.034, .0125, 2, 2)],
        **testa_come(.555, .565), occhio=(.061, .0085, .0365, .0140), sguardo=(.90, .08, .42), apre=(.60, .52), obliquo=.16, tartufo=(.2025, -.0140, .0135, .0160, .0190), narici=[(.2045, -.0155, .0058)], labbra=[[(.130, -.0395, .0024), (.160, -.0375, .0027), (.187, -.0360, .0027), (.205, -.0320, .0021)]], orecchio=dict(base=(-.004, .010, .033), verso=(.62, .78, -.16), lungo=.140, largo=.038, conca=1.15, guarda=(.40, .05, .92), forma=.48, spesso=.007)),
    coda=[(-.350, .650, .011, .011), (-.368, .628, .011, .010), (-.376, .606, .008, .007), (-.378, .592, .005, .005)], pezzi=lambda S, H: pezzi_comuni(S, H) + velluto(S, H)))

# ═════════ Camoscio: quasi nero d'inverno, la faccia chiara con la striscia scura, le corna a uncino
def col_camoscio(c):
    S = c.S; t = c.testa; b = base(c, srgb('#5a4a3d')); b = mescola(b, srgb('#3a2e26'), np.clip(liscio(.75, 1., c.alto) * c.tronco + c.collo * liscio(.1, .7, c.n[:, 1]) + (1 - liscio(.05, .35, c.alto)) * c.tronco * .5, 0, 1)); b = mescola(b, srgb('#403329'), np.clip(c.zA + c.zP, 0, 1) * .9); b = mescola(b, srgb('#ab977a'), c.collo * liscio(.35, .8, c.n[:, 2] * .7 - c.n[:, 1] * .6) * liscio(.80, .92, c.y) * .75)
    b = mescola(b, srgb('#cbb995'), (1 - liscio(-.12, .02, c.alto)) * c.tronco * liscio(.5, .9, -c.n[:, 1]) * .6); b, su = specchio_anale(c, b, .655, .085, .062, .07, srgb('#eadfc9'), srgb('#33291f'))
    f = base(c, srgb('#ecdfc4')); banda = np.exp(-((c.hh + .003 + .10 * (c.hs - .07)) / .0125) ** 2) * liscio(.030, .055, c.hs) * (1 - liscio(.195, .215, c.hs)) * liscio(.012, .022, c.x); f = mescola(f, srgb('#3a2c22'), np.clip(banda * 1.25, 0, 1)); f = mescola(f, srgb('#4d3d30'), (1 - liscio(.004, .030, c.hs)) * .95); f = mescola(f, srgb('#b59b74'), liscio(.03, .05, c.hh) * liscio(.02, .06, c.hs) * .4)
    b = b * (1 - t[:, None]) + f * t[:, None]; b = pelame(c, b); b = lacrimale(c, b, .4); n = naso(c, S, .022); b = mescola(b, (.012, .010, .011), n); b = narici(c, S, b, .230, -.018, .012, .0060); b = bocca(c, S, b, .150, -.046, -.040, s=.0028); b = corno_colore(c, b, (.010, .009, .008), (.040, .034, .029))
    z = (c.piede > .5) * (c.y < .040) * (c.m == 0); pelo = .022 + .008 * c.tronco * liscio(.6, 1., c.alto) + .012 * c.collo + .006 * su - .0185 * t - .013 * np.clip(c.zA + c.zP, 0, 1); return finisci(c, b, pelo, S, n, z, (.075, .036, .012), dentro='#d9cbb2', fuori='#4a3b2f')
def corna_camoscio(S, H):
    b = H(.040, .034, .019); P = lambda *v: b + A3(v); q = curva(A3([[*P(0, -.015, 0), .0130], [*P(.002, .03, .006), .0128], [*P(.008, .10, .016), .0112], [*P(.016, .160, .012), .0095], [*P(.022, .196, -.012), .0080], [*P(.025, .200, -.045), .0062], [*P(.026, .176, -.068), .0044], [*P(.026, .150, -.072), .0018]]), 6); s = np.arange(len(q)); q[:, 3] *= 1 + .05 * np.sin(s * 1.9) * (s < 22); V, F = nastro_tubo(q, 9); return [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
SPECIE['camoscio'] = completa(come_cervo(.74, .672, .640, .72, giu=.040, dati=dict(fascia=.30, brina=.6, lucido=1.6), colore=col_camoscio, materia=materia_zoccoli(.041, .022), macchie=10, trama=380, rilievo=.28,
    testa=dict(nuca=NUCA(.672, .640, .040), giu=34, k=.028, perno=(-.02, -.03), cerniera=(.026, -.042), corna=(.040, .034), profilo=[(-.014, .007, -.060, .032, 2, 2), (0, .031, -.078, .046, 1.9, 2), (.038, .042, -.085, .050, 2, 2.1), (.078, .035, -.082, .045, 2.1, 2.1), (.116, .021, -.072, .0360, 2.2, 2.2), (.155, .0105, -.062, .0295, 2.3, 2.4), (.190, .0035, -.056, .0275, 2.4, 2.4), (.218, -.002, -.053, .0270, 2.4, 2.3), (.236, -.010, -.046, .0220, 2.2, 2.1), (.2435, -.017, -.040, .0145, 2, 2)],
        **testa_come(.645, .70), occhio=(.0715, .0105, .044, .0152), sguardo=(.88, .08, .46), apre=(.58, .50), obliquo=.16, tartufo=(.2360, -.0175, .0140, .0170, .0200), narici=[(.2380, -.0185, .0064)], labbra=[[(.150, -.047, .0027), (.190, -.0445, .0031), (.218, -.0425, .0031), (.239, -.0385, .0024)]], orecchio=dict(base=(-.006, .008, .040), verso=(.62, .76, -.18), lungo=.118, largo=.030, conca=1.2, guarda=(.38, .05, .92), forma=.50, spesso=.007)),
    coda=[(-.392, .728, .016, .014), (-.424, .700, .016, .014), (-.440, .662, .013, .011), (-.443, .635, .007, .006)], pezzi=lambda S, H: pezzi_comuni(S, H) + corna_camoscio(S, H)))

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
SPECIE['stambecco'] = completa(come_cervo(.90, .765, .745, 1.02, giu=.115, dati=dict(fascia=.35, brina=.55), colore=col_stambecco, materia=materia_zoccoli(.047, .026), macchie=9, trama=340, rilievo=.34,
    testa=dict(nuca=NUCA(.765, .745, .115), giu=33, k=.032, perno=(-.025, -.035), cerniera=(.03, -.05), corna=(.036, .040), profilo=[(-.016, .008, -.075, .042, 2, 2), (0, .039, -.096, .058, 1.9, 2), (.045, .054, -.103, .063, 2, 2.1), (.09, .048, -.100, .057, 2.1, 2.1), (.133, .032, -.090, .0465, 2.2, 2.2), (.177, .0175, -.079, .0395, 2.3, 2.4), (.215, .0075, -.072, .0370, 2.4, 2.4), (.247, .0010, -.069, .0365, 2.4, 2.3), (.267, -.008, -.061, .0300, 2.2, 2.1), (.2755, -.017, -.052, .0200, 2, 2)],
        **testa_come(.735, .88), occhio=(.0835, .0125, .0550, .0160), sguardo=(.90, .10, .42), apre=(.54, .46), obliquo=.18, tartufo=(.2680, -.0200, .0150, .0190, .0240), narici=[(.2700, -.0215, .0078)], labbra=[[(.165, -.060, .0033), (.21, -.057, .0037), (.247, -.055, .0037), (.271, -.049, .0029)]], orecchio=dict(base=(-.010, .004, .051), verso=(.88, .38, -.24), lungo=.115, largo=.032, conca=1.15, guarda=(.38, .05, .92), forma=.50, spesso=.008)),
    coda=[(-.455, .835, .020, .017), (-.495, .800, .020, .017), (-.515, .752, .016, .014), (-.518, .714, .009, .008)], pezzi=lambda S, H: pezzi_comuni(S, H) + corna_stambecco(S, H)))

# ═════════ Lupo: bocca modellata socchiusa, coi denti; chiudendola in movimento le labbra combaciano
def denti(S, H, d):
    """d: righe (lungo, alto, lato, altezza, raggio, verso)."""
    out = []; a = np.radians(S['testa']['giu']); su = np.array([0, np.cos(a), np.sin(a)])
    for q, h, x, L, r, v in A3(d) * [*[S.get('testaK', 1.)] * 5, 1]:
        G = H if v < 0 else S['_Hm']; p = G(q, h, x); V, F = nastro_tubo([[*p, r], [*(p + su * v * L * .55), r * .72], [*(p + su * v * L), r * .12]], 6)
        for M in ((V, F), specchio(V, F)): out.append((M, 'testa' if v < 0 else 'mascella', 6, (0, 0, 1)))
    return out
def lingua(S, H, P):
    V, F = nastro_tubo(curva(A3([[*S['_Hm'](q, h), r, r * .32] for q, h, r in A3(P) * S.get('testaK', 1.)]), 3), 8); return [((V, F), 'mascella', 8, (0, 0, 1))]
def bocca_dentro(c, b, alto, q0, h1, h2, x):
    """Dentro la bocca socchiusa: gengive e buio."""
    m = (c.testa > .5) * (c.m == 0) * liscio(q0 - .01, q0 + .01, c.hs) * liscio(.35, .75, np.abs(c.nn_su)) * (c.x < x) * (((c.hh > h1 - .006) & (c.nn_su < 0) & (c.masc < .5)) | ((c.masc >= .5) & (c.nn_su > 0))); b = mescola(b, (.050, .012, .012), m); b = np.where((c.m == 6)[:, None], A3((.62, .58, .48)) * np.ones_like(b), b); return np.where((c.m == 8)[:, None], A3((.33, .085, .085)) * (.8 + .4 * c.fine)[:, None], b)
def materia_zampe(alto, r_naso, giu=0.):
    def f(c): return np.where(naso(c, c.S, r_naso, giu) > .5, 1., np.where((c.piede > .5) & (c.hs * 0 + c.y < alto) & (c.n[:, 2] > .55), 7., 0.))
    return f
def macchia(c, q, h, x, rq, rh, rx=None, morbido=.35):
    """0–1: una macchia sulla testa, con centro e misure nelle coordinate della testa."""
    e = np.sqrt(((c.hs - q) / rq) ** 2 + ((c.hh - h) / rh) ** 2 + (((c.x - x) / rx) ** 2 if rx else 0)); return 1 - liscio(1 - morbido, 1 + morbido, e)
def col_lupo(c):
    S = c.S; t = c.testa; c.nn_su = c.n @ c.su; T = S['testa']; m_ = .22 * (c.nv - .5) + .16 * (c.ciocche2 - .5); lato = c.alto + m_
    b = base(c, srgb('#a8977d')); b = mescola(b, srgb('#8d7c66'), liscio(.35, .62, lato) * c.tronco * .8); sella = np.clip(liscio(.62, .95, lato) * c.tronco + c.collo * liscio(.05, .75, c.n[:, 1] + m_) * .9, 0, 1); b = mescola(b, srgb('#4e4338'), sella * .85); b = mescola(b, srgb('#1d1916'), sella * liscio(.45, .75, c.ciocche2 * .55 + c.ciocche * .45) * .8)
    b = mescola(b, srgb('#d3c6ae'), (1 - liscio(.02, .30, lato)) * c.tronco * .9); b = mescola(b, srgb('#cbbda4'), c.collo * liscio(.05, .7, c.n[:, 2] * .5 - c.n[:, 1] + m_) * .9); b = mescola(b, srgb('#7f6e59'), c.spalla * liscio(.3, .7, c.nv) * .45)
    g = np.clip(c.zA + c.zP, 0, 1); b = mescola(b, srgb('#bda685'), g * .95); b = mescola(b, srgb('#9b7f5c'), g * liscio(.2, .8, c.n[:, 0] * np.sign(c.p[:, 0])) * .5); b = mescola(b, srgb('#3f352c'), c.zA * np.exp(-((c.x - .066) / .009) ** 2) * liscio(.4, .8, c.n[:, 2]) * liscio(.10, .18, c.y) * .7); b = mescola(b, srgb('#d8ccb6'), g * liscio(.3, .8, -c.n[:, 0] * np.sign(c.p[:, 0])) * .5)
    # il muso: fronte grigia, canna fulva scura, guance e labbra bianche, contorno dell'occhio scuro
    f = base(c, srgb('#9a8870')); f = mescola(f, srgb('#5f5244'), liscio(.024, .046, c.hh) * (1 - liscio(.085, .115, c.hs)) * .75); f = mescola(f, srgb('#8a6f52'), liscio(.095, .13, c.hs) * liscio(-.012, .006, c.hh) * .85); f = mescola(f, srgb('#5b4a3b'), liscio(.14, .20, c.hs) * liscio(.002, .012, c.hh) * np.exp(-(c.x / .016) ** 2) * .7)
    chiaro = np.clip(1 - liscio(-.030, -.008, c.hh - .10 * (c.hs - .12) + .012 * (c.nv - .5)), 0, 1) * liscio(-.02, .05, c.hs); f = mescola(f, srgb('#ebe2d2'), chiaro * .95); f = mescola(f, srgb('#d8c9b0'), macchia(c, .108, .040, .026, .017, .010, .016) * .75); f = mescola(f, srgb('#ddd0ba'), macchia(c, .075, -.020, .070, .034, .020) * .6); f = mescola(f, srgb('#8d7257'), macchia(c, .035, .010, .065, .034, .020) * .6); f = mescola(f, srgb('#e6dccb'), c.masc * .9)
    b = b * (1 - t[:, None]) + f * t[:, None]; fine = np.linalg.norm(c.p - c.J['codaF'], axis=1); b = mescola(b, srgb('#6a5a49'), c.coda * liscio(.35, .75, c.ciocche2) * .7); b = mescola(b, srgb('#1c1815'), c.coda * (1 - liscio(.07, .13, fine + .05 * (c.nv - .5))) * .95)
    b = pelame(c, b, .34, .30); n = naso(c, S, .0185); b = mescola(b, (.007, .006, .007), n); b = mescola(b, (.012, .008, .008), t * (c.m == 0) * liscio(.085, .105, c.hs) * np.exp(-((c.hh + .0475) / .0032) ** 2) * .9 * (c.masc < .5)); b = bocca_dentro(c, b, 0, .075, -.049, -.066, .024)
    guancia = t * (1 - liscio(.035, .085, c.hs)) * liscio(.030, .055, c.x + .5 * np.maximum(0, -c.hh)); pelo = .024 + .016 * c.tronco * liscio(.55, 1., c.alto) + .008 * c.tronco * (1 - liscio(.05, .3, c.alto)) + .034 * c.collo + .030 * c.coda + .010 * c.coscia; pelo = pelo * (1 - t) * (1 - .72 * g) + .0045 * t + .032 * guancia
    pelo = np.where((c.orecchio > .5) & (c.m == 0), .0055, pelo); pelo = np.where(c.m == 5, .016 * (1 - liscio(.2, .8, np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / T['orecchio']['lungo'])) + .004, pelo); dentro = (np.abs(c.nn_su) > .5) * (c.hs > .08) * (c.x < .024) * (c.hh < -.040) * (c.hh > -.072) * t > .5
    return finisci(c, b, np.where(dentro, .001, pelo), S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.50, .27, .055), True, dentro='#cdbda3', fuori='#86694c')
jA = dict(scap=(.036, .715, .185), spalla=(.078, .510, .302), gomito=(.072, .425, .178), carpo=(.066, .172, .206), nocca=(.064, .060, .222), punta=(.064, 0, .288)); jP = dict(anca=(.062, .600, -.285), ginocchio=(.086, .430, -.168), garretto=(.064, .205, -.372), nocca=(.062, .056, -.340), punta=(.062, 0, -.278))
SPECIE['lupo'] = LUPO = completa(dict(testaK=1.10, dati=dict(fascia=.75, brina=.45), voxel=.0042, triangoli=16000, scala=.60, colore=col_lupo, materia=materia_zampe(0., .0185), macchie=10, trama=360, separa=True, legaBocca=.004, rilievo=.65, costole=0, natica=(.105, .03),
    fianchi=[(-.405, .610, .520, .035, .5, 2, 2), (-.385, .665, .475, .064, .5, 2, 2), (-.31, .712, .458, .086, .5, 1.9, 2), (-.20, .722, .478, .088, .5, 1.8, 2), (-.08, .718, .440, .098, .46, 1.75, 2.1), (.04, .720, .402, .112, .44, 1.7, 2.1), (.14, .732, .388, .112, .44, 1.65, 2), (.22, .742, .394, .102, .44, 1.6, 1.9), (.30, .738, .425, .086, .46, 1.7, 1.9), (.36, .700, .475, .062, .5, 2, 2), (.395, .640, .525, .036, .5, 2, 2)],
    colloN=[(.10, .565, .080, .130, .120, 1.8, 2), (.20, .600, .092, .125, .138, 1.8, 2), (.28, .650, .090, .108, .134, 1.9, 2), (.36, .712, .088, .096, .122, 2, 2), (.43, .772, .084, .084, .104, 2, 2), (.475, .812, .078, .070, .088, 2, 2), (.505, .832, .064, .052, .068, 2, 2)],
    baffi=(.222, -.026, 7, .085), testa=dict(nuca=(.478, .835), giu=17, k=.026, kSotto=.004, perno=(-.02, -.025), cerniera=(.050, -.050), aperta=.12, corna=(0, .03),
        profilo=[(-.045, .020, -.078, .054, 2, 2), (0, .046, -.088, .070, 1.9, 2), (.040, .053, -.084, .075, 1.9, 2.1), (.075, .045, -.074, .068, 2, 2.2), (.100, .030, -.060, .053, 2.1, 2.3), (.125, .019, -.052, .0405, 2.2, 2.6), (.160, .0145, -.049, .0350, 2.3, 2.8), (.200, .012, -.047, .0320, 2.3, 2.7), (.230, .006, -.0425, .0275, 2.2, 2.4), (.247, -.002, -.036, .0190, 2, 2)],
        sotto=[(.045, -.040, -.098, .043), (.10, -.047, -.092, .0350), (.150, -.0500, -.082, .0275), (.195, -.0500, -.0755, .0230), (.222, -.0490, -.0680, .0165)],
        palle=[(.048, -.046, .056, (.022, .034, .036), .018), (.022, .026, .040, (.028, .024, .044), .018), (.2495, -.0065, 0, (.0175, .0125, .0125), .0025), (.238, -.026, .012, (.011, .012, .014), .006)],
        tratti=[([(.070, .038, .040, .010, .008), (.090, .034, .040, .010, .008), (.112, .022, .033, .007, .006)], .010), ([(.030, -.014, .070, .009, .010), (.072, -.018, .066, .010, .010), (.108, -.020, .044, .008, .010)], .012), ([(.140, -.030, .030, .009, .016), (.185, -.029, .0275, .009, .016), (.225, -.026, .020, .008, .013)], .008)],
        solchi=[([(.045, .058, 0, .006, .007), (.080, .049, 0, .006, .007), (.108, .029, 0, .005, .004)], .012), ([(.112, -.010, .049, .007, .006), (.150, -.012, .039, .005, .004)], .010), ([(.2515, -.0125, 0, .0012, .0045), (.2530, -.022, 0, .0012, .0060)], .0015)],
        occhio=(.099, .0145, .040, .0125), sguardo=(.66, .14, .74), apre=(.43, .37), obliquo=.36, tartufo=(.2495, -.0065, .0150, .0165, .0195), narici=[(.2525, -.0075, .0058)], orecchio=dict(base=(.002, .030, .047), verso=(.36, .93, -.10), lungo=.100, largo=.047, conca=.95, guarda=(.46, .05, .88), forma=.40, spesso=.010)),
    jA=jA, jP=jP, rA=dict(spalla=(.046, .088), braccio=(.040, .050), avanti=(.031, .041), polso=(.0265, .0260), stinco=(.0235, .0215), nocca=(.0270, .0240), k=.040), rP=dict(coscia=(.050, .105), gamba=(.034, .048), garretto=(.0200, .0290), stinco=(.0185, .0215), nocca=(.0250, .0230), k=.040),
    piede=dict(tipo='zampa', w=.041, alto=.046, dita=4), coda=[(-.350, .668, .030, .030), (-.420, .605, .040, .040), (-.462, .510, .050, .050), (-.482, .400, .048, .048), (-.492, .310, .032, .032), (-.494, .262, .012, .012)],
    schiena=dict(bacino=(-.270, .640), lombi=(-.09, .640), torace=(.11, .610), collo1=(.29, .650), collo2=(.40, .760)), sfuma=.012,
    pezzi=lambda S, H: pezzi_comuni(S, H) + denti(S, H, [(.2230, -.0440, .0185, .011, .0044, -1), (.1880, -.0460, .0235, .006, .0036, -1), (.1650, -.0465, .0255, .007, .0042, -1), (.1400, -.0470, .0285, .010, .0058, -1), (.2400, -.038, .005, .006, .0028, -1), (.2400, -.038, .011, .007, .0030, -1), (.2140, -.0500, .0130, .015, .0038, 1), (.1790, -.0505, .0185, .006, .0036, 1), (.1480, -.0510, .0220, .008, .0046, 1)]) + lingua(S, H, [(.07, -.054, .018), (.13, -.0505, .018), (.175, -.0500, .015), (.203, -.0500, .010)])))

# ═════════ Volpe rossa: muso sottile, guance larghe e bianche, orecchie nere dietro, coda che è metà volpe
def col_volpe(c):
    S = c.S; t = c.testa; T = S['testa']; m_ = .22 * (c.nv - .5) + .14 * (c.ciocche2 - .5); lato = c.alto + m_; g = np.clip(c.zA + c.zP, 0, 1); b = base(c, srgb('#c4803f')); b = mescola(b, srgb('#a25a26'), np.clip(liscio(.62, .95, lato) * c.tronco + c.collo * liscio(.1, .8, c.n[:, 1] + m_), 0, 1) * .85); b = mescola(b, srgb('#b48a62'), c.coscia * .15)
    b = mescola(b, srgb('#cdbfae'), (1 - liscio(.02, .26, lato)) * c.tronco * .85); b = mescola(b, srgb('#f0ebe2'), c.collo * liscio(.10, .55, c.n[:, 2] * .6 - c.n[:, 1] * .8 + m_)); b = mescola(b, srgb('#b06a33'), g * .75); b = mescola(b, srgb('#1b1613'), np.clip(g * (1 - liscio(.085, .150, c.y + .05 * (c.nv - .5) + .02 * (c.ciocche2 - .5))), 0, 1) * .96)
    f = base(c, srgb('#c17a3b')); f = mescola(f, srgb('#a5622e'), liscio(.045, .06, c.hs) * liscio(-.004, .004, c.hh) * .5); f = mescola(f, srgb('#cf9a68'), macchia(c, .054, .017, .013, .006, .009, .006) * .5)
    bianco = np.clip(1 - liscio(-.013, -.004, c.hh + .05 * (c.hs - .08) - .20 * np.maximum(0, c.x - .024) + .006 * (c.nv - .5)), 0, 1) * liscio(-.012, .018, c.hs); f = mescola(f, srgb('#f4efe6'), bianco * .97); f = mescola(f, srgb('#3a2418'), np.exp(-(((c.hh + .0045 + .16 * (c.hs - .078)) / .0042) ** 2)) * liscio(.060, .070, c.hs) * (1 - liscio(.088, .104, c.hs)) * liscio(.008, .012, c.x) * .75)
    b = b * (1 - t[:, None]) + f * t[:, None]; fine = np.linalg.norm(c.p - c.J['codaF'], axis=1); b = mescola(b, srgb('#7a4a2a'), c.coda * liscio(.4, .8, c.ciocche2) * .6); b = mescola(b, srgb('#f5f1ea'), c.coda * (1 - liscio(.075, .105, fine + .05 * (c.nv - .5)))); b = pelame(c, b, .30, .30); n = naso(c, S, .0085); b = mescola(b, (.007, .006, .007), n); b = bocca(c, S, b, .058, -.0245, -.0180, s=.0011)
    guancia = t * (1 - liscio(.018, .046, c.hs)) * liscio(.014, .028, c.x + .5 * np.maximum(0, -c.hh)); pelo = .022 + .012 * c.tronco + .022 * c.collo + .046 * c.coda - .004 * c.coscia; pelo = pelo * (1 - t) * (1 - .80 * g) + .0026 * t + .022 * guancia; pelo = np.where((c.orecchio > .5) & (c.m == 0), .0034, pelo)
    pelo = np.where(c.m == 5, .014 * (1 - liscio(.1, .7, np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / T['orecchio']['lungo'])) + .003, pelo); return finisci(c, b, pelo, S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.46, .24, .045), True, dentro='#f4eee4', fuori='#1c1614')
jA = dict(scap=(.018, .345, .100), spalla=(.038, .250, .158), gomito=(.034, .212, .096), carpo=(.030, .086, .110), nocca=(.029, .030, .118), punta=(.029, 0, .150)); jP = dict(anca=(.030, .292, -.150), ginocchio=(.042, .214, -.092), garretto=(.030, .104, -.196), nocca=(.029, .028, -.181), punta=(.029, 0, -.149))
SPECIE['volpe'] = completa(dict(dati=dict(fascia=.25, brina=.35), voxel=.0023, triangoli=14000, scala=.30, colore=col_volpe, materia=materia_zampe(0., .0085), macchie=18, trama=620, legaBocca=.02, rilievo=.6, costole=0, natica=(.052, .015), sfuma=.006, kTronco=.02, kCoda=.02,
    fianchi=[(-.215, .298, .255, .018, .5, 2, 2), (-.203, .325, .232, .032, .5, 2, 2), (-.165, .348, .222, .043, .5, 1.9, 2), (-.105, .352, .232, .044, .5, 1.8, 2), (-.04, .350, .213, .049, .46, 1.75, 2.1), (.02, .351, .196, .055, .44, 1.7, 2.1), (.075, .355, .190, .055, .44, 1.7, 2), (.12, .358, .194, .050, .44, 1.7, 1.9), (.16, .354, .210, .042, .46, 1.7, 1.9), (.19, .336, .234, .030, .5, 2, 2), (.208, .306, .260, .018, .5, 2, 2)],
    colloN=[(.055, .275, .040, .064, .058, 1.8, 2), (.105, .292, .046, .061, .066, 1.8, 2), (.15, .318, .045, .052, .064, 1.9, 2), (.19, .345, .043, .046, .056, 2, 2), (.225, .370, .041, .040, .048, 2, 2), (.250, .388, .037, .034, .040, 2, 2), (.265, .397, .031, .026, .032, 2, 2)],
    baffi=(.122, -.014, 7, .065), coloreBaffi=(.02, .018, .016), testa=dict(nuca=(.252, .402), giu=15, k=.013, perno=(-.01, -.012), cerniera=(.026, -.026), corna=(0, .015),
        profilo=[(-.024, .010, -.040, .028, 2, 2), (0, .024, -.045, .036, 1.9, 2), (.021, .0275, -.043, .0385, 1.9, 2.1), (.040, .0235, -.038, .0340, 2, 2.2), (.054, .0145, -.0325, .0250, 2.1, 2.3), (.068, .0090, -.0300, .0190, 2.2, 2.4), (.088, .0055, -.0280, .0155, 2.3, 2.4), (.108, .0030, -.0260, .0136, 2.3, 2.3), (.123, .0000, -.0240, .0115, 2.1, 2.1), (.1315, -.0040, -.0205, .0080, 2, 2)],
        palle=[(.025, -.024, .028, (.011, .016, .018), .009), (.1340, -.0050, 0, (.0080, .0060, .0060), .0012)], tratti=[([(.038, .018, .020, .005, .004), (.049, .016, .020, .005, .004), (.060, .009, .016, .003, .003)], .005), ([(.016, -.008, .036, .005, .005), (.040, -.010, .032, .005, .005), (.058, -.011, .021, .004, .004)], .006), ([(.076, -.0165, .0125, .004, .006), (.102, -.0155, .0105, .004, .006), (.124, -.0140, .0075, .003, .005)], .004)],
        solchi=[([(.024, .0295, 0, .003, .003), (.044, .023, 0, .003, .003), (.058, .012, 0, .002, .002)], .006), ([(.1400, -.008, 0, .0005, .002), (.1390, -.013, 0, .0005, .003)], .0008)],
        occhio=(.0535, .0055, .020, .0068), sguardo=(.68, .14, .72), apre=(.40, .35), obliquo=.40, tartufo=(.1340, -.0050, .0062, .0078, .0095), narici=[(.1355, -.0052, .0027)], labbra=[[(.058, -.0245, .0012), (.095, -.0212, .0013), (.129, -.0186, .0010)]], orecchio=dict(base=(.000, .012, .0265), verso=(.40, .90, -.08), lungo=.082, largo=.0315, conca=1.0, guarda=(.44, .05, .89), forma=.42, spesso=.005)),
    jA=jA, jP=jP, rA=dict(spalla=(.022, .042), braccio=(.019, .024), avanti=(.0140, .0185), polso=(.0115, .0115), stinco=(.0105, .0098), nocca=(.0120, .0105), k=.018), rP=dict(coscia=(.024, .050), gamba=(.0160, .0225), garretto=(.0090, .0135), stinco=(.0085, .0098), nocca=(.0112, .0102), k=.018),
    piede=dict(tipo='zampa', w=.0175, alto=.021, dita=4), coda=[(-.190, .325, .017, .017), (-.250, .297, .020, .020), (-.320, .245, .024, .024), (-.400, .185, .026, .026), (-.475, .140, .023, .023), (-.535, .115, .009, .009)], schiena=dict(bacino=(-.142, .312), lombi=(-.045, .310), torace=(.060, .300), collo1=(.155, .318), collo2=(.21, .362)), pezzi=pezzi_comuni))

# ═════════ Il cane del rifugio: un bovaro bernese
def col_cane(c):
    S = c.S; t = c.testa; T = S['testa']; m_ = .30 * (c.nv - .5) + .20 * (c.ciocche2 - .5); g = np.clip(c.zA + c.zP, 0, 1); rosso, bianco = mescola(base(c, srgb('#5f3a24')), srgb('#8e6240'), liscio(.35, .8, c.ciocche2 * .6 + c.nv * .5) * .7), srgb('#f1ede6'); b = base(c, (.0150, .0125, .0115)); b = mescola(b, srgb('#3a2417'), (1 - liscio(.0, .22, c.alto + m_)) * c.tronco * .35)
    petto = np.clip(c.collo + c.tronco + c.spalla, 0, 1) * liscio(.25, .60, c.n[:, 2] * .85 - c.n[:, 1] * .30 + .5 * m_) * liscio(.16, .24, c.z) * (1 - liscio(.052, .092, c.x + .06 * m_)); b = mescola(b, bianco, petto); b = mescola(b, rosso, np.clip(c.collo + c.tronco, 0, 1) * liscio(.3, .6, c.n[:, 2]) * liscio(.22, .28, c.z) * np.exp(-((c.x - .100) / .018) ** 2) * (1 - liscio(.44, .50, c.y)) * .85)
    b = mescola(b, rosso, g * (1 - liscio(.20, .32, c.y + .12 * m_ + .07 * np.clip(c.n[:, 0] * np.sign(c.p[:, 0]), 0, 1) - .05 * np.clip(c.n[:, 2], 0, 1))) * .97); b = mescola(b, (.015, .012, .011), g * liscio(.25, .8, c.ciocche2 + m_) * liscio(.10, .26, c.y) * .55); b = mescola(b, bianco, np.clip(1 - liscio(.055, .080, c.y + .05 * m_), 0, 1) * g)
    f = base(c, (.0115, .0100, .0095)); f = mescola(f, rosso, np.clip((1 - liscio(-.050, -.030, c.hh + .02 * m_)) * liscio(.0, .03, c.hs), 0, 1)); f = mescola(f, rosso, macchia(c, .088, .050, .036, .014, .011, .014)); lista = 1 - liscio(.007, .012, c.x - .026 * liscio(.112, .150, c.hs) + .008 * (1 - liscio(.0, .03, c.hs)) + .01 * m_); f = mescola(f, bianco, lista); f = mescola(f, bianco, liscio(.138, .160, c.hs + .02 * m_) * .97); f = mescola(f, bianco, (c.x < .035) * (1 - liscio(-.085, -.070, c.hh)) * liscio(.05, .09, c.hs) * .8)
    tt = liscio(.08, .45, t + c.orecchio); b = b * (1 - tt[:, None]) + f * tt[:, None]; b = mescola(b, bianco, c.coda * (1 - liscio(.03, .06, np.linalg.norm(c.p - c.J['codaF'], axis=1)))); b = pelame(c, b, .45, .40); n = naso(c, S, .02); b = mescola(b, (.010, .009, .010), n); b = bocca(c, S, b, .088, -.062, -.047, s=.0026)
    basso = 1 - liscio(.0, .30, c.alto); pelo = .032 + .016 * c.tronco * basso + .030 * c.collo * liscio(-.1, .6, c.n[:, 2] - .3 * c.n[:, 1]) + .055 * c.coda + .022 * c.coscia * liscio(.0, .6, -c.n[:, 2]) + .012 * c.collo; pelo = pelo * (1 - t) * (1 - .82 * g) + g * .034 * liscio(.25, .7, -c.n[:, 2]) * liscio(.09, .16, c.y) + .0050 * t + .016 * t * (1 - liscio(.02, .07, c.hs)) * liscio(-.02, -.05, c.hh)
    orlo = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.J['orecchioS'], axis=1) / T['orecchio']['lungo']; pelo = np.where((c.orecchio > .5) & (c.m == 0), .012 + .016 * liscio(.4, 1., orlo), pelo); pelo = np.where(c.m == 5, .008, pelo); return finisci(c, b, pelo, S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.085, .036, .012), True, dentro='#2a1f19', fuori='#0f0c0b')
jA = dict(scap=(.044, .600, .170), spalla=(.100, .420, .290), gomito=(.092, .345, .168), carpo=(.084, .142, .192), nocca=(.082, .052, .204), punta=(.082, 0, .270)); jP = dict(anca=(.076, .505, -.268), ginocchio=(.106, .360, -.165), garretto=(.082, .172, -.345), nocca=(.080, .050, -.322), punta=(.080, 0, -.258))
SPECIE['cane'] = completa(dict(dati=dict(fascia=0., brina=.10, lucido=1.5), voxel=.0042, triangoli=15000, scala=.60, colore=col_cane, materia=materia_zampe(0., .02), macchie=9, trama=330, legaBocca=.02, rilievo=.45, costole=0, natica=(.10, .025), sfuma=.012,
    fianchi=[(-.390, .515, .420, .045, .5, 2, 2), (-.370, .570, .375, .084, .5, 2, 2), (-.300, .608, .345, .114, .5, 2, 2), (-.190, .612, .335, .120, .5, 1.9, 2), (-.070, .610, .302, .134, .46, 1.9, 2.1), (.050, .614, .276, .146, .44, 1.8, 2.1), (.150, .626, .270, .146, .44, 1.8, 2), (.230, .638, .282, .134, .44, 1.8, 2), (.310, .628, .318, .112, .46, 1.8, 2), (.370, .585, .375, .080, .5, 2, 2), (.405, .525, .430, .045, .5, 2, 2)],
    colloN=[(.100, .470, .100, .135, .120, 1.9, 2), (.210, .510, .112, .120, .135, 1.9, 2), (.290, .555, .108, .108, .134, 2, 2), (.370, .615, .102, .098, .118, 2, 2), (.430, .665, .098, .090, .106, 2, 2), (.475, .700, .090, .078, .092, 2, 2), (.505, .715, .074, .058, .070, 2, 2)],
    baffi=(.170, -.030, 5, .05), testa=dict(nuca=(.478, .728), giu=13, k=.022, perno=(-.02, -.025), cerniera=(.05, -.052), corna=(0, .03),
        profilo=[(-.05, .022, -.085, .062, 2, 2), (0, .052, -.098, .084, 2.1, 2), (.040, .061, -.096, .088, 2.2, 2.1), (.070, .055, -.090, .078, 2.2, 2.2), (.090, .034, -.084, .062, 2.2, 2.4), (.108, .0195, -.082, .0530, 2.3, 2.6), (.135, .0150, -.082, .0485, 2.5, 2.8), (.165, .0135, -.080, .0455, 2.5, 2.8), (.188, .0090, -.073, .0390, 2.4, 2.5), (.203, .0010, -.062, .0280, 2.2, 2.2)],
        palle=[(.044, -.048, .064, (.024, .036, .038), .020), (.030, .030, .050, (.030, .024, .042), .020), (.2065, -.0030, 0, (.0215, .0160, .0135), .003), (.196, -.030, .015, (.014, .014, .012), .007)],
        tratti=[([(.066, .046, .042, .011, .009), (.084, .042, .044, .011, .009), (.102, .028, .038, .008, .007)], .011), ([(.030, -.012, .082, .010, .011), (.070, -.018, .076, .011, .011), (.100, -.022, .054, .009, .010)], .013), ([(.100, -.052, .049, .009, .020), (.140, -.050, .046, .011, .025), (.175, -.044, .038, .010, .021), (.196, -.036, .022, .008, .014)], .008)],
        solchi=[([(.040, .066, 0, .007, .009), (.076, .057, 0, .007, .009), (.100, .028, 0, .005, .005)], .013), ([(.2205, -.010, 0, .0012, .005), (.2150, -.026, 0, .0014, .010)], .0018), ([(.088, .010, .055, .004, .004), (.104, .000, .052, .006, .004)], .008)],
        occhio=(.0915, .0205, .045, .0128), sguardo=(.52, .04, .86), apre=(.50, .44), obliquo=-.10, tartufo=(.2065, -.0030, .0125, .0205, .0235), narici=[(.2110, -.0040, .0070)], labbra=[[(.082, -.066, .0030), (.115, -.074, .0036), (.155, -.072, .0036), (.200, -.053, .0026)]],
        orecchio=dict(base=(.004, .036, .066), verso=(.40, -.90, .10), lungo=.135, largo=.058, conca=.50, guarda=(-.88, -.35, .20), forma=.40, spesso=.012)),
    jA=jA, jP=jP, rA=dict(spalla=(.056, .098), braccio=(.052, .058), avanti=(.041, .050), polso=(.0350, .0330), stinco=(.0320, .0285), nocca=(.0350, .0300), k=.045), rP=dict(coscia=(.064, .118), gamba=(.046, .056), garretto=(.0280, .0360), stinco=(.0260, .0290), nocca=(.0325, .0290), k=.045),
    piede=dict(tipo='zampa', w=.049, alto=.052, dita=4, unghia=.4), coda=[(-.340, .570, .030, .030), (-.410, .520, .032, .032), (-.460, .435, .034, .034), (-.490, .340, .030, .030), (-.510, .260, .022, .022), (-.525, .215, .010, .010)], schiena=dict(bacino=(-.255, .545), lombi=(-.085, .545), torace=(.11, .510), collo1=(.300, .565), collo2=(.400, .640)), pezzi=pezzi_comuni))

# ═════════ Lepre variabile, bianca con le punte delle orecchie nere
def col_lepre(c):
    """Bianca d'inverno, ma mai bianca uguale: sottopelo grigio che traspare, crema sul dorso e sul muso, punte delle orecchie nere."""
    S = c.S; t = c.testa; T = S['testa']; b = base(c, (.86, .86, .85)); b = mescola(b, srgb('#ded6c9'), np.clip(liscio(.55, 1., c.alto + .2 * (c.nv - .5)) * c.tronco + c.collo * liscio(.1, .7, c.n[:, 1]), 0, 1) * .55); b = mescola(b, srgb('#c9c3bb'), liscio(.60, .85, c.nv) * .30); b = mescola(b, srgb('#d9cdb9'), np.clip(c.zA + c.zP, 0, 1) * .35)
    b = mescola(b, srgb('#cfc0a8'), t * liscio(.004, .016, c.hh) * .55); b = mescola(b, srgb('#bba88f'), t * liscio(.055, .085, c.hs) * liscio(-.012, .0, c.hh) * .5); b = mescola(b, srgb('#f6f3ee'), macchia(c, .036, .001, .024, .017, .014) * t * .7); b = pelame(c, b, .10, .12); n = naso(c, S, .0075); b = mescola(b, srgb('#7d5a50'), n * .9); b = bocca(c, S, b, .070, -.0270, -.0205, .55, s=.0010)
    pelo = .021 + .006 * c.tronco + .004 * c.collo + .008 * c.coda; pelo = pelo * (1 - t) * (1 - .55 * np.clip(c.zA + c.zP, 0, 1)) + .0040 * t + .009 * t * (1 - liscio(.018, .040, c.hs)); pelo = np.where((c.orecchio > .5) & (c.m == 0), .0028, pelo); b, pelo = finisci(c, b, pelo, S, n, (c.piede > 5) * 1., (.085, .042, .014), True, dentro='#e2d4c8', fuori='#efebe4')
    punta = (c.orecchio > .8) * (1 - liscio(.015, .024, np.linalg.norm(c.p * [0, 1, 1] - (c.J['orecchioS'] + A3(T['orecchio']['verso']) / np.linalg.norm(T['orecchio']['verso']) * T['orecchio']['lungo']) * [0, 1, 1], axis=1))); return mescola(b, (.015, .013, .012), punta), pelo
jA = dict(scap=(.018, .190, .090), spalla=(.038, .138, .138), gomito=(.034, .104, .090), carpo=(.029, .046, .106), nocca=(.027, .018, .112), punta=(.027, 0, .146)); jP = dict(anca=(.032, .160, -.122), ginocchio=(.056, .112, -.042), garretto=(.044, .036, -.148), nocca=(.041, .016, -.074), punta=(.041, 0, -.020))
SPECIE['lepre'] = completa(dict(dati=dict(fascia=.08, brina=0.), baffi=(.090, -.015, 8, .060), voxel=.0019, triangoli=11000, scala=.24, colore=col_lepre, materia=materia_zampe(0., .0065), macchie=26, trama=900, sfuma=.006, rilievo=.16, costole=0, natica=(.050, .012), kTronco=.018, kCoda=.01, kCollo=.05, peloOrecchio=.007, ombra=(.006, .014, .026), livelli=((2000, .3), (560, .15)),
    fianchi=[(-.212, .150, .100, .026, .5, 2, 2), (-.192, .200, .074, .050, .5, 2, 2), (-.140, .236, .064, .062, .5, 2, 2), (-.060, .234, .068, .060, .46, 1.9, 2), (.015, .212, .080, .055, .45, 1.9, 2), (.085, .200, .088, .050, .45, 1.8, 2), (.135, .196, .102, .040, .46, 1.9, 2), (.168, .176, .122, .024, .5, 2, 2)],
    colloN=[(.080, .150, .036, .046, .046, 1.9, 2), (.120, .170, .034, .038, .042, 2, 2), (.150, .195, .031, .032, .036, 2, 2), (.170, .216, .027, .023, .031, 2, 2), (.180, .228, .021, .013, .024, 2, 2)],
    testa=dict(nuca=(.180, .245), giu=24, k=.010, perno=(-.008, -.010), cerniera=(.012, -.018), corna=(0, .01), profilo=[(-.018, .002, -.032, .019, 2, 2), (0, .0140, -.037, .0255, 2, 2), (.020, .0190, -.0385, .0275, 2, 2.1), (.040, .0175, -.0385, .0258, 2, 2.2), (.058, .0135, -.0370, .0222, 2.1, 2.3), (.074, .0080, -.0345, .0192, 2.2, 2.4), (.087, .0020, -.0315, .0168, 2.2, 2.3), (.0965, -.0060, -.0270, .0120, 2, 2)],
        palle=[(.028, -.021, .021, (.008, .013, .017), .008), (.086, -.018, .010, (.0075, .0075, .0110), .004), (.0955, -.0095, 0, (.0065, .0040, .0050), .0015)], tratti=[([(.024, .0100, .0230, .0045, .0040), (.036, .0115, .0235, .0050, .0040), (.050, .0070, .0205, .0040, .0030)], .004), ([(.024, -.0110, .0255, .0040, .0040), (.050, -.0120, .0215, .0040, .0040)], .006)], solchi=[([(.0995, -.0125, 0, .0010, .0030), (.0975, -.0230, 0, .0010, .0045)], .0012)],
        occhio=(.0375, .0010, .0245, .0088), sguardo=(.95, .06, .30), apre=(.62, .54), obliquo=.10, tartufo=(.0955, -.0100, .0050, .0042, .0060), narici=[(.0965, -.0098, .0019)], labbra=[[(.070, -.0265, .0011), (.086, -.0245, .0012), (.097, -.0205, .0010)]],
        orecchio=dict(base=(-.005, .009, .0120), verso=(.16, .93, -.36), lungo=.090, largo=.0180, conca=1.45, guarda=(.62, .05, .78), forma=.52, spesso=.0032)),
    jA=jA, jP=jP, rA=dict(spalla=(.020, .032), braccio=(.017, .021), avanti=(.0125, .0150), polso=(.0092, .0092), stinco=(.0088, .0086), nocca=(.0098, .0090), k=.012), rP=dict(coscia=(.030, .052), gamba=(.0195, .025), garretto=(.0110, .0128), stinco=(.0112, .0108), nocca=(.0130, .0112), k=.014),
    piede=dict(tipo='zampa', w=.0150, alto=.017, dita=4, unghia=.35), coda=[(-.196, .160, .012, .012), (-.216, .166, .014, .014), (-.230, .174, .011, .011), (-.237, .180, .005, .005)], schiena=dict(bacino=(-.125, .185), lombi=(-.05, .175), torace=(.045, .155), collo1=(.12, .165), collo2=(.155, .200)), pezzi=pezzi_comuni))

# ═════════ Marmotta
def col_marmotta(c):
    S = c.S; t = c.testa; T = S['testa']; m_ = .30 * (c.nv - .5) + .2 * (c.ciocche2 - .5); b = base(c, srgb('#a68a66')); b = mescola(b, srgb('#5d4a38'), liscio(.50, .92, c.alto + m_) * c.tronco * .75); b = mescola(b, srgb('#8a7a68'), c.spalla * .5); b = mescola(b, srgb('#c79a5e'), (1 - liscio(.05, .42, c.alto + m_)) * c.tronco * .8); b = mescola(b, srgb('#c59d66'), np.clip(c.zA + c.zP, 0, 1) * .8); b = mescola(b, srgb('#7d6a55'), c.collo * .5)
    f = base(c, srgb('#6b5847')); f = mescola(f, srgb('#3d3129'), liscio(.010, .020, c.hh) * (1 - liscio(.055, .075, c.hs)) * .8); f = mescola(f, srgb('#d6c7ad'), liscio(.070, .086, c.hs) * .85); f = mescola(f, srgb('#7a6654'), liscio(.078, .092, c.hs) * liscio(-.004, .002, c.hh) * .7); f = mescola(f, srgb('#a98e70'), (1 - liscio(-.034, -.012, c.hh)) * .8); f = mescola(f, srgb('#94795c'), macchia(c, .036, -.018, .026, .018, .014) * .7)
    b = b * (1 - t[:, None]) + f * t[:, None]; b = mescola(b, srgb('#241c16'), c.coda * liscio(.35, .9, (c.J['coda1'][2] - c.z) / .13) * .92); b = pelame(c, b, .26, .30); n = naso(c, S, .0085); b = mescola(b, (.016, .012, .011), n); b = bocca(c, S, b, .062, -.0345, -.0265, .8, s=.0013); b = np.where((c.m == 6)[:, None], srgb('#a87c42') * np.ones_like(b), b)
    pelo = .019 + .006 * c.tronco + .004 * c.collo + .016 * c.coda; pelo = pelo * (1 - t) * (1 - .62 * np.clip(c.zA + c.zP, 0, 1)) + .0044 * t + .011 * t * (1 - liscio(.020, .046, c.hs)); pelo = np.where((c.orecchio > .5) & (c.m == 0), .0045, pelo); return finisci(c, b, pelo, S, n, (c.piede > .5) * (c.n[:, 1] < -.8) * 1., (.035, .016, .008), True, dentro='#8d7560', fuori='#5f4d3d')
jA = dict(scap=(.030, .165, .115), spalla=(.058, .112, .150), gomito=(.056, .080, .100), carpo=(.052, .034, .125), nocca=(.050, .014, .130), punta=(.050, 0, .168)); jP = dict(anca=(.044, .120, -.135), ginocchio=(.076, .082, -.075), garretto=(.060, .030, -.150), nocca=(.056, .014, -.098), punta=(.056, 0, -.052))
def denti_lunghi(S, H):
    """Gli incisivi arancioni."""
    out = []
    for q, h, L, r in ((.0985, -.0265, .0062, .0021), (.0950, -.0375, -.0040, .0018)):
        V, F = nastro_tubo([[*H(q, h, .0022), r, r * .7], [*H(q + .0004, h - L * .6, .0022), r, r * .6], [*H(q - .0010, h - L, .0022), r * .8, r * .25]], 6); out += [((V, F), 'testa', 6, (0, 0, 1)), (specchio(V, F), 'testa', 6, (0, 0, 1))]
    return out
SPECIE['marmotta'] = completa(dict(dati=dict(fascia=.55, brina=.2), baffi=(.092, -.018, 7, .050), coloreBaffi=(.03, .025, .02), voxel=.0021, triangoli=11000, scala=.28, colore=col_marmotta, materia=materia_zampe(0., .0085), macchie=22, trama=800, sfuma=.006, rilievo=.10, costole=0, natica=(.050, .010), kTronco=.02, kCoda=.014, kCollo=.07, peloOrecchio=.006, ombra=(.006, .014, .026), livelli=((2000, .3), (560, .15)),
    fianchi=[(-.235, .128, .062, .038, .5, 2, 2), (-.205, .174, .042, .072, .48, 2, 2), (-.125, .204, .034, .096, .44, 2, 2.2), (-.020, .206, .034, .101, .42, 2, 2.2), (.075, .196, .040, .090, .42, 2, 2.1), (.145, .186, .055, .072, .45, 2, 2), (.190, .164, .080, .046, .5, 2, 2)],
    colloN=[(.090, .120, .062, .066, .060, 2, 2), (.140, .134, .057, .054, .056, 2, 2), (.178, .154, .051, .046, .051, 2, 2), (.203, .174, .045, .038, .045, 2, 2), (.214, .184, .037, .028, .038, 2, 2)],
    testa=dict(nuca=(.210, .190), giu=14, k=.013, perno=(-.008, -.012), cerniera=(.014, -.022), corna=(0, .015), profilo=[(-.02, .004, -.045, .031, 2, 2), (0, .0205, -.050, .042, 2.2, 2), (.022, .0255, -.051, .0460, 2.3, 2.1), (.045, .0225, -.049, .0420, 2.3, 2.2), (.064, .0150, -.045, .0335, 2.3, 2.4), (.080, .0070, -.041, .0265, 2.3, 2.5), (.092, -.0005, -.036, .0215, 2.2, 2.3), (.101, -.0090, -.0295, .0140, 2, 2)],
        palle=[(.032, -.024, .034, (.012, .016, .022), .010), (.090, -.021, .013, (.0100, .0090, .0120), .005), (.1000, -.0100, 0, (.0085, .0060, .0060), .002)], tratti=[([(.036, .0150, .0320, .0060, .0045), (.050, .0155, .0310, .0065, .0045), (.064, .0090, .0260, .0050, .0040)], .005), ([(.030, -.0060, .0420, .0060, .0060), (.060, -.0080, .0330, .0060, .0060)], .009)], solchi=[([(.1060, -.0140, 0, .0010, .0030), (.1030, -.0240, 0, .0010, .0045)], .0014)],
        occhio=(.0530, .0065, .0320, .0074), sguardo=(.84, .18, .50), apre=(.56, .48), obliquo=.05, tartufo=(.1000, -.0105, .0062, .0062, .0088), narici=[(.1015, -.0105, .0024)], labbra=[[(.066, -.0335, .0014), (.086, -.0315, .0016), (.100, -.0265, .0014)]],
        orecchio=dict(base=(.002, .008, .0385), verso=(.66, .70, -.28), lungo=.033, largo=.0190, conca=.8, guarda=(.45, .05, .89), forma=.40, spesso=.0045)),
    jA=jA, jP=jP, rA=dict(spalla=(.026, .036), braccio=(.023, .026), avanti=(.0185, .0205), polso=(.0140, .0138), stinco=(.0130, .0122), nocca=(.0145, .0120), k=.016), rP=dict(coscia=(.036, .048), gamba=(.025, .028), garretto=(.0155, .0160), stinco=(.0140, .0134), nocca=(.0160, .0130), k=.018),
    piede=dict(tipo='zampa', w=.0180, alto=.016, dita=4, unghia=.75), coda=[(-.212, .110, .017, .017), (-.265, .085, .018, .018), (-.320, .065, .017, .015), (-.362, .055, .007, .007)], schiena=dict(bacino=(-.135, .140), lombi=(-.05, .140), torace=(.05, .130), collo1=(.14, .135), collo2=(.18, .160)), pezzi=lambda S, H: pezzi_comuni(S, H) + denti_lunghi(S, H)))

# ═════════ Mucca: una razza di montagna grigia e marrone, col muso chiaro e il campanaccio. Seicento chili, 1,38 m al garrese
CAMPANA = (0, .830, .985) # dove la campana pende dalla cinghia: animali-specie.js ha gli stessi numeri
def col_mucca(c):
    S = c.S; t = c.testa; g = np.clip(c.zA + c.zP, 0, 1); b = base(c, srgb('#8a7f74')); avanti = liscio(.25, .75, c.z) * (1 - t)
    b = mescola(b, srgb('#463d37'), np.clip(avanti * (1 - liscio(.80, 1.0, c.alto) * c.tronco), 0, 1) * .85); b = mescola(b, srgb('#554a42'), np.clip(c.coscia * liscio(.55, .95, c.y) * (1 - liscio(1.12, 1.3, c.y)), 0, 1) * .62) # spalle, collo e cosce più scuri
    b = mescola(b, srgb('#b9ad9d'), np.exp(-(c.x / .055) ** 2) * liscio(.55, .9, c.n[:, 1]) * (c.tronco + c.collo * .6) * .75); interno = np.clip(c.zP + c.coscia, 0, 1) * liscio(.05, .55, -c.n[:, 0] * np.sign(c.p[:, 0])) * liscio(.50, .70, c.y); b = mescola(b, srgb('#b9ad9d'), np.clip(c.tronco * liscio(.72, .98, c.alto), 0, 1) * .55); b = mescola(b, srgb('#c3b7a7'), (1 - liscio(-.02, .24, c.alto)) * c.tronco * liscio(.0, .8, -c.n[:, 1]) * .85) # la riga chiara sulla schiena, la pancia chiara
    b = mescola(b, srgb('#4f453d'), g * .85); b = mescola(b, srgb('#bdb1a1'), interno * .8); b = mescola(b, srgb('#b5a999'), g * liscio(.1, .7, 1 - np.abs(c.p[:, 0]) / np.maximum(c.x.max() * .32, .01)) * .35); b = mescola(b, srgb('#4b4038'), c.coda * (1 - liscio(.62, .74, c.y)) * .9)
    m = np.sqrt((c.x / .150) ** 2 + ((c.y - .645) / .150) ** 2 + ((c.z + .455) / .200) ** 2); mam = (1 - liscio(.86, 1.06, m)) * (c.y < .76) * (1 - g); b = mescola(b, srgb('#c9a491'), mam)
    f = base(c, srgb('#5f544b')); f = mescola(f, srgb('#3f3630'), liscio(.02, .06, c.hh) * (1 - liscio(.10, .30, c.hs)) * .55); f = mescola(f, srgb('#7b6f64'), liscio(.18, .34, c.hs) * liscio(-.02, .03, c.hh) * .5)
    f = mescola(f, srgb('#b0a496'), (1 - liscio(.8, 1.5, np.sqrt(((c.hs - .138) / .050) ** 2 + ((c.hh - .012) / .040) ** 2))) * .75); chiaro = liscio(.405, .455, c.hs + .02 * (c.nv - .5)); f = mescola(f, srgb('#c4b8a7'), chiaro * .90); f = mescola(f, srgb('#b8ac9d'), (1 - liscio(-.165, -.12, c.hh)) * .6)
    b = b * (1 - t[:, None]) + f * t[:, None]; b = pelame(c, b, .22, .12); n = naso(c, S, .05); b = mescola(b, np.array((.030, .027, .028)), n); b = narici(c, S, b, .502, -.038, .056, .0165); b = bocca(c, S, b, .330, -.112, -.096, s=.0048)
    b = corno_colore(c, b, srgb('#a3967c'), srgb('#c2b598')); d = np.linalg.norm(np.stack([c.x, c.y, c.z], 1) - c.H(.012, .050, .070), axis=1); m = c.m == 3; b[m] = mescola(b, (.018, .015, .013), liscio(.095, .135, d))[m]; b[m] = mescola(b, srgb('#8d7d66'), 1 - liscio(.0, .035, d))[m]
    m = (c.m == 7) * (c.osso('libero') < .5); b[m] = (A3(srgb('#5b3a22')) * (.65 + .7 * nuvole(c.p * 30))[:, None])[m] # cinghia di cuoio
    m = (c.m == 7) * (c.osso('libero') > .5); righe = nuvole(c.p * A3((160, 9, 160))); b[m] = (A3(srgb('#6a5233')) * (.72 + .45 * righe + .55 * np.exp(-((c.y - .926) / .010) ** 2))[:, None])[m] # bronzo battuto: scuro, a colpi verticali, lucido dove l'orlo tocca
    z = (c.piede > .5) * (c.y < .072) * (c.m == 0); ciuffo = t * np.exp(-((c.hs - .055) / .040) ** 2 - (c.x / .055) ** 2) * liscio(.02, .055, c.hh)
    pelo = .013 + .004 * c.collo + .003 * liscio(.8, 1., c.alto) * c.tronco - .0075 * t - .005 * g + .026 * ciuffo + .040 * c.coda * (1 - liscio(.60, .72, c.y)); return finisci(c, b, pelo * (1 - .85 * mam), S, n, z, (.050, .022, .009), dentro='#d8cab6', fuori='#4d433b')
def corna_mucca(S, H):
    """Corna corte: escono di lato, girano avanti e finiscono in su."""
    b = H(.012, .050, .070); P = lambda *v: b + A3(v); q = curva(A3([[*P(-.030, -.010, -.004), .0320], [*P(.012, .002, .002), .0315], [*P(.052, .010, .018), .0275], [*P(.086, .026, .044), .0220], [*P(.103, .054, .066), .0155], [*P(.106, .080, .074), .0085], [*P(.104, .094, .073), .0030]]), 6)
    s = np.arange(len(q)); q[:, 3] *= 1 + .030 * np.sin(s * 1.7) * (s < 16); V, F = nastro_tubo(q, 12); return [((V, F), 'corna', 3, (0, 1, 0)), (specchio(V, F), 'corna', 3, (0, 1, 0))]
def campanaccio(S, H):
    """La cinghia segue la pelle del collo; la campana sta su un osso suo, che la lascia pendere."""
    from animali import pesi; s = S['_s']; J = S['ossa'](S, H); o, u = A3((0, 1.255, .975)), A3((0, .90, -.43)); u /= np.linalg.norm(u); av = np.cross([1., 0, 0], u); n = 40; R = []
    for i in range(n):
        a = 2 * np.pi * i / n; d = A3((np.sin(a), 0, 0)) + u * np.cos(a); t = np.linspace(.03, .52, 700); e, _ = s.distanza(np.abs(o + d * t[:, None])); R.append(t[np.argmax(e > 0)])
    R = np.array(R); R = np.array([(R[i - 1] + 2 * R[i] + R[(i + 1) % n]) / 4 for i in range(n)]); V, F = [], []
    for i in range(n):
        a = 2 * np.pi * i / n; d = A3((np.sin(a), 0, 0)) + u * np.cos(a)
        for w, h in ((-.026, -.004), (-.026, .007), (0, .0095), (.026, .007), (.026, -.004)): V.append(o + d * (R[i] + h) + av * w)
    for i in range(n):
        for j in range(4): a, b = i * 5 + j, ((i + 1) % n) * 5 + j; F += [[a, b, a + 1], [b, b + 1, a + 1]]
    V, F = np.array(V), np.array(F); g = [q for q in segmenti(S, J, H) if q[0] in ('torace', 'collo1', 'collo2', 'testa')]; out = [((V, F), pesi(V, g, F, lambda k, X: np.ones(len(X))), 7, (0, 1, 0))]
    c = A3(CAMPANA); giu = o - u * R[n // 2]; c = A3((0, giu[1] - .004, giu[2])); S.setdefault('dati', {})['campana'] = [round(float(v), 4) for v in c]; prof = [(.004, .010, .008), (-.016, .012, .009), (-.018, .040, .028), (-.030, .058, .038), (-.075, .068, .046), (-.120, .071, .049), (-.150, .066, .046), (-.160, .070, .050), (-.156, .062, .043), (-.110, .058, .038), (-.050, .050, .032)]; V, F, m = [], [], 20
    for y, rx, rz in prof:
        for j in range(m): a = 2 * np.pi * j / m; f = lambda v: np.sign(v) * abs(v) ** .75; V.append(c + A3((f(np.sin(a)) * rx, y, f(np.cos(a)) * rz)))
    for i in range(len(prof) - 1):
        for j in range(m): a, b = i * m + j, i * m + (j + 1) % m; F += [[a, b, a + m], [b, b + m, a + m]]
    out.append(((np.array(V), np.array(F)), 'libero', 7, (0, 1, 0))); out.append((sfera(c + [0, -.150, 0], .017, 6), 'libero', 7, (0, 1, 0))); return out # il battaglio
jA = dict(scap=(.080, 1.230, .420), spalla=(.200, .930, .690), gomito=(.180, .770, .470), carpo=(.140, .420, .500), nocca=(.130, .138, .488), punta=(.130, 0, .575)); jP = dict(anca=(.165, 1.080, -.520), ginocchio=(.222, .850, -.415), garretto=(.152, .520, -.665), nocca=(.138, .142, -.645), punta=(.138, 0, -.555))
SPECIE['mucca'] = completa(dict(dati=dict(fascia=.10, brina=.12, lucido=1.2), voxel=.0076, triangoli=16000, scala=1.15, colore=col_mucca, materia=materia_zoccoli(.072, .05), rilievo=.22, sottopelle=.022, solco=0, schiarisci=.85, costole=0, natica=(.225, .020), kTronco=.07, macchie=4.5, trama=300, qualita=86,
    fianchi=[(-.815, 1.250, 1.030, .070, .5, 2, 2), (-.780, 1.335, .950, .165, .55, 2.1, 2), (-.680, 1.372, .850, .232, .62, 2.3, 2), (-.480, 1.388, .765, .282, .62, 2.4, 2), (-.280, 1.378, .655, .312, .59, 2.2, 2.1), (-.050, 1.370, .575, .350, .51, 2, 2.2), (.150, 1.366, .570, .352, .47, 1.9, 2.3), (.350, 1.374, .598, .312, .46, 1.75, 2.2), (.520, 1.384, .630, .262, .47, 1.65, 2.1), (.660, 1.362, .690, .210, .47, 1.8, 2), (.770, 1.280, .800, .140, .5, 2, 2), (.830, 1.180, .920, .070, .5, 2, 2)],
    colloN=[(.420, 1.090, .190, .225, .370, 1.8, 2), (.590, 1.130, .175, .262, .345, 1.8, 2), (.750, 1.185, .155, .215, .300, 1.8, 2), (.900, 1.255, .134, .178, .240, 1.9, 2), (1.010, 1.315, .118, .150, .190, 2, 2), (1.095, 1.360, .108, .128, .140, 2, 2), (1.155, 1.385, .088, .098, .100, 2, 2)],
    pieghe=[([[.176, 1.020, -.652, .092, .128], [.176, .690, -.592, .060, .088]], .06, 'P'), ([[.212, 1.030, -.500, .110, .150], [.212, .730, -.500, .086, .118]], .07, 'P'), ([[.176, .730, -.560, .056, .090], [.165, .632, -.618, .043, .066], [.154, .535, -.676, .035, .050]], .05, 'P'), ([[0, 1.165, 1.060, .012, .030], [0, 1.075, .985, .013, .055], [0, .965, .890, .015, .080], [0, .850, .790, .018, .095], [0, .745, .690, .022, .095], [0, .665, .580, .030, .070], [0, .630, .470, .034, .040]], .050, 'collo'), ([[.050, .735, -.600, .080, .080], [.062, .650, -.530, .092, .092], [.064, .625, -.430, .086, .086], [.055, .650, -.320, .062, .058], [.045, .690, -.230, .036, .028]], .060, 'tronco')] + [([[x, .560, z, .0150, .0150], [x * 1.03, .522, z, .0130, .0130], [x * 1.05, .488, z + .004, .0100, .0100]], .014, 'tronco') for x, z in ((.076, -.410), (.068, -.530))],
    testa=dict(nuca=(1.175, 1.440), giu=50, k=.05, perno=(-.04, -.06), cerniera=(.06, -.09), corna=(.012, .050), profilo=[(-.030, .012, -.130, .066, 2, 2), (0, .050, -.175, .098, 2.3, 2), (.070, .066, -.202, .116, 2.7, 2.1), (.140, .062, -.204, .117, 2.7, 2.1), (.210, .048, -.190, .099, 2.6, 2.2), (.290, .037, -.166, .083, 2.6, 2.4), (.370, .028, -.146, .077, 2.6, 2.6), (.430, .020, -.138, .083, 2.6, 2.7), (.480, .008, -.134, .087, 2.6, 2.6), (.510, -.008, -.122, .079, 2.4, 2.4), (.528, -.030, -.100, .054, 2.2, 2.2)],
        palle=[(.120, -.100, .080, (.024, .070, .075), .04), (.050, .054, .034, (.044, .022, .036), .03)], tratti=[([(.098, .046, .078, .016, .012), (.134, .052, .082, .016, .012), (.172, .036, .074, .014, .010)], .018), ([(.090, -.030, .104, .011, .014), (.165, -.034, .092, .012, .013), (.240, -.036, .070, .010, .012)], .020), ([(.470, -.012, .060, .016, .022), (.498, -.024, .050, .015, .022)], .014)],
        solchi=[([(.250, .000, .072, .012, .014), (.340, -.014, .063, .010, .012)], .024), ([(.184, .002, .083, .0055, .0050), (.222, -.018, .076, .0050, .0038)], .005)],
        occhio=(.138, .012, .098, .0245), sguardo=(.93, .05, .36), apre=(.56, .46), obliquo=.14, tartufo=(.498, -.046, .036, .048, .074), narici=[(.502, -.038, .0165)], labbra=[[(.330, -.112, .0060), (.400, -.105, .0065), (.460, -.102, .0065), (.512, -.096, .0050)]], orecchio=dict(base=(.012, -.010, .094), verso=(.96, .10, -.26), lungo=.215, largo=.066, conca=1.2, guarda=(.18, -.28, .94), forma=.52, spesso=.013)),
    jA=jA, jP=jP, rA=dict(spalla=(.100, .185), braccio=(.088, .105), avanti=(.0640, .0820), polso=(.0520, .0510), stinco=(.0320, .0350), nocca=(.0420, .0430), k=.075), rP=dict(coscia=(.118, .230), gamba=(.084, .135), garretto=(.0440, .0720), stinco=(.0330, .0400), nocca=(.0420, .0445), k=.075),
    piede=dict(tipo='zoccolo', w=.056, alto=.082, lungo=.125), kCoda=.035, coda=[(-.700, 1.360, .034, .030), (-.815, 1.366, .034, .030), (-.896, 1.300, .027, .026), (-.912, 1.170, .021, .021), (-.902, 1.000, .018, .018), (-.866, .820, .016, .016), (-.868, .690, .027, .027), (-.868, .570, .036, .034), (-.866, .470, .024, .022), (-.864, .410, .008, .008)],
    schiena=dict(bacino=(-.500, 1.180), lombi=(-.170, 1.180), torace=(.210, 1.150), collo1=(.620, 1.150), collo2=(.890, 1.265)), pezzi=lambda S, H: pezzi_comuni(S, H) + corna_mucca(S, H) + campanaccio(S, H)))
