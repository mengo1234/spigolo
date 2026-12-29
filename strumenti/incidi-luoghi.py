"""Fa i suoni dei luoghi (src/luoghi.js): cresta, bosco, conca, paese, stube, stazione, e i segni che li abitano. Tutto originale, fatto di conti.

python strumenti/incidi-luoghi.py [cartella]      serve numpy e ffmpeg
Il brusio della stube e del paese viene dalle voci sintetiche già nel gioco (tavoli e banco, Supertonic), sovrapposte e in parte rovesciate: non si
riconosce una parola. Le voci della storia non ci sono. I fondi girano in tondo senza giunta. Scrive anche src/luoghi-tagli.json.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

QUI = Path(__file__).resolve().parents[1]
R = 24000
caso = np.random.default_rng(2612)
TAU = 2 * np.pi


def tempo(s):
    return np.arange(int(s * R)) / R


def rumore(n, forma):
    """Rumore in tondo con lo spettro che vuoi: forma(f) dà l'ampiezza a ogni frequenza."""
    f = np.fft.rfftfreq(n, 1 / R)
    y = np.fft.irfft(np.fft.rfft(caso.normal(size=n)) * forma(np.maximum(f, 1)), n)
    return y / np.sqrt((y**2).mean())


def banda(a, z, ripido=2):
    return lambda f: 1 / np.sqrt(1 + (a / f)**(2 * ripido)) / np.sqrt(1 + (f / z)**(2 * ripido))


def mosso(n, passo, giu=0., su=1.):
    """Un numero morbido e irregolare, in tondo, che cambia ogni `passo` secondi circa."""
    y = rumore(n, lambda f: np.exp(-(f * passo)**2))
    y = np.clip(.5 + y / 3.2, 0, 1)
    return giu + (su - giu) * y * y * (3 - 2 * y)


def posa(d, y, da):
    np.add.at(d, (int(da * R) + np.arange(len(y))) % len(d), y)


