"""La pagina breve per ascoltare le voci della storia: la scena, due o tre battute a testa, le battute dubbie. Un file solo, audio compreso.

python strumenti/pagina-storia.py CARTELLA   (le cartelle storia-* scaricate dal giro). Serve ffmpeg. Scrive prove/ascolto-storia.html.
"""
import base64
import html
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
from importlib import import_module

prese = import_module('pacchi-storia').prese
R = 24000
SCENA = [24, 26, 27, 28, 29, 30, 31, None, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53]
CAST = [('bomba', 'Bomba', 'romagnolo', [6, 332, 364]), ('sepp', 'Sepp, cioè Luis', 'altoatesino', [161, 223, 315]), ('thea', 'Thea', 'altoatesina', [83, 84, 107]), ('ilse', 'Ilse Brandner', 'altoatesina', [1, 290, 334]),
        ('kassian', 'Kassian', 'altoatesino', [65, 66, 286]), ('loris', 'Loris', 'romagnolo', [74, 82, 97]), ('toni', 'Toni', 'veneto', [116, 127, 208]), ('greta', 'Greta', 'trentina', [131, 191, 197]),
        ('volpe', 'Volpe', 'nessun accento', [162, 377, 382]), ('cardamone', 'Maresciallo Cardamone', 'meridionale', [180, 188, 249]), ('fumagalli', 'Fumagalli', 'milanese', [144, 146, 151]), ('milo', 'Milo', 'milanese', [227, 234, 244]),
        ('rudi', 'Rudi', 'romano', None), ('p', 'Marta, Samuel, Nives e Jonas', 'una sola battuta a testa nella storia', [321, 322, 323, 324])]
DUBBIE = [(205, 'l’attacco si confonde: «Come sta? È grave?» suona come «Comesta e grazie»'), (320, '«a ognuno e diglielo in faccia» è impastato'), (109, 'il «Danke» iniziale non si riconosce'), (72, '«danke» sembra «d’anche»'),
          (369, '«Hanno riacceso» si mangia l’inizio'), (345, 'si perde «e ho»; «penna» sembra «pena»'), (2, 'il finale «al bar, e qui non siamo al bar» è impastato'), (298, '«badge» sembra «baggio»'), (159, 'il primo «Undici» forse non si sente'), (81, '«aspetta», dopo «Bomba», non si sente'), (373, '«Giovedì» e «Ma stavolta leggi» poco chiari')]

T = {q['n']: q for q in prese(sys.argv[1])}
T_ = lambda n: html.escape(T[n]['testo'])
CHI = {'bomba': 'Bomba', 'sepp': 'Sepp', 'thea': 'Thea'}


def leggi(n):
    y, sr = sf.read(T[n]['file'], dtype='float32')
    assert sr == R
    return y


def mp3(y, kb='56k'):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', kb, '-f', 'mp3', 'pipe:1'], input=np.asarray(y, '<f4').tobytes(), stdout=subprocess.PIPE, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode()


riga = lambda n, sotto: f'<li><button aria-label="Ascolta la battuta {n}" data-a="{n}"></button><p>{T_(n)}<small>{sotto}</small></p></li>'
umore = lambda n: f'n. {n}' + (f' · {T[n]["umore"]}' if T[n]['umore'] else '')
suoni, pezzi, dove, t = {}, [], [], 0
for n in SCENA:
    y = np.zeros(int(1.3 * R), np.float32) if n is None else np.concatenate([leggi(n), np.zeros(int(.38 * R), np.float32)])
    if n is not None:
        dove.append((t / R, n))
    pezzi.append(y)
    t += len(y)
scena = mp3(np.concatenate(pezzi))
copione = ''.join(f'<p data-t="{a:.2f}"><b>{CHI[T[n]["chi"]]}</b> {T_(n)}</p>' for a, n in dove)
carte = ''
for k, nome, parlata, L in CAST:
    L = L or [n for n, q in T.items() if q['chi'] == k]
    assert all(T[n]['chi'] == k or k == 'p' for n in L), k
    carte += f'<section><h3>{nome}</h3><span>{parlata}</span><ul>{"".join(riga(n, umore(n)) for n in L)}</ul></section>'
    suoni |= {n: None for n in L}
