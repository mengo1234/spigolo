// node prove/gradini-armi.mjs — le versioni sfoltite delle armi: indici giusti, da vicino e con lo zoom l'arma è intera, e chi la copia la trova intera.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as THREE from 'three'
import { ERRORI, gradino, intervalli, legaGradini } from '../src/gradini-armi.js'
const dir = new URL('../public/armi/', import.meta.url)
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const T = JSON.parse(readFileSync(new URL(f, dir))), b = readFileSync(new URL(f.replace('json', 'bin'), dir)); let o = 0, tot = [0, 0, 0, 0]
  for (const t of T.parti) { o += t.v * 20; const w = t.v < 65536 ? 2 : 4; for (let k = 0; k < t.i; k++) assert((w === 2 ? b.readUInt16LE(o + k * 2) : b.readUInt32LE(o + k * 4)) < t.v, f + ': indice fuori'); o = Math.ceil((o + t.i * w) / 4) * 4
    const g = t.g ?? [t.i]; assert.equal(g.reduce((a, x) => a + x, 0), t.i, f); const R = intervalli(g); for (let k = 0; k < 4; k++) tot[k] += (R[k] ?? R.at(-1))[1] / 3 }
  assert.equal(o, b.length, f + ': lunghezza'); assert(tot[2] < tot[0] * 0.45, `${f}: a tre metri ancora ${tot[2]} su ${tot[0]}`); console.log(f, tot.join(' → '))
}
const g = new THREE.BufferGeometry(); g.userData.gradini = intervalli([300, 90, 0, 12]); assert.deepEqual(g.userData.gradini, [[0, 300], [300, 90], [300, 90], [390, 12]])
const o = new THREE.Mesh(g), c = new THREE.PerspectiveCamera(50, 1.78, 0.05, 100), r = { domElement: { height: 900 } }, a = (d, fov = 50) => { c.position.set(0, 0, d); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(true); o.onBeforeRender(r, null, c); const n = g.drawRange.count; o.onAfterRender(); assert.equal(g.drawRange.count, 300); return n }
legaGradini(o); assert.equal(a(0.6), 300, 'da vicino intera'); assert.equal(a(5), 90); assert.equal(a(5, 5), 300, 'con lo zoom torna intera'); assert.equal(a(40), 12); assert.equal(gradino(0), 0); assert.equal(gradino(9), ERRORI.length); console.log('tutto giusto')
