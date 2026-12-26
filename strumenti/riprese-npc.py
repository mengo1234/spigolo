"""Incidi solo i testi mancanti del giro del 26/12. Eseguire dalla radice."""
from pathlib import Path
import json, sys, runpy, zlib
from collections import defaultdict

copione = Path('prove/testi-voce.json')
righe = json.loads(copione.read_text(encoding='utf8'))
voci = {r.get('personaggio'):r['voce'] for r in righe}
voci.update({'maestro scuola':'M1','pattuglia':'M5','ospite':'F4','passante':'F3','committente':'M2'})
fatte = {r.get('chiave') for r in righe if not r['id'].startswith('npc26-')}
gruppi = defaultdict(list)
battute = Path('diario/voci-da-rifare.md').read_text(encoding='utf8').split('## Testi nuovi')[1].splitlines()
battute.append('### soccorso.js')
for l in Path('diario/reazioni-neve.tsv').read_text(encoding='utf8').splitlines():
    chi, umore, scena, canale, varianti, fonte = l.split('\t')
    battute.extend('- '+chi+', '+scena+': '+t for t in varianti.split(' / '))
for l in battute:
    if l.startswith('### '):
        zona = l.split()[1].split('.')[0]
    if not l.startswith('- ') or '{' in l: continue
    info, t = l[2:].split(': ',1)
    chi = info.split(',')[0].lower()
    de = 'turista' in info or 'tedeschi' in info or t.startswith(('Noch a','Servus. Sch','Ja. Heute','Grüß Gott','Schon gut. Vielleicht','Wie du willst'))
    ruoli = [('',voci.get(chi,'M2'))]
    if chi == 'sfidante': ruoli = [('sfida-M','M3'),('sfida-F','F5')]
    if zona == 'carabinieri': ruoli = [('agente','M5')]
    if zona == 'festa': ruoli = [('festa','F4')]
    if zona in ('frasi','panico','soccorso'):
        ruoli = [('pista-M','M4' if 'anziano' in info else 'M2'),('pista-F','F3')]
        if 'maestro' in info: ruoli = [('istruttore','M1')]
        if 'bimbo' in info or chi == 'allievo': ruoli = [('scuola','F2')]
    for ruolo,v in ruoli:
        k = ruolo+'/'+t if ruolo else t
        if k in fatte: continue
        fatte.add(k)
        nome = 'neve26-'+zona+'-'+str(len(gruppi[zona])//16)
        # Le sfide precaricano un pacco per ciascun rivale. Conserva anche le vecchie prese.
        if zona == 'sfide-gente': nome = 'rivali-'+('pista' if chi == 'sfidante' else chi)
        origine = t if ruolo == 'sfida-M' else k
        seme = zlib.crc32((origine+v).encode())
        urgente = 'GRIDA' in info or 'paura' in info or 'valanga' in info
        gruppi[zona].append(dict(id=f'npc26-{seme:08x}',chiave=k,voce=v,personaggio=chi,testo=t,
            lingua='de' if de else 'it',ritmo=1.11 if urgente else 1.035+(seme%5)*.009,
            umore=info.split(', ')[-1],seme=seme,pacco=nome))
pacchi = defaultdict(list)
for zona in ['carabinieri','panico','festa','trama','sfide-gente','soccorso','frasi',*gruppi]:
    for r in gruppi.pop(zona,[]): pacchi[r['pacco']].append(r)
if __name__ == '__main__':
    modello, ciak = map(Path,sys.argv[1:3])
    ciak.mkdir(exist_ok=True,parents=True)
    ids = {r['id'].split('-pausa')[0] for r in righe}
    presenti = {nome for nome, gruppo in pacchi.items() if all(r['id'] in ids for r in gruppo)}
    coda = [r for p in pacchi if p not in presenti for r in pacchi[p]]
    if sys.argv[3] == 'genera':
        runpy.run_path('strumenti/incidi-voci.py')['genera'](coda[int(sys.argv[4])::2],modello,ciak)
    elif sys.argv[3] == 'stato':
        for p, gruppo in pacchi.items():
            if p not in presenti:
                print(p, sum((ciak/(r['id']+'.wav')).is_file() for r in gruppo), '/', len(gruppo))
        print(len(coda), 'prese da montare')
    elif sys.argv[3] == 'monta':
        incidi = runpy.run_path('strumenti/incidi-voci.py')['main']
        crediti = Path('CREDITI_AUDIO.md')
        for nome, gruppo in pacchi.items():
            if nome in presenti or not all((ciak/(r['id']+'.wav')).is_file() for r in gruppo): continue
            gruppo = [r for r in gruppo if r['id'] not in ids]
            prima = copione.read_bytes()
            try:
                copione.write_text(json.dumps(righe+gruppo,ensure_ascii=False,indent=1),encoding='utf8')
                incidi([str(modello),str(ciak),nome])
            except BaseException:
                copione.write_bytes(prima)
                raise
            righe.extend(gruppo)
            s = crediti.read_text(encoding='utf8')
            if nome+'.m4a' in s: continue
            timbri = ', '.join(sorted({r['voce'] for r in gruppo}))
            riga = f'| {nome}.ogg, {nome}.m4a | Supertone, Supertonic 3 {timbri} | Open RAIL-M | Dialoghi {nome.split("-")[1]} |'
            crediti.write_text(s.replace('\n\nPer distinguere','\n'+riga+'\n\nPer distinguere',1),encoding='utf8')
            print(nome,len(gruppo),flush=True)
    else: raise SystemExit('genera 0, genera 1 oppure monta')
