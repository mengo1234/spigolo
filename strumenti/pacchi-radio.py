"""Monta le voci della radio nei pacchetti del gioco e scrive l'indice che legge src/radio.js.

python strumenti/pacchi-radio.py CARTELLA   (gli artifact radio-* del giro «Voci di Spigolo»). Serve ffmpeg e ffprobe. Si può rilanciare.
Scrive public/voci/radio26-voci-*.{ogg,m4a} e src/radio-indice.json: durate dei brani e delle sigle, e per ogni chiave [pacco, inizio, durata, testo].
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

QUI, R, LUNGO = Path(__file__).resolve().parents[1], 24000, 75
V = QUI / 'public/voci'


def gruppo(dove):
    a = dove.split('-')[0]
    return a if a in ('valle', 'notte', 'garage', 'spot') else 'fatti' if a in ('fatto', 'coda') else 'notizie'


def main(cartella):
    righe = sorted((dict(q, file=f.parent / f"{q['n']:03}.wav") for f in Path(cartella).glob('**/parte-*.json') for q in json.loads(f.read_text(encoding='utf8'))), key=lambda q: q['n'])
    copione = json.loads((QUI / 'strumenti/battute-radio.json').read_text(encoding='utf8'))
    assert [q['testo'] for q in righe] == [q['testo'] for q in copione], 'le incisioni non sono quelle del copione'
    pacchi, voci = {}, {}
    for q in righe:
        y, sr = sf.read(q['file'], dtype='float32')
        assert sr == R and abs(y).max() < .99
        L = pacchi.setdefault(gruppo(q['dove']), [[]])
        if L[-1] and (sum(map(len, L[-1])) + len(y)) / R > LUNGO:
            L.append([])
        nome, da = f"voci-{gruppo(q['dove'])}-{len(L) - 1}", sum(map(len, L[-1])) / R
        L[-1] += [y, np.zeros(2400, np.float32)]
        voci.setdefault(q['dove'], []).append([nome, round(da, 4), round(len(y) / R, 3), q['testo']])
    for f in V.glob('radio26-voci-*'):
        f.unlink()
    for g, L in pacchi.items():
        for i, pezzi in enumerate(L):
            for est, codec, kb in (('ogg', 'libopus', '32k'), ('m4a', 'aac', '56k')):
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', codec, '-b:a', kb, '-metadata', 'comment=Spigolo - voci sintetiche Supertonic 3', str(V / f'radio26-voci-{g}-{i}.{est}')], input=np.concatenate(pezzi).astype('<f4').tobytes(), check=True)
    dura = lambda f: round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True).stdout), 2)
    musica = {f.stem[8:]: dura(f) for f in sorted(V.glob('radio26-*.ogg')) if 'voci' not in f.stem}
    (QUI / 'src/radio-indice.json').write_text(json.dumps({'musica': musica, 'voci': voci}, ensure_ascii=False, separators=(',', ':')).replace('"voci":{', '"voci":{\n').replace(']],"', ']],\n"') + '\n', encoding='utf8')
    print(musica, {g: len(L) for g, L in pacchi.items()}, round(sum(f.stat().st_size for f in V.glob('radio26-*.ogg')) / 1e6, 2), 'MB in ogg')


main(sys.argv[1])
