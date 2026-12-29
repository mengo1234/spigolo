"""Misura le registrazioni, al posto dell'orecchio: tagli in testa o in coda, silenzi lunghi, scatti, distorsione, volume, letture uguali.

python strumenti/controlla-suono.py CARTELLA [ALTRE] [--scrivi FILE.json]   (le cartelle gente-* di un solo giro). Le parole, il tono e il passo li guarda controlla-incise.py.
"""
import json
import statistics as st
import sys
from importlib import import_module
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
R, QUADRO = 24000, 240


def misura(q):
    y, sr = sf.read(q['file'], dtype='float32')
    e = np.sqrt(np.mean(y[:len(y) // QUADRO * QUADRO].reshape(-1, QUADRO)**2, 1) + 1e-12)
    voce = e > max(.004, .04 * np.percentile(e, 95))
    forte = float(np.sqrt(np.mean(y[abs(y) > .02]**2))) if (abs(y) > .02).any() else 0
    buco = lungo = 0
    primo, ultimo = (int(np.argmax(voce)), len(voce) - int(np.argmax(voce[::-1]))) if voce.any() else (0, 0)
    for v in voce[primo:ultimo]:
        buco = 0 if v else buco + 1
        lungo = max(lungo, buco)
    # uno scatto è un salto fra due campioni molto più grande di quelli che gli stanno attorno
    d = abs(np.diff(y, 2))
    k = len(d) // 120
    salti = d[:k * 120].reshape(k, 120)
    vicini = np.sort(salti, 1)[:, 100]
    # una voce bassa fa un colpetto a ogni vibrazione: è uno scatto solo quello rimasto da solo, senza altri simili nei 30 ms attorno
    cima = salti.max(1)
    giro = max(3, round(.03 * R / 120))
    solo = [max(np.r_[cima[max(0, i - giro):max(0, i - 1)], cima[i + 2:i + giro + 1], 0]) for i in range(len(cima))]
    scatti = int(((cima > .12) & (cima > 14 * (vicini + .001)) & (cima > 4 * np.array(solo))).sum())
    piatti = int(((abs(y[1:-1]) > .85) & (abs(np.diff(y))[1:] < 1e-5)).sum())
    spettro = np.abs(np.fft.rfft(y, 2**17))[::64][:1024]
    return {'sr': sr, 'testa': float(e[0] / max(forte, 1e-6)), 'coda': float(e[-1] / max(forte, 1e-6)), 'forte': 20 * np.log10(max(forte, 1e-6)), 'buco': lungo / 100, 'scatti': scatti, 'piatti': piatti, 'dura': len(y) / R, 'muta': forte == 0, 'giro': (spettro / (np.linalg.norm(spettro) + 1e-9)).tolist() if q['doppia'] else None}


def main(*a):
    a = list(a)
    scrivi = a.pop(a.index('--scrivi') + 1) if '--scrivi' in a else None
    Q = [q for c in a if c != '--scrivi' for q in import_module('pacchi-storia').prese(c)]
    conta = {}
    for q in Q:
        conta[q['chiave']] = conta.get(q['chiave'], 0) + 1
    with Pool(3) as p:
        M = p.map(misura, [{'file': str(q['file']), 'doppia': conta[q['chiave']] > 1} for q in Q], 64)
    medio = {}
    for q, m in zip(Q, M):
        medio.setdefault((q['chi'], q['umore'], q.get('forza')), []).append(m['forte'])
    male, prime = {}, {}
    for q, m in zip(Q, M):
        w = []
        if m['muta'] or m['sr'] != R:
            w.append('muta')
        if m['testa'] > .5:
            w.append(f"testa tagliata {m['testa']:.2f}")
        if m['coda'] > .3:
            w.append(f"coda tagliata {m['coda']:.2f}")
        if m['buco'] > 1.1:
            w.append(f"silenzio {m['buco']:.1f} s")
        if m['scatti']:
            w.append(f"scatti {m['scatti']}")
        if m['piatti'] > 3:
            w.append(f"distorta {m['piatti']}")
        if abs(m['forte'] - st.median(medio[q['chi'], q['umore'], q.get('forza')])) > 4:
            w.append(f"volume {m['forte']:.0f} dB")
        if m['giro']:
            altra = prime.setdefault(q['chiave'], (m['giro'], m['dura']))
            if altra[0] is not m['giro'] and abs(altra[1] - m['dura']) < .02 and float(np.dot(altra[0], m['giro'])) > .985:
                w.append('uguale all’altra lettura')
        if w:
            male[q['n']] = w
            print(q['n'], q['chi'], ' · '.join(w), '|', q['testo'])
    print(len(Q), 'registrazioni,', len(male), 'da rifare')
    if scrivi:
        Path(scrivi).write_text(json.dumps(male), encoding='utf8')


if __name__ == '__main__':
    main(*sys.argv[1:])
