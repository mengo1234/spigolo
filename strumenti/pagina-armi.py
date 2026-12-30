"""La pagina per ascoltare armi, vernice e granate, prima e dopo, e dare il voto. Un file solo, audio compreso.

node prove/armi-suoni.mjs CARTELLA_VERSIONE_VECCHIA prove/uscite/armi-prima ; node prove/armi-suoni.mjs "" prove/uscite/armi-dopo
python strumenti/pagina-armi.py     Serve ffmpeg. Scrive prove/uscite/ascolto-armi.html.
"""
import base64
import html
import subprocess
from pathlib import Path

qui = Path(__file__).resolve().parents[1]
GRUPPI = [
    ('Fucile a pompa', 'Il più importante: comincia da qui.', [
        ('pompa_valle', 'In valle, tre colpi', 'Schiaffo, gas, poi la pompa: indietro e avanti. I versanti rispondono uno dopo l’altro.', 'Prima: la doppietta, l’arma più vicina che c’era.'),
        ('pompa_bosco', 'Nel bosco', 'I tronchi rimandano poco, la neve sui rami smorza tutto.', 'Prima: la doppietta, uguale in ogni posto.'),
        ('pompa_paese', 'In paese', 'Schiaffi secchi fra le facciate.', None), ('pompa_dentro', 'Al chiuso', 'La stanza si riempie subito e finisce presto.', None), ('pompa_cresta', 'In cresta', 'Il colpo se ne va, la valle risponde da lontano.', None),
        ('pompa_fresca', 'Nella neve fresca', 'Quasi nessuna risposta.', None), ('pompa_lontano', 'A 220 metri', 'Arriva dopo, senza acuti: solo il tuono.', None), ('pompa_ricarica', 'La ricarica', 'Tre cartucce infilate una alla volta, poi la pompa.', 'Prima: la ricarica della doppietta.')]),
    ('Vernice', 'L’arma nuova che non fa male a nessuno.', [
        ('vernice_palle', 'Quattro palle', 'Tonfo d’aria, poi si spiaccica su neve, giacca, legno e vetro. Sul duro cola.', None), ('vernice_getto', 'Il getto tenuto premuto', 'Denso, con le bolle, e gli schizzi che arrivano.', None), ('vernice_ricarica', 'Si cambia il serbatoio', '', None)]),
    ('Le altre armi', '', [
        ('mitraglietta', 'Mitraglietta, tre raffiche', 'Cinque colpi, dodici, quattro: nessuno è la copia di un altro.', None), ('mitraglietta_ricarica', 'Mitraglietta, ricarica', '', None), ('pistola', 'Pistola', '', None), ('caccia', 'Fucile da caccia', 'Dopo il colpo si sente l’otturatore.', None), ('doppietta', 'Doppietta', '', None), ('biathlon', 'Carabina da biathlon', '', None),
        ('revolver', 'Revolver', '', None), ('silenziato', 'Fucile silenziato', '', None), ('razzo', 'Lanciarazzi', '', None), ('bossoli', 'Bossolo, cartuccia, caricatore', 'Cadono su neve, poi legno, poi asfalto.', None)]),
    ('Granate', '', [
        ('granata', 'Granata', 'Spoletta, leva, rimbalzo, botto.', None), ('fumogena', 'Fumogena', '', None), ('incendiaria', 'Incendiaria', 'Prende tutta insieme, poi resta il fuoco.', None), ('accecante', 'Accecante', 'ATTENZIONE: dopo lo schiocco c’è un fischio acuto e il resto si ovatta. Volume basso.', None), ('accecante_ridotta', 'Accecante, fischio tolto', 'Com’è mettendo a zero il fischio nelle impostazioni.', None), ('appiccicosa', 'Appiccicosa', 'La colla che tira, poi il timer.', None)]),
]


def mp3(v, n):
    f = qui / f'prove/uscite/armi-{v}/{n}.wav'
    if not f.exists():
        return None
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(f), '-c:a', 'libmp3lame', '-b:a', '160k', '-f', 'mp3', 'pipe:1'], stdout=subprocess.PIPE, check=True)
    return 'data:audio/mpeg;base64,' + base64.b64encode(r.stdout).decode()


