// node prove/wald-testata.mjs [--dettaglio]
// Legge le coordinate effettivamente restituite dalla fabbrica, nel piano
// della testata est. Il centro della faccia è all'estremo del braccio lungo.
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { costruisci, rifinisci } from '../src/officina-case.js'
import { STRATI } from '../src/disegni-misure.js'

const d = costruisci({ tipo: 'rifugio', nome: 'Waldhütte' })
assert.equal(d.terra.muri.length, 6)
assert.equal(d.gente.length, 29)
assert.equal(d.attrezzi.length, 18)
assert.equal(d.terra.soglie.length, 3)
const daMondo = new Matrix4().makeRotationY(0.1).setPosition(12.4, 0, -6.2)
  .multiply(new Matrix4().makeRotationY(Math.PI / 2).setPosition(12, 0, 0)).invert()
const P = new Vector3(), z = 1.86, occhio = 3.99
const vicino = (x, y) => Math.abs(x - y) < 1e-4
let cima = 0, bordo = 0, vetro = 0, neve = 0, spalle = 0
const finestre = new Set(), davanzali = new Set(), totale = [0, 0, 0]
for (const { tipo, v, g } of d.maglie) {
  assert.ok(v.every(Number.isFinite))
  totale[g] += v.length / 39
  for (let i = 0; i < v.length; i += 13) {
    P.fromArray(v, i).applyMatrix4(daMondo)
    const X = Math.abs(P.x), y = P.y, Z = P.z
    if (Z < 1.36 || Z > 2.45 || X > 2.66) continue
    if (tipo === 'vetro') {
      if (y > 3.5 && X < 0.3) {
        // Il campione delle stanze deve restare all'interno di una sola
        // casella, altrimenti il vetro si spezza fra vani o tende diverse.
        assert.ok(v[i + 6] > 0 && v[i + 6] < 0.5 && v[i + 7] > 0.375 && v[i + 7] < 0.5)
        assert.ok(Math.hypot(X, y - occhio) <= 0.226 && vicino(Z, z - 0.145))
        vetro++
      } else if (vicino(y, 1.12)) {
        assert.ok(vicino(Z, z - 0.235) && (vicino(X, 0.49) || vicino(X, 1.55)))
        finestre.add(Math.sign(P.x))
      }
    }
    if (v[i + 12] === STRATI.neve) {
      // La neve del tetto principale termina 10 cm dietro la parete.
      // Solo l'aggetto della copertina arriva davanti al filo di calce.
      if (y > 4.65 && Z > z) {
        if (X < 0.001) cima = Math.max(cima, y)
        if (X > 1.1 && X < 1.5) bordo = Math.max(bordo, Z)
        if (X < 2) assert.ok(y > 6.04 - 0.42 * X - 0.286, 'neve attraverso la parete')
        neve++
      }
      if (y > 1.1 && y < 1.25 && Z > z && X < 1.64) davanzali.add(Math.sign(P.x))
    }
    if (v[i + 12] === STRATI.intonaco && X > 2.5 && Z > z && y > 3) spalle++
  }
}
assert.deepEqual([...finestre].sort(), [-1, 1])
assert.deepEqual([...davanzali].sort(), [-1, 1])
assert.ok(spalle && vetro && neve)
assert.ok(cima > 6.159 && cima < 6.24)
assert.ok(bordo > z + 0.26 && bordo < z + 0.4)
console.log('Finestre e oculo, angoli e neve OK. Colmo', cima.toFixed(3), 'm, aggetto max', (bordo - z).toFixed(3), 'm.')
console.log('Waldhütte', totale, d.maglie.length, 'maglie,', d.commesse.length, 'commesse')
if (process.argv.includes('--dettaglio')) {
  const { maglie } = rifinisci(d)
  console.log('Fabbrica', maglie.length, 'maglie,', maglie.reduce((n, m) => n + m.i.length / 3, 0), 'triangoli')
}
