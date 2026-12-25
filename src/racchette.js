// La racchettata: le mani che scendono e vanno indietro insieme, in fretta. Serve a farla vedere bene sullo
// sciatore e a dare una piccola spinta. Nessun filtro che ritardi: reagisce nello stesso fotogramma.
import { limita } from './corpo.js'

export class Racchette {
  constructor() { this.forza = 0; this.moto = 0; this.pronto = true; this.b = [null, null] }

  /** braccia: le direzioni misurate (x, y, avanti). Restituisce true nel momento in cui parte una spinta. */
  passo(braccia, dt) {
    this.forza = Math.max(0, this.forza - dt * 1.6)
    this.moto = Math.max(0, this.moto - dt * 1.4)
    if (!braccia) return false
    let scese = 0, tornate = 0
    for (const [i, l] of ['S', 'D'].entries()) {
      const a = braccia['sopra' + l], c = braccia['sotto' + l]
      // dove sta la mano rispetto alla spalla, in metri: avanti e in alto
      const f = a[2] * 0.29 + c[2] * 0.26, q = a[1] * 0.29 + c[1] * 0.26 + 0.7 * f
      const B = (this.b[i] ??= { q, picco: q, f, fondo: q, rif: q })
      B.rif += (q - B.rif) * Math.min(1, dt * 4)
      this.moto = Math.max(this.moto, limita((Math.abs(q - B.rif) - 0.07) / 0.14, 0, 1))
      if (q >= B.picco) { B.picco = q; B.f = f } else B.picco = Math.max(q, B.picco - dt * 0.3) // chi scende piano non spinge
      B.fondo = Math.min(B.fondo, q); B.ora = q
      if (q < -0.28 && B.picco - q > 0.3 && B.f - f > 0.12) scese++
      if (q - B.fondo > 0.2) tornate++
    }
    if (!this.pronto) { if (tornate === 2) { this.pronto = true; for (const B of this.b) B.picco = B.fondo = B.ora } return false }
    if (scese < 2) return false
    this.pronto = false; this.forza = 1
    for (const B of this.b) B.fondo = B.ora // si riarma quando le mani tornano su
    return true
  }
}