corpo = ''
for titolo, sotto, L in GRUPPI:
    corpo += f'<h2>{titolo}</h2>' + (f'<p class="s">{sotto}</p>' if sotto else '')
    for n, t, cosa, prima in L:
        a, b = mp3('prima', n), mp3('dopo', n)
        corpo += f'<section data-n="{html.escape(t)}" data-g="{titolo}"><h3>{t}</h3>' + (f'<p>{cosa}</p>' if cosa else '') + '<div class="c">'
        corpo += f'<div><b>Prima</b>{f"<audio controls preload=none src={a}></audio>" if a else "<i>non c’era</i>"}</div><div><b>Dopo</b><audio controls preload=none src={b}></audio></div></div>'
        corpo += (f'<p class="s">{prima}</p>' if prima and a else '') + '<div class="v"><button aria-pressed="false">Va bene</button><button aria-pressed="false">Da rifare</button><input placeholder="Che cosa non va?" aria-label="Che cosa non va"></div></section>'
(qui / 'prove/uscite/ascolto-armi.html').write_text(f'''<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Spigolo: armi, vernice e granate</title>
<style>body{{font:17px/1.5 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:24px 16px 96px;background:#f4f6f8;color:#16202a}}h1{{font-size:28px;line-height:1.2;margin:0 0 8px}}h2{{margin:40px 0 4px;font-size:22px}}h3{{margin:0;font-size:18px}}p{{margin:4px 0}}.s{{color:#506070;font-size:15px}}section{{background:#fff;border:1px solid #d6dde4;border-radius:8px;padding:16px;margin:12px 0}}.c{{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0}}.c b{{display:block;font-size:15px}}audio{{width:100%}}.v{{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}}button{{font:inherit;padding:8px 14px;border:1px solid #8796a5;border-radius:6px;background:#fff;color:inherit;cursor:pointer;min-height:44px}}button[aria-pressed=true]{{background:#16202a;color:#fff}}input{{font:inherit;flex:1;min-width:180px;padding:8px;border:1px solid #8796a5;border-radius:6px;background:#fff;color:inherit}}footer{{position:fixed;inset:auto 0 0;background:#16202a;color:#fff;padding:10px 16px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap}}footer button{{color:#16202a}}@media(max-width:560px){{.c{{grid-template-columns:1fr}}}}</style>
<h1>Armi, vernice e granate: ascolta e vota</h1><p>Usa le cuffie. Sono i suoni che escono dal codice del gioco, con l’eco del posto, ma non ancora sentiti in partita. Alla fine premi «Copia i voti» e incollali nella chat.</p>{corpo}
<footer><span id="n">Nessun voto</span><button id="k">Copia i voti</button></footer>
<script>const S=[...document.querySelectorAll('section')],voto=s=>s.querySelector('[aria-pressed=true]')?.textContent,conta=()=>{{const n=S.filter(voto).length;document.getElementById('n').textContent=n?n+' voti su '+S.length:'Nessun voto'}}
for(const s of S){{const B=s.querySelectorAll('.v button');for(const b of B)b.onclick=()=>{{const su=b.getAttribute('aria-pressed')!=='true';B.forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',su);conta()}}}}
document.addEventListener('play',e=>{{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()}},true)
document.getElementById('k').onclick=async e=>{{const t=S.map(s=>[s,voto(s),s.querySelector('input').value.trim()]).filter(q=>q[1]||q[2]).map(([s,v,n])=>s.dataset.g+' / '+s.dataset.n+': '+(v??'nota')+(n?' ('+n+')':'')).join('\\n')||'Nessun voto';try{{await navigator.clipboard.writeText(t);e.target.textContent='Copiati'}}catch{{const a=document.createElement('textarea');a.value=t;a.rows=8;document.querySelector('h1').after(a);a.select()}}}}</script></html>''', encoding='utf8', newline='\n')
print('scritta', round((qui / 'prove/uscite/ascolto-armi.html').stat().st_size / 1e6, 1), 'MB')
