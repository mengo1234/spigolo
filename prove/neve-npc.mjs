import assert from 'node:assert/strict'
import { Matrix4, Scene, Vector3 } from 'three'
import { Cose } from '../src/persone-cose.js'
import { LanciNeve, pallaVicina } from '../src/neve-npc.js'

const [[g]] = pallaVicina()
const { normal, position, color } = g.attributes
const a = new Vector3(), b = new Vector3(), c = new Vector3()
let min = Infinity, max = 0
assert.deepEqual(position.array, pallaVicina()[0][0].attributes.position.array)
assert.equal(position.count, color.count)
for (let i = 0; i < position.count; i++) {
  const r = a.fromBufferAttribute(position, i).length()
  min = Math.min(min, r)
  max = Math.max(max, r)
  assert.ok(b.fromBufferAttribute(normal, i).dot(a) > 0)
}
assert.ok(min >= .037 && max <= .051 && max - min > .005, [min, max])
assert.ok(g.index.count / 3 < 2100)
for (let k = 0; k < g.index.count; k += 3) {
  a.fromBufferAttribute(position, g.index.getX(k))
  b.fromBufferAttribute(position, g.index.getX(k+1))
  c.fromBufferAttribute(position, g.index.getX(k+2))
  assert.ok(b.sub(a).cross(c.sub(a)).dot(a) > 0, 'verso del triangolo ' + k / 3)
}
const s = new Scene(), oggetti = new Cose(s, 4)
const h = oggetti.prendi('palla'), m = new Matrix4().makeTranslation(3, 5, 6)
for (const lontano of [false, true, false]) {
  oggetti.metti(h, m, 1, lontano)
  const viste = h.v.maglie.filter(x => x.o.visible)
  assert.equal(viste.length, 1)
  const o = viste[0].o
  assert.equal(o.geometry.attributes.position.count, lontano ? 540 : position.count)
  const presa = new Matrix4()
  o.getMatrixAt(h.i, presa)
  assert.ok(presa.equals(m))
}
oggetti.lascia(h)
oggetti.togli()
assert.equal(s.children.length, 0)
console.log({ min, max, vertici: position.count, triangoli: g.index.count / 3 })

for (const hz of [20, 30, 60, 120]) for (const lontano of [false, true]) {
  const cose = new Cose(new Scene(), 2), mano = cose.prendi('palla')
  const origine = new Matrix4().makeRotationZ(.4).setPosition(3, 5, 6)
  cose.metti(mano, origine, 1, lontano)
  let frammenti = 0
  const mondo = { altezza: (x, z) => 4 + .12 * (z - 6) }
  const volo = new LanciNeve(), attori = { mondo, cose, schizzi: { butta(x, y, z) {
    assert.ok(Math.abs(y - mondo.altezza(x, z) - .015) < 1e-6)
    frammenti++
  } } }
  assert.ok(volo.lascia(attori, mano, 0, 4))
  assert.equal(volo.lascia(attori, mano, 0, 4), false, 'vasca piena')
  cose.nascondi(mano)
  const { h: lanciata } = volo.voli[0]
  const { o } = mano.v.maglie.find(m => m.banda === +lontano)
  for (let k = 0; k < hz && volo.voli.length; k++) {
    const t = k / hz, matrice = new Matrix4()
    o.getMatrixAt(lanciata.i, matrice)
    assert.ok(a.setFromMatrixPosition(matrice).distanceTo(b.set(3, 5 + 2.6*t - 4.9*t*t, 6 + 6*t)) < 1e-5)
    assert.ok(Math.abs(matrice.determinant() - 1) < 1e-6)
    volo.passo(attori, 1 / hz)
  }
  assert.equal(frammenti, 8)
  assert.equal(volo.voli.length, 0)
  assert.ok(!o.visible)
  assert.equal(cose.prendi('palla').i, lanciata.i)
  cose.togli()
}
console.log('Presa, volo e impatto su pendio verificati a 20, 30, 60 e 120 Hz')
