// La neve di una palla che resta addosso: si schiaccia dove ha battuto, segue quell'osso, perde pezzi, si scioglie. Una sola maglia a istanze per tutti.
import * as THREE from 'three'
import { materiaNeve } from './palle-neve.js'
import { pezzo } from './zolle.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const tra = (a, b) => a + Math.random() * (b - a), liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const T = new THREE.Matrix4(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), N = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), A = new THREE.Vector3(), B = new THREE.Vector3()

export class NeveAttaccata {
  constructor(scena, fx, n = 72) {
    Object.assign(this, { fx, n, lista: [] }); this.m = new THREE.InstancedMesh(pezzo(5, 3, 14), materiaNeve(), n); this.m.count = 0; this.m.visible = false; this.m.frustumCulled = false; this.m.receiveShadow = true; this.m.userData.senzaPiede = true; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scena.add(this.m)
    const io = this, suo = this.m.updateMatrixWorld; this.m.updateMatrixWorld = function (f) { suo.call(this, f); io.posa() } // si mette a posto un attimo prima del disegno, quando i corpi hanno già la posa nuova: se no in corsa resta indietro di un fotogramma
  }
  /** chi: di chi è · telaio(M): mette in M la matrice dell'osso, falso se non c'è più · p, n: punto e verso fuori · v: da dove veniva · quanta 0..1.5 */
  attacca(chi, telaio, p, n, v, quanta = 1) {
    if (!telaio(T)) return; const inv = T.clone().invert(), k = Math.min(1.25, 0.55 + 0.45 * quanta); N.set(n.x, n.y, n.z).normalize(); Q.setFromUnitVectors(Z, N); A.set(1, 0, 0).applyQuaternion(Q); B.set(0, 1, 0).applyQuaternion(Q)
    const l = Math.hypot(v[0], v[1], v[2]) || 1, vx = (v[0] * A.x + v[1] * A.y + v[2] * A.z) / l, vy = (v[0] * B.x + v[1] * B.y + v[2] * B.z) / l // la neve si allarga dalla parte dove andava
    const uno = (a, b, r, spessa, resta) => {
      while (this.lista.length >= this.n) this.lista.shift(); P.set(p.x, p.y, p.z).addScaledVector(A, a).addScaledVector(B, b).addScaledVector(N, r * spessa * 0.25 - (a * a + b * b) * 3); Q2.setFromAxisAngle(Z, tra(0, 6.28)); Q2.premultiply(Q)
      this.lista.push({ chi, telaio, L: new THREE.Matrix4().compose(P, Q2, S.setScalar(1)).premultiply(inv), r, spessa, t: 0, resta, cade: Math.random() < 0.6, x: P.x, y: P.y, z: P.z, vx: 0, vy: 0, vz: 0, fx: tra(0.85, 1.2), fy: tra(0.85, 1.2) })
    }
    uno(0, 0, 0.056 * k, 0.42, tra(4, 6.5)); const g = Math.round(4 + 5 * k); for (let i = 0; i < g; i++) { const a = tra(0, 6.28), d = 0.035 + 0.075 * Math.sqrt(Math.random()) * k; uno(Math.cos(a) * d + vx * 0.03, Math.sin(a) * d + vy * 0.03, tra(0.012, 0.03) * k, tra(0.4, 0.7), tra(1.6, 6)) }
  }
  /** Una botta, una caduta, una mano che pulisce: ne viene via una parte. */
  scuoti(chi, quota = 0.7) { for (const g of this.lista) if (g.chi === chi && g.t > 0.12 && Math.random() < quota) { g.cade = true; g.resta = Math.min(g.resta, g.t + tra(0, 0.25)) } }
  via(chi) { this.lista = this.lista.filter((g) => g.chi !== chi) }
  passo(dt) {
    const L = this.lista, fx = this.fx()
    for (let i = L.length - 1; i >= 0; i--) {
      const g = L[i]; g.t += dt; if (!g.telaio(T)) { L.splice(i, 1); continue } M.multiplyMatrices(T, g.L); P.setFromMatrixPosition(M)
      if (dt > 1e-4) { const q = Math.min(1, dt * 14); g.vx += ((P.x - g.x) / dt - g.vx) * q; g.vy += ((P.y - g.y) / dt - g.vy) * q; g.vz += ((P.z - g.z) / dt - g.vz) * q } g.x = P.x; g.y = P.y; g.z = P.z
      if (g.t > g.resta && g.cade) { if (Math.hypot(g.vx, g.vy, g.vz) < 45) { fx?.zolle?.lancia(g.x, g.y, g.z, g.vx + tra(-0.3, 0.3), Math.min(1, g.vy) + 0.1, g.vz + tra(-0.3, 0.3), g.r * 0.6, 6); for (let j = 0; j < 3; j++) fx?.sp.lancia(g.x, g.y, g.z, g.vx * 0.8 + tra(-0.4, 0.4), 0, g.vz * 0.8 + tra(-0.4, 0.4), tra(0.006, 0.014), GRANELLO, g.y - 3) } L.splice(i, 1); continue }
      if (g.t > g.resta + 1.6) { L.splice(i, 1); continue }
    }
    this.m.visible = L.length > 0; if (!L.length) this.m.count = 0
  }
  posa() {
    let k = 0; for (const g of this.lista) {
      if (!g.telaio(T)) continue; M.multiplyMatrices(T, g.L); const batte = liscio(0, 0.07, g.t), va = 1 - liscio(g.resta, g.resta + 1.6, g.t), scioglie = 1 - 0.3 * Math.min(1, g.t / g.resta), r = g.r * va * scioglie; T.compose(P.set(0, 0, 0), Q.identity(), S.set(r * g.fx * (0.7 + 0.45 * batte), r * g.fy * (0.7 + 0.45 * batte), r * (1 - (1 - g.spessa) * batte))); M.multiply(T); this.m.setMatrixAt(k++, M)
    }
    this.m.count = k; if (k) this.m.instanceMatrix.needsUpdate = true
  }
}

