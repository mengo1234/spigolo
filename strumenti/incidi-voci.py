"""Rigenera le tracce dai preset locali di Supertonic 3 e dai testi approvati.

Con Python, numpy, scipy, soundfile, supertonic==1.3.1 e ffmpeg:
python strumenti/incidi-voci.py /percorso/supertonic-3 /percorso/ciak
Le due directory restano fuori da public. Per rifare un singolo pacchetto
aggiungere il nome alla fine del comando. Assegnare un id nuovo ad ogni
nuovo ciak. I file grezzi già presenti con lo stesso id vengono riutilizzati.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import subprocess
import os
import numpy as np
from scipy import ndimage, signal
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/voci'
INDICE = ROOT / 'src/battute-incise.json'
R = 24000


def genera(righe, modello, cartella):
    tts = None
    stili = {}
    for r in righe:
        file = cartella / (r['id'] + '.wav')
        if file.is_file():
            continue
        if tts is None:
            import onnxruntime as rt
            rt.disable_telemetry_events()
            from supertonic import TTS
            tts = TTS(model_dir=str(modello), auto_download=False,
                      intra_op_num_threads=int(os.getenv("FILI_VOCE","2")), inter_op_num_threads=1)
        v = r['voce']
        if v not in stili:
            stili[v] = tts.get_voice_style(v)
        # Una battuta lunga può avere pause, velocità e dinamica per frase.
        # Conserva i vecchi ciak interi se il copione non specifica parti.
        pezzi = []
        for i, parte in enumerate(r.get('parti') or [{}]):
            np.random.seed((r['seme'] + i) % 2**32)
            y, _ = tts.synthesize(parte.get('testo', r.get('leggi', r['testo'])), stili[v],
                                  lang=r.get('lingua', 'it'), total_steps=r.get('passi', 8),
                                  speed=parte.get('ritmo', r.get('ritmo', 1.045)))
            y = y.ravel()
            if r.get('parti'):
                # Taglia solo il silenzio esterno. Le pause interne fanno parte della lettura.
                vivi = np.flatnonzero(abs(y) > max(.0003, np.max(abs(y))*.012))
                if not len(vivi):
                    raise ValueError(f'Presa muta in {file}, parte {i}')
                bordo = round(tts.sample_rate*.025)
                y = y[max(0,vivi[0]-bordo):vivi[-1]+bordo] * parte.get('livello', 1)
            pezzi.append(y)
            if parte.get('pausa'):
                pezzi.append(np.zeros(round(parte['pausa']*tts.sample_rate), dtype=np.float32))
        # Un arresto durante la scrittura non deve lasciare una presa troncata in cache.
        temporaneo = file.with_suffix('.tmp.wav')
        sf.write(temporaneo, np.concatenate(pezzi), tts.sample_rate, subtype='FLOAT')
        temporaneo.replace(file)


def filtro(y, f):
    return signal.sosfilt(signal.butter(2, f, 'highpass', fs=R, output='sos'), y)


def inviluppo(a):
    return np.sqrt(np.maximum(1e-10, ndimage.uniform_filter1d(a*a, 960)))


def monta(file):
    y, sr = sf.read(file)
    y = filtro(signal.resample_poly(y, R, sr), 77)
    # Finestre di 10 ms. Tieni il respiro prima dell'attacco e le consonanti finali.
    e = np.sqrt(np.mean(np.pad(y, (0, (-len(y)) % 240)).reshape(-1, 240)**2, axis=1))
    vivi = np.flatnonzero(e > max(.0003, e.max()*.016))
    if not len(vivi):
        raise ValueError(f'Ciak muto {file}')
    y = y[max(0, vivi[0]*240-960):vivi[-1]*240+2280]
    y[:240] *= np.linspace(0, 1, 240)
    y[-720:] *= np.linspace(1, 0, 720)
    # Riduzione dinamica delle esse e livellamento delle parti attive.
    alti = filtro(y, 5100)
    y -= alti * np.clip((inviluppo(alti)/inviluppo(y)-.38)*.72, 0, .37)
    pesato = filtro(y, 120) + .46*filtro(y, 1650)
    q = inviluppo(pesato)
    y *= .102/np.sqrt(np.mean(pesato[q > q.max()*.085]**2))
    return .86*np.tanh(y/.86)


def codifica(cartella, nome, righe):
    campioni, tagli, n = [], [], 0
    for r in righe:
        y = monta(cartella / (r['id'] + '.wav'))
        # Piccole correzioni di tempo senza alzare la voce o alterare le formanti.
        if r.get('tempo', 1) != 1:
            raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le',
                '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-af', f"atempo={r['tempo']}",
                '-f', 'f32le', 'pipe:1'], check=True, input=y.astype('<f4').tobytes(),
                stdout=subprocess.PIPE)
            y = np.frombuffer(raw.stdout, dtype='<f4')
        # Colore del personaggio, applicato anche alla velocità della presa.
        if r.get('personaggio') in ('milo', 'fumagalli', 'rudi', 'allievo'):
            rapporto = {'milo': 105, 'fumagalli': 106, 'rudi': 95, 'allievo': 116}[r['personaggio']]
            y = signal.resample_poly(y, 100, rapporto)
        tagli.append([nome, round(n/R, 5), round(len(y)/R, 5)])
        campioni.extend([y, np.zeros(2400)])
        n += len(y) + 2400
    wav = cartella / (nome + '.wav')
    sf.write(wav, np.concatenate(campioni), R)
    for est, codec, k in [('ogg', 'libopus', '40k'), ('m4a', 'aac', '64k')]:
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-ac', '1',
                        '-c:a', codec, '-b:a', k, '-metadata',
                        'comment=Spigolo - voci sintetiche, Supertonic 3 di Supertone',
                        str(OUT / (nome + '.' + est))], check=True)
    return tagli


def main(argv=None):
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('modello', type=Path)
    parser.add_argument('cartella', type=Path)
    parser.add_argument('pacchi', nargs='*')
    args = parser.parse_args(argv)
    args.cartella.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(exist_ok=True)
    gruppi = {}
    for r in json.loads((ROOT / 'prove/testi-voce.json').read_text(encoding='utf8')):
        gruppi.setdefault(r['pacco'], []).append(r)
    if set(args.pacchi) - gruppi.keys():
        parser.error('Nome del pacchetto sconosciuto')
    dati = json.loads(INDICE.read_text(encoding='utf8')) if args.pacchi else dict(scene={}, frasi={})
    dati['sottotitoli'] = {r['chiave']: r['testo']
                           for nome, righe in gruppi.items() if nome.startswith(('incontri-', 'inviti-', 'misure-', 'incarichi-')) or nome in ('rivali-pista', 'riprese')
                           for r in righe if r.get('lingua', 'it') == 'it'
                           and r['chiave'].split('/', 1)[1] != r['testo']}
    for nome in ('soccorritori', 'imprevisti'):
        for r in gruppi.get(nome, []):
            if r['umore'] == 'radio' and r['chiave'] != r['testo']:
                dati['sottotitoli'][r['chiave']] = r['testo']
    dati['aperture'] = {r['chiave'].split('/', 1)[0] + '/' + r['apre']: nome
                         for nome, righe in gruppi.items() for r in righe if 'apre' in r}
    dati['coppie'] = {z: [a['voce'][0] + b['voce'][0] for a, b in zip(gruppi[z][::2], gruppi[z][1::2])]
                      for z in ('terrazza', 'pista')}
    for nome in args.pacchi or gruppi:
        righe = gruppi[nome]
        genera(righe, args.modello, args.cartella)
        tagli = codifica(args.cartella, nome, righe)
        if nome in ('terrazza', 'pista'):
            assert len(tagli) % 2 == 0
            dati['scene'][nome] = [tagli[i:i+2] for i in range(0, len(tagli), 2)]
        else:
            frasi = dati['frasi']
            for k in list(frasi):
                if frasi[k][0][0] == nome:
                    del frasi[k]
            for r, taglio in zip(righe, tagli):
                lista = frasi.setdefault(r['chiave'], [])
                if lista and lista[0][0] != nome:
                    raise ValueError('Tenere insieme tutte le varianti di ' + r['chiave'])
                lista.append(taglio)
    INDICE.write_text(json.dumps(dati, ensure_ascii=False, indent=1), encoding='utf8')


if __name__ == '__main__':
    main()
