"""Il copione per dare ai sei passanti una voce sola: le frasi dei dialoghi di tutti i giorni, da rifare col timbro che hanno nella storia.

python strumenti/copione-passanti.py   legge src/battute-incise.json e prove/testi-voce.json, scrive strumenti/battute-passanti.json per strumenti/timbri.py incidi.
Si incide quello che si legge nei sottotitoli; `chiave` e `pacco` dicono dove rimettere la voce.
"""
import collections
import json
from pathlib import Path

QUI = Path(__file__).resolve().parents[1]
# gli umori vecchi portati su quelli di timbri.py
UMORI = {None: None, 'serio': 'serio', 'sornione': 'sornione', 'felice': 'felice', 'triste': 'triste', 'preoccupato': 'preoccupato', 'seccato': 'seccato', 'stupito': 'stupito', 'arrabbiato': 'arrabbiato',
         'saluta': 'felice', 'curiosa': None, 'curioso': None, 'calma': None, 'calmo': None, 'amichevole': 'felice', 'entusiasta': 'felice', 'allegro': 'felice', 'allegra': 'felice', 'ironico': 'sornione', 'ironica': 'sornione', 'pensieroso': 'serio', 'pensosa': 'serio', 'deluso': 'triste', 'delusa': 'triste', 'offeso': 'seccato', 'offesa': 'seccato', 'spavento': 'preoccupato', 'paura': 'preoccupato', 'sorpreso': 'stupito', 'sorpresa': 'stupito',
         'spiega': 'serio', 'deciso': 'serio', 'dito': 'seccato', 'protesta': 'seccato', 'no': 'seccato', 'sfida': 'sornione', 'sfottò': 'sornione', 'esulta': 'felice', 'proposta': 'felice', 'grazie': 'felice', 'incredulo': 'stupito', 'stupore': 'stupito', 'lamenti': 'triste', 'urlo': 'arrabbiato',
         'consiglio': None, 'radio': None, 'incontri': None, 'chiede': None, 'imprese': None}
# tono (Hz) e lettere al secondo misurati nella storia: l'incisione scarta le prese che se ne allontanano
SUOI = {'p0': (112, 11.4), 'p1': (240, 12.1), 'p2': (90, 9.8), 'p3': (81, 11.2), 'p4': (181, 10.4), 'p5': (126, 13.9)}
I = json.loads((QUI / 'src/battute-incise.json').read_text(encoding='utf8'))
T = json.loads((QUI / 'prove/testi-voce.json').read_text(encoding='utf8'))
sue = {k for k, v in I['frasi'].items() if k.split('/')[0] in SUOI and not v[0][0].startswith('storia26-')}  # la storia ha già i timbri giusti
R, ignoti = [], collections.Counter()
for r in T:
    k = r.get('chiave')
    if k not in sue:
        continue
    if r.get('umore') not in UMORI:
        ignoti[r.get('umore')] += 1
    R.append({'chi': k.split('/')[0], 'testo': r.get('leggi') or r['testo'], 'lingua': r.get('lingua', 'it'), 'umore': UMORI.get(r.get('umore')), 'dove': 'passanti', 'tono': SUOI[k[:2]][0], 'passo': SUOI[k[:2]][1], 'chiave': k, 'pacco': r['pacco']})
visto = {q['chiave'] for q in R}
(QUI / 'strumenti/battute-passanti.json').write_text('[\n' + ',\n'.join('  ' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in R) + '\n]\n', encoding='utf8')
print(len(R), 'frasi su', len(sue), '· senza testo:', sorted(sue - visto)[:4], '· umori non previsti:', dict(ignoti), '· lettere', sum(len(q['testo']) for q in R))
print(collections.Counter(q['umore'] for q in R), collections.Counter(q['lingua'] for q in R), 'sottotitolo diverso', sum(I['sottotitoli'].get(q['chiave'], q['chiave'][3:]) != q['testo'] for q in R))
