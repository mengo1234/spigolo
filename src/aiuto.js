// L'aiuto che si regola da solo: sale quando cadi, scende quando scii pulito. 0 = fai tutto tu, 1 = il gioco ti tiene in linea.
// Chi lo legge: l'equilibrio (caduta.js), le botte (libero.js), la linea fra i massi (percorsi-segreti.js) e fra le porte (gare-aperte.js).
import { limita } from './corpo.js'

export const BASE = { base: 0.5, medio: 0.25, esperto: 0 }
const TETTO = { base: 1, medio: 0.85, esperto: 0.5 }

export class Aiuto {
  /** io.aiuto: { livello, k }; se cambi livello si riparte da quello giusto. */
  constructor(io, salva = () => {}) { this.io = io; this.salva = salva; this.pulito = 0; this.giu = false }
  get k() { const { io } = this; if (io.aiuto?.livello !== io.livello || !Number.isFinite(io.aiuto?.k)) io.aiuto = { livello: io.livello, k: BASE[io.livello] ?? 0.25 }; return io.aiuto.k }
  set k(v) { void this.k; this.io.aiuto.k = +limita(v, 0, TETTO[this.io.livello] ?? 0.85).toFixed(6) }

  /** Un passo di discesa. Scrive d.aiuto, che è quello che gli altri guardano. */
  passo(dt, d) {
    if (d.caduta && !this.giu) { this.k += d.caduta.causa === 'scontro' ? 0.04 : 0.14; this.pulito = 0; this.salva() } // se ti vengono addosso non è colpa tua
    this.giu = !!d.caduta
    // un minuto di sci vero senza cadere toglie poco più di quello che dà una caduta ogni due minuti
    if (!d.caduta && d.v > 5) { this.pulito += dt; if (this.pulito > 20) this.k -= dt * 0.0025 }
    d.aiuto = this.k
  }
}
/** Sotto questa velocità una botta ti ferma e basta. */
export const sogliaUrto = (d) => 5 + 4 * (d.aiuto ?? 0)
