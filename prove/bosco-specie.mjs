import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Bosco, materialeBosco } from '../src/alberi.js'
import { materialeLontano } from '../src/alberi-lontani.js'
import { profilo, PROFILO, tintaBosco } from '../src/bosco-specie.js'

// Un tassello senza ostacoli. Semina, raccolta e cartelli del gioco,
// evitando la costruzione degli stampi e la fotografia con WebGL.
const M = {
  min: [-20, -20], max: [20, 20], nx: 1, nz: 1, impianti: [], M: { rifugi: [] },
  paesaggio: { centro: [1e6, 1e6] }, piste: { vicina(x, z, p) { p.margine = -6 } },
  quotaNeve: () => .25, grezza: () => 0, bosco: () => 0, coperto: () => 1,
  alberiRilevati: () => [0, 1, 2, 3, 4].map((s) => [s * 4 - 8, 0, 12, s])
}
const B = Object.assign(Object.create(Bosco.prototype), {
  M, foreste: new Map(), piante: new Map(), scena: new THREE.Scene(),
  centro: new THREE.Vector3(), taglio: {}, vicini: [new Float32Array(120), 0],
  carico: { raccolti: a => a }, matLontano: new THREE.MeshLambertMaterial()
})
B.raccogli(0, 0)
const [buf, n] = B.vicini, g = B.cartelli(0, 0).geometry
assert.equal(n, 5)
assert.equal(g.instanceCount, n)
assert.equal(g.index.count, 6)
assert.equal(g.attributes.specie.itemSize, 4)
for (let s = 0; s < n; s++) {
  const i = 24 * s, tinta = buf[i + 20]
  assert.equal(g.attributes.specie.getX(s), buf[i + 16])
  assert.equal(g.attributes.specie.getY(s), tinta)
  assert.equal(tinta < 0, s === 3)
  assert.ok(buf[i + 19] > 0 && buf[i + 21] > 0)
  assert.equal(Math.abs(tintaBosco(s, 1)), [1, 1.08, 1, .86, .62][s])
}
assert.equal(buf[24 + 16], buf[72 + 16]) // stesso stampo del larice

// Verifica il profilo per 17 palchi e 64 orientamenti della variazione.
let prima = 0, dopo = 0
for (let i = 0; i < 64; i++) {
  const fase = i * Math.PI / 32
  assert.ok(profilo(0, fase, true) === 0)
  assert.equal(profilo(1, fase, true), 0)
  assert.ok(profilo(.2, fase, true) < -.25)
  assert.ok(profilo(.68, fase, true) > .09)
  for (let j = 0; j < 17; j++) {
    const t = j / 16, y = .15 + .79 * t, r = .185 * (1 - t) ** .72 + .03
    assert.equal(profilo(y, fase, false), .12 * Math.sin(y * 5 + fase))
    const scala = 1 + profilo(y, fase, true)
    assert.ok(scala > .5 && scala < 1.25)
    prima += r * (1 + profilo(y, fase, false))
    dopo += r * scala
  }
}
assert.ok(dopo <= prima) // indicatore geometrico, non un tempo GPU
const carica = THREE.TextureLoader.prototype.load
let vicino
try {
  THREE.TextureLoader.prototype.load = () => new THREE.Texture()
  vicino = materialeBosco()
} finally { THREE.TextureLoader.prototype.load = carica }
const lontano = materialeLontano({ colori: { texture: new THREE.Texture() }, normali: { texture: new THREE.Texture() }, L: 216, H: 288 }, {}, { TIPI: 5 })
for (const m of [vicino, lontano]) {
  const s = { ...THREE.ShaderLib.lambert, uniforms: {} }
  m.onBeforeCompile(s)
  const codice = m === vicino ? s.vertexShader : s.fragmentShader
  assert.ok(codice.includes(PROFILO))
  assert.equal(codice.split('profiloBosco(').length, 3)
}
console.log('5 specie, 1088 campioni, rapporto somma raggi', (dopo / prima).toFixed(3))
