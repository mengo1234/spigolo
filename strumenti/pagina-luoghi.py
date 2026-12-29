"""La pagina per ascoltare il suono dei luoghi prima e dopo, e per riconoscerli a occhi chiusi. Un file solo, audio compreso.

python strumenti/pagina-luoghi.py CARTELLA   (la cartella col giro suono-vivo «confronto»: vivo-*-prima.webm e vivo-*-dopo.webm). Serve ffmpeg. Scrive prove/ascolto-luoghi.html.
"""
import base64
import json
import subprocess
import sys
from pathlib import Path

qui, giro = Path(__file__).resolve().parents[1], Path(sys.argv[1])
# tappa, titolo, che cosa ascoltare, da che secondo, quanti secondi, fa parte del gioco a occhi chiusi
PEZZI = [
    ('cresta_ferma', 'In cresta, fermo', 'Raffiche larghe e il filo di roccia che fischia. Prima c’era musica.', 4, 20, 'Cresta'),
    ('bosco_fermo', 'Nel bosco, fermo', 'Vento fra gli aghi, uccelli, rami che scricchiolano e si scaricano.', 6, 24, 'Bosco'),
    ('conca_ferma', 'Nella conca, fermo', 'Quasi silenzio: un torrente sotto la neve, un corvo lontano.', 6, 20, 'Conca'),
    ('paese', 'In paese', 'La fontana, voci lontane, la terrazza in festa.', 20, 20, 'Paese'),
    ('rifugio', 'Si entra e si esce dal rifugio', 'La porta, la stufa, la gente ai tavoli; poi di nuovo fuori.', 2, 40, 'Rifugio'),
    ('risalita', 'In seggiovia', 'Il motore della stazione che resta indietro.', 0, 20, None),
    ('cresta_discesa', 'Si scende dalla cresta', 'Il respiro della neve fra una curva e l’altra, la musica che cresce.', 14, 26, None),
    ('bosco_discesa', 'Fra gli alberi', 'I tronchi che passano accanto.', 12, 20, None),
    ('fresca', 'Neve fresca', 'Più morbida, da tutte e due le parti.', 10, 16, None),
    ('salti', 'I salti', 'In volo il mondo si ritira, poi torna.', 3, 18, None),
    ('voci', 'Il maestro che parla in velocità', 'Si deve capire ogni parola.', 0, 24, None),
    ('notte', 'Il bosco di notte', 'Gli uccelli tacciono; c’è la civetta.', 6, 24, None),
]


def trova(n, v):
    f = sorted(giro.rglob(f'vivo-{n}-{v}.webm'))
    return f[-1] if f else None


def mp3(f, da, dura):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(da), '-t', str(dura), '-i', str(f), '-af', f'afade=t=in:d=.3,afade=t=out:st={dura - .6}:d=.6', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', 'pipe:1'], stdout=subprocess.PIPE, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode()


carte, audio, gioco = '', '', []
for n, titolo, cosa, da, dura, nome in PEZZI:
    tasti = ''
    for v, che in (('prima', 'Prima'), ('dopo', 'Dopo')):
        f = trova(n, v)
        if not f:
            sys.exit(f'manca vivo-{n}-{v}.webm')
        audio += f'<audio id="{n}-{v}" preload="none" src="{mp3(f, da, dura)}"></audio>'
        tasti += f'<button data-a="{n}-{v}" aria-label="{titolo}, {che.lower()}">{che}</button>'
    carte += f'<li><div><h3>{titolo}</h3><p>{cosa}</p></div><div class="due">{tasti}</div></li>'
    if nome:
        gioco.append((n, nome))
pagina = f'''<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spigolo, il suono dei luoghi</title>
<style>:root{{--f:#f3f6f9;--c:#fff;--t:#1b2733;--g:#566575;--l:#d5dee7;--b:#0b5fa5;--s:#fff;--v:#1d7a46}}@media(prefers-color-scheme:dark){{:root{{--f:#121a22;--c:#1b2631;--t:#e8eef4;--g:#a3b2c0;--l:#31404e;--b:#6db5f2;--s:#10202e;--v:#6fd09a}}}}
*{{box-sizing:border-box}}body{{font:17px/1.45 system-ui,sans-serif;margin:0 auto;max-width:820px;padding:24px 16px 60px;background:var(--f);color:var(--t)}}h1{{margin:0 0 4px;font-size:28px}}h2{{margin:36px 0 4px;font-size:21px}}h3{{margin:0;font-size:18px}}p{{margin:4px 0}}.nota,li p{{color:var(--g);font-size:16px}}
section,ul{{background:var(--c);border:1px solid var(--l);border-radius:8px;margin:12px 0 0;padding:14px}}ul{{list-style:none;padding:0 14px}}li{{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--l)}}li:last-child{{border:0}}li>div:first-child{{flex:1 1 300px}}
.due,.scelte{{display:flex;flex-wrap:wrap;gap:8px}}button{{font:inherit;min-height:44px;min-width:92px;padding:0 16px;border-radius:8px;border:2px solid var(--b);background:none;color:var(--b);cursor:pointer}}button.su{{background:var(--b);color:var(--s)}}button:focus-visible{{outline:3px solid var(--b);outline-offset:2px}}#esito{{min-height:1.5em;margin-top:10px}}.giusto{{color:var(--v);font-weight:600}}</style>
<h1>Il suono dei luoghi</h1><p class="nota">Registrazioni prese dal gioco mentre gira. Meglio con le cuffie.</p>
<h2>A occhi chiusi</h2><section><p>Parte un posto a caso. Dove sei?</p><div class="scelte"><button id="via">Ascolta</button></div><div class="scelte" style="margin-top:10px">{''.join(f'<button data-r="{n}">{x}</button>' for n, x in gioco)}</div><p id="esito" role="status"></p></section>
<h2>Prima e dopo</h2><ul>{carte}</ul>{audio}
<script>let ora=null,b=null,chi=null;const Q={json.dumps([n for n, _ in gioco])},E=document.getElementById('esito'),V=document.getElementById('via')
const zitto=()=>{{if(ora){{ora.pause();ora.currentTime=0}}b?.classList.remove('su');ora=b=null}},suona=(id,t)=>{{const stesso=t===b;zitto();if(stesso)return false;b=t;ora=document.getElementById(id);t.classList.add('su');ora.onended=zitto;ora.play();return true}}
for(const t of document.querySelectorAll('[data-a]'))t.onclick=()=>suona(t.dataset.a,t)
V.onclick=()=>{{const L=Q.filter(q=>q!==chi),q=L[Math.random()*L.length|0];if(suona(q+'-dopo',V)){{chi=q;E.textContent='';E.className=''}}}}
for(const t of document.querySelectorAll('[data-r]'))t.onclick=()=>{{if(!chi)return void(E.textContent='Prima premi Ascolta.');const si=t.dataset.r===chi;E.textContent=si?'Giusto.':'No, riprova.';E.className=si?'giusto':''}}</script></html>'''
a = qui / 'prove/ascolto-luoghi.html'
a.write_text(pagina, encoding='utf8')
print(len(PEZZI), 'pezzi,', round(a.stat().st_size / 1e6, 1), 'MB')
