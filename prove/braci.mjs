import { strict as assert } from 'node:assert'
import { Box3, Matrix4, Scene, Vector3 } from 'three'
import { BRACI } from '../src/braci.js'
import { Cose } from '../src/persone-cose.js'

const scena = new Scene(), oggetti = new Cose(scena, 2)
for (const tipo of ['posacenere', 'sigaretta']) {
  const parti = BRACI[tipo](), limiti = new Box3(), a = new Vector3(), b = new Vector3(), c = new Vector3()
  let triangoli = 0, volume = 0
  for (const [g] of parti) {
    const {position, normal, color} = g.attributes
    for (const attr of [position, normal, color]) assert(attr.array.every(Number.isFinite))
    g.computeBoundingBox()
    limiti.union(g.boundingBox)
    const ind = g.index.array
    for (let i = 0; i < ind.length; i += 3) {
      a.fromBufferAttribute(position, ind[i])
      b.fromBufferAttribute(position, ind[i + 1])
      c.fromBufferAttribute(position, ind[i + 2])
      volume += a.dot(b.clone().cross(c)) / 6
      assert(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-16)
      triangoli++
    }
    if (tipo === 'posacenere' && g !== parti[0][0] && g !== parti[1][0]) {
      assert(g.boundingBox.min.y > .005 && g.boundingBox.min.y < .0086)
    }
  }
  assert(volume > 0)
  if (tipo === 'posacenere') {
    assert.equal(limiti.min.y, 0)
    const p = parti[0][0].attributes.position
    for (const r of [0, 24, 48, 72]) {
      const bordo = 1 + 11 * 96 + r
      assert(p.getY(bordo) < .022 && p.getY(bordo + 3) > .0299)
    }
  } else {
    assert(Math.abs(limiti.max.z - .034) < 1e-6)
    assert(limiti.min.z >= -.0521)
  }
  const h = oggetti.prendi(tipo)
  for (const lontano of [true, false, true]) {
    oggetti.metti(h, new Matrix4(), 1, lontano)
    const visibili = scena.children.filter(o => o.visible && o.isInstancedMesh)
    assert(visibili.length > 0 && visibili.length <= 2)
    const tot = visibili.reduce((s, o) => s + o.geometry.attributes.position.count / 3, 0)
    if (lontano) assert.equal(tot, tipo === 'sigaretta' ? 84 : 316)
    else assert.equal(tot, triangoli)
  }
  oggetti.lascia(h)
  console.log(tipo, triangoli, 'triangoli a distanza di dialogo, presa e appoggio verificati')
}
oggetti.togli()
