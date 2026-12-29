"""I muscoli e le ossa che si vedono sotto il pelo, uno per uno: tronco, spalla, coscia, zampe, piedi, testa.
Le misure stanno nella scheda (animali_forme.py); qui c'è come si dispongono, prese dall'anatomia comparata di canidi e ungulati.
Nel piano di fianco: z avanti, y in alto. Ogni animale: fianchi, colloN, testa, jA, jP, rA, rP, piede."""
import numpy as np
from animali import Scultura, A3, liscio
L = lambda a, b, t: A3(a) + (A3(b) - A3(a)) * t
def verso(v): v = A3(v); return v / (np.linalg.norm(v) + 1e-9)

def tronco(s, S):
    d = A3(S['fianchi']); c = d[:, 2] + (d[:, 1] - d[:, 2]) * d[:, 4]
    s.tubo(np.column_stack([0 * c, c, d[:, 0], d[:, 3], d[:, 1] - c, c - d[:, 2], d[:, 5], d[:, 6]]), S.get('kTronco', .04), 'tronco')
    n = A3(S['colloN']); s.tubo(np.column_stack([0 * n[:, 0], n[:, 1], n[:, 0], n[:, 2:]]), S.get('kCollo', .09) * S['scala'] / .6, 'collo')

def zampa_davanti(s, S, J):
    r, k = S['rA'], S['scala']; sc, sp, go, ca, no, pu = (J[q] for q in ('scapolaS', 'omeroS', 'radioS', 'metaAS', 'piedeAS', 'puntaAS')); K = r['k']; av = (0, 0, 1)
    a, p, m, n, b = r['avanti'], r['polso'], r['stinco'], r['nocca'], r['braccio']
    R = lambda P, w, f, d: [*P, w, f, d, 2., 2.]
    # braccio e tricipite: un cuneo largo in alto che finisce sulla punta del gomito
    s.tubo([R(L(sc, sp, .55) + [b[0] * .25, 0, 0], b[0] * .8, b[1] * .9, b[1] * 1.0), R(L(sp, go, .10), b[0], b[1] * .95, b[1] * 1.45), R(L(sp, go, .50), b[0] * .98, b[1] * .80, b[1] * 1.35), R(L(sp, go, .85), b[0] * .85, a[1] * 1.05, a[1] * 1.55), R(L(go, ca, .05), a[0] * 1.08, a[1] * 1.0, a[1] * 1.1)], K, 'Am', su=av)
    s.palla(go + [-.002, a[1] * .50, -a[1] * 1.18], (a[0] * .50, a[1] * .85, a[1] * .52), K * .35, 'Am', asse=(0, .25, 1)) # la punta del gomito
    # avambraccio: muscoli in alto, ossa e tendini in basso; polso largo e piatto davanti; stinco
    s.tubo([R(L(go, ca, -.06), a[0] * 1.02, a[1] * .95, a[1] * 1.10), R(L(go, ca, .10), a[0] * 1.10, a[1] * 1.08, a[1] * 1.02), R(L(go, ca, .28), a[0] * 1.0, a[1] * .98, a[1] * .86), R(L(go, ca, .52), a[0] * .55 + p[0] * .32, a[1] * .52 + p[1] * .36, a[1] * .42 + p[1] * .42), R(L(go, ca, .78), p[0] * .84, p[1] * .84, p[1] * .80), R(L(go, ca, .93), p[0] * 1.02, p[1] * .98, p[1] * .88), R(ca, p[0] * 1.05, p[1] * 1.06, p[1] * .92),
            R(L(ca, no, .10), p[0] * .92, p[1] * .92, p[1] * .84), R(L(ca, no, .26), m[0] * 1.06, m[1] * 1.0, m[1] * 1.02), R(L(ca, no, .55), m[0], m[1] * .94, m[1] * .98), R(L(ca, no, .82), m[0] * 1.05, m[1] * .98, m[1] * 1.02), R(no, n[0], n[1] * .96, n[1] * 1.06), R(L(no, pu, .16), n[0] * .90, n[1] * .84, n[1] * .84)], K * .45, 'A', n=6, su=av)
    s.palla(ca + [p[0] * .06, p[1] * .30, -p[1] * .86], (p[0] * .42, p[1] * .80, p[1] * .34), .016 * k, 'A') # il pisiforme, dietro il polso
    piede(s, S, no, pu, 'A')

