// La forma vera di massi e affioramenti per chi ci va contro: non un cerchio attorno al centro, ma la pietra che si vede sopra la neve.
// Di ogni roccia vicina si tiene una griglia di quote, presa dalla maglia che si disegna (massi.js, rocce.js), e il giro del suo piede nella neve. Si calcola la prima volta che ci si passa accanto.
//   cima(x, z)              → la quota della pietra lì, o −Infinity
//   dentro(x, z, margine)   → { x, z, nx, nz, r } la roccia che si sta toccando: da dove allontanarsi e in che direzione si esce, o null
//   fuori(d, margine)       → porta d fuori da ogni roccia; vero se l'ha spostato
//   scalino(x, z, y)        → per chi cammina: la pietra troppo alta da salire con un passo, o null
import * as THREE from 'three'

export const BASSA = 0.28 // sotto questa altezza sulla neve un sasso si scavalca (sassolini.js)
const N = 22, GIRI = 40, T = 80, PASSO = 0.34, SU = new THREE.Vector3(0, 1, 0), NN = new THREE.Vector3(), Q = new THREE.Quaternion(), O = new THREE.Object3D(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3()
/** Come è posato un masso: coricato un poco col pendio, mezzo sepolto. */
export function posaMasso(f, k, gx, gz, o = O) { o.rotation.order = 'XYZ'; o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 5], f[k + 4], f[k + 5] * 0.6); o.quaternion.premultiply(Q.setFromUnitVectors(SU, NN.set(-gx * 0.55, 1, -gz * 0.55).normalize())); o.scale.setScalar(f[k + 3]); o.updateMatrix(); return o.matrix }
export function posaAffioramento(f, k, o = O) { o.rotation.order = 'YXZ'; o.position.set(f[k], f[k + 1], f[k + 2]); o.rotation.set(f[k + 5], f[k + 4], 0); o.scale.setScalar(f[k + 3]); o.updateMatrix(); return o.matrix }

