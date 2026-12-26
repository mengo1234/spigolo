// Verifica i testi effettivi del codice contro le chiavi usate in gioco.
// node strumenti/censimento-voci.mjs | node prove/copione-neve.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import indice from '../src/battute-incise.json' with {type:'json'}
import { PASSANTI } from '../src/personaggi.js'
const righe = readFileSync(0,'utf8').trim().split('\n').slice(1)
assert.ok(righe.length>100)
const assenti = new Set()
const viste = new Set()
for (const r of righe) {
  const [chi,,scena,canale,varianti,fonte] = r.split('\t')
  if (!fonte || !fonte.includes('.js:') || scena==='storia' || (canale!=='fumetto' && scena!=='incontri' && chi!=='committente')) continue
  for(const t of varianti.split(' / ')){
    if(t.includes('{')) continue // prove/misure-neve.mjs
    let ruoli = ['pista-M','pista-F']
    if (scena==='incontri' || chi==='committente') ruoli = PASSANTI.map(p=>p.id)
    else if (chi==='ospite') ruoli=['festa']
    else if (chi==='maestro scuola') ruoli=['istruttore']
    else if (chi==='allievo') ruoli=['scuola']
    else if (chi==='pattuglia' || chi.includes('carabiniere')) ruoli=['agente']
    for (const ruolo of ruoli) {
      // La battuta delle manette è già affidata all'evento dedicato.
      const k = t==='Lei viene con noi' ? t : ruolo+'/'+t
      viste.add(k)
      if(!indice.frasi[k]?.length) assenti.add(fonte+' '+k)
    }
  }
}
console.log(viste.size,'chiavi verificate,',assenti.size,'mancanti')
if(assenti.size) console.error([...assenti].slice(0,8).join('\n'))
assert.equal(assenti.size,0)