dubbi = ''.join(riga(n, f'n. {n} · {T[n]["chi"].capitalize()} · {html.escape(w)}') for n, w in DUBBIE)
suoni |= {n: None for n, _ in DUBBIE}
audio = ''.join(f'<audio id="a{n}" preload="none" src="{mp3(leggi(n))}"></audio>' for n in suoni)
m = round(t / R)
pagina = f'''<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spigolo, le voci della storia</title>
<style>:root{{--f:#f3f6f9;--c:#fff;--t:#1b2733;--g:#566575;--l:#d5dee7;--b:#0b5fa5;--d:#9a4d00}}@media(prefers-color-scheme:dark){{:root{{--f:#121a22;--c:#1b2631;--t:#e8eef4;--g:#a3b2c0;--l:#31404e;--b:#6db5f2;--d:#f0b070}}}}
*{{box-sizing:border-box}}body{{font:17px/1.45 system-ui,sans-serif;margin:0 auto;max-width:1000px;padding:24px 16px 60px;background:var(--f);color:var(--t)}}h1{{margin:0 0 4px;font-size:28px}}h2{{margin:36px 0 4px;font-size:21px}}h3{{display:inline;margin:0 8px 0 0;font-size:18px}}
section{{background:var(--c);border:1px solid var(--l);border-radius:8px;padding:14px}}.griglia{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px;margin-top:12px}}span,small,.nota{{color:var(--g);font-size:15px}}small{{display:block}}p{{margin:4px 0}}ul{{list-style:none;margin:8px 0 0;padding:0}}
li{{display:flex;gap:12px;align-items:flex-start;padding:7px 0}}li p{{margin:0}}button{{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--b);background:none;cursor:pointer;display:grid;place-items:center}}button::before{{content:"";border-left:13px solid var(--b);border-top:8px solid transparent;border-bottom:8px solid transparent;margin-left:4px}}
button.su{{background:var(--b)}}button.su::before{{border:0;margin:0;width:12px;height:12px;background:var(--c)}}audio[controls]{{width:100%;margin:10px 0}}#copione{{max-height:260px;overflow:auto;position:relative}}#copione p{{padding:3px 6px;border-radius:5px;cursor:pointer}}#copione .ora{{background:var(--f);outline:1px solid var(--b)}}.dubbie small{{color:var(--d)}}</style>
<h1>Le voci della storia</h1><p class="nota">Sono le registrazioni che entreranno nel gioco. Per farne rifare una basta il numero, per esempio «rifai la 205». Voci sintetiche, nessuna persona reale.</p>
<h2>La scena: Bomba, Sepp e Thea</h2><p class="nota">{m // 60} minuti e {m % 60} secondi, con l’accento più leggero. Nel gioco, dopo la prima battuta e prima che arrivi Thea, tocca a te scegliere o cercare.</p>
<section style="margin-top:12px"><audio id="scena" controls preload="metadata" src="{scena}"></audio><div id="copione">{copione}</div></section>
<h2>I personaggi</h2><div class="griglia">{carte}</div>
<h2>Le battute dubbie</h2><p class="nota">Qui il programma che ricontrolla le parole ha capito male. Dimmi se le capisci tu.</p><section class="dubbie" style="margin-top:12px"><ul>{dubbi}</ul></section>{audio}
<script>const S=document.getElementById('scena'),P=[...document.querySelectorAll('#copione p')],C=document.getElementById('copione');let ora=null,b=null
const zitto=()=>{{if(ora){{ora.pause();ora.currentTime=0}}b?.classList.remove('su');ora=b=null}}
for(const q of document.querySelectorAll('button[data-a]'))q.onclick=()=>{{const stesso=q===b;zitto();if(stesso)return;S.pause();b=q;ora=document.getElementById('a'+q.dataset.a);q.classList.add('su');ora.onended=zitto;ora.play()}}
S.onplay=zitto;S.ontimeupdate=()=>{{const i=P.findLastIndex(p=>+p.dataset.t<=S.currentTime+.05);P.forEach((p,k)=>{{const su=k===i;if(su&&!p.classList.contains('ora'))C.scrollTop=p.offsetTop-90;p.classList.toggle('ora',su)}})}}
for(const p of P)p.onclick=()=>{{S.currentTime=+p.dataset.t;S.play()}}</script></html>'''
a = Path(__file__).resolve().parents[1] / 'prove/ascolto-storia.html'
a.write_text(pagina, encoding='utf8')
print(m, 's di scena,', len(suoni), 'battute,', round(a.stat().st_size / 1e6, 1), 'MB')
