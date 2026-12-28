// La racchettata: le mani che scendono e vanno indietro insieme, in fretta. Serve a farla vedere bene sullo
// sciatore e a dare una piccola spinta. Nessun filtro che ritardi: reagisce nello stesso fotogramma.
import { limita } from './corpo.js'

/** Dove sono le braccia nella racchettata col tasto, u da 0 a 1: quanto comandano loro, e quanto sono indietro (0 = puntali piantati davanti, 1 = mani dietro i fianchi). */
export function remata(u) {
  if (!u) return null; const l = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
  return { quanto: l(0, 0.16, u) * (1 - l(0.78, 1, u)), dietro: l(0.22, 0.58, u) }
}

/** Il passo pattinato sotto i bastoni: a ogni colpo spinge una gamba sola, la volta dopo l'altra. Torna la fase delle gambe (anima.js), che al colpo seguente riprende da dove questo finisce. */
export const fasePasso = (passi, u) => Math.PI * (passi + u - 0.13)
/** Quanto si pattina mentre si spinge: da fermi fino a quando si va già forte, e non giù per il ripido (lì bastano le braccia). giu: la pendenza davanti, tangente. */
export const pattinaA = (v, giu) => (1 - limita((v - 7.5) / 2.5, 0, 1)) * (1 - limita((giu - 0.1) / 0.12, 0, 1))

/** Quanto dura una racchettata, in secondi: con calma e al massimo. */
const COLPO = 0.78, SVELTO = 0.42
export const durata = (ritmo) => COLPO - (COLPO - SVELTO) * ritmo
/** Il tasto battuto: più in fretta lo batti, più in fretta vanno le braccia, fino a un massimo. `k` 0..1 è il ritmo, `vivo` 0..1 dice che stai battendo adesso. */
export class Battuta {
  constructor() { this.k = this.vivo = 0; this.dal = 9 }
  /** Torna true quando c'è da dare un colpo. */
  passo(dt, premuto, tenuto) {
    this.dal += dt; if (this.dal > 0.45) this.k = Math.max(0, this.k - dt * 1.6); this.vivo = tenuto || this.dal < 0.5 ? 1 : Math.max(0, this.vivo - dt * 3)
    if (!premuto) return false; const q = limita((0.72 - this.dal) / 0.54, 0, 1); this.k += (q - this.k) * (q > this.k ? 0.6 : 0.4); this.dal = 0; this.vivo = 1; return true
  }
}

export class Racchette {
  constructor() { this.forza = 0; this.moto = 0; this.pronto = true; this.b = [null, null]; this.rema = 0; this.ritmo = 0; this.coda = false; this.passi = 0 }

  /** La racchettata col tasto (levette, tastiera): le braccia vanno avanti, puntano e tirano. Tornando true dal passo la spinta parte quando i puntali mordono. */
  batti(ritmo = 0) { this.ritmo = ritmo; if (this.rema) return false; this.rema = 1e-4; this.passi++; this.dato = false; this.coda = false; return true }
  /** Come batti, ma se il colpo di prima non è finito questo parte subito dopo: nessuna pressione va persa, e non se ne accumulano. */
  accoda(ritmo) { if (!this.batti(ritmo)) this.coda = true }

  /** braccia: le direzioni misurate (x, y, avanti). Restituisce true nel momento in cui parte una spinta. */
  passo(braccia, dt) {
    this.forza = Math.max(0, this.forza - dt * 1.6)
    this.moto = Math.max(0, this.moto - dt * 1.4)
    if (this.rema) { this.rema += dt / durata(this.ritmo); if (this.rema >= 1) { this.rema = 0; if (this.coda) this.batti(this.ritmo) } else if (this.rema > 0.24 && !this.dato) { this.dato = true; this.forza = 1; return true } }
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
