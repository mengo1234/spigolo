// Le azioni e le pose ausiliarie restano distinte. Una posa da sola non è un'animazione completa.
import { parseSync } from 'rolldown/utils'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { TERRA, CIELO } from '../src/animali-specie.js'
const leggi = f => readFileSync(f,'utf8')
function elenco(src, nome) {
  const file='src/'+src+'.js'
  const {program,errors}=parseSync(file,leggi(file))
  assert.equal(errors.length,0,file)
  const o=program.body.flatMap(p=>(p.declaration??p).declarations??[]).find(d=>d.id.name===nome)?.init
  assert(o,nome)
  const nomi=o.properties?.map(p=>p.key.name) ?? o.elements.map(e=>e.properties.find(p=>p.key.name==='id').value.value)
  assert(nomi.every(Boolean),nome)
  return nomi
}
const voti=JSON.parse(leggi('diario/voti-animazioni.json'))
const gruppi=[], nomi=new Set()
function gruppo(nome,src,azioni) {
  for(const f of src.split(' ')) assert(existsSync('src/'+f+'.js'),f)
  const righe=[]
  for(const a of typeof azioni==='string'?azioni.split(', '):azioni) {
    const id=nome+'/'+a, v=voti[id]
    assert(!nomi.has(id),id)
    nomi.add(id)
    if(v) {
      assert(v.prima>=1 && v.prima<=10 && (!v.dopo || (v.dopo>=1&&v.dopo<=10)))
      assert(existsSync('prove/fogli/'+v.foglio),v.foglio)
    }
    righe.push('| '+a+' | '+(v?.prima??'—')+' | '+(v?.dopo??'—')+' | '+(v?'[Fotogrammi](../prove/fogli/'+v.foglio+') · '+v.nota:'Da riprendere')+' |')
  }
  gruppi.push('## '+nome+'\n\n'+src.split(' ').map(f=>'['+f+'.js](../src/'+f+'.js)').join(' · ')+'\n\n| Movimento o posa | Prima | Dopo | Verifica |\n|---|---:|---:|---|\n'+righe.join('\n'))
}
gruppo('NPC al rifugio','movimenti persone',elenco('movimenti','AZIONI'))
gruppo('Sulla panca','movimenti gesto-tavola gesto-sorso boccone-tavola','mangia, beve, parla, canta, ride, dorme, scarponi')
gruppo('Pista da ballo','movimenti passi-ballo',elenco('movimenti','FIGURE'))
gruppo('Banco DJ','regia-piatti consolle-festa','piatti, indicatori dei livelli, forme d’onda')
gruppo('Scene di gruppo','terrazza follie sci-spalla neve-npc gesto-coperta','lancio della neve, salto dal tetto, tavolo che cede, spruzzo, coperta, corsa coi vassoi, griglia, gara di ballo')
gruppo('NPC sulla neve','gente-pista corpi-pista stile-pista pantaloni-sagome gesti-pista passo-pista presa-pista presa-tavola-pista cambio-presa','presa dello sci in volo, presa della tavola in volo, indicazione, esultanza, pattinata, ultima spinta prima della sosta, preparazione del salto, bastoni, spazzaneve, frenata, salto, caduta, lezione, sosta, sorpasso, saluto, curva sugli sci, curva sulla tavola')
gruppo('Passeggeri','figuranti veicoli imbarco-npc portasci-npc presa-portasci presa-in-spalla fila-imbottita imbottiti','passaggio degli sci, attesa, tappeto, aggancio al sedile, seduta, sbarco, uscita, porta, entrata in cabina, viaggio in cabina, uscita dalla cabina, addetto')
gruppo('Pose di passanti e carabinieri','figure-azione azione carabinieri divisa fascia-divisa',elenco('figure-azione','P'))
gruppo('Giocatore','anima atleta sciatore tavola-corpo presa-bastoni presa-sci stacco','attesa, spigolo, curva, uovo, spazzaneve, freno, pattinata, spinta, stacco, volo, atterraggio, sbilanciamento, recupero, sgancio, aggancio, tavola, trasporto sci, presa dei bastoni, saluto')
gruppo('Trick sugli sci','trick',elenco('trick','TRICK'))
gruppo('Trick sulla tavola','trick-tavola',elenco('trick-tavola','TRICK_TAVOLA'))
gruppo('Cadute','caduta',elenco('caduta','MODI'))
gruppo('Rialzate','caduta',elenco('caduta','RIALZI'))
gruppo('Altre azioni','salita zaino armi cubi','salire in seggiovia, alzare la barra, scendere, entrare in cabina, sedersi, uscire, bar, bere, zaino, lancio, mira, rinculo, cambio arma, uso del premio')
gruppo('Premi','monete giochi baule','rotazione del gettone, raccolta, scoppio del gettone, cascata dal baule')
gruppo('Scene con camera','scena','bar, finale, seggiovia, cabinovia, arresto, valanga, arrivo, trick, caduta')
gruppo('Animali a terra','animali animali-corpo animali-crollo',TERRA.flatMap(n=>['fermo','passo','corsa','caduta'].map(v=>n+' · '+v)))
gruppo('Volo','animali-volo',CIELO.flatMap(n=>['battito','planata','virata'].map(v=>n+' · '+v)))
gruppo('Incontri','animali-branco yeti-corpo mezzi','ululato, inseguimento, balzo, fuga, yeti, motoslitta, elicottero')
for (const n of Object.keys(voti)) assert(nomi.has(n),n)
const file='diario/codex-animazioni.md'
const testo='# Spigolo · Animazioni\n\n'+Object.keys(voti).length+' valutazioni su '+nomi.size+' controlli, incluse pose di raccordo e varianti. Il trattino indica una verifica ancora da fare. Si valuta da 1 a 10 dopo avere rivisto la sequenza. Controllare appoggi, peso, sguardi, presa, contatto e passaggi fra gesti.\n\nRiprese dei personaggi con `prove/gesti-npc.mjs`, scene complete con `prove/cine.mjs`. Rigenerare con `node strumenti/censimento-animazioni.mjs`.\n\n'+gruppi.join('\n\n')+'\n'
if(process.argv.includes('--check')) assert.equal(leggi(file),testo)
else writeFileSync(file,testo)
console.log(nomi.size,'controlli',Object.keys(voti).length,'valutati')
