// node prove/boschetto.mjs — quanto fusto nudo ha un albero nel fitto, al margine e da solo, e se il numero nascosto nella pendenza torna fuori giusto.
import assert from 'node:assert/strict'
import { nudo, potato, sfronda, unisci } from '../src/boschetto.js'
const L = []; for (let i = -10; i < 0; i++) for (let j = -10; j < 10; j++) L.push([i * 4 + (j % 2), j * 4, 17])
const f = sfronda(L), fitto = f(-20, 0, 17), margine = f(-4, 0, 17)
assert(fitto > 5, 'nel fitto si passa in piedi sotto i rami'); assert(margine < 1.8, 'al margine la chioma arriva in basso'); assert.equal(f(40, 0, 17), 0, 'da solo resta intero'); assert.equal(f(-20, 0, 5), 0, 'i piccoli restano interi')
for (const g of [-1.5, 0, 0.3, 1.5]) for (let n = 0; n <= 7.5; n += 0.25) { const u = Math.fround(unisci(g, n)); assert.equal(nudo(u), n); assert(Math.abs(u - n * 32 - g) < 1e-4, 'la pendenza resta quella') }
for (const g of [0, 3, 6.2831]) for (let n = 0; n <= 7.5; n += 0.25) { const u = Math.fround(unisci(g, n)); assert(Math.abs(u % 8 - g) < 1e-4 && Math.floor(u / 8) / 4 === n, 'e anche il giro del cartello') }
assert(potato(2, 1, 5) && !potato(6, 1, 5) && !potato(0.5, 1, 0)); console.log(`fitto ${fitto.toFixed(1)} m, margine ${margine.toFixed(1)} m: tutto a posto`)
