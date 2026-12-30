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
    nero = A3((.0070, .0072, .0088)); blu = A3((.0085, .0110, .0185)); viola = A3((.0125, .0098, .0175))
    if parte in ('sopra', 'sotto'): c = base(d, (.0060, .0062, .0072)); return c * (1 + .5 * (rumore(d['s'] * 26, d['t'] * 5) - .5) + .35 * liscio(.55, 1, d['s']))[..., None]
    if parte == 'corpo':
        c = mescola(base(d, nero), blu, .75 * liscio(.75, .1, d['a'])); c = mescola(c, viola, .2 * liscio(.05, .16, d['z']) * liscio(.8, .4, d['a'])); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.35); return mescola(c, A3((.0125, .0125, .0140)), .5 * liscio(.55, .95, d['a']))
    if parte in ('copritrici', 'chiusa'):
        c = mescola(base(d, nero), blu, .8 if not d.get('sotto') else .0); c = mescola(c, viola, .15 * liscio(.3, .7, d['i'])); return penna_tinta(c, d['s'], d['t'], d['n'], 1.5) * (1.25 if d.get('sotto') else 1)
    if parte == 'coscia': return penna_tinta(base(d, nero), d['s'], d['t'], d['n'], 1.)
    c = base(d, (.0110, .0112, .0125) if d['sotto'] else (.0078, .0086, .0120)); return stelo(lunga(c, d, 1.), d, (.007, .007, .008))
