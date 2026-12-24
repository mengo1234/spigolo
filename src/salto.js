// Riconosce il salto vero: tutti e due i piedi che lasciano il pavimento.
// Il livello del pavimento segue piano i tuoi spostamenti, così fare un passo non conta.
export class Salto {
  constructor(d) { this.lunga = (d.gambaS + d.gambaD) / 2; this.base = null; this.aria = false }
  /** piedi: quote delle due caviglie e del bacino nell'immagine (su = positivo); t in ms. Restituisce 'stacco', 'atterra' o null. */
  passo({ yS, yD, anche }, t) {
    const L = this.lunga
    if (!this.base) { this.base = { s: yS, d: yD }; this.prima = { anche, t }; return null }
    const dt = Math.min(0.2, Math.max(0.008, (t - this.prima.t) / 1000)), vAnche = (anche - this.prima.anche) / L / dt; this.prima = { anche, t }
    const su = Math.min(yS - this.base.s, yD - this.base.d) / L
    if (!this.aria) {
      if (su > 0.085 && vAnche > 0.35) { this.aria = true; this.da = t; this.cima = su; return 'stacco' }
      if (su < 0.05) { const k = 1 - Math.exp(-dt / 0.5); this.base.s += (yS - this.base.s) * k; this.base.d += (yD - this.base.d) * k }
      return null
    }
    this.cima = Math.max(this.cima, su)
    if (su < 0.035 || t - this.da > 1100) { this.aria = false; this.durata = (t - this.da) / 1000; if (this.durata >= 1.1) this.base = { s: yS, d: yD }; return 'atterra' }
    return null
  }
}
