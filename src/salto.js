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

const fra = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/**
 * Lo stacco col tasto, come sugli sci veri: `carica` 0..1 quanto ti sei schiacciato, `tenuto` da quanti secondi.
 * Rende `su`, la spinta delle gambe in m/s, e `tiene` 0..1, quanta discesa riesci a cancellare staccandoti.
 * Da fermi con gli scarponi si salta poco; più si va e più gli sci, flettendo, ti ributtano su. Il resto lo fa il terreno: su un dosso si vola, in piano no.
 */
export function slancio(d, carica = 0, tenuto = 0) {
  const v = d.v ?? 0, via = fra(v, 1.5, 15), G = v * Math.abs(d.giro ?? 0) / 9.81, lamina = Math.min(0.8, Math.sqrt(1 + G * G) - 1)
  let su = 1.9 + 1.15 * carica + (0.45 + 0.55 * carica) * via + 1.1 * lamina * carica // chi molla una curva tirata riceve indietro quello che ha schiacciato
  su *= 1 - 0.16 * fra(tenuto, 0.8, 1.8) // le gambe sono molle: chi aspetta troppo perde lo slancio
  su *= 1 - 0.42 * Math.min(1, (d.affondo ?? 0) / 0.4) * (d.fresca ?? 0) // nella farina si spinge su una cosa che cede
  su *= 1 - 0.1 * (d.gelo ?? 0) - 0.3 * Math.min(1, d.sbando ?? 0) // di traverso o sul ghiaccio non c'è da appoggiarsi
  if (d.attrezzo === 'tavola') su *= 1 + 0.08 * carica // la coda della tavola fa da molla
  return { su, tiene: (0.1 + 0.2 * carica) * via }
}
