// L'ombra della vela sulla neve: i cassoni veri proiettati lungo il sole, così è un'ala da qualunque parte la si guardi. Più la vela è alta, più il bordo si perde.
//   o.passo(vela, S, forza, quota, D, petto)   S: verso il sole · forza 0..1 · quota(x, z): la neve · D: metri da chi guarda · petto: { x, y, z } o null
import * as THREE from 'three'
import { Steso } from './aereo-forme.js'
import { FORMA } from './parapendio-vela.js'
import { limita, liscio } from './parapendio-aria.js'
const { cassoni: NC, passi: K, giro: NP } = FORMA, RIGHE = [0, 6, 11, 16, NP - 1], LATO = 192, TOCCHI = 14, V = new THREE.Vector3(), { hypot, max, min, sqrt, cos, sin } = Math
const tela = () => { const c = document.createElement('canvas'); c.width = c.height = LATO; return c }
export class OmbraVela {
  constructor() { this.s = new Steso(1, 16, () => {}, { misura: LATO }); this.s.m.visible = false; this.s.m.userData.senzaPiede = true; this.netta = tela(); this.P = new Float32Array(NC * 2 * RIGHE.length * 2); this.n = 0 }
  via() { this.s.m.visible = false }
  /** Dove cade ogni punto: la neve attorno è presa come un piano inclinato, il disegno poi la segue davvero. */
  passo(vela, S, forza, quota, D, petto) {
    const m = this.s.m; if (!S || forza < 0.03 || S.y < 0.08 || D > 620) { m.visible = false; return false } if (this.n++ % 3 && m.visible) return true
    const M = vela.m.matrixWorld, W = vela.p.array, P = this.P; vela.o.updateMatrixWorld(true); V.set(0, FORMA.alta, 0).applyMatrix4(M); { const c = (NC >> 1) * K * NP + (NP >> 1); V.fromArray(W, c * 3).applyMatrix4(M) }
    const cx = V.x, cy = V.y, cz = V.z; let x0 = cx, z0 = cz, h = 0; for (let i = 0; i < 4; i++) { h = limita((cy - quota(x0, z0)) / S.y, 0, 700); x0 = cx - S.x * h; z0 = cz - S.z * h }
    const y0 = quota(x0, z0), gx = (quota(x0 + 3, z0) - quota(x0 - 3, z0)) / 6, gz = (quota(x0, z0 + 3) - quota(x0, z0 - 3)) / 6, sotto = max(0.12, S.y - gx * S.x - gz * S.z); let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9
    const cade = (v) => { const t = max(0, (v.y - y0 - gx * (v.x - x0) - gz * (v.z - z0)) / sotto); v.x -= S.x * t; v.z -= S.z * t }
    for (let n = 0, k = 0; n < NC; n++) for (const q of [0, K - 1]) for (const j of RIGHE) { V.fromArray(W, ((n * K + q) * NP + j) * 3).applyMatrix4(M); cade(V); P[k++] = V.x; P[k++] = V.z; ax = min(ax, V.x); bx = max(bx, V.x); az = min(az, V.z); bz = max(bz, V.z) }
    const w = 0.07 + min(2.4, 0.045 * h), L = max(bx - ax, bz - az) + 2.6 * w + 0.4, x = (ax + bx) / 2, z = (az + bz) / 2, u = LATO / L, X = (i) => (P[i] - x) * u + LATO / 2, Z = (i) => (P[i + 1] - z) * u + LATO / 2, R = RIGHE.length, c = this.netta.getContext('2d')
    c.clearRect(0, 0, LATO, LATO); c.fillStyle = 'rgba(34,60,104,.86)'; c.beginPath()
    for (let n = 0; n < NC; n++) for (let j = 0; j < R - 1; j++) { const a = (n * 2 * R + j) * 2, b = a + 2, d = a + R * 2, e = d + 2, area = (X(e) - X(a)) * (Z(d) - Z(b)) - (X(d) - X(b)) * (Z(e) - Z(a)), G = area > 0 ? [a, b, e, d] : [d, e, b, a]; c.moveTo(X(G[0]), Z(G[0])); for (let i = 1; i < 4; i++) c.lineTo(X(G[i]), Z(G[i])); c.closePath() } // tutti girati dalla stessa parte: dove si coprono non si bucano
    c.fill(); c.strokeStyle = 'rgba(34,60,104,.5)'; c.lineWidth = max(1, 0.035 * u); c.beginPath(); for (let n = 0; n < NC; n += 2) { const a = n * 2 * R * 2; c.moveTo(X(a), Z(a)); for (let j = 1; j < R; j++) c.lineTo(X(a + j * 2), Z(a + j * 2)) } c.stroke() // le cuciture, dove la stoffa è doppia
    const o = this.s.t.image.getContext('2d'); o.clearRect(0, 0, LATO, LATO); o.globalCompositeOperation = 'lighter'; o.globalAlpha = 1 / TOCCHI; for (let i = 0; i < TOCCHI; i++) { const r = w * u * 0.62 * sqrt((i + 0.5) / TOCCHI), a = i * 2.39996; o.drawImage(this.netta, r * cos(a), r * sin(a)) } o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; this.s.t.needsUpdate = true
    void petto; this.s.lato = L; this.s.mat.opacity = (0.66 - 0.30 * liscio(4, 60, h)) * forza * (1 - liscio(420, 620, D)); this.s.metti(x, z, 0, quota, D < 160 ? 0.05 : 0.3); m.visible = true; this.larga = [bx - ax, bz - az, w]; return Number.isFinite(hypot(x, z))
  }
  togli() { this.s.togli() }
}
