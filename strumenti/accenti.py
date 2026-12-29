"""Gli accenti del cast. Il testo a schermo non cambia: cambia solo come viene scritto per chi lo legge ad alta voce.

Ogni accento torna (lingua, testo da leggere). Mani leggere: devono dire da dove viene la persona, non farne una macchietta.
python strumenti/accenti.py   li mostra tutti sulla stessa frase
"""
import re

V = 'aeiouàèéìòóùAEIOU'
vocali = f'[{V}]'


def _cambia(t, regole):
    for a, b in regole:
        t = re.sub(a, b, t)
    return t


def _come(m, s):
    return s[0].upper() + s[1:] if m.group(0)[0].isupper() else s


def _parole(t, D):
    return re.sub(r"[A-Za-zÀ-ú]+", lambda m: _come(m, D[m.group(0).lower()]) if m.group(0).lower() in D else m.group(0), t)


def altoatesino(t):
    """Chi pensa in tedesco e parla italiano: l'italiano scritto come lo leggerebbe un tedesco, poi letto davvero in tedesco."""
    # Le frasi già tedesche restano com'erano; l'acca di «ho» non si sente nemmeno da chi pensa in tedesco.
    if re.search(r'\b(Hörst|Eins|Danke|Guten|Servus|Nein|Schnell)\b', t):
        pezzi = re.findall(r'[^.!?…]+[.!?…]*\s*', t)
        return 'de', ''.join(p if re.search(r'\b(Hörst|Eins|Danke|Guten|Servus|Nein|Schnell)\b', p) else altoatesino(p)[1] for p in pezzi)
    t = re.sub(r"\b([Hh])(o|ai|a|anno)\b", lambda m: m.group(2).capitalize() if m.group(1) == 'H' else m.group(2), t)
    # I suoni già tradotti diventano segni 1-6, così le regole dopo non li toccano più.
    t = _cambia(t.replace('’', "'"), [
        (r"(?i)c'è", '1eh'), (r"(?i)c'era", '1era'), (r'(?i)sci(?=[aou])', '2'), (r'(?i)sc(?=[eiéèì])', '2'),
        (r'(?i)gli(?=[aeou])', '3'), (r'(?i)gli\b', '3i'), (r'(?i)gn', '4'),
        (r'(?i)c?ci(?=[aou])', '1'), (r'(?i)c?c(?=[eiéèì])', '1'), (r'(?i)ggi(?![aouàòù])', 'd5i'), (r'(?i)g?gi(?=[aouàòù])', '5'), (r'(?i)g?g(?=[eiéèì])', '5'),
        (r'(?i)c?chi(?=[aouàòù])', 'kj'), (r'(?i)c?ch(?=[eiéèì])', 'k'), (r'(?i)g?gh(?=[eiéèì])', 'g'), (r'(?i)qu', 'ku'), (r'(?i)cc', 'ck'), (r'(?i)c', 'k'),
        (r'(?i)zz', 'tz'), (r'(?i)v', 'w'), (r"(?<=[a-zA-Z])'(?=\w)", ''),
        ('à', 'ah'), ('[èéÈ]', 'eh'), ('ì', 'ih'), ('[òó]', 'oh'), ('ù', 'uh'),
        ('1', 'tsch'), ('2', 'sch'), ('3', 'lj'), ('4', 'nj'), ('5', 'dsch')])
    return 'de', re.sub(r'(^|[.!?…]\s+)([a-z])', lambda m: m.group(1) + m.group(2).upper(), t)


def lieve(t):
    """L'altoatesino di chi parla bene italiano: si legge in italiano, con le doppie corte e «gli» quasi «li». Si usa quando la lettura tedesca si mangia una parola."""
    t = re.sub(rf'(?<={vocali})([bdfglmnprtv])\1(?={vocali})', r'\1', t)
    return 'it', re.sub(r'\b([Gg])li\b', lambda m: 'Li' if m.group(1) == 'G' else 'li', t)


