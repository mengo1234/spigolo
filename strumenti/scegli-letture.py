"""Dopo un'incisione: dice quali letture non convincono, dalle parole risentite, dal tono e dal passo abituali di quella voce e dal suono.

python strumenti/controlla-suono.py CARTELLA --scrivi suono.json
python strumenti/scegli-letture.py CARTELLA suono.json [dubbie.json]   CARTELLA: quella scaricata, con dentro lite-*/lite/parte-*.json. dubbie.json: numero -> [tono, lettere al secondo], pronto per il giro «rifai» di timbri.py
strumenti/voci-abituali.json: voce -> [tono, lettere al secondo], misurati sulle frasi della gente già nel gioco. Chi non c'è (gli osti) si confronta con le sue letture di oggi.
"""
import glob
import json
import math
import re
import statistics as st
import sys
from importlib import import_module
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
argomenti, sys.argv = sys.argv[1:], ['x']
C = import_module('controlla-incise')
leggi = lambda f: json.loads(Path(f).read_text(encoding='utf8'))
passo = lambda q: len(re.findall(r'\w', q['testo'])) / q['dura']

L = {q['n']: q for f in glob.glob(f'{argomenti[0]}/*/lite/parte-*.json') for q in leggi(f)}
suono, F = {int(k) for k in leggi(argomenti[1])}, leggi(Path(__file__).parent / 'voci-abituali.json')
for v in {q['chi'] for q in L.values()} - set(F):
    F[v] = [st.median(q['f0'] for q in L.values() if q['chi'] == v), st.median(passo(q) for q in L.values() if q['chi'] == v)]
male = {}
for n, q in sorted(L.items()):
    a, b, w = C.suono(q['testo']), C.suono(q['sentito']), []
    e, viva = C.lontano(a, b), bool(re.search('[?!]', q['testo'])) or q['umore'] in ('arrabbiato', 'stupito', 'preoccupato', 'felice')
    if e > max(2, .14 * len(a)):
        w.append(f'parole {e}/{len(a)}')
    if abs(math.log2(max(q['f0'], 1) / F[q['chi']][0])) > (.62 if viva else .45):
        w.append(f"tono {q['f0']}/{F[q['chi']][0]:.0f}")
    if len(a) > 7 and not .5 < passo(q) / F[q['chi']][1] < 1.6:
        w.append(f"passo {passo(q):.0f}/{F[q['chi']][1]:.0f}")
    if n in suono:
        w.append('suono')
    if w:
        male[n] = F[q['chi']]
        print(n, q['chiave'], w, '=>', q['sentito'][:70])
print(len(L), 'letture,', len(male), 'dubbie')
if len(argomenti) > 2:
    Path(argomenti[2]).write_text(json.dumps({str(n): v for n, v in male.items()}), encoding='utf8')
