// Quando premi un tasto il corpo risponde sempre, anche se in quel momento il tasto non può fare niente: cerchi lo zaino ed è vuoto, chiami e non c'è nessuno, vuoi
// toglierti gli sci a tutta velocità. Sono cenni piccoli: partono dalla posa in cui si è (Canali di gesti-vivi.js), lasciano il posto a qualunque cosa vera e non vengono mai uguali.
// Si appoggia ai due agganci che il gioco chiama già: `d.vesti(p)` e, a piedi, alla posa di a-terra.js. Prova: node prove/risposte-corpo.mjs
import { Canali, direzioni, forma } from './gesti-vivi.js'
import { limita } from './corpo.js'

const misto = (a, b, k) => a + (b - a) * k, O = 0.1, peso = (v) => { const t = limita(v, 0, 1), f = (x) => (x < 2 * O ? x * x / (4 * O) : x - O); return (t < 0.5 ? f(t) : 1 - 2 * O - f(1 - t)) / (1 - 2 * O) } // tondo solo in fondo e in cima: chi si ferma a metà e oltrepassa di un poco non fa spigoli, e in mezzo il braccio non corre più del suo tempo
// i canali: per ogni braccio (0 sinistro, 1 destro) quattro angoli e quanto comanda, poi testa di lato, testa su, busto avanti, ginocchia
const PESO = 4, B = 5, GIRO = 10, SU = 11, BUSTO = 12, GIU = 13, N = 14
/** Da una direzione all'altra girando, non tagliando dritto: a metà strada il braccio non corre e non si accorcia. */
const gira = (a, b, w) => { const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1, c = limita((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb), -0.999, 1), t = Math.acos(c), s = Math.sin(t), x = s < 1e-4 ? 1 - w : Math.sin((1 - w) * t) / s, y = s < 1e-4 ? w : Math.sin(w * t) / s; const l = misto(la, lb, w); return a.map((v, i) => (v / la * x + b[i] / lb * y) * l) }
const BRACCIO = { resa: forma([0.72, 0.12, 0.3], [0.06, 0.98, 0.16]), chiama: forma([0.58, 0.02, 0.5], [0.14, 0.97, 0.2]), cenno: forma([0.72, -0.2, 0.42], [0.3, 0.92, 0.2]), cinghia: forma([0.42, -0.84, 0.34], [-0.56, 0.7, 0.44]), fianco: forma([0.42, -0.86, -0.28], [-0.24, -0.78, 0.56]), pianta: forma([0.62, -0.18, 0.76], [0.2, 0.34, 0.92]) }
const caso = Math.random, tra = (a, b) => a + (b - a) * caso()

