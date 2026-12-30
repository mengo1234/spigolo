import assert from 'node:assert/strict'
import { ramettoLegno } from '../src/natura-rami.js'

// Stesso ordine degli argomenti e normalizzazione di Forma.v in alberi.js.
function genera(A, B, r) {
  const punti = [], idx = []
  ramettoLegno({ idx, v(x, y, z, T, u, v, nx, ny, nz, luce, fronda) {
    const n = [nx, ny, nz], l = Math.hypot(...n)
    assert.equal(fronda, .5)
    assert.ok(l > 0 && Number.isFinite(l))
    return punti.push({ p: [x, y, z], n: n.map(a => a / l) }) - 1
  } }, null, A, B, r, .79)
  return { punti, idx }
}

const meno = (a, b) => a.map((v, i) => v - b[i])
const prodotto = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
const croce = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a]
const A = [.02, .44, -.09], r = .0024
assert.deepEqual(genera(A, A, r), { punti: [], idx: [] })
let facce = 0, mancanti = 0, rovesce = 0
for (const asse of [[.08,0,0], [-.03,.04,.06], [.01,-.05,-.03], [0,.08,0], [0,-.08,0], [1e-10,.06,0]]) {
  const B = A.map((v, i) => v + asse[i])
  const { punti, idx } = genera(A, B, r)
  if (!punti.length) { mancanti++; continue }
  assert.equal(punti.length, 4)
  assert.equal(idx.length, 9)
  assert.deepEqual(punti[0].p, B)
  for (const { p } of punti.slice(1)) {
    assert.ok(Math.abs(Math.hypot(...meno(p, A)) - r) < 1e-12)
    assert.ok(Math.abs(prodotto(meno(p, A), asse)) < 1e-12)
  }
  for (let i = 0; i < idx.length; i += 3) {
    const [a,b,c] = idx.slice(i, i + 3).map(k => punti[k])
    const esterna = croce(meno(b.p, a.p), meno(c.p, a.p))
    assert.ok(prodotto(esterna, meno(a.p, A)) > 0)
    if ([a,b,c].some(v => prodotto(esterna, v.n) <= 0)) rovesce++
    facce++
  }
}
console.log({ facce, mancanti, rovesce })
assert.deepEqual({ facce, mancanti, rovesce }, { facce: 18, mancanti: 0, rovesce: 0 })
