// Chi parla adesso sullo schermo: un avviso per volta. Il più urgente passa davanti, chi è stato interrotto torna se vale ancora, il resto si lascia andare.
// Solo logica: `mostra(q)` lo disegna chi chiama, l'orologio lo passa chi chiama. Si prova da riga di comando: prove/schermo-lingua.mjs.

/** peso: chi passa davanti · vale: per quanti ms, aspettando, dice ancora qualcosa di vero (0: o subito o niente) · torna: se interrotto riprende il posto. */
export const GRADI = {
  conta: { peso: 6, vale: 0 }, caduta: { peso: 5, vale: 0 }, male: { peso: 5, vale: 1500 }, attento: { peso: 4, vale: 900 }, occhio: { peso: 4, vale: 900 },
  medaglia: { peso: 3, vale: 60000, torna: true }, premio: { peso: 2, vale: 60000, torna: true }, trick: { peso: 2, vale: 2500 }, bene: { peso: 2, vale: 2500 },
  info: { peso: 1, vale: 4000 }, lieve: { peso: 0, vale: 0 },
}
/** Meno di così non si fa in tempo a leggere: fra pari grado il nuovo aspetta fino a qui. */
export const LEGGI = 900
export const CODA = 3

export const gradoDi = (tipo, dati = {}) => (dati.medaglia ? 'medaglia' : dati.premio ? 'premio' : tipo.split(' ').find((t) => t in GRADI) ?? 'attento')

export class Turno {
  /** mostra(q): disegna `{ testo, tipo, ms, dati }` · togli(): lo leva. */
  constructor({ mostra, togli = () => {} }) { Object.assign(this, { mostra, togli, ora: null, fila: [] }) }
  /** Quando finisce quello che si vede: 0 se non c'è niente. */
  get scade() { return this.ora?.fine ?? 0 }
  chiedi(testo, tipo = '', ms = 2600, dati = {}, t = 0) {
    const g = gradoDi(tipo, dati), q = { testo, tipo, ms, dati, g, ...GRADI[g], nato: t }, O = this.ora
    if (O && O.testo === testo && O.g === g && !dati.medaglia) { O.fine = Math.max(O.fine, t + ms); return true } // la stessa cosa due volte: resta un po' di più, non lampeggia
    if (!O || q.peso > O.peso || (q.peso === O.peso && t - O.da >= LEGGI && !O.torna)) { if (O?.torna) this.metti(O, t); this.apri(q, t); return true }
    return this.metti(q, t)
  }
  metti(q, t) {
    if (!q.vale || this.fila.some((x) => x.testo === q.testo && x.g === q.g)) return false
    this.fila.push(Object.assign(q, { nato: q.nato ?? t })); this.fila.sort((a, b) => b.peso - a.peso || a.nato - b.nato)
    while (this.fila.length > CODA) { const i = this.fila.findLastIndex((x) => !x.torna); if (i < 0) break; this.fila.splice(i, 1) } // un premio vinto non si butta mai
    return this.fila.includes(q)
  }
  apri(q, t) { q.da = t; q.fine = t + q.ms; this.ora = q; this.mostra(q) }
  /** Da chiamare a ogni quadro. occupato: c'è una scena, un dialogo o la radio, e chi può aspettare aspetta. */
  passo(t, occupato = false) {
    const O = this.ora, primo = () => this.fila[0]
    this.fila = this.fila.filter((q) => q.torna || t - q.nato <= q.vale)
    if (O && t < O.fine && !(primo() && primo().peso >= O.peso && !O.torna && t - O.da >= LEGGI && !occupato)) return
    if (O) { this.ora = null; if (occupato || !primo()) this.togli() }
    if (occupato || !primo()) return
    this.apri(this.fila.shift(), t)
  }
  svuota() { this.fila.length = 0; if (this.ora) { this.ora = null; this.togli() } }
}
