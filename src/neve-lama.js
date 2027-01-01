// La neve sulla lama del gatto, quella che si vede davvero: spingendo sale lungo l'acciaio, si arriccia in cima e ricade davanti a blocchi; alzata resta
// un carico a gobbe che trabocca dagli orli, e scende man mano che si rovescia. Una maglia sola che cambia forma, più i blocchi (un disegno solo).
import * as THREE from 'three'
import { perLivello } from './qualita.js'
import { limita } from './corpo.js'
import { LAMA } from './gatti.js'
import { materiaNeve } from './palle-neve.js'
import { materiaZolle, pezzo } from './zolle.js'

export const NEVE_LAMA = { fianchi: 48, alto: 14, blocchi: 80, fine: 5 }
perLivello(NEVE_LAMA, { leggera: { fianchi: 24, alto: 9, blocchi: 30, fine: 3 }, media: { fianchi: 36, alto: 12, blocchi: 52, fine: 4 }, ultra: { fianchi: 64, alto: 18, blocchi: 130, fine: 7 } })
const PIEGA = 1.5, ALA = 0.42, LARGA = PIEGA + (LAMA.mezza - PIEGA) / Math.cos(ALA)
/** Il profilo della lama (gatti.js): v da 0, il coltello, a 1, la cima. Coordinate del modello. */
const lama = (x, v, out) => { const a = (v - 0.36) * 1.5, k = Math.max(0, Math.abs(x) - PIEGA); out[0] = Math.sign(x) * (Math.min(Math.abs(x), PIEGA) + k * Math.cos(ALA)); out[1] = Math.sin(a) * 0.78 + 0.42; out[2] = LAMA.z - Math.cos(a) * 0.44 + 0.34 + k * Math.sin(ALA); return out }
const h2 = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n) }
const rum = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), p = h2(i, j), q = h2(i, j + 1); return (p + (h2(i + 1, j) - p) * u) * (1 - v) + (q + (h2(i + 1, j + 1) - q) * u) * v }
const P = [0, 0, 0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), S = new THREE.Vector3(); const NESSUNO = []; let blocco = null, sciolta = null

