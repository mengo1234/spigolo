"""Le schede degli uccelli: misure in metri (fonti in public/uccelli/LICENZE.md) e colori delle penne, zona per zona."""
import numpy as np
from uccelli import A3, lin, liscio, mescola, penna_tinta, rumore, caso
SPECIE = {}
def base(d, c): k = d.get('s', d.get('i')); return np.broadcast_to(A3(c), k.shape + (3,)).copy()
def lunga(c, d, forza=.7): # una remigante: stelo chiaro o scuro, barbe, i due vessilli di tono diverso
    s, t = d['s'], d['t']; b = np.sin((s * 90 - np.abs(t) * 9) * 2.4); return c * (1 + forza * (.05 * b - .10 * (t > 0) + .10 * liscio(.1, .9, s) - .22 * liscio(.8, 1, np.abs(t))))[..., None]
def stelo(c, d, tinta, largo=.10): return mescola(c, A3(tinta), np.exp(-(d['t'] / largo) ** 2) * liscio(1.02, .8, d['s']))

# ───────── Corvo imperiale: grosso, becco pesante, gola irsuta, coda a cuneo, nero coi riflessi blu e viola
def col_corvo(u, parte, d):
    nero = A3((.0165, .0172, .0205)); blu = A3((.0190, .0250, .0410)); viola = A3((.0300, .0230, .0400))
    if parte in ('sopra', 'sotto'): c = base(d, (.012, .0125, .0145)); return c * (1 + .5 * (rumore(d['s'] * 26, d['t'] * 5) - .5) + .35 * liscio(.55, 1, d['s']))[..., None]
    if parte == 'corpo':
        c = mescola(base(d, nero), blu, .75 * liscio(.75, .1, d['a'])); c = mescola(c, viola, .5 * liscio(.05, .16, d['z']) * liscio(.8, .4, d['a'])); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.35); return mescola(c, A3((.0125, .0125, .0140)), .5 * liscio(.55, .95, d['a']))
    if parte in ('copritrici', 'chiusa'):
        c = mescola(base(d, nero), blu, .8 if not d.get('sotto') else .0); c = mescola(c, viola, .45 * liscio(.3, .7, d['i'])); return penna_tinta(c, d['s'], d['t'], d['n'], 1.5) * (1.25 if d.get('sotto') else 1)
    if parte == 'coscia': return penna_tinta(base(d, nero), d['s'], d['t'], d['n'], 1.)
    c = base(d, (.0240, .0245, .0265) if d['sotto'] else (.0170, .0190, .0260)); return stelo(lunga(c, d, 1.), d, (.007, .007, .008))
SPECIE['corvoImperiale'] = dict(colore=col_corvo, ruvido=.50, scala=.5, iride=(.030, .017, .010), palpebra=(.008, .008, .009), pelle=(.016, .016, .018), punta=.84, lungoPelo=.012, pelo=lambda z, a: .55 * liscio(.105, .150, z) * liscio(.235, .19, z) * liscio(.52, .80, a),
    corpo=[(-.150, .010, .012, .010, .012), (-.125, .006, .030, .022, .026), (-.080, .000, .053, .040, .046), (-.020, -.004, .067, .056, .058), (.045, -.002, .072, .063, .062), (.095, .007, .064, .056, .056), (.130, .018, .051, .044, .049), (.160, .027, .042, .036, .044), (.188, .033, .0375, .034, .038), (.212, .034, .034, .0325, .030), (.232, .031, .0265, .0265, .023), (.248, .028, .0185, .0185, .018), (.254, .027, .010, .012, .012)],
    passo=[(-.15, .017), (0, .015), (.10, .012), (.16, .007), (.20, .0042), (.25, .003)], collo=(.012, .115), testa=(.032, .180), occhio=(.218, .405, .0066), sguardo=(.92, .08, .38),
    becco=dict(da=(0, .027, .236), giu=6, sopra=[(0, .006, .0135, .0145, .008), (.018, .0065, .0115, .0140, .007), (.038, .0045, .0092, .0120, .006), (.056, -.0010, .0060, .0085, .0045), (.068, -.0085, .0026, .0040, .0025), (.0725, -.0140, .0006, .0008, .0008)], sotto=[(0, -.0055, .0118, .004, .0095), (.020, -.0060, .0098, .003, .0080), (.042, -.0066, .0066, .002, .0055), (.060, -.0085, .0022, .001, .0016)]),
    ala=dict(spalla=(.046, .030, .085), gomito=(.185, .038, .030), polso=(.335, .038, .110), punta=(.440, .034, .072), primarie=10, dita=5, ditaQuanto=.36, ventaglio=(14, 74), lunghe=(.225, .290, .305, .275, .235), larga=.046, secondarie=11, corte=.205, copre=.140, patagio=.055, spesso=.017, passo=.024,
        chiusa=dict(linea=[(.030, .030, .112, .022, .024), (.040, .020, .070, .032, .043), (.041, .011, .000, .032, .050), (.034, .008, -.080, .027, .044), (.024, .006, -.160, .017, .028), (.014, .003, -.225, .006, .010)], punte=.215, quante=6)),
    coda=dict(radice=(0, .010, -.125), quante=12, apre=22, stretta=.013, lunghe=(.238, .232, .216, .192, .166), larga=.044), zampa=dict(anca=(.031, -.034, -.012), garretto=(.034, -.098, -.030), piede=(.036, -.163, -.006), grossa=.022, tarso=.0052, dita=(.036, .046, .036, .034), artiglio=.017))