SPECIE['corvoImperiale'] = dict(colore=col_corvo, ruvido=.60, lustro=(.030, .040, .14), opaco=.75, arruffa=lambda z, a: 1.25 * liscio(.09, .13, z) * liscio(.215, .185, z) * liscio(.50, .78, a) + .12, scala=.5, iride=(.030, .017, .010), palpebra=(.008, .008, .009), pelle=(.016, .016, .018), punta=.84, lungoPelo=.012, peloCosce=0.,
    corpo=[(-.150, .010, .012, .010, .012), (-.125, .006, .030, .022, .026), (-.080, .000, .053, .040, .046), (-.020, -.004, .067, .056, .058), (.045, -.002, .072, .063, .062), (.095, .007, .064, .056, .056), (.130, .018, .051, .044, .049), (.160, .027, .042, .036, .044), (.188, .033, .0375, .034, .038), (.212, .034, .034, .0325, .030), (.232, .031, .0265, .0265, .023), (.248, .028, .0185, .0185, .018), (.254, .027, .010, .012, .012)],
    passo=[(-.15, .017), (0, .015), (.10, .012), (.16, .007), (.20, .0042), (.25, .003)], collo=(.012, .115), testa=(.032, .180), occhio=(.218, .405, .0066), sguardo=(.92, .08, .38),
    becco=dict(da=(0, .027, .236), giu=6, sopra=[(0, .0075, .0145, .0185, .010), (.018, .0085, .0128, .0182, .009), (.040, .0062, .0104, .0160, .008), (.060, -.0004, .0070, .0118, .006), (.073, -.0095, .0032, .0058, .0035), (.0780, -.0165, .0006, .0008, .0008)], sotto=[(0, -.0055, .0128, .005, .0110), (.021, -.0060, .0106, .004, .0094), (.045, -.0066, .0072, .003, .0066), (.065, -.0085, .0024, .001, .0018)]),
    ala=dict(spalla=(.046, .030, .085), gomito=(.185, .038, .030), polso=(.335, .038, .110), punta=(.440, .034, .072), primarie=10, dita=6, ditaQuanto=.52, ventaglio=(10, 74), lunghe=(.225, .292, .310, .278, .235), larga=.044, secondarie=11, corte=.205, copre=.140, patagio=.055, spesso=.017, passo=.024,
        chiusa=dict(linea=[(.030, .030, .112, .022, .024), (.040, .020, .070, .032, .043), (.041, .011, .000, .032, .050), (.034, .008, -.080, .027, .044), (.024, .006, -.160, .017, .028), (.014, .003, -.225, .006, .010)], punte=.215, quante=6)),
    coda=dict(radice=(0, .010, -.125), quante=12, apre=30, stretta=.013, lunghe=(.252, .240, .214, .180, .142), larga=.038), zampa=dict(anca=(.031, -.034, -.012), garretto=(.034, -.098, -.030), piede=(.036, -.163, -.006), grossa=.022, tarso=.0052, dita=(.036, .046, .036, .034), artiglio=.017))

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
SPECIE['gipeto'] = dict(colore=col_gipeto, arruffa=lambda z, a: 1.05 * liscio(.10, .20, z) * liscio(.375, .33, z) + .35 * liscio(.05, .12, z) * liscio(.6, .8, a) + .12, piumaLarga=.95, scala=1.15, iride=(.62, .42, .10), palpebra=(.50, .020, .012), pelle=(.16, .17, .18), punta=.60, lungoPelo=.020, peloCosce=.7,
    corpo=[(-.235, .012, .020, .016, .020), (-.200, .004, .055, .038, .045), (-.120, -.008, .096, .070, .082), (-.020, -.014, .120, .095, .105), (.090, -.008, .124, .104, .112), (.170, .012, .108, .092, .102), (.230, .036, .083, .074, .084), (.285, .058, .062, .057, .064), (.325, .070, .050, .046, .050), (.360, .076, .0425, .0385, .0400), (.392, .074, .0345, .0330, .0325), (.415, .068, .0260, .0270, .0260), (.424, .066, .014, .018, .018)],
    passo=[(-.23, .034), (0, .030), (.16, .026), (.27, .018), (.33, .010), (.38, .006), (.42, .005)], collo=(.030, .205), testa=(.070, .315), occhio=(.385, .385, .0108), sguardo=(.90, .06, .42),
    becco=dict(da=(0, .064, .402), giu=8, sopra=[(0, .006, .0170, .0200, .012), (.022, .0070, .0150, .0195, .011), (.044, .0055, .0125, .0185, .0105), (.060, .0000, .0092, .0160, .0100), (.071, -.0100, .0052, .0105, .0090), (.075, -.0240, .0022, .0035, .0040), (.0735, -.0335, .0006, .0008, .0008)], sotto=[(0, -.010, .0150, .006, .0125), (.024, -.011, .0130, .005, .0110), (.046, -.0125, .0090, .003, .0080), (.060, -.0150, .0030, .0015, .0030)]),
    ala=dict(spalla=(.082, .052, .150), gomito=(.360, .066, .050), polso=(.700, .066, .205), punta=(.925, .058, .110), primarie=10, dita=7, ditaQuanto=.30, ventaglio=(-22 + 40, 72), lunghe=(.400, .500, .505, .450, .365), larga=.068, secondarie=18, secLarga=1.05, corte=.300, copre=.215, patagio=.105, spesso=.030, passo=.042,
        chiusa=dict(linea=[(.060, .052, .200, .036, .042), (.078, .030, .120, .054, .076), (.080, .012, .000, .054, .088), (.066, .002, -.150, .044, .076), (.048, -.004, -.300, .030, .050), (.028, -.012, -.440, .010, .018)], punte=.360, quante=7)),
    coda=dict(radice=(0, .012, -.205), quante=12, apre=25, stretta=.022, lunghe=(.545, .508, .430, .330, .235), larga=.066), zampa=dict(anca=(.056, -.060, -.025), garretto=(.060, -.175, -.055), piede=(.063, -.268, -.022), grossa=.054, tarso=.0098, calze=True, dita=(.056, .072, .056, .036), artiglio=.028),
    cresta=[(.418, .72 + .035 * k, .042 + .006 * (k % 2), -62 - 4 * k, .10 + .03 * k) for k in range(4)])

