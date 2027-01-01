"""Aggiunge voci in coda, in pacchetti nuovi, senza ricomprimere quelli che ci sono: frasi rifatte, battute nuove, i Krampus.

python strumenti/pacchi-aggiungi.py CARTELLA=COPIONE.json [ALTRE]   (le cartelle dopo vincono). Serve ffmpeg. Salta le frasi che hanno già la voce e quelle in strumenti/voci-dubbie.json.
I dialoghi della gente vanno in dialoghi26-*, tutto il resto (anche i Krampus) in gente-VOCE-N: l'indice arriva alla prima voce accesa, i pacchetti solo da vicino.
Dopo: node strumenti/allinea-parlato.mjs --nuove
"""
import concurrent.futures as cf
import json
import subprocess
import sys
import zlib
from importlib import import_module
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
G = import_module('pacchi-gente')
M, QUI, R, VUOTO = G.M, G.QUI, G.R, G.VUOTO
KRAMPUS = {'murl', 'vroni', 'zottel', 'zack', 'perchta', 'lumpi', 'gidi', 'urschl', 'hias', 'hois', 'burga', 'vigil', 'nandl'}


def main(*cartelle):
    leggi = lambda f: json.loads((QUI / f).read_text(encoding='utf8'))
    indice, testi, gente, dubbie, cast = leggi('src/battute-incise.json'), leggi('prove/testi-voce.json'), leggi('src/voci-gente-indice.json'), set(leggi('strumenti/voci-dubbie.json')), leggi('strumenti/cast-timbri.json')
    P = {}
    for c, da in (c.split('=') for c in cartelle):
        righe = json.loads(Path(da).read_text(encoding='utf8'))
        for q in M.prese(c):
            o = righe[q['n']]
            assert o['testo'] == q['testo'], (c, q['n'])
            if q['chiave'] not in dubbie:
                P[q['chiave']] = {**o, 'file': q['file'], 'dura': q['dura']}
    ho = {v + '/' + gente['testi'][r[0]] for v, L in gente['voci'].items() for r in L}
    gruppi = {}
    for k, q in P.items():
        chi = q['chi']
        dove = [q['dove']] + ([q['anche']] if q.get('anche') else [])
        for d in dove:
            dialogo = chi not in KRAMPUS and (d.startswith(G.DIALOGHI) or chi == 'bomba' and k not in ho)
            if (k in indice['frasi']) if dialogo else (k in ho):
                continue
            L = gruppi.setdefault(('dialoghi26' if dialogo else 'gente', chi), [])
            if q not in L:
                L.append(q)
    elenco, lavori = {t: i for i, t in enumerate(gente['testi'])}, []
    for (che, chi), L in gruppi.items():
        n = 1 + max([int(f.stem.rsplit('-', 1)[1]) for f in (QUI / 'public/voci').glob(f'{che}-{chi}-*.ogg')], default=-1)
        pacchi = [[]]
        for q in L:  # le frasi della stessa occasione restano vicine: si carica un pacchetto e ci sono tutte
            if pacchi[-1] and sum(x['dura'] + VUOTO for x in pacchi[-1]) + q['dura'] > G.LUNGO:
                pacchi.append([])
            pacchi[-1].append(q)
        for i, righe in enumerate(pacchi, n):
            nome, pezzi, da = f'{che}-{chi}-{i}', [], 0
            for q in righe:
                y, sr = sf.read(q['file'], dtype='float32')
                assert sr == R and abs(y).max() < .99, q['chiave']
                if che == 'gente':
                    gente['voci'].setdefault(chi, []).append([elenco.setdefault(q['testo'], len(elenco)), i, round(da / R * 1000), int(len(y) / R * 1000)])
                else:
                    indice['frasi'][q['chiave']] = [[nome, round(da / R, 5), round(len(y) / R, 5)]]
                    testi.append({'id': 'dialoghi26-%08x' % zlib.crc32(q['chiave'].encode()), 'voce': cast[M.NOMI.get(chi, chi)]['timbro'], 'testo': q['testo'], 'lingua': q['lingua'], 'umore': q['umore'] or 'piano', 'personaggio': M.NOMI.get(chi, chi), 'chiave': q['chiave'], 'pacco': nome})
                pezzi += [y, np.zeros(int(VUOTO * R), np.float32)]
                da += len(y) + int(VUOTO * R)
            lavori.append((nome, np.concatenate(pezzi)))

    def fai(x):
        nome, y = x
        for est, codec, kb in (('ogg', 'libopus', '24k'), ('m4a', 'aac', '28k')):
            z = y.copy()
            for giro in range(9):  # il codec può alzare un colpo solo: si abbassa un attimo lì, non tutto il pacchetto
                f = QUI / 'public/voci' / f'{nome}.{est}'
                if M.comprimi(z, f, codec, kb) < .98:
                    break
                d = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(R), 'pipe:1'], stdout=subprocess.PIPE, check=True).stdout, '<f4')[:len(z)]
                su = np.zeros(len(z), np.float32)
                su[:len(d)] = abs(d) > .9
                w = np.hanning(int(.06 * R))
                z *= 1 - .22 * np.minimum(1, np.convolve(np.minimum(1, np.convolve(su, np.ones(int(.02 * R)), 'same')), w / w.sum(), 'same')).astype(np.float32)
            else:
                raise SystemExit(f'{nome}: picco troppo alto')

    with cf.ThreadPoolExecutor(4) as E:
        list(E.map(fai, lavori))
    (QUI / 'src/voci-gente-indice.json').write_text('{"testi":' + json.dumps(list(elenco), ensure_ascii=False, separators=(',', ':')) + ',\n"voci":{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in gente['voci'].items()) + '\n}}\n', encoding='utf8', newline='\n')
    (QUI / 'src/battute-incise.json').write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    (QUI / 'prove/testi-voce.json').write_text(json.dumps(testi, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    peso = sum(f.stat().st_size for n, _ in lavori for f in (QUI / 'public/voci').glob(n + '.*'))
    print(sum(map(len, gruppi.values())), 'frasi,', len(lavori), 'pacchetti,', round(peso / 1e6, 1), 'MB in più:', {f'{a}-{b}': len(L) for (a, b), L in gruppi.items()})


if __name__ == '__main__':
    main(*sys.argv[1:])