def filtra(y, forma):
    n = 1 << int(np.ceil(np.log2(len(y) + R // 4)))
    return np.fft.irfft(np.fft.rfft(y, n) * forma(np.maximum(np.fft.rfftfreq(n, 1 / R), 1)), n)[:len(y)]


def sala(d, secondi, quanto, scuro, attesa=.008):
    n = int(secondi * R)
    t = np.arange(n) / R
    h = filtra(caso.normal(size=n) * np.exp(-6.9 * t / secondi), lambda f: 1 / (1 + (f / scuro)**2))
    h[:int(attesa * R)] = 0
    L = np.zeros(len(d))
    np.add.at(L, np.arange(n) % len(d), h / np.sqrt((h**2).sum()))
    return d + quanto * np.fft.irfft(np.fft.rfft(d) * np.fft.rfft(L), len(d))


def due(f):
    return np.stack([f(), f()])


# ───────── i fondi, a due orecchie
def cresta():
    """In cresta l'aria non ha niente davanti: raffiche larghe, un ronzio basso, e il filo della roccia che fischia piano."""
    n = 28 * R
    onda = mosso(n, 5.5, .22, 1)  # la raffica è una sola, le orecchie la sentono ognuna a modo suo

    def orecchio():
        m = onda * mosso(n, 1.1, .7, 1.15)
        y = .9 * rumore(n, banda(45, 190, 1)) * m + .55 * rumore(n, banda(180, 620, 1)) * m**1.5 + .13 * rumore(n, banda(700, 2600, 1)) * m**2.4
        for f0, largo, v in ((610, 90, .15), (985, 150, .10), (1480, 190, .05)):  # il fischio: rumore strettissimo che sale e scende con la raffica
            fase = TAU * np.cumsum(f0 - largo / 2 + largo * m + 14 * (mosso(n, .5) - .5)) / R
            fase *= np.round(fase[-1] / TAU) * TAU / fase[-1]
            a, b = (rumore(n, lambda f: np.exp(-(f / 9)**2)) for _ in range(2))
            y += v * (a * np.cos(fase) + b * np.sin(fase)) * np.clip(m - .5, 0, 1)**1.6 * 2
        return y
    return due(orecchio), .06


def bosco():
    """Fra gli abeti il vento sta in alto: un respiro lungo e scuro, e ogni tanto un ago o un granello che cade."""
    n = 30 * R
    onda = mosso(n, 6.5, .12, 1)

    def orecchio():
        m = onda * mosso(n, 1.8, .6, 1.2)
        y = .75 * rumore(n, banda(260, 900, 1)) * m + .30 * rumore(n, banda(900, 2600, 1)) * m**1.7 + .2 * rumore(n, banda(50, 140)) * (.5 + .5 * m)
        for _ in range(46):  # granelli sulla neve e sulla corteccia
            t = tempo(.03)
            g = caso.normal(size=len(t)) * np.exp(-t * caso.uniform(180, 420))
            posa(y, filtra(g, banda(caso.uniform(1500, 3000), 7000)) * caso.uniform(.12, .55), caso.uniform(0, 30))
        return y
    return due(orecchio), .032


def conca():
    """La conca è riparata: quasi niente, un torrente sotto la neve e l'aria che gira lontana."""
    n = 30 * R
    lontano = mosso(n, 8, .55, 1)

    def orecchio():
        y = .22 * rumore(n, banda(60, 230, 1)) * lontano + .10 * rumore(n, banda(350, 1300, 1)) * mosso(n, 3, .7, 1)
        for _ in range(420):  # l'acqua: bolle, ognuna una nota brevissima che sale
            f, k = 380 * 2 ** caso.uniform(0, 2), caso.uniform(28, 70)
            t = tempo(min(.16, 5 / k))
            posa(y, np.sin(TAU * (f * t + f * .9 * t**2)) * np.exp(-t * k) * np.minimum(1, t / .002) * caso.uniform(.03, .22) * (420 / f)**.5, caso.uniform(0, 30))
        return y
    d = due(orecchio)
    return np.stack([sala(x, 1.6, .45, 2600) for x in d]), .018


def voci():
    """Pezzi di voci dei tavoli, dal pacchetto del gioco."""
    J = json.loads((QUI / 'src/battute-incise.json').read_text('utf8'))['frasi']
    tagli = [q for L in J.values() for q in L if q[0].split('-')[0] in ('tavolo', 'banco', 'allegri26') and q[2] > .9]
    tagli = [tagli[i] for i in caso.permutation(len(tagli))[:170]]
    dischi, out = {}, []
    for nome, da, dura in tagli:
        if nome not in dischi:
            r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(QUI / f'public/voci/{nome}.ogg'), '-ac', '1', '-ar', str(R), '-f', 'f32le', 'pipe:1'], capture_output=True, check=True)
            dischi[nome] = np.frombuffer(r.stdout, '<f4')
        y = dischi[nome][int(da * R):int((da + dura) * R)].copy()
        if len(y) > R // 2:
            out.append(y / (np.sqrt((y**2).mean()) + 1e-9))
    return out


def brusio(n, quante, vicine=0):
    P = VOCI
    d = np.zeros((2, n))
    for _ in range(quante):  # ogni persona parla a tratti, da un posto suo
        lato, lontana = caso.uniform(-1, 1), caso.uniform(.35, 1)
        t = caso.uniform(0, n / R)
        for _ in range(3):
            y = P[caso.integers(len(P))]
            y = y[::-1] if caso.random() < .7 else y
            m = int(len(y) / 2 ** caso.uniform(-.12, .1))
            y = np.interp(np.linspace(0, len(y) - 1, m), np.arange(len(y)), y)
            y = filtra(y, banda(170, 900 + 1500 * lontana, 1)) * lontana * np.minimum(1, np.minimum(np.arange(m), np.arange(m)[::-1]) / 900)
            for c, g in enumerate((np.cos((lato + 1) * np.pi / 4), np.sin((lato + 1) * np.pi / 4))):
                posa(d[c], y * g, t)
            t += m / R + caso.uniform(.4, 5)
    return d


def fuoco(n, quanti, forte=1.):
    """La stufa: scoppi secchi a grappoli e un soffio basso."""
    y = .10 * rumore(n, banda(60, 300, 1)) * mosso(n, .7, .5, 1)
    for _ in range(quanti):
        dove = caso.uniform(0, n / R)
        for _ in range(caso.integers(1, 7)):
            t = tempo(.05)
            f = caso.uniform(900, 4200)
            c = (caso.normal(size=len(t)) * np.exp(-t * caso.uniform(250, 900)) + .7 * np.sin(TAU * f * t) * np.exp(-t * 260)) * caso.random()**2.2 * 2.6
            posa(y, c, dove)
            dove += caso.exponential(.09)
    return y * forte


def coccio(alto):
    """Un piatto, un bicchiere, una posata: modi non armonici."""
    t = tempo(.5)
    y = sum(v * np.sin(TAU * alto * k * t + caso.uniform(0, 6)) * np.exp(-t * s) for k, v, s in ((1, 1, 14), (2.32, .6, 20), (4.1, .35, 34), (6.3, .15, 50)) if alto * k < 11000)
    return y * np.minimum(1, t / .0008)


def stube():
    """Dentro il rifugio: gente ai tavoli, la stufa, i piatti, una stanza di legno piccola."""
    n = 30 * R
    d = brusio(n, 26) * .30
    for c in range(2):
        d[c] += fuoco(n, 24, .42) * (1.1 if c else .55)
    for _ in range(34):
        y, p = coccio(caso.choice([1250, 1700, 2300, 3100]) * caso.uniform(.9, 1.1)) * caso.random()**1.6 * .5, caso.random()
        dove = caso.uniform(0, 30)
        for q in range(caso.integers(1, 4)):
            for c, g in enumerate((1 - p, p)):
                posa(d[c], y * g * caso.uniform(.4, 1), dove)
            dove += caso.uniform(.07, .3)
    for _ in range(9):  # una sedia, un passo sulle assi
        t = tempo(.22)
        y = (np.sin(TAU * caso.uniform(75, 120) * t) + .4 * caso.normal(size=len(t))) * np.exp(-t * 32)
        for c in range(2):
            posa(d[c], filtra(y, banda(50, 420)) * caso.uniform(.3, .8), caso.uniform(0, 30))
    return np.stack([sala(x, .55, .5, 3200, .006) for x in d]), .06


def paese():
    """Giù in paese: la fontana, qualcuno che parla lontano, il fondo della valle."""
    n = 30 * R
    b = brusio(n, 9) * .42
    out = []
    for c in range(2):
        y = .26 * rumore(n, banda(45, 170, 1)) * mosso(n, 6, .6, 1) + .10 * rumore(n, banda(250, 900, 1)) * mosso(n, 4, .5, 1)
        for _ in range(1500):  # il getto della fontana nella vasca
            f, k = caso.uniform(600, 3400), caso.uniform(50, 140)
            t = tempo(.09)
            posa(y, np.sin(TAU * (f * t + f * 1.4 * t**2)) * np.exp(-t * k) * np.minimum(1, t / .001) * caso.uniform(.05, .3) * (.6 if c else 1), caso.uniform(0, 30))
        out.append(sala(y + sala(b[c], 1.1, .9, 1400, .03), .7, .3, 2400, .02))
    return np.stack(out), .036


def stazione():
    """La stazione di un impianto: il motore, il riduttore che canta e le ruote di gomma che spingono una morsa dopo l'altra."""
    n = 12 * R
    t = np.arange(n) / R
    y = sum(v * np.sin(TAU * f * t + p) for f, v, p in ((50, .5, 0), (100, .7, 1), (150, .25, 2), (200, .3, .5), (300, .16, 1.2), (412, .10, .3), (824, .05, 2)))
    y *= 1 + .08 * np.sin(TAU * 3 * t / 1) + .05 * np.sin(TAU * 7.25 * t)
    y += .55 * rumore(n, banda(180, 900, 1)) * (1 + .35 * np.sin(TAU * 12.5 * t)) + .16 * rumore(n, banda(1200, 3200, 1))
    for k in range(4):  # ogni tre secondi passa una morsa: clac-clac e la gomma che striscia
        for q, v in ((0, 1), (.11, .8), (.24, .55)):
            s = tempo(.2)
            posa(y, v * (2.2 * filtra(caso.normal(size=len(s)), banda(500, 2400)) * np.exp(-s * 45) + 1.4 * np.sin(TAU * 142 * s) * np.exp(-s * 30)), k * 3 + .4 + q)
        s = tempo(.9)
        posa(y, .5 * filtra(caso.normal(size=len(s)), banda(700, 1900)) * np.sin(np.pi * s / .9)**2, k * 3 + .5)
    return np.stack([sala(y, .8, .35, 2200, .012)]), .06


# ───────── i segni: pochi, e ognuno in più versioni
def nota(punti, armoniche=((1, 1.),), trillo=(0, 0)):
    """Una voce d'uccello: frequenza e forza per punti (secondi, Hz, forza)."""
    q = np.array(punti, float)
    t = tempo(q[-1, 0] + .01)
    u = np.interp(t, q[:, 0], q[:, 0])
    f = np.interp(u, q[:, 0], q[:, 1]) + trillo[1] * np.sin(TAU * trillo[0] * t)
    a = np.interp(u, q[:, 0], q[:, 2])
    a = np.convolve(a, np.ones(40) / 40, 'same')
    fase = TAU * np.cumsum(f) / R
    return a * sum(v * np.sin(k * fase) for k, v in armoniche)


def fila(pezzi, dura):
    d = np.zeros(int(dura * R))
    for da, y in pezzi:
        i = int(da * R)
        y = y[:len(d) - i]
        d[i:i + len(y)] += y
    return d


def cincia():
    """La cincia mora: due o tre note alte, limpide, ripetute in fretta."""
    a, b, passo, n = caso.uniform(5600, 6300), caso.uniform(4300, 4800), caso.uniform(.25, .31), caso.integers(4, 7)
    P = []
    for i in range(n):
        v = caso.uniform(.75, 1)
        P += [(i * passo, nota([(0, a * 1.03, 0), (.008, a, v), (.07, a * .985, v * .8), (.085, a * .97, 0)])), (i * passo + .115, nota([(0, b * 1.04, 0), (.01, b, v * .9), (.08, b * .97, v * .6), (.1, b * .95, 0)]))]
    return fila(P, n * passo + .2)


def ciuffolotto():
    """Il ciuffolotto: un fischio solo, basso e malinconico."""
    f = caso.uniform(2150, 2500)
    P = [(0, nota([(0, f * 1.05, 0), (.04, f * 1.02, .9), (.24, f * .9, .8), (.34, f * .86, 0)], ((1, 1), (2, .05))))]
    if caso.random() < .5:
        P.append((.9, P[0][1] * .7))
    return fila(P, 1.4)


def picchio():
    """Il picchio sul tronco secco: una raffica che accelera e si spegne."""
    P, t, passo = [], .02, caso.uniform(.058, .068)
    cassa = caso.uniform(.9, 1.12)
    n = caso.integers(13, 19)
    for i in range(n):
        s = tempo(.09)
        c = sum(v * np.sin(TAU * f * cassa * s) * np.exp(-s * k) for f, v, k in ((610, 1, 60), (1080, .8, 85), (1730, .5, 120))) + .5 * caso.normal(size=len(s)) * np.exp(-s * 420)
        P.append((t, c * np.minimum(1, s / .0006) * (1 - .55 * (i / n)**2) * caso.uniform(.9, 1.05)))
        t += passo * (1 - .28 * i / n)
    return fila(P, t + .12)


def corvo():
    """Il corvo imperiale: due «crroc» profondi."""
    P = []
    for i in range(caso.integers(2, 4)):
        d = caso.uniform(.2, .27)
        t = tempo(d)
        f = caso.uniform(148, 172) * (1 + .12 * np.sin(np.pi * t / d))
        fase = np.cumsum(f * (1 + .06 * caso.normal(size=len(t)).cumsum() / 60)) / R
        gola = 2 * (fase % 1) - 1
        y = sum(v * filtra(gola + .25 * caso.normal(size=len(t)), lambda q, a=a, l=l: np.exp(-((q - a) / l)**2)) for a, l, v in ((720, 170, 1), (1250, 210, .9), (2400, 420, .35)))
        P.append((i * caso.uniform(.42, .5), y * np.sin(np.pi * t / d)**.6 * (1 + .5 * np.sign(np.sin(TAU * 34 * t)))))
    return fila(P, 1.8)


def gracchio():
    """Il gracchio alpino: un trillo liquido che scende."""
    P = []
    for i in range(caso.integers(1, 4)):
        f, d = caso.uniform(2700, 3300), caso.uniform(.2, .32)
        P.append((i * .42, nota([(0, f, 0), (.02, f * 1.22, 1), (d * .5, f, .9), (d, f * .62, 0)], ((1, 1), (2, .22), (3, .06)), (caso.uniform(38, 52), 260))))
    return fila(P, 1.6)


def civetta():
    """La civetta nana, di notte: un fischio tondo ogni due secondi."""
    f = caso.uniform(1330, 1450)
    return fila([(i * 1.75, nota([(0, f * .97, 0), (.05, f, .9), (.2, f * 1.005, .8), (.27, f * .99, 0)], ((1, 1), (2, .03))) * v) for i, v in enumerate((.8, 1, .9))], 4.)


def ramo():
    """Un tronco che scricchiola nel freddo: attacca e stacca, sempre più lento."""
    d = np.zeros(int(1.5 * R))
    t, passo = .03, caso.uniform(.012, .02)
    f = caso.uniform(320, 520)
    while t < caso.uniform(.7, 1.2):
        s = tempo(.05)
        y = sum(v * np.sin(TAU * f * k * s) * np.exp(-s * q) for k, v, q in ((1, 1, 90), (2.3, .6, 130), (3.9, .4, 190)))
        i = int(t * R)
        d[i:i + len(y)] += y * caso.uniform(.3, 1) * np.sin(np.pi * min(1, t / 1.2))
        passo *= caso.uniform(.97, 1.12)
        f *= caso.uniform(.985, 1.01)
        t += passo
    return d


def scarico():
    """Un ramo si scarica: la neve scivola, il tonfo morbido, poi la polvere che ricade."""
    d = np.zeros(int(2.6 * R))
    s = tempo(.55)
    posa(d, .45 * filtra(caso.normal(size=len(s)), banda(500, 2600, 1)) * (s / .55)**2, 0)
    s = tempo(.5)
    posa(d, (2.4 * filtra(caso.normal(size=len(s)), banda(50, 260, 1)) + .8 * np.sin(TAU * (74 * s - 22 * s**2))) * np.exp(-s * 13) * np.minimum(1, s / .012), .52)
    s = tempo(1.9)
    posa(d, .33 * filtra(caso.normal(size=len(s)), banda(1400, 6000, 1)) * np.exp(-s * 2.6) * np.minimum(1, s / .05) * (.5 + .5 * np.interp(s, np.arange(0, 2, .05), caso.random(40))), .55)
    return d * np.minimum(1, (len(d) - np.arange(len(d))) / 4000)


def cane():
    """Un cane lontano, in paese."""
    P, t = [], 0
    for _ in range(caso.integers(2, 5)):
        d = caso.uniform(.11, .16)
        s = tempo(d)
        f = caso.uniform(330, 390) * (1 + .5 * np.sin(np.pi * s / d))
        g = 2 * ((np.cumsum(f) / R) % 1) - 1
        y = sum(v * filtra(g + .35 * caso.normal(size=len(s)), lambda q, a=a, l=l: np.exp(-((q - a) / l)**2)) for a, l, v in ((640, 200, 1), (1300, 260, .8), (2500, 500, .25)))
        P.append((t, y * np.sin(np.pi * s / d)**.5))
        t += caso.uniform(.3, .62)
    return fila(P, 2.4)


def campana():
    """Il rintocco del campanile: la nota che senti, l'ottava sotto, la terza minore delle campane vere, e ogni modo che batte piano."""
    t = tempo(7.5)
    f = 311.
    y = np.zeros(len(t))
    for k, v, s in ((.5, .55, .42), (1, .8, .75), (1.19, .75, .95), (1.5, .35, 1.4), (2, 1, 1.5), (2.51, .35, 2.4), (3.01, .3, 3), (4.17, .22, 4.5), (5.43, .14, 6.5), (6.8, .08, 9)):
        for q in (-1, 1):
            y += .5 * v * np.sin(TAU * f * k * (1 + q * caso.uniform(.0004, .0011)) * t + caso.uniform(0, 6)) * np.exp(-t * s)
    y += .5 * filtra(caso.normal(size=len(t)), banda(900, 4000)) * np.exp(-t * 60)
    return y * np.minimum(1, t / .003) * np.minimum(1, (7.5 - t) / .8)


def telo():
    """Una bandiera o un nastro che sbatte in cresta."""
    P, t = [], .02
    for _ in range(caso.integers(5, 10)):
        s = tempo(.09)
        P.append((t, filtra(caso.normal(size=len(s)), banda(220, caso.uniform(900, 2200), 1)) * np.exp(-s * caso.uniform(38, 70)) * np.minimum(1, s / .004) * caso.uniform(.4, 1)))
        t += caso.uniform(.06, .2)
    return fila(P, 1.9)


def cavo():
    """La fune che canta quando tira vento: si tende, vibra e scivola giù."""
    t = tempo(2.6)
    f = caso.uniform(170, 210) * (1 + .5 * np.exp(-t * 5))
    fase = TAU * np.cumsum(f) / R
    return sum(v * np.sin(k * fase) * np.exp(-t * s) for k, v, s in ((1, .5, 1.8), (2.02, .5, 2.2), (3.05, .4, 2.8), (5.1, .3, 3.6), (8.2, .18, 5))) * np.minimum(1, t / .02) * np.minimum(1, (2.6 - t) / .4)


def cigolio(dura, f0, f1, forza):
    """Un cardine: attacca e stacca duecento volte al secondo, con le risonanze del legno."""
    t = tempo(dura)
    f = np.interp(t / dura, [0, .4, 1], [f0, f1, f0 * .85]) * (1 + .05 * np.interp(t, np.arange(0, dura + .05, .05), caso.normal(size=int(dura / .05) + 2)))
    g = 2 * ((np.cumsum(f) / R) % 1) - 1
    y = sum(v * filtra(g, lambda q, a=a, l=l: np.exp(-((q - a) / l)**2)) for a, l, v in ((520, 90, .7), (940, 120, 1), (1650, 180, .7), (2700, 260, .35)))
    return forza * y * np.sin(np.pi * t / dura)**.7


def ferro(f, forza):
    s = tempo(.12)
    return forza * (sum(v * np.sin(TAU * f * k * s) * np.exp(-s * q) for k, v, q in ((1, 1, 55), (2.7, .7, 80), (4.4, .35, 120)) if f * k < 11000) + .8 * caso.normal(size=len(s)) * np.exp(-s * 300))


def porta_apre():
    """La maniglia, lo scatto, il cardine, e l'aria che entra."""
    s = tempo(.8)
    aria = filtra(caso.normal(size=len(s)), banda(90, 700, 1)) * np.sin(np.pi * s / .8)**1.5
    return fila([(.02, ferro(1450, .5)), (.13, ferro(900, .85)), (.17, .9 * filtra(caso.normal(size=int(.12 * R)), banda(80, 500)) * np.exp(-tempo(.12) * 35)), (.24, cigolio(.62, 105, 165, .28)), (.22, .55 * aria)], 1.15)


def porta_chiude():
    """L'anta di legno pesante che torna nel telaio."""
    s = tempo(.4)
    tonfo = (1.5 * np.sin(TAU * (92 * s - 40 * s**2)) + .8 * np.sin(TAU * 178 * s) + 1.3 * filtra(caso.normal(size=len(s)), banda(70, 900, 1))) * np.exp(-s * 17) * np.minimum(1, s / .0015)
    return fila([(.0, cigolio(.38, 150, 105, .16)), (.36, tonfo), (.375, ferro(1050, .55)), (.44, ferro(820, .3)), (.40, .25 * coccio(2400))], 1.)


FONDI = {'cresta': cresta, 'bosco': bosco, 'conca': conca, 'paese': paese, 'stube': stube, 'stazione': stazione}
SEGNI = [('cincia', cincia, 5), ('ciuffolotto', ciuffolotto, 3), ('picchio', picchio, 3), ('corvo', corvo, 3), ('gracchio', gracchio, 4), ('civetta', civetta, 2), ('ramo', ramo, 4), ('scarico', scarico, 3), ('cane', cane, 3),
         ('campana', campana, 1), ('telo', telo, 4), ('cavo', cavo, 2), ('porta_apre', porta_apre, 1), ('porta_chiude', porta_chiude, 1)]


def scrivi(dove, nome, d, k):
    """d: canali per campioni."""
    for est, codec, q in (('ogg', 'libopus', k), ('m4a', 'aac', round(k * 1.35))):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', str(len(d)), '-i', 'pipe:0', '-c:a', codec, '-b:a', f'{q}k', '-metadata', 'comment=Spigolo - suoni originali, sintesi', str(dove / f'luoghi26-{nome}.{est}')],
                       input=d.T.astype('<f4').tobytes(), check=True)