def zampa_dietro(s, S, J):
    r, k = S['rP'], S['scala']; an, gi, ga, no, pu = (J[q] for q in ('femoreS', 'tibiaS', 'metaPS', 'piedePS', 'puntaPS')); K = r['k']; av = (0, 0, 1); c, a, g, m, n = r['coscia'], r['gamba'], r['garretto'], r['stinco'], r['nocca']; R = lambda P, w, f, d: [*P, w, f, d, 2., 2.]
    isc = A3([an[0] * .62, an[1] + S.get('natica', (.10, .02))[1] * 1., an[2] - S.get('natica', (.10, .02))[0]]); S['_isc'] = isc
    # coscia: davanti il quadricipite scende dall'anca al ginocchio, dietro il bicipite e il semitendinoso dalla natica alla gamba
    s.tubo([R(an + [-c[0] * .25, c[1] * .30, c[1] * .10], c[0] * .85, c[1] * .60, c[1] * .70), R(L(an, gi, .30) + [0, 0, -c[1] * .08], c[0], c[1] * .72, c[1] * .86), R(L(an, gi, .68), c[0] * .92, c[1] * .60, c[1] * .84), R(gi + [0, .004 * k, 0], a[0] * 1.14, a[1] * .92, a[1] * 1.25), R(L(gi, ga, .12), a[0] * 1.0, a[1] * .86, a[1] * 1.1)], K, 'Pm', su=av)
    me = L(gi, ga, .40); s.tubo([R(isc + [0, 0, c[1] * .22], c[0] * .66, c[1] * .34, c[1] * .30), R(L(isc, me, .40) + [c[0] * .10, 0, -c[1] * .02], c[0] * .78, c[1] * .52, c[1] * .42), R(L(isc, me, .78), c[0] * .60, c[1] * .40, c[1] * .28), R(me + [0, 0, -a[1] * .15], a[0] * .72, a[1] * .62, a[1] * .62)], K, 'Pm', su=av)
    s.palla(gi + [a[0] * .10, 0, a[1] * .66], (a[0] * .52, a[1] * .55, a[1] * .36), K * .35, 'P') # la rotula
    # gamba: polpaccio in alto, poi si stringe; il garretto è osso, con la punta dietro e il tendine staccato
    s.tubo([R(L(gi, ga, .02), a[0], a[1] * .84, a[1] * 1.0), R(L(gi, ga, .20), a[0] * 1.0, a[1] * .86, a[1] * 1.06), R(L(gi, ga, .42), a[0] * .74, a[1] * .62, a[1] * .86), R(L(gi, ga, .66), a[0] * .28 + g[0] * .56, a[1] * .22 + g[1] * .46, a[1] * .16 + g[1] * .44), R(L(gi, ga, .84), g[0] * .88, g[1] * .74, g[1] * .58), R(L(gi, ga, .97), g[0] * 1.04, g[1] * .92, g[1] * .82), R(L(ga, no, .08), g[0] * 1.0, g[1] * .84, g[1] * .86),
            R(L(ga, no, .22), m[0] * 1.10, m[1] * 1.04, m[1] * 1.10), R(L(ga, no, .55), m[0], m[1] * .95, m[1] * .98), R(L(ga, no, .82), m[0] * 1.04, m[1] * .98, m[1] * 1.0), R(no, n[0], n[1] * .96, n[1] * 1.06), R(L(no, pu, .16), n[0] * .90, n[1] * .84, n[1] * .84)], K * .45, 'P', n=6, su=av)
    ca = ga + verso(ga - no) * g[1] * 1.10 + [0, 0, -g[1] * .72]; S['_calcagno'] = ca
    s.tubo([[*ca, g[0] * .58, g[1] * .46], [*L(ca, ga + (no - ga) * .10 + [0, 0, -g[1] * .45], .6), g[0] * .60, g[1] * .48]], .010 * k, 'P', n=1) # il calcagno
    s.tubo([[*(L(gi, ga, .34) + [0, 0, -a[1] * .74]), a[0] * .46, a[1] * .36], [*L(L(gi, ga, .34) + [0, 0, -a[1] * .74], ca, .55), g[0] * .36, g[1] * .34], [*ca, g[0] * .40, g[1] * .36]], .012 * k, 'P') # il tendine d'Achille
    piede(s, S, no, pu, 'P')

