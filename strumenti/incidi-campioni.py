"""Incide le voci nuove da far ascoltare, senza toccare quelle del gioco.

python strumenti/incidi-campioni.py /percorso/supertonic-3
Legge prove/ascolto-audio/copione.json e scrive lì accanto i file -nuova.mp3.
Servono gli stessi pacchetti di incidi-voci.py.
"""
import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path

QUI = Path(__file__).resolve().parent
DOVE = QUI.parent / 'prove/ascolto-audio'
spec = importlib.util.spec_from_file_location('incidi', QUI / 'incidi-voci.py')
incidi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(incidi)

righe = json.loads((DOVE / 'copione.json').read_text(encoding='utf8'))
with tempfile.TemporaryDirectory() as t:
    cartella = Path(t)
    incidi.genera(righe, Path(sys.argv[1]), cartella)
    for r in righe:
        y = incidi.monta(cartella / (r['id'] + '.wav'))
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(incidi.R), '-ac', '1', '-i', 'pipe:0',
                        '-b:a', '96k', str(DOVE / (r['id'] + '-nuova.mp3'))], input=y.astype('<f4').tobytes(), check=True)
        print(r['id'])
