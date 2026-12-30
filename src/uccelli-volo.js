// Il corpo degli uccelli nuovi in movimento: stesse ossa e stessa tabella di animali-volo.js, ma con zampe che camminano davvero, dita che
// stringono il ramo, la schiena alzata da fermi e un modo di battere le ali per ogni specie. Non crea memoria mentre vola.
import { N_OSSA, OSSO as K, limita, liscio, terna, per } from './animali-corpo.js'
const A9 = new Float32Array(9), T = new Float32Array(3), TAU = Math.PI * 2

export class Pennuto {
  constructor(ossatura, scala = 1) {
    const O = this.O = ossatura, r = O.r; this.k = scala; this.R = new Float32Array(N_OSSA * 9); this.P = new Float32Array(N_OSSA * 3); this.muso = new Float32Array(3)
    this.x = this.y = this.z = this.rotta = this.becca = this.rollio = this.v = 0; this.w = Math.random() * 6; this.t = Math.random() * 50; this.strizza = 0; this.apertura = -1
    this.batte = 0; this.aperte = 1; this.zampe = 0; this.gYaw = 0; this.gSu = 0; this.coda = 0; this.diedro = O.S.diedro; this.indietro = 0
    this.beccata = 0 // 0 su, 1 il becco tocca dove poggiano i piedi
    this.passi = 0; this.falcata = 0 // a che punto è il passo e quanto è lungo (metri)
    this.presa = 0; this.basso = 0; this.gonfia = 0; this.cresta = 0; this.parete = 0; this.quote = [0, 0] // dita strette, accucciato, piume gonfie, ciuffo, e quanto più su sta il terreno sotto ogni zampa
    const a = K.femoreS * 3, b = K.tibiaS * 3, c = K.piedePS * 3; O.gamba ??= { l1: Math.hypot(r[b + 1] - r[a + 1], r[b + 2] - r[a + 2]), l2: Math.hypot(r[c + 1] - r[b + 1], r[c + 2] - r[b + 2]), a1: Math.atan2(r[b + 2] - r[a + 2], r[b + 1] - r[a + 1]), a2: Math.atan2(r[c + 2] - r[b + 2], r[c + 1] - r[b + 1]), y: r[c + 1] - r[a + 1], z: r[c + 2] - r[a + 2] }
    O.china ??= this.cercaChina()
  }
  posa(x, z, rotta, y = 0) { this.x = x; this.y = y; this.z = z; this.rotta = rotta; this.aggiorna(0); this.apertura = -1 }
  /** Quanto si deve chinare questa specie perché il becco arrivi a terra. */
  cercaChina() { const t = [this.zampe, this.aperte, this.beccata]; this.O.china = 0; this.zampe = 1; this.aperte = 0; this.beccata = 1; let a = 0, b = 1.7; for (let i = 0; i < 22; i++) { this.O.china = (a + b) / 2; this.posa(0, 0, 0, 0); if (this.muso[1] > -this.O.alto * this.k) a = this.O.china; else b = this.O.china } [this.zampe, this.aperte, this.beccata] = t; return a }
  osso(i, q, ry, rx, rz, s) {
    const { R, P, k } = this, r = this.O.r; terna(A9, 0, ry, rx, rz); per(R, i * 9, R, q * 9, A9, 0); const p = q * 9, dx = (r[i * 3] - r[q * 3]) * k, dy = (r[i * 3 + 1] - r[q * 3 + 1]) * k, dz = (r[i * 3 + 2] - r[q * 3 + 2]) * k
    P[i * 3] = P[q * 3] + R[p] * dx + R[p + 3] * dy + R[p + 6] * dz; P[i * 3 + 1] = P[q * 3 + 1] + R[p + 1] * dx + R[p + 4] * dy + R[p + 7] * dz; P[i * 3 + 2] = P[q * 3 + 2] + R[p + 2] * dx + R[p + 5] * dy + R[p + 8] * dz
    if (s !== 1) for (let j = 0; j < 9; j++) R[i * 9 + j] *= Math.max(s, 1e-4)
  }
  /** becca: naso in su (+); rollio: ala sinistra in su (+). batte: 0 plana … 1 batte forte. */
  aggiorna(dt) {
    const { O, R, P, k } = this, S = O.S, r = O.r, b = this.batte; this.t += dt; this.w = (this.w + dt * S.battito * TAU * (0.80 + 0.25 * b)) % TAU
    const ap = limita(this.aperte, 0, 1), aperte = this.apertura = !dt || this.apertura < 0 ? ap : ap > this.apertura ? Math.min(ap, this.apertura + dt * 7) : Math.max(ap, this.apertura - dt * 5), piega = 1 - aperte, z = limita(this.zampe, 0, 1), posato = z * piega
    // da fermo la schiena sta su; per beccare tutto il busto ruota attorno alle anche e i piedi non si muovono
    const giu = this.beccata * posato, su = S.ritto * posato * (1 - 0.35 * this.basso) + this.becca, china = -(su * (1 - giu)) + O.china * giu * 0.62
    terna(R, 0, this.rotta, china, this.rollio)
    const f = K.femoreS * 3, ky = r[f + 1], kz = r[f + 2], si = Math.sin(china), co = Math.cos(china), gy = ky * (1 - co) + kz * si, gz = kz * (1 - co) - ky * si, g0 = O.gamba, cala = this.basso * 0.42 * -g0.y * k * z
    P[0] = this.x + gz * k * z * Math.sin(this.rotta); P[1] = this.y + gy * k * z - cala; P[2] = this.z + gz * k * z * Math.cos(this.rotta)
    for (let i = 1; i < 31; i++) this.osso(i, 0, 0, 0, 0, 1)
    if (this.gonfia > 0.01) { const q = 1 + 0.10 * this.gonfia; for (let j = 0; j < 3; j++) R[j] *= q }
    const cerca = (this.t * 0.29) % 1; this.strizza = liscio(0.942, 0.965, cerca) * liscio(1, 0.967, cerca)
    // la testa resta ferma sull'orizzonte mentre il busto si inclina: lo fanno tutti gli uccelli
    const oriz = -china * (1 - giu), yaw = this.gYaw * (1 - giu), alza = -this.gSu * (1 - giu)
    this.osso(K.collo1, 0, yaw * 0.45, oriz * 0.42 + alza * 0.4 + O.china * giu * 0.24 - 0.22 * posato * (1 - giu), -this.rollio * 0.4, 1)
    this.osso(K.testa, K.collo1, yaw * 0.55, oriz * 0.58 + alza * 0.6 + O.china * giu * 0.14 + 0.22 * posato * (1 - giu), -this.rollio * 0.5, 1)
    this.osso(K.mascella, K.testa, 0, 0.30 * (this.bocca ?? 0), 0, 1); this.osso(K.corna, K.testa, 0, -0.42 * this.cresta, 0, 1)

    const s = Math.sin(this.w), vel = Math.cos(this.w), spinta = vel * b, risale = Math.max(0, -spinta), amp = b * S.ampiezza, freno = this.coda * aperte, apre = (S.coda * 0.5 + 0.55 * freno) * aperte - (S.chiudeCoda ?? 0.13) * piega - 0.12 * this.indietro + 0.06 * Math.abs(this.rollio)
    this.osso(K.coda1, 0, -0.10 * this.rollio, 0.16 * freno + 0.05 * spinta + (this.scodinzola ?? 0), -this.rollio * 0.4, 1); this.osso(K.coda2, K.coda1, -apre, 0, 0, 1); this.osso(K.coda3, K.coda1, apre, 0, 0, 1)
    const estesa = liscio(0.03, 0.86, aperte), raccolta = 1 - liscio(0.16, 0.68, aperte), trema = (1 - b) * 0.012 * Math.sin(this.t * 6.1)
    for (let l = 0; l < 2; l++) { // giù ad ala distesa e in avanti, su col polso raccolto: così l'aria spinge solo scendendo
      const d = l ? -1 : 1, o = l ? K.scapolaD : K.scapolaS, radice = this.diedro + 0.75 * Math.sin(piega * Math.PI) + 0.25 * freno + amp * (s + 0.12) * estesa + d * trema
      this.osso(o, 0, d * (this.indietro * 0.35 + 0.22 * risale - 0.10 * Math.max(0, spinta) + piega * 0.98), 0.16 * spinta - 0.28 * freno, d * radice, estesa)
      this.osso(o + 1, o, d * (-this.indietro * 0.75 - 0.45 * risale - piega * 1.82), 0, d * (-this.diedro * 0.5 + amp * 0.42 * Math.sin(this.w - 0.5) - 0.32 * risale), 1)
      this.osso(o + 2, o + 1, d * (this.indietro * 0.95 + 0.62 * risale + piega * 1.96), -0.14 * spinta, d * (this.diedro * 0.5 + amp * 0.5 * Math.sin(this.w - 1.05) - 0.20 * risale + 0.04), 1)
      this.osso(l ? K.orecchioD : K.orecchioS, o + 2, d * (0.24 * risale - 0.14 * Math.max(0, spinta)), 0.10 * spinta, d * (0.13 * aperte + 0.62 * Math.max(0, spinta) - 0.42 * risale), 1) // le punte delle remiganti: si aprono e si piegano in su quando l'ala spinge, cadono quando risale
      this.osso(l ? K.metaAD : K.metaAS, 0, d * piega * (1 - raccolta) * 0.25, 0, 0, raccolta)
      // la zampa: due ossa che arrivano dove poggia il piede; in volo si raccolgono sotto la coda
      const anca = l ? K.femoreD : K.femoreS, fa = (this.passi + l * 0.5) % 1, terra = fa < 0.62, q = terra ? fa / 0.62 : (fa - 0.62) / 0.38, avanti = this.falcata / k * (terra ? 0.5 - q : q * q * (3 - 2 * q) - 0.5), sale = terra ? 0 : Math.sin(q * Math.PI) * Math.min(0.34 * -g0.y, Math.abs(this.falcata) / k * 0.5)
      const ty = g0.y + sale + (cala + this.quote[l]) / k, tz = g0.z + avanti, D = limita(Math.hypot(ty, tz), Math.abs(g0.l1 - g0.l2) * 1.05, (g0.l1 + g0.l2) * 0.9995), at = Math.atan2(tz, ty), a1 = at + Math.acos(limita((g0.l1 * g0.l1 + D * D - g0.l2 * g0.l2) / (2 * g0.l1 * D), -1, 1)), hy = Math.cos(at) * D - Math.cos(a1) * g0.l1, hz = Math.sin(at) * D - Math.sin(a1) * g0.l1, a2 = Math.atan2(hz, hy)
      const giro = (a) => a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a, x1 = giro(a1 - g0.a1), x2 = giro(a2 - g0.a2) - x1, v = 1 - z
      this.osso(anca, 0, 0, (x1 - china) * z + 1.42 * v, 0, 1); this.osso(anca + 1, anca, 0, x2 * z + 0.32 * v, 0, 1); this.osso(anca + 3, anca + 1, 0, (-x1 - x2 - (terra ? 0 : 0.55 * Math.sin(q * Math.PI))) * z + 0.85 * v, 0, 1)
      const stringe = limita(this.presa * z + 0.75 * v, 0, 1.2); this.osso(anca + 2, anca + 3, 0, 1.15 * stringe, 0, 1); this.osso(l ? K.piedeAD : K.piedeAS, anca + 3, 0, -1.15 * stringe, 0, 1)
    }
    if (this.parete > 0.001) this.appendi()
    const m = O.muso, q = K.testa * 9, i = K.testa * 3; T[0] = (m[0] - r[i]) * k; T[1] = (m[1] - r[i + 1]) * k; T[2] = (m[2] - r[i + 2]) * k; for (let j = 0; j < 3; j++) this.muso[j] = P[i + j] + R[q + j] * T[0] + R[q + 3 + j] * T[1] + R[q + 6 + j] * T[2]
  }
  /** Sul tronco: tutto il corpo gira attorno ai piedi, il davanti va in su e la schiena sta verso l'aria. */
  appendi() {
    const { R, P } = this, a = 1.52 * this.parete, c = Math.cos(a), s = Math.sin(a), fx = Math.sin(this.rotta), fz = Math.cos(this.rotta), py = this.y - this.O.alto * this.k
    for (let i = 0; i < 31; i++) {
      for (let j = 0; j < 3; j++) { const o = i * 9 + j * 3, f = R[o] * fx + R[o + 2] * fz, u = R[o + 1], d = c * f - s * u - f; R[o] += fx * d; R[o + 2] += fz * d; R[o + 1] = s * f + c * u }
      const p = i * 3, x = P[p] - this.x, z = P[p + 2] - this.z, u = P[p + 1] - py, f = x * fx + z * fz, d = c * f - s * u - f; P[p] += fx * d; P[p + 2] += fz * d; P[p + 1] = py + s * f + c * u
    }
  }
  scrivi(out, da, ox, oy, oz) {
    const { R, P, k } = this, r = this.O.r
    for (let i = 0; i < 31; i++) { const o = i * 9, q = i * 3, w = da + i * 12, a = r[q], b = r[q + 1], c = r[q + 2]; for (let j = 0; j < 3; j++) { const m0 = R[o + j] * k, m1 = R[o + 3 + j] * k, m2 = R[o + 6 + j] * k; out[w + j * 4] = m0; out[w + j * 4 + 1] = m1; out[w + j * 4 + 2] = m2; out[w + j * 4 + 3] = P[q + j] - (j === 0 ? ox : j === 1 ? oy : oz) - m0 * a - m1 * b - m2 * c } }
  }
}
/** L'ombra di appoggio, raso alla neve: due centimetri sotto un gallo non si vedono, sotto una cincia sì. */
export function ombraSotto(ombre, C, d) { const n = ombre.n; ombre.animale(C, d, true, false); if (ombre.n > n) ombre.A.array[n * 4 + 1] -= 0.017 }
