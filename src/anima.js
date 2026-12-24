// I movimenti "di contorno" che rendono vivo lo sciatore: le gambe che ammortizzano, il bastone che punta
// all'inizio della curva, le vibrazioni con la velocità, il corpo che si raccoglie in volo.
// Non toccano le misure: servono solo a come lo vedi.
import { limita } from './corpo.js'

export class Anima {
  constructor() { this.molla = 0; this.vm = 0; this.vy = 0; this.lato = 0; this.punta = [0, 0]; this.t = 0 }

  /** posa: quella misurata; d: la discesa. Restituisce la posa da disegnare. */
  passo(posa, d, dt) {
    this.t += dt
    // Molla delle gambe: la schiacciano atterraggi, cambi di pendenza e compressioni in curva.
    const vy = d.aria ? d.vy : this.vy, urto = d.aria ? 0 : limita(((d.vy ?? 0) - this.vy), -6, 6)
    this.vy = d.vy ?? vy
    this.vm += (urto * 55 - this.molla * 120 - this.vm * 14) * dt
    this.molla = limita(this.molla + this.vm * dt, -10, 26)
    const curva = limita(Math.abs(d.spigolo) / 45, 0, 1), vel = limita((d.v - 6) / 18, 0, 1)
    // Il bastone si punta quando cambi spigolo.
    const lato = Math.abs(d.spigolo) > 9 ? Math.sign(d.spigolo) : this.lato
    if (lato !== this.lato) { if (this.lato) this.punta[lato > 0 ? 1 : 0] = 1; this.lato = lato }
    this.punta = this.punta.map((p) => Math.max(0, p - dt * 2.6))
    const trema = d.aria ? 0 : vel * (Math.sin(this.t * 37) * 0.6 + Math.sin(this.t * 23.3) * 0.4)
    const braccia = {}
    for (const [k, v] of Object.entries(posa.braccia)) braccia[k] = v.slice()
    for (const [i, l] of ['S', 'D'].entries()) {
      const p = Math.sin(this.punta[i] * Math.PI), s = braccia['sotto' + l], a = braccia['sopra' + l]
      s[2] += 0.25 * p; s[1] -= 0.45 * p; a[2] += 0.3 * p
      a[0] += (i ? 1 : -1) * 0.1 * curva; s[1] += 0.02 * trema
      if (d.aria) { a[0] += (i ? 1 : -1) * 0.35; a[1] += 0.25 }
    }
    return {
      ...posa, braccia,
      piega: limita(posa.piega + this.molla + trema * 1.2 + curva * vel * 6 + Math.sin(this.t * 2.1) * 0.6 + (d.aria ? 8 : 0), 4, 105),
      bustoAvanti: posa.bustoAvanti + this.molla * 0.5 + vel * 4 + (d.raccolto ?? 0) * 16,
    }
  }
}
