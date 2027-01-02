// Una fila di gesti che aspetta i fatti, non l'orologio. Ogni gesto parte quando quello prima ha avuto il suo tempo minimo (dopo) e quello che aspetta è vero (se):
// la mano è arrivata, il bicchiere è sul legno, i due bicchieri si sono toccati. Se il fatto non arriva mai si va avanti lo stesso dopo `pazienza` secondi.
//   new Fila([{ dopo: 0.2, se: () => arrivata, fa: () => … }, …]) · passo(dt) → vero quando è finita · poi(gesti) cambia quello che resta
export class Fila {
  constructor(gesti = [], pazienza = 1.6) { this.pazienza = pazienza; this.poi(gesti) }
  /** Da adesso si fa questo: quello che restava si dimentica. */
  poi(gesti) { this.gesti = gesti; this.i = 0; this.t = 0; this.attesa = 0; return this }
  get finita() { return this.i >= this.gesti.length }
  passo(dt) {
    if (this.finita) return true; const g = this.gesti[this.i], G = this.gesti; this.t += dt; if (this.t < (g.dopo ?? 0)) return false
    if (g.se && !g.se() && (this.attesa += dt) < (g.pazienza ?? this.pazienza)) return false
    this.scaduta = !!g.se && this.attesa >= (g.pazienza ?? this.pazienza); this.i++; this.t = 0; this.attesa = 0; g.fa?.(); return G === this.gesti && this.finita // fa() può aver cambiato la fila
  }
}
