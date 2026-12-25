// Il corpo di un uccello: ali a tre ossa che battono o planano, coda che si apre, zampe che si raccolgono. Si disegna come i quadrupedi:
// stessa tabella d'ossa, altri movimenti. Non crea memoria mentre vola.
import { N_OSSA, OSSO, limita, terna, per } from './animali-corpo.js'
const A9 = new Float32Array(9), K = OSSO

export class OssaturaAli {
  constructor(giunti, S) { this.S = S; const r = this.r = new Float32Array(N_OSSA * 3); for (const [n, i] of Object.entries(K)) if (giunti[n]) r.set(giunti[n], i * 3); this.muso = Float32Array.from(giunti.muso); this.alto = -giunti.piedePS[1]; this.anca = this.alto; this.gambe = [] }
}
export class Volatile {
  constructor(ossatura, scala = 1) {
    this.O = ossatura; this.k = scala; this.R = new Float32Array(N_OSSA * 9); this.P = new Float32Array(N_OSSA * 3); this.muso = new Float32Array(3)
    this.x = this.y = this.z = this.rotta = this.becca = this.rollio = 0; this.w = Math.random() * 6; this.t = Math.random() * 50
    this.batte = 0; this.aperte = 1; this.zampe = 0; this.gYaw = 0; this.gSu = 0; this.coda = 0; this.diedro = 0.1; this.indietro = 0; this.collo = 1; this.corna = 1; this.v = 0
  }
  posa(x, z, rotta, y = 0) { this.x = x; this.y = y; this.z = z; this.rotta = rotta; this.aggiorna(0) }
  /** becca: naso in su (+); rollio: ala sinistra in su (+). batte: 0 plana … 1 batte forte. */
  aggiorna(dt) {
    const { O, R, P, k } = this, S = O.S, r = O.r; this.t += dt; this.w = (this.w + dt * (S.battito ?? 3) * 6.2832 * (0.75 + 0.35 * this.batte)) % 6.283185307
    terna(R, 0, this.rotta, -this.becca, this.rollio); P[0] = this.x; P[1] = this.y; P[2] = this.z
    const osso = (i, q, ry, rx, rz, s) => { terna(A9, 0, ry, rx, rz); per(R, i * 9, R, q * 9, A9, 0); const p = q * 9, dx = (r[i * 3] - r[q * 3]) * k, dy = (r[i * 3 + 1] - r[q * 3 + 1]) * k, dz = (r[i * 3 + 2] - r[q * 3 + 2]) * k; P[i * 3] = P[q * 3] + R[p] * dx + R[p + 3] * dy + R[p + 6] * dz; P[i * 3 + 1] = P[q * 3 + 1] + R[p + 1] * dx + R[p + 4] * dy + R[p + 7] * dz; P[i * 3 + 2] = P[q * 3 + 2] + R[p + 2] * dx + R[p + 5] * dy + R[p + 8] * dz; if (s !== 1) for (let j = 0; j < 9; j++) R[i * 9 + j] *= s }
    for (let i = 1; i < 31; i++) osso(i, 0, 0, 0, 0, 1)
    // la testa resta ferma sull'orizzonte mentre il corpo si piega
    osso(K.collo1, 0, this.gYaw * 0.45, -this.gSu * 0.4 + this.becca * 0.4, -this.rollio * 0.35, 1); osso(K.testa, K.collo1, this.gYaw * 0.55, -this.gSu * 0.6 + this.becca * 0.45, -this.rollio * 0.45, 1); osso(K.mascella, K.testa, 0, 0, 0, 1); osso(K.corna, K.testa, 0, 0, 0, 1)
    osso(K.coda1, 0, 0, this.coda * 0.7, -this.rollio * 0.35, 1)
    const w = this.w, b = this.batte, amp = b * (S.ampiezza ?? 0.75), trema = (1 - b) * 0.015 * Math.sin(this.t * 7.3), aperte = this.aperte > 0.02 ? Math.min(1, this.aperte) : 0, piega = 1 - aperte
    for (let l = 0; l < 2; l++) {
      const d = l ? -1 : 1, o = l ? K.scapolaD : K.scapolaS, su = Math.sin(w), ritardo = Math.sin(w - 0.55), mano = Math.sin(w - 1.15), risale = Math.max(0, Math.cos(w)) * b // risale: mentre l'ala torna su si chiude un poco
      const vuole = piega < 0.98 ? 1 : 0
      osso(o, 0, d * (this.indietro * 0.35 + 0.16 * risale + piega * 0.9), -0.20 * Math.cos(w) * b + 0.05, d * (this.diedro + amp * su + trema * d), vuole)
      osso(o + 1, o, d * (-this.indietro * 0.75 - 0.30 * risale - piega * 1.9), 0, d * (-this.diedro * 0.5 + amp * 0.42 * ritardo - 0.10 * b), 1)
      osso(o + 2, o + 1, d * (this.indietro * 0.95 + 0.42 * risale + piega * 2.2), 0.10 * Math.cos(w) * b, d * (this.diedro * 0.55 + amp * 0.55 * mano + 0.05), 1)
      osso(l ? K.metaAD : K.metaAS, 0, 0, 0, 0, vuole ? 0 : 1)
      osso(l ? K.femoreD : K.femoreS, 0, 0, (1 - this.zampe) * 1.7 + this.zampe * this.becca, 0, 0.4 + 0.6 * this.zampe)
    }
    const q = K.testa * 9, m = O.muso, i = K.testa * 3, dx = (m[0] - r[i]) * k, dy = (m[1] - r[i + 1]) * k, dz = (m[2] - r[i + 2]) * k; this.muso[0] = P[i] + R[q] * dx + R[q + 3] * dy + R[q + 6] * dz; this.muso[1] = P[i + 1] + R[q + 1] * dx + R[q + 4] * dy + R[q + 7] * dz; this.muso[2] = P[i + 2] + R[q + 2] * dx + R[q + 5] * dy + R[q + 8] * dz
  }
  scrivi(out, da, ox, oy, oz) {
    const { R, P, k } = this, r = this.O.r
    for (let i = 0; i < 31; i++) { const o = i * 9, q = i * 3, w = da + i * 12, a = r[q], b = r[q + 1], c = r[q + 2]; for (let j = 0; j < 3; j++) { const m0 = R[o + j] * k, m1 = R[o + 3 + j] * k, m2 = R[o + 6 + j] * k; out[w + j * 4] = m0; out[w + j * 4 + 1] = m1; out[w + j * 4 + 2] = m2; out[w + j * 4 + 3] = P[q + j] - (j === 0 ? ox : j === 1 ? oy : oz) - m0 * a - m1 * b - m2 * c } }
  }
}
export { limita }
