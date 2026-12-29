import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import { Ray, Vector3 as V } from 'three'
import { sarto, officina } from '../src/folla.js'
import { execFileSync } from 'node:child_process'
import * as b from '../src/bacino-sagome.js'
import * as attuale from '../src/pantaloni-sagome.js'

// Mantieni il confronto del solo fianco con il taglio precedente.
// Il taglio nuovo viene controllato separatamente sulle stesse pose.
const hook = registerHooks({
  load(url, context, next) {
    if (url.endsWith('pantaloni-sagome.js?taglio')) {
      const source = execFileSync('git', ['show','8c3e85d3:src/pantaloni-sagome.js'], {encoding:'utf8'})
      return {format:'module',source,shortCircuit:true}
    }
    if (url.endsWith('?mac')) {
      const file = new URL(url).pathname.split('/').pop()
      const source = execFileSync('git', ['show', '31238c81:src/' + file], { encoding: 'utf8' })
        .replace(/(\.\/(?:bacino-sagome|fianco-leggero)\.js)'/g, "$1?mac'")
      return { format: 'module', source, shortCircuit: true }
    }
    if (!url.endsWith('?prima')) return next(url, context)
    const file = new URL(url).pathname.split('/').pop()
    const source = execFileSync('git', ['show', 'a8a2b11b:src/' + file], { encoding: 'utf8' })
      .replace("'./bacino-sagome.js'", "'./bacino-sagome.js?prima'")
    return { format: 'module', source, shortCircuit: true }
  }
})
const { bacino } = await import('../src/bacino-sagome.js?prima')
const { pantalone } = await import('../src/pantaloni-sagome.js?prima')
const vecchioB = await import('../src/bacino-sagome.js?mac')
const vecchioP = await import('../src/pantaloni-sagome.js?mac')
const p = await import('../src/pantaloni-sagome.js?taglio')
hook.deregister()

function tab(r, u) {
  const i = r.findIndex(a => a[0] >= u)
  if (i <= 0) return r.at(i).slice(1)
  const a = r[i - 1], b = r[i]
  return [1, 2].map(j => a[j] + (b[j] - a[j]) * (u - a[0]) / (b[0] - a[0]))
}

function posa(J, C, lod, bacino, pantalone) {
  const punti = new Map()
  function griglia(id, ni, nj, fn, zona, uv, offset, chiusa, luce) {
    for (let h = 0; h <= ni; h++) for (let j = 0; j < nj; j++) {
      const v = new V()
      fn(h, j, v)
      assert.ok(Number.isFinite(v.lengthSq()))
      const n = luce(h, j, v, new V())
      if (n) assert.ok(Number.isFinite(n.lengthSq()) && n.lengthSq() > 0)
      punti.set(id + h + '/' + j, v.sub(J.anca).multiplyScalar(1000))
    }
  }
  bacino('B', J, C, lod, griglia)
  for (const i of [0, 1]) {
    const { punto, lati, tagli, luce } = pantalone(J, C, i, lod, tab)
    griglia(i ? 'D' : 'S', tagli.length - 1, lati, punto, null, null, 0, true, luce)
  }
  return punti
}

function misure(pose, frame) {
  const pesi = frame === 90 ? [.45, 0, 0, .55] : frame === 135 ? [.135, .7, 0, .165] : [.135, 0, .7, .165]
  const v = id => pose.reduce((r, m, i) => r.addScaledVector(m.get(id), pesi[i]), new V())
  const centro = v('B2/0').z - (v('B2/2').z + v('B2/16').z) / 2
  const angoli = []
  for (const lato of ['S', 'D']) {
    const g = h => v(lato + h + '/6')
    for (const h of [1, 2]) {
      angoli.push(g(h).sub(g(h - 1)).angleTo(g(h + 1).sub(g(h))) * 180 / Math.PI)
    }
  }
  return { centro, angoli, v }
}

const C = officina.CORPI[2]
const pose = sarto.mosse(false, false).slice(0, 4).map(m => sarto.giunti(m))
const prima = pose.map(J => posa(J, C, 0, bacino, pantalone))
const dopo = pose.map(J => posa(J, C, 0, b.bacino, attuale.pantalone))
for (const frame of [45, 90, 135]) {
  const a = misure(prima, frame), d = misure(dopo, frame)
  assert.ok(d.centro > 0 && d.centro < 5)
  assert.ok(d.angoli.every((x, i) => x < a.angoli[i]))
  console.log(frame, 'centro mm', a.centro.toFixed(2), d.centro.toFixed(2),
    'angolo massimo °', Math.max(...a.angoli).toFixed(2), Math.max(...d.angoli).toFixed(2))
}

for (const [i, corpo] of officina.CORPI.entries()) {
  let massimo = 0
  for (const m of sarto.mosse(!!corpo.tavola, false).slice(0, 4)) {
    const J = sarto.giunti(m)
    for (const lod of [0, 1, 2]) {
      const a = posa(J, corpo, lod, bacino, pantalone)
      const d = posa(J, corpo, lod, b.bacino, p.pantalone)
      const corrente = posa(J, corpo, lod, b.bacino, attuale.pantalone)
      assert.equal(a.size, d.size)
      assert.equal(a.size, corrente.size)
      for (const [id, v] of a) {
        const delta = v.distanceTo(d.get(id))
        if (lod || corpo.tavola || /^[SD]([5-9]|1\d)\//.test(id)) assert.equal(delta, 0)
        if (lod || corpo.tavola) assert.equal(v.distanceTo(corrente.get(id)), 0)
        massimo = Math.max(massimo, delta, v.distanceTo(corrente.get(id)))
      }
    }
  }
  assert.ok(massimo < 16)
  console.log('taglia', i, 'spostamento massimo mm', massimo.toFixed(2))
}

const seduto = sarto.giunti(sarto.mosse(false, true)[7])
assert.deepEqual(posa(seduto, C, 0, bacino, pantalone), posa(seduto, C, 0, b.bacino, attuale.pantalone))

// Profondità della superficie vera, stessa diagonale di griglia in folla.js.
// In mm rispetto all'anca, lungo +Z dal retro del modello.
function profilo({ v }) {
  const triangoli = []
  for (const id of ['B', 'S', 'D']) {
    const n = id === 'B' ? 18 : 12
    const punto = (h, j) => v(id + h + '/' + j % n)
    for (let h = 0; h < (id === 'B' ? 9 : 3); h++) for (let j = 0; j < n; j++) {
      const a = punto(h, j), b = punto(h + 1, j), c = punto(h, j + 1), d = punto(h + 1, j + 1)
      triangoli.push([a, b, c], [b, d, c])
    }
  }
  const r = new Ray(new V(), new V(0, 0, 1)), q = new V()
  function z(x, y) {
    r.origin.set(x, y, -500)
    let distanza = Infinity
    for (const t of triangoli) if (r.intersectTriangle(...t, false, q)) distanza = Math.min(distanza, q.z)
    assert.ok(Number.isFinite(distanza))
    return distanza
  }
  const lati = (x, y) => (z(x, y) + z(-x, y)) / 2
  return [z(0, -30) - lati(60, -30), z(0, -100) - lati(40, -100), lati(120, -40)]
}

for (const [i, corpo] of officina.CORPI.entries()) {
  const mosse = sarto.mosse(!!corpo.tavola, false)
  const vecchie = [], attuali = [], taglio = []
  let massimo = 0
  for (const [indice, m] of [...mosse, sarto.mosse(!!corpo.tavola, true)[7]].entries()) {
    const J = sarto.giunti(m)
    const a = posa(J, corpo, 0, vecchioB.bacino, vecchioP.pantalone)
    const d = posa(J, corpo, 0, b.bacino, p.pantalone)
    const ora = posa(J, corpo, 0, b.bacino, attuale.pantalone)
    for (const [id, punto] of ora) {
      const delta = punto.distanceTo(d.get(id))
      if (corpo.tavola || indice === mosse.length || (indice >= 4 && indice <= 9) ||
          !/^[SD][2-8]\//.test(id)) assert.equal(delta, 0)
      assert(delta < 13, [i,indice,id,delta].join('/'))
      massimo = Math.max(massimo, punto.distanceTo(a.get(id)))
    }
    const k = indice
    if (corpo.tavola || k === mosse.length || (k >= 4 && k <= 9)) assert.deepEqual(d, a)
    for (const [id, punto] of a) {
      const delta = punto.distanceTo(d.get(id))
      if (/^[SD]([4-9]|1\d)\//.test(id)) assert.equal(delta, 0)
      massimo = Math.max(massimo, delta)
    }
    if (k < 4) { vecchie.push(a); attuali.push(d); taglio.push(ora) }
  }
  assert.ok(massimo < 13)
  if (corpo.tavola) continue
  for (const frame of [45, 90, 135]) {
    const a = misure(vecchie, frame), d = misure(attuali, frame)
    const fondo = ({ v }) => v('B1/0').z - (v('B1/2').z + v('B1/16').z) / 2
    assert.deepEqual(d.angoli, a.angoli)
    assert.ok(fondo(a) < 0 && fondo(d) > 0 && fondo(d) < 4)
    if (frame === 90) {
      const x = profilo(a), y = profilo(misure(taglio, frame))
      assert.deepEqual(y, profilo(d))
      assert.ok(y[0] > x[0] && y[0] < 12)
      assert.ok(x[1] < 0 && y[1] > 0 && y[1] < 12)
      assert.ok(y[2] > x[2] && y[2] - x[2] < 9)
      const mm = v => v.map(q => q.toFixed(2)).join(' ')
      console.log(i, 'centro alto, basso e Z fianco (mm)', mm(x), '->', mm(y))
    }
  }
}
