"""Le frasi lasciate a metà («…» finale) devono restare in alto: chi le chiude è un altro. Quando nessuna presa ci riesce si alza solo l'ultimo mezzo secondo, periodo per periodo (TD-PSOLA): stesse parole, stessa durata, stesso timbro.
python strumenti/alza-finale.py CARTELLA   (parte-*.json e NNN.wav): cambia le battute segnate "sospesa" che finiscono più in basso di MIRA semitoni rispetto al loro tono medio."""
import glob
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

MIRA, CODA, MASSIMO = 1., .5, 6.5  # semitoni sopra il tono medio, secondi, semitoni


def altezze(y, r, passo=.005):
    n, o = int(.04 * r), []
    for i in range(0, len(y) - n, int(passo * r)):
        x = y[i:i + n] - y[i:i + n].mean()
        a = np.correlate(x, x, 'full')[n - 1:]
        lo, hi = int(r / 320), int(r / 70)
        k = lo + a[lo:hi].argmax()
        o.append(r / k if (x**2).mean() > 1e-4 and a[k] > .45 * a[0] else 0)
    return np.array(o)


def fine(y, r):
    v = altezze(y, r, .01)
    v = v[v > 0]
    return np.median(v), 12 * np.log2(np.median(v[-12:]) / np.median(v))


def alza(y, r, quanti):
    f = altezze(y, r)
    voce = np.where(f > 0)[0]
    ultimo = int((voce[-1] * .005 + .02) * r)
    da = max(0, ultimo - int(CODA * r))
    f0 = np.interp(np.arange(len(y)) / r, voce * .005 + .02, f[voce])
    # segni: uno per periodo dove c'è voce, sempre sullo stesso punto dell'onda
    t, segni = max(0, da - int(.1 * r)), []
    inizio = t
    while t < len(y) - 1:
        T = int(r / f0[t])
        a, b = max(0, int(t - .3 * T)), min(len(y), int(t + .3 * T) + 1)
        t = a + int(np.argmax(y[a:b]))
        if segni and t - segni[-1] < T // 2:
            t = segni[-1] + T
        if t < len(y):
            segni.append(t)
        t += T
    segni, o, w = np.array(segni), np.zeros(len(y), np.float64), np.zeros(len(y), np.float64)
    t = float(segni[0])
    while t < segni[-1]:
        i = int(np.argmin(abs(segni - t)))
        T = int(np.median(np.diff(segni[max(0, i - 2):i + 3])))
        c, g = int(round(t)), segni[i]
        a = min(T, g, c)
        b = min(T, len(y) - g, len(y) - c)
        h = np.hanning(2 * T + 1)[T - a:T + b]
        o[c - a:c + b] += y[g - a:g + b] * h
        w[c - a:c + b] += h
        t += T / 2**(quanti * np.clip((t - da) / max(1, ultimo - da - .12 * r), 0, 1) / 12)
    z = np.where(w > .05, o / np.maximum(w, .3), 0)
    s0 = segni[0]
    s1 = min(len(y), segni[-1])
    u, k = y.astype(np.float64).copy(), int(.012 * r)
    m = np.ones(s1 - s0)
    m[:k] = np.linspace(0, 1, k)
    m[-k:] = np.linspace(1, 0, k)
    u[s0:s1] = u[s0:s1] * (1 - m) + z[s0:s1] * m
    return (u * min(1, .95 / abs(u).max())).astype(np.float32)


if __name__ == '__main__':
    for p in sorted(glob.glob(sys.argv[1] + '/**/parte-*.json', recursive=True)):
        for q in json.load(open(p, encoding='utf8')):
            if not q.get('sospesa'):
                continue
            w = Path(p).parent / f"{q['n']:03}.wav"
            y, r = sf.read(w, dtype='float32')
            _, prima = fine(y, r)
            if prima < MIRA - 1:
                z = y
                for _ in range(3):
                    manca = MIRA - fine(z, r)[1]
                    if manca < .7:
                        break
                    z = alza(z, r, min(MASSIMO, manca * 1.25))
                sf.write(w, z, r, subtype='PCM_16')
                print(q['n'], '%+.1f → %+.1f semitoni' % (prima, fine(z, r)[1]), q['testo'][-30:])
