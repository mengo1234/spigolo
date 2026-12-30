"""Rimette nei pacchetti di sempre le frasi dei sei passanti incise col loro timbro (strumenti/battute-passanti.json).

python strumenti/pacchi-passanti.py CARTELLA [ALTRE] [--parziale]   (le cartelle passanti-* scaricate dal giro; quelle dopo vincono su quelle prima). Serve ffmpeg.
Cambia solo i loro file incontri-, misure-, inviti-, incarichi- in public/voci, i tagli in src/battute-incise.json, la voce in prove/testi-voce.json e in CREDITI_AUDIO.md.
Dopo: node strumenti/allinea-parlato.mjs --nuove, che rifà i tempi della bocca dei pacchetti cambiati.
"""
import concurrent.futures as cf
import json
import re
import sys
from importlib import import_module
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
M = import_module('pacchi-storia')
QUI, R = M.QUI, M.R


def main(*cartelle):
    parziale, cartelle = '--parziale' in cartelle, [c for c in cartelle if c != '--parziale']
    cast = json.loads((QUI / 'strumenti/cast-timbri.json').read_text(encoding='utf8'))
    copione = json.loads((QUI / 'strumenti/battute-passanti.json').read_text(encoding='utf8'))
    P = {q['chiave']: q for c in cartelle for q in M.prese(c)}
    manca = [q['chiave'] for q in copione if q['chiave'] not in P]
    assert parziale or not manca, (len(manca), manca[:3])
    pi, pt, pc = QUI / 'src/battute-incise.json', QUI / 'prove/testi-voce.json', QUI / 'CREDITI_AUDIO.md'
    indice, testi, crediti = json.loads(pi.read_text(encoding='utf8')), json.loads(pt.read_text(encoding='utf8')), pc.read_bytes().decode('utf8')
    pacchi, voce, lavori = {}, {}, []
    for q in copione:
        pacchi.setdefault(q['pacco'], []).append(q)
    for pacco, L in pacchi.items():
        if any(q['chiave'] not in P for q in L):
            continue
        pezzi, n = [], 0
        for q in L:
            y, sr = sf.read(P[q['chiave']]['file'], dtype='float32')
            assert sr == R and P[q['chiave']]['testo'] == q['testo'] and abs(y).max() < .99, q['chiave']
            indice['frasi'][q['chiave']] = [[pacco, round(n / R, 5), round(len(y) / R, 5)]]
            voce[q['chiave']] = cast[M.NOMI[q['chi']]]['timbro']
            pezzi += [y, np.zeros(2400, np.float32)]
            n += len(y) + 2400
        lavori.append((pacco, np.concatenate(pezzi), voce[L[0]['chiave']]))

    def fai(x):
        pacco, y, v = x
        for est, codec, kb in (('ogg', 'libopus', '32k'), ('m4a', 'aac', '56k')):
            for tetto in (.9, .8, .7, .6):  # la compressione può far risalire i picchi
                z = np.where(abs(y) > tetto - .3, np.sign(y) * (tetto - .3 + .3 * np.tanh((abs(y) - tetto + .3) / .3)), y) if tetto < .9 else y
                if M.comprimi(z, QUI / 'public/voci' / f'{pacco}.{est}', codec, kb) < .98:
                    break
            else:
                raise SystemExit(f'{pacco}: picco troppo alto')

    with cf.ThreadPoolExecutor(3) as E:
        list(E.map(fai, lavori))
    for r in testi:
        if r.get('chiave') in voce:
            r['voce'] = voce[r['chiave']]
            r.pop('seme', None)
            r.pop('ritmo', None)
    for pacco, _, v in lavori:
        crediti, k = re.subn(rf'(\| {pacco}\.ogg, {pacco}\.m4a \| Supertone, Supertonic 3) [^|]*\|', rf'\1, miscela {v} |', crediti)
        assert k == 1, (pacco, k)
    pi.write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pt.write_text(json.dumps(testi, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pc.write_bytes(crediti.encode('utf8'))
    print(len(voce), 'frasi in', len(lavori), 'pacchetti,', round(sum(len(y) for _, y, _ in lavori) / R / 60), 'minuti')


if __name__ == '__main__':
    main(*sys.argv[1:])
