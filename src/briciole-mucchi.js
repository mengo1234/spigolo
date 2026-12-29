// I mucchi di neve smossa non sono panna montata: sopra e attorno al piede ci sono i pezzi rotti, dalla briciola al blocco. Stanno sulla neve spostata
// (neve-mossa.js), sempre negli stessi punti, e dove passano i cingoli spariscono: la neve pressata è liscia. Un disegno solo, con la neve di zolle.js.
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { materiaZolle, pezzo } from './zolle.js'

/** Quante se ne vedono in tutto, quanto è fitta la forma, fin dove (metri), quante per mezzo metro quadro nel punto più smosso. */
export const BRICIOLE = { n: 2200, fine: 2, fin: 46, fitte: 5 }
perLivello(BRICIOLE, { leggera: { n: 350, fine: 1, fin: 24, fitte: 2 }, media: { n: 1000, fine: 1, fin: 34, fitte: 3 }, ultra: { n: 5200, fine: 3, fin: 62, fitte: 8 } })
const caso = (i, j, k) => { const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n) }
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler()

export class Briciole {
  constructor(scena) {
    const n = this.n = BRICIOLE.n; this.T = new Map(); this.x = this.z = 1e9; this.nuove = false
    const m = this.m = new THREE.InstancedMesh(pezzo(5, BRICIOLE.fine, 13), materiaZolle({ sforma: 0.34 }), n); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.senzaPiede = true
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scena.add(m)
  }
  /**
   * Un quadretto di neve mossa è cambiato. a, b: angolo in punti della griglia; lato: punti; cella: metri; alta(i, j): metri di neve in più;
   * dura(i, j): 1 dove è pressata; quota(i, j): dove è disegnata. i, j da 0 a lato (compreso, per stare in mezzo fra due punti).
   */
  rifai(k, a, b, lato, cella, alta, dura, quota) {
    const V = []
    for (let j = 0; j < lato; j++) for (let i = 0; i < lato; i++) {
      const c = alta(i, j), v = Math.max(c, alta(i + 1, j), alta(i, j + 1), alta(i + 1, j + 1)); if (v < 0.05 || c < -0.02) continue
      const piede = c < 0.12 ? 1 : 0, ripida = Math.min(1, Math.hypot(quota(i + 1, j) - quota(i, j), quota(i, j + 1) - quota(i, j)) / cella), sciolta = 1 - dura(i, j); if (!sciolta) continue
      const I = a + i, J = b + j, macchia = caso(Math.floor(I / 3), Math.floor(J / 3), 7), quante = BRICIOLE.fitte * Math.min(1, v * 2.4) * (0.35 + 0.65 * macchia) * (piede ? 0.95 : 0.4 + 0.6 * ripida)
      for (let q = 0; q < quante; q++) { if (q + caso(I, J, q + 11) > quante) break
        const u = caso(I, J, q * 5 + 1), w = caso(I, J, q * 5 + 2), t = caso(I, J, q * 5 + 3), r = (0.011 + 0.10 * t ** 6 + 0.028 * t * t) * (piede ? 1.15 : 1) * Math.min(1, 0.45 + v)
        const y = (quota(i, j) * (1 - u) + quota(i + 1, j) * u) * (1 - w) + (quota(i, j + 1) * (1 - u) + quota(i + 1, j + 1) * u) * w
        V.push((I + u) * cella, y + r * 0.22, (J + w) * cella, r, caso(I, J, q * 5 + 4) * 6.28, t) }
    }
    if (V.length) this.T.set(k, { V, x: (a + lato / 2) * cella, z: (b + lato / 2) * cella }); else this.T.delete(k); this.nuove = true
  }
  via(k) { if (this.T.delete(k)) this.nuove = true }
  /** x, z: chi gioca. Si riscrive solo se è cambiata la neve o ci si è spostati di un po'. */
  passo(x, z) {
    if (!this.T.size && !this.m.count) return; if (!this.nuove && Math.hypot(x - this.x, z - this.z) < 3) return
    this.nuove = false; this.x = x; this.z = z; const L = []; for (const q of this.T.values()) { const d = Math.hypot(q.x - x, q.z - z); if (d < BRICIOLE.fin + 6) L.push([d, q.V]) } L.sort((p, q) => p[0] - q[0])
    let n = 0; for (const [, V] of L) for (let o = 0; o < V.length && n < this.n; o += 6) {
      const d = Math.hypot(V[o] - x, V[o + 2] - z), r = V[o + 3], k = Math.min(1, Math.max(0, (Math.min(BRICIOLE.fin, r * 900) - d) / 6)); if (k <= 0) continue // lontano restano solo i blocchi: le briciole non si vedrebbero
      const t = V[o + 5], g = V[o + 4]; M.compose(P.set(V[o], V[o + 1], V[o + 2]), Q.setFromEuler(E.set(g * 1.7, g, g * 2.3)), S.set(r * k * (0.85 + 0.4 * ((t * 7) % 1)), r * k * (0.6 + 0.35 * ((t * 13) % 1)), r * k * (0.8 + 0.4 * ((t * 23) % 1)))); this.m.setMatrixAt(n++, M)
    }
    this.m.count = n; const b = this.m.instanceMatrix; b.clearUpdateRanges(); if (n) { b.addUpdateRange(0, n * 16); b.needsUpdate = true }
  }
}
