// node prove/malghe-ospiti.mjs
import assert from 'node:assert/strict'
import { costruisci } from '../src/officina-case.js'

const d = costruisci({ tipo: 'rifugio', nome: 'Pizzeria zum Sepp' })
assert.deepEqual(d.terra.muri.map(({ x, z, w, d }) => [x, z, w, d]), [
  [-2.6, 0, 10.3, 7.3], [-4.4, -2.2, 7.7, 5.7], [5.6, 1.2, 2.3, 3.2], [12.4, -2.6, 4.3, 5.5],
])
assert.deepEqual(d.terra.soglie.map(q => q.map(t => +t.toFixed(5))), [
  [1.8, 7.3, 0, 1, 0.7], [10.6, 2.9, 0, 1, 1.3], [14.2, 2.9, 0, 1, 1.3],
])
assert.deepEqual(d.cartelli.map(q => q[0]), ['Pizzeria zum Sepp', 'ZUM SEPP', 'bed & breakfast'])
const [, l, m, o] = d.cartelli[1]
assert.ok(m[12] - l / 2 > 12.4 - 3.25 && m[12] + l / 2 < 12.4 - 0.745)
assert.ok(m[13] + l * o.alto / 2 < 7.61)
const [, w, p, k] = d.cartelli[2]
assert.ok(p[13] + w * k.alto / 2 < m[13] - l * o.alto / 2)

// Spigoli in cima ai vetri della veranda e lungo gli aggetti dei balconi.
const lato = new Set(), balcone = new Set(), vetri = new Set()
const vicino = (x, v) => Math.abs(x - v) < 1e-4
for (const { tipo, v } of d.maglie) {
  assert.ok(v.every(Number.isFinite))
  for (let i = 0; i < v.length; i += 13) {
    const [x, y, z] = [v[i], v[i + 1], v[i + 2]]
    if (tipo === 'lastra' && vicino(x, 7.8)) {
      if (vicino(z, -1.8) && vicino(y, 6.6)) lato.add('dietro')
      if (vicino(z, 4.3) && vicino(y, 5.85)) lato.add('davanti')
    }
    if (x > 8.15 && z > 4.24 && z < 4.5 && y > 3.6 && y < 4.5) balcone.add(x > 12.95)
    if (tipo === 'vetro' && x > 8.15 && z > 2.62 && z < 2.91 && vicino(y, 7.014)) vetri.add(x.toFixed(4))
  }
}
assert.equal(vetri.size, 10)
assert.equal(lato.size, 2)
assert.equal(balcone.size, 2)
console.log('Zum Sepp, tre soglie, cinque finestre alte, scritte, vetrata e balconi OK')
