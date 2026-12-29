import assert from 'node:assert/strict'
import * as THREE from 'three'
import { Bosco, FORME_BOSCO, materialeBosco } from '../src/alberi.js'
import { materialeLontano } from '../src/alberi-lontani.js'
import { CHI } from '../src/alberi-lontani.js'
import { scheletro, FORCA } from '../src/latifoglia.js'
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
  assert.ok(tinta > 0)
  assert.ok(buf[i + 19] > 0 && buf[i + 21] > 0)
  assert.equal(tintaBosco(s, 1), [1, 1.08, 1, .92, .62][s])
}
const di = (s) => buf[24 * s + 16]
assert.equal(di(1), 3); assert.equal(di(4), 3); assert.equal(di(2), 4)
assert.equal(di(3), 5) // la latifoglia ha il suo stampo
// Vicino a una casa o sotto le funi una chioma larga non ci sta: resta il larice.
assert.equal(B.ciSta(0, 0, 12), true)
M.paese = { occupato: (x) => x > 3 }; assert.equal(B.ciSta(0, 0, 12), false); assert.equal(B.ciSta(-20, 0, 12), true); delete M.paese
M.impianti = [{ valle: [0, -100], ux: 0, uz: 1, L: 200 }]; assert.equal(B.ciSta(6, 0, 12), false); assert.equal(B.ciSta(12, 0, 12), true); M.impianti = []

// La forma: il fusto si apre a un terzo, ogni ramo si divide in due, la chioma è larga e tonda.
const { pezzi } = scheletro(), estremo = (q) => q.P(1)
for (const q of pezzi) if (q.g < 3) {
  const B1 = estremo(q), figli = pezzi.filter((f) => f !== q && Math.hypot(...f.P(0).map((v, i) => v - B1[i])) < 1e-9)
  assert.equal(figli.length, 2, 'ogni ramo finisce in una forca')
  const D = figli.map((f) => { const a = f.P(0), b = f.P(0.2), d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); return d.map((v) => v / l) })
  assert.ok(D[0].reduce((s, v, i) => s + v * D[1][i], 0) < Math.cos(0.35), 'i due rami della forca si aprono')
}
const largo = (y0, y1) => { let r = 0; for (const q of pezzi) for (let u = 0; u <= 1; u += 0.1) { const [x, y, z] = q.P(u); if (y >= y0 && y < y1) r = Math.max(r, Math.hypot(x, z)) } return r }
assert.ok(largo(0.5, 0.75) > 0.25 && largo(0, FORCA - 0.08) < 0.02 && largo(0.5, 0.75) > largo(0.9, 2) * 1.2)
const limiti = { vicino: 5000, mezzo: 1700, ricco: 15000 }, L3 = FORME_BOSCO.larice(false), raggio = (g) => { const p = g.attributes.position; let r = 0, y = 0; for (let i = 0; i < p.count; i++) { r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i))); y = Math.max(y, p.getY(i)); assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))) } return [r, y] }
for (const k in limiti) { const g = FORME_BOSCO.spoglia(k), [r, y] = raggio(g); console.log('latifoglia', k, g.index.count / 3, 'triangoli, larga', (2 * r).toFixed(2), 'alta', y.toFixed(2)); assert.ok(g.index.count / 3 < limiti[k]); if (k === 'vicino') assert.ok(r * 0.98 < CHI.largo / 2 * 0.98 && y < CHI.alto - CHI.giu, 'sta tutta nella foto del cartello'); assert.ok(r > raggio(L3)[0] * 1.2) }

for (let i = 0; i < 64; i++) for (let j = 0; j < 17; j++) assert.equal(profilo(j / 16, i), .12 * Math.sin(j / 16 * 5 + i))
const carica = THREE.TextureLoader.prototype.load
let vicino
try {
  THREE.TextureLoader.prototype.load = () => new THREE.Texture()
  vicino = materialeBosco()
} finally { THREE.TextureLoader.prototype.load = carica }
const lontano = materialeLontano({ colori: { texture: new THREE.Texture() }, normali: { texture: new THREE.Texture() }, L: 216, H: 288 }, {}, { TIPI: 6 })
for (const m of [vicino, lontano]) {
  const s = { ...THREE.ShaderLib.lambert, uniforms: {} }
  m.onBeforeCompile(s)
  const codice = m === vicino ? s.vertexShader : s.fragmentShader
  assert.ok(codice.includes(PROFILO))
  assert.equal(codice.split('profiloBosco(').length, 3)
}
console.log('5 specie, la latifoglia ha la sua forma')
