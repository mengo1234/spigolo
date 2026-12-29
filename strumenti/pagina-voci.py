"""Mette nella pagina d'ascolto le voci del cast, la scena di prova e i suoni nuovi.

python strumenti/pagina-voci.py VOCI [PROVE] [SCENA] [FUMO]   cartelle scaricate dai giri; '-' salta una parte. Serve ffmpeg.
"""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

DOVE = Path(__file__).resolve().parents[1] / 'prove/ascolto-audio'
voci, prove, scena, fumo = [None if p == '-' else Path(p) for p in (sys.argv[1:] + ['-'] * 4)[:4]]
cast = json.loads((Path(__file__).parent / 'cast-timbri.json').read_text(encoding='utf8'))
E = {'altoatesino': 'altoatesino', 'pulito': 'nessun accento', 'romagnolo': 'romagnolo'}
NOMI = {'speaker': 'Speaker delle gare', 'barista': 'Barista', 'maestro': 'Maestro (la guida)', 'cardamone': 'Maresciallo Cardamone', 'sepp': 'Sepp (Luis)'}
nome = lambda k: NOMI.get(k, k.capitalize())


def mp3(da, a, forza=True):
    f = ['-af', 'loudnorm=I=-19:TP=-2:LRA=11'] if forza else []
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(da), *f, '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', str(DOVE / a)], check=True)
    return a


figura = lambda t, src: f'<figure><figcaption>{html.escape(t)}</figcaption><audio controls preload="metadata" src="{src}"></audio></figure>'
sezione = lambda t, p, *f: f'<section><h3>{html.escape(t)}</h3><p>{html.escape(p)}</p><div>{"".join(f)}</div></section>'
o = ['<h2>Le voci nuove, una per personaggio</h2><p>Voci sintetiche: nessuna persona reale, nessuna imitazione. Ognuno ha il suo timbro e la sua parlata. Qui sono pulite; in partita si aggiungono distanza ed eco. <b>Nel gioco non sono ancora entrate.</b></p>']
if scena:
    S = json.loads((scena / 'scena.json').read_text(encoding='utf8'))
    o.append(sezione('Una scena intera: Bomba, Sepp e Thea', f'Il ronzio sotto la neve, {round(S[-1]["da"] + S[-1]["dura"])} secondi, con i testi nuovi della storia. Ascoltala per prima: fa sentire se le tre voci si distinguono e se le emozioni arrivano. Difetto noto: l’accento di Sepp e Thea è ancora troppo forte, qualche parola si perde.', figura('Scena', mp3(scena / 'scena.wav', 'scena-ronzio.mp3', False))))
if prove:
    o.append(sezione('Bomba, tre possibilità', cast['bomba']['testo'], *[figura(t, mp3(prove / f'{k}.wav', f'voce-{k}.mp3')) for k, t in (('bomba', 'Consigliata: la più acuta delle tre, è quella della scena'), ('bomba-b', 'Alternativa 1'), ('bomba-c', 'Alternativa 2'))]))
fila = []
for k, P in cast.items():
    if prove and k == 'bomba':
        continue
    w = prove / f'{k}.wav' if prove and (prove / f'{k}.wav').exists() else voci / f'{k}.wav'
    fila.append(sezione(nome(k), f'{E.get(P["accento"], P["accento"])} · «{P["testo"]}»', figura('Nuova', mp3(w, f'voce-{k}.mp3'))))
o += fila
if fumo:
    o.append('<h2>Fischio, accendino e sbuffo</h2><p>Cinque varianti ciascuno, una dopo l’altra. Nel gioco cambia sempre, mai due uguali di fila.</p>')
    for k, t, p in (('fischio', 'Fischio', 'Chiamata, corto, dolce, con due dita, distratto'), ('accendino', 'Accendino', 'Al primo colpo, al secondo, al terzo, col coperchio di metallo, spento dal vento'), ('sbuffo', 'Sbuffo', 'Lungo, calmo, corto, dal naso, ad anelli')):
        o.append(sezione(t, p, figura('Nuovo', mp3(fumo / f'{k}.wav', f'fumo-{k}.mp3', False))))
p = DOVE / 'index.html'
s = p.read_text(encoding='utf8')
s = re.sub(r'<!--voci-->.*?<!--/voci-->\n?', '', s, flags=re.S)
a = '<h2>La musica che segue la partita</h2>'
assert s.count(a) == 1
p.write_text(s.replace(a, '<!--voci-->' + '\n'.join(o) + '<!--/voci-->\n' + a), encoding='utf8')
print(len(fila), 'personaggi', 'scena' if scena else '', 'suoni' if fumo else '')
