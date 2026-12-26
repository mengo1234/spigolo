// Le zolle: pezzi di neve compatta che si staccano, rimbalzano, rotolano a valle e si fermano mezzi affondati.
// Un disegno solo per tutte. Le usano gli atterraggi, le frenate, le cadute, i rami che si scaricano e la valanga (con blocchi veri).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { limita } from './corpo.js'

const tra = (a, b) => a + (b - a) * Math.random()
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const STATO = 13 // x y z · vx vy vz · raggio · età · vita · asse di rotazione (3) · fermo da quanto
const Q = new THREE.Quaternion(), QG = new THREE.Quaternion(), A = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4()

/** Un pezzo di neve rotto: spigoli smussati, facce piatte dove si è staccato. */
export function pezzo(seme = 1, fine = 2) {
  const base = new THREE.IcosahedronGeometry(1, fine); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, tagli = Array.from({ length: 5 }, (_, k) => new THREE.Vector3(caso(k, seme) - 0.5, caso(k, seme + 1) - 0.5, caso(k, seme + 2) - 0.5).normalize())
  for (let i = 0; i < p.count; i++) {
    P.fromBufferAttribute(p, i); for (const [k, n] of tagli.entries()) { const d = P.dot(n), m = 0.62 + 0.12 * caso(k, seme + 5); if (d > m) P.addScaledVector(n, (m - d) * 0.9) }
    P.multiplyScalar(0.96 + 0.08 * caso(i, seme + 9)); p.setXYZ(i, P.x * 1.12, P.y * 0.86, P.z)
  }
  g.computeVertexNormals(); return g
}
/** La neve delle zolle: bianca al sole, azzurra sotto, e di notte buia come il resto. */
export const materiaZolle = () => new THREE.MeshStandardMaterial({ color: 0xf3f7fd, roughness: 1, metalness: 0, flatShading: true, envMapIntensity: 1, emissive: 0x2c4468, emissiveIntensity: 0.28 })

export class Zolle {
  /** quota(x, z): la neve com'è disegnata. n: quante al massimo; o: { geometria, ombra } */
  constructor(scena, quota, n = 150, o = {}) {
    Object.assign(this, { quota, n, usa: n }); this.s = new Float32Array(n * STATO); this.q = new Float32Array(n * 4); this.i = 0; this.vive = 0
    this.m = new THREE.InstancedMesh(o.geometria ?? pezzo(3, 1), materiaZolle(), n); this.m.frustumCulled = false; this.m.count = 0; this.m.receiveShadow = true; this.m.castShadow = o.ombra ?? false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.m.userData.senzaPiede = true; scena.add(this.m)
  }
  lunga(n) { this.usa = Math.min(this.n, Math.max(8, n | 0)) }
  azzera() { this.s.fill(0); this.vive = 0; this.m.count = 0 }

  /** Una zolla da (x, y, z) con la sua velocità; r: mezzo lato in metri; vita: secondi prima che la neve la ricopra. */
  lancia(x, y, z, vx, vy, vz, r = 0.05, vita = 9) {
    const i = this.i = (this.i + 1) % this.usa, k = i * STATO, s = this.s
    s[k] = x; s[k + 1] = y; s[k + 2] = z; s[k + 3] = vx; s[k + 4] = vy; s[k + 5] = vz; s[k + 6] = r * tra(0.65, 1.35); s[k + 7] = 0; s[k + 8] = vita * tra(0.8, 1.2); s[k + 9] = tra(-9, 9); s[k + 10] = tra(-5, 5); s[k + 11] = tra(-9, 9); s[k + 12] = 0
    Q.setFromEuler(new THREE.Euler(tra(0, 6), tra(0, 6), tra(0, 6))); this.q.set([Q.x, Q.y, Q.z, Q.w], i * 4); if (this.vive < i + 1) this.vive = i + 1
  }

  /** soffice 0..1: nella farina si fermano subito e affondano. toccata(x, z, r, v): ogni volta che una batte forte. */
  aggiorna(dt, soffice = 0, toccata = null) {
    if (!this.vive) return; const s = this.s, h = Math.min(dt, 0.05); let ultima = 0, c = 0
    for (let i = 0; i < this.vive; i++) {
      const k = i * STATO, r = s[k + 6]; if (!r) continue
      const eta = (s[k + 7] += h), resta = s[k + 8] - eta; if (resta <= 0) { s[k + 6] = 0; continue }
      ultima = i + 1
      if (s[k + 12] < 0.4) { // ancora in moto
        s[k + 4] -= 9.8 * h; s[k] += s[k + 3] * h; s[k + 1] += s[k + 4] * h; s[k + 2] += s[k + 5] * h
        const x = s[k], z = s[k + 2], y = this.quota(x, z) + r * (0.62 - 0.4 * soffice)
        if (s[k + 1] < y) {
          const e = Math.max(0.25, r), gx = (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), gz = (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz), vn = (-gx * s[k + 3] + s[k + 4] - gz * s[k + 5]) * l
          s[k + 1] = y
          if (vn < 0) { const rimbalzo = vn < -1 ? 1.28 - 0.2 * soffice : 1; s[k + 3] += gx * l * vn * rimbalzo; s[k + 4] -= l * vn * rimbalzo; s[k + 5] += gz * l * vn * rimbalzo; if (vn < -2.2) toccata?.(x, z, r, -vn) }
          // rotola: le grosse vanno più lontano, la farina le frena
          const f = Math.exp(-h * (1.5 + 0.16 / Math.max(0.03, r) + 5 * soffice)); s[k + 3] *= f; s[k + 5] *= f
          s[k + 9] = s[k + 5] / r * 0.8; s[k + 10] *= f; s[k + 11] = -s[k + 3] / r * 0.8
          s[k + 12] = Math.hypot(s[k + 3], s[k + 5]) < 0.35 ? s[k + 12] + h : 0
        }
        A.set(s[k + 9], s[k + 10], s[k + 11]); const w = A.length(); Q.fromArray(this.q, i * 4); if (w > 0.01) { QG.setFromAxisAngle(A.divideScalar(w), Math.min(w * h, 1.2)); Q.premultiply(QG); Q.toArray(this.q, i * 4) }
      } else Q.fromArray(this.q, i * 4)
      const via = limita(resta / 1.6, 0, 1), piu = limita(eta / 0.05, 0.3, 1); P.set(s[k], s[k + 1] - (1 - via) * r * 1.3, s[k + 2]); S.setScalar(r * piu * (0.55 + 0.45 * via)); this.m.setMatrixAt(c++, M.compose(P, Q, S))
    }
    this.vive = ultima; this.m.count = c; const b = this.m.instanceMatrix; b.clearUpdateRanges(); if (c) { b.addUpdateRange(0, c * 16); b.needsUpdate = true }
  }
}
