// node prove/indice-neve.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { indiceNeve, magliaNeve } from '../src/indice-neve.js'
import { primaNeve62 } from './neve62.js'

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

// Modello FIFO teorico di riuso dei vertici, distinto dai tempi effettivi.
function recherches(I, taille) {
  const age = new Int32Array(I.length).fill(-taille)
  let charge = 0
  for (const k of I) if (age[k] <= charge - taille) age[k] = ++charge
  return charge
}
for (const n of [8, 16, 32, 64, 128, 256]) {
  const rif = prima(n), a = indiceNeve(n), b = indiceNeve(n)
  assert.deepEqual(magliaNeve(n, false), rif.array)
  if (n < 32) assert.deepEqual(a.array, rif.array)
  const I = a.array, visti = new Set()
  for (let j = 0; j < n * n * 6; j += 6) {
    const k = I[j], p = k - Math.floor(k / (n + 1))
    visti.add(p)
    for (let u = 0; u < 6; u++) assert.equal(I[j + u], rif.array[p * 6 + u])
  }
  assert.equal(visti.size, n * n)
  assert.deepEqual(I.subarray(n * n * 6), rif.array.subarray(n * n * 6))
  if (n >= 32) for (const t of [16, 24, 32]) {
    const x = recherches(rif.array, t), y = recherches(I, t)
    console.log(n, 'FIFO', t, x, '→', y)
    assert.ok(y < x * .8)
  }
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

const ap = { gruppoNeve: new THREE.Group() }
function tassello(n = 32) {
  const o = new THREE.Mesh(new THREE.BufferGeometry().setIndex(indiceNeve(n)))
  o.userData.n = n
  ap.gruppoNeve.add(o)
  return o.geometry.index
}
const i = tassello(), piccolo = tassello(16)
assert.equal(primaNeve62(ap, true), 1)
const j = tassello()
assert.deepEqual(i.array, prima(32).array)
assert.equal(i.array, j.array)
assert.equal(primaNeve62(ap, false), 2)
const k = tassello()
assert.deepEqual(i.array, k.array)
assert.deepEqual(j.array, k.array)
assert.equal(primaNeve62(ap, true), 3)
assert.deepEqual(k.array, prima(32).array)
assert.equal(piccolo.version, 0)
assert.deepEqual(piccolo.array, prima(16).array)
