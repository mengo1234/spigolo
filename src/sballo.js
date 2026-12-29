// Lo sballo: quanto dura, quanto è forte, che cosa fa alla vista, al tempo e agli sci. Solo numeri: lo si prova senza schermo.
// Sale piano dopo qualche tiro, resta su, cala piano: fra 60 e 90 secondi in tutto. Non toglie mai il controllo e non punisce.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export const DURATE = { attesa: 3.5, sale: 11, cala: 26, minimo: 62, massimo: 88, tiri: 3 }
/** Quanto al massimo gli sci vanno per conto loro (gradi) e quanto tardano a rispondere (secondi). */
export const SCI = { scarto: 7, ritardo: 0.13, largo: 0.12 }

export class Sballo {
  constructor({ caso = Math.random } = {}) { this.caso = caso; this.leggero = false; this.azzera() }
  azzera() { this.tiri = 0; this.t = -1; this.dura = 0; this.k = 0; this.fase = 0; this.scarto = 0; this.giro = 0; this.prima = null; this.via = null; this.orologio ??= 0 }
  get attivo() { return this.t >= 0 }
  /** Un tiro. forza 0–1. Dal terzo in poi comincia a salire. */
  tiro(forza = 1) { this.tiri += forza; if (this.t < 0 && this.tiri >= DURATE.tiri - 0.01) { this.t = 0; this.dura = limita(DURATE.minimo + 4 + 14 * this.caso() + 2 * (this.tiri - DURATE.tiri), DURATE.minimo, DURATE.massimo); this.fase = this.caso() * 40; return true } if (this.t >= 0 && this.t < this.dura - DURATE.cala) this.dura = Math.min(DURATE.massimo, this.dura + 3 * forza); return false }
  /** L'altezza della curva al tempo t: 0 → 1 → 0, senza scalini. */
  static curva(t, dura) { return liscio(DURATE.attesa, DURATE.attesa + DURATE.sale, t) * (1 - liscio(dura - DURATE.cala, dura, t)) }
  passo(dt) {
    this.orologio += dt; if (this.t < 0) { this.k = 0; return 0 } this.t += dt; if (this.t >= this.dura) { this.azzera(); return 0 }
    let k = Sballo.curva(this.t, this.dura); const V = this.via; if (V) { V.t += dt; k *= 1 - liscio(0, V.in, V.t); if (V.t >= V.in) { this.azzera(); return 0 } } return (this.k = k)
  }
  /** Subito giù: arresto, caduta brutta, uscita. */
  finisce(secondi = 3) { if (this.t >= 0) this.via ??= { t: 0, in: Math.max(secondi, 0.01) } }

  /** Il tempo elastico: respira fra un po' più lento e quasi normale. Mai sotto 0,82. */
  get tempo() { if (!this.k) return 1; const o = this.orologio, w = 0.5 + 0.5 * Math.sin(o * 0.43 + this.fase); return 1 - this.k * (this.leggero ? 0.04 : 0.05 + 0.12 * w) }
  /** Quello che serve alla vista, tutto fra 0 e 1. Le onde sono lente: niente lampi. */
  vista() {
    const o = this.orologio, f = this.fase, k = this.k, L = this.leggero ? 0 : 1; return { k, respiro: L * k * (0.6 + 0.4 * Math.sin(o * 0.85 + f)), colore: k * (this.leggero ? 0.45 : 1) * (0.8 + 0.2 * Math.sin(o * 0.31)), tinta: k * 0.5 * Math.sin(o * 0.23 + f), morbido: k * (this.leggero ? 0.5 : 0.85), ora: o,
      rollio: L * k * 0.032 * Math.sin(o * 0.52 + f), campo: L * k * (2.6 + 2.2 * Math.sin(o * 0.41 + 1)), ovatta: k * 0.8 }
  }
  /** Gli sci: vanno un po' dove vogliono, rispondono con un attimo di ritardo, fanno la curva più larga. Torna quanti radianti aggiungere alla rotta.
   *  Quello che toglie alla curva lo rende dopo; quello che ci mette di suo resta entro SCI.scarto e si annulla da solo. */
  sterza(rotta, dt, fermo = false) {
    const k = this.k; if (this.prima === null || !k || fermo || dt <= 0) { this.prima = rotta; this.giro = 0; this.scarto = 0; return 0 }
    const tuo = Math.atan2(Math.sin(rotta - this.prima), Math.cos(rotta - this.prima)), v = limita(tuo / dt, -4, 4); this.giro += (v - this.giro) * (1 - Math.exp(-dt / (SCI.ritardo * k + 1e-3)))
    const o = this.orologio, meta = k * SCI.scarto * Math.PI / 180 * (0.62 * Math.sin(o * 0.72 + this.fase) + 0.38 * Math.sin(o * 1.31 + 1.4)), va = (meta - this.scarto) * (1 - Math.exp(-dt * 2.2)); this.scarto += va
    const a = (this.giro * (1 - SCI.largo * k) - v) * dt + va; this.prima = rotta + a; return a
  }
}

/** Che visioni ci stanno qui. V: l'elenco ({ id, dove(q) → 0–1, peso }); fatte: le ultime viste. Mai due volte la stessa di fila. */
export function scegliVisione(V, q, fatte = [], caso = Math.random) {
  const L = V.map((v) => [v, Math.max(0, v.dove(q)) * (v.peso ?? 1) * (fatte.at(-1) === v.id ? 0 : fatte.includes(v.id) ? 0.25 : 1)]).filter((e) => e[1] > 0); let s = L.reduce((a, e) => a + e[1], 0) * caso(); for (const [v, p] of L) if ((s -= p) <= 0) return v; return L.at(-1)?.[0] ?? null
}
/** Dove metterla: di lato alla tua strada, mai davanti agli sci. Torna { x, z, lato }. avanti e largo in metri. */
export function dovePosarla({ x, z, rotta, v }, { avanti = 14, largo = 5.5 } = {}, caso = Math.random) {
  const lato = caso() < 0.5 ? -1 : 1, a = avanti + v * 1.6, l = lato * (largo + 2.5 * caso()), s = Math.sin(rotta), c = -Math.cos(rotta); return { x: x + s * a - c * l, z: z + c * a + s * l, lato }
}
/** Se ti viene addosso si scioglie prima: non deve mai sembrare un ostacolo. 0 = sparita, 1 = piena. */
export const svanisce = (d, r = 1.2) => liscio(r + 1.1, r + 3.2, d)
