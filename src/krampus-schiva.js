// Arrivi forte dritto su di loro e saltano via. Ognuno col suo sangue freddo: chi si butta subito, chi aspetta l'ultimo momento. Poi si volta, ti guarda passare e ti dice la sua coi gesti; chi gli sta accanto ride.
// Conta dove vai, non quanto sei vicino: se gli passi di fianco non si muove nessuno, se pieghi all'ultimo non salta. Dove non c'è posto per saltare resta lì e sussulta.
// Qui c'è chi decide, senza grafica (prove/krampus-schiva.mjs). Il gesto è `balzo` in krampus-vicino.js, e ha gli stessi tempi.
const { hypot, min, max, atan2, exp } = Math

/** corre: m/s da cui è un pericolo; filo: a quanti metri dalla tua strada ti sente addosso; margine: quanto più in là vuole finire; stacca e vola: secondi (krampus-vicino.js); svelto e duro: quanti secondi prima salta chi ha paura e chi non ne ha. */
export const SCHIVA = { corre: 5, filo: 1.0, margine: .55, stacca: .12, vola: .40, svelto: 1.15, duro: .62, bimbi: 14 }

export class Schiva {
  constructor(K) { this.K = K; let n = 5501; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.L = [] }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const u = this.A.v; if (this.L.length) this.L = this.L.filter((w) => this.uno(w, dt, tu, u)); if (occupato || u.v < SCHIVA.corre || tu.aria > .9) return
    for (const k of K.L) {
      const x = k.x - tu.x, z = k.z - tu.z, t = (x * u.x + z * u.z) / (u.v * u.v); if (t < .1 || t > 1.6) { k.freddo_ = null; continue } const px = x - u.x * t, pz = z - u.z * t, m = hypot(px, pz); if (m > SCHIVA.filo) continue
      const w = this.L.find((q) => q.k === k); if (w ? w.t < .9 : !this.A.libero(k) || k.fermo || this.A.scavalca(k) || this.seduto(k)) continue
      if (t > (k.freddo_ ??= SCHIVA.svelto + (SCHIVA.duro - SCHIVA.svelto) * k.nota.indole.duro + this.tra(-.1, .1))) continue
      if (!(k.nota.sente || hypot(x, z) < 7) || !K.M.libera(k.x, k.z, tu.x, tu.z)) continue; this.salta(k, w, px, pz, m, u)
    }
  }
  seduto(k) { return (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !k.sta?.piedi }
  salta(k, w, px, pz, m, u) {
    const K = this.K, B = K.banda, nx = -u.z / u.v, nz = u.x / u.v, a = px * nx + pz * nz, s0 = m < .15 ? (this.caso() < .5 ? 1 : -1) : a >= 0 ? 1 : -1
    for (const s of [s0, -s0]) {
      const d = min(1.7, max(.75, SCHIVA.filo + SCHIVA.margine - s * a)), x = nx * s, z = nz * s, va = (q) => B.libero(k.x + x * q, k.z + z * q, .3) && !K.L.some((o) => o !== k && !o.nascosto && hypot(o.x - k.x - x * q, o.z - k.z - z * q) < .6); if (!va(d) || !va(d / 2)) continue
      if (!this.A.fa(k, 'balzo', { x_: x, z_: z, d }, true)) return; k.fermo = 'aiuto'; k.via_ = null; k.freddo_ = null; w ??= { k, volte: 0 }; if (!this.L.includes(w)) this.L.push(w); Object.assign(w, { t: 0, x, z, d, volte: w.volte + 1, dice: this.tra(.95, 1.5), resta: this.tra(2.6, 3.8), detto: false }); K.manda('schiva', k, { x_: x, z_: z, d }); return
    }
    if (!w) { k.freddo_ = -1; this.A.fa(k, 'sussulto', { amp: 1.2 }, true) } // non sa dove andare
  }
  /** Torna falso quando ha finito. */
  uno(w, dt, tu, u) {
    const K = this.K, B = K.banda, k = w.k, q = SCHIVA; if (k.fermo !== 'aiuto' || k.fase || k.lite) { k.balzo = 0; return false } w.t += dt; k.cura += (1 - k.cura) * (1 - exp(-dt * 8))
    if (w.t < q.stacca + q.vola + .1) { k.balzo = B.t + .1; k.v = 0; if (w.t > q.stacca && w.t <= q.stacca + q.vola) { const v = w.d / q.vola * dt, x = k.x + w.x * v, z = k.z + w.z * v; if (B.intorno) B.intorno.muovi(k, x, z); else { k.x = x; k.z = z } } return true }
    k.balzo = 0; B.frena(k, dt); B.volta(k, atan2(tu.x - k.x, -(tu.z - k.z)), dt, 3.2)
    if (!w.detto && w.t > w.dice && (k.x - tu.x) * u.x + (k.z - tu.z) * u.z <= 0) { // sei passato
      w.detto = true; const buono = K.b(k) >= 2 || K.M.bimbi(k.x, k.z, q.bimbi), c = this.caso(); this.A.fa(k, buono ? (c < .6 ? 'mento' : 'spolvera') : w.volte > 1 && c < .5 ? 'corna' : c < .5 ? 'via' : c < .75 ? 'corna' : 'spolvera', {}, true)
      const o = K.L.find((n) => n !== k && !n.fermo && !n.meta && this.A.libero(n) && !this.seduto(n) && hypot(n.x - k.x, n.z - k.z) < 6); if (o && this.caso() < .6) this.A.fa(o, 'ride', {}, true)
    }
    if (w.t < w.resta) return true; k.v = min(k.v, .5); k.nota.poi = max(k.nota.poi, 3); this.A.torna(k); return false
  }
}
