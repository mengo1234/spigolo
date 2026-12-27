// Gli steccati dei prati e le paline da neve della statale, in paese. Da lontano restano i listelli fusi nella maglia della zona (paese.js), apposta più
// sottili di questi: da vicino ci cresce attorno il legno vero, tre maglie istanziate e nient'altro.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { corpo, vesti } from './materia.js'
import { bordi } from './spigoli.js'
import { qualita } from './qualita.js'
import { fusto, berretto, filoDiNeve } from './legno-tondo.js'

export const STANGHE = [0.42, 0.78], LATO = 0.079 // quota delle stanghe e quanto stanno di fianco al palo
const PASSO = 2, caso = (n) => { const v = Math.sin(n * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v) }
function pezzo(g, classe, tinta, asse) {
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new THREE.Color(tinta), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); bordi(g, 'PlaneGeometry'); return vesti(g, classe, asse)
}
const NEVE = 0xeff4fa
const palo = () => mergeGeometries([pezzo(fusto([0, -0.4, 0], [0.012, 1.1, 0.006], 0.077, 0.071, { seme: 4, lati: 14, storto: 0.004, sbieco: 0.2 }), 'asse', 0x81705c, 1), pezzo(berretto(0.07, 0.085, 3).translate(0.012, 1.1, 0.006), 'opacoD', NEVE, 1)])
const stanghe = () => mergeGeometries(STANGHE.flatMap((h, i) => {
  const A = [-0.1, h, LATO], B = [PASSO + 0.1, h, LATO], k = { seme: 9 + i * 5, lati: 11, giri: 6, storto: 0.003, spacco: [0, 0, -1], sbieco: 0.1 }
  return [pezzo(fusto(A, B, i ? 0.049 : 0.056, i ? 0.056 : 0.05, k), 'asse', i ? 0x8e7a62 : 0x84715b, 0), ...filoDiNeve(A, B, 0.052, { seme: 5 + i * 3, alto: i ? 0.036 : 0.022 }).map((g) => pezzo(g, 'opacoD', NEVE, 0)),
    ...[0, PASSO].map((x) => pezzo(new THREE.CylinderGeometry(0.011, 0.012, 0.012, 8).rotateX(Math.PI / 2).translate(x, h, LATO + 0.053), 'metalloD', 0x4d565d, 2))]
}))
/** La palina della statale: legno verniciato d'arancio, fascia bianca rifrangente, testa nera. */
const palina = () => { const giro = (P) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 16); return mergeGeometries([
  pezzo(giro([[0.047, -0.4], [0.045, 0.5], [0.0435, 1.08]]), 'lucidoD', 0xd9601f, 1), pezzo(giro([[0.0435, 1.08], [0.0452, 1.082], [0.0452, 1.278], [0.0435, 1.28]]), 'lucidoD', 0xe9ebe8, 1), pezzo(giro([[0.0435, 1.28], [0.043, 1.41]]), 'lucidoD', 0xd9601f, 1),
  pezzo(giro([[0.043, 1.41], [0.0465, 1.413], [0.0465, 1.6], [0.041, 1.622], [0, 1.626]]), 'lucidoD', 0x1b1c1e, 1), pezzo(berretto(0.043, 0.06, 7).translate(0, 1.624, 0), 'opacoD', NEVE, 1)]) }

/** `campate` = [[ax, ya, az, bx, yb, bz]…], `paline` = [[x, y, z]…]. */
export class SteccatiPaese {
  constructor(gruppo, campate, paline) {
    const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3()
    const dritto = (x, y, z, n) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, caso(n) * 6.283), S.set(0.98 + 0.1 * caso(n * 3), 0.97 + 0.07 * caso(n * 5), 0.98 + 0.1 * caso(n * 7))).clone(), visti = new Set(), pali = [], rette = []
    campate.forEach(([ax, ya, az, bx, yb, bz], i) => {
      for (const [x, y, z] of [[ax, ya, az], [bx, yb, bz]]) { const k = Math.round(x * 5) * 1e6 + Math.round(z * 5); if (visti.has(k)) continue; visti.add(k); pali.push({ x, z, m: dritto(x, y, z, x * 3 + z) }) }
      const L = Math.hypot(bx - ax, bz - az), gira = i % 2; X.set(bx - ax, yb - ya, bz - az).divideScalar(PASSO); Z.set(-(bz - az) / L, 0, (bx - ax) / L)
      rette.push({ x: (ax + bx) / 2, z: (az + bz) / 2, m: (gira ? M.makeBasis(X.clone().negate(), Y, Z).setPosition(bx, yb, bz) : M.makeBasis(X, Y, Z).setPosition(ax, ya, az)).clone(), specchio: gira })
    })
    this.serie = [[palo, pali], [stanghe, rette.filter((q) => !q.specchio)], [() => this.rovescia(stanghe()), rette.filter((q) => q.specchio)], [palina, paline.map(([x, y, z]) => ({ x, z, m: dritto(x, y, z, x + z * 3) }))]].map(([fa, L]) => ({ fa, L, o: null })); this.gruppo = gruppo
  }
  /** Le campate prese dall'altro capo sono specchiate: si rigirano i triangoli, se no si vedrebbe il di dentro. */
  rovescia(g) { for (const a of Object.values(g.attributes)) { const n = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let k = 0; k < n; k++) { const p = (i + 1) * n + k, q = (i + 2) * n + k, t = v[p]; v[p] = v[q]; v[q] = t } } return g }
  aggiorna(x, z) {
    if (Math.hypot(x - (this.x ?? 1e9), z - this.z) < 3) return; this.x = x; this.z = z; const R = 18 + 9 * (qualita.ora.dettaglio ?? 1)
    for (const s of this.serie) {
      let n = 0; for (const q of s.L) { if (Math.abs(q.x - x) > R || Math.abs(q.z - z) > R) continue
        if (!s.o) { s.o = new THREE.InstancedMesh(s.fa(), corpo(), Math.min(s.L.length, 90)); s.o.frustumCulled = false; s.o.castShadow = s.o.receiveShadow = true; s.o.userData.senzaPiede = true; this.gruppo.add(s.o) }
        if (n < s.o.instanceMatrix.count) s.o.setMatrixAt(n++, q.m) }
      if (s.o) { s.o.count = n; s.o.visible = n > 0; s.o.instanceMatrix.needsUpdate = true }
    }
  }
}
