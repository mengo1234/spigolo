// I movimenti "di contorno" che rendono vivo lo sciatore: le gambe che ammortizzano, il bastone che punta
// all'inizio della curva, le vibrazioni con la velocità, il corpo che si raccoglie in volo.
// Non toccano le misure: servono solo a come lo vedi.
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'

// Nel gioco, se stai dritto con le braccia giù e ferme, lo sciatore tiene comunque un assetto da sciatore:
// mani avanti e larghe, gomiti fuori, busto sulle tibie. Appena le muovi vedi le tue, e nelle lezioni sempre.
const ASSETTO = { sopraS: [-0.46, -0.74, 0.5], sottoS: [-0.04, 0.02, 1], sopraD: [0.46, -0.74, 0.5], sottoD: [0.04, 0.02, 1] }
// A uovo: gomiti davanti alle ginocchia, mani unite davanti al viso, bastoni stretti sotto le braccia.
const UOVO = { sopraS: [-0.1, -0.74, 0.67], sottoS: [0.52, 0.62, 0.6], sopraD: [0.1, -0.74, 0.67], sottoD: [-0.52, 0.62, 0.6] }
const misto = (a, b, t) => a + (b - a) * t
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
    this.punta = this.punta.map((p) => Math.max(0, p - dt * 2.1))
    const trema = d.aria ? 0 : vel * (Math.sin(this.t * 37) * 0.6 + Math.sin(this.t * 23.3) * 0.4)
    const uovo = this.gioco ? limita((d.raccolto ?? 0) * 1.8, 0, 1) : 0 // pieno già a 69° misurati: la telecamera legge meno di quanto ci si piega
    const spinta = d.racchette?.forza ?? 0, moto = d.racchette?.moto ?? 0
    const spinge = this.gioco ? Math.max(spinta, moto * 0.6) : spinta // quanto i bastoni lavorano sulla neve
    const fresca = this.gioco && !d.aria ? d.fresca ?? 0 : 0
    // L'assetto da sciatore copre solo le braccia lasciate penzolare ferme.
    const aiuto = d.raccolto === undefined || !this.gioco ? 0 : 0.65 * (1 - Math.max(moto, spinta))
    const chiuso = uovo * (1 - Math.max(spinta, moto * 0.5))
    const braccia = {}
    const sola = finte(posa.braccia), fermo = { S: pende(posa.braccia, 'S'), D: pende(posa.braccia, 'D') }
    for (const [k, v] of Object.entries(posa.braccia)) {
      const l = k.at(-1)
      braccia[k] = v.map((q, i) => misto(q, ASSETTO[k][i], aiuto * fermo[l]))
      const uova = chiuso * (sola ? 1 : vicino(posa.braccia, l))
      if (uova > 0) braccia[k] = braccia[k].map((q, i) => misto(q, UOVO[k][i], uova))
    }
    const pianta = [0, 0]
    for (const [i, l] of ['S', 'D'].entries()) {
      const w = sola ? 1 : fermo[l], q = this.punta[i], p = pianta[i] = (q > 0.75 ? (1 - q) / 0.25 : sfuma(0, 0.75, q)) * (1 - uovo) * w, s = braccia['sotto' + l], a = braccia['sopra' + l], fuori = i ? 1 : -1
      if (this.gioco) { s[2] += 0.3 * p; s[1] -= 0.12 * p; a[2] += 0.4 * p; a[0] += fuori * 0.5 * p; s[0] += fuori * 0.3 * p } // il braccio si apre e va avanti: si vede anche da dietro
      else { s[2] += 0.25 * p; s[1] -= 0.45 * p; a[2] += 0.3 * p } // nelle lezioni resta vicino a come stai davvero
      a[0] += fuori * ((0.1 * curva + (this.gioco ? 0.16 * fresca * (1 - uovo) : 0)) * w + (this.gioco ? 0.7 * spinge : 0)); s[1] += 0.02 * trema
      if (this.gioco) s[0] += fuori * 0.3 * spinge // nella spinta le mani passano larghe: si vedono anche da dietro
      if (d.aria) { a[0] += fuori * 0.35 * w; a[1] += 0.25 * w }
    }
    const piega = posa.piega + this.molla + trema * 1.2 + curva * vel * 6 + Math.sin(this.t * 2.1) * 0.6 + (d.aria ? 8 : 0) + fresca * (5 + 3 * Math.sin(this.t * 6.5)) * limita(d.v / 8, 0, 1) + (this.gioco ? 14 * spinta : 0)
    const busto = Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0) + this.molla * 0.5 + vel * 4 + (this.gioco ? 30 * spinta : (d.raccolto ?? 0) * 20)
    return {
      ...posa, braccia, uovo, punta: this.gioco ? pianta : [0, 0], fasePunta: [...this.punta], spinge, fresca: d.aria ? 0 : d.fresca ?? 0,
      angolazione: posa.angolazione * (1 - 0.5 * uovo),
      piega: limita(misto(piega, Math.max(piega, 102), uovo), 4, 105),
      bustoAvanti: misto(busto, Math.max(busto, 76), uovo),
    }
  }
}
