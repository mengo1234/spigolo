import assert from 'node:assert/strict'
import * as THREE from 'three'
import { ARIA_BOSCO, Bosco, fraTratti, FORME_BOSCO, materialeBosco } from '../src/alberi.js'
import { materialeLontano } from '../src/alberi-lontani.js'
import { CHI } from '../src/alberi-lontani.js'
import { inForma, legno, numeri, quale, scheletro, FORCA, SCHELETRI, sposta, tavole } from '../src/latifoglia.js'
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
  const scheletro_ = buf[i + 16] === 5 ? quale(buf[i + 17], buf[i + 18]) : 0; assert.equal(g.attributes.specie.getX(s), buf[i + 16] + scheletro_); assert.equal(Math.floor((buf[i + 23] + 4) / 8), buf[i + 16] === 5 ? scheletro_ + 1 : 0) // la foto e lo stampo mostrano lo stesso scheletro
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

// Tre scheletri da uno stampo: diversi, dentro la foto del cartello, e lo shader legge gli stessi numeri dei conti qui.
{ const g = FORME_BOSCO.spoglia('vicino'), D = numeri(), conta = [0, 0, 0]; assert.equal(D.length, 49); for (let k = 0; k < 3000; k++) conta[quale(k * 3.7, k * 1.9)]++; assert.ok(conta.every((n) => n > 800), 'un terzo per uno')
  for (const v of [1, 2]) { const q = inForma(g, v), [r, y] = raggio(q); console.log('scheletro', v, 'largo', (2 * r).toFixed(2), 'alto', y.toFixed(2)); assert.ok(r * 0.98 < CHI.largo / 2 && y < CHI.alto - CHI.giu && y > 0.85 && r > 0.28)
    tavole()[v].forEach((T, i) => { const p = [0.1, 0.5, -0.07], a = sposta(v, i, p), k = (v - 1) * 24 + i * 3, b = [0, 1, 2].map((j) => D[k + j][0] * p[0] + D[k + j][1] * (p[1] - T.y0) + D[k + j][2] * p[2] + (j === 1 ? D[k][3] : 0)); a.forEach((w, j) => assert.ok(Math.abs(w - b[j]) < 1e-9)); assert.ok(T.y < SCHELETRI[v].forca + 0.075, 'ogni ramo parte dal fusto') }) }
  const punte = (v) => legno(v).map((l) => l[1]), lontane = (A, B) => A.reduce((s, a) => s + Math.min(...B.map((b) => Math.hypot(...a.map((w, i) => w - b[i])))), 0) / A.length; for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) assert.ok(lontane(punte(a), punte(b)) > 0.05, 'si distinguono') }
// La latifoglia davanti alla vista si dirada tutta insieme: via con l'obiettivo addosso a un ramo o al fusto, intera da poco più in là.
assert.ok(Math.abs(fraTratti([0, 0, 0], [0, 4, 0], 2, 1, -3, 0, 0, 6) - 2) < 1e-9); assert.ok(Math.abs(fraTratti([0, 0, 0], [0, 4, 0], 0, 6, 0, 0, 0, 0) - 2) < 1e-9)
{ const k = [0, 1, 2, 3, 4].find((s) => buf[24 * s + 16] === 5), x = buf[24 * k + 17], z = buf[24 * k + 18], U = ARIA_BOSCO.uDirada.value, vista = (d, chi) => { B.diradati?.clear(); ARIA_BOSCO.uChi.value.set(...(chi ?? [0, -1e4, 0]), chi ? 1.5 : 0); B.dirada({ position: new THREE.Vector3(x + d, 1.6, z) }, null); return Math.min(...U.map((q) => q.z)) }
  assert.equal(vista(0.4), 0); assert.equal(vista(3), 1); const m = vista(1); assert.ok(m > 0 && m < 1); assert.equal(vista(4, [x - 4, 1.4, z]), 0, 'fra la camera e chi scia'); assert.equal(vista(4, [x + 4, 1.4, z + 6]), 1) ; vista(50) }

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
