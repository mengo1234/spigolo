// La neve riportata — i dossi ai piedi di pali e alberi (colletti.js), i cumuli di piloni, massi, stazioni e rifugi (appoggio.js) — letta punto per punto
// dalle maglie che si vedono. Chi la preme (impronta.js) parte così dalla sua cima vera e non dal terreno che c'è sotto.
import * as THREE from 'three'

const CELLA = 1, NIENTE = -1e9, chiave = (i, j) => i * 65536 + j
/** Quota del triangolo a b c sotto (x, z), o NIENTE se il punto è fuori. P: vertici in fila. */
export function sulTriangolo(P, a, b, c, x, z) {
  a *= 3; b *= 3; c *= 3; const ax = P[a], az = P[a + 2], ux = P[b] - ax, uz = P[b + 2] - az, vx = P[c] - ax, vz = P[c + 2] - az, D = ux * vz - uz * vx; if (Math.abs(D) < 1e-9) return NIENTE
  const px = x - ax, pz = z - az, s = (px * vz - pz * vx) / D, t = (ux * pz - uz * px) / D; if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) return NIENTE
  return P[a + 1] + s * (P[b + 1] - P[a + 1]) + t * (P[c + 1] - P[a + 1])
}

/** Quanto è scura la neve dentro il triangolo a b c: la tinta T, che conta meno dove il manto sfuma. */
function mediaDi(P, T, a, b, c, x, z) {
  const A = a * 3, B = b * 3, E = c * 3, ux = P[B] - P[A], uz = P[B + 2] - P[A + 2], vx = P[E] - P[A], vz = P[E + 2] - P[A + 2], D = ux * vz - uz * vx, px = x - P[A], pz = z - P[A + 2], s = (px * vz - pz * vx) / D, t = (ux * pz - uz * px) / D
  const f = (i) => (1 - T.getX(i)) * T.getW(i); return f(a) * (1 - s - t) + f(b) * s + f(c) * t
}

export class Manto {
  /** tinta: quanto è scura la neve nell'ultimo punto letto (0 = bianca): il solco sotto la gronda, il piede dei tronchi. */
  constructor(ap) { this.tinta = 0; this.ap = ap; this.note = new WeakMap(); this.qui = []; this.k = NaN; this.S = new THREE.Sphere() }

  /** I triangoli di una maglia, divisi per riquadri di un metro: si fa una volta, la prima volta che ci si passa. */
  indice(o) {
    const g = o.geometry, f = this.note.get(g); if (f) return f
    const A = g.attributes.position, m = o.matrixWorld.elements, ferma = m[0] === 1 && m[5] === 1 && m[10] === 1 && !m[12] && !m[13] && !m[14], P = ferma ? A.array : new Float32Array(A.array.length), I = g.index.array, C = new Map()
    if (!ferma) { const v = new THREE.Vector3(); for (let i = 0; i < A.count; i++) v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld).toArray(P, i * 3) }
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, x0 = Math.floor(Math.min(P[a], P[b], P[c]) / CELLA), x1 = Math.floor(Math.max(P[a], P[b], P[c]) / CELLA), z0 = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2]) / CELLA), z1 = Math.floor(Math.max(P[a + 2], P[b + 2], P[c + 2]) / CELLA)
      for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const k = chiave(i, j), L = C.get(k); if (L) L.push(I[t], I[t + 1], I[t + 2]); else C.set(k, [I[t], I[t + 1], I[t + 2]]) }
    }
    const r = { P, C, T: g.attributes.color }; this.note.set(g, r); return r
  }
  vedi(o) { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true }
  /** Le maglie ferme che passano dal riquadro di un metro attorno a (x, z). */
  cerca(x, z) {
    const i = Math.floor(x / CELLA), j = Math.floor(z / CELLA), k = chiave(i, j), M = this.ap.suolo?.mucchi; if (k === this.k && M === this.M) return this.qui
    this.k = k; this.M = M; this.qui.length = 0; const fini = this.ap.colletti?.o
    for (const o of M ?? []) { if (o === fini || !o.geometry.index) continue; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const S = this.S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (Math.hypot(S.center.x - x, S.center.z - z) > S.radius + 1.5 || !this.vedi(o)) continue; const f = this.indice(o), L = f.C.get(k); if (L) this.qui.push(f.P, L, f.T) }
    return this.qui
  }
  /** Quota (nel mondo) della neve riportata in (x, z); −1e9 dove non ce n'è. */
  quota(x, z) {
    let y = this.ap.colletti?.quota(x, z) ?? NIENTE; this.tinta = y > NIENTE ? this.ap.colletti.tinta : 0; const Q = this.cerca(x, z)
    for (let q = 0; q < Q.length; q += 3) { const P = Q[q], L = Q[q + 1], T = Q[q + 2]; for (let t = 0; t < L.length; t += 3) { const h = sulTriangolo(P, L[t], L[t + 1], L[t + 2], x, z); if (h > y) { y = h; this.tinta = T ? mediaDi(P, T, L[t], L[t + 1], L[t + 2], x, z) : 0 } } }
    return y
  }
}
