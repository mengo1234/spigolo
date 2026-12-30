// Il pezzo comune della folla tiene tutti e soli i triangoli di chi si vede, nello stesso ordine. node prove/folla-corta.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { soloChiSiVede } from '../src/folla-corta.js'
let seme = 11; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
const N = 30, chi = [], idx = []; for (let p = 0; p < N; p++) { const v = chi.length / 4, n = 40 + p * 7; for (let k = 0; k < n; k++) chi.push(1, 200 - p * 3, 0, 64); for (let k = 0; k < n * 2; k++) for (let a = 0; a < 3; a++) idx.push(v + Math.floor(caso() * n)) }
const g = new THREE.BufferGeometry(); g.setAttribute('chi', new THREE.BufferAttribute(new Uint8Array(chi), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1))
const gente = Array.from({ length: N }, (_, p) => ({ riga: 200 - p * 3, liv: 2, prima: 2, mix: 1 })); let scheda = Uint16Array.from(idx), scritte = 0
for (let q = 0; q < 3000; q++) {
  for (const p of gente) { if (caso() < .02 && p.mix >= 1) { p.prima = p.liv; p.liv = Math.floor(caso() * 5); p.mix = 0 } else if (p.mix < 1) p.mix = Math.min(1, p.mix + .2) }
  const v = g.index.version, n = soloChiSiVede(g, gente, 2), serve = new Set(gente.filter((p) => p.liv === 2 || p.mix < 1 && p.prima === 2).map((p) => p.riga)); assert.equal(n, serve.size)
  if (g.index.version !== v) { scritte++; for (const r of g.index.updateRanges) scheda.set(g.index.array.subarray(r.start, r.start + r.count), r.start); g.index.clearUpdateRanges() } // come fa three.js: arriva solo il tratto segnato
  const giusto = []; for (let i = 0; i < idx.length; i += 3) if (serve.has(chi[idx[i] * 4 + 1])) giusto.push(idx[i], idx[i + 1], idx[i + 2])
  assert.equal(g.drawRange.count, giusto.length); assert.deepEqual([...scheda.subarray(0, giusto.length)], giusto)
}
console.log(`3000 quadri, elenco sempre giusto · riscritto ${scritte} volte`)
