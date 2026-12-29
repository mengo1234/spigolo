"""La pagina per scegliere le voci dei sei passanti e sentire le battute nuove della storia. Un file solo, audio compreso.

python strumenti/pagina-passanti.py CARTELLA   (le battute storie-* già scelte: parte-*.json e i wav). Serve ffmpeg. Scrive prove/ascolto-passanti.html.
"""
import base64
import html
import subprocess
import sys
from importlib import import_module
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
prese, R = import_module('pacchi-storia').prese, 24000
T = {q['n']: q for q in prese(sys.argv[1])}
UGUALE = 'Ehi, tu sei quello di Cesenatico, no?'
SEI = [('p0', 'Luca', 'romano', [483, 485, 494]), ('p1', 'Marta', 'meridionale', [128, 135, 142]), ('p2', 'Samuel', 'toscano', [350, 478, 479]), ('p3', 'Otto', 'altoatesino', [256, 291, 455]), ('p4', 'Nives', 'veneta', [182, 233, 440]), ('p5', 'Jonas', 'altoatesino', [189, 195, 209])]
SCENA = [n for n in range(281, 303) if T[n]['dove'] == 'palonove']
NOMI = {'p3': 'Otto', 'bomba': 'Bomba'}
DUBBIE = [int(n) for n in sys.argv[2].split(',')] if len(sys.argv) > 2 and sys.argv[2] else []
suoni = set()


def mp3(y):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '56k', '-f', 'mp3', 'pipe:1'], input=np.asarray(y, '<f4').tobytes(), stdout=subprocess.PIPE, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode()


def leggi(n):
    y, sr = sf.read(T[n]['file'], dtype='float32')
    assert sr == R
    return y


def riga(n, chi=''):
    suoni.add(n)
    t = html.escape(T[n]['testo'])
    return f'<li><button aria-label="Ascolta: {t}" data-a="{n}"></button><p>{chi and f"<b>{chi}</b> "}{t}<small>n. {n}</small></p></li>'


uguali = ''
for k, nome, parlata, L in SEI:
    n = [n for n, q in T.items() if q['chi'] == k and q['testo'] == UGUALE]
    assert len(n) == 1 and all(T[x]['chi'] == k for x in L), k
    uguali += riga(n[0], nome)
carte = ''.join(f'<section><h3>{nome}</h3><span>{parlata}</span><ul>{"".join(riga(n) for n in L)}</ul></section>' for _, nome, parlata, L in SEI)
pezzi, copione, t = [], '', 0
for n in SCENA:
    y = np.concatenate([leggi(n), np.zeros(int(.4 * R), np.float32)])
    copione += f'<p data-t="{t / R:.2f}"><b>{NOMI[T[n]["chi"]]}</b> {html.escape(T[n]["testo"])}</p>'
    pezzi.append(y)
    t += len(y)
dubbi = ''.join(riga(n, NOMI.get(T[n]['chi'], next((s[1] for s in SEI if s[0] == T[n]['chi']), T[n]['chi'].capitalize()))) for n in DUBBIE)
dubbi = f'<h2>Da ricontrollare</h2><p class="nota">Qui il programma che riascolta le parole ha ancora capito male. Le capisci tu?</p><section><ul>{dubbi}</ul></section>' if dubbi else ''
audio = ''.join(f'<audio id="a{n}" preload="none" src="{mp3(leggi(n))}"></audio>' for n in sorted(suoni))
m = round(t / R)
pagina = f'''<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spigolo, le voci dei passanti</title>
<style>:root{{--f:#f3f6f9;--c:#fff;--t:#1b2733;--g:#566575;--l:#d5dee7;--b:#0b5fa5}}@media(prefers-color-scheme:dark){{:root{{--f:#121a22;--c:#1b2631;--t:#e8eef4;--g:#a3b2c0;--l:#31404e;--b:#6db5f2}}}}
*{{box-sizing:border-box}}body{{font:17px/1.45 system-ui,sans-serif;margin:0 auto;max-width:1000px;padding:24px 16px 60px;background:var(--f);color:var(--t)}}h1{{margin:0 0 4px;font-size:28px}}h2{{margin:36px 0 4px;font-size:21px}}h3{{display:inline;margin:0 8px 0 0;font-size:18px}}
section{{background:var(--c);border:1px solid var(--l);border-radius:8px;padding:14px;margin-top:12px}}.griglia{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px;margin-top:12px}}.griglia section{{margin:0}}span,small,.nota{{color:var(--g);font-size:15px}}small{{display:block}}p{{margin:4px 0}}ul{{list-style:none;margin:8px 0 0;padding:0}}
li{{display:flex;gap:12px;align-items:flex-start;padding:7px 0}}li p{{margin:0}}button{{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--b);background:none;cursor:pointer;display:grid;place-items:center}}button::before{{content:"";border-left:13px solid var(--b);border-top:8px solid transparent;border-bottom:8px solid transparent;margin-left:4px}}
button.su{{background:var(--b)}}button.su::before{{border:0;margin:0;width:12px;height:12px;background:var(--c)}}audio[controls]{{width:100%;margin:10px 0}}#copione{{max-height:320px;overflow:auto;position:relative}}#copione p{{padding:3px 6px;border-radius:5px;cursor:pointer}}#copione .ora{{background:var(--f);outline:1px solid var(--b)}}</style>
<h1>Le voci dei passanti</h1><p class="nota">Con queste sei voci rifaccio le 2.094 frasi che i passanti dicono in giro per la valle. Se una non ti piace, basta il nome: «cambia Marta». Voci sintetiche, nessuna persona reale.</p>
<h2>La stessa frase, sei persone</h2><section><ul>{uguali}</ul></section>
<h2>Uno per uno</h2><div class="griglia">{carte}</div>
<h2>Una scena intera: Otto e Bomba, il palo nove</h2><p class="nota">{m // 60} minuti e {m % 60} secondi. Nel gioco, a metà, si scia per cercare il palo.</p>
<section><audio id="scena" controls preload="metadata" src="{mp3(np.concatenate(pezzi))}"></audio><div id="copione">{copione}</div></section>
{dubbi}{audio}
<script>const S=document.getElementById('scena'),P=[...document.querySelectorAll('#copione p')],C=document.getElementById('copione');let ora=null,b=null
const zitto=()=>{{if(ora){{ora.pause();ora.currentTime=0}}b?.classList.remove('su');ora=b=null}}
for(const q of document.querySelectorAll('button[data-a]'))q.onclick=()=>{{const stesso=q===b;zitto();if(stesso)return;S.pause();b=q;ora=document.getElementById('a'+q.dataset.a);q.classList.add('su');ora.onended=zitto;ora.play()}}
S.onplay=zitto;S.ontimeupdate=()=>{{const i=P.findLastIndex(p=>+p.dataset.t<=S.currentTime+.05);P.forEach((p,k)=>{{const su=k===i;if(su&&!p.classList.contains('ora'))C.scrollTop=p.offsetTop-90;p.classList.toggle('ora',su)}})}}
for(const p of P)p.onclick=()=>{{S.currentTime=+p.dataset.t;S.play()}}</script></html>'''
a = Path(__file__).resolve().parents[1] / 'prove/ascolto-passanti.html'
a.write_text(pagina, encoding='utf8')
print(m, 's di scena,', len(suoni), 'battute,', round(a.stat().st_size / 1e6, 1), 'MB')
