// Il corpo dello yeti: scolpito in yeti-forma.js, sedici ossa che lo piegano, pelo a strati e ciocche come i mammut (mammut.js), occhi che di notte si accendono.
// Qui c'è come è coperto e come si muove; cosa fa sta in yeti.js, i piccoli in yeti-piccoli.js. Lo scolpisce un lavoratore a parte: finché non ha finito il corpo c'è ma non si vede.
import * as THREE from 'three'
import { QUANTI } from './animali-disegno.js'
import { LUCE } from './luce.js'
import { materiale, primaIlFondo } from './mammut.js'
import { AV, BACINO, BR, BUSTO, CIGLIA, COS, GAM, MAND, MANO, misureYeti, PALP, PIEDE, scolpisciYeti, TESTA } from './yeti-forma.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), PI = Math.PI
const chieste = new Map()
/** Il modello di un'età (0 cucciolo, 1 adulto), una volta sola. Senza lavoratori (Node) lo fa qui. */
export function formeYeti(e = 1) {
  if (!chieste.has(e)) chieste.set(e, new Promise((si) => {
    const qui = () => { const G = scolpisciYeti(e); let r; do r = G.next(); while (!r.done); si(r.value) }; if (typeof Worker === 'undefined') return qui()
    const w = new Worker(new URL('./yeti.worker.js', import.meta.url), { type: 'module' }); w.onerror = () => { w.terminate(); qui() }
    w.onmessage = ({ data }) => { w.terminate(); const fuori = { e, K: misureYeti(e) }; for (const [nome, d] of Object.entries(data)) { const g = new THREE.BufferGeometry(); for (const [k, [a, n]] of Object.entries(d.attributi)) g.setAttribute(k, new THREE.BufferAttribute(a, n)); g.setIndex(new THREE.BufferAttribute(d.indice, 1)); fuori[nome] = g } si(fuori) }; w.postMessage(e)
  })); return chieste.get(e)
}
let bagliore = null
function alone() { if (bagliore) return bagliore; const L = 32, d = new Uint8Array(L * L * 4); for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const r = Math.hypot(i - 15.5, j - 15.5) / 16, k = Math.max(0, 1 - r) ** 2.4; d.set([80 + 50 * k, 200, 255, 255 * k], (j * L + i) * 4) } bagliore = new THREE.DataTexture(d, L, L); bagliore.magFilter = bagliore.minFilter = THREE.LinearFilter; bagliore.colorSpace = THREE.SRGBColorSpace; bagliore.needsUpdate = true; return bagliore }

