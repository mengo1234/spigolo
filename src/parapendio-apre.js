// La vela che si apre mentre si cade (src/tuffo.js): i conti, senza grafica. Prima le funi si distendono e si cade ancora, poi la stoffa prende aria e frena, più forte a metà, infine si vola.
//   const a = new Apertura(v0, vai); a.passo(dt) → avanza; a.k 0..1 quanto è aperta, a.v la velocità adesso, a.g quante volte il peso si sente nell'imbrago
import { limita, liscio } from './parapendio-aria.js'
const { hypot, max, exp } = Math, G = 9.81
export const APRE = { funi: 0.30, dura: 1.35, lenta: 0.45, regge: 0.86, plana: 9.8, giu: 1.35, margine: 1.12 } // secondi di funi che si distendono · di frenata a 34 m/s · in più quando si cade più forte · da quanto aperta il volo tiene · m/s in volo · avviso con questo margine
/** Quanto dura la frenata cadendo a quella velocità: più si va forte, più la stoffa si apre piano (il cursore la trattiene). */
export const dura = (v) => APRE.dura + APRE.lenta * limita((v - 34) / 28, -0.5, 1)
/** I metri che servono per aprirla cadendo a vy (positivo in giù), pendio compreso: fugge = quanto la neve scende sotto chi va avanti, in m/s. */
export function serve(giu, fugge = 0) { const T = dura(giu); let y = 0, v = giu, t = 0; const dt = 1 / 60; for (; t < APRE.funi; t += dt) { v += G * dt * 0.4; y += (v - fugge) * dt } const v1 = v; for (let s = 0; s < 1; s += dt / T) { const k = liscio(0, 1, s); if (k > APRE.regge + 0.08) break; y += max(0, v1 + (APRE.giu - v1) * k - fugge) * dt } return max(6, y) }
export class Apertura {
  /** v0: [x, y, z] mentre si cade. rotta: dove si volerà. */
  constructor(v0, rotta) { this.da = [...v0]; this.v = [...v0]; this.a = [Math.sin(rotta) * APRE.plana, -APRE.giu, -Math.cos(rotta) * APRE.plana]; this.t = 0; this.k = 0; this.g = 1; this.T = dura(-v0[1]); this.fine = false }
  passo(dt) {
    const p = this.v.slice(); this.t += dt; if (this.t < APRE.funi) { this.v[1] -= G * 0.4 * dt; this.da = this.v.slice(); this.k = 0 } else { const s = limita((this.t - APRE.funi) / this.T, 0, 1); this.k = liscio(0, 1, s); for (let i = 0; i < 3; i++) this.v[i] = this.da[i] + (this.a[i] - this.da[i]) * this.k; this.fine = s >= 1 }
    const g = hypot((this.v[0] - p[0]) / dt, (this.v[1] - p[1]) / dt + G, (this.v[2] - p[2]) / dt) / G; this.g += (g - this.g) * (1 - exp(-dt * 20)); return this.v
  }
  /** Quanto è larga la stoffa: prima un fagotto lungo che sale, poi si spalanca. */
  get larga() { return 0.07 + 0.93 * liscio(0.12, 0.95, this.k) }
  get tesa() { return 0.12 + 0.88 * liscio(0.05, APRE.funi, this.t) }
}
