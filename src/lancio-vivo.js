// Il lancio che guarda attorno: prima di partire sente muri e tronchi, va di fretta se serve, non è mai identico e si può interrompere.
// Qui c'è solo l'orologio del gesto e dove si può tirare; il corpo lo muovono lancio-pista.js (sci e tavola) e lancio.js (a piedi). Prova: prove/lancio-vivo.mjs.
import { TIRO } from './lancio-pista.js'
import { LANCIO } from './lancio.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.81
/** Ai piedi cosa c'è: quando ci si è caricati, quando la cosa lascia la mano, quando si è tornati fermi. */
export const ORE = { sci: TIRO, piedi: { carico: LANCIO.carico, parte: LANCIO.parte, fine: LANCIO.fine } }
/** Chi muove le braccia da sé aspetta poco; da soli il gesto è più largo e più lento. */
export const CALMO = 0.94, FRETTA = 1.3

/** Quanto posto c'è: dietro 0 libero … 1 un muro contro la spalla; davanti: metri fino alla prima cosa dura (Infinity se non c'è). urto(x, z) è quello del mondo. */
export function posto(urto, x, z, rotta, verso = rotta, lungo = 9) {
  const fx = Math.sin(rotta), fz = -Math.cos(rotta); let dietro = 0
  for (const [lato, ind, k] of [[0.75, 0.75, 0.55], [0.45, 0.5, 1], [0.8, 0.1, 0.8]]) if (urto(x - fz * lato - fx * ind, z + fx * lato - fz * ind)) dietro = Math.max(dietro, k)
  const vx = Math.sin(verso), vz = -Math.cos(verso); let davanti = Infinity; for (let l = 0.6; l <= lungo; l += 0.4) if (urto(x + vx * l, z + vz * l)) { davanti = l; break }
  return { dietro, davanti }
}
/** Un muro davanti: la cosa si tira più alta, quel tanto che basta a passarci sopra. Torna [avanti, su] in m/s. alto: il muro; da: la mano, sopra la neve. */
export function scavalca(avanti, su, davanti, { alto = 3.2, da = 1.7 } = {}) {
  if (!(davanti < 9)) return [avanti, su]; const t0 = davanti / avanti, h = da + su * t0 - G / 2 * t0 * t0; if (h > alto) return [avanti, su]
  const v = Math.min(avanti, Math.max(2.6, davanti / 0.42)), t = Math.max(0.3, davanti / v); return [v, limita((alto - da + G / 2 * t * t) / t, su, 10.5)]
}

/** L'orologio del gesto. u corre fra 0 e fine; passo() torna vero una volta sola, quando la cosa lascia la mano. */
export class Lancio {
  constructor(dado = Math.random) { this.dado = dado; this.u = null; this.partita = false; this.torna = false; this.stretto = 0; this.largo = 1; this.ore = ORE.sci; this.v = 1 }
  get attivo() { return this.u != null }
  /** La cosa è ancora in mano e il braccio sta andando. */
  get carica() { return this.u != null && !this.partita && !this.torna }
  parti({ fretta = false, piedi = false, dietro = 0, da = 0 } = {}) {
    const r = (a, b) => a + (b - a) * this.dado(); this.ore = piedi ? ORE.piedi : ORE.sci; this.v = (fretta ? FRETTA : CALMO) * r(0.93, 1.07); this.largo = (fretta ? 0.86 : 1) * r(0.9, 1.06); this.stretto = dietro
    this.u = Math.max(this.torna ? this.u : 0, da); this.partita = this.torna = false // chi ci ripensa due volte riparte dal braccio com'è
  }
  /** Ci si ripensa, o succede qualcosa: la cosa resta in mano e il braccio torna giù da dove sta. Dopo che è partita non si ferma più niente. */
  smetti() { if (this.carica) this.torna = true }
  /** Una caduta: il braccio lo prende chi cade. Torna vero se la cosa era ancora in mano. */
  tronca() { const aveva = this.carica; this.u = null; this.torna = false; this.partita = false; return aveva }
  passo(dt) {
    if (this.u == null) return false
    if (this.torna) { if ((this.u -= dt * 1.1) <= 0) { this.u = null; this.torna = false } return false }
    const era = this.u; this.u += dt * (this.partita ? 0.5 + 0.5 * this.v : this.v); if (this.u >= this.ore.fine) this.u = null
    if (!this.partita && era < this.ore.parte && (this.u ?? 9) >= this.ore.parte) return (this.partita = true); return false
  }
}

const sfuma = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Bere: di fretta un sorso lungo, da soli due o tre con la tazza che scende un po' fra l'uno e l'altro. su: 1 alle labbra; livello: quanto ce n'è ancora. */
export class Sorsi {
  constructor(dado = Math.random) { this.dado = dado; this.attivo = false; this.su = 0; this.livello = 1 }
  parti(fretta = false) {
    const r = (a, b) => a + (b - a) * this.dado(), v = fretta ? 1.35 : 1; this.n = fretta ? 1 : this.dado() < 0.6 ? 2 : 3; this.t = 0; this.fatti = 0; this.attivo = true; this.livello = 1; this.su = 0; this.giu = false
    this.K = []; let t = 0; for (let i = 0; i < this.n; i++) { const sale = (i ? 0.26 : 0.34) * r(0.92, 1.1) / v, beve = (this.n === 1 ? 0.62 : 0.46) * r(0.9, 1.15) / v, pausa = i === this.n - 1 ? 0.4 / v : r(0.45, 0.95); this.K.push([t, t + sale, t + sale + beve, t + sale + beve + pausa]); t += sale + beve + pausa } this.fine = t
  }
  /** Torna 'sorso' quando l'orlo è alle labbra, 'vuota' alla fine. */
  passo(dt) {
    if (!this.attivo) return null; this.t += dt; const t = this.t, i = Math.min(this.n - 1, Math.max(0, this.K.findIndex((k) => t < k[3]) < 0 ? this.n - 1 : this.K.findIndex((k) => t < k[3]))), [a, b, c, d] = this.K[i], ultimo = i === this.n - 1, sotto = i ? 0.42 : 0, dopo = ultimo ? 0 : 0.42
    this.su = t < b ? sotto + (1 - sotto) * sfuma(a, b, t) : t < c ? 1 : 1 + (dopo - 1) * sfuma(c, ultimo ? d : c + 0.28, t); this.livello = 1 - (i + sfuma(b, c, t)) / this.n
    if (t >= this.fine) { this.attivo = false; this.su = 0; this.livello = 0; return 'vuota' } if (t >= b && this.fatti <= i) { this.fatti = i + 1; return 'sorso' } return null
  }
  tronca() { this.attivo = false; this.su = 0 }
}