export class NeveLama {
  constructor(pala) {
    const U = this.U = NEVE_LAMA.fianchi, W = this.W = NEVE_LAMA.alto, g = new THREE.BufferGeometry(), I = []; this.pos = new THREE.BufferAttribute(new Float32Array((U + 1) * (W + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.pos)
    for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; I.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1) } g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, LAMA.z + 0.5), 3.6)
    this.m = new THREE.Mesh(g, materiaNeve()); this.b = new THREE.InstancedMesh(blocco ??= pezzo(4, NEVE_LAMA.fine, 14), sciolta ??= materiaZolle({ sforma: 0.34 }), NEVE_LAMA.blocchi); this.b.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.b.frustumCulled = false
    this.g = new THREE.Group(); this.g.position.set(-LAMA.perno[0], -LAMA.perno[1], -LAMA.perno[2]); for (const o of [this.m, this.b]) { o.castShadow = o.receiveShadow = true; o.userData.senzaPiede = o.userData.condivisa = true; this.g.add(o) } pala.add(this.g); this.scalda = 90; this.m.geometry.setDrawRange(0, 0); this.b.count = 0 /* per i primi quadri c'è ma è vuota: la guardia (guardia.js) prepara i suoi materiali mentre si sale, se no il primo carico restava invisibile */
    this.q = Array.from({ length: NEVE_LAMA.blocchi }, (_, i) => ({ x: (h2(i, 3) * 2 - 1) * LARGA * 0.95, u: h2(i, 7), r: 0.018 + 0.12 * h2(i, 11) ** 3, g: h2(i, 13) * 6.3, s: 0.7 + 0.6 * h2(i, 17) })); this.pieno = this.corre = this.scorre = 0; this.prima = NaN; this.cordolo = 0; this.chi = NESSUNO
  }
  /** Quanto sporge la neve dalla lama in (x, v), in metri. */
  gonfia(x, v) {
    const k = Math.abs(x) / LARGA, lato = 1 - k ** (this.corre > 0.5 ? 6 : 3.2), D = this.pieno; if (lato <= 0) return 0
    const riccio = this.corre, forma = Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.035)) ** 0.62 * (1 - riccio * 0.25) + riccio * 0.42 * Math.exp(-(((v - 0.8) / 0.17) ** 2)) // spingendo, in cima si arriccia in avanti
    const s = this.scorre, grosso = rum(x * 1.25 + 7, v * 2.1 - s * 1.6 + 3), fine = rum(x * 4.3 + 21, v * 6.2 - s * 4.8); return 0.27 * this.cordolo * Math.exp(-((v / 0.13) ** 2)) * lato * (0.75 + 0.5 * fine) + Math.max(0, D * forma * lato * (0.66 + 0.62 * grosso) + (fine - 0.5) * 0.13 * Math.min(1, D * 3) * lato)
  }
  /** Chi è disteso sul carico ci lascia la sua impronta: qui la neve non sporge oltre la schiena. y, z: l'acciaio in quel punto; d: quanto sporgerebbe. */
  cede(x, y, z, d) {
    for (const e of this.chi) { const o = e.orme; for (let k = 0; k < o.length; k += 3) { const a = x - o[k], h = y - o[k + 1], b = h > 0 ? h * 0.3 : h /* sopra di lui la neve è franata: la conca è aperta verso l'alto */, r = a * a + b * b; if (r < 0.2) d = Math.min(d, Math.max(0.02, o[k + 2] - z - 0.13 + Math.max(0, r - 0.03) * 2.4)) } } return d
  }
  /** pala: m³ portati; davanti: m³ che si stanno spingendo; v: velocità; versa: 0 … 1, quanto si sta rovesciando. */
  mostra(pala, davanti, v, versa, dt, cordolo = 0, chi = NESSUNO) {
    const era = this.chi.length; this.chi = chi;
    this.cordolo += (cordolo - this.cordolo) * (1 - Math.exp(-dt * 6)); if (this.cordolo < 0.01) this.cordolo = 0 // la sponda di neve sul coltello che tiene su i tronchi (carico-lama.js)
    const spinge = pala < 0.05 && davanti > 0.15, vuole = spinge ? limita(0.16 + davanti * 0.055, 0, 0.66) : limita(pala / 3.35, 0, 1), k = 1 - Math.exp(-dt * (spinge ? 5 : 9)); this.pieno += (vuole - this.pieno) * k; this.corre += ((spinge ? 1 : 0) - this.corre) * k
    if (this.pieno < 0.025 && !this.cordolo) { this.g.visible = this.scalda-- > 0; return } if (this.g.visible = true, this.m.geometry.drawRange.count === 0) this.m.geometry.setDrawRange(0, Infinity); const avanza = spinge ? Math.max(0, v) * 0.42 * dt : versa * 0.9 * dt; this.scorre += spinge ? avanza : -avanza
    const segno = Math.round(this.pieno * 200) + Math.round(this.scorre * 60) * 1000 + Math.round(this.corre * 20) * 1e8 + Math.round(this.cordolo * 30) * 1e10; if (segno === this.prima && !chi.length && !era) return; this.prima = segno
    const U = this.U, W = this.W, F = this.pos.array, colma = this.pieno * 0.2 * (1 - this.corre * 0.4); let n = 0
    for (let j = 0; j <= W; j++) { const t = j / W; for (let i = 0; i <= U; i++) { const x = (i / U * 2 - 1) * LARGA, orlo = j === W ? 0 : 1; lama(x, t, P); let d = this.gonfia(x, t); if (chi.length) d = this.cede(P[0], P[1] + colma * t * t, P[2], d); F[n++] = P[0]; F[n++] = P[1] + colma * t * t * (0.55 + 0.9 * rum(x * 1.7, 5 + this.scorre)) * (1 - (Math.abs(x) / LARGA) ** 4) - versa * 0.22 * d * (1 - t); F[n++] = P[2] + 0.012 + d * (orlo || 0.15) } }
    this.pos.needsUpdate = true; this.m.geometry.computeVertexNormals()
    n = 0; for (const q of this.q) { // spingendo i blocchi salgono con la neve e ricadono dal riccio; portati, stanno appoggiati sul carico
      if (q.r > 0.05 + this.pieno * 0.17 && q.r > 0.06) continue; let u = q.u + this.scorre * (spinge ? 0.75 : 0.5) * q.s; u -= Math.floor(u); const vv = 0.1 + 0.86 * u; let d = this.gonfia(q.x, vv); if (d < 0.03) continue; lama(q.x, vv, P); if (chi.length && this.cede(P[0], P[1], P[2], d) < d) continue
      const cade = this.corre > 0.5 && u > 0.82 ? (u - 0.82) / 0.18 : 0; A.set(P[0], P[1] + colma * vv * vv * 0.9 - cade * cade * 0.75, P[2] + d + q.r * 0.25 + cade * 0.32); Q.setFromEuler(E.set(q.g + u * 7, q.g * 2, u * 3 + q.g)); const r = q.r * Math.min(1, u * 9, (1 - u) * 9 + (this.corre > 0.5 ? 0.35 : 0)); this.b.setMatrixAt(n++, M.compose(A, Q, S.set(r * (0.85 + 0.4 * h2(q.g, 2)), r * (0.65 + 0.35 * h2(q.g, 5)), r * (0.8 + 0.4 * h2(q.g, 8))))) }
    this.b.count = n; this.b.instanceMatrix.needsUpdate = true
  }
}
