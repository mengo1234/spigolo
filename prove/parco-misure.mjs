import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Banco } from '../src/banco.js'
import { boxParco, ALTO_BOX, PIANO, MEZZO_BOX, profiloBox, SU, GIU } from '../src/parco-neve.js'
import { SOSTANZE } from '../src/sostanze.js'

// Banco vero, senza scrivere le immagini nel canvas della tipografia.
const penna = new Proxy({ measureText: () => ({ width: 80 }) }, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => penna }) }
globalThis.Path2D = class {}
assert.deepEqual([ALTO_BOX, PIANO, MEZZO_BOX, SU, GIU], [0.32, 6, 0.6, 2.6, 1.4])
for (const [u, frazione] of [[-SU, 0], [-SU / 2, 0.5], [0, 1], [PIANO, 1], [PIANO + GIU / 2, 0.5], [PIANO + GIU, 0]]) {
  assert.ok(Math.abs(profiloBox(u) - frazione * ALTO_BOX) < 1e-10)
}

// Triangoli del modello precedente, rampe e aste comprese, dal lontano al vicino.
const prima = { box: [484, 2220, 14376], tubo: [540, 2640, 11892] }
const terreni = [
  () => 0,
  (x, z) => 0.06 * x - 0.34 * z,
  (x, z) => -0.07 * x + 0.28 * z,
  (x, z) => 0.035 * Math.sin(x * 1.3 + z * 0.4) * Math.sin(z * 0.9 + 1), // banco di prove/oggetti.html
]
const materiale = new THREE.MeshBasicMaterial()
const raggio = new THREE.Raycaster()
let raggi = 0
for (const tubo of [false, true]) for (const grado of [0, 1, 2]) {
  const nome = tubo ? 'tubo' : 'box'
  let tri = 0, scarto = 0, ondulato = 0
  for (const suolo of terreni) {
    const B = new Banco(grado, suolo)
    const genera = boxParco(B, { tubo })
    genera.next()
    genera.next() // montaggio del corpo finito, prima delle due rampe di neve
    const indici = B.k
    const curva = suolo === terreni.at(-1)
    for (let i = 0; i < B.n; i++) {
      if (B.G[4 * i + 2] === SOSTANZE.neve) continue
      const x = B.P[3 * i], y = B.P[3 * i + 1], z = B.P[3 * i + 2]
      const e = y - suolo(tubo ? 0 : x, z) - ALTO_BOX
      assert.ok(e < (curva ? 0.00025 : 0.000001), nome + ' sporgenza ' + e)
      if (!curva) scarto = Math.max(scarto, e)
    }
    for (const _ of genera) { /* misura anche le rampe e i paletti */ }
    tri = B.tri3
    assert.ok(tri <= prima[nome][grado])
    const g = B.forma()
    for (const attributo of ['position', 'uv', 'grana']) assert.ok(g.attributes[attributo].array.every(Number.isFinite))
    assert.ok(g.index.array.every(i => i < g.attributes.position.count))
    g.setDrawRange(0, indici)
    const pezzo = new THREE.Mesh(g, materiale)
    function misura(x, z, minimo, massimo) {
      raggio.ray.origin.set(x, 2.5, z)
      raggio.ray.direction.set(0, -1, 0)
      const punto = raggio.intersectObject(pezzo, false)[0]?.point
      const h = punto?.y - suolo(tubo ? 0 : x, z)
      const margine = curva ? [0.014, 0.003, 0.001][grado] : 0.000001
      assert.ok(h >= minimo - margine && h <= massimo + margine, [nome, grado, x, z, h, minimo, massimo].join(' '))
      if (curva && minimo === massimo) ondulato = Math.max(ondulato, Math.abs(h - massimo))
      raggi++
    }
    for (let i = 0; i <= 30; i++) {
      const z = -2.985 + i * 0.199
      if (tubo) {
        misura(0, z, ALTO_BOX, ALTO_BOX)
        for (const x of [-0.08, 0.08]) misura(x, z, 0.295, 0.301)
      } else {
        for (const x of [-0.574, -0.25, 0.25, 0.574]) misura(x, z, ALTO_BOX, ALTO_BOX)
      }
    }
    if (tubo) {
      for (let z = -2.5; z <= 2.5; z += 1.25) misura(0, z, ALTO_BOX, ALTO_BOX)
    } else if (grado === 2) {
      for (const x of [-0.48, 0, 0.48]) {
        for (const z of [-1, 1]) misura(x, z, 0.302, 0.304) // il giunto ha il suo fondo
        for (const s of [-2, 0, 2]) for (const dz of [-0.916, 0, 0.916]) {
          misura(x + 0.0017, s + dz, 0.315, 0.319) // impronta della chiave
          misura(x + 0.006, s + dz, 0.319, 0.320) // testa a filo
        }
      }
    }
    g.dispose()
  }
  console.log(nome, grado, tri, 'triangoli, sporgenza su piano inclinato', (scarto * 1000).toFixed(4),
    'mm, scarto massimo sul terreno ondulato dello studio', (ondulato * 1000).toFixed(2), 'mm')
}
materiale.dispose()
console.log('Verificati', raggi, 'contatti')
