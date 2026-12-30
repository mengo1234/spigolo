"""La pagina d'ascolto delle voci della gente: un solo file, si apre senza rete.

python strumenti/pagina-gente.py USCITA.html CARTELLA [ALTRE] [suoni=CARTELLA]   (suoni: i wav di prove/krampus-suoni.mjs; le cartelle gente-* scaricate dai giri). Serve ffmpeg.
"""
import base64
import html
import json
import subprocess
import sys
from importlib import import_module
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
prese = import_module('pacchi-storia').prese
CHI = [
    ('g1m', 'Ragazzo timido'), ('g1f', 'Ragazza timida'), ('g2m', 'Sbruffone'), ('g2f', 'Sbruffona'), ('g3m', 'Papà, maestro, soccorso'), ('g3f', 'Mamma, maestra, soccorso'),
    ('nm', 'Nonno'), ('nf', 'Nonna'), ('tm', 'Turista tedesco'), ('tf', 'Turista tedesca'), ('bm', 'Bambino'), ('bf', 'Bambina'),
    ('fermo-moroder', 'Carabiniere Moroder'), ('fermo-pichler', 'Carabiniere Pichler'), ('fermo-costa', 'Carabiniere Costa'), ('fermo-sanna', 'Carabiniere Sanna'), ('fermo-rinaldi', 'Carabiniere Rinaldi'),
    ('larice', 'Larice'), ('mirte', 'Turbo'), ('luis', 'Luis'), ('agnes', 'Agnes'), ('bomba', 'Bomba, quando risponde'),
    ('murl', 'Krampus: Murl, il capo'), ('vroni', 'Krampus: Vroni'), ('zottel', 'Krampus: Zottel'), ('zack', 'Krampus: Zack'), ('perchta', 'Krampus: Perchta'), ('lumpi', 'Krampus: Lumpi'), ('gidi', 'Krampus: Gidi'),
    ('urschl', 'Krampus: Urschl'), ('hias', 'Krampus: Hias'), ('hois', 'Krampus: Hois'), ('burga', 'Krampus: Burga'), ('vigil', 'Krampus: Vigil'), ('nandl', 'Krampus: Nandl'),
]
SUONI = [('ferro', 'Campanaccio di ferro'), ('bronzo', 'Campana di bronzo'), ('corno', 'Il corno che chiama i rinforzi'), ('cornoRotto', 'Il corno interrotto'), ('martello', 'Ploff batte il campanaccio'), ('urla', 'Arrivano gli altri'), ('mazza', 'Mazza'), ('verghe', 'Verghe'), ('forcone', 'Forcone'), ('catena', 'Catena'), ('pala', 'Pala'), ('slittino', 'Slittino'), ('para', 'Lo slittino para'), ('tiro', 'Fionda'), ('ghiaccio', 'Palla di ghiaccio'), ('fucile', 'Vecchio fucile'), ('tamburo', 'Tamburo di Burga'), ('russa', 'Chi russa'), ('rutto', 'Il rutto'), ('crepa', 'Il ghiaccio del tunnel')]


def mp3(f):
    x = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-c:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', 'pipe:1'], stdout=subprocess.PIPE, check=True).stdout
    return 'data:audio/mpeg;base64,' + base64.b64encode(x).decode()


def main(uscita, *cartelle):
    P, suoni = {}, None
    dubbie = set(json.loads(Path('strumenti/voci-dubbie.json').read_text(encoding='utf8')))
    for c in cartelle:
        if c.startswith('suoni='):
            suoni = Path(c[6:])
            continue
        for q in prese(c):
            P[q['chiave'], q.get('lettura', 0)] = q
    righe = []
    for chi, nome in CHI:
        L = [q for q in P.values() if q['chi'] == chi and 1.2 < q['dura'] < 6 and q['chiave'] not in dubbie]
        scelte, umori = [], set()
        for q in sorted(L, key=lambda q: (q['umore'] in (None, 'serio'), -q['dura'])):  # una per umore, prima le più vive
            if q['umore'] not in umori:
                umori.add(q['umore'])
                scelte.append(q)
        scelte = (scelte + [q for q in L[:: max(1, len(L) // 5)] if q not in scelte])[:5]
        if scelte:
            righe.append(f'<section><h2>{html.escape(nome)}</h2>' + ''.join(f'<button data-a="{mp3(q["file"])}">{html.escape(q["testo"])}</button>' for q in scelte) + '</section>')
    if suoni:
        righe.append('<section><h2>I suoni dei Krampus</h2>' + ''.join(f'<button data-a="{mp3(suoni / (n + "-0.wav"))}">{html.escape(t)}</button>' for n, t in SUONI) + '</section>')
    Path(uscita).write_text('''<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Spigolo: le voci della gente</title>
<style>body{margin:0 auto;max-width:46rem;padding:1.5rem 1rem 4rem;font:17px/1.5 system-ui,sans-serif;background:#f4f7fa;color:#17212b}h1{font-size:1.6rem;margin:0 0 .3rem}h2{font-size:1.05rem;margin:1.6rem 0 .5rem}
button{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:#fff;border:1px solid #cdd8e2;border-radius:8px;padding:.6rem .8rem;margin:.35rem 0;cursor:pointer}button.ora{border-color:#0b63b0;background:#e3f0fc}button:focus-visible{outline:3px solid #0b63b0}
#tutte{background:#0b63b0;color:#fff;font-weight:600;width:auto}@media(prefers-color-scheme:dark){body{background:#10171e;color:#e6edf3}button{background:#1a242e;border-color:#33424f}button.ora{background:#16395a}}</style>
<h1>Le voci della gente</h1><p>Tocca una frase per sentirla. Qui la voce è pulita: in gioco arriva da dove sta la persona e si abbassa con la distanza.</p><button id="tutte">Ascoltale di fila</button>
''' + '\n'.join(righe) + '''
<script>const a=new Audio();let fila=[],ora=null;const B=[...document.querySelectorAll('[data-a]')];function va(b){ora?.classList.remove('ora');ora=b;b.classList.add('ora');a.src=b.dataset.a;a.play()}
a.onended=()=>{ora?.classList.remove('ora');const b=fila.shift();if(b){b.scrollIntoView({block:'center'});va(b)}};B.forEach(b=>b.onclick=()=>{fila=[];va(b)});tutte.onclick=()=>{fila=[...B];va(fila.shift())}</script></html>''', encoding='utf8')
    print(uscita, len(righe), 'persone', round(Path(uscita).stat().st_size / 1e6, 1), 'MB')


if __name__ == '__main__':
    main(*sys.argv[1:])
