"""Incide le voci nuove da far ascoltare, senza toccare quelle del gioco.

python strumenti/incidi-campioni.py /percorso/supertonic-3 /percorso/ciak [id ...]
Legge prove/ascolto-audio/copione.json e scrive lì accanto i file -nuova.mp3.
Le prese grezze restano in ciak: per rifarne una si cancella il suo wav. Con
qualche id si incidono solo quelle, così più processi lavorano insieme.
Servono gli stessi pacchetti di incidi-voci.py.
"""
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

QUI = Path(__file__).resolve().parent
DOVE = QUI.parent / 'prove/ascolto-audio'
spec = importlib.util.spec_from_file_location('incidi', QUI / 'incidi-voci.py')
incidi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(incidi)

righe = json.loads((DOVE / 'copione.json').read_text(encoding='utf8'))
scelte = set(sys.argv[3:])
righe = [r for r in righe if not scelte or r['id'] in scelte]
cartella = Path(sys.argv[2])
cartella.mkdir(parents=True, exist_ok=True)
incidi.genera(righe, Path(sys.argv[1]), cartella)
for r in righe:
    y = incidi.monta(cartella / (r['id'] + '.wav'))
    if r['personaggio'] == 'milo':  # lo stesso colore che incidi-voci.py dà a Milo
        y = incidi.signal.resample_poly(y, 100, 105)
    # Il montaggio pareggia ogni battuta. La forza, in dB, ridà a un urlo e a un sussurro il loro volume.
    y = .86*np.tanh(y * 10**(r.get('forza', 0)/20) / .86)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(incidi.R), '-ac', '1', '-i', 'pipe:0',
                    '-b:a', '96k', str(DOVE / (r['id'] + '-nuova.mp3'))], input=y.astype('<f4').tobytes(), check=True)
    print(r['id'], flush=True)
