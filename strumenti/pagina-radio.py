"""La pagina d'ascolto della radio, un file solo.

python strumenti/pagina-radio.py CARTELLA   (la cartella col giro Mac: radio-*-dopo.webm e radio-dopo.json). Serve ffmpeg. Scrive prove/ascolto-radio.html
"""
import base64
import html
import json
import subprocess
import sys
from pathlib import Path

qui, giro = Path(__file__).resolve().parents[1], Path(sys.argv[1])
esito = json.loads(next(giro.rglob('radio-dopo.json')).read_text(encoding='utf8'))
indice = json.loads((qui / 'src/radio-indice.json').read_text(encoding='utf8'))['voci']
TAPPE = [
    ('La radio', [
        ('biglietteria', 'Alla biglietteria', 'L’altoparlante sulla facciata: stretto, con il ritorno della parete.'),
        ('rifugio_fuori', 'Fuori dal rifugio', 'La stessa radio attraverso il muro.'),
        ('rifugio_dentro', 'Dentro il rifugio', 'Si entra, la radio sta sul banco. L’oste parla e lei si abbassa.'),
        ('gatto_valle', 'Radio Valle, nella cabina del gatto', 'Swing, Vera al microfono. A metà si stacca una valanga.'),
        ('gatto_notte', 'Quota Notte', 'Si cambia stazione: piano elettrico lento, e Otto che parla poco.'),
        ('gatto_garage', 'Garage Giovo', 'Rock da officina, Duccio. Poi in valle sparisce un’auto.'),
        ('gatto_parlano', 'Qualcuno parla', 'Tre frasi del maestro: la radio gli fa posto.'),
        ('gatto_caccia', 'Inseguiti', 'La musica della caccia entra, la radio resta sotto.'),
        ('scendi', 'Si scende dal gatto', 'La radio resta accesa in cabina, e la si lascia indietro.'),
        ('quota', 'In quota', 'Il segnale va e viene.'),
        ('terrazza', 'Alla terrazza in festa', 'Qui comanda la musica della festa: la radio tace.'),
    ]),
    ('Due suoni mai registrati prima in partita', [
        ('neve_bagnata', 'Neve bagnata', 'La neve pesante del pomeriggio sotto gli sci.'),
        ('campana', 'La campana delle ore', 'In paese, alle undici.'),
    ]),
]
tappe = {t['nome']: t for t in esito['tappe']}
NOMI = {'valle': 'Radio Valle', 'notte': 'Quota Notte', 'garage': 'Garage Giovo'}


def che(o):
    """Dalla scaletta del gioco alle parole di chi ascolta."""
    dove, st, pezzi = (o.split(' ', 2) + ['', ''])[:3]
    p = [x for x in pezzi.split('+') if x]
    v = next((x for x in p if x in indice), None)
    if v:
        return {'fatto': 'Notizia', 'coda': 'Notizia', 'spot': 'Pubblicità', 'neve': 'Bollettino neve', 'tempo': 'Il tempo', 'ora': 'L’ora', 'notizie': 'Notizie'}.get(v.split('-')[0], 'Conduttore')
    return 'Sigla' if p and p[0].startswith('sigla') else 'Musica' if p else None


corpo, secondi, n = '', 0, 0
for titolo, L in TAPPE:
    corpo += f'<h2>{titolo}</h2>'
    for nome, t, nota in L:
        f = next(giro.rglob(f'radio-{nome}-dopo.webm'), None)
        if not f or nome not in tappe:
            print('manca', nome)
            continue
        q = tappe[nome]
        suono = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', 'pipe:1'], capture_output=True, check=True).stdout
        secondi += q['misure']['secondi']
        S, capitoli, ultimo = q['stato'].get('scaletta') or [], '', None
        for da, o in S:
            c = che(o)
            if c and c != ultimo and da < q['misure']['secondi'] - 1:
                capitoli += f'<button data-s="{max(0, da):.1f}">{int(da) // 60}:{int(da) % 60:02} {c}</button>'
            ultimo = c or ultimo
        n += 1
        corpo += f'<section><h3>{html.escape(t)}</h3><p>{html.escape(nota)}</p><audio controls preload="none" aria-label="{html.escape(t)}" src="data:audio/mpeg;base64,{base64.b64encode(suono).decode()}"></audio>' + (f'<div class="capitoli">{capitoli}</div>' if capitoli else '') + '</section>'
stile = ''':root{--f:#f3f6f9;--c:#fff;--t:#1b2733;--g:#566575;--l:#d5dee7;--b:#0b5fa5}@media(prefers-color-scheme:dark){:root{--f:#121a22;--c:#1b2631;--t:#e8eef4;--g:#a3b2c0;--l:#31404e;--b:#6db5f2;color-scheme:dark}}
*{box-sizing:border-box}body{font:17px/1.45 system-ui,sans-serif;margin:0 auto;max-width:760px;padding:24px 16px 60px;background:var(--f);color:var(--t)}h1{margin:0 0 4px;font-size:28px}h2{margin:36px 0 4px;font-size:21px}h3{margin:0;font-size:18px}p{margin:4px 0}.nota,section p{color:var(--g)}section{background:var(--c);border:1px solid var(--l);border-radius:8px;margin:12px 0 0;padding:14px}audio{width:100%;margin-top:8px}
.capitoli{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}button{font:inherit;font-size:16px;min-height:44px;padding:0 12px;border-radius:8px;border:1px solid var(--l);background:none;color:var(--b);cursor:pointer;font-variant-numeric:tabular-nums}button:focus-visible{outline:3px solid var(--b);outline-offset:2px}'''
script = '''const A=[...document.querySelectorAll('audio')];for(const a of A)a.onplay=()=>A.forEach(b=>b!==a&&b.pause());for(const b of document.querySelectorAll('button'))b.onclick=()=>{const a=b.closest('section').querySelector('audio'),t=+b.dataset.s,vai=()=>{a.currentTime=t;a.play()};if(a.readyState)vai();else{a.onloadedmetadata=()=>{a.onloadedmetadata=null;vai()};a.load()}}'''
a = qui / 'prove/ascolto-radio.html'
a.write_text(f'<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spigolo, la radio della valle</title>\n<style>{stile}</style>\n<h1>La radio della valle</h1><p class="nota">{round(secondi / 60)} minuti registrati dal gioco mentre gira. I pulsanti portano al punto della registrazione.</p>{corpo}<script>{script}</script></html>\n', encoding='utf8')
print(n, 'registrazioni,', round(secondi), 's,', round(a.stat().st_size / 1e6, 1), 'MB')
