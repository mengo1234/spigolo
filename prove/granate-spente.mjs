// node prove/granate-spente.mjs — quello che non è ancora pronto (peso 0) non esce mai dai cubi, il resto sì.
import assert from 'node:assert/strict'
import { LANCI } from '../src/granate.js'
import { Armi } from '../src/armi.js'
const spente = Object.keys(LANCI).filter((k) => !LANCI[k].peso), usciti = {}, vero = Math.random
for (let i = 0; i < 20000; i++) { Math.random = () => (i + 0.5) / 20000; const k = Armi.prototype.trova.call({ arma: null }, Object.entries(LANCI)); usciti[k] = (usciti[k] ?? 0) + 1 } Math.random = vero
for (const k of spente) assert(!usciti[k], `${k} esce dai cubi`); for (const k of ['granata', 'granataNeve', 'botti', 'fumogena', 'accecante', 'incendiaria', 'appiccicosa']) assert(usciti[k] > 100, `${k} non esce più`); console.log('spente:', spente.join(', '), '· tutto giusto')