if __name__ == '__main__':
    dove = Path(sys.argv[1]) if len(sys.argv) > 1 else QUI / 'public/voci'
    dove.mkdir(parents=True, exist_ok=True)
    dB = lambda x: 20 * np.log10(x + 1e-9)
    VOCI = voci()
    dura = {}
    for nome, fai in FONDI.items():
        d, forza = fai()
        d = d - d.mean(1, keepdims=True)
        d *= forza / np.sqrt((d**2).mean())
        d = .8 * np.tanh(d / .8)
        dura[nome] = d.shape[1] / R
        # AAC aggiunge un attimo di silenzio in testa e in coda: si ripete l'inizio, e il gioco gira dentro
        testa = int(.25 * R)
        scrivi(dove, nome, np.concatenate([d[:, -testa:], d, d[:, :testa]], 1), 56 if len(d) == 2 else 40)
        print(nome, f'{dura[nome]:.1f} s, media {dB(np.sqrt((d**2).mean())):.1f}, picco {dB(abs(d).max()):.1f}, larghezza {1 - np.corrcoef(d)[0, 1] if len(d) == 2 else 0:.2f}', flush=True)
    tagli, tutto, da = {}, [], .1
    tutto.append(np.zeros(int(.1 * R)))
    for nome, fai, quanti in SEGNI:
        tagli[nome] = []
        for _ in range(quanti):
            y = fai()
            y = .5 * y / abs(y).max()
            y[:48] *= np.linspace(0, 1, 48)
            y[-240:] *= np.linspace(1, 0, 240)
            tagli[nome].append([round(da, 4), round(len(y) / R, 3)])
            tutto += [y, np.zeros(int(.15 * R))]
            da += len(y) / R + int(.15 * R) / R
    d = np.concatenate(tutto)
    scrivi(dove, 'segni', d[None], 48)
    (QUI / 'src/luoghi-tagli.json').write_text(json.dumps({'giri': dura, 'testa': .25, 'segni': tagli}, indent=0).replace('\n', ' ') + '\n', 'utf8')
    print('segni', f'{len(d) / R:.1f} s, {sum(map(len, tagli.values()))} pezzi')