def piede(s, S, no, pu, t):
    f = S['piede']; k = S['scala']; w, alto = f['w'] * (1 if t == 'A' else .94), f['alto'] * (1 if t == 'A' else .95); lu = pu[2] - no[2]; su = (0, 1, 0); un = S.setdefault('_unghie', [])
    if f['tipo'] == 'zoccolo':
        lun = f['lungo']
        for l in (-1, 1):
            x = pu[0] + l * w * .54; co = A3([x, alto * .92, pu[2] - lun * .60]) # la corona
            s.tubo([[no[0] + l * w * .34, no[1] * .88, no[2] + w * .12, w * .56, w * .62], [*(L(no, co, .55) + [l * w * .22, 0, w * .10]), w * .50, w * .60], [*co, w * .52, w * .74]], .007 * k, t + 'p') # la pastoia
            s.tubo([[x - l * w * .02, .002, pu[2] - lun * 1.0, w * .34, alto * .62, .004, 2.6, 2.], [x, .002, pu[2] - lun * .82, w * .50, alto * .86, .004, 2.6, 2.], [x, .002, pu[2] - lun * .52, w * .51, alto * .90, .004, 2.4, 2.], [x - l * w * .04, .002, pu[2] - lun * .22, w * .40, alto * .54, .004, 2.2, 2.], [x - l * w * .12, .002, pu[2] - lun * .02, w * .18, alto * .22, .004, 2., 2.]], .003 * k, t + 'p') # l'unghione
            s.tubo([[no[0] + l * w * .52, no[1] - w * .25, no[2] - w * 1.12, w * .22, w * .26], [no[0] + l * w * .55, no[1] - w * .95, no[2] - w * 1.22, w * .20, w * .20]], .004 * k, t + 'p', n=1) # gli speroni
        s.tubo([[pu[0], .0, pu[2] - lun * .80, w * .035, alto * .50], [pu[0], .0, pu[2] + .01, w * .07, alto * .60]], .004 * k, t + 'p', n=1, meno=True) # la fessura fra i due
        return
    n = f.get('dita', 4); r = w / n * 1.12
    s.tubo([[no[0], no[1] * .92, no[2], w * .62, no[1] * .30], [no[0], alto * .68, no[2] + lu * .30, w * .80, alto * .40], [no[0], alto * .48, no[2] + lu * .48, w * .74, alto * .36]], .012 * k, t + 'p')
    s.palla([no[0], alto * .20, no[2] + lu * .30], (w * .56, alto * .24, lu * .24), .008 * k, t + 'p')
    for i in range(n):
        u = i / (n - 1) * 2 - 1; esce = 1 - .20 * u * u; x0, x1 = no[0] + u * w * .52, no[0] + u * w * .74; z = lambda q: no[2] + lu * q * esce
        s.tubo([[x0, alto * .66, z(.34), r * .86, r * .86], [L_(x0, x1, .5), alto * .74, z(.58), r * .92, r * .92], [x1, alto * .52, z(.82), r * .86, r * .92], [x1, alto * .30, z(.955), r * .74, r * .72]], .0035 * k, t + 'p')
        s.palla([x1, alto * .12, z(.88)], (r * .70, alto * .14, r * 1.0), .004 * k, t + 'p')
        un.append((t, (x1, alto * .33, z(.99)), (u * .12, -.42, 1.), alto * f.get('unghia', .52), r * .34))
L_ = lambda a, b, t: a + (b - a) * t

