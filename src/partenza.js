// Chi parla alla partenza di una gara, uno per volta: prima finisce la radio, poi tre-due-uno, poi «Via!», poi la radio torna. Solo logica, si prova con prove/partenza.mjs.
// La griglia (gare-aperte.js, imprese.js) chiede `aspetta`, chi disegna il conto chiama `conta`, la radio (regia.js) guarda `zitti`.

export const ATTESA = 8 // secondi: oltre, la radio si chiude e si parte lo stesso
export const DOPO_NUMERO = 1.3, DOPO_VIA = 1.8 // quanto la radio tace dopo un numero e dopo il «Via!»

export class Partenza {
  /** radio(): vero mentre qualcuno parla alla radio. */
  constructor() { this.radio = () => false; this.attesa = 0; this.silenzio = 0 }
  /** A ogni passo prima del primo numero: vero se il conto deve ancora aspettare. */
  aspetta(dt) { if (this.radio() && this.attesa < ATTESA) { this.attesa += dt; return true } return false }
  /** È uscito un numero, o il via (n = 0). */
  conta(n) { this.attesa = 0; this.silenzio = n ? DOPO_NUMERO : DOPO_VIA }
  get zitti() { return this.silenzio > 0 }
  passo(dt) { this.silenzio = Math.max(0, this.silenzio - dt) }
}
export const partenza = new Partenza()
