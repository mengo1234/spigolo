// node prove/ricarica-armi.mjs: i momenti della ricarica sono in fila, contano giusto e si possono interrompere.
import assert from 'node:assert/strict'
import { RICARICHE, adesso, cominciati, dentro, ricarica } from '../src/ricarica-armi.js'
const NOMI = ['apre', 'stacca', 'butta', 'prende', 'infila', 'chiude', 'arma', 'torna']
for (const id of Object.keys(RICARICHE)) for (const vuota of [false, true]) { const n = 4, S = ricarica(id, { mancano: n, vuota }); let t = 0
  for (const x of S.momenti) { assert(NOMI.includes(x.nome), x.nome); assert(Math.abs(x.t - t) < 1e-9 && x.dura > 0); t += x.dura }
  assert.equal(dentro(S, 0, n), 0); assert.equal(dentro(S, S.durata, n), n); assert.equal(adesso(S, S.durata), null); assert.equal(adesso(S, 0).nome, S.momenti[0].nome)
  for (const hz of [20, 60, 144]) { let p = -1, k = 0; for (let f = 0; p < S.durata; f++) { k += cominciati(S, p, f / hz).length; p = f / hz } assert.equal(k, S.momenti.length, id + ' a ' + hz) } }
const P = ricarica('pompa', { mancano: 5 }); assert.equal(dentro(P, 1.3, 5), 2) // interrotto: restano le due già infilate
for (const id of ['pistola', 'mitraglietta', 'biathlon']) { const mezza = ricarica(id), vuota = ricarica(id, { vuota: true }); assert(mezza.durata < vuota.durata); assert(!mezza.momenti.some((x) => x.nome === 'butta') && vuota.momenti.some((x) => x.nome === 'butta')) }
{ // fra un colpo e l'altro: mano e suono partono e finiscono insieme
  const { CICLO } = await import('../src/armi-suoni.js'), { CICLI, ciclo } = await import('../src/ricarica-armi.js'); for (const id in CICLI) assert(CICLO[id], id + ': il gesto non ha suono') // un suono può arrivare prima della sua arma, un gesto muto no
  for (const id in CICLI) { const C = ciclo(id), q = CICLO[id]; assert(Math.abs(C.momenti[0].t - q.t) < .011 && Math.abs(C.durata - q.t - q.dura) < .011, id + ': il suono non segue la mano') } }
console.log('Ricariche: tutto a posto', Object.keys(RICARICHE).map((k) => `${k} ${ricarica(k, { mancano: 1, vuota: true }).durata.toFixed(2)} s`).join(' · '))
