// I movimenti "di contorno" che rendono vivo lo sciatore: le gambe che ammortizzano, il bastone che punta
// all'inizio della curva, le vibrazioni con la velocità, il corpo che si raccoglie in volo.
// Non toccano le misure: servono solo a come lo vedi.
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'

// Nel gioco, se stai dritto con le braccia giù, lo sciatore tiene comunque un assetto da sciatore:
// mani avanti e larghe, gomiti fuori, busto sulle tibie. Nelle lezioni invece vedi esattamente come stai.
const ASSETTO = { sopraS: [-0.46, -0.74, 0.5], sottoS: [-0.04, 0.02, 1], sopraD: [0.46, -0.74, 0.5], sottoD: [0.04, 0.02, 1] }
// Ma appena muovi un braccio comandi tu: gli aiuti valgono solo finché pende fermo lungo il fianco.
const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const daGiu = (v) => Math.acos(limita(-v[1] / (Math.hypot(...v) || 1), -1, 1)) * 57.3
const pende = (B, l) => 1 - sfuma(20, 42, Math.max(daGiu(B['sopra' + l]), daGiu(B['sotto' + l])))
const vicino = (B, l) => sfuma(0.1, 0.45, -B['sopra' + l][1]) * (1 - sfuma(0.6, 0.82, Math.abs(B['sopra' + l][0]))) * (1 - sfuma(0.35, 0.7, B['sotto' + l][1])) // per l'uovo
const finte = (B) => Object.keys(BRACCIA).every((k) => BRACCIA[k].every((q, i) => Math.abs(q - B[k][i]) < 1e-3)) // dimostrazione e maestro: nessuno le muove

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
    const aiuto = d.raccolto === undefined || !this.gioco ? 0 : 0.6, uovo = this.gioco ? limita(d.raccolto ?? 0, 0, 1) : 0
    const sola = finte(posa.braccia), fermo = { S: pende(posa.braccia, 'S'), D: pende(posa.braccia, 'D') }, chiuso = { S: vicino(posa.braccia, 'S'), D: vicino(posa.braccia, 'D') }
    for (const [k, v] of Object.entries(posa.braccia)) {
      const l = k.at(-1)
      braccia[k] = v.map((q, i) => q + (ASSETTO[k][i] - q) * aiuto * fermo[l])
      if (uovo > 0) { // a uovo: gomiti avanti davanti alle ginocchia, mani unite
        const x = l === 'S' ? 1 : -1, U = k.startsWith('sopra') ? [x * -0.16, -0.62, 0.76] : [x * 0.3, 0.3, 0.9]
        braccia[k] = braccia[k].map((q, i) => q + (U[i] - q) * uovo * chiuso[l])
      }
    }
    for (const [i, l] of ['S', 'D'].entries()) {
      const w = sola ? 1 : fermo[l], p = Math.sin(this.punta[i] * Math.PI) * w, s = braccia['sotto' + l], a = braccia['sopra' + l]
      s[2] += 0.25 * p; s[1] -= 0.45 * p; a[2] += 0.3 * p
      a[0] += (i ? 1 : -1) * 0.1 * curva * w; s[1] += 0.02 * trema
      if (d.aria) { a[0] += (i ? 1 : -1) * 0.35 * w; a[1] += 0.25 * w }
    }
    return {
      ...posa, braccia,
      piega: limita(posa.piega + this.molla + trema * 1.2 + curva * vel * 6 + Math.sin(this.t * 2.1) * 0.6 + (d.aria ? 8 : 0), 4, 105),
      bustoAvanti: Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0) + this.molla * 0.5 + vel * 4 + (d.raccolto ?? 0) * 20,
    }
  }
}
