// L'elenco magro per le ombre: stessa sagoma, molti meno triangoli, niente facce rivoltate. node prove/ombre-magre.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { dimagrisci } from '../src/ombre-magre.js'
const conta = (g) => (g.index ?? g.attributes.position).count
/** La sagoma vista dal sole: quali caselle da `passo` copre. */
function sagoma(g, L, passo, giro = 0.7) {
  const P = g.attributes.position, S = new Set(), M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.6, giro, 0)), v = [0, 1, 2].map(() => new THREE.Vector3())
  for (let i = 0; i < L.length; i += 3) { v.forEach((q, k) => q.fromBufferAttribute(P, L[i + k]).applyMatrix4(M)); const n = 3 + Math.ceil(Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])) / passo * 2); for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const c = n - a - b; S.add(`${Math.floor((v[0].x * a + v[1].x * b + v[2].x * c) / n / passo)},${Math.floor((v[0].y * a + v[1].y * b + v[2].y * c) / n / passo)}`) } }
  return S
}
for (const [nome, g] of [['sfera', new THREE.SphereGeometry(0.3, 90, 60)], ['tubo', new THREE.CylinderGeometry(0.08, 0.06, 0.7, 60, 80)], ['nodo', new THREE.TorusKnotGeometry(0.3, 0.07, 300, 40)], ['bastoncino', new THREE.CylinderGeometry(0.008, 0.007, 1.2, 24, 120)], ['lamina', new THREE.BoxGeometry(0.4, 0.004, 0.4, 60, 1, 60)]]) {
  const n = conta(g), t = performance.now(), L = dimagrisci(g, 0.037, 0, n), ms = performance.now() - t, vera = sagoma(g, [...g.index.array], 0.041), magra = sagoma(g, L, 0.041); let manca = 0; for (const q of vera) if (!magra.has(q)) manca++
  console.log(`${nome}: ${n / 3} → ${L.length / 3} triangoli in ${ms.toFixed(1)} ms, sagoma persa ${(manca / vera.size * 100).toFixed(1)}%`)
  assert(L.length < n * 0.5); assert(manca / vera.size < 0.12); assert(L.length % 3 === 0 && Math.max(...L) < g.attributes.position.count)
}
{ // la giacca non si mangia i calzoni: strati diversi non si uniscono
  const g = new THREE.PlaneGeometry(0.01, 0.01, 1, 1), d = new THREE.BufferAttribute(new Float32Array(16), 4); d.setW(1, 1); const con = new Set(dimagrisci(g, 0.5, 0, 6, undefined, undefined, d)), senza = dimagrisci(g, 0.5, 0, 6); assert.equal(senza.length, 0); assert(con.size <= 2) }
console.log('tutto ok')