def muscoli(s, S, J):
    """Quello che si legge sul fianco. S['rilievo']: 1 pelo raso, meno sotto il pelo d'inverno."""
    f = S.get('rilievo', .7); k = S['scala']; d = A3(S['fianchi']); val = lambda z, i: float(np.interp(z, d[:, 0], d[:, i])); al, ba = (lambda z: val(z, 1)), (lambda z: val(z, 2)); Rz = (d[:, 1] - d[:, 2]).max() / 2
    sc, sp, go, ca, an, gi = (J[q] for q in ('scapolaS', 'omeroS', 'radioS', 'metaAS', 'femoreS', 'tibiaS')); isc = S['_isc']; giu = S.get('sottopelle', 0) * k; m = s.muscolo if not giu else (lambda P, kk, tag, meno=False: s.muscolo([(*r[:3], r[3] - giu) for r in P], kk, tag, meno=meno)) # sottopelle: metri, per chi ha la pelle tesa su un corpo pieno
    q = lambda p, dz=0, dy=0: (p[2] + dz * Rz, p[1] + dy * Rz); e = Rz * f; K = .16 * Rz
    ili = (an[2] + .52 * Rz, al(an[2] + .52 * Rz) - .20 * Rz) # la punta dell'anca
    # spalla: la lama della scapola coi due muscoli e la spina fra loro, il deltoide, il tricipite lungo
    m([(*q(sc, .16, -.08), .10 * Rz, .02 * e), (*L(q(sc, .20, 0), q(sp, .22, .1), .5), .16 * Rz, .07 * e), (*q(sp, .14, .16), .12 * Rz, .05 * e)], K, 'Am')
    m([(*q(sc, -.12, -.10), .14 * Rz, .02 * e), (*L(q(sc, -.12, 0), q(sp, -.10, .1), .5), .18 * Rz, .08 * e), (*q(sp, -.12, .10), .12 * Rz, .05 * e)], K, 'Am')
    m([(*q(sc, -.34, -.34), .10 * Rz, .02 * e), (*L(q(sc, -.40, -.1), q(go, -.26, .30), .5), .20 * Rz, .09 * e), (*q(go, -.20, .36), .13 * Rz, .05 * e)], K, 'Am')
    m([(*q(sp, .06, .05), .13 * Rz, .07 * e), (*L(q(sp, 0, 0), q(go, .05, .15), .6), .13 * Rz, .05 * e)], K, 'Am') # la punta della spalla
    m([(*L(q(sc, .06, -.10), q(sp, .02, .2), t), .035 * Rz, -.030 * e) for t in (.05, .35, .7)][::-1], K * .6, 'Am', meno=True) if f > .5 else 0
    # dietro la spalla il costato rientra; le costole; il fianco si scava davanti alla coscia
    m([(sc[2] - .62 * Rz, sc[1] - .62 * Rz, .09 * Rz, -.05 * e), (go[2] - .52 * Rz, (sc[1] + go[1]) / 2 - .1 * Rz, .09 * Rz, -.07 * e), (go[2] - .46 * Rz, go[1] + .22 * Rz, .07 * Rz, -.05 * e)][::-1], K * 1.2, 'tronco', meno=True)
    zc = go[2] - .75 * Rz
    for i in range(S.get('costole', 5)): z = zc - i * .23 * Rz; m([(z + .20 * Rz, al(z) - .50 * Rz, .05 * Rz, -.004 * e), (z + .02 * Rz, al(z) - .95 * Rz, .070 * Rz, .016 * e), (z + .06 * Rz, ba(z) + .50 * Rz, .06 * Rz, .004 * e)], .12 * Rz, 'tronco')
    zf = L_(ili[0], gi[2], .3) + .16 * Rz; m([(ili[0] + .22 * Rz, al(ili[0]) - .42 * Rz, .16 * Rz, -.06 * e), (zf + .06 * Rz, (al(zf) + ba(zf)) / 2 + .10 * Rz, .19 * Rz, -.10 * e), (gi[2] + .42 * Rz, ba(gi[2] + .4 * Rz) + .34 * Rz, .10 * Rz, -.04 * e)][::-1], K * 1.6, 'tronco', meno=True) if S.get('solco', 1) else 0
    m([(gi[2] + .10 * Rz, gi[1] + .50 * Rz, .10 * Rz, .05 * e), (gi[2] + .38 * Rz, ba(gi[2] + .38 * Rz) + .20 * Rz, .09 * Rz, .04 * e), (gi[2] + .85 * Rz, ba(gi[2] + .85 * Rz) + .13 * Rz, .07 * Rz, .01 * e)][::-1], K, 'tronco') # la plica del fianco
    # groppa e coscia: punta dell'anca, gluteo, tensore, bicipite, il solco, il semitendinoso
    m([(ili[0], ili[1], .10 * Rz, .07 * e), (ili[0] - .22 * Rz, ili[1] + .02 * Rz, .09 * Rz, .03 * e)][::-1], K, 'tronco')
    m([(ili[0] - .10 * Rz, ili[1] - .06 * Rz, .13 * Rz, .03 * e), (*L(ili, (an[2], an[1]), .6), .22 * Rz, .07 * e), (an[2] - .06 * Rz, an[1] - .02 * Rz, .15 * Rz, .04 * e)][::-1], K, 'Pm')
    m([(ili[0] - .02 * Rz, ili[1] - .20 * Rz, .08 * Rz, .03 * e), (*L(ili, (gi[2], gi[1]), .52), .14 * Rz, .06 * e), (gi[2] + .06 * Rz, gi[1] + .22 * Rz, .13 * Rz, .05 * e)], K, 'Pm')
    b0, b1 = (an[2] - .28 * Rz, an[1] + .05 * Rz), (gi[2] - .22 * Rz, gi[1] - .02 * Rz); m([(*b0, .14 * Rz, .03 * e), (*L(b0, b1, .5), .24 * Rz, .08 * e), (*b1, .17 * Rz, .05 * e)], K, 'Pm')
    c0, c1 = (isc[2] + .16 * Rz, isc[1] - .05 * Rz), (gi[2] - .52 * Rz, gi[1] - .16 * Rz); m([(*c0, .035 * Rz, -.02 * e), (*L(c0, c1, .55), .045 * Rz, -.05 * e), (*c1, .04 * Rz, -.03 * e)], K * .7, 'Pm', meno=True) if S.get('solco', 1) else 0
    # collo: il muscolo grosso dalla testa al braccio e il solco della giugulare sotto
    n = A3(S['colloN']); i, j = n[-2], n[1]; a0, a1 = (i[0], i[1] - i[4] * .20), (sp[2] + .16 * Rz, sp[1] + .34 * Rz); m([(*a0, i[2] * .42, .03 * e), (*L(a0, a1, .5), j[2] * .42, .05 * e), (*a1, .20 * Rz, .04 * e)][::-1], K, 'collo')