export class Sagome {
  constructor(paesaggio) { this.P = paesaggio; this.di = new WeakMap(); this.L = [] }
  /** Le rocce di un riquadro, senza ancora la forma. */
  riquadro(f, massi) {
    let l = this.di.get(f); if (l) return l
    l = []; for (let k = 0; k < f.length; k += massi ? 7 : 13) l.push({ x: f[k], z: f[k + 2], R: f[k + 3] * 1.75, f, k, massi, H: null }); this.di.set(f, l); return l
  }
  /** Le rocce che possono arrivare entro r metri da qui. */
  attorno(x, z, r = 1) {
    const P = this.P, L = this.L; L.length = 0; if (!P.gruppi) return L; const m = r + 6
    for (let j = Math.floor((z - m) / T); j <= Math.floor((z + m) / T); j++) for (let i = Math.floor((x - m) / T); i <= Math.floor((x + m) / T); i++) {
      const c = j * 4096 + i
      for (const [f, massi] of [[P.massiPer.get(c), true], [P.affioraPer?.get(c), false]]) if (f) for (const q of this.riquadro(f, massi)) if (Math.abs(q.x - x) < q.R + r && Math.abs(q.z - z) < q.R + r) { if (!q.H) this.scolpisci(q); if (q.alto > 0.1) L.push(q) }
    }
    return L
  }
  /** Una roccia per volta, le più vicine a 30 m: quando ci si arriva contro la forma è già pronta e non si perde un colpo. */
  prepara(x, z) {
    const P = this.P; if (!P.gruppi) return; let m = null, d = 900; for (let j = Math.floor((z - 30) / T); j <= Math.floor((z + 30) / T); j++) for (let i = Math.floor((x - 30) / T); i <= Math.floor((x + 30) / T); i++) {
      const c = j * 4096 + i; for (const [f, massi] of [[P.massiPer.get(c), true], [P.affioraPer?.get(c), false]]) if (f) for (const q of this.riquadro(f, massi)) if (!q.H) { const l = (q.x - x) ** 2 + (q.z - z) ** 2; if (l < d) { d = l; m = q } } }
    if (m) this.scolpisci(m)
  }
  scolpisci(q) {
    const P = this.P, { f, k, massi } = q, forma = f[k + 6], gruppo = massi ? P.gruppi[forma + 3] : P.scogli?.[forma + 3]; q.H = new Float32Array(N * N).fill(-1e6); q.alto = 0; if (!gruppo) return
    const M = massi ? (() => { const [gx, gz] = P.sotto(f, k); return posaMasso(f, k, gx, gz) })() : posaAffioramento(f, k), g = gruppo.geometry, p = g.attributes.position, I = g.index?.array, n = I ? I.length : p.count, H = q.H, da = -q.R, u = 2 * q.R / (N - 1)
    for (let t = 0; t < n; t += 3) { // la quota più alta della pietra sopra ogni punto della griglia
      A.fromBufferAttribute(p, I ? I[t] : t).applyMatrix4(M); B.fromBufferAttribute(p, I ? I[t + 1] : t + 1).applyMatrix4(M); C.fromBufferAttribute(p, I ? I[t + 2] : t + 2).applyMatrix4(M)
      const ax = (A.x - q.x - da) / u, az = (A.z - q.z - da) / u, bx = (B.x - q.x - da) / u, bz = (B.z - q.z - da) / u, cx = (C.x - q.x - da) / u, cz = (C.z - q.z - da) / u, D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az)
      for (const [x, z, y] of [[ax, az, A.y], [bx, bz, B.y], [cx, cz, C.y]]) { const i = Math.round(x), j = Math.round(z); if (i >= 0 && j >= 0 && i < N && j < N && y > H[j * N + i]) H[j * N + i] = y }
      if (Math.abs(D) < 1e-6) continue
      for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))), J = Math.min(N - 1, Math.floor(Math.max(az, bz, cz))); j <= J; j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), K = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx))); i <= K; i++) {
        const s = ((i - ax) * (cz - az) - (cx - ax) * (j - az)) / D, w = ((bx - ax) * (j - az) - (i - ax) * (bz - az)) / D; if (s < -1e-4 || w < -1e-4 || s + w > 1.0001) continue
        const y = A.y + (B.y - A.y) * s + (C.y - A.y) * w; if (y > H[j * N + i]) H[j * N + i] = y
      }
    }
    // il piede: da fuori verso il centro, dove la pietra comincia a uscire dalla neve
    const neve = (x, z) => P.ap.altezza(x, z), S = q.S = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = j * N + i; if (H[c] < -1e5) { S[c] = 0; continue } S[c] = H[c] - neve(q.x + da + i * u, q.z + da + j * u); q.alto = Math.max(q.alto, S[c]) }
    const O2 = q.orlo = new Float32Array(GIRI); q.largo = 0
    for (let a = 0; a < GIRI; a++) { const c = Math.cos(a / GIRI * 6.2832), s = Math.sin(a / GIRI * 6.2832); let r = q.R; for (; r > 0; r -= u * 0.3) if (this.leggi(q, S, c * r, s * r) > 0.12) break; O2[a] = Math.max(0, r); q.largo = Math.max(q.largo, r) }
  }
  /** Una griglia letta fra i suoi punti. */
  leggi(q, G, x, z) { const u = (N - 1) / (2 * q.R), a = (x + q.R) * u, b = (z + q.R) * u, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return -1e6; const s = a - i, t = b - j, c = j * N + i, A = G[c], B = G[c + 1], C = G[c + N], D = G[c + N + 1]; if (Math.min(A, B, C, D) < -1e5) return s < 0.5 ? (t < 0.5 ? A : C) : t < 0.5 ? B : D; return (A * (1 - s) + B * s) * (1 - t) + (C * (1 - s) + D * s) * t }
  /** Fin dove arriva il piede della roccia nella direzione di (dx, dz). */
  bordo(q, dx, dz) { const a = ((Math.atan2(dz, dx) / 6.2832 + 1) % 1) * GIRI, i = Math.floor(a), t = a - i; return q.orlo[i % GIRI] * (1 - t) + q.orlo[(i + 1) % GIRI] * t }
  cima(x, z) { let y = -Infinity; for (const q of this.attorno(x, z, 0)) { const h = this.leggi(q, q.H, x - q.x, z - q.z); if (h > -1e5 && h > y) y = h } return y }
  dentro(x, z, margine = 0.3, bassa = BASSA) {
    for (const q of this.attorno(x, z, margine)) {
      if (q.alto < bassa) continue; const dx = x - q.x, dz = z - q.z, l = Math.hypot(dx, dz), r = this.bordo(q, dx, dz) + margine; if (l >= r || !q.largo) continue
      const nx = l > 1e-3 ? dx / l : 1, nz = l > 1e-3 ? dz / l : 0; return { x: q.x, z: q.z, nx, nz, r, l, alto: q.alto }
    }
    return null
  }
  /** Con (x0, z0), dov'era un attimo fa, non fa mai salti: se per uscire servirebbe un balzo resta lì. */
  fuori(d, margine = 0.3, x0 = null, z0 = null) {
    if (!this.dentro(d.x, d.z, margine)) return false
    const { x, z } = d; let libero = false; for (let k = 0; k < 6 && !libero; k++) { const q = this.dentro(d.x, d.z, margine); if (!q) { libero = true; break } const r = q.r + 0.01 + 0.04 * k; d.x = q.x + q.nx * r; d.z = q.z + q.nz * r }
    libero ||= !this.dentro(d.x, d.z, margine)
    if (x0 !== null && (!libero || Math.hypot(d.x - x0, d.z - z0) > 0.4) && !this.dentro(x0, z0, 0)) { d.x = x0; d.z = z0; return true }
    for (let r = 0.4; r < 12 && !libero; r += 0.4) for (let a = 0; a < 16 && !libero; a++) { const X = x + Math.cos(a * 0.3927) * r, Z = z + Math.sin(a * 0.3927) * r; if (!this.dentro(X, Z, margine)) { d.x = X; d.z = Z; libero = true } } // in mezzo a un mucchio: il primo posto libero
    if (x0 !== null) { const a = d.x - x0, b = d.z - z0, l = Math.hypot(a, b); if (l > 0.5) { d.x = x0 + a / l * 0.5; d.z = z0 + b / l * 0.5 } } // ci si scivola, in qualche fotogramma, senza sparire da una parte all'altra
    return true
  }
  /** La camera non finisce nella pietra, e fra lei e chi guarda non ce n'è: se serve si alza. */
  sguardo(pos, su) {
    let alza = 0; for (const t of [0.4, 0.6, 0.8, 1, 1.12]) { const h = this.cima(su.x + (pos.x - su.x) * t, su.z + (pos.z - su.z) * t); if (h > -1e9) alza = Math.max(alza, (h + 0.35 - su.y) / t + su.y - pos.y) } if (alza > 0) pos.y += Math.min(alza, 7)
  }
  scalino(x, z, y) {
    if (!this.attorno(x, z, 0.24).length) return null
    let sx = 0, sz = 0, m = 0; for (let k = 0; k < 9; k++) { const a = k * 0.7854, u = k < 8 ? Math.cos(a) * 0.24 : 0, w = k < 8 ? Math.sin(a) * 0.24 : 0; let h = -1e6; for (const q of this.L) h = Math.max(h, this.leggi(q, q.H, x + u - q.x, z + w - q.z)); if (h > y + PASSO) { sx += u; sz += w; m++ } }
    if (!m) return null; const l = Math.hypot(sx, sz); if (l < 1e-3) { const q = this.L[0], a = x - q.x, b = z - q.z, r = Math.hypot(a, b) || 1; return { nx: a / r, nz: b / r } } return { nx: -sx / l, nz: -sz / l }
  }
}
