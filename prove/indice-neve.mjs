// node prove/indice-neve.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { indiceNeve } from '../src/indice-neve.js'

// Il percorso di tassello() in aperto.js prima della tabella comune.
function prima(n) {
  const idx = [], W = n + 1
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const k = b * W + a; idx.push(k, k + W, k + 1, k + 1, k + W, k + W + 1) }
  let primo = W * W
  for (const [da, di, verso] of [[0, 1, 1], [n * W, 1, 0], [0, W, 0], [n, W, 1]]) {
    for (let t = 0; t < n; t++) {
      const a = da + t * di, b = a + di, c = primo + t, d = c + 1
      if (verso) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
    primo += W
  }
  return new THREE.BufferGeometry().setIndex(idx).index
}

for (const n of [8, 16, 32, 64, 128, 256]) {
  const rif = prima(n), a = indiceNeve(n), b = indiceNeve(n)
  assert.deepEqual(a.array, rif.array)
  assert.notEqual(a, b)
  assert.equal(a.array, b.array)
  const g = new THREE.BufferGeometry().setIndex(a)
  g.dispose()
  assert.equal(indiceNeve(n).array, b.array)
  a.needsUpdate = true
  assert.equal(b.version, 0)
  console.log(n, a.count, 'indici,', a.array.byteLength, 'byte CPU per formato')
}

function mediana(crea) {
  const t = []
  for (let j = 0; j < 11; j++) {
    const t0 = performance.now()
    for (let i = 0; i < 10; i++) crea(128)
    t.push((performance.now() - t0) / 10)
  }
  return t.sort((a,b) => a-b)[5].toFixed(4)
}
console.log('Solo indice 128, Node, ms CPU per tassello, prima e dopo', mediana(prima), mediana(indiceNeve))
