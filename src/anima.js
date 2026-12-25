// I movimenti "di contorno" che rendono vivo lo sciatore: le gambe che ammortizzano, il bastone che punta
// all'inizio della curva, le vibrazioni con la velocità, il corpo che si raccoglie in volo.
// Non toccano le misure: servono solo a come lo vedi.
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'

// Nel gioco, se stai dritto con le braccia giù e ferme, lo sciatore tiene comunque un assetto da sciatore:
// mani avanti e larghe, gomiti fuori, busto sulle tibie. Appena le muovi vedi le tue, e nelle lezioni sempre.
const ASSETTO = { sopraS: [-0.52, -0.74, 0.42], sottoS: [-0.12, -0.2, 0.97], sopraD: [0.52, -0.74, 0.42], sottoD: [0.12, -0.2, 0.97] }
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
  constructor() { this.molla = 0; this.vm = 0; this.vy = 0; this.lato = 0; this.punta = [0, 0]; this.t = 0; this.slancio = 0; this.spinta = 0; this.volo = 0; this.posato = 9; this.dondolo = [{ x: 0, z: 0, vx: 0, vz: 0 }, { x: 0, z: 0, vx: 0, vz: 0 }] }

  /** posa: quella misurata; d: la discesa. Restituisce la posa da disegnare. */
  passo(posa, d, dt) {
    this.t += dt
    // Molla delle gambe: la schiacciano atterraggi, cambi di pendenza e compressioni in curva.
    const vy = d.aria ? d.vy : this.vy, urto = d.aria ? 0 : limita(((d.vy ?? 0) - this.vy), -6, 6)
    this.vy = d.vy ?? vy
    this.vm += urto * (Math.abs(urto) > 1 ? 80 : 20) - (this.molla * 120 + this.vm * 14) * Math.min(dt, 1 / 30) // il colpo è un impulso: tutta la velocità persa passa nelle gambe
    this.molla = limita(this.molla + this.vm * Math.min(dt, 1 / 30), -10, 26)
    const curva = limita(Math.abs(d.spigolo) / 45, 0, 1), vel = limita((d.v - 6) / 18, 0, 1)
    // Peso: quanto in fretta cambi spigolo e velocità. Serve solo ai ritocchi, i tuoi comandi passano subito.
    const h = Math.min(dt, 1 / 20), cambio = h > 0 ? limita((d.spigolo - (this.spig ?? d.spigolo)) / h, -240, 240) : 0, acc = h > 0 ? limita((d.v - (this.v ?? d.v)) / h, -10, 10) : 0
    this.spig = d.spigolo; this.v = d.v
    this.slancio += (cambio - this.slancio) * (1 - Math.exp(-h * 9)); this.spinta += (acc - this.spinta) * (1 - Math.exp(-h * 5))
    const calmo = d.aria ? 0 : 1 - sfuma(1, 5, d.v), quanto = this.gioco ? 1 : 0.4, fiato = Math.sin(this.t * 1.7)
    // I bastoni hanno il loro peso: dondolano quando cambi curva o atterri.
    for (const q of this.dondolo) { q.vx += (-this.slancio * 0.012 - q.x * 70 - q.vx * 7) * h; q.vz += (this.vm * 0.02 + acc * 0.05 - q.z * 60 - q.vz * 6) * h; q.x = limita(q.x + q.vx * h, -0.22, 0.22); q.z = limita(q.z + q.vz * h, -0.25, 0.25) }
    // In volo: allo stacco ti distendi, poi raccogli le gambe, e quando la neve torna vicina le allunghi a cercarla.
    const libero = 1 - sfuma(0.02, 0.12, Math.abs(d.trick?.fase === 'aria' && d.trick.fatto ? 1 : 0)), suolo = d.aria && d.terreno ? d.y - d.terreno(d.x, d.s) : 0
    const tocca = d.aria ? (d.vy + Math.sqrt(Math.max(0, d.vy * d.vy + 19.6 * Math.max(0, suolo)))) / 9.8 : 0 // secondi che mancano alla neve
    if (d.aria) { this.volo = d.aria; this.posato = 0; if (d.aria > 0.05) this.lungo = Math.max(this.lungo ?? 0, d.aria + tocca) } else { this.posato += dt; this.lungo = 0 }
    const grande = sfuma(0.35, 0.75, this.lungo ?? 0), aria = d.aria ? grande : 0 // i saltelli sulle gobbe non contano
    const pop = aria * (1 - sfuma(0.06, 0.26, d.aria || 0)), raccolta = aria * sfuma(0.12, 0.38, d.aria || 0) * sfuma(0.1, 0.42, tocca), cerca = aria * sfuma(0.2, 0.4, d.aria || 0) * (1 - sfuma(0.12, 0.45, tocca))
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
      braccia[k] = v.map((q, i) => misto(q, ASSETTO[k][i], sola && this.gioco ? 1 : aiuto * fermo[l]))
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
      if (d.aria) { // braccia larghe che lavorano, una contro l'altra, per restare in equilibrio; prima di toccare vanno avanti
        const mulino = Math.sin(this.t * 7.5 + (i ? 0 : 2.4)), q = w * Math.max(aria, 0.35)
        a[0] += fuori * (0.35 + 0.5 * aria * (1 - pop)) * w; a[1] += (0.25 + 0.3 * aria + 0.16 * aria * mulino) * w; a[2] += (0.5 * cerca - 0.3 * raccolta + 0.12 * aria * Math.cos(this.t * 7.5 + (i ? 0 : 2.4))) * q
        s[0] += fuori * 0.55 * aria * w; s[1] += (0.12 + 0.2 * mulino) * aria * w
      }
      // in curva la mano interna si alza, se no sfiorerebbe la neve; quella esterna resta avanti
      if (!d.aria && this.gioco) { const interna = Math.sign(d.spigolo) === fuori ? 1 : 0; a[1] += 0.2 * curva * interna * w; a[2] += 0.14 * curva * (1 - interna) * w }
      // atterraggi e compressioni: le mani vanno avanti e larghe a cercare l'equilibrio; da fermo respirano
      const colpo = limita((this.molla - 3) / 20, 0, 1) * w * quanto; a[2] += 0.28 * colpo; a[0] += fuori * 0.22 * colpo; s[1] += 0.1 * colpo + 0.015 * fiato * calmo * w
    }
    const piega = posa.piega + this.molla + trema * 1.2 + curva * vel * 6 + Math.sin(this.t * 2.1) * 0.6 + (d.aria ? (8 + limita((d.vy ?? 0) * 1.4, -8, 8)) * sfuma(0, 0.28, +d.aria) * (1 - aria) - 26 * pop + 30 * raccolta - 4 * cerca : 0) - (d.aria ? 0 : 7 * (1 - curva) * sfuma(30, 150, Math.abs(this.slancio)) * vel * quanto) + fresca * (5 + 3 * Math.sin(this.t * 6.5)) * limita(d.v / 8, 0, 1) + (this.gioco ? 14 * spinta : 0) + 0.7 * calmo * Math.sin(this.t * 1.7 + 0.9)
    const busto = Math.max(posa.bustoAvanti, this.gioco ? 20 + posa.piega * 0.22 : 0) + this.molla * 0.5 + vel * 4 + 9 * raccolta - 8 * pop + (this.gioco ? 30 * spinta : (d.raccolto ?? 0) * 20) + fiato * (0.3 + 0.9 * calmo)
    // Un lancio, un sorso, un urlo coinvolgono tutto il corpo: il busto si avvita dietro la mano, la testa va indietro. Dalle tue braccia di adesso, senza filtri.
    const mano = (l) => [1, 2].map((i) => posa.braccia['sopra' + l][i] * 0.29 + posa.braccia['sotto' + l][i] * 0.26), [aS, fS] = mano('S'), [aD, fD] = mano('D'), gesto = this.gioco && !d.aria && !sola ? 1 - uovo : 0
    const suS = sfuma(0.05, 0.4, aS), suD = sfuma(0.05, 0.4, aD), urlo = suS * suD * gesto, avvita = limita((fD - fS) * 34, -24, 24) * (1 - urlo) * Math.max(suS, suD, spinta) * gesto
    const bocca = gesto * Math.max(...['S', 'D'].map((l) => sfuma(-0.02, 0.12, l === 'S' ? aS : aD) * sfuma(0.2, 0.5, posa.braccia['sotto' + l][1]) * sfuma(0.15, 0.45, posa.braccia['sotto' + l][0] * (l === 'S' ? 1 : -1))))
    // Il petto guarda a valle mentre gli sci girano sotto: è la separazione fra sopra e sotto. In pista la dà già la rotta.
    const petto = this.gioco && !d.aria ? limita(d.spigolo * (d.mondo ? 0.3 : 0.12) + this.slancio * 0.035, -20, 20) * (1 - uovo) : 0
    return {
      ...posa, braccia, uovo, raccolta, tocca, giroSpalle: (posa.giroSpalle ?? 0) + petto + avvita,
      beccheggio: aria * (7 * sfuma(0.02, 0.2, d.aria || 0) * sfuma(0.15, 0.6, tocca) - 5 * cerca), rollio: aria * 3.5 * Math.sin(this.t * 3.1) * raccolta,
      testaS: (posa.testaS ?? 0) - 16 * cerca + 13 * urlo + 15 * bocca, punta: this.gioco ? pianta : [0, 0], fasePunta: [...this.punta], spinge, fresca: d.aria ? 0 : d.fresca ?? 0,
      // il bacino entra per primo in curva e il busto resta calmo sopra; da fermo il peso passa da un piede all'altro
      angolazione: posa.angolazione * (1 - 0.5 * uovo) + (limita(this.slancio * 0.03, -6, 6) * (1 - uovo) + 1.8 * calmo * Math.sin(this.t * 0.63)) * quanto,
      avanti: (posa.avanti ?? 0) + limita(this.spinta * 1.1, -7, 5) * quanto, // frenando il peso va indietro
      testaG: (posa.testaG ?? 0) + limita(d.spigolo * 0.2 + this.slancio * 0.05, -15, 15) * quanto + 7 * calmo * Math.sin(this.t * 0.37) ** 3, // guardi dove vai, da fermo ti guardi attorno
      dondolo: this.dondolo, vento: limita((d.v - 4) / 18, 0, 1), tempo: this.t,
      piega: limita(misto(piega, Math.max(piega, 102), uovo), 4, 105),
      bustoAvanti: misto(busto, Math.max(busto, 76), uovo) - 13 * urlo - 6 * bocca,
    }
  }
}