# ───────── Pernice bianca d'inverno: tonda, tutta bianca, briglia nera del maschio, timoniere nere, zampe piumate fino alle unghie
def col_pernice(u, parte, d):
    bianco = A3((.80, .81, .83)); nero = A3((.010, .010, .011))
    if parte in ('sopra', 'sotto'): return base(d, (.016, .015, .016)) * (1 + .4 * (rumore(d['s'] * 14, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        c = mescola(base(d, bianco), A3((.50, .56, .66)), .46 * liscio(.62, .22, d['s'])); c = penna_tinta(c, d['s'], d['t'], d['n'], .42, stelo=.04); c *= (1 - .10 * liscio(.55, 1, d['a']))[..., None] * A3((1, .995, .985)); z, a = d['z'], d['a']; zo, ao, r = u.S['occhio']; briglia = np.exp(-np.maximum(np.abs(a - ao - .01 - .10 * (z - zo) / .02) - .035, 0) ** 2 / .0009) * liscio(zo - .011, zo - .005, z); c = mescola(c, nero, np.clip(briglia, 0, 1) * .96)
        ciglio = np.exp(-(((z - zo) / .0050) ** 2 + ((a - ao + .125) / .040) ** 2)); return mescola(c, lin('#c02a18'), np.clip(1.5 * ciglio, 0, .9))
    if parte in ('copritrici', 'chiusa'): return penna_tinta(mescola(base(d, bianco), A3((.50, .56, .66)), .46 * liscio(.60, .20, d['s'])), d['s'], d['t'], d['n'], .46, stelo=.06)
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
    coda=dict(radice=(0, .012, -.088), quante=14, apre=26, stretta=.012, lunghe=(.104, .106, .102, .094), larga=.026), zampa=dict(anca=(.024, -.036, -.008), garretto=(.026, -.066, -.016), piede=(.028, -.098, -.002), grossa=.023, tarso=.0044, calze=True, piumato=True, ditaGrosse=2.15, dita=(.021, .027, .021, .009), artiglio=.012))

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
SPECIE['cinciaCiuffo'] = dict(colore=col_cincia, arruffa=lambda z, a: .22 * liscio(.55, .75, a), rilievo=.14, scala=.09, iride=(.055, .022, .012), palpebra=(.02, .018, .018), pelle=(.105, .115, .135), punta=.80, lungoPelo=.0035, peloCosce=.5,
    corpo=[(-.0260, .0030, .0030, .0025, .0030), (-.0220, .0020, .0085, .0065, .0080), (-.0130, .0000, .0145, .0120, .0140), (.0000, -.0010, .0180, .0155, .0175), (.0110, .0005, .0172, .0155, .0165), (.0190, .0040, .0148, .0138, .0145), (.0260, .0080, .0128, .0120, .0122), (.0320, .0105, .0118, .0112, .0106), (.0380, .0108, .0105, .0100, .0090), (.0430, .0095, .0078, .0076, .0068), (.0462, .0082, .0045, .0046, .0042), (.0474, .0078, .0022, .0024, .0022)],
    passo=[(-.026, .0040), (0, .0036), (.018, .0028), (.028, .0016), (.045, .0010)], collo=(.0040, .0170), testa=(.0095, .0280), occhio=(.0385, .420, .0019), sguardo=(.93, .05, .36),
    becco=dict(da=(0, .0076, .0455), giu=5, sopra=[(0, .0006, .0021, .0019, .0010), (.0030, .0006, .0016, .0016, .0008), (.0062, .0000, .0009, .0010, .0005), (.0088, -.0008, .0002, .0002, .0002)], sotto=[(0, -.0008, .0018, .0004, .0012), (.0032, -.0008, .0013, .0004, .0009), (.0080, -.0008, .0002, .0001, .0002)]),
    ala=dict(spalla=(.0120, .0070, .0150), gomito=(.0270, .0090, .0055), polso=(.0440, .0090, .0165), punta=(.0560, .0080, .0120), primarie=10, dita=0, ventaglio=(24, 74), lunghe=(.032, .047, .050, .045, .038), larga=.0092, secondarie=9, corte=.0330, copre=.0225, patagio=.0060, spesso=.0028, passo=.0045,
        chiusa=dict(linea=[(.0100, .0070, .0175, .0050, .0055), (.0128, .0045, .0100, .0068, .0098), (.0128, .0025, .0000, .0068, .0108), (.0108, .0012, -.0120, .0056, .0088), (.0076, .0008, -.0230, .0034, .0056), (.0050, .0004, -.0310, .0012, .0022)], punte=.0230, quante=5)),
    coda=dict(radice=(0, .0025, -.0215), quante=12, apre=9, stretta=.0036, lunghe=(.0415, .0425, .0435, .0440), larga=.0074), zampa=dict(anca=(.0072, -.0105, -.0020), garretto=(.0078, -.0205, -.0070), piede=(.0084, -.0375, -.0010), grossa=.0052, tarso=.00080, dita=(.0085, .0105, .0085, .0085), artiglio=.0044),
    crestaLarga=.40, cresta=[(.0400 - .0014 * k, .020 + .030 * (k % 2), .0125 + .0012 * min(k, 4) - .0008 * max(0, k - 4), 40 - 3.4 * k, .03 + .06 * (k % 2)) for k in range(9)])

def goccia(d, s0=.74, ls=.15, lt=.36): return np.exp(-((d['s'] - s0) / ls) ** 2 - (d['t'] / lt) ** 2) # la macchia chiara verso la punta di una penna

# ───────── Gallo forcello maschio: nero-blu, sopracciglio rosso, coda a lira, sottocoda e fascia dell'ala bianchi
def col_forcello(u, parte, d):
    nero = A3((.0150, .0155, .0185)); blu = A3((.0100, .0200, .0440)); bruno = A3((.034, .026, .021)); bianco = A3((.78, .78, .77))
    if parte in ('sopra', 'sotto'): return base(d, (.020, .019, .019)) * (1 + .4 * (rumore(d['s'] * 14, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        z, a = d['z'], d['a']; c = mescola(base(d, nero), blu, .85 * liscio(.02, .13, z) * liscio(.232, .20, z) + .15 * liscio(.0, -.10, z) * liscio(.45, .2, a)); c = mescola(c, bruno, .35 * liscio(.09, .02, z) * liscio(.45, .25, a)); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.3)
        c = mescola(c, bianco, liscio(-.105, -.135, z) * liscio(.50, .66, a + .05 * (rumore(z * 300, a * 12) - .5))); zo, ao = u.S['occhio'][:2]; q = np.maximum(((z - zo) / .0145) ** 2 + ((a - ao + .165) / .080) ** 2, 0); grana = .8 + .45 * rumore(z * 2600, a * 120); return mescola(c, lin('#c4200f') * grana[..., None], liscio(1.25, .75, q))
    if parte in ('copritrici', 'chiusa'):
        if d.get('sotto'): return penna_tinta(base(d, bianco * .93), d['s'], d['t'], d['n'], .5)
        c = mescola(base(d, nero), bruno, .7); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.3)
        if parte == 'chiusa': c = mescola(c, bianco, np.exp(-np.maximum(np.abs(d['i'] - .60 - .04 * d['j']) - .020, 0) ** 2 / .00010) * liscio(-.35, .05, d['j']) + np.exp(-((d['i'] - .13) / .035) ** 2 - ((d['j'] + .15) / .22) ** 2))
        return c
    if parte == 'coscia': return penna_tinta(mescola(base(d, bruno), bianco, .45), d['s'], d['t'], d['n'], .8)
    if parte == 'sottocoda': return penna_tinta(base(d, bianco), d['s'], d['t'], d['s'] * 0, .5)
    if parte == 'timoniera':
        c = lunga(base(d, nero), d, 1.); return mescola(c, bianco, liscio(.90, .74, d['s']) * (d['k'] < 6)) if d['sotto'] else mescola(c, blu, .5 * liscio(.2, .8, d['s']))
    if parte == 'secondaria': return mescola(lunga(base(d, bruno * .8), d, 1.), bianco, liscio(.80, .70, d['s']))
    c = lunga(base(d, bianco * .55 if d['sotto'] else bruno), d, .9); return stelo(c, d, (.13, .11, .095), .09)
SPECIE['galloForcello'] = dict(colore=col_forcello, ruvido=.60, lustro=(.018, .065, .30), opaco=.7, caruncola=(.0150, .150, .0062), arruffa=lambda z, a: .42 * liscio(.08, .14, z) + .30, scala=.42, iride=(.030, .016, .010), palpebra=(.10, .02, .015), pelle=(.10, .085, .075), artigli=(.03, .027, .025), punta=.78, lungoPelo=.009, peloCosce=.55, brina=0,
    corpo=[(-.170, .018, .020, .016, .020), (-.145, .012, .046, .036, .042), (-.090, .002, .078, .062, .072), (-.015, -.006, .096, .080, .092), (.060, -.002, .096, .080, .096), (.108, .012, .073, .062, .078), (.145, .036, .044, .041, .049), (.178, .057, .0315, .0290, .0320), (.205, .069, .0300, .0275, .028), (.227, .071, .0255, .0240, .0230), (.244, .067, .0175, .0175, .0165), (.252, .065, .009, .0100, .0100)],
    passo=[(-.17, .021), (0, .020), (.11, .014), (.17, .0065), (.20, .0042), (.25, .003)], collo=(.022, .115), testa=(.060, .182), occhio=(.2215, .420, .0062), sguardo=(.95, .06, .30),
    becco=dict(da=(0, .0630, .2385), giu=12, sopra=[(0, .0045, .0098, .0092, .0054), (.010, .0040, .0084, .0088, .0050), (.0185, .0010, .0058, .0068, .0038), (.0245, -.0052, .0020, .0030, .0020), (.0258, -.0092, .0005, .0007, .0007)], sotto=[(0, -.0050, .0084, .0025, .0060), (.010, -.0050, .0068, .0020, .0048), (.0195, -.0054, .0022, .0010, .0014)]),
    ala=dict(spalla=(.062, .030, .080), gomito=(.128, .042, .026), polso=(.198, .042, .080), punta=(.243, .037, .056), primarie=10, dita=5, ditaQuanto=.30, ventaglio=(20, 72), lunghe=(.128, .152, .160, .148, .126), larga=.032, secondarie=13, corte=.122, copre=.088, patagio=.030, spesso=.015, passo=.018,
        chiusa=dict(linea=[(.052, .026, .094, .030, .028), (.062, .016, .056, .038, .050), (.063, .006, .000, .040, .058), (.055, .000, -.062, .034, .048), (.039, .000, -.115, .020, .032), (.026, .002, -.152, .008, .013)], punte=.098, quante=6)),
    coda=dict(radice=(0, .018, -.132), quante=16, apre=20, stretta=.024, giu=.26, rotola=.62, lunghe=(.112, .112, .114, .120, .132, .154, .190, .222), lira=(0, 0, 0, .03, .12, .34, .66, .86), cade=.06, larga=.036, sottocoda=[(.006, -.022, .105), (.016, -.021, .110), (.026, -.018, .105), (.034, -.014, .090)]), zampa=dict(anca=(.038, -.052, -.012), garretto=(.041, -.098, -.026), piede=(.044, -.150, -.003), grossa=.029, tarso=.0056, calze=True, dita=(.036, .047, .036, .016), artiglio=.014))

# ───────── Picchio nero: nero lucido, calotta rossa, becco avorio, occhio chiaro, coda rigida che fa da terzo piede
def col_picchio(u, parte, d):
    nero = A3((.0115, .0118, .0132)); blu = A3((.0150, .0180, .0270)); avorio = lin('#cfc9b4'); corno = lin('#59616a')
    if parte in ('sopra', 'sotto'): c = mescola(base(d, avorio), corno, liscio(.62, .98, d['s']) * .9 + (.55 * liscio(.45, .1, d['t']) if parte == 'sopra' else 0 * d['s'])); return c * (1 + .25 * (rumore(d['s'] * 24, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        z, a = d['z'], d['a']; c = penna_tinta(mescola(base(d, nero), blu, .7 * liscio(.55, .2, a)), d['s'], d['t'], d['n'], 1.1); f = .05 * (rumore(z * 700, a * 22) - .5); rosso = liscio(.335, .285, a + f + .16 * liscio(.150, .118, z)) * liscio(.114, .124, z + .2 * f); return mescola(c, lin('#b01710') * (.75 + .5 * rumore(z * 1500, a * 60))[..., None], rosso)
    if parte in ('copritrici', 'chiusa'): return penna_tinta(mescola(base(d, nero), blu, .5), d['s'], d['t'], d['n'], 1.2)
    if parte == 'coscia': return penna_tinta(base(d, nero), d['s'], d['t'], d['n'], 1.)
    return stelo(lunga(base(d, (.030, .029, .029) if d['sotto'] else (.0150, .0150, .0165)), d, 1.), d, (.006, .006, .006) if parte != 'timoniera' else (.045, .043, .040), .13)
SPECIE['picchioNero'] = dict(colore=col_picchio, ruvido=.60, lustro=(.02, .03, .09), opaco=.75, scala=.36, iride=(.72, .66, .42), palpebra=(.05, .05, .052), pelle=(.085, .090, .098), artigli=(.05, .05, .05), punta=.74, lungoPelo=.006, peloCosce=0.,
    corpo=[(-.125, .010, .012, .010, .012), (-.105, .006, .026, .020, .024), (-.065, .000, .040, .032, .038), (-.010, -.003, .050, .042, .046), (.045, -.001, .049, .042, .045), (.085, .008, .038, .035, .037), (.114, .021, .0270, .0255, .0275), (.138, .031, .0235, .0235, .0235), (.163, .036, .0232, .0235, .0210), (.186, .036, .0200, .0190, .0180), (.203, .0335, .0140, .0135, .0130), (.210, .0325, .0085, .0085, .0085)],
    passo=[(-.12, .011), (0, .010), (.08, .008), (.13, .0045), (.17, .0030), (.21, .0024)], collo=(.012, .082), testa=(.032, .130), occhio=(.1810, .405, .0048), sguardo=(.93, .05, .36),
    becco=dict(da=(0, .0325, .2020), giu=2, sopra=[(0, .0040, .0094, .0078, .0050), (.016, .0036, .0078, .0066, .0044), (.034, .0022, .0056, .0046, .0032), (.050, .0006, .0034, .0026, .0018), (.0600, -.0006, .0016, .0008, .0006)], sotto=[(0, -.0040, .0082, .002, .0058), (.018, -.0040, .0064, .002, .0044), (.036, -.0036, .0042, .001, .0028), (.0560, -.0020, .0012, .0006, .0008)]),
    ala=dict(spalla=(.036, .022, .066), gomito=(.108, .030, .024), polso=(.186, .030, .072), punta=(.232, .026, .050), primarie=10, dita=5, ditaQuanto=.26, ventaglio=(22, 74), lunghe=(.128, .172, .182, .172, .152), larga=.036, secondarie=11, corte=.138, copre=.094, patagio=.034, spesso=.012, passo=.015,
        chiusa=dict(linea=[(.024, .022, .082, .017, .019), (.032, .016, .050, .024, .034), (.033, .009, .000, .025, .040), (.027, .006, -.060, .021, .035), (.019, .005, -.115, .013, .022), (.011, .004, -.155, .005, .008)], punte=.110, quante=6)),
    coda=dict(radice=(0, .006, -.100), quante=10, apre=9, stretta=.012, lunghe=(.142, .136, .122, .100, .074), cade=.10, larga=.026), zampa=dict(anca=(.024, -.026, -.004), garretto=(.027, -.044, -.024), piede=(.029, -.074, .010), grossa=.017, tarso=.0040, angoli=(-22, 18, 158, 204), dita=(.026, .031, .024, .015), artiglio=.013))

# ───────── Nocciolaia: bruna cioccolato a gocce bianche, calotta scura, sottocoda bianco, becco lungo e dritto
def col_nocciolaia(u, parte, d):
    bruno = lin('#5d4433'); scuro = lin('#2f231c'); bianco = lin('#efe9dd'); nero = A3((.0125, .0135, .0150))
    if parte in ('sopra', 'sotto'): return base(d, (.013, .013, .015)) * (1 + .5 * (rumore(d['s'] * 24, d['t'] * 5) - .5))[..., None]
    if parte == 'corpo':
        z, a = d['z'], d['a']; zo, ao = u.S['occhio'][:2]; cal = liscio(.33, .25, a - .10 * liscio(.10, .08, z)) * liscio(.066, .078, z); c = mescola(base(d, bruno), scuro, .97 * cal); c = penna_tinta(c, d['s'], d['t'], d['n'], .9, stelo=.04); muso = liscio(.086, .102, z)
        punti = goccia(d, .76, .13, .27) * (.55 + .75 * caso(d['n'], d['n'] * 0 + 5)) * (1 - cal) * liscio(-.066, -.045, z) * (.9 + .1 * muso) * liscio(.02, .14, a + .1 * liscio(.02, .06, z)); c = mescola(c, bianco, np.clip(1.25 * punti, 0, .96)); c = mescola(c, bianco, .8 * np.exp(-((z - zo - .0105) / .0045) ** 2 - ((a - ao - .03) / .10) ** 2)); return mescola(c, bianco, liscio(-.044, -.058, z) * liscio(.48, .60, a))
    if parte in ('copritrici', 'chiusa'): c = mescola(base(d, nero * (3. if d.get('sotto') else 1.)), A3((.013, .022, .026)), .6); c = penna_tinta(c, d['s'], d['t'], d['n'], 1.2); return mescola(c, bianco, .85 * goccia(d, .80, .10, .30) * liscio(.36, .26, d['i']))
    if parte == 'coscia': return mescola(penna_tinta(base(d, bruno), d['s'], d['t'], d['n'], .8), bianco, .5 * goccia(d))
    c = stelo(lunga(base(d, (.050, .048, .046) if d['sotto'] else nero), d, 1.), d, (.007, .007, .007)); return mescola(c, bianco, liscio(*((.76, .82) if d['sotto'] else (.95 - .035 * d['k'], .985 - .030 * d['k'])), d['s']) * (d['k'] > 0 or d['sotto'])) if parte == 'timoniera' else c
SPECIE['nocciolaia'] = dict(colore=col_nocciolaia, arruffa=lambda z, a: .15, ruvido=.72, scala=.25, iride=(.030, .017, .010), palpebra=(.42, .39, .35), pelle=(.016, .016, .018), punta=.84, lungoPelo=.006, peloCosce=0.,
    corpo=[(-.078, .006, .007, .006, .007), (-.064, .004, .017, .013, .016), (-.040, .001, .029, .022, .027), (-.008, -.002, .0360, .0305, .034), (.028, -.001, .0355, .0315, .0335), (.052, .006, .0295, .0265, .0290), (.070, .0140, .0235, .0210, .0235), (.087, .0205, .0208, .0192, .0200), (.103, .0230, .0190, .0182, .0165), (.117, .0215, .0150, .0143, .0130), (.127, .0198, .0098, .0092, .0088), (.131, .0192, .0056, .0056, .0056)],
    passo=[(-.078, .0088), (0, .0084), (.05, .0070), (.08, .0050), (.10, .0036), (.13, .0024)], collo=(.008, .050), testa=(.020, .080), occhio=(.1080, .415, .0043), sguardo=(.93, .06, .36),
    becco=dict(da=(0, .0190, .1240), giu=5, sopra=[(0, .0028, .0066, .0060, .0036), (.012, .0026, .0052, .0052, .0030), (.026, .0016, .0036, .0038, .0022), (.038, .0000, .0021, .0023, .0014), (.0465, -.0018, .0006, .0006, .0005)], sotto=[(0, -.0030, .0058, .0015, .0042), (.014, -.0030, .0044, .0012, .0032), (.028, -.0030, .0028, .0008, .0020), (.0435, -.0024, .0008, .0004, .0006)]),
    ala=dict(spalla=(.026, .016, .044), gomito=(.080, .021, .016), polso=(.136, .021, .050), punta=(.170, .018, .034), primarie=10, dita=5, ditaQuanto=.30, ventaglio=(20, 74), lunghe=(.093, .124, .132, .122, .106), larga=.024, secondarie=10, corte=.098, copre=.066, patagio=.023, spesso=.008, passo=.0115,
        chiusa=dict(linea=[(.018, .015, .056, .012, .013), (.0225, .010, .035, .017, .023), (.0230, .006, .000, .017, .0265), (.0190, .004, -.040, .0145, .0235), (.0135, .003, -.080, .0090, .0150), (.0080, .002, -.108, .0032, .0055)], punte=.080, quante=5)),
    coda=dict(radice=(0, .005, -.064), quante=12, apre=16, stretta=.008, lunghe=(.112, .112, .110, .106, .100), larga=.021), zampa=dict(anca=(.0165, -.018, -.006), garretto=(.018, -.050, -.016), piede=(.019, -.086, -.003), grossa=.0115, tarso=.0026, dita=(.019, .025, .019, .018), artiglio=.009))

# ───────── Civetta capogrosso: testa enorme e tonda, disco del viso bianco orlato di scuro, occhi gialli, piedi piumati
def col_civetta(u, parte, d):
    bruno = lin('#6d5745'); bianco = lin('#ece6d9'); scuro = lin('#33271f'); rosso = lin('#94755a')
    if parte in ('sopra', 'sotto'): return base(d, lin('#cdbf8a')) * (1 + .3 * (rumore(d['s'] * 10, d['t'] * 5) - .5) - .25 * liscio(.7, 1, d['s']))[..., None]
    if parte == 'corpo':
        z, a = d['z'], d['a']; x, y = np.abs(d['x']), d['y']; f = .06 * (rumore(z * 500, a * 12) - .5); sotto = liscio(.44, .58, a + f) * liscio(.098, .088, z); c = penna_tinta(mescola(base(d, bruno), bianco, sotto), d['s'], d['t'], d['n'], .8); testa = liscio(.066, .076, z)
        c = mescola(c, bianco, (1 - sotto) * np.clip(1.3 * goccia(d, .72, .13, .30 + .1 * testa), 0, 1) * (.92 - .30 * testa)); c = mescola(c, rosso, sotto * liscio(.62, .30, np.abs(d['t'])) * liscio(.30, .75, d['s']) * .62); viso = liscio(.1080, .1105, z); orlo = np.exp(-((z - .1070) / .0024) ** 2) * (.55 + .45 * (rumore(a * 60, z * 900) > .4)); c = mescola(c, scuro, .92 * orlo)
        zo, ao = u.S['occhio'][:2]; p, _ = u.punto(zo, ao); ox, oy = x - p[0], y - p[1]; l = np.hypot(ox, oy); an = np.arctan2(oy, ox); raggi = .88 + .20 * rumore(an * 16, l * 500); disco = bianco * raggi[..., None]; disco = mescola(disco, bruno, .35 * liscio(.010, .020, l) * (oy < .006)); disco = mescola(disco, scuro, .85 * np.exp(-((x - .0070) / .0040) ** 2 - ((oy - .002) / .0075) ** 2)); disco = mescola(disco, scuro, .75 * np.exp(-((l - .0080) / .0013) ** 2)); return mescola(c, disco, viso)
    if parte in ('copritrici', 'chiusa'): sotto = d.get('sotto', False); c = penna_tinta(base(d, bianco * .8 if sotto else bruno), d['s'], d['t'], d['n'], .8); return mescola(c, bruno if sotto else bianco, np.clip(1.2 * goccia(d, .72, .15, .36), 0, 1) * (.5 if sotto else .85 * liscio(.05, .3, caso(d['n'], d['n'] * 0 + 9))))
    if parte == 'coscia': return penna_tinta(base(d, bianco), d['s'], d['t'], d['n'], .5, stelo=0)
    c = lunga(base(d, lin('#9a8a76') if d['sotto'] else lin('#5b4839')), d, .8); fasce = np.exp(-(((d['s'] * (4.2 if parte != 'timoniera' else 4.6) + .25) % 1 - .5) / .13) ** 2) * liscio(.18, .36, np.abs(d['t'])) * liscio(.98, .90, np.abs(d['t'])); return mescola(c, bianco, .9 * fasce)
SPECIE['civettaCapogrosso'] = dict(colore=col_civetta, arruffa=lambda z, a: .30, ruvido=.95, scala=.19, iride=(.93, .60, .045), palpebra=(.02, .018, .016), pelle=(.42, .37, .24), artigli=(.02, .018, .017), punta=.72, lungoPelo=.007, peloCosce=.8, brina=0,
    corpo=[(-.062, .004, .008, .007, .008), (-.052, .002, .020, .016, .019), (-.030, .000, .033, .028, .032), (.000, -.002, .0410, .0370, .0400), (.028, .000, .0420, .0385, .0410), (.050, .005, .0395, .0370, .0390), (.066, .011, .0385, .0360, .0375), (.084, .017, .0435, .0400, .0405), (.100, .020, .0440, .0400, .0385), (.112, .020, .0395, .0365, .0345), (.1195, .019, .0300, .0285, .0270), (.1222, .0185, .0150, .0145, .0140), (.1230, .0182, .0010, .0010, .0010)],
    passo=[(-.062, .0095), (0, .0095), (.05, .0085), (.08, .0062), (.10, .0048), (.12, .0036)], collo=(.007, .054), testa=(.016, .074), occhio=(.1208, .455, .0074), sguardo=(.26, .02, .965), fitto=11,
    becco=dict(da=(0, .0130, .1205), giu=62, sopra=[(0, .0024, .0034, .0036, .0026), (.0045, .0026, .0030, .0034, .0024), (.0090, .0012, .0018, .0024, .0016), (.0125, -.0016, .0004, .0005, .0004)], sotto=[(0, -.0010, .0028, .0008, .0018), (.0045, -.0010, .0022, .0006, .0014), (.0085, -.0010, .0006, .0003, .0005)]),
    ala=dict(spalla=(.028, .014, .036), gomito=(.076, .020, .014), polso=(.130, .020, .042), punta=(.166, .017, .030), primarie=10, dita=3, ditaQuanto=.16, ventaglio=(26, 74), lunghe=(.122, .148, .150, .136, .116), larga=.029, secondarie=11, corte=.104, copre=.070, patagio=.024, spesso=.010, passo=.0125,
        chiusa=dict(linea=[(.024, .012, .046, .015, .016), (.029, .008, .028, .018, .026), (.0295, .004, .000, .018, .030), (.0250, .003, -.030, .015, .026), (.0175, .003, -.062, .009, .016), (.0110, .003, -.086, .0035, .006)], punte=.072, quante=5)),
    coda=dict(radice=(0, .003, -.050), quante=12, apre=12, stretta=.008, lunghe=(.072, .072, .070, .067), larga=.023), zampa=dict(anca=(.0170, -.021, -.002), garretto=(.0180, -.040, -.012), piede=(.0190, -.0660, .002), grossa=.0140, tarso=.0036, calze=True, piumato=True, ditaGrosse=1.45, dita=(.0160, .0190, .0160, .0120), artiglio=.0095))
