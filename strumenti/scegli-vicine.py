"""Sceglie i timbri della gente comune fra quelli già misurati (timbri.py cerca), lontani fra loro e da quelli dei personaggi.

python strumenti/scegli-vicine.py CARTELLA_MISURE   aggiorna strumenti/cast-timbri.json: aggiunge solo chi manca.
Miscele dei dieci timbri di serie di Supertonic 3: nessuna registrazione di persone, nessun clone.
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from timbri import buoni

# sesso, altezza in Hz, corporatura (gola), ritmo, accento, età, frase di prova. 1 timido, 2 sbruffone, 3 adulto e genitore, n anziano, t turista di lingua tedesca, b bambino
GENTE = {
    'g1m': ('M', 152, .97, 1.04, 'pulito', 'giovane', 'Scusi, non riuscivo a fermarmi. Tutto bene?'),
    'g2m': ('M', 126, 1.06, 1.08, 'romano', 'adulto', 'Però. Vediamo se tieni. Ci vediamo in fondo!'),
    'g3m': ('M', 110, 1.08, .98, 'trentino', 'adulto', 'Fermi. Prima guardiamo su. Tutti insieme, quando dico io.'),
    'g1f': ('F', 222, .93, 1.04, 'pulito', 'giovane', 'Mamma mia, che spavento. Andavo piano, io.'),
    'g2f': ('F', 196, 1.02, 1.08, 'milanese', 'adulto', 'Ma dove guardi? La pista è larga, sai?'),
    'g3f': ('F', 178, 1.06, .98, 'veneto', 'adulto', 'Guanti. Tutti. In fila, che si scende.'),
    'nm': ('M', 98, 1.03, .88, 'trentino', 'anziano', 'Scio qui da quarant’anni, io. Vada piano, che è lunga.'),
    'nf': ('F', 162, 1.05, .88, 'veneto', 'anziano', 'Una volta si salutava, almeno. Lo vede il tetto? È quello.'),
    'tm': ('M', 118, 1.0, .96, 'altoatesino', 'adulto', 'Oggi la neve è molto bella. Lei è di qui?'),
    'tf': ('F', 204, .98, .98, 'altoatesino', 'adulto', 'Scusi, manca ancora tanto al rifugio?'),
    'bm': ('F', 238, .80, 1.0, 'pulito', 'bambino', 'Io! No, è una roccia. Quanto manca?'),
    'bf': ('F', 262, .78, 1.02, 'pulito', 'bambino', 'Ho vinto! Adesso prendiamo la cioccolata?'),
    'fermo-moroder': ('M', 116, 1.1, .94, 'trentino', 'adulto', 'Buongiorno. Va tutto bene? Dobbiamo parlare un attimo.'),
    'fermo-costa': ('M', 134, 1.0, .98, 'meridionale', 'adulto', 'Capisco. Teniamo conto anche di questo. Vada piano.'),
    'fermo-pichler': ('M', 102, .95, 1.02, 'altoatesino', 'adulto', 'Documento. Non mi racconti storie, lo sappiamo.'),
    'fermo-sanna': ('M', 144, 1.04, .98, 'toscano', 'adulto', 'Che fretta, eh? Io a quest’ora volevo un caffè.'),
    'fermo-rinaldi': ('M', 122, .92, 1.03, 'romano', 'adulto', 'Bella storia. Peccato che la sappiamo già diversa.'),
    'larice': ('M', 92, 1.12, .9, 'pulito', 'anziano', 'Piano, piano, che la neve non scappa. Ti riconosco dal passo.'),
    'mirte': ('F', 186, 1.0, 1.12, 'pulito', 'adulto', 'Offerta del minuto, e il minuto è già cominciato!'),
    'luis': ('M', 120, 1.13, 1.0, 'altoatesino', 'adulto', 'Fatto. Fra dieci minuti torno una persona. Greta è arrabbiata?'),
    'agnes': ('F', 172, .94, .86, 'trentino', 'anziano', 'Si dice «la sente». Sessant’anni, e ancora sbagli.'),
    # i Krampus del villaggetto (krampus-giornata.js, CHI). Gli accenti restano puliti: persone sotto una maschera, mai macchiette
    'murl': ('M', 84, 1.14, .86, 'pulito', 'adulto', 'Il fuoco fatto bene. E tutti a casa, la sera.'),
    'vroni': ('F', 200, .98, 1.12, 'pulito', 'adulto', 'Il berretto lo rivuoi? Allora vieni a prenderlo.'),
    'zottel': ('M', 102, 1.16, .92, 'pulito', 'adulto', 'Uno che guarda o ha da mangiare o vuole menarsi.'),
    'zack': ('M', 138, 1.0, 1.14, 'pulito', 'giovane', 'Hai visto che salto? No? Allora lo rifaccio.'),
    'perchta': ('F', 164, 1.08, .94, 'pulito', 'anziano', 'Copriti il collo. Non te lo dico due volte.'),
    'lumpi': ('M', 156, .96, 1.05, 'pulito', 'giovane', 'Io sono il terrore dell’inverno! Aspetta, come faceva?'),
    'gidi': ('M', 107, 1.12, .98, 'pulito', 'adulto', 'Tieni l’asse. No, dall’altra parte. Ecco, adesso è un incastro.'),
    'urschl': ('F', 186, .97, 1.04, 'pulito', 'adulto', 'Senti il motore? Gira tondo. Allora non toccarlo.'),
    'hias': ('M', 146, 1.04, 1.12, 'pulito', 'giovane', 'Scommetto che non resisti nemmeno fino a...'),
    'burga': ('F', 174, 1.12, 1.06, 'pulito', 'adulto', 'Batti le mani! A tempo, però. Uno, due, e balla!'),
    'vigil': ('M', 101, 1.0, .82, 'pulito', 'anziano', 'Nel settantotto ho vinto tutto. Anche quello che non c’era.'),
    'nandl': ('F', 228, .93, 1.1, 'pulito', 'adulto', 'Fermo così! Ti manca solo un po’ di rosso.'),
}


def main(cartella):
    p = Path(__file__).parent / 'cast-timbri.json'
    cast = json.loads(p.read_text(encoding='utf8'))
    pool = {k: m for f in Path(cartella).glob('**/timbri-*.json') for k, m in json.loads(f.read_text(encoding='utf8')).items()}
    unita = lambda e: np.array(e) / np.linalg.norm(e)
    presi = {c: unita(pool[v['timbro']]['e']) for c, v in cast.items() if v['timbro'] in pool}
    manca, B = [k for k in GENTE if k not in cast], {k: {**m, 'e': unita(m['e'])} for k, m in buoni(pool).items() if k not in {v['timbro'] for v in cast.values()}}
    N, caso = list(B), np.random.default_rng(5)
    E = np.array([B[k]['e'] for k in N])
    def costo(c):
        s, hz, corpo = GENTE[c][:3]
        o = []
        for k in N:
            m = B[k]
            base = m['f0'] * m['corpo'] / corpo if GENTE[c][5] == 'bambino' else m['f0']  # ai bambini si accorcia la gola: la voce sale con lei
            o.append(1e3 if m['sesso'] != s else .35 * max(0, abs(12 * np.log2(base / (hz if corpo > .85 else 295))) - .7)**2 + (0 if corpo < .85 else 8 * (m['corpo'] - corpo)**2) + max(0, .9 - m['pulita']) * 6)
        return np.array(o) + sum((10 * np.maximum(0, E @ e - .42)**2 + 60 * np.maximum(0, E @ e - .6)**2 for e in presi.values()), np.zeros(len(N)))
    C, V = np.array([costo(c) for c in manca]), 10 * np.maximum(0, E @ E.T - .4)**2 + 60 * np.maximum(0, E @ E.T - .58)**2
    np.fill_diagonal(V, 1e3)
    meglio, tot = None, 1e9
    for _ in range(4):
        x = np.array([int(np.argmin(C[i] + caso.random(len(N)) * .3)) for i in range(len(manca))])
        conto = lambda x: C[range(len(x)), x].sum() + np.triu(V[np.ix_(x, x)], 1).sum()
        ora = conto(x)
        for g in range(40000):
            i, k = caso.integers(len(x)), caso.integers(len(N))
            a = np.delete(x, i)
            d = C[i, k] - C[i, x[i]] + V[k, a].sum() - V[x[i], a].sum()
            if d < 0 or caso.random() < np.exp(-d / (1.2 * (1 - g / 40000)**3 + 1e-6)):
                x[i], ora = k, ora + d
        if ora < tot:
            meglio, tot = x.copy(), ora
    for i, c in enumerate(manca):
        s, hz, corpo, ritmo, accento, eta, testo = GENTE[c]
        k = N[meglio[i]]
        m, altri = B[k], {**presi, **{manca[j]: E[meglio[j]] for j in range(len(manca)) if j != i}}
        vicino = max(altri, key=lambda a: float(altri[a] @ m['e']))
        cast[c] = {'sesso': {'bm': 'M'}.get(c, s), 'altezza': hz, 'corpo': corpo if eta == 'bambino' else m['corpo'], 'accento': accento, 'ritmo': ritmo, 'testo': testo, 'timbro': k, 'pesi': m['pesi'], 'passo': m['passo'], 'intreccio': m['intreccio'], 'eta': eta}
        print(f"{c:14} {k:8} {m['f0']:4.0f} Hz (voluti {hz})  corpo {m['corpo']:.2f}  il più vicino {vicino} {float(altri[vicino] @ m['e']):.2f}")
    p.write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in cast.items()) + '\n}\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    main(sys.argv[1])
# hias e hois (i gemelli) sono scelti a mano: timbri fratelli (M2-122 e M4-120, somiglianza 0,82), Hias con la gola accorciata a 0,97 per stare tre semitoni più in alto
