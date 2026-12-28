// Dopo vite build: l'aggiornamento del sito salvato sul dispositivo. Interrotto riprende, scarica solo i file cambiati, non mescola versioni.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { Copie, lavoratore, BASE } from './finto-sw.js'
const sw = readFileSync('dist/sw.js', 'utf8'), N = sw.match(/spigolo-[0-9a-f]{12}/)[0], leggi = (f) => readFileSync('dist/' + (f || 'index.html')), copie = new Copie()
let n = 0; const primo = lavoratore(sw, copie, { rete: async (f) => { if (++n > 100) throw new Error('pagina caduta'); return leggi(f) } })
await assert.rejects(primo.installa(), /caduta/); const messi = copie.tutte.get(N).size; assert(messi >= 100)
const ripreso = lavoratore(sw, copie); await ripreso.installa(); const totale = copie.tutte.get(N).size - 1; assert.equal(ripreso.conto.rete, totale - 100)
console.log(`ok  interrotto a 100 file, ne riscarica solo ${ripreso.conto.rete} su ${totale}`)
await ripreso.attiva()
// una versione nuova dove è cambiato un solo file
const F = 'gente/persone.bin', altro = Buffer.from('nuovo'), imp = (b) => createHash('sha1').update(b).digest('hex').slice(0, 16), sw2 = sw.replace(N, 'spigolo-222222222222').replace(`"${F}":"${imp(leggi(F))}"`, `"${F}":"${imp(altro)}"`); assert.notEqual(sw2, sw)
const guasto = lavoratore(sw2, copie); await assert.rejects(guasto.installa(), /altra versione/); console.log('ok  un file di un’altra versione non entra')
const nuovo = lavoratore(sw2, copie, { rete: async (f) => (f === F ? altro : leggi(f)) }); await nuovo.installa(); assert.equal(nuovo.conto.rete, 1); assert.equal(nuovo.conto.salti, 0)
console.log('ok  cambiato un file, se ne scarica uno; intanto chi scia non viene toccato')
nuovo.messaggio('ora'); assert.equal(nuovo.conto.salti, 1); await nuovo.attiva(); assert.deepEqual(await copie.keys(), ['spigolo-222222222222']); assert.equal(await (await nuovo.chiedi(F)).text(), 'nuovo'); assert.equal(Buffer.compare(Buffer.from(await (await copie.match(BASE)).arrayBuffer()), leggi('')), 0)
console.log('ok  dalla copertina si passa alla nuova e la vecchia si butta')