def faccia(s, S, H, av, su):
    """Le ossa e i muscoli della testa: tempie, arcata, zigomo, masseteri, orbite, labbra, tartufo."""
    T = S['testa']; k = S['scala']
    for v in T.get('palle', []): q, h, x, r, kk = v[:5]; s.palla(H(q, h, x), r, kk, 'testa', asse=av + A3([v[5] if len(v) > 5 else 0, 0, 0]) + su * (v[6] if len(v) > 6 else 0))
    for nome, meno in (('tratti', False), ('solchi', True)): # tratti di pennello sulla testa: righe lungo, alto, lato, di lato, nel piano
        for riga, kk in T.get(nome, []): s.tubo([[*H(q, h, x), rx, ry] for q, h, x, rx, ry in riga], kk, 'testa', n=3, meno=meno)
    for v in T.get('scavi', []): q, h, x, r, kk = v[:5]; s.palla(H(q, h, x), r, kk, 'testa', asse=av + A3([v[5] if len(v) > 5 else 0, 0, 0]) + su * (v[6] if len(v) > 6 else 0), meno=True)
    fuori = lambda q, h, m=.15: (lambda t: (lambda e: t[np.argmax(e > 0)] if (e > 0).any() else 0.)(s.distanza(H(q, h) + A3([1., 0, 0]) * t[:, None])[0]))(np.linspace(0, m, 500) * max(k, .3)); S['_fuori'] = fuori
    q, h, x, r = T['occhio']; g = verso(T.get('sguardo', (.86, .12, .5))); xs = fuori(q, h); c = H(q, h, xs) - g * r * T.get('fondo', .55); S['_occhio'] = (c, g, r)
    s.palla(c + g * r * .55, (r * 1.04,) * 3, r * .25, 'testa', asse=g, meno=True)
    for q, h, r in T.get('narici', []): # la virgola della narice, aperta di lato
        xs = fuori(q, h); s.palla(H(q, h, xs - r * .10), (r * .85, r * .60, r * 1.15), r * .4, 'testa', asse=av + A3([-.55, 0, 0]) + su * .25, meno=True); s.palla(H(q - r * 1.1, h - r * .45, xs - r * .05), (r * .55, r * .26, r * 1.2), r * .35, 'testa', asse=av, meno=True)
    for riga in T.get('labbra', []): s.tubo([[*H(q, h, fuori(q, h)), r, r * .62] for q, h, r in riga], .005 * k, 'testa', n=3, meno=True)

