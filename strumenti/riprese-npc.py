"""Incidi solo i testi mancanti del giro del 26/12. Eseguire dalla radice."""
from pathlib import Path
import json, sys, runpy, zlib, re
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
# Gli incontri e le sfide hanno sei interpreti fissi. Le prime battute
# tedesche hanno precedenza per controllare accento e sottotitoli.
cast = [('luca','M2'),('marta','F5'),('samuel','M4'),('otto','M5'),('nives','F1'),('jonas','M3')]
for n, (attore, timbro) in enumerate(cast):
    for tipo, frasi in [('incontri',gruppi['incontri']), ('inviti',[x for x in gruppi['sfide-gente'] if x['chiave'].startswith('sfida-M/')])]:
        for j, r in enumerate(frasi):
            chiave = f'p{n}/'+r['testo']
            if chiave in fatte: continue
            fatte.add(chiave)
            seme = zlib.crc32((chiave+timbro).encode())
            nome = f'{tipo}-{attore}-neve26-{j//16}'
            gruppi['cast'].append(dict(r, chiave=chiave, voce=timbro, personaggio=attore,
                seme=seme, id=f'npc26-{seme:08x}', pacco=nome))
# Vecchie battute che erano solo fumetti e non figuravano fra i testi cambiati.
for l in Path('diario/comparse-neve.tsv').read_text(encoding='utf8').splitlines():
    ruolo,v,chi,scena,lingua,t,fonte = l.split('\t')
    k=ruolo+'/'+t
    if k in fatte: continue
    fatte.add(k)
    seme = zlib.crc32((k+v).encode())
    nome = 'neve26-comparse-'+str(len(gruppi['comparse'])//16)
    gruppi['comparse'].append(dict(id=f'npc26-{seme:08x}',chiave=k,voce=v,personaggio=chi,
        testo=t,lingua=lingua,umore=scena,seme=seme,pacco=nome))
# Una missione continua con lo stesso interprete, anche se la risposta
# arriva via radio a metà della discesa.
commissioni = [r for zona in ('trama','imprese') for r in gruppi[zona] if r['personaggio']=='committente']
commissioni.append(dict(testo='Il ginocchio! Fermati!', lingua='it', umore='urlo'))
# Chi si sente dire di no: tre risposte scritte in storia.js, fuori dall'elenco dei testi cambiati.
commissioni += [dict(testo=t, lingua='it', umore='no') for t in
                ('Va bene, non importa.', 'Ok. Chiedo a qualcun altro.', 'Capisco. Buona discesa.')]
for n,(attore,timbro) in enumerate(cast):
    for j,r in enumerate(commissioni):
        k = f"p{n}/"+r['testo']
        if k in fatte: continue
        fatte.add(k)
        seme = zlib.crc32((k+timbro).encode())
        gruppi['incarichi'].append(dict(r, chiave=k, voce=timbro, personaggio=attore,
            seme=seme, id=f'npc26-{seme:08x}', pacco=f'incarichi-{attore}-neve26-{j//14}'))
correzioni = {
    'Ammortizza le gobbe!': [
        'Sulle gobbe, gambe morbide!',
        'Lascia salire le ginocchia, assorbi la gobba.',
        'Su quella gobba avevi le gambe dure. Scioglile!',
        'Le gambe fanno da molle. Riprova!'],
    'Troppo veloce!': [
        'Piano, chiudi un po’ la curva!',
        'Prendi troppa velocità. Gira di più!',
        'Rallenta un attimo, senti gli sci.',
        'Hai preso la rincorsa, eh? Adesso frena!'],
    'Ghiaccio: frena prima!': [
        'Qui c’è ghiaccio. La prossima volta frena prima!',
        'Sul ghiaccio non si pianta la lamina di colpo!',
        'Era una lastra. Sci piatti e gambe morbide!',
        'Il ghiaccio non tiene. Frena sulla neve, prima!'],
}
for chiave, varianti in correzioni.items():
    for t in varianti:
        seme = zlib.crc32(t.encode())
        gruppi['correzioni'].append(dict(id=f'npc26-{seme:08x}', chiave=chiave, voce='M1',
            personaggio='maestro', testo=t, lingua='it', ritmo=1.015, tempo=1.03,
            umore='guida', seme=seme, pacco='maestro-dossi'))
# Prese rifatte dopo il riascolto: stesso testo, altro seme.
bis = {'p4/Me l’hai rovesciata addosso.', 'p5/Ehi, la birra.', 'p4/Pulito. La prossima volta le metto più strette.'}
pacchi = defaultdict(list)
for zona in ['carabinieri','panico','festa','trama','sfide-gente','soccorso','frasi',*gruppi]:
    for r in gruppi.pop(zona,[]):
        nome = r['pacco']
        if zona in ('frasi','cast','comparse','incarichi','imprese','incontri','stranezze','palco') and not (zona=='frasi' and int(nome.split('-')[-1])<10):
            r['ritmo'] = (.995 if r['umore'] in ('valanga','urtato') else .957)+(r['seme']%5)*.006
            r['tempo'] = 1.03
            r['id'] += '-regia'
            pezzi = re.split(r'(?<=[.!?]) +', r['testo'])
            # «Grazie davvero.» letto da solo diventa un farfuglio di sette secondi: resta attaccato alla frase.
            if 'Grazie davvero.' in pezzi:
                r['id'] += '-intera'
            elif len(pezzi)>1 and len(r['testo'])>=36:
                r['parti'] = [dict(testo=t, ritmo=r['ritmo']+(i%2)*.018, pausa=.21 if i<len(pezzi)-1 else 0)
                              for i,t in enumerate(pezzi)]
        if zona == 'incarichi' and r['chiave'] in bis:
            r['seme'] += 1
            r['id'] += '-bis'
        if zona == 'cast' and nome.startswith('incontri-'):
            # L'alternativa per lo smarrito appartiene allo stesso pacco.
            elenco = [x['testo'] for g in pacchi.values() for x in g if x['pacco'].startswith('neve26-incontri-')]
            j = elenco.index(r['testo'])
            if j == 15: nome = r['pacco'] = nome[:-1]+'1'
            tipi = {4:'complimento', 9:'sfotto', 15:'smarrito', 20:'ferito', 25:'tavola',
                    29:'ubriaco', 33:'tedesco', 37:'sfida', 40:'ricercato', 43:'amico', 46:'rancore'}
            if j in tipi: r['apre'] = tipi[j]
        pacchi[nome].append(r)
# Inizia dai dialoghi che altrimenti passerebbero alla sintesi del dispositivo.
def ordine(p):
    if p=='maestro-dossi': return -1
    if p.startswith(('neve26-incontri','neve26-imprese','neve26-palco','neve26-stranezze')): return 0
    if p.startswith('incontri-') and p.endswith('-2'): return 1
    if p.startswith('neve26-frasi'): return 2
    return 3
pacchi = dict(sorted(pacchi.items(), key=lambda q: ordine(q[0])))
if __name__ == '__main__':
    modello, ciak = map(Path,sys.argv[1:3])
    ciak.mkdir(exist_ok=True,parents=True)
    ids = {r['id'].split('-pausa')[0] for r in righe}
    presenti = {nome for nome, gruppo in pacchi.items() if all(r['id'] in ids for r in gruppo)}
    coda = [r for p in pacchi if p not in presenti for r in pacchi[p]]
    if sys.argv[3] == 'genera':
        tot = int(sys.argv[5]) if len(sys.argv)>5 else 2
        runpy.run_path('strumenti/incidi-voci.py')['genera'](coda[int(sys.argv[4])::tot],modello,ciak)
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