def romagnolo(t):
    """Vocali larghe, zeta che diventa esse, e la esse strascicata una volta per frase: di più sarebbe una macchietta."""
    t = _parole(t, {'perché': 'parchè', 'bello': 'bèl', 'bella': 'bèla', 'questo': 'quèsto', 'questa': 'quèsta', 'bene': 'bèn', 'adesso': 'adès', 'dentro': 'dèntro', 'sempre': 'sèmpre'})
    t = _cambia(t, [(rf'(?<={vocali})zz(?={vocali})', 'ss'), (rf'(?<={vocali})([dlmnt])\1(?={vocali})', r'\1')])
    return 'it', re.sub(r'[^.!?…]+', lambda m: re.sub(r'\b([sS])(?=[aou]\w{2})', lambda q: 'Sci' if q.group(1) == 'S' else 'sci', m.group(0), count=1), t)


def veneto(t):
    """Le doppie si accorciano e la cadenza sale."""
    return 'it', re.sub(rf'(?<={vocali})([bcdfglmnprtvz])\1(?={vocali}|[rlh])', r'\1', t)


def milanese(t):
    """Vocali larghe dove gli altri le stringono, strette dove le allargano."""
    return 'it', _parole(t, {'perché': 'perchè', 'tre': 'trè', 'bene': 'béne', 'sempre': 'sémpre', 'cento': 'cénto', 'dietro': 'diétro', 'niente': 'niénte', 'davvero': 'davèro', 'questo': 'quèsto', 'questa': 'quèsta', 'quello': 'quèllo', 'quella': 'quèlla', 'nemmeno': 'nemèno', 'ventotto': 'ventòtto', 'verde': 'vèrde', 'me': 'mè', 'te': 'tè', 'gente': 'génte', 'tempo': 'témpo', 'senti': 'sénti', 'meno': 'mèno', 'vero': 'vèro', 'neve': 'nève', 'sera': 'sèra'})


def romano(t):
    """La ci morbida fra due vocali, la b e la g doppie."""
    t = re.sub(rf'(?<={vocali})c(?=[ei])', 'sc', t)
    return 'it', re.sub(rf'(?<={vocali})([bB])(?={vocali})', r'\1\1', t)


def meridionale(t):
    """Le consonanti dopo la nasale si ammorbidiscono, b e g raddoppiano. Un maresciallo del Sud che ci tiene a parlare bene."""
    t = _cambia(t, [(rf'(?<={vocali})n[t](?={vocali})', 'nd'), (rf'(?<={vocali})mp(?={vocali})', 'mb'), (rf'(?<={vocali})([b])(?={vocali})', r'\1\1'), (rf'(?<={vocali})g(?=[ei])', 'gg')])
    return 'it', t


def toscano(t):
    """La c aspirata fra due vocali, anche fra una parola e l'altra."""
    return 'it', re.sub(rf'(?<={vocali})(\s?)c(?=[aouh])h?', r'\1h', t)


def trentino(t):
    """Doppie corte e finali asciutte: vicino al veneto, ma senza cantare."""
    return 'it', re.sub(rf'(?<={vocali})([dfgmnptvz])\1(?={vocali})', r'\1', t)


def pulito(t):
    return 'it', t


ACCENTI = {f.__name__: f for f in (pulito, altoatesino, romagnolo, veneto, milanese, romano, meridionale, toscano, trentino)}

if __name__ == '__main__':
    import sys
    sys.stdout.reconfigure(encoding='utf8')
    assert altoatesino('C’è chi vince sciando.')[1] == 'Tscheh ki wintsche schando.'
    assert altoatesino('Gli occhiali, già.')[1] == 'Lji okjali, dschah.'
    assert altoatesino('Oggi chiude.')[1] == 'Oddschi kjude.'
    assert altoatesino('Bomba. Hörst du das auch? Ho capito.')[1] == 'Bomba. Hörst du das auch? O kapito.'
    assert toscano('la casa')[1] == 'la hasa' and veneto('tutto bello')[1] == 'tuto belo' and meridionale('gente contenta')[1] == 'gende condenda'
    assert pulito('Ciao.') == ('it', 'Ciao.')
    for n, f in ACCENTI.items():
        for t in ('Se si vince, si vince sciando. C’è un cancello giù in fondo, perché la gente non ascolta.', 'Dieci sci belli, tutti della stessa casa. Gli occhiali che cercavi sono là.'):
            print(n.ljust(12), *f(t))
