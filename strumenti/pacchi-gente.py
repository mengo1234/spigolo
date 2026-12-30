"""Monta le voci della gente comune (strumenti/battute-gente.json) in pacchetti piccoli, uno per voce e per gruppo di frasi: in gioco si carica solo quello che serve.

python strumenti/pacchi-gente.py --gruppo N CARTELLA=COPIONE.json [ALTRE]   (le cartelle gente-* scaricate dai giri; quelle dopo vincono). Serve ffmpeg.
Un gruppo per volta (GRUPPI): si toccano solo le sue voci, le altre restano come sono; una persona non mescola mai voce nuova e vecchia.
Le battute dubbie stanno in strumenti/voci-dubbie.json e restano fuori. Col quinto gruppo fatto escono le incisioni di prima.
Chi ha un fumetto finisce in public/voci/gente-VOCE-N e in src/voci-gente-indice.json; i dialoghi (fermo, lavori in auto, venditori, risposte scelte) in dialoghi26-* e in src/battute-incise.json.
Dopo: node strumenti/allinea-parlato.mjs --nuove, per la bocca.
"""
import concurrent.futures as cf
import json
import re
import sys
import zlib
from importlib import import_module
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
M = import_module('pacchi-storia')
QUI, R, LUNGO, VUOTO = M.QUI, M.R, 24, .06
DIALOGHI = ('fermo', 'strade-missioni', 'spacciatori', 'scelte di', 'incontri', 'banco')
# quello che si dice di colpo sta nel primo pacchetto, che il gioco tiene pronto per chi è vicino
SUBITO = ('sfiorato', 'urtato', 'scansa-gente', 'attento', 'passoDestra', 'passoSinistra', 'bomba scusa', 'bomba scontro', 'bomba caduta')


GRUPPI = {1: r'[ntb][mf]', 2: r'g\d[mf]', 3: 'bomba', 4: r'(?!p\d).{4,}', 5: r'p\d'}


def gruppo(chi):
    return next(n for n in (1, 2, 3, 5, 4) if re.fullmatch(GRUPPI[n], chi))


VECCHIE = re.compile(r'^(pista-[MF]|compagno-[MF]|tavolo-\w+|servizio-\w+|agente|scuola|festa|istruttore)/')


def togli_vecchie(indice, testi):
    """Le incisioni della gente di prima, uguali per tutti: via le chiavi e i pacchetti che nessun altro usa."""
    usa = lambda: {t[0] for L in indice['frasi'].values() for t in L} | {t[0] for L in indice['scene'].values() for c in L for t in c}
    prima = usa()
    tenute = {k: v for k, v in indice['frasi'].items() if not VECCHIE.match(k)}
    via = prima - {t[0] for L in tenute.values() for t in L} - {t[0] for L in indice['scene'].values() for c in L for t in c}
    # in un pacchetto che resta per altri restano anche i suoi tagli, così testi e tempi continuano a combaciare
    indice['frasi'] = {k: v for k, v in indice['frasi'].items() if k in tenute or any(t[0] not in via for t in v)}
    indice['frasi'] = {k: [t for t in v if t[0] not in via] for k, v in indice['frasi'].items()}
    peso = 0
    for p in via:
        for e in ('ogg', 'm4a'):
            f = QUI / 'public/voci' / f'{p}.{e}'
            if f.exists():
                peso += f.stat().st_size
                f.unlink()
    pc = QUI / 'CREDITI_AUDIO.md'
    s = pc.read_text(encoding='utf8')
    pc.write_text('\n'.join(r for r in s.split('\n') if not (r.startswith('| ') and r[2:].split('.ogg')[0] in via)), encoding='utf8', newline='\n')
    print('tolti', len(via), 'pacchetti di prima,', round(peso / 1e6, 1), 'MB')
    return [r for r in testi if r['pacco'] not in via]


