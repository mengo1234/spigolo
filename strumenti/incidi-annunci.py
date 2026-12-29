"""Gli annunci di fine missione delle storie, con la voce F3 degli altri annunci del pacchetto premi.

python strumenti/incidi-annunci.py MODELLO CARTELLA [--ascolta | --monta 7=2,12=0]
--ascolta (online, serve faster-whisper): fa solo le prese e scrive in CARTELLA/ascolto.json quanto si capiscono.
Legge strumenti/battute-annunci.json. Tre prese per frase in CARTELLA; tiene quella col passo più regolare, o quella detta con --monta (frase=presa).
Scrive public/voci/storia26-premi, i tagli e i testi. Dopo: node strumenti/allinea-parlato.mjs --nuove.
"""
import json
import re
import sys
import zlib
from importlib import import_module
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
I, P = import_module('incidi-voci'), import_module('pacchi-storia')
RITMO, PACCO = {'felice': 1.09, 'sornione': 1.05, 'preoccupato': 1.03, 'serio': 1.0, 'triste': .95}, 'storia26-premi'


def main(modello, cartella, *resto):
    cartella, R = Path(cartella), I.R
    cartella.mkdir(parents=True, exist_ok=True)
    scelte = dict(tuple(map(int, x.split('='))) for x in resto[1].split(',')) if len(resto) > 1 else {}
    Q = json.loads((I.ROOT / 'strumenti/battute-annunci.json').read_text(encoding='utf8'))
    righe = [{'id': f'annuncio-{i:02}-{n}', 'voce': 'F3', 'testo': q['testo'], 'ritmo': RITMO[q['umore']], 'passi': 14, 'seme': zlib.crc32(q['chiave'].encode()) + 977 * n} for i, q in enumerate(Q) for n in range(3)]
    I.genera(righe, Path(modello), cartella)
    prese = [[I.monta(cartella / f'annuncio-{i:02}-{n}.wav') for n in range(3)] for i in range(len(Q))]
    if resto and resto[0] == '--ascolta':
        import soundfile as sf
        O, distanza, esito = import_module('timbri').Orecchio(), import_module('controlla-incise').distanza, []
        for i, q in enumerate(Q):
            for n in range(3):
                sf.write(cartella / f'monta-{i:02}-{n}.wav', prese[i][n], R)
                sentito = O.sente(prese[i][n].astype(np.float32), q['testo'], 'it')[0]
                esito.append([i, n, round(distanza(q['testo'], sentito), 3), round(len(prese[i][n]) / R, 2), sentito])
                print(*esito[-1], flush=True)
        (cartella / 'ascolto.json').write_text(json.dumps(esito, ensure_ascii=False), encoding='utf8', newline='\n')
        return
    passo = [[len(re.findall(r'\w', q['testo'])) / (len(y) / R) / RITMO[q['umore']] for y in L] for q, L in zip(Q, prese)]
    ascolto = cartella / 'ascolto.json'
    capite = {(i, n): d for i, n, d, *_ in json.loads(ascolto.read_text(encoding='utf8'))} if ascolto.exists() else {}
    medio = float(np.median(passo))
    pi, pt = I.INDICE, I.ROOT / 'prove/testi-voce.json'
    indice, testi = json.loads(pi.read_text(encoding='utf8')), [r for r in json.loads(pt.read_text(encoding='utf8')) if r['pacco'] != PACCO]
    pezzi, t = [], 0
    for i, q in enumerate(Q):
        n = scelte.get(i, min(range(3), key=lambda n: abs(passo[i][n] - medio) / medio + 4 * capite.get((i, n), 0)))
        y = prese[i][n].astype(np.float32)
        print(i, 'presa', n, [round(p, 1) for p in passo[i]], round(len(y) / R, 2), 's', q['testo'])
        indice['frasi'][q['chiave']] = [[PACCO, round(t / R, 5), round(len(y) / R, 5)]]
        testi.append({'id': f'annuncio-{i:02}', 'chiave': q['chiave'], 'voce': 'F3', 'personaggio': 'speaker', 'testo': q['testo'], 'umore': q['umore'], 'lingua': 'it', 'ritmo': RITMO[q['umore']], 'pacco': PACCO, 'seme': righe[3 * i + n]['seme']})
        pezzi += [y, np.zeros(2400, np.float32)]
        t += len(y) + 2400
    y = np.concatenate(pezzi)
    for est, codec, kb in (('ogg', 'libopus', '40k'), ('m4a', 'aac', '64k')):
        print(est, 'picco', round(P.comprimi(y, I.OUT / f'{PACCO}.{est}', codec, kb), 2))
    pi.write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pt.write_text(json.dumps(testi, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')


if __name__ == '__main__':
    main(*sys.argv[1:])
