// I clienti continuano ad afferrare gli oggetti nello stesso punto della versione
// 2a2b8a8. Il manico attraversa l'origine e la punta arriva fino alla bocca.
import { strict as assert } from 'node:assert'
import { Box3, Matrix4, Scene, Vector3 } from 'three'
import { Cose } from '../src/persone-cose.js'

// Estremi locali in mm. La forchetta è lunga 199 mm, il cucchiaio 159 mm.
const ingombri = {
  forchetta: [-88, -10, -1, 111, 10, 1],
  coltello: [-70, -5, -3, 128, 9, 3],
  cucchiaio: [-80, -16, -6, 79, 16, 6],
  telefono: [-76, -37, -6, 76, 37, 5],
  boccale: [-40, -62, -41, 78, 85, 41],
  bombardino: [-30, -50, -31, 56, 118, 31],
  grappino: [-19, -30, -19, 19, 32, 19],
  vino: [-33, -90, -34, 33, 85, 34],
  piatto: [-134, -2, -134, 134, 58, 134],
  vassoio: [-210, -210, -8, 210, 210, 155],
  cuffie: [-129, -27, -42, 129, 157, 42],
  sci: [-1350, -8, -50, 1350, 232, 50]
}
const scena = new Scene(), cose = new Cose(scena, 2)
const mano = new Matrix4().makeRotationY(.52).setPosition(1, 1.2, 0)
const seconda = new Matrix4().makeTranslation(0, 2, 3)
for (const [nome, riferimento] of Object.entries(ingombri)) {
  const uno = cose.prendi(nome), due = cose.prendi(nome)
  assert(uno && due && uno.i !== due.i && uno.v === due.v, nome)
  cose.metti(uno, mano)
  cose.metti(due, seconda)
  const b = new Box3(), letta = new Matrix4()
  let triangoli = 0
  for (const {o} of uno.v.maglie) {
    if (!o.visible) continue
    const g = o.geometry, {position, normal} = g.attributes
    assert(position.count && position.count === normal.count, nome)
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite), nome)
    if (g.index) assert(g.index.array.every(i => i < position.count), nome)
    triangoli += (g.index?.count ?? position.count) / 3
    g.computeBoundingBox()
    b.union(g.boundingBox)
    for (const [h, m] of [[uno, mano], [due, seconda]]) {
      o.getMatrixAt(h.i, letta)
      assert(letta.elements.every((v, k) => Math.abs(m.elements[k] - v) < 1e-6), nome)
    }
  }
  assert(Number.isInteger(triangoli) && triangoli > 0, nome)
  const mm = [...b.min, ...b.max].map(v => Math.round(v * 1000))
  const posata = ['forchetta','coltello','cucchiaio'].includes(nome)
  if (posata) assert(b.containsPoint(new Vector3()), nome + ' fuori dal palmo')
  mm.forEach((v, k) => {
    const tolleranza = posata && k % 3 === 2 ? 8 : 3
    assert(Math.abs(v - riferimento[k]) <= tolleranza, nome + ' fuori misura ' + mm)
  })
  cose.lascia(uno)
  assert(due.v.maglie.some(({o}) => o.visible), nome)
  const riuso = cose.prendi(nome)
  assert.equal(riuso.i, uno.i, nome)
  cose.lascia(riuso)
  cose.lascia(due)
  assert(due.v.maglie.every(({o}) => !o.visible), nome)
  console.log('ok', nome, triangoli, 'triangoli', mm.join(' '), 'mm')
}
cose.togli()
assert.equal(scena.children.length, 0)
