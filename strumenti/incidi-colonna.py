"""Compone e incide la musica che segue il gioco (src/colonna.js). Tutto originale, fatto di conti: nessun campione e nessun brano esistente.

python strumenti/incidi-colonna.py [cartella]      serve numpy e ffmpeg
Cento battiti al minuto, re minore dorico. Gli strati girano in tondo senza giunta: ogni coda finisce sopra l'inizio.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

R, BPM = 24000, 100
SED = round(R * 60 / BPM / 4)          # un sedicesimo, in campioni interi: gli strati non si sfasano mai
BATT = SED * 16
caso = np.random.default_rng(2026)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def posa(d, y, da):
    """Somma y in d dal campione da, girando in tondo."""
    i = (int(da) + np.arange(len(y))) % len(d)
    np.add.at(d, i, y)


def sala(d, secondi, quanto, scuro):
    """Riverbero in tondo: una sala di legno, coda che perde gli acuti."""
    n = int(secondi * R)
    t = np.arange(n) / R
    h = caso.normal(size=n) * np.exp(-6.9 * t / secondi)
    H = np.fft.rfft(h, n)
    f = np.fft.rfftfreq(n, 1 / R)
    h = np.fft.irfft(H / (1 + (f / scuro)**2), n)
    h[:int(.012 * R)] = 0
    lungo = np.zeros(len(d))
    np.add.at(lungo, np.arange(n) % len(d), h / np.sqrt((h**2).sum()))
    return d + quanto * np.fft.irfft(np.fft.rfft(d) * np.fft.rfft(lungo), len(d))


def corda(m, dura, forza=1., dove=.17, spegne=.9965, morbida=.5):
    """Corda pizzicata (Karplus e Strong): un ritardo che gira e perde gli acuti. dove: il punto in cui la pizzichi."""
    f = hz(m)
    N = R / f - .5
    k = int(N)
    a = (1 - (N - k)) / (1 + (N - k))
    n = int(dura * R)
    x = caso.uniform(-1, 1, k)
    for _ in range(int(1 + 3 * morbida * (1.4 - min(forza, 1.3)))):
        x = .5 * (x + np.roll(x, 1))
    x -= np.roll(x, max(1, int(k * dove)))
    y = np.zeros(n + k + 2)
    y[:k] = x
    g = spegne ** (110 / f * .6 + .4)
    p = q = 0.
    for i in range(k, n):
        v = g * .5 * (y[i - k] + y[i - k - 1])
        q = a * v + p - a * q
        p = v
        y[i] = q
    y = y[:n]
    y[-600:] *= np.linspace(1, 0, 600)
    return forza * y / (abs(y[:R // 10]).max() + 1e-9)


def archi(m, dura, sale, scende, scuro, quanti=5):
    """Un gruppo di archi: ognuno intonato a modo suo, col suo vibrato e il suo attacco."""
    n = int((dura + scende) * R)
    t = np.arange(n) / R
    y = np.zeros(n)
    for _ in range(quanti):
        f = hz(m) * 2 ** (caso.normal(0, 5) / 1200)
        vib = 1 + .0022 * np.sin(2 * np.pi * (caso.uniform(4.4, 5.6) * t + caso.random())) * np.minimum(1, t / 1.2)
        ph = 2 * np.pi * (np.cumsum(f * vib) / R + caso.random())
        for h in range(1, int(min(30, 7000 / f)) + 1):
            y += np.sin(h * ph + caso.random() * 6.28) / h * (1 / (1 + (h * f / scuro)**2)) * (1 + .5 * np.exp(-((h * f - 480) / 160)**2))
    e = np.minimum(1, t / sale) ** 1.3 * np.where(t < dura, 1, np.maximum(0, 1 - (t - dura) / scende)) ** 1.4
    return y * e / quanti


def tamburo(f0, f1, dura, pelle, forza=1.):
    n = int(dura * R)
    t = np.arange(n) / R
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    y = np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * 6 / dura) + .4 * np.sin(2 * np.pi * np.cumsum(f * 1.59) / R) * np.exp(-t * 13 / dura)
    r = np.convolve(caso.normal(size=n), np.ones(7) / 7, 'same') * np.exp(-t * 60)
    return forza * (y * np.minimum(1, t / .002) + pelle * r)


def campanaccio(f, forza):
    t = np.arange(int(.5 * R)) / R
    return forza * sum(v * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, v, d in ((1, 1, 13), (1.48, .7, 17), (2.27, .45, 26), (3.4, .25, 40)))


def spazzola(forza):
    n = int(.07 * R)
    t = np.arange(n) / R
    y = np.diff(caso.normal(size=n + 1)) * np.exp(-t * 55) * np.minimum(1, t / .004)
    return forza * .5 * y


# re re fa do · re re sib do · sol sol re re · sib fa do la
ACCORDI = [(50, 57, 65), (50, 57, 65), (53, 57, 60), (48, 55, 64), (50, 57, 65), (50, 57, 62), (46, 53, 62), (48, 55, 64), (43, 55, 58), (43, 55, 62), (50, 57, 65), (50, 57, 62), (46, 53, 62), (53, 57, 60), (48, 55, 64), (45, 57, 64)]


def aria():
    d = np.zeros(BATT * 16)
    for i, A in enumerate(ACCORDI):
        for j, m in enumerate(A):
            posa(d, archi(m, 2.4, .9, 1.5, 900 if j else 520) * (.8, .55, .5)[j], i * BATT - .3 * R)
    for i, m, l in ((3, 72, 1.5), (7, 76, 1.5), (9, 74, 2.5), (13, 72, 1.2), (15, 73, 1.4)):  # una viola lontana, poche note
        posa(d, archi(m, l * 2.4, 1.1, 1.8, 1500, 2) * .22, i * BATT)
    return sala(d, 3.2, .55, 2200), .05


def cetra():
    d = np.zeros(BATT * 16)
    # il motivo, in ottavi: numero = gradino della scala dorica di re, punto = lascia suonare
    righe = '0.4.7.8. 9.8.4... 2.4.9.7. 8.6....4 0.4.7.9. 11.9.8... 5.7.9.8. 6...8... 3.5.7.10. 9.7.5... 4.7.8.9. 7.....4. 5.7.9.11. 9.7.4... 6.8.10.8. 4.......'
    scala = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81]
    import re
    for i, r in enumerate(righe.split()):
        for k, n in enumerate(re.findall(r'\d+|\.', r)[:8]):
            if n == '.':
                continue
            m = scala[int(n)]
            if m == 71 and ACCORDI[i][0] in (46, 43, 53):
                m = 70
            da = i * BATT + k * 2 * SED + caso.normal(0, .006) * R + (.012 * R if k % 2 else 0)
            posa(d, corda(m, 2.6, caso.uniform(.55, .85) * (1.15 if k == 0 else 1)), da)
        for j, m in enumerate(ACCORDI[i]):  # i bassi, col pollice, appena rotolati
            posa(d, corda(m, 3.2, .5, .2, .998, .9), i * BATT + j * .035 * R)
    return sala(d, 2.4, .3, 3500), .06


def polso():
    d = np.zeros(BATT * 8)
    for b in range(8):
        for k, f in ((0, 1), (6, .45), (8, .75), (11, .3 if b % 2 else 0), (14, .5 if b % 4 == 3 else .2)):
            if f:
                posa(d, tamburo(105, 52, .55, .5, f * caso.uniform(.9, 1.08)), (b * 16 + k) * SED + caso.normal(0, .003) * R)
        for k, m in ((0, 38), (3, 38), (6, 45), (8, 38), (11, 41 if b % 4 == 2 else 38), (14, 36 if b % 4 == 3 else 45)):
            posa(d, corda(m, .55, .7, .3, .985, 1), (b * 16 + k) * SED)
    return sala(d, 1.3, .18, 1800), .075


def tensione():
    d = np.zeros(BATT * 8)
    for b in range(8):
        for k in range(16):  # bassi e violoncelli a colpi d'arco corti, l'accento cade storto
            forte = k in ((0, 3, 6, 10, 13) if b % 2 == 0 else (0, 3, 8, 11, 14))
            m = 38 if not (b % 4 == 3 and k > 9) else 39
            posa(d, archi(m, .06, .012, .09, 1500 if forte else 700, 3) * (1 if forte else .42), (b * 16 + k) * SED)
        if b % 2 == 0:
            posa(d, tamburo(82, 38, 1.1, .7, 1.1), b * BATT)
        if b % 4 == 3:
            for k, f in ((8, .5), (10, .6), (12, .75), (14, .95)):
                posa(d, tamburo(90, 44, .6, .7, f), (b * 16 + k) * SED)
    for b, m in ((0, 62), (2, 63), (4, 62), (6, 65)):  # sopra, un fremito vicino di mezzo tono
        y = archi(m, 4.4, 1.6, .8, 2400, 4)
        posa(d, y * .32 * (.6 + .4 * np.sin(2 * np.pi * 9 * np.arange(len(y)) / R)), b * BATT)
    return sala(d, 1.8, .25, 2000), .085


def corsa():
    d = np.zeros(BATT * 8)
    for b in range(8):
        for k in range(16):
            posa(d, spazzola((.9 if k % 4 == 2 else .5) * caso.uniform(.8, 1.1)), (b * 16 + k) * SED)
        for k in (4, 12):
            posa(d, tamburo(190, 130, .18, 1.6, .7), (b * 16 + k) * SED)
        for k in ((0, 6, 10) if b % 2 else (0, 3, 6, 10, 13)):
            posa(d, campanaccio(587 if k % 4 else 784, .16), (b * 16 + k) * SED)
        for k, m in enumerate((74, 69, 74, 77, 74, 69, 72, 69) if b % 4 < 2 else (72, 67, 72, 76, 74, 69, 74, 69)):
            posa(d, corda(m, .5, .6, .12, .992, .2), (b * 16 + k * 2) * SED)
    return sala(d, 1.1, .16, 4000), .06


def chiusa(note, dura):
    d = np.zeros(int(dura * R))
    for da, m, f in note:
        y = corda(m, min(3, dura - da - .01), f)
        d[int(da * R):int(da * R) + len(y)] += y[:len(d) - int(da * R)]
        z = archi(m - 12, .7, .05, 1.2, 1300, 4) * .5 * f
        i = int(da * R)
        z = z[:len(d) - i]
        d[i:i + len(z)] += z
    d[-int(.8 * R):] *= np.linspace(1, 0, int(.8 * R))
    return d, .06


PEZZI = {'aria': aria, 'cetra': cetra, 'polso': polso, 'tensione': tensione, 'corsa': corsa,
         'fatta': lambda: chiusa([(0, 62, .7), (.15, 66, .7), (.3, 69, .75), (.45, 74, .9), (.9, 78, .8), (.93, 62, .6)], 4.2),
         'persa': lambda: chiusa([(0, 69, .6), (.3, 65, .55), (.6, 63, .55), (1.05, 50, .7)], 4)}

if __name__ == '__main__':
    dove = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'public/voci'
    for nome, fai in PEZZI.items():
        d, forza = fai()
        d -= d.mean()
        d *= forza / np.sqrt((d**2).mean())
        d = .7 * np.tanh(d / .7)
        for est, codec, k in (('ogg', 'libopus', '56k'), ('m4a', 'aac', '80k')):
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', codec, '-b:a', k,
                            '-metadata', 'comment=Spigolo - musica originale, sintesi', str(dove / f'colonna26-{nome}.{est}')], input=d.astype('<f4').tobytes(), check=True)
        print(nome, f'{len(d) / R:.3f} s, media {20 * np.log10(np.sqrt((d**2).mean())):.1f} dB, picco {20 * np.log10(abs(d).max()):.1f} dB', flush=True)