# ───────── Gipeto: ali lunghe, strette e a punta, coda a losanga, maschera nera con la barba, testa e petto color ruggine chiaro
def col_gipeto(u, parte, d):
    ardesia = A3((.034, .036, .042)); crema = lin('#e6cfa4'); ruggine = lin('#cf8d4c')
    if parte in ('sopra', 'sotto'): c = mescola(base(d, lin('#6d7078')), lin('#33353b'), liscio(.55, .95, d['s'])); return c * (1 + .3 * (rumore(d['s'] * 22, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        z, a, y = d['z'], d['a'], d['y']; ventre = liscio(.40, .56, a + .06 * (rumore(z * 60, a * 9) - .5) - .30 * liscio(.20, .33, z)); c = base(d, ardesia); chiaro = mescola(base(d, crema), ruggine, .75 * liscio(.08, .25, z) * liscio(.46, .30, z) + .25 * (rumore(z * 30, a * 6) - .3)); c = mescola(c, chiaro, ventre)
        c = penna_tinta(c, d['s'], d['t'], d['n'], .95); dorso = 1 - ventre; c = mescola(c, lin('#b9ab92'), dorso * np.exp(-(d['t'] / .13) ** 2) * liscio(.35, .8, d['s']) * .75); testa = liscio(.335, .365, z); c = mescola(c, lin('#efe3c8') * (.86 + .28 * rumore(z * 400, a * 40))[..., None], testa)
        zo, ao = u.S['occhio'][:2]; q = (z - zo) / .034; h = (a - ao) / .16; m = np.exp(-np.maximum(np.abs(q - .10) - .62, 0) ** 2 * 26 - np.maximum(np.abs(h - .18 * q) - .30, 0) ** 2 * 26); m = np.maximum(m, liscio(.408, .420, z) * liscio(.28, .42, a)); arco = np.exp(-((q + .95 - .5 * h * h) / .26) ** 2) * (np.abs(h) < 1.1) * liscio(-1.05, -.4, h); return mescola(c, A3((.008, .008, .009)), np.clip(np.maximum(m, .85 * arco), 0, 1))
    if parte in ('copritrici', 'chiusa'):
        sotto = d.get('sotto', False); c = base(d, (.070, .068, .066) if sotto else ardesia); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.1, stelo=0); return mescola(c, lin('#c9bba3'), np.exp(-(d['t'] / .12) ** 2) * liscio(.25, .7, d['s']) * (.4 if sotto else .85))
    if parte == 'coscia': return penna_tinta(mescola(base(d, ruggine), crema, .5), d['s'], d['t'], d['n'], .8)
    c = base(d, (.105, .100, .096) if d['sotto'] else (.040, .041, .046)); c = mescola(c, A3((.020, .020, .023)), liscio(.55, 1, d['s'])); return stelo(lunga(c, d, .8), d, lin('#d8cbb2'), .11)
SPECIE['gipeto'] = dict(colore=col_gipeto, scala=1.15, iride=(.62, .42, .10), palpebra=(.50, .020, .012), pelle=(.16, .17, .18), punta=.60, lungoPelo=.020, pelo=lambda z, a: .30 * liscio(.22, .28, z) * liscio(.37, .32, z) * liscio(.3, .6, a), peloCosce=.7,
    corpo=[(-.235, .012, .020, .016, .020), (-.200, .004, .055, .038, .045), (-.120, -.008, .096, .070, .082), (-.020, -.014, .120, .095, .105), (.090, -.008, .124, .104, .112), (.170, .012, .108, .092, .102), (.230, .036, .083, .074, .084), (.285, .058, .062, .057, .064), (.325, .070, .050, .046, .050), (.360, .076, .0425, .0385, .0400), (.392, .074, .0345, .0330, .0325), (.415, .068, .0260, .0270, .0260), (.424, .066, .014, .018, .018)],
    passo=[(-.23, .034), (0, .030), (.16, .026), (.27, .018), (.33, .010), (.38, .006), (.42, .005)], collo=(.030, .205), testa=(.070, .315), occhio=(.385, .385, .0108), sguardo=(.90, .06, .42),
    becco=dict(da=(0, .064, .402), giu=8, sopra=[(0, .006, .0170, .0200, .012), (.022, .0070, .0150, .0195, .011), (.044, .0055, .0125, .0185, .0105), (.060, .0000, .0092, .0160, .0100), (.071, -.0100, .0052, .0105, .0090), (.075, -.0240, .0022, .0035, .0040), (.0735, -.0335, .0006, .0008, .0008)], sotto=[(0, -.010, .0150, .006, .0125), (.024, -.011, .0130, .005, .0110), (.046, -.0125, .0090, .003, .0080), (.060, -.0150, .0030, .0015, .0030)]),
    ala=dict(spalla=(.082, .052, .150), gomito=(.360, .066, .050), polso=(.700, .066, .205), punta=(.925, .058, .110), primarie=10, dita=7, ditaQuanto=.30, ventaglio=(-22 + 40, 72), lunghe=(.400, .500, .505, .450, .365), larga=.068, secondarie=18, secLarga=1.05, corte=.300, copre=.215, patagio=.105, spesso=.030, passo=.042,
        chiusa=dict(linea=[(.060, .052, .200, .036, .042), (.078, .030, .120, .054, .076), (.080, .012, .000, .054, .088), (.066, .002, -.150, .044, .076), (.048, -.004, -.300, .030, .050), (.028, -.012, -.440, .010, .018)], punte=.360, quante=7)),
    coda=dict(radice=(0, .012, -.205), quante=12, apre=17, stretta=.022, lunghe=(.480, .455, .410, .350, .285), larga=.072), zampa=dict(anca=(.056, -.060, -.025), garretto=(.060, -.175, -.055), piede=(.063, -.268, -.022), grossa=.046, tarso=.0098, calze=True, dita=(.056, .072, .056, .036), artiglio=.028),
    cresta=[(.418, .72 + .035 * k, .042 + .006 * (k % 2), -62 - 4 * k, .10 + .03 * k) for k in range(4)])

# ───────── Pernice bianca d'inverno: tonda, tutta bianca, briglia nera del maschio, timoniere nere, zampe piumate fino alle unghie
def col_pernice(u, parte, d):
    bianco = A3((.80, .81, .83)); nero = A3((.010, .010, .011))
    if parte in ('sopra', 'sotto'): return base(d, (.016, .015, .016)) * (1 + .4 * (rumore(d['s'] * 14, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        c = penna_tinta(base(d, bianco), d['s'], d['t'], d['n'], .30, stelo=.03); c *= (1 - .10 * liscio(.55, 1, d['a']))[..., None] * A3((1, .995, .985)); z, a = d['z'], d['a']; zo, ao, r = u.S['occhio']; briglia = np.exp(-np.maximum(np.abs(a - ao - .01 - .10 * (z - zo) / .02) - .035, 0) ** 2 / .0009) * liscio(zo - .011, zo - .005, z); c = mescola(c, nero, np.clip(briglia, 0, 1) * .96)
        ciglio = np.exp(-(((z - zo) / .0050) ** 2 + ((a - ao + .125) / .040) ** 2)); return mescola(c, lin('#c02a18'), np.clip(1.5 * ciglio, 0, .9))
    if parte in ('copritrici', 'chiusa'): return penna_tinta(base(d, bianco), d['s'], d['t'], d['n'], .34, stelo=.05)
    if parte == 'coscia': return penna_tinta(base(d, bianco), d['s'], d['t'], d['n'], .26, stelo=0)
    if parte == 'timoniera':
        if d['k'] < 1: return lunga(base(d, bianco), d, .4)
        return mescola(lunga(base(d, nero), d, .9), bianco, liscio(.945, .985, d['s']))
    c = lunga(base(d, bianco), d, .45); return stelo(c, d, (.10, .09, .085), .09) if parte in ('primaria', 'punta') and d['k'] < 7 else c
SPECIE['perniceBianca'] = dict(colore=col_pernice, scala=.27, iride=(.030, .016, .010), palpebra=(.05, .045, .045), pelle=(.55, .54, .52), artigli=(.03, .027, .025), punta=.72, lungoPelo=.009, peloCosce=.8, brina=0,
    corpo=[(-.112, .014, .012, .010, .012), (-.095, .010, .030, .022, .026), (-.060, .003, .050, .040, .046), (-.010, -.003, .061, .053, .058), (.035, -.002, .060, .054, .058), (.070, .008, .048, .044, .050), (.093, .020, .033, .031, .035), (.110, .031, .0235, .022, .0235), (.126, .038, .0200, .0185, .0185), (.141, .039, .0170, .0165, .0150), (.153, .036, .0115, .0118, .0110), (.158, .035, .006, .007, .007)],
    passo=[(-.11, .0115), (0, .0105), (.07, .0085), (.11, .0045), (.13, .0028), (.16, .0022)], collo=(.012, .070), testa=(.032, .108), occhio=(.1385, .400, .0046), sguardo=(.95, .06, .30),
    becco=dict(da=(0, .034, .1490), giu=10, sopra=[(0, .0028, .0058, .0056, .0032), (.006, .0026, .0050, .0052, .0030), (.011, .0008, .0034, .0040, .0022), (.0145, -.0030, .0012, .0018, .0012), (.0152, -.0052, .0003, .0004, .0004)], sotto=[(0, -.0030, .0050, .0015, .0036), (.006, -.0030, .0040, .0012, .0028), (.0115, -.0032, .0014, .0006, .0008)]),
    ala=dict(spalla=(.040, .022, .052), gomito=(.095, .030, .018), polso=(.152, .030, .056), punta=(.188, .026, .040), primarie=10, dita=4, ditaQuanto=.28, ventaglio=(20, 72), lunghe=(.100, .118, .122, .112, .096), larga=.024, secondarie=12, corte=.088, copre=.066, patagio=.022, spesso=.010, passo=.0125,
        chiusa=dict(linea=[(.034, .018, .060, .020, .018), (.040, .012, .036, .025, .033), (.041, .004, .000, .026, .038), (.036, .000, -.040, .022, .032), (.025, .000, -.075, .013, .021), (.016, .000, -.100, .005, .008)], punte=.066, quante=5)),
    coda=dict(radice=(0, .012, -.088), quante=14, apre=26, stretta=.012, lunghe=(.104, .106, .102, .094), larga=.026), zampa=dict(anca=(.024, -.036, -.008), garretto=(.026, -.066, -.016), piede=(.028, -.098, -.002), grossa=.019, tarso=.0036, calze=True, piumato=True, ditaGrosse=1.9, dita=(.021, .027, .021, .009), artiglio=.012))

# ───────── Cincia dal ciuffo: undici centimetri, ciuffo bianco e nero, collare nero, dorso bruno, fianchi fulvi
def col_cincia(u, parte, d):
    bruno = lin('#8a7359'); fulvo = lin('#d6b88e'); bianco = lin('#ebe6da'); nero = A3((.012, .011, .011))
    if parte in ('sopra', 'sotto'): return base(d, (.016, .016, .018)) * (1 + .4 * (rumore(d['s'] * 12, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        z, a = d['z'], d['a']; f = .05 * (rumore(z * 900, a * 14) - .5); c = mescola(base(d, bruno), bianco, liscio(.46, .60, a + f)); c = mescola(c, fulvo, .75 * liscio(.44, .55, a + f) * liscio(.92, .60, a) * liscio(.024, .004, z)); testa = liscio(.0255, .0290, z + .06 * f); viso = mescola(base(d, bianco), A3(bianco) * .72, .5 * (rumore(z * 2500, a * 40) > .62)); cima = liscio(.34, .24, a + .4 * f) * testa
        viso = mescola(viso, nero, cima * (.45 + .5 * (np.sin(z * 5200 + a * 70) > -.1))); zo, ao = u.S['occhio'][:2]; riga = np.exp(-((a - ao - 3.0 * (zo - z) * liscio(0, .008, zo - z)) / .036) ** 2) * liscio(zo + .003, zo + .001, z) * liscio(zo - .0150, zo - .0125, z); mezza = np.exp(-((z - (zo - .0138) - .004 * np.abs(a - .52)) / .00125) ** 2) * liscio(.36, .42, a) * liscio(.80, .72, a); gola = liscio(.70, .78, a + .4 * f) * liscio(.0300, .0330, z); collare = np.exp(-((z - .0268 - .0035 * liscio(.5, 1., a)) / .00135) ** 2) * liscio(.40, .47, a)
        c = mescola(c, viso, testa); c = mescola(c, nero, np.clip(np.maximum.reduce([riga * testa, .9 * mezza * testa, gola, collare]), 0, 1) * .95); return penna_tinta(c, d['s'], d['t'], d['n'], .75, stelo=.03)
    if parte in ('copritrici', 'chiusa'): c = base(d, lin('#a89c88') if d.get('sotto') else bruno * .92); c = mescola(c, A3((.10, .082, .066)), .55 * liscio(.35, .6, d['i']) if parte == 'chiusa' else 0 * d['i']); return penna_tinta(c, d['s'], d['t'], d['n'], .9, stelo=.04)
    if parte == 'coscia': return penna_tinta(base(d, fulvo), d['s'], d['t'], d['n'], .6)
    if parte == 'cresta': c = base(d, nero); return mescola(c, bianco, np.clip(liscio(.50, .74, np.abs(d['t'])) + .9 * liscio(.90, .97, d['s']), 0, 1) * .92)
    c = base(d, lin('#8f8574') if d['sotto'] else lin('#5f5142')); c = mescola(c, lin('#a08c70'), liscio(.35, .75, -d['t']) * .7); return stelo(lunga(c, d, .8), d, (.05, .04, .034))
SPECIE['cinciaCiuffo'] = dict(colore=col_cincia, scala=.09, iride=(.055, .022, .012), palpebra=(.02, .018, .018), pelle=(.105, .115, .135), punta=.80, lungoPelo=.0035, peloCosce=.5,
    corpo=[(-.0260, .0030, .0030, .0025, .0030), (-.0220, .0020, .0085, .0065, .0080), (-.0130, .0000, .0145, .0120, .0140), (.0000, -.0010, .0180, .0155, .0175), (.0110, .0005, .0172, .0155, .0165), (.0190, .0040, .0148, .0138, .0145), (.0260, .0080, .0128, .0120, .0122), (.0320, .0105, .0118, .0112, .0106), (.0380, .0108, .0105, .0100, .0090), (.0430, .0095, .0078, .0076, .0068), (.0462, .0082, .0045, .0046, .0042), (.0474, .0078, .0022, .0024, .0022)],
    passo=[(-.026, .0040), (0, .0036), (.018, .0028), (.028, .0016), (.045, .0010)], collo=(.0040, .0170), testa=(.0095, .0280), occhio=(.0385, .420, .0019), sguardo=(.93, .05, .36),
    becco=dict(da=(0, .0076, .0455), giu=5, sopra=[(0, .0006, .0021, .0019, .0010), (.0030, .0006, .0016, .0016, .0008), (.0062, .0000, .0009, .0010, .0005), (.0088, -.0008, .0002, .0002, .0002)], sotto=[(0, -.0008, .0018, .0004, .0012), (.0032, -.0008, .0013, .0004, .0009), (.0080, -.0008, .0002, .0001, .0002)]),
    ala=dict(spalla=(.0120, .0070, .0150), gomito=(.0270, .0090, .0055), polso=(.0440, .0090, .0165), punta=(.0560, .0080, .0120), primarie=10, dita=0, ventaglio=(24, 74), lunghe=(.032, .047, .050, .045, .038), larga=.0092, secondarie=9, corte=.0330, copre=.0225, patagio=.0060, spesso=.0028, passo=.0045,
        chiusa=dict(linea=[(.0100, .0070, .0175, .0050, .0055), (.0128, .0045, .0100, .0068, .0098), (.0128, .0025, .0000, .0068, .0108), (.0108, .0012, -.0120, .0056, .0088), (.0076, .0008, -.0230, .0034, .0056), (.0050, .0004, -.0310, .0012, .0022)], punte=.0230, quante=5)),
    coda=dict(radice=(0, .0025, -.0215), quante=12, apre=9, stretta=.0036, lunghe=(.0415, .0425, .0435, .0440), larga=.0074), zampa=dict(anca=(.0072, -.0105, -.0020), garretto=(.0078, -.0205, -.0070), piede=(.0084, -.0375, -.0010), grossa=.0052, tarso=.00080, dita=(.0085, .0105, .0085, .0085), artiglio=.0044),
    crestaLarga=.40, cresta=[(.0400 - .0014 * k, .020 + .030 * (k % 2), .0125 + .0012 * min(k, 4) - .0008 * max(0, k - 4), 40 - 3.4 * k, .03 + .06 * (k % 2)) for k in range(9)])
