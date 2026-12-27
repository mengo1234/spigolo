// Quanti fotogrammi al secondo: sempre una parte intera di quelli dello schermo, così il passo è regolare su ogni monitor.
// Di solito fra 60 e 100: basta, e lascia fiato a chi legge il corpo. Sul computer, senza fotocamera, con la grafica già al massimo e la scheda che riposa, si va alla velocità dello schermo.
const mezza = (v, q) => { const a = [...v].sort((x, y) => x - y); return a[Math.floor(a.length * q)] }

export class Ritmo {
  constructor() { this.giri = []; this.periodo = 0; this.prima = this.ultimo = 0; this.svelto = false; this.agio = this.fatica = 0; this.dopo = 0; this.attesa = 20 }
  /** Uno su quanti: 120 Hz → 2, 144 → 2, 100 → 1, 240 → 4. Svelto: tutti, fino a 165; 240 → 2. */
  get ogni() { const p = this.periodo; return !p ? 1 : this.svelto ? Math.ceil(5.9 / p) : Math.max(1, Math.floor(17.5 / p)) }
  /**
   * t: l'ora del giro dello schermo. libero: computer, senza fotocamera e con la grafica al massimo. gpu: i millisecondi della scheda, 0 se non si sanno. Vero: adesso si disegna.
   */
  tocca(t, libero = false, gpu = 0) {
    const giro = t - this.ultimo; this.ultimo = t
    if (giro > 1 && giro < 200) { this.giri.push(Math.min(giro, 16.7)); if (this.giri.length > 90) this.giri.shift(); if (this.giri.length >= 20 && this.giri.length % 10 === 0) this.periodo = mezza(this.giri, 0.3) } // i giri lunghi sono fatica nostra, non dello schermo
    const da = t - this.prima; if (da < (this.periodo ? (this.ogni - 0.5) * this.periodo : 10)) return false
    this.prima = t; this.decide(Math.min(da, 200), t, libero, gpu); return true
  }
  decide(ms, t, libero, gpu) {
    const p = this.periodo; if (!p || p > 11) { this.svelto = false; return }
    if (!libero) { this.svelto = false; this.agio = 0; return }
    const s = ms / 1000
    if (this.svelto) { // tre quarti di secondo di fatica e si torna al passo di prima, ogni volta più a lungo
      this.fatica = ms > p * (this.ogni + 0.6) || gpu > p * this.ogni * 0.85 ? this.fatica + s : Math.max(0, this.fatica - s * 0.5)
      if (this.fatica > 0.75) { this.svelto = false; this.agio = this.fatica = 0; this.dopo = t + this.attesa * 1000; this.attesa = Math.min(600, this.attesa * 3) }
    } else { this.agio = gpu > 0 && gpu < Math.max(p, 6.1) * 0.6 && t > this.dopo ? this.agio + s : 0; if (this.agio > 3) { this.svelto = true; this.fatica = 0 } }
  }
}