/** Lo schizzo: quello che va dritto rimbalza fuori, quello che arriva storto prosegue lungo il corpo. v: velocità della palla, w: di chi la prende. */
export function schizza(fx, p, n, v, w, forza = 1) {
  if (!fx) return; const rx = v[0] - w[0], ry = v[1] - w[1], rz = v[2] - w[2], q = rx * n.x + ry * n.y + rz * n.z, tx = rx - q * n.x, ty = ry - q * n.y, tz = rz - q * n.z, V = Math.hypot(rx, ry, rz), terra = p.y - 3, f = Math.min(1.5, forza), W = 0.9
  const dir = () => { const a = Math.random() * 6.283, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u); let x = Math.cos(a) * s, y = u, z = Math.sin(a) * s; const d = x * n.x + y * n.y + z * n.z; return [x - d * n.x, y - d * n.y, z - d * n.z] } // di lato, sulla pelle
  for (let i = Math.round(80 * (0.5 + 0.5 * f)); i > 0; i--) { const d = dir(), k = tra(0.05, 0.3) * V, fu = tra(0.02, 0.16) * V, a = tra(0.15, 0.6); fx.sp.lancia(p.x + n.x * 0.03, p.y + n.y * 0.03, p.z + n.z * 0.03, w[0] * W + tx * a + d[0] * k + n.x * fu, w[1] * W + ty * a + d[1] * k + n.y * fu + 0.6, w[2] * W + tz * a + d[2] * k + n.z * fu, 0.005 + 0.024 * Math.random() ** 2, GRANELLO, terra) }
  for (let i = Math.round(5 * f + 1); i > 0; i--) { const d = dir(), k = tra(0.02, 0.09) * V; fx.sp.lancia(p.x + n.x * 0.06 + d[0] * 0.06, p.y + n.y * 0.06 + d[1] * 0.06, p.z + n.z * 0.06 + d[2] * 0.06, w[0] * W + tx * 0.16 + d[0] * k + n.x * 0.5, w[1] * W + ty * 0.1 + d[1] * k + 0.2, w[2] * W + tz * 0.16 + d[2] * k + n.z * 0.5, tra(0.04, 0.10) * (0.6 + 0.4 * f), NUVOLA, terra, 0.5, 1.5) }
  for (let i = Math.round(8 + 7 * f); i > 0; i--) { const d = dir(), k = tra(0.03, 0.16) * V, a = tra(0.05, 0.35); fx.zolle?.lancia(p.x + n.x * 0.05, p.y, p.z + n.z * 0.05, w[0] * W + tx * a + d[0] * k + n.x * 0.8, w[1] * W + ty * a + d[1] * k + tra(0, 1.2), w[2] * W + tz * a + d[2] * k + n.z * 0.8, 0.008 + 0.026 * Math.random() ** 2, 7) }
}
