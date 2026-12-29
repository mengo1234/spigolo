"""Cerca fra le battute incise quelle dubbie: parole perse (i numeri in cifre non contano), tono o velocità lontani da chi parla.

python strumenti/controlla-incise.py CARTELLA [ALTRE] [--scrivi strumenti/rifai.json]   le ultime cartelle vincono; --scrivi prepara l'elenco per timbri.py incidi (tono e passo per numero).
"""
import json
import math
import re
import statistics as st
import sys
import unicodedata
from pathlib import Path

A = sys.argv[1:] if __name__ == '__main__' else []
scrivi = A.pop(A.index('--scrivi') + 1) if '--scrivi' in A else None
A = [a for a in A if a != '--scrivi']
Q = {}
for c in A:
    for f in Path(c).glob('**/parte-*.json'):
        Q |= {q['n']: q for q in json.loads(f.read_text(encoding='utf8'))}
U = 'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split()
D = ',,venti trenta quaranta cinquanta sessanta settanta ottanta novanta'.replace(',,', '  ').split(' ')


def numero(n):
    if n < 20:
        return U[n]
    if n < 100:
        d, u = D[n // 10], n % 10
        return d if not u else (d[:-1] if u in (1, 8) else d) + U[u]
    if n < 1000:
        return ('' if n < 200 else U[n // 100]) + 'cento' + (numero(n % 100) if n % 100 else '')
    return ('mille' if n < 2000 else numero(n // 1000) + 'mila') + (numero(n % 1000) if n % 1000 else '')


def suono(t):
    t = re.sub(r'\d+', lambda m: ' ' + numero(int(m[0])) + ' ' if int(m[0]) < 10**6 else m[0], t)
    t = unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()
    t = re.sub('[^a-z]', '', t)
    return re.sub(r'(.)\1', r'\1', t.replace('k', 'c').replace('h', '').replace('j', 'i').replace('y', 'i'))


def lontano(a, b):
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, r[0] = r[0], i
        for j, y in enumerate(b, 1):
            p, r[j] = r[j], min(r[j] + 1, r[j - 1] + 1, p + (x != y))
    return r[-1]


def distanza(testo, sentito):
    a = suono(testo)
    return lontano(a, suono(sentito)) / max(1, len(a))


lettere = lambda q: len(re.findall(r'\w', q['testo'])) / q['dura']
F0 = {c: q.get('tono') for q in Q.values() for c in [q['chi']]}
F0 = {c: v or st.median(q['f0'] for q in Q.values() if q['chi'] == c) for c, v in F0.items()}
PA = {c: st.median(lettere(q) for q in Q.values() if q['chi'] == c) for c in F0}
male = {}
for n, q in sorted(Q.items()):
    a, b, w = suono(q['testo']), suono(q['sentito']), []
    e = lontano(a, b)
    if e > max(2, .14 * len(a)):
        w.append(f'parole {e}/{len(a)}')
    if abs(math.log2(max(q['f0'], 1) / F0[q['chi']])) > .45:
        w.append(f"tono {q['f0']} su {F0[q['chi']]:.0f}")
    if len(a) > 7 and not .5 < lettere(q) / PA[q['chi']] < 1.6:
        w.append(f"passo {lettere(q):.0f} su {PA[q['chi']]:.0f}")
    if w:
        male[n] = [F0[q['chi']], round(PA[q['chi']], 1)]
        print(n, q['chi'], q['umore'], ' · '.join(w), '|', q['testo'], '=>', q['sentito'])
if A:
    print(len(Q), 'battute,', len(male), 'dubbie', {c: (round(st.median(q['f0'] for q in Q.values() if q['chi'] == c)), round(PA[c], 1)) for c in sorted(F0)})
if scrivi:
    Path(scrivi).write_text(json.dumps(male), encoding='utf8')