export class Risposte {
  constructor() { this.azzera() }
  azzera() { this.K = new Canali(N); this.che = null; this.t = 0; this.tiene = false; this.mano = 1; this.L = [0, 1].map(() => ({ sopra: [0, 0, 0], sotto: [0, 0, 0] })) }
  /** Quanto comandano i cenni in questo istante, 0..1. */
  get vivo() { let m = 0; for (const i of [PESO, B + PESO]) m = Math.max(m, peso(this.K.p[i])); return m }
  va(i, x, T, fra = 0) { this.K.sgombra(i); this.K.dopo(i, x, T, fra) }
  braccio(l, nome, T, quanto = 1) {
    const q = BRACCIO[nome], k = l * B, fermo = this.K.p[k + PESO] < 0.002 && Math.abs(this.K.v[k + PESO]) < 0.05
    if (!fermo) T = Math.max(0.32, T * 1.35) // cambia idea a metà: la strada è più lunga
    for (let i = 0; i < 4; i++) { const x = q[i] + tra(-0.07, 0.07); if (fermo) { this.K.sgombra(k + i); this.K.mette(k + i, x) } else this.va(k + i, x, T, i > 1 ? 0.035 : 0) } // se il braccio era suo cambia solo il peso: la strada parte da dov'è
    this.va(k + PESO, quanto, T)
  }
  /** Il braccio torna al gioco: in fretta, ma più è in alto (o sta ancora salendo) più strada ha, e la mano non corre oltre quella di una persona. */
  scende(l, T) { const i = l * B + PESO, p = Math.max(0, this.K.p[i]), v = Math.abs(this.K.v[i]); this.va(i, 0, Math.max(T, 0.27 * p + 0.02 * v)) }
  /** Un tasto premuto. `mani`: quali braccia sono libere [sinistro, destro]. Torna vero se il corpo risponde. */
  premi(che, { mani = [true, true] } = {}) {
    const libere = [0, 1].filter((l) => mani[l]); if (this.tiene && this.che === che) return false
    const altra = libere.length > 1 ? (caso() < 0.3 ? this.mano : 1 - this.mano) : libere[0], l = altra ?? -1, s = l ? 1 : -1, T = che === 'parla' ? tra(0.25, 0.32) : tra(0.2, 0.27), K = this
    const gira = (gradi, su, ms = T) => { K.va(GIRO, gradi, ms); K.va(SU, su, ms) }; if (this.che === 'resa') this.scende(1 - l, 0.2); else if (this.che && l !== this.mano) this.scende(this.mano, 0.2)
    if (che === 'parla') { if (l < 0) gira(tra(-14, 14), 4); else { this.braccio(l, caso() < 0.65 ? 'chiama' : 'cenno', T); gira(s * tra(6, 20), tra(2, 7)); this.va(BUSTO, tra(-4, -1), T) } this.dura = tra(0.6, 0.85) }
    else if (che === 'resa') { for (const m of [0, 1]) if (mani[m]) this.braccio(m, 'resa', T * 1.25); gira(tra(-4, 4), tra(-3, 2)); this.va(BUSTO, -tra(2, 5), T); this.dura = 0.4 }
    else if (che === 'zaino') { if (l < 0) gira(tra(-20, 20), -10); else { this.braccio(l, caso() < 0.5 ? 'cinghia' : 'fianco', T); gira(s * tra(14, 26), -tra(10, 18)) } this.dura = tra(0.35, 0.5) }
    else if (che === 'attacchi') { gira(tra(-14, 14), -tra(26, 36)); this.va(BUSTO, tra(13, 19), T); this.va(GIU, tra(13, 19), T); this.dura = tra(0.28, 0.42) }
    else if (che === 'pianta') { if (l < 0) return false; this.braccio(l, 'pianta', 0.16, 0.85); this.va(GIU, tra(9, 13), 0.15); this.va(BUSTO, tra(4, 7), 0.16); gira(s * tra(2, 7), 0, 0.16); this.dura = 0.17 }
    else if (che === 'molla') { this.va(GIU, tra(20, 27), 0.17); this.va(BUSTO, tra(5, 9), 0.17); this.dura = 0.17 }
    else if (che === 'si') { const a = tra(8, 12); this.va(SU, -a, 0.15); this.K.dopo(SU, a * 0.25, 0.16, 0.15); this.K.dopo(SU, -a * 0.6, 0.15, 0.31); this.dura = 0.42 }
    else if (che === 'no') { const a = tra(11, 16) * (caso() < 0.5 ? -1 : 1); this.va(GIRO, a, 0.15); this.K.dopo(GIRO, -a, 0.22, 0.15); this.K.dopo(GIRO, a * 0.5, 0.18, 0.37); this.dura = 0.5 }
    else return false
    if (l >= 0) this.mano = l; this.che = che; this.t = 0; this.tiene = true; this.giu = true; return true
  }
  /** Lasciato: chi chiama tiene su la mano finché tieni giù, gli altri finiscono da soli. */
  lascia(che) { if (this.che === che) this.giu = false }
  /** Arriva una cosa vera: le braccia tornano subito a lei, da dove sono. */
  via(T = 0.21) { if (!this.che) return; this.che = null; this.tiene = false; for (const i of [GIRO, SU, BUSTO, GIU]) this.va(i, 0, T); for (const l of [0, 1]) this.scende(l, T) }
  passo(dt) {
    if (this.che) { this.t += dt; if (this.t > this.dura && !(this.giu && (this.che === 'resa' || (this.che === 'parla' && this.t < 3)))) this.via(tra(0.26, 0.36)); else if (this.che === 'parla' && this.t > 0.24) { const k = this.mano * B + 2; if (this.K.modo[k] !== 1) this.va(k, this.K.p[k] + (this.onda = -(this.onda ?? 1)) * tra(0.26, 0.4), tra(0.17, 0.22)) } } // la mano che va di qua e di là
    this.K.passo(Math.min(dt, 0.1)); const p = this.K.p; for (const l of [0, 1]) { const k = l * B; if (p[k + PESO] > 0) direzioni(p[k], p[k + 1], p[k + 2], p[k + 3], this.L[l].sopra, this.L[l].sotto) }
  }
  /** Con gli sci o la tavola ai piedi: sopra la posa già pronta. */
  vesti(p, d) {
    const q = this.K.p; if (d.caduta) return; p.testaG = (p.testaG ?? 0) + q[GIRO]; p.testaS = (p.testaS ?? 0) + q[SU]; p.bustoAvanti = (p.bustoAvanti ?? 27) + q[BUSTO]; if (d.piedi) return
    for (const l of [0, 1]) { const w = peso(q[l * B + PESO]); if (w < 1e-6 || !p.braccia) continue; const n = l ? 'D' : 'S', s = l ? 1 : -1, M = this.L[l], Q = { ...p.braccia }
      for (const k of ['sopra', 'sotto']) Q[k + n] = gira(Q[k + n], [s * M[k][0], M[k][1], M[k][2]], w)
      p.braccia = Q; if (d.attrezzo === 'tavola') { const A = p.appeso ? [...p.appeso] : [0, 0]; A[l] = Math.max(A[l], w); p.appeso = A } } // in tavola dice quanto il braccio è suo: tavola-scena.js
  }
  /** A piedi: le mani nello spazio, attorno alla spalla. F è la figura di posa-piedi.js. */
  inPiedi(F) {
    const q = this.K.p; F.te[0] += q[SU]; F.te[1] += q[GIRO] * 0.9; F.a[1] -= q[GIU] * 0.004
    for (const l of [0, 1]) { const w = peso(q[l * B + PESO]); if (w < 1e-6) continue; const s = l ? 1 : -1, { sopra: a, sotto: b } = this.L[l], S = [F.a[0] + s * 0.18, F.a[1] + 0.46, F.a[2] ?? 0]
      const v = [s * (a[0] * 0.28 + b[0] * 0.25), a[1] * 0.28 + b[1] * 0.25, -(a[2] * 0.28 + b[2] * 0.25)]; for (let j = 0; j < 3; j++) { F.m[l][j] = misto(F.m[l][j], S[j] + v[j], w); F.g[l][j] = misto(F.g[l][j], [s * a[0], a[1] - 0.3, -a[2]][j], w) } }
  }
}
