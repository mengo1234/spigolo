"""Monta le battute della storia incise online nei pacchetti del gioco, una scena per file.

python strumenti/pacchi-storia.py CARTELLA [ALTRE]   (le cartelle storia-* e storie-* scaricate dai giri: vanno date tutte insieme). Serve ffmpeg.
Aggiorna public/voci/storia26-*, src/battute-incise.json, prove/testi-voce.json e l'elenco in CREDITI_AUDIO.md. Si può rilanciare: ricomprime solo i pacchetti cambiati (impronte in prove/uscite). Con --impronte non comprime: segna i file che ci sono come già fatti.
"""
import hashlib
import json
import re
import subprocess
import sys
import unicodedata
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf

QUI, R, LUNGO = Path(__file__).resolve().parents[1], 24000, 75
chiave = lambda q: q.get('chiave') or q['chi'] + '/' + re.sub('[«»“”]', '', q['testo'])
NOMI = {'p0': 'luca', 'p1': 'marta', 'p2': 'samuel', 'p3': 'otto', 'p4': 'nives', 'p5': 'jonas'}


def prese(cartella):
    o = []
    for f in Path(cartella).glob('**/parte-*.json'):
        o += [{**q, 'file': f.parent / f"{q['n']:03}.wav"} for q in json.loads(f.read_text(encoding='utf8'))]
    return sorted(o, key=lambda q: q['n'])


def comprimi(y, f, codec, kb):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', codec, '-b:a', kb, '-metadata', 'comment=Spigolo - voci sintetiche, Supertonic 3 di Supertone', str(f)], input=y.astype('<f4').tobytes(), check=True)
    d = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', 'pipe:1'], stdout=subprocess.PIPE, check=True).stdout
    return float(abs(np.frombuffer(d, '<f4')).max())


def main(*cartelle):
    segna, cartelle = '--impronte' in cartelle, [c for c in cartelle if c != '--impronte']
    pimp = QUI / 'prove/uscite/impronte-storia.json'
    fatti = json.loads(pimp.read_text(encoding='utf8')) if pimp.exists() else {}
    cast = json.loads((QUI / 'strumenti/cast-timbri.json').read_text(encoding='utf8'))
    voci, gruppi = QUI / 'public/voci', {}
    for q in [q for c in cartelle for q in prese(c)]:
        nome = re.sub('[^a-z]+', '', unicodedata.normalize('NFD', q['dove'].replace(' in pista', '')).encode('ascii', 'ignore').decode().lower())
        L = gruppi.setdefault(nome, [[]])
        if L[-1] and sum(x['dura'] for x in L[-1]) + q['dura'] > LUNGO:
            L.append([])
        L[-1].append(q)
    pi, pt = QUI / 'src/battute-incise.json', QUI / 'prove/testi-voce.json'
    indice, testi = json.loads(pi.read_text(encoding='utf8')), json.loads(pt.read_text(encoding='utf8'))
    testi = [r for r in testi if not r['pacco'].startswith('storia26-') or r['pacco'] == 'storia26-premi']
    F = indice['frasi']
    for k in [k for k, v in F.items() if v[0][0].startswith('storia26-') and v[0][0] != 'storia26-premi']:
        del F[k]
        indice['sottotitoli'].pop(k, None)
    nomi, peso = [], 0
    for scena, L in gruppi.items():
        for i, righe in enumerate(L):
            pacco, pezzi, n = f'storia26-{scena}-{i}', [], 0
            for q in righe:
                k = chiave(q)
                if k in F and not (q.get('chiave') and not F[k][0][0].startswith('storia26-')):
                    continue  # la stessa persona dice la stessa frase in due scene: basta una volta
                testi = [r for r in testi if r.get('chiave') != k]
                y, sr = sf.read(q['file'], dtype='float32')
                assert sr == R and abs(y).max() < .99, q['file']
                F[k] = [[pacco, round(n / R, 5), round(len(y) / R, 5)]]
                if q.get('chiave') and k.split('/', 1)[1] != q['testo']:
                    indice['sottotitoli'][k] = q['testo']
                if q.get('sottotitolo'):
                    indice['sottotitoli'][k] = q['sottotitolo']
                chi = q.get('timbro') or NOMI.get(q['chi'], q['chi'])
                testi.append({'id': 'storia26-%08x' % zlib.crc32(k.encode()), 'voce': cast[chi]['timbro'], 'testo': q.get('sottotitolo') or q['testo'], **({'leggi': q['testo']} if q.get('sottotitolo') else {}), 'lingua': q['lingua'], 'umore': q['umore'] or 'piano', 'personaggio': chi, 'chiave': k, 'pacco': pacco, 'timbro': 'cast-timbri.json', 'lettura': q['lettura']})
                pezzi += [y, np.zeros(2400, np.float32)]
                n += len(y) + 2400
            if not pezzi:
                continue
            nomi.append(pacco)
            y = np.concatenate(pezzi)
            segno = hashlib.sha256(y.astype('<f4').tobytes()).hexdigest()
            for est, codec, kb in (('ogg', 'libopus', '32k'), ('m4a', 'aac', '56k')):
                f = voci / f'{pacco}.{est}'
                if not segna and (fatti.get(f.name) != segno or not f.exists()):
                    for tetto in (.9, .8, .7, .6):  # la compressione può far risalire i picchi sopra il massimo: allora si arrotondano prima
                        z = np.where(abs(y) > tetto - .3, np.sign(y) * (tetto - .3 + .3 * np.tanh((abs(y) - tetto + .3) / .3)), y) if tetto < .9 else y
                        picco = comprimi(z, f, codec, kb)
                        if picco < .98:
                            break
                    print(f.name, 'picco', round(picco, 2))
                fatti[f.name] = segno
                peso += f.stat().st_size
    for f in voci.glob('storia26-*'):
        if f.stem not in nomi and f.stem != 'storia26-premi':  # gli annunci li fa incidi-annunci.py
            f.unlink()
    pimp.write_text(json.dumps(fatti, indent=0), encoding='utf8', newline='\n')
    for p in NOMI:  # la prima frase delle «voci di paese» si prepara mentre ti avvicini (voce.js)
        if k := F.get(p + '/Ehi, tu sei quello di Cesenatico, no?'):
            indice['aperture'][p + '/voce'] = k[0][0]
    pi.write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pt.write_text(json.dumps(testi, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pc = QUI / 'CREDITI_AUDIO.md'
    c = re.sub(r'\n## Voci della storia\n.*?(?=\n## |\Z)', '', pc.read_text(encoding='utf8'), flags=re.S).rstrip()
    pc.write_text(c + '\n\n## Voci della storia\n\nBattute della storia incise su macchine di GitHub con [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) di Supertone, versione `3cadd1ee`, licenza Open RAIL-M. I timbri sono miscele originali dei dieci di serie (`strumenti/cast-timbri.json`): nessuna registrazione e nessuna clonazione di persone reali.\n\n' + '\n'.join(f'- `public/voci/{n}.ogg` e `public/voci/{n}.m4a`' for n in nomi) + '\n', encoding='utf8', newline='\n')
    print(sum(len(v) for g in gruppi.values() for v in g), 'battute in', len(nomi), 'pacchetti,', round(peso / 1e6, 1), 'MB')


if __name__ == '__main__':
    main(*sys.argv[1:])