const R0 = (C, i, x) => { C.B[i * 3] = x }, FACCE = { dorme: [-0.02, 0.45], fermo: [0.05, -0.62], corre: [0.17, -0.62], ruggisce: [0.22, -0.42], petto: [0.20, -0.55], manata: [0.22, -0.60], balzo: [0.20, -0.75], lancia: [0.18, -0.5], ruzzola: [-0.18, -0.95], seduto: [-0.14, -0.30] } // sopracciglia (giù = arrabbiato) e palpebre (su = sgranati)
/** Il corpo, con le pose. `posa` mette le ossa, `anima` ci arriva morbido. */
export class CorpoYeti {
  static prepara() { formeYeti(1) }
  /** eta: 1 adulto, 0 cucciolo. gusci: quanti strati di pelo da vicino. */
  constructor(scena, { eta = 1, gusci = 15 } = {}) {
    const K = this.K = misureYeti(eta), ossa = this.ossa = K.ossa.map(([pa, d]) => { const b = new THREE.Bone(); b.position.set(...(pa < 0 ? d : d.map((v, i) => v - K.ossa[pa][1][i]))); return b }); K.ossa.forEach(([pa], i) => pa >= 0 && ossa[pa].add(ossa[i])); this.max = gusci
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; this.dentro = new THREE.Group(); this.g.add(this.dentro); this.dentro.add(ossa[0]); this.dentro.updateMatrixWorld(true)
    this.sk = new THREE.Skeleton(ossa); this.U = { uPelo: { value: eta ? 0.150 : 0.120 }, uDentro: { value: new THREE.Vector3(0.05, 0.055, 0.065) }, uVento: { value: new THREE.Vector4() }, uBrina: { value: 0.35 }, uLargo: { value: 0.30 }, uChiusi: { value: 0 }, uOcchi: { value: 0.5 }, uScala: { value: 0.62 } }
    this.A = new Float32Array(ossa.length * 3); this.B = new Float32Array(ossa.length * 3); this.su = 0; this.suB = 0; this.quanti = -1; scena.add(this.g); this.f = 0; this.sp = 0; this.sv = 0; this.pz = 0; this.pv = 0; this.batti = 2; this.ba = 0; this.bv = 0; this.suPrima = 0; this.tt = 0; this.maglie = []
    this.brace = new THREE.SpriteMaterial({ map: alone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }); for (const l of [-1, 1]) { const b = new THREE.Sprite(this.brace), o = K.occhio(l), t = K.ossa[TESTA][1]; b.position.set(o[0], o[1] - t[1], o[2] - t[2] + 0.09); b.scale.setScalar(0.20); ossa[TESTA].add(b) }
    this.pronto = formeYeti(eta).then((F) => { if (!this.morto) this.vesti(F) })
  }
  vesti(F) {
    const gu = this.gu = new THREE.InstancedBufferGeometry(); for (const [n, a] of Object.entries(F.rada.attributes)) gu.setAttribute(n, a); gu.setIndex(F.rada.index); this.h = new THREE.InstancedBufferAttribute(new Float32Array(this.max), 1); gu.setAttribute('guscio', this.h); gu.instanceCount = 0
    this.maglie = [F.pelle, gu, F.ciocche, F.duro].map((g, i) => { const m = new THREE.SkinnedMesh(g, materiale(i, this.U)); m.frustumCulled = false; m.castShadow = i !== 1; m.receiveShadow = true; m.userData.senzaPiede = true; this.dentro.add(m); m.bind(this.sk, new THREE.Matrix4()); return m }); this.gusci = this.maglie[1]; this.gusci.renderOrder = -1; this.fondi = [1, 2].map((i) => primaIlFondo(this.maglie[i], i, this.U, this.sk, new THREE.Matrix4())); this.quanti = -1; this.lontano(this.dist ?? 5)
  }
  /** Quanti strati di pelo, da fuori in dentro (quelli coperti non si calcolano): tanti da vicino, nessuno da lontano (restano pelle e ciocche). */
  lontano(dist) { this.dist = dist; if (!this.gu) return; const n = dist > 60 ? 0 : Math.round(Math.min(this.max, QUANTI.gusci) * limita(1.25 - dist / 45, 0.3, 1)); if (n === this.quanti) return; this.quanti = n; this.gu.instanceCount = n; this.gusci.visible = n > 0; for (let i = 0; i < n; i++) this.h.setX(i, (n - i) / n); this.h.needsUpdate = true }
  butta() { this.morto = true; this.g.removeFromParent(); for (const m of [...this.maglie, ...(this.fondi ?? [])]) m.material.dispose(); this.gu?.dispose(); this.sk.dispose(); this.brace.dispose() }
  r(i, x = 0, y = 0, z = 0) { const B = this.B; B[i * 3] = x; B[i * 3 + 1] = y; B[i * 3 + 2] = z }
  /** Le pose. k: a che punto è (0–1) per i gesti, la fase per le andature; e: da che parte (−1, 1). */
  posa(nome, k = 0, e = 1, t = 0) {
    this.B.fill(0); this.suB = 0; const F = FACCE[nome] ?? FACCE.corre; R0(this, CIGLIA, F[0]); R0(this, PALP, F[1]); const { r } = this, R = (i, x, y, z) => r.call(this, i, x, y, z), s = Math.sin, c = Math.cos, u = (a, b) => { const q = limita((k - a) / (b - a), 0, 1); return q * q * (3 - 2 * q) }, respira = 0.03 * s(t * 1.7)
    if (nome === 'fermo') { R(BUSTO, 0.22 + respira); R(TESTA, -0.22, 0.2 * s(t * 0.6)); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.18 + respira, 0, -l * 0.10); R(AV[i], -0.35); R(COS[i], -0.22, 0, l * 0.08); R(GAM[i], 0.4); R(PIEDE[i], -0.18) } this.suB = -0.05 }
    else if (nome === 'dorme') { R(BACINO, 0.5); R(BUSTO, 0.75 + 0.05 * s(t * 1.3)); R(TESTA, 0.5, 0.25); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -1.1, 0, -l * 0.35); R(AV[i], -1.1, 0, -l * 0.7); R(COS[i], -2.0, 0, l * 0.25); R(GAM[i], 2.1) } this.suB = -0.95 }
    else if (nome === 'corre') { // su quattro, a balzi: le mani toccano, le gambe spingono
      const q = k, su = s(q); R(BACINO, 0.42 + 0.16 * su); R(BUSTO, 0.52 - 0.20 * c(q)); R(TESTA, -0.78 + 0.12 * c(q), 0.10 * e); R(MAND, 0.16 + 0.12 * su); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, f = q + (i ? 0.55 : 0), a = q + 2.5 + (i ? 0.45 : 0); R(BR[i], -1.0 + 0.95 * s(f), 0, -l * 0.08); R(AV[i], -0.22 - 0.75 * Math.max(0, c(f))); R(MANO[i], 0.35 * s(f + 1)); R(COS[i], -0.85 + 0.85 * s(a), 0, l * 0.10); R(GAM[i], 0.85 + 0.75 * c(a)); R(PIEDE[i], 0.1 - 0.5 * s(a)) } this.suB = -0.30 + 0.20 * Math.max(0, s(q + 1.1)) }
    else if (nome === 'ruggisce') { const a = u(0, 0.25), b = 1 - u(0.85, 1), T = a * b, tr = 0.03 * s(t * 38) * T; R(BACINO, -0.08 * T); R(BUSTO, 0.28 - 0.46 * T + tr, tr * 2); R(TESTA, -0.2 + 0.16 * T, 0.12 * s(t * 5) * T, tr); R(MAND, 0.60 * T); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.5 * T, 0, l * 1.35 * T); R(AV[i], -0.85 * T, 0, l * 0.35 * T); R(MANO[i], 0.4 * T); R(COS[i], -0.25, 0, l * 0.22); R(GAM[i], 0.4); R(PIEDE[i], -0.15) } this.suB = -0.06 }
    else if (nome === 'petto') { const T = u(0, 0.12) * (1 - u(0.9, 1)); R(BUSTO, -0.16 * T, 0.14 * s(t * 15) * T); R(TESTA, -0.35 * T); R(MAND, 0.45 * T); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, b = 0.5 + 0.5 * s(t * 15 + (i ? PI : 0)); R(BR[i], -0.75 * T, 0, l * (0.55 + 0.25 * b) * T); R(AV[i], (-1.35 - 0.35 * (1 - b)) * T, 0, -l * 1.15 * T); R(COS[i], -0.25, 0, l * 0.2); R(GAM[i], 0.4) } }
    else if (nome === 'manata') { // e: con quale mano. Prima la alza (si vede bene), poi spazza
      const a = u(0, 0.45), b = u(0.62, 0.8), i = e > 0 ? 1 : 0, j = 1 - i, l = e; R(BACINO, 0.18, -l * 0.25 * a + l * 0.5 * b); R(BUSTO, 0.12 + 0.35 * b, -l * 0.55 * a + l * 1.25 * b); R(TESTA, -0.2 - 0.2 * b, l * 0.4 * a - l * 0.7 * b); R(MAND, 0.25 + 0.3 * a); R(BR[i], -0.4 * a - 1.0 * b, 0, l * (2.3 * a - 1.5 * b)); R(AV[i], -0.7 * a + 0.5 * b); R(MANO[i], -0.6 * a + 0.9 * b); R(BR[j], 0.45 * a, 0, -l * 0.35); R(AV[j], -0.6); const q = t * 9; for (let n = 0; n < 2; n++) { const f = q + n * PI; R(COS[n], -0.35 + 0.6 * s(f), 0, (n ? 1 : -1) * 0.1); R(GAM[n], 0.6 + 0.45 * c(f)) } this.suB = -0.12 }
    else if (nome === 'balzo') { const a = 1 - u(0.02, 0.18), b = u(0.72, 0.9); R(BACINO, 0.45 * a + 0.35 * b); R(BUSTO, 0.55 * a - 0.35 * (1 - a) * (1 - b) + 0.75 * b); R(TESTA, -0.5); R(MAND, 0.5); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], 0.7 * a - 2.6 * (1 - a) * (1 - b) - 1.35 * b, 0, l * 0.30); R(AV[i], -0.5 * (1 - b)); R(COS[i], -1.0 * a - 0.35 * (1 - a) - 0.7 * b, 0, l * 0.22); R(GAM[i], 1.6 * a + 0.9 * (1 - a) + 0.4 * b) } this.suB = -0.38 * a - 0.38 * b }
    else if (nome === 'lancia') { const a = u(0, 0.4), b = u(0.55, 0.72); R(BACINO, 0.5 * a * (1 - b)); R(BUSTO, 0.75 * u(0, 0.22) - 1.15 * u(0.25, 0.5) + 0.95 * b); R(TESTA, -0.3); R(MAND, 0.3 * a); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -0.5 * u(0, 0.22) - 2.35 * u(0.24, 0.5) + 1.45 * b, 0, -l * 0.12); R(AV[i], -0.5 * a + 0.35 * b); R(COS[i], -0.6 * (1 - b), 0, l * 0.2); R(GAM[i], 0.9 * (1 - b)) } this.suB = -0.2 * (1 - b) }
    else if (nome === 'ruzzola') { const a = u(0, 0.3); R(BACINO, 1.35 * a); R(BUSTO, 0.12); R(TESTA, -0.75 * a, 0.2 * s(t * 9) * (1 - u(0.5, 0.8))); R(MAND, 0.3); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1; R(BR[i], -2.6 * a, 0, l * 0.55); R(AV[i], -0.3); R(COS[i], 0.15 + 0.12 * s(t * 11 + i * PI) * (1 - a * 0.7), 0, l * 0.3); R(GAM[i], 0.3 + 0.25 * s(t * 10 + i)) } this.suB = -0.88 * a }
    else if (nome === 'seduto') { R(BACINO, -0.12); R(BUSTO, 0.28 + 0.12 * s(t * 4.4)); R(TESTA, -0.18, 0.12 * s(t * 1.1)); R(MAND, 0.18 + 0.12 * s(t * 4.4)); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, pugno = i ? limita(s(t * 0.9) * 3, 0, 1) : 0; R(BR[i], -0.35 - 1.7 * pugno, 0, l * 0.1); R(AV[i], -0.5 - 0.5 * pugno + 0.35 * pugno * s(t * 13)); R(COS[i], -1.45, 0, l * 0.28); R(GAM[i], 0.75); R(PIEDE[i], -0.4) } this.suB = -0.86 }
  }
  /** vento: velocità [x,y,z] nelle coordinate del corpo, piega il pelo all'indietro. */
  anima(dt, svelto = 9, vz = 0, notte = 0) {
    const { A, B } = this, K = (i) => Math.min(1, dt * svelto * (i === TESTA ? 0.62 : i === MANO[0] || i === MANO[1] ? 0.6 : i === AV[0] || i === AV[1] ? 0.8 : i === MAND || i >= CIGLIA ? 1.5 : 1)) // testa e mani arrivano dopo: è la differenza fra un pupazzo e un bestione
    this.tt += dt; for (let i = 0; i < this.ossa.length; i++) { const k = K(i); for (let c = i * 3; c < i * 3 + 3; c++) A[c] += (B[c] - A[c]) * k } this.su += (this.suB * this.K.gamba - this.su) * Math.min(1, dt * svelto)
    if ((this.batti -= dt) < 0) this.batti = 1.6 + 3 * Math.random(); const ciglio = this.batti < 0.16 ? 1.15 * Math.sin(this.batti / 0.16 * PI) : 0
    this.sv += (-this.sp * 190 - this.sv * 15) * dt; this.sp = limita(this.sp + this.sv * dt, -0.35, 0.2) // la botta che lo schiaccia e torna su
    this.ossa.forEach((b, i) => b.rotation.set(A[i * 3] + (i === PALP ? ciglio : i === BUSTO ? -this.sp * 0.9 : 0), A[i * 3 + 1], A[i * 3 + 2])); this.ossa[0].position.y = this.K.ossa[0][1][1] + this.su + this.sp
    const giu = (this.su + this.sp - this.suPrima) / Math.max(dt, 1e-3); this.suPrima = this.su + this.sp; this.bv += (-giu * 26 - this.ba * 95 - this.bv * 7) * dt; this.ba = limita(this.ba + this.bv * dt, -0.9, 0.9); this.pv += ((-vz * 0.085 - this.pz) * 55 - this.pv * 7.5) * dt; this.pz += this.pv * dt; this.U.uVento.value.set(0.16 * Math.sin(this.tt * 1.3), -0.5 * this.ba, 0.9 * this.pz, this.tt * 2.6) // il pelo ha un peso: resta indietro, poi rimbalza
    this.U.uOcchi.value = 0.10 + 2.95 * notte; this.U.uDentro.value.set(0.05, 0.055, 0.065).multiplyScalar(0.35 + 0.65 * LUCE.uGiorno.value.x); this.brace.opacity = (A[PALP * 3] > 0 ? 0 : 1) * (0.12 + 0.6 * notte)
  }
  schiaccia(k) { this.sv -= k }
  /** Dov'è una zampa nel mondo: 0–1 le mani, 2–3 i piedi. */
  zampa(i, v) { return this.ossa[i < 2 ? MANO[i] : PIEDE[i - 2]].getWorldPosition(v) }
  muso(v) { return this.ossa[MAND].getWorldPosition(v) }
  mano(e, v) { return this.ossa[MANO[e > 0 ? 1 : 0]].getWorldPosition(v) }
}
