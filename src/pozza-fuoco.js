// L'incendiaria: la fiasca si rompe dove tocca, il liquido acceso si allarga e cola giù per il pendio, scioglie la neve e poi si spegne da solo.
// Fiamme, fumo e neve sciolta sono quelli di incendio.js. Se vicino c'è un bambino, la scuola o un maestro non si accende, e se arrivano dopo si spegne subito.
import { ARIA_VIVA } from './spruzzi.js'
const caso = (a, b) => a + Math.random() * (b - a), limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const POZZA = { dura: 9, lingue: 4, raggio: 0.62, sicuro: 9, corre: 0.75 } // secondi · macchie accese · raggio di ognuna · metri da chi è protetto · metri al secondo sul ripido
/** C'è qualcuno di protetto qui attorno? bersagli: la lista di armi.js, dove `vietato` è già il risultato di protetto(). */
export const vicinoAiPiccoli = (bersagli, x, z, r = POZZA.sicuro) => bersagli.some((b) => b.vietato && Math.hypot(b.x - x, b.z - z) < r)

export class Pozza {
  /** v: la velocità dell'arrivo, il liquido parte da quella parte. */
  constructor(x, y, z, vx, vz, altezza) {
    const l = Math.hypot(vx, vz) || 1, s = Math.min(1, l / 9); this.t = 0; this.alt = altezza; this.presi = new Set()
    this.F = Array.from({ length: POZZA.lingue }, (_, i) => { const a = i / POZZA.lingue * 6.283 + caso(-0.4, 0.4), r = i ? caso(0.5, 1.0) : 0; return { x, y, z, mx: Math.cos(a) * r + vx / l * s * caso(0.3, 1.5), mz: Math.sin(a) * r + vz / l * s * caso(0.3, 1.5), sx: 0, sz: 0, r: POZZA.raggio * caso(0.75, 1.15), forza: 0.25, nato: i * 0.09, dura: POZZA.dura * caso(0.72, 1), x0: x, z0: z } })
  }
  get finita() { return this.t > POZZA.dura + 0.3 || this.spenta > 0.6 }
  spegni() { this.spenta ??= 0 }
  passo(dt) {
    this.t += dt; if (this.spenta !== undefined) this.spenta += dt
    for (const f of this.F) {
      const t = this.t - f.nato; if (t < 0) { f.forza = 0; continue } const u = t / f.dura, e = 0.7, gx = (this.alt(f.x + e, f.z) - this.alt(f.x - e, f.z)) / (2 * e), gz = (this.alt(f.x, f.z + e) - this.alt(f.x, f.z - e)) / (2 * e), p = Math.hypot(gx, gz), cola = p > 0.04 ? POZZA.corre * Math.min(1, p * 2.4) * Math.exp(-t * 0.55) / p : 0 // cola finché è liquido, poi la neve lo raffredda
      f.sx -= gx * cola * dt; f.sz -= gz * cola * dt; const k = 1 - Math.exp(-t * 6); f.x = f.x0 + f.mx * k + f.sx; f.z = f.z0 + f.mz * k + f.sz; f.y = this.alt(f.x, f.z)
      f.forza = limita(Math.min(0.35 + t * 3.2, 1) * (u > 0.55 ? Math.max(0, 1 - (u - 0.55) / 0.45) : 1), 0, 1) * (this.spenta === undefined ? 1 : Math.max(0, 1 - this.spenta / 0.45))
    }
  }
  /** Dentro il fuoco, qui? */
  brucia(x, y, z, largo = 0.35) { return this.F.some((f) => f.forza > 0.25 && Math.hypot(f.x - x, f.z - z) < f.r + largo && y < f.y + 1.1) }
  /** Lo disegna incendio.js, che si chiama a ogni quadro. */
  disegna(inc, dt, lontano) {
    inc.dentro = 1.3 // il fuoco esce da dentro la conca
    for (const [i, f] of this.F.entries()) { if (f.forza < 0.02) continue; inc.fiamma(f, 0.05, lontano, dt)
      inc.una(f.x, f.y + 0.12, f.z, 0, 1.5 + f.r * 1.6, 0, (0.3 + 0.05 * Math.sin(this.t * 15 + i * 2)) * f.forza, 1, f.gx ?? 0, f.gz ?? 0) // la neve vicina accesa d'arancione
      for (let k = 0; k < 3; k++) { const s = f.semi ??= Array.from({ length: 3 }, () => [caso(0, 6.283), caso(1.15, 1.9), caso(0.14, 0.32), caso(0.55, 1), Math.random()]), [a, R, alta, quando, q] = s[k], vive = f.forza * limita((this.t - f.nato - 0.25 - k * 0.2) * 3, 0, 1) * limita((quando * f.dura - this.t + f.nato) * 1.5, 0, 1); if (vive < 0.05) continue // macchie basse attorno, dove è schizzato
        const X = f.x + Math.cos(a) * R * f.r * 1.5, Z = f.z + Math.sin(a) * R * f.r * 1.5, Y = this.alt(X, Z), b = 0.8 + 0.2 * Math.sin(this.t * (6 + 3 * q) + k * 2); inc.una(X, Y + 0.05, Z, 0, 0.34 + alta, 0, 0.3 * vive * b, 1, f.gx ?? 0, f.gz ?? 0); for (let j = 0; j < 4; j++) { const w = j * 2.4 + q * 6, e = 0.05 + 0.055 * j, h = alta * b * [1.25, 0.95, 0.7, 0.5][j] * (0.4 + 0.6 * vive); inc.una(X + Math.cos(w) * e, Y - 0.03, Z + Math.sin(w) * e, h, 0.035 + h * 0.3, (q + j * 0.37) % 1, vive, 0, 0, 0) } } // solo lingue: la cortina larga, così piccola, era un cartoncino scuro
      if (i < 2 && (f.stende = (f.stende ?? 0) - dt) < 0) { f.stende = 0.4; f.largo = Math.min(1, (f.largo ?? 0.15) + 0.09); inc.sporca(f, f.largo, 0.9 + f.r * 2, 0.35, 0.02 + 0.03 * f.forza) } if (Math.random() < dt * 2.5) inc.sbuffo(f.x + caso(-0.7, 0.7), f.y + 0.12, f.z + caso(-0.7, 0.7), ARIA_VIVA.x * 0.2, caso(0.7, 1.4), ARIA_VIVA.z * 0.2, 0.15, caso(0.6, 1.2), caso(1.2, 2.2), 0.5, 0.2) } // il vapore della neve
    inc.dentro = 0
  }
}
