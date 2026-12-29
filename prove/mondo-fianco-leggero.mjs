import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import { Vector3 as V } from 'three'
import { sarto, officina } from '../src/folla.js'
import { execFileSync } from 'node:child_process'
import * as b from '../src/bacino-sagome.js'
import * as p from '../src/pantaloni-sagome.js'

// Le superfici attuali usano gli agganci reali. Solo il riferimento vive in memoria.
const hook = registerHooks({
  load(url, context, next) {
    if (!url.endsWith('?prima')) return next(url, context)
    const file = new URL(url).pathname.split('/').pop()
    const source = execFileSync('git', ['show', 'a8a2b11b:src/' + file], { encoding: 'utf8' })
      .replace("'./bacino-sagome.js'", "'./bacino-sagome.js?prima'")
    return { format: 'module', source, shortCircuit: true }
  }
})
const { bacino } = await import('../src/bacino-sagome.js?prima')
const { pantalone } = await import('../src/pantaloni-sagome.js?prima')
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
  return { centro, angoli }
}

const C = officina.CORPI[2]
const pose = sarto.mosse(false, false).slice(0, 4).map(m => sarto.giunti(m))
const prima = pose.map(J => posa(J, C, 0, bacino, pantalone))
const dopo = pose.map(J => posa(J, C, 0, b.bacino, p.pantalone))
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
      assert.equal(a.size, d.size)
      for (const [id, v] of a) {
        const delta = v.distanceTo(d.get(id))
        if (lod || corpo.tavola || /^[SD]([5-9]|1\d)\//.test(id)) assert.equal(delta, 0)
        massimo = Math.max(massimo, delta)
      }
    }
  }
  assert.ok(massimo < 16)
  console.log('taglia', i, 'spostamento massimo mm', massimo.toFixed(2))
}

const seduto = sarto.giunti(sarto.mosse(false, true)[7])
assert.deepEqual(posa(seduto, C, 0, bacino, pantalone), posa(seduto, C, 0, b.bacino, p.pantalone))
