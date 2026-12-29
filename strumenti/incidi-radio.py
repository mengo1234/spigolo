"""Compone e incide la musica della radio della valle (src/radio.js): tre stazioni, tre generi, tre pezzi ciascuna. Tutto originale, fatto di conti: nessun campione, nessun brano esistente.

python strumenti/incidi-radio.py [cartella] [stazione]      serve numpy, scipy e ffmpeg
valle: swing con due chitarre, contrabbasso e clarinetto. notte: piano elettrico, basso profondo e campane, lento. garage: rock lento, chitarre distorte, organo e batteria.
Sono mono: escono da altoparlanti piccoli.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

QUI, R = Path(__file__).resolve().parents[1], 24000
TAU = 2 * np.pi
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tempo = lambda s: np.arange(int(s * R)) / R


def passa(y, tipo, f, ordine=2):
    return sosfilt(butter(ordine, f, tipo, fs=R, output='sos'), y)


class Brano:
    def __init__(self, bpm, battute, quarti=4, seme=1):
        self.q, self.quarti, self.caso = 60 / bpm, quarti, np.random.default_rng(seme)
        self.dura = battute * quarti * self.q
        self.piste = {}

    def metti(self, pista, y, quarto, forza=1.):
        d = self.piste.setdefault(pista, np.zeros(int((self.dura + 5) * R)))
        i = int((quarto * self.q + self.caso.normal(0, .0035)) * R)
        i = max(0, i)
        y = y[:len(d) - i]
        d[i:i + len(y)] += y * forza

    # ───── strumenti
    def corda(self, m, dura, dove=.2, tiene=.996, morbida=1):
        f = hz(m)
        N = R / f - .5
        k = int(N)
        x = np.zeros(int(dura * R))
        c = self.caso.uniform(-1, 1, k)
        for _ in range(morbida):
            c = .5 * (c + np.roll(c, 1))
        c -= np.roll(c, max(1, int(k * dove)))
        x[:min(k, len(x))] = c[:len(x)]
        fr, g = N - k, tiene ** (110 / f * .6 + .4)
        a = np.zeros(k + 3)  # ritardo frazionario lineare e media di due campioni, nello stesso anello
        a[0] = 1
        a[k] -= g * .5 * (1 - fr)
        a[k + 1] -= g * .5
        a[k + 2] -= g * .5 * fr
        y = lfilter([1], a, x)
        n = min(len(y), 500)
        y[-n:] *= np.linspace(1, 0, n)
        return y / (abs(y).max() + 1e-9)

    def clarinetto(self, m, dura, scivola=0.):
        t = tempo(dura + .05)
        vib = np.clip((t - .16) / .25, 0, 1) * .055 * np.sin(TAU * 5.4 * t + self.caso.uniform(0, 6))
        f = hz(m + vib - scivola * np.exp(-t / .035))
        fase = TAU * np.cumsum(f) / R
        a = np.minimum(1, t / .022) * np.minimum(1, np.maximum(0, dura + .03 - t) / .05) * (.82 + .18 * np.exp(-t / .12))
        y = sum(v * np.sin(k * fase) * a ** (.6 + k * .16) for k, v in ((1, 1), (2, .07), (3, .46), (4, .06), (5, .22), (7, .11), (9, .05)) if k * hz(m) < 10500)
        fiato = passa(self.caso.normal(size=len(t)), 'band', (1200, 4200)) * .035
        return (y + fiato * a) * .6

    def contrabbasso(self, m, dura):
        t = tempo(dura)
        y = self.corda(m, dura, .3, .992, 5)
        y = passa(y, 'low', 900) + .55 * np.sin(TAU * hz(m) * t) * np.exp(-t * 3.2)
        return y + .25 * passa(self.caso.normal(size=len(t)), 'band', (500, 1800)) * np.exp(-t * 90)

    def piano(self, m, dura, tocco=.6):
        """Piano elettrico: una lamina battuta, con la campanella che svanisce presto."""
        t = tempo(dura + .5)
        f = hz(m)
        y = np.sin(TAU * f * t + tocco * 1.7 * np.exp(-t * 2.6) * np.sin(TAU * f * t)) + .22 * tocco * np.sin(TAU * f * 7.02 * t) * np.exp(-t * 11) * (f * 7 < 11000)
        return y * np.exp(-t * (.9 + f / 900)) * np.minimum(1, t / .003) * np.minimum(1, np.maximum(0, dura + .45 - t) / .3)

    def tappeto(self, note, dura):
        t = tempo(dura + 1.2)
        y = 0
        for m in note:
            for q in (-.06, .05):
                f = hz(m + q)
                y = y + sum(np.sin(TAU * f * k * t + self.caso.uniform(0, 6)) / k ** 1.7 for k in range(1, 7) if f * k < 5000)
        return passa(y, 'low', 1100) * np.minimum(1, t / 1.1) * np.minimum(1, np.maximum(0, dura + 1.2 - t) / 1.2) / len(note)

    def campana(self, m, dura=3.):
        t = tempo(dura)
        f = hz(m)
        return sum(v * np.sin(TAU * f * k * t) * np.exp(-t * s) for k, v, s in ((1, 1, 1.6), (2.76, .35, 3.4), (5.4, .13, 7)) if f * k < 11000) * np.minimum(1, t / .002) * np.minimum(1, (dura - t) / .2)

    def cassa(self, forte=1., f0=52):
        t = tempo(.32)
        return forte * (np.sin(TAU * (f0 * t + 5.2 * (1 - np.exp(-t * 26)))) * np.exp(-t * 11) + .3 * self.caso.normal(size=len(t)) * np.exp(-t * 260))

    def rullante(self, molle=False):
        t = tempo(.26)
        r = passa(self.caso.normal(size=len(t)), 'band', (900, 8000))
        return (.25 if molle else .7) * np.sin(TAU * 188 * t) * np.exp(-t * 26) + r * np.exp(-t * (13 if molle else 17)) * (np.minimum(1, t / .03) if molle else 1)

    def piatto(self, aperto=0.):
        t = tempo(.05 + aperto)
        return passa(self.caso.normal(size=len(t)), 'high', 6200) * np.exp(-t * (75 if not aperto else 4 / aperto))

    def tom(self, f):
        t = tempo(.34)
        return np.sin(TAU * (f * t + 1.6 * (1 - np.exp(-t * 20)))) * np.exp(-t * 9) + .12 * self.caso.normal(size=len(t)) * np.exp(-t * 60)

    # ───── banco
    def stanza(self, y, secondi, quanto, scuro):
        n = int(secondi * R)
        t = np.arange(n) / R
        h = passa(self.caso.normal(size=n) * np.exp(-6.9 * t / secondi), 'low', scuro)
        h[:int(.009 * R)] = 0
        return y + quanto * fftconvolve(y, h / np.sqrt((h**2).sum()))[:len(y)]

    def chiudi(self, livelli, bus=lambda y: y):
        d = 0
        for k, y in self.piste.items():
            d = d + livelli[k] * y / (np.sqrt((y[abs(y) > 1e-5]**2).mean()) + 1e-9)
        d = bus(d)
        d = d[:int((self.dura + 2.2) * R)]
        d[-int(1.4 * R):] *= np.linspace(1, 0, int(1.4 * R))**2
        d *= .125 / np.sqrt((d**2).mean())
        return .78 * np.tanh(d / .78)


# ───── Radio Valle: swing. Accordi: (basso, note della chitarra)
ACC = {'Am': (45, (57, 60, 64, 66)), 'Dm': (38, (57, 62, 65, 71)), 'E7': (40, (56, 62, 64, 71)), 'C': (48, (55, 60, 64, 69)), 'G7': (43, (55, 59, 65, 71)), 'A7': (45, (55, 61, 64, 69)), 'F7': (41, (57, 60, 63, 69)), 'B7': (47, (57, 63, 66, 69)),
       'Gm': (43, (58, 62, 64, 70)), 'D7': (38, (57, 60, 66, 69)), 'Bb': (46, (58, 62, 65, 67)), 'Eb': (39, (58, 63, 67, 72)), 'Cm': (48, (57, 60, 63, 67)), 'F': (41, (57, 60, 62, 65)), 'C7': (48, (58, 60, 64, 67)), 'Bo': (47, (56, 59, 62, 65))}
# il motivo: (quarto, dura, grado). grado: 0 1 2 3 = note dell'accordo dal basso, con l'ottava a 4; b davanti = mezzo tono sotto, che risolve
FRASI = [
    ['0:.66:2 .66:.33:3 1:1:4 2.66:.33:b3 3:.9:3', '0:.6:2 1:.6:1 2:1.6:0', '0:.33:0 .66:.33:1 1:.33:2 1.66:.33:3 2:1.5:4', '.66:.33:4 1:.6:3 2:.6:2 3:.6:1'],
    ['0:1.5:4 1.66:.33:3 2:.6:2 2.66:.33:1 3:.9:2', '0:.6:b2 .66:1.8:2 3:.6:3', '1:.33:1 1.66:.33:2 2:.33:3 2.66:.33:4 3:.9:5', '0:2.6:4'],
    ['0:.33:4 .66:.33:3 1:.33:4 1.66:.33:2 2:.33:3 2.66:.33:1 3:.6:2', '0:1:0 2:.33:1 2.66:.33:2 3:.6:3', '0:.33:b1 .66:.33:1 1:.6:2 2:1.6:4', '0:.6:3 1:.6:2 2:1.7:0'],
]


def valle(k):
    giri = [('Am Am Dm Am B7 E7 Am E7', 'Dm Dm Am Am F7 F7 E7 E7'), ('Gm Cm D7 Gm Cm Gm D7 D7', 'Bb F Bb Bb Eb Cm D7 D7'), ('C A7 Dm G7 C A7 D7 G7', 'C7 C7 F F Bo C A7 G7')][k]
    A, B = (g.split() for g in giri)
    forma = ([A[-2:]] if False else []) + [A, A, B, A, A, B]
    batt = [a for s in forma for a in s]
    b = Brano([186, 164, 204][k], len(batt), seme=70 + k)
    c = b.caso
    for i, nome in enumerate(batt):
        basso, note = ACC[nome]
        poi = ACC[batt[(i + 1) % len(batt)]][0]
        q0 = i * 4
        if i == len(batt) - 1:  # la chiusa: due colpi e fine
            basso, note = ACC[A[0]]
            for q in (0, 1.66):
                for j, m in enumerate(note):
                    b.metti('pompa', b.corda(m, 1.4, .12, .99), q0 + q + j * .012, .8)
                b.metti('basso', b.contrabbasso(basso, 1.2), q0 + q)
            break
        for q, m in ((0, basso), (1, None), (2, basso + 7 if basso < 44 else basso - 5), (3, poi + c.choice([-1, 1, 2]))):
            if m is not None and (q != 3 or i % 2):
                b.metti('basso', b.contrabbasso(m, b.q * 1.25), q0 + q, 1 if q == 0 else .8)
        for q in range(4):  # la pompa: lungo e scuro, corto e secco
            secco = q % 2
            for j, m in enumerate(note):
                y = b.corda(m, .11 if secco else .2, .1, .97 if secco else .985)
                b.metti('pompa', y, q0 + q + j * (.010 if secco else .018), (1 if secco else .6) * c.uniform(.85, 1))
            if secco and c.random() < .3:
                for j, m in enumerate(note[1:]):
                    b.metti('pompa', b.corda(m, .07, .1, .96), q0 + q + .66, .35)
        for q in (1, 3):
            b.metti('spazzole', b.rullante(True), q0 + q, .8)
        for q in (0, 1, 1.66, 2, 3, 3.66):
            b.metti('spazzole', b.piatto(.05), q0 + q, .35)
        sez, solo = i // 8, i // 8 == [3, 4, 4][k]
        frase = FRASI[(k + (sez in (2, 5))) % 3][i % 4]
        chi = 'chitarra' if (k == 1) != (sez in (2, 4)) else 'clarino'
        P = [p.split(':') for p in frase.split()]
        if solo:  # il giro di assolo: ottavi sulle note dell'accordo, con le vicine di mezzo tono
            g = int(c.integers(1, 4))
            P = []
            for n in range(8):
                g = int(np.clip(g + c.choice([-1, 1, 1, -2, 2]), 0, 7))
                if c.random() > .16:
                    P.append((n // 2 + (.66 if n % 2 else 0), .32, ('b' if c.random() < .18 else '') + str(g)))
        for q, dura, g in P:
            q, dura, giu, g = float(q), float(dura), str(g).startswith('b'), int(str(g).lstrip('b'))
            m = note[g % 4] + 12 * (g // 4) + (12 if chi == 'chitarra' else 5 + 7) - giu
            if chi == 'clarino':
                b.metti('clarino', b.clarinetto(m, dura * b.q * .95, .8 if dura > .8 else .2), q0 + q, c.uniform(.8, 1))
            else:
                y = b.corda(m, max(.16, dura * b.q * 1.3), .09, .9975)
                b.metti('chitarra', y, q0 + q, c.uniform(.8, 1))
                if dura > 1.2:  # nota lunga: tremolo di plettro
                    for n in range(1, int(dura * 6)):
                        b.metti('chitarra', b.corda(m, .12, .09, .995), q0 + q + n / 6, .5)
    corpo = lambda y: passa(y, 'high', 70) + .5 * passa(y, 'band', (190, 420))
    return b.chiudi({'basso': .9, 'pompa': .62, 'spazzole': .13, 'clarino': .85, 'chitarra': .95}, lambda y: b.stanza(corpo(y), .5, .22, 3800))


# ───── Quota Notte: lento
def notte(k):
    bpm, quarti, giro, scala = [
        (74, 4, [(38, (57, 60, 64, 65)), (43, (57, 59, 62, 65)), (36, (55, 59, 62, 64)), (45, (55, 60, 62, 64))], (69, 72, 74, 76, 79, 81)),
        (66, 3, [(41, (56, 60, 63, 67)), (37, (56, 60, 63, 65)), (44, (55, 60, 63, 70)), (39, (55, 58, 61, 65))], (68, 72, 75, 77, 80, 82)),
        (84, 4, [(40, (55, 59, 62, 66)), (36, (55, 59, 62, 66)), (45, (55, 59, 60, 64)), (42, (57, 60, 64, 66))], (71, 74, 76, 78, 81, 83))][k]
    battute = [20, 24, 24][k]
    b = Brano(bpm, battute, quarti, 170 + k)
    c = b.caso
    motivo = [(int(c.integers(0, 6)), q) for q in ([0, 1.5, 2.5, 4.5, 6], [0, 2, 3.5, 5], [.5, 1.5, 3, 5.5, 6.5])[k]]
    for i in range(battute):
        basso, note = giro[i // (1 if k < 2 else 2) % 4]
        q0, L = i * quarti, quarti * b.q
        fine = i >= battute - 1
        b.metti('tappeto', b.tappeto(note[:3], L), q0, .6 if i < 4 else 1)
        for q, m in (((0, basso), (quarti - 1.5, basso + 12)) if not fine else ((0, giro[0][0]),)):
            t = tempo(b.q * (2.2 if q == 0 else .9))
            b.metti('basso', np.sin(TAU * hz(m) * t + .35 * np.sin(TAU * hz(m) * t)) * np.minimum(1, t / .012) * np.exp(-t * .9) * np.minimum(1, (t[-1] - t) / .12), q0 + q, 1 if q == 0 else .6)
        colpi = [(0, 1), (1.5, .55), (2.75, .4)] if quarti == 4 else [(0, 1), (1.5, .5)]
        for q, v in colpi[:1 if fine else 3]:
            for j, m in enumerate(note):
                b.metti('piano', b.piano(m, b.q * 1.5, .35 + .5 * v), q0 + q + j * c.uniform(.004, .03), v)
        if i >= 2 and not fine:
            if k == 1:
                b.metti('batteria', b.cassa(.6, 46), q0)
                for q in (1, 2):
                    b.metti('batteria', b.piatto(.12), q0 + q, .22)
            else:
                b.metti('batteria', b.cassa(.8, 46), q0)
                b.metti('batteria', b.cassa(.5, 46), q0 + 2.5)
                b.metti('batteria', b.rullante(True), q0 + 2, .5) if k == 2 else [b.metti('batteria', b.rullante(True), q0 + q, .32) for q in (1, 3)]
                for n in range(8):
                    b.metti('batteria', b.piatto(.03), q0 + n / 2 + (.09 if n % 2 else 0), .10 + .10 * (n % 4 == 2))
        if i % 2 == 0 and i >= 4 and i % 8 != 6 and not fine:  # il motivo torna, ogni volta con una nota spostata
            for n, (g, q) in enumerate(motivo):
                g = (g + (i // 8 if n == len(motivo) - 1 else 0)) % 6
                if q < 2 * quarti:
                    m = scala[g]
                    m = min((x for x in (m - 1, m, m + 1)), key=lambda x: min((x - y) % 12 for y in giro[(i + int(q >= quarti)) // (1 if k < 2 else 2) % 4][1]) + .4 * abs(x - m))
                    b.metti('campana', b.campana(m + (12 if k == 0 else 0), 2.6), q0 + q, c.uniform(.7, 1))
    n = len(b.piste['piano'])
    fruscio = passa(c.normal(size=n), 'band', (900, 5000)) * .05  # la puntina sul disco
    for i in c.integers(0, n - 200, int(n / R * 5)):
        fruscio[i:i + 60] += c.normal(size=60) * np.exp(-np.arange(60) / 9) * c.uniform(.2, 1.2)
    b.piste['fruscio'] = fruscio
    trem = 1 + .16 * np.sin(TAU * 4.1 * np.arange(n) / R)
    b.piste['piano'] = b.piste['piano'] * trem
    return b.chiudi({'tappeto': .42, 'basso': .85, 'piano': .75, 'batteria': .36, 'campana': .42, 'fruscio': .022}, lambda y: b.stanza(y, 2.1, .30, 2600))


# ───── Garage Giovo: rock d'officina, lento e pesante. Le chitarre stanno insieme PRIMA della distorsione: è così che ringhiano
def garage(k):
    bpm = [104, 92, 116][k]
    nota = {'E': 40, 'F': 41, 'G': 43, 'A': 45, 'Bb': 46, 'B': 47, 'C': 48, 'D': 50}
    # strofa e ritornello, un accordo a battuta; colpi della chitarra in sedicesimi: (quando, quanto dura)
    strofa, rit = [('E E G A E E D A', 'G D A E G D B B'), ('A A C D A A F G', 'F C G A F C E E'), ('D D F G D D C G', 'Bb F C D Bb F A A')][k]
    colpi = [[(0, 3), (3, 1), (6, 2), (10, 1), (11, 3)], [(0, 5), (6, 1), (8, 2), (11, 1), (14, 2)], [(0, 2), (2, 2), (5, 1), (8, 3), (12, 1), (14, 1)]][k]
    canto = [[(0, 12, 6), (6, 10, 2), (8, 7, 7), (16, 10, 4), (20, 12, 4), (24, 15, 7)], [(0, 7, 10), (10, 8, 2), (12, 7, 4), (16, 3, 8), (24, 5, 7)], [(0, 12, 3), (3, 14, 3), (6, 15, 9), (16, 14, 3), (19, 12, 3), (22, 10, 9)]][k]
    b = Brano(bpm, 1 + 8 * 3 + 1, seme=270 + k)
    for q in range(4):
        b.metti('batteria', passa(b.tom(900), 'high', 600), q, 1.2)
    S4 = b.q / 4

    def tenuta(m, dura):  # una corda che non cala: dentro la distorsione resta piena fino allo stacco
        y = b.corda(m, dura, .13, .9995, 1)
        n = min(len(y), int(.02 * R))
        y[-n:] *= np.linspace(1, 0, n)
        return y
    for i in range(8 * 3 + 1):
        q0, giro = 4 + i * 4, rit if 8 <= i < 16 else strofa
        fine, R0 = i == 24, nota[(giro if i < 24 else strofa).split()[i % 8]]
        r = R0 if R0 <= 47 else R0 - 12
        su = 8 <= i < 16
        if fine:
            for m in (r, r + 7, r + 12):
                b.metti('chitarre', tenuta(m, 2.6), q0)
            b.metti('basso', b.corda(r - 12 if r > 40 else r, 2.4, .2, .998, 3), q0)
            b.metti('batteria', b.cassa(1.3), q0)
            b.metti('batteria', b.piatto(1.8), q0, .8)
            break
        for s, d in ([(0, 8), (8, 7)] if su else colpi):  # ritornello: accordi larghi
            for m in (r, r + 7, r + 12):
                b.metti('chitarre', tenuta(m, d * S4 * .94), q0 + s / 4, .9)
            b.metti('basso', b.corda(r - 12 if r > 40 else r, d * S4, .2, .996, 3), q0 + s / 4)
        for q in ((0, 2.5) if i % 2 == 0 else (0, 1.75, 2.5)):
            b.metti('batteria', b.cassa(1.25, 48), q0 + q)
        for q in (1, 3):
            b.metti('batteria', b.rullante(), q0 + q, 1.15)
        for q in range(4 if su else 8):
            b.metti('batteria', b.piatto(.5 if su else .025), q0 + (q if su else q / 2), .4 if su else .3)
        if i % 8 == 7:
            for n in range(6):
                b.metti('batteria', b.tom([165, 165, 130, 130, 95, 80][n]), q0 + 2.5 + n / 4, 1.1)
        if i % 8 == 0:
            b.metti('batteria', b.piatto(1.6), q0, .7)
        t = tempo(4 * b.q)  # l'organo: file di flauti e l'altoparlante che gira
        for m in ((r + 12, r + 19, r + 24) if su else (r + 24,)):
            f = hz(m) * (1 + .0035 * np.sin(TAU * (6.4 if su else 1.1) * t))
            fase = TAU * np.cumsum(f) / R
            b.metti('organo', sum(v * np.sin(fase * h) for h, v in ((.5, .7), (1, 1), (1.5, .5), (2, .4), (4, .15))) * (1 + .25 * np.sin(TAU * (6.4 if su else 1.1) * t + 1)) * np.minimum(1, t / .02) * np.minimum(1, (t[-1] - t) / .03), q0, .9 if su else .5)
        if i % 2 == 0 and i >= 16 or (i % 8 in (4, 6) and i < 8):  # la solista: poche note, tenute, con la mano che trema
            for s, x, d in canto:
                if s >= 32:
                    continue
                n = int(d * S4 * R)
                t = np.arange(n) / R
                fr = hz(nota[strofa.split()[0]] - (12 if nota[strofa.split()[0]] > 47 else 0) + 12 + x + np.clip((t - .25) / .3, 0, 1) * .28 * np.sin(TAU * 5.6 * t) - 1.2 * np.exp(-t / .045))
                fase = TAU * np.cumsum(fr) / R
                y = np.tanh(3.2 * (np.sin(fase) + .5 * np.sin(2 * fase + .4) + .3 * np.sin(3 * fase))) * np.minimum(1, t / .006) * np.minimum(1, (n - np.arange(n)) / 500)
                b.metti('solista', passa(y, 'band', (320, 3200)), q0 + s / 4)
    z = b.piste['chitarre']
    z = np.tanh(9 * passa(z, 'high', 110) / np.quantile(abs(z), .999))
    b.piste['chitarre'] = passa(passa(z, 'low', 3300, 4), 'high', 85) + .5 * passa(z, 'band', (700, 1500))  # la cassa dell'amplificatore
    b.piste['basso'] = passa(np.tanh(2 * b.piste['basso'] / abs(b.piste['basso']).max()), 'low', 1100)
    e = b.piste['solista']
    n = int(b.q * .75 * R)
    e[n:] += .33 * e[:-n]  # l'eco a nastro
    return b.chiudi({'basso': .8, 'batteria': .95, 'chitarre': .72, 'organo': .3, 'solista': .55}, lambda y: b.stanza(y, .45, .14, 4500))


def sigle(chi):
    """Il segnale di stazione: tre secondi, col suono di casa."""
    b = Brano(120, 1, seme={'valle': 5, 'notte': 6, 'garage': 7, 'notizie': 8}[chi])
    if chi == 'valle':
        for n, m in enumerate((64, 69, 72, 76, 81)):
            b.metti('x', b.corda(m, 1.6, .1, .998), n * .33)
        b.metti('x', b.clarinetto(76, .8, 2), 2, .7)
    elif chi == 'notte':
        for n, m in enumerate((62, 69, 76)):
            b.metti('x', b.campana(m, 3), n * .75)
    elif chi == 'garage':
        for n, m in enumerate((40, 47, 52, 55, 59, 64)):
            b.metti('x', b.corda(m, 2, .1, .998), n * .07)
        b.metti('x', b.rullante(), 1.5, .5)
        b.metti('x', b.cassa(), 2)
    else:
        for n, m in enumerate((74, 74, 81)):
            b.metti('x', b.piano(m, .25 if n < 2 else 1.2, .9), n * .5)
    y = b.stanza(b.piste['x'], .7, .25, 4000)[:int(3 * R)]
    y[-12000:] *= np.linspace(1, 0, 12000)
    return y * .5 / abs(y).max()


if __name__ == '__main__':
    dove = Path(sys.argv[1]) if len(sys.argv) > 1 else QUI / 'public/voci'
    dove.mkdir(parents=True, exist_ok=True)

    def scrivi(nome, y):
        for est, codec, kb in (('ogg', 'libopus', 48), ('m4a', 'aac', 64)):
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', codec, '-b:a', f'{kb}k', '-metadata', 'comment=Spigolo - musica originale, sintesi', str(dove / f'radio26-{nome}.{est}')], input=y.astype('<f4').tobytes(), check=True)
        S = abs(np.fft.rfft(y * np.hanning(len(y))))**2
        f = np.fft.rfftfreq(len(y), 1 / R)
        print(f'{nome:12} {len(y) / R:5.1f} s  media {20 * np.log10(np.sqrt((y**2).mean())):.1f} picco {20 * np.log10(abs(y).max()):.1f}  centro {(S * f).sum() / S.sum():.0f} Hz', flush=True)
    for chi, fai in (('valle', valle), ('notte', notte), ('garage', garage)):
        if len(sys.argv) > 2 and sys.argv[2] != chi:
            continue
        for k in range(3):
            scrivi(f'{chi}-{k}', fai(k))
    if len(sys.argv) < 3:
        for chi in ('valle', 'notte', 'garage', 'notizie'):
            scrivi(f'sigla-{chi}', sigle(chi))
