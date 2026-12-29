// node prove/orologio.mjs. Una sola catena RAF anche dopo molte manovre.
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { OROLOGIO } from './orologio.js'
let ora = 0, scatti = 0, passi = 0
const coda = []
const mondo = { performance: { now: () => ora }, requestAnimationFrame: f => coda.push(f),
  __s: { scena: { disegna: () => scatti++ }, S: { d: {} } } }
mondo.window = mondo
runInNewContext('(' + OROLOGIO + ')()', mondo)
let precedente, verifica = false
function ciclo(t) {
  if (verifica) assert.ok(Math.abs(t - precedente - 1000 / 60) < 1e-6)
  precedente = t
  mondo.requestAnimationFrame(ciclo)
  passi++
  mondo.__s.scena.disegna()
}
function fotogramma() {
  ora += 1000 / 60
  for (const f of coda.splice(0)) f(ora)
}
ciclo()
for (let i = 0; i < 10; i++) {
  for (let k = 0; k < 5; k++) mondo.corri(.5)
  assert.equal(coda.length, 1)
  fotogramma()
  assert.equal(scatti, i + 2)
}
assert.equal(passi, 1511)
assert.ok(Math.abs(mondo.performance.now() - ora - 25000) < 1e-6)
assert.equal(mondo.corri(2, (_d, _t, i) => i === 6), .1)
assert.throws(() => mondo.corri(1, () => { throw Error('interruzione') }), /interruzione/)
fotogramma()
assert.equal(coda.length, 1)
assert.equal(scatti, 12)
console.log('Un solo ciclo dopo 50 avanzamenti, un arresto anticipato e una eccezione')

// Anche 40 ms di tempo CPU per singolo passo non allungano la simulazione.
verifica = true
mondo.corri(1, () => { ora += 40 })
assert.equal(coda.length, 1)
