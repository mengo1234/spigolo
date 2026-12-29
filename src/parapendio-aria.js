// L'aria in cui si vola, senza grafica: il vento che c'è già (campo.soffio), quello che sale davanti alle creste e scende dietro,
// le colonne calde che si staccano dalle pareti al sole e l'aria fredda che cola nei versanti in ombra. Tutto in metri e secondi.
//   aria.in(x, y, z, o)   la velocità dell'aria: o[0] est, o[1] su, o[2] sud
//   aria.bolla(x, z)      la colonna più vicina, per chi la vuole mostrare o cercare
const { hypot, sin, cos, max, min, exp, floor, abs } = Math
export const limita = (v, a, b) => min(b, max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export const CASELLA = 170, ARIA = { termica: 3.6, larga: 34, tetto: 620, ombra: -0.75, cresta: 1.15, strato: 110 } // metri fra una sorgente e l'altra · m/s nel cuore · raggio in basso · fin dove arriva · quanto cola in ombra · quanto rende il pendio al vento · spessore dell'aria di pendio
const caso = (i, j, k) => { const n = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - floor(n) }

export class AriaDiVolo {
  /** quota(x, z): il rilievo largo. soffio(x, z, h): il vento del gioco. sole(): { x, y, z, forza 0..1 }. */
  constructor({ quota, soffio, sole }) { Object.assign(this, { quota, soffio, sole }); this.t = 0; this.fonti = new Map(); this.v = [0, 0, 0]; this.p = [0, 0]; this.mossa = 0 }
  passo(dt) { this.t += dt }
  /** Pendenza larga del versante: verso est e verso sud. */
  pende(x, z, e = 28) { const q = this.quota; this.p[0] = (q(x + e, z) - q(x - e, z)) / (2 * e); this.p[1] = (q(x, z + e) - q(x, z - e)) / (2 * e); return this.p }
  /** 0..1: quanto il sole batte in pieno su questo versante; 0 se una montagna lo copre. */
  scalda(x, z) {
    const S = this.sole(); if (!S || !(S.forza > 0.05) || S.y < 0.06) return 0; const [a, b] = this.pende(x, z), l = hypot(a, 1, b), d = (-a * S.x + S.y - b * S.z) / l, y = this.quota(x, z) + 4; if (d <= 0.05) return 0
    const o = hypot(S.x, S.z) || 1e-6; for (const r of [60, 150, 300, 520]) if (this.quota(x + S.x / o * r, z + S.z / o * r) > y + S.y / o * r) return 0
    return limita((d - 0.25) / 0.6, 0, 1) * S.forza * liscio(0.05, 0.42, hypot(a, b)) // le pareti ripide e girate verso il sole sono quelle che staccano
  }
  /** Una sorgente ogni casella: sta nel punto più caldo, pulsa, e in ombra non c'è. */
  fonte(i, j) {
    const k = i * 4096 + j; let F = this.fonti.get(k); if (F && F.fino > this.t) return F
    let b = null, m = 0; for (let n = 0; n < 6; n++) { const x = (i + 0.12 + 0.76 * caso(i, j, n)) * CASELLA, z = (j + 0.12 + 0.76 * caso(j, i, n + 9)) * CASELLA, c = this.scalda(x, z); if (c > m) { m = c; b = [x, z] } }
    F = { x: b?.[0] ?? 0, z: b?.[1] ?? 0, y: b ? this.quota(b[0], b[1]) : 0, forza: m, r: ARIA.larga * (0.8 + 0.5 * caso(i, j, 31)), fase: 6.28 * caso(i, j, 40), giro: 55 + 50 * caso(i, j, 41), fino: this.t + 40 + 20 * caso(i, j, 50) }; if (this.fonti.size > 900) this.fonti.clear(); this.fonti.set(k, F); return F
  }
  /** Quanto tira adesso: cresce piano, tiene, cala. */
  battito(F) { return 0.55 + 0.45 * liscio(-0.5, 0.4, sin(this.t * 6.283 / F.giro + F.fase)) }
  in(x, y, z, o = this.v) {
    const g = this.quota(x, z), h = max(0, y - g), w = this.soffio(x, z, min(h, 45)), k = 1 + 0.35 * liscio(40, 260, h), wx = w[0] * k, wz = w[2] * k, forte = hypot(wx, wz)
    // l'aria segue il versante: sale sopravento, scende dietro. In alto se ne dimentica
    const [a, b] = this.pende(x, z), sale = wx * a + wz * b, vicino = exp(-h / ARIA.strato); let su = (sale > 0 ? ARIA.cresta : 0.9) * limita(sale, -5, 5) * vicino
    // il rotore sottovento: aria che gira e scuote
    const dietro = limita(-sale / 2.2, 0, 1) * exp(-h / 60), t = this.t; this.mossa = dietro * 0.8 + limita((forte - 6) / 9, 0, 1) * 0.6
    // colonne calde: si piegano col vento, si allargano salendo, attorno al cuore l'aria scende
    let calda = 0; const i0 = floor(x / CASELLA), j0 = floor(z / CASELLA)
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const F = this.fonte(i, j); if (F.forza < 0.08) continue; const alta = y - F.y; if (alta < -30 || alta > ARIA.tetto) continue
      const piega = max(0, alta) / 2.6, dx = x - F.x - limita(wx * piega, -140, 140), dz = z - F.z - limita(wz * piega, -140, 140), R = F.r * (0.75 + 0.9 * liscio(0, 400, alta)), r = hypot(dx, dz) / R; if (r > 2.4) continue
      const p = F.forza * this.battito(F) * liscio(-20, 45, alta) * (1 - liscio(ARIA.tetto * 0.62, ARIA.tetto, alta)); calda += ARIA.termica * p * (exp(-r * r * 1.3) - 0.22 * exp(-((r - 1.55) ** 2) * 5)); this.mossa = max(this.mossa, p * exp(-((r - 0.95) ** 2) * 9) * 0.55) // il bordo della colonna è quello che scuote
    }
    const S = this.sole(), ombra = S?.forza > 0.05 ? 1 - liscio(0, 0.25, this.scaldaPiano(x, z)) : 1; su += (calda + ARIA.ombra * ombra * liscio(0.12, 0.5, hypot(a, b)) * exp(-h / 90)) * liscio(0, 22, h) // contro la neve l'aria non può né salire né scendere
    const m = this.mossa, s = (q) => sin(t * q[0] + x * q[1] + z * q[2]); o[0] = wx + m * (1.1 * s([1.9, 0.05, 0.03]) + 0.6 * s([4.3, -0.09, 0.11])); o[1] = su + m * (1.2 * s([2.3, 0.07, -0.04]) + 0.7 * s([5.1, 0.12, 0.08])); o[2] = wz + m * (1.1 * s([2.1, -0.04, 0.06]) + 0.6 * s([3.7, 0.1, -0.07])); return o
  }
  /** Il sole sul versante sotto di te, rifatto ogni tanto: costa quattro sguardi sul rilievo. */
  scaldaPiano(x, z) { const c = this.c ??= { t: -9, x: 0, z: 0, v: 0 }; if (this.t - c.t > 0.5 || abs(x - c.x) + abs(z - c.z) > 25) { c.t = this.t; c.x = x; c.z = z; const p0 = this.p[0], p1 = this.p[1]; c.v = this.scalda(x, z); this.p[0] = p0; this.p[1] = p1 } return c.v }
  bolla(x, z, fin = 400) { let b = null, m = fin; const i0 = floor(x / CASELLA), j0 = floor(z / CASELLA); for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 2; j <= j0 + 2; j++) { const F = this.fonte(i, j), l = hypot(F.x - x, F.z - z); if (F.forza > 0.3 && l < m) { m = l; b = F } } return b }
}
