// Quanti fotogrammi al secondo: sempre una parte intera di quelli dello schermo, così il passo è regolare su ogni monitor.
// Telefono o fotocamera accesa: fra 60 e 100, basta e lascia fiato a chi legge il corpo. Sul computer nessun limite: tutti quelli dello schermo, e se la scheda non ce la fa uno su due, uno su tre…
const mezza = (v, q) => { const a = [...v].sort((x, y) => x - y); return a[Math.floor(a.length * q)] }

export class Ritmo {
  constructor() { this.giri = []; this.periodo = 0; this.prima = this.ultimo = 0; this.libero = false; this.passo = 1; this.agio = this.fatica = 0; this.dopo = 0; this.attesa = 10; this.limite = 0 } // limite: 0 automatico, Infinity tutti quelli dello schermo, se no quanti al secondo
  /** Il passo tranquillo, uno su quanti: 120 Hz → 2, 144 → 2, 100 → 1, 240 → 4. */
  get calmo() { return Math.max(1, Math.floor(17.5 / this.periodo)) }
  /** Il passo scelto dalle impostazioni, o 0: la parte intera dello schermo più vicina a quella chiesta. */
  get fisso() { return this.periodo && this.limite > 0 && this.limite < Infinity ? Math.max(1, Math.round(1000 / (this.limite * this.periodo))) : 0 }
  get ogni() { return !this.periodo ? 1 : this.fisso || (this.libero ? Math.min(this.passo, this.calmo) : this.calmo) }
  /**
   * Quanti millisecondi può durare un fotogramma prima di togliere qualcosa all'immagine. Sul telefono senza fotocamera ne bastano 30 al secondo, regolari: a rincorrere i 60 si perdeva
   * metà dei punti e si vedeva sgranato. Con la fotocamera, sul computer, e per chi sceglie lui quanti ne vuole, resta come prima.
   */
  metro(telefono, corpo) { return Math.max(telefono && !corpo && !this.limite ? 28 : 16.7, this.periodo * this.ogni) }
  /** Quanti ne fa lo schermo, arrotondati a una misura che esiste. */
  get schermo() { const hz = this.periodo ? 1000 / this.periodo : 60; return [60, 72, 75, 90, 100, 120, 144, 165, 180, 200, 240, 300, 360].find((v) => Math.abs(v / hz - 1) < 0.03) ?? Math.round(hz) }
  /** I passi regolari che si possono scegliere su questo schermo, dal più calmo. */
  get scelte() { const hz = this.schermo, v = []; for (let n = 2; hz / n >= 24 && n < 9; n++) v.unshift(Math.round(hz / n)); return v }
  /**
   * t: l'ora del giro dello schermo. libero: computer senza fotocamera accesa. gpu: i millisecondi della scheda, 0 se non si sanno. Vero: adesso si disegna.
   */
  tocca(t, libero = false, gpu = 0) {
    const giro = t - this.ultimo; this.ultimo = t; this.libero = libero ||= this.limite === Infinity
    if (giro > 1 && giro < 200) { this.giri.push(Math.min(giro, 16.7)); if (this.giri.length > 90) this.giri.shift(); if (this.giri.length >= 20 && this.giri.length % 10 === 0) this.periodo = mezza(this.giri, 0.1) } // i giri lunghi sono fatica nostra, non dello schermo
    const da = t - this.prima; if (da < (this.periodo ? (this.ogni - 0.5) * this.periodo : libero ? 0 : 10)) return false
    this.prima = t; if (libero && this.periodo && this.calmo > 1 && !this.fisso) this.decide(Math.min(da, 200), t, gpu); return true
  }
  /** Un secondo di fatica: un gradino più rado, ma regolare. Tre di agio: si riprova quello più fitto, e ogni volta che va male si aspetta di più. */
  decide(ms, t, gpu) {
    const p = this.periodo, s = ms / 1000, n = this.ogni
    this.fatica = ms > p * (n + 0.6) || gpu > p * n * 0.95 ? this.fatica + s : Math.max(0, this.fatica - s * 0.4)
    if (this.fatica > 1 && n < this.calmo) { this.passo = n + 1; this.agio = this.fatica = 0; this.dopo = t + this.attesa * 1000; this.attesa = Math.min(300, this.attesa * 2.5); return }
    this.agio = n > 1 && t > this.dopo && ms < p * (n + 0.5) && (!gpu || gpu < p * (n - 1) * 0.85) ? this.agio + s : 0
    if (this.agio > 3) { this.passo = n - 1; this.agio = this.fatica = 0 }
  }
}