def main(*cartelle):
    assert cartelle[0] == '--gruppo', 'manca --gruppo N'
    ora, cartelle = int(cartelle[1]), cartelle[2:]
    leggi = lambda f, v: json.loads(f.read_text(encoding='utf8')) if f.exists() else v
    pf = QUI / 'strumenti/voci-gruppi.json'
    fatti = sorted({*leggi(pf, []), ora})
    dubbie = set(leggi(QUI / 'strumenti/voci-dubbie.json', []))
    cast, copione = (json.loads((QUI / 'strumenti' / f).read_text(encoding='utf8')) for f in ('cast-timbri.json', 'battute-gente.json'))
    copione = [q for q in copione if gruppo(q['chi']) == ora]
    P = {}
    for c, da in (c.split('=') for c in cartelle):  # il numero n è la riga del copione letto in quel giro: lì c'è scritto se è la seconda lettura
        righe = json.loads(Path(da).read_text(encoding='utf8'))
        for q in M.prese(c):
            assert righe[q['n']]['testo'] == q['testo'], (c, q['n'])
            if q['chiave'] not in dubbie:
                P[q['chiave'], righe[q['n']].get('lettura', 0)] = q
    manca = [q['chiave'] for q in copione if (q['chiave'], q.get('lettura', 0)) not in P and q['chiave'] not in dubbie]
    assert not manca, (len(manca), manca[:5])
    pi, pt = QUI / 'src/battute-incise.json', QUI / 'prove/testi-voce.json'
    indice, testi = json.loads(pi.read_text(encoding='utf8')), json.loads(pt.read_text(encoding='utf8'))
    mio = lambda nome: (m := re.fullmatch(r'(?:gente|dialoghi26)-(.+)-\d+', nome)) and gruppo(m[1]) == ora
    for k in [k for k, v in indice['frasi'].items() if mio(v[0][0])]:
        del indice['frasi'][k]
    testi = [r for r in testi if not mio(r['pacco'])]
    if len(fatti) == len(GRUPPI):
        testi = togli_vecchie(indice, testi)
    gruppi = {}
    for i, q in enumerate(copione + [{**q, 'dove': q['anche']} for q in copione if q.get('anche') and not q.get('lettura')]):  # una frase detta in giro e anche in un dialogo sta in tutti e due i posti
        if (q['chiave'], q.get('lettura', 0)) in P:
            # un dialogo coi carabinieri è di chi parla: se la stessa frase serve anche in pista ci pensa la prima regola
            gruppi.setdefault(('dialoghi26' if q['dove'].startswith(DIALOGHI) else 'gente', q['chi']), []).append((not q['dove'].startswith(SUBITO), i, q))
    prima = leggi(QUI / 'src/voci-gente-indice.json', {'testi': [], 'voci': {}})
    elenco, voci, lavori = {}, {}, []
    for v, righe in prima['voci'].items():
        if gruppo(v) != ora:
            voci[v] = [[elenco.setdefault(prima['testi'][r[0]], len(elenco)), *r[1:]] for r in righe]
    for (che, chi), L in gruppi.items():
        pacchi = [[]]
        for _, _, q in sorted(L, key=lambda x: x[:2]):
            d = P[q['chiave'], q.get('lettura', 0)]['dura'] + VUOTO
            if pacchi[-1] and sum(x[1] for x in pacchi[-1]) + d > (LUNGO if che == 'gente' else 60):
                pacchi.append([])
            pacchi[-1].append((q, d))
        for n, righe in enumerate(pacchi):
            nome, pezzi, da = f'{che}-{chi}-{n}', [], 0
            for q, _ in righe:
                x = P[q['chiave'], q.get('lettura', 0)]
                y, sr = sf.read(x['file'], dtype='float32')
                assert sr == R and x['testo'] == q['testo'] and abs(y).max() < .99, q['chiave']
                if che == 'gente':
                    voci.setdefault(chi, []).append([elenco.setdefault(q['testo'], len(elenco)), n, round(da / R * 1000), int(len(y) / R * 1000)])
                else:
                    indice['frasi'][q['chiave']] = [[nome, round(da / R, 5), round(len(y) / R, 5)]]
                    testi.append({'id': 'dialoghi26-%08x' % zlib.crc32(q['chiave'].encode()), 'voce': cast[M.NOMI.get(chi, chi)]['timbro'], 'testo': q['testo'], 'lingua': q['lingua'], 'umore': q['umore'] or 'piano', 'personaggio': M.NOMI.get(chi, chi), 'chiave': q['chiave'], 'pacco': nome})
                pezzi += [y, np.zeros(int(VUOTO * R), np.float32)]
                da += len(y) + int(VUOTO * R)
            lavori.append((nome, np.concatenate(pezzi)))

    def fai(x):
        nome, y = x
        for est, codec, kb in (('ogg', 'libopus', '24k'), ('m4a', 'aac', '28k')):
            for tetto in (.9, .8, .7, .6):
                z = np.where(abs(y) > tetto - .3, np.sign(y) * (tetto - .3 + .3 * np.tanh((abs(y) - tetto + .3) / .3)), y) if tetto < .9 else y
                if M.comprimi(z, QUI / 'public/voci' / f'{nome}.{est}', codec, kb) < .98:
                    break
            else:
                raise SystemExit(f'{nome}: picco troppo alto')

    nuovi = {n for n, _ in lavori}
    with cf.ThreadPoolExecutor(4) as E:
        list(E.map(fai, lavori))
    for f in (QUI / 'public/voci').glob('*'):
        if mio(f.stem) and f.stem not in nuovi:
            f.unlink()  # pacchetti di un montaggio di prima, non più nell'indice
    (QUI / 'src/voci-gente-indice.json').write_text('{"testi":' + json.dumps(list(elenco), ensure_ascii=False, separators=(',', ':')) + ',\n"voci":{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in voci.items()) + '\n}}\n', encoding='utf8', newline='\n')
    pi.write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pt.write_text(json.dumps(testi, ensure_ascii=False, indent=1), encoding='utf8', newline='\n')
    pf.write_text(json.dumps(fatti) + '\n', encoding='utf8', newline='\n')
    peso = sum(f.stat().st_size for n in nuovi for f in (QUI / 'public/voci').glob(n + '.*'))
    print(len(lavori), 'pacchetti,', round(peso / 1e6, 1), 'MB nel gruppo', ora, '- dubbie lasciate fuori:', len({q['chiave'] for q in copione} & dubbie))
    print('gruppi fatti', fatti, '- tutta la gente', round(sum(f.stat().st_size for f in (QUI / 'public/voci').glob('*') if f.name.startswith(('gente-', 'dialoghi26-'))) / 1e6, 1), 'MB')


if __name__ == '__main__':
    main(*sys.argv[1:])