def sculture(S):
    s = Scultura(); d = A3(S['fianchi']); S['dorso'] = [tuple(v[:4]) for v in d]; n = A3(S['colloN']); S['collo'] = [(v[0], v[1], (v[3] + v[4]) / 2, v[2]) for v in n]
    T = S['testa']; a = np.radians(T['giu']); av = np.array([0, -np.sin(a), np.cos(a)]); su = np.array([0, np.cos(a), np.sin(a)]); o = np.array([0, T['nuca'][1], T['nuca'][0]]); H = lambda q, h, x=0: o + av * q + su * h + np.array([x, 0, 0])
    J = S['ossa'](S, H); S['_unghie'] = []
    tronco(s, S); zampa_davanti(s, S, J); zampa_dietro(s, S, J)
    cd = A3(S['coda']); s.tubo(np.column_stack([0 * cd[:, 0], cd[:, 1], cd[:, 0], cd[:, 2:]]), S.get('kCoda', .03), 'coda', su=(0, 1, -1))
    muscoli(s, S, J); st = J['omeroS']; Rz = (d[:, 1] - d[:, 2]).max() / 2; s.palla([st[0] * .42, st[1] - .16 * Rz, st[2] - .02 * Rz], (st[0] * .48, .40 * Rz, .34 * Rz), .22 * Rz, 'tronco', asse=(0, -.4, 1)) # i pettorali
    for (c0, r, k, asse) in S.get('altro', []): s.palla(c0, r, k, 'tronco', asse=asse)
    for riga, kk, tag in S.get('pieghe', []): s.tubo(riga, kk, tag) # giogaia, mammella: pelle che pende, righe x y z di lato, nel piano
    t = A3(T['profilo']); t = np.column_stack([t, np.full((len(t), 2), 2.)]) if t.shape[1] == 4 else t; c = t[:, 2] + (t[:, 1] - t[:, 2]) * T.get('mezzo', .5); P = np.array([H(q, h) for q, h in zip(t[:, 0], c)]); s.tubo(np.column_stack([P, t[:, 3], t[:, 1] - c, c - t[:, 2], t[:, 4:]]), T.get('k', .035), 'testa', su=su)
    if 'sotto' in T: # la mandibola separata, modellata un po' aperta
        ce, ap = T['cerniera'], T['aperta']; Hm = lambda q, h, x=0: H(ce[0] + (q - ce[0]) * np.cos(ap) + (h - ce[1]) * np.sin(ap), ce[1] + (h - ce[1]) * np.cos(ap) - (q - ce[0]) * np.sin(ap), x); S['_Hm'] = Hm
        s.tubo(np.array([[*Hm(q, (u + g) / 2), w, (u - g) / 2] for q, u, g, w in A3(T['sotto'])]), T.get('kSotto', .006), 'mascella', su=su)
    for lb in T.get('labbro', []): s.tubo(np.array([[*H(q, h, x), rx, rh] for q, h, x, rx, rh in lb]), .006, 'testa', su=su) # il labbro che scende a coprire i denti
    faccia(s, S, H, av, su); S['_s'] = s; return s, J, H, av, su
