// node prove/baule.mjs — stampo, appoggio dei premi e quote nella neve.
import assert from 'node:assert/strict'
import * as T from 'three'
import { NOMI, metti, qualita } from '../src/qualita.js'
import { baule, Zampillo, riempiBaule, stampoBaule } from '../src/baule.js'

const g = stampoBaule()
assert.equal(stampoBaule(), g)
const n = g.attributes.position.count
for (const a of Object.values(g.attributes)) {
  assert.equal(a.count, n)
  assert.ok(a.array.every(Number.isFinite))
}
assert.ok(g.index.array.every(i => i < n))
assert.ok(g.index.count / 3 <= 10500)
g.computeBoundingBox()
assert.ok(g.boundingBox.min.y < 0 && g.boundingBox.max.y < 1.36)
const centri = []
const numero = riempiBaule({
  instanceMatrix: {},
  setMatrixAt(i, m) {
    const centro = new T.Vector3().setFromMatrixPosition(m)
    const r = .3035 * new T.Vector3().setFromMatrixScale(m).x
    const h = r * .0512 / .3035
    assert.ok(Math.abs(centro.x) + r <= .538)
    assert.ok(Math.abs(centro.z) + r <= .33)
    const y = centro.y - h / 2
    let posa = Math.abs(y - .56) < 1e-6
    for (const q of centri) {
      const d = Math.hypot(q.x - centro.x, q.z - centro.z)
      if (Math.abs(q.y + h / 2 - y) < 1e-6 && d < r) posa = true
      assert.ok(Math.abs(q.y - centro.y) >= h - 1e-6 || d >= 2 * r, 'premi intersecati')
    }
    assert.ok(posa, 'moneta sospesa ' + i)
    centri.push(centro)
  },
})
assert.equal(numero, 14)
console.log(g.index.count / 3, 'triangoli condivisi,', numero, 'monete appoggiate nel vano')

const semplice = new T.Group(), o = baule(semplice, 1, 2)
const vicino = o.children[0], camera = new T.PerspectiveCamera()
o.updateMatrixWorld(true)
for (const livello of NOMI) {
  metti(livello)
  for (const [d, mostra] of [[2, true], [8, true], [40, false], [21 * qualita.ora.gente, false], [8, true]]) {
    camera.position.copy(o.position)
    camera.position.z += d
    camera.updateMatrixWorld()
    o.update(camera)
    assert.equal(vicino.visible, mostra)
    assert.notEqual(semplice.visible, mostra)
  }
}
const scena = new T.Scene(), z = new Zampillo(scena), m = new T.Matrix4(), d = { x: 8, y: 1.65, z: 12 }
assert.equal(z.o.count, 22)
assert.equal(z.o.material, vicino.children[1].material)
assert.ok(z.o.geometry.attributes.parte)
assert.equal(z.o.visible, false)
z.parti([4, -2, 1.4])
for (let t = 0; t <= 150; t++) {
  z.passo(t ? 1 / 60 : 0, d)
  for (let i = 0; i < z.o.count; i++) {
    z.o.getMatrixAt(i, m)
    assert.ok(m.elements.every(Number.isFinite))
    if (t === 0 || t === 120) {
      const origine = t === 0 ? new T.Vector3(4, 1.4, -2) : new T.Vector3(d.x, d.y + 1, d.z - 0.36) // nelle mani a conca, davanti a chi guarda verso −z
      assert.ok(new T.Vector3().setFromMatrixPosition(m).distanceTo(origine) < 1e-5)
      const r = new T.Vector3().setFromMatrixScale(m).x * .3035
      assert.ok(Math.abs(r - (t ? 0 : .235)) < 1e-6)
    }
  }
}
assert.equal(z.o.visible, false)
console.log('Quattro livelli grafici, 22 premi in volo per 151 fotogrammi')
