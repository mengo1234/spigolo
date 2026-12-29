// La neve che resta addosso a chi scia. Le gambe si imbiancano fin dove affondano, cadendo si sporca la parte che tocca la neve: quanto, lo dicono la
// velocità della caduta e la neve che c'è sotto. Poi si scrolla rialzandosi e il vento della corsa la porta via, prima dal petto e per ultima dagli scarponi.
// Solo conti, niente three: chi la disegna è la stoffa (atleta.js), scarponi, casco e guanti (attrezzi.js).
import { limita } from './corpo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const LATI = 4 // davanti, dietro, sinistra, destra

export class NeveAddosso {
  constructor() { this.busto = [0, 0, 0, 0]; this.cosce = [0, 0, 0, 0]; this.gambe = 0; this.alta = 0; this.testa = 0; this.mani = 0; this.farina = 0; this.brina = 0; this.bagnato = 0; this.persa = 0; this.botta = 0; this.v = 0; this.giu = false }
  /** Quanta ce n'è in tutto sul corpo, 0..1. */
  get corpo() { const b = this.busto; return Math.max((b[0] + b[1] + b[2] + b[3]) / 4, 0.7 * Math.max(...b)) }

  /**
   * o: { v (m/s), fresca 0..1, affondo (metri), sbando 0..1, aria, caduto: null o { t, causa }, petto, anche, testa, mani (altezze dagli sci, metri),
   *      verso: [davanti, sinistra] del busto rispetto al basso (−1..1: 1 = quel lato guarda la neve), verso2: lo stesso per il bacino }
   */
  passo(dt, o) {
    const C = o.caduto, fr = limita(o.fresca ?? 0, 0, 1), sotto = o.affondo ?? 0, v = o.v ?? 0, prima = this.corpo + this.gambe * 0.6
    // ── le gambe: fin dove sei dentro, più la neve che ci si rompe contro andando
    const sale = o.aria ? 0 : sotto + fr * (0.07 + 0.2 * liscio(1, 13, v)) + (0.05 + 0.13 * liscio(0.2, 0.9, o.sbando ?? 0)) * liscio(0.5, 6, v), densa = o.aria ? 0 : limita(0.3 * liscio(0.2, 0.9, o.sbando ?? 0) * liscio(1, 8, v) + fr * (0.28 + 0.26 * liscio(0.02, 0.18, sotto) + 0.46 * liscio(0.24, 0.5, sotto)) /* spolverate sciando, piene solo quando si affonda davvero */, 0, 1.05)
    if (sale > this.alta) this.alta += (sale - this.alta) * (1 - Math.exp(-dt * (3 + v * 0.5))); else this.alta = Math.max(sale, this.alta - dt * (0.006 + 0.0012 * v))
    if (densa > this.gambe) this.gambe += (densa - this.gambe) * (1 - Math.exp(-dt * (0.25 + v * 0.11))); else this.gambe = Math.max(densa, this.gambe - dt * (0.012 + 0.0025 * v))
    if (fr * densa > this.farina) this.farina += (fr - this.farina) * (1 - Math.exp(-dt * 2))
    // ── la caduta
    if (C && !this.giu) { this.giu = true; this.botta = limita(this.v / 17, 0.12, 1.15) } else if (!C) { this.giu = false; this.v = v }
    if (C && C.causa === 'valanga') { const k = 1 - Math.exp(-dt * 2.5); for (let i = 0; i < LATI; i++) { this.busto[i] += (1.1 - this.busto[i]) * k; this.cosce[i] += (1.1 - this.cosce[i]) * k } this.testa += (0.9 - this.testa) * k; this.mani += (1 - this.mani) * k; this.farina += (1 - this.farina) * k }
    else if (C && C.t < 2.3) {
      const q = this.botta, piano = sotto + 0.05 + 0.2 * fr, tanta = (0.34 + 0.3 * q) * (1 - fr) + (0.8 + 0.28 * q) * fr, presto = 2.2 + 5 * q + 0.7 * v, avvolge = 0.3 * fr
      this.farina += (fr - this.farina) * (1 - Math.exp(-dt * 4))
      const tocca = (h, r) => liscio(piano + r + 0.14, piano + r - 0.04, h ?? 9), segna = (A, h, r, V) => {
        const t = tocca(h, r); if (t <= 0 || !V) return; const L = [V[0], -V[0], V[1], -V[1]]
        for (let i = 0; i < LATI; i++) { const m = tanta * limita(Math.max(liscio(0.05, 0.75, L[i]), avvolge), 0, 1); if (m > A[i]) A[i] += (m - A[i]) * (1 - Math.exp(-dt * presto * t)) }
      }
      segna(this.busto, o.petto, 0.2, o.verso); segna(this.cosce, o.anche, 0.16, o.verso2)
      const su = (n, h, r, m) => { const t = tocca(h, r); if (m > this[n]) this[n] += (m - this[n]) * (1 - Math.exp(-dt * presto * t)) }
      su('testa', o.testa, 0.13, tanta * 0.85); su('mani', o.mani, 0.06, tanta)
      const nube = 0.26 * fr * q; for (let i = 0; i < LATI; i++) { if (nube > this.busto[i]) this.busto[i] += (nube - this.busto[i]) * (1 - Math.exp(-dt * 1.5)); if (nube > this.cosce[i]) this.cosce[i] += (nube - this.cosce[i]) * (1 - Math.exp(-dt * 1.5)) } // la farina alzata si posa dappertutto
    }
    // ── se ne va: rialzandosi ci si scrolla, poi ci pensa il vento della corsa
    const scrolla = C ? 0.62 * liscio(2.3, 2.6, C.t) : 0, vento = (v / 20) ** 2, via = (x, k) => Math.max(0, x - dt * ((scrolla + (C ? 0 : k * (0.018 + 0.1 * vento))) * x + (C ? 0 : 0.004 * k)))
    for (let i = 0; i < LATI; i++) { const k = i === 0 ? 1.5 : i === 1 ? 0.75 : 1; this.busto[i] = via(this.busto[i], k); this.cosce[i] = via(this.cosce[i], k * 0.8) }
    this.testa = via(this.testa, 1.8); this.mani = via(this.mani, 2.2)
    if (!fr) this.farina = Math.max(0, this.farina - dt * 0.02)
    this.persa = Math.max(0, prima - this.corpo - this.gambe * 0.6); this.bagnato = limita(this.bagnato + this.persa * 0.9 - dt * 0.018, 0, 1) // dove si è sciolta resta bagnato: asciuga in un minuto
    return this
  }
}
