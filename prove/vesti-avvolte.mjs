// Freddo, pacchi dell'aereo, armi e palco si agganciano tutti alla posa e allo sguardo di chi scia: ognuno una volta sola, in qualsiasi ordine e per quanto duri la bufera.
import { readFileSync } from 'node:fs'
import { Gelo } from '../src/gelo.js'
import { Mani } from '../src/montagna-mani.js'
let male = 0; const dice = (ok, che, n = '') => { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', che, n) }
const riga = readFileSync(new URL('../src/gelo.js', import.meta.url), 'utf8').split('\n').find((r) => r.includes('d.vesti = ')), aggancia = new Function('d', riga)
for (const primaFreddo of [true, false]) {
  let base = 0, freddo = 0, mani = 0; const d = { vesti: () => base++, regia: () => {} }, G = Object.assign(Object.create(Gelo.prototype), { posa: () => freddo++ }), M = Object.assign(Object.create(Mani.prototype), { vesti: () => mani++ })
  for (let i = 0; i < 60 * 600; i++) { if (primaFreddo) { aggancia.call(G, d); M.aggancia(d) } else { M.aggancia(d); aggancia.call(G, d) } }
  let rotto = ''; try { d.vesti({}) } catch (e) { rotto = e.message }
  dice(!rotto && base === 1 && freddo === 1 && mani === 1, `dieci minuti di bufera, ${primaFreddo ? 'prima il freddo' : 'prima la montagna'}: ognuno una volta`, rotto || `${base} ${freddo} ${mani}`)
}
process.exit(male ? 1 : 0)
