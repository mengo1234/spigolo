// Le persone fuori dal campo non si disegnano, e nemmeno le ombre che non ci possono arrivare. Mai il contrario. Uso: node prove/gente-campo.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { finoATerra, ombraFuori, pallaDelGruppo, pallaDi, LARGA, SCIA } from '../src/gente-campo.js'
let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647, tra = (a, b) => a + (b - a) * caso()
const c = new THREE.PerspectiveCamera(48, 1.87, 0.4, 7e4), f = new THREE.Frustum(), s = new THREE.Sphere(), d = new THREE.Vector3(), p = new THREE.Vector3(); let via = 0, giusti = 0
for (let i = 0; i < 20000; i++) {
  c.position.set(0, tra(1, 8), 0); c.lookAt(tra(-9, 9), tra(-3, 6), tra(-9, 9)); c.updateMatrixWorld(); f.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse))
  s.center.set(tra(-45, 45), tra(-5, 10), tra(-45, 45)); s.radius = LARGA; d.set(tra(-1, 1), tra(-1, -0.08), tra(-1, 1)).normalize(); const fuori = ombraFuori(f, s, d); if (fuori) via++
  let tocca = false; for (let t = 0; t <= SCIA && !tocca; t += 0.7) tocca = f.intersectsSphere(new THREE.Sphere(p.copy(s.center).addScaledVector(d, t), s.radius)); if (fuori) assert(!tocca, `ombra persa al giro ${i}`); else if (!tocca) giusti++
}
assert(via > 4000, `ne toglie poche: ${via}`)
s.center.set(0, 1, 0); d.set(0.6, -0.8, 0); assert(finoATerra(s, d, () => 0) > 5 && finoATerra(s, d, () => 0) < 16, 'in piano arriva presto a terra'); assert.equal(finoATerra(s, d, (x) => -x * 3), SCIA, 'dove il pendio scende più del sole non arriva mai'); assert.equal(finoATerra(s, d, (x) => (x > 3 && x < 5 ? 9 : -999)), SCIA, 'un dosso stretto non basta')
const G = new THREE.Group(); G.position.set(10, 5, -3); G.rotation.y = 1; G.updateMatrixWorld(); const uno = (x, y, z, più = {}) => ({ corpo: { x, y, z }, gruppo: { G }, rif: { stato: 'festa' }, ...più }), A = uno(1, 0, 2), B = uno(-7, 2, 4)
assert.equal(pallaDi(uno(0, 0, 0, { fis: {} }))(s), false, 'chi vola si disegna sempre'); pallaDelGruppo({ G, gente: [A, B] })(s)
for (const q of [A, B]) for (const [x, y, z] of [[0, 0, 0], [0, 2.1, 0], [1.6, 1, 1], [-1.6, 1, -1]]) assert(p.set(q.corpo.x + x, q.corpo.y + y, q.corpo.z + z).applyMatrix4(G.matrixWorld).distanceTo(s.center) <= s.radius, 'la palla del gruppo tiene tutti')
console.log(`tutto ok: ${via} ombre inutili su 20000, ${giusti} tenute per prudenza`)
