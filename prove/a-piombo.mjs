// node prove/a-piombo.mjs — src/a-piombo.js trova gli stessi punti di Mesh.raycast, e molto prima.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { aPiombo } from '../src/a-piombo.js'
let s = 5; const caso = () => (s = (s * 16807) % 2147483647) / 2147483647, G = new THREE.Group(), L = []
for (let k = 0; k < 24; k++) {
  const g = k % 3 ? new THREE.SphereGeometry(4, 90, 70) : new THREE.PlaneGeometry(9, 9, 60, 60).rotateX(-Math.PI / 2), o = new THREE.Mesh(k % 2 ? g : g.toNonIndexed(), new THREE.MeshBasicMaterial({ side: k % 3 }))
  o.position.set(caso() * 6 - 3, caso() * 2, caso() * 6 - 3); o.rotation.y = caso() * 6; if (k % 7 === 6) o.rotation.x = 0.3; o.scale.setScalar(0.5 + caso()); if (k % 5 === 0) o.geometry.setDrawRange(300, 9000); G.add(o); L.push(o)
}
G.position.set(-540, 20, 310); G.rotation.y = 1.1; G.updateMatrixWorld(true)
const R = new THREE.Raycaster(); let ta = 0, tb = 0, punti = 0
for (let i = 0; i < 300; i++) for (const o of L) {
  R.set(new THREE.Vector3(-540 + caso() * 12 - 6, 26, 310 + caso() * 12 - 6), new THREE.Vector3(0, -1, 0)); R.far = i % 2 ? 6 : 1e4; const a = [], b = []
  let t = performance.now(); o.raycast(R, a); ta += performance.now() - t; t = performance.now(); aPiombo(o, R, b); tb += performance.now() - t
  assert.equal(b.length, a.length); a.forEach((q, j) => assert.deepEqual(b[j].point, q.point)); punti += a.length
}
console.log(`ok ${punti} punti uguali · ${ta.toFixed(0)} ms prima, ${tb.toFixed(0)} ms adesso`)
