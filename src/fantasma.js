// Il fantasma delle gare: la tua discesa migliore, che riparte con te. Chi non ha ancora un record trova un rivale
// che scende al passo della prossima medaglia. I tracciati restano sul telefono, in una voce a parte della memoria.
import { limita } from './corpo.js'

const CHIAVE = 'spigolo-fantasmi', PASSO = 0.25
const deposito = () => { try { return globalThis.localStorage ?? null } catch { return null } }

/** Memoria dei tracciati: { nomeGara: { t, k: [x, z, rotta, spigolo, s…] in numeri interi } } */
export class Fantasmi {
  constructor(dove = deposito()) { this.dove = dove; try { const v = JSON.parse(dove?.getItem(CHIAVE)); this.v = v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch { this.v = {} } }
  leggi(nome) { const q = this.v[nome]; return q && q.t > 0 && Array.isArray(q.k) && q.k.length >= 10 && q.k.length % 5 === 0 && q.k.every(Number.isFinite) ? new Traccia(q) : null }
  scrivi(nome, traccia) { this.v[nome] = traccia; try { this.dove?.setItem(CHIAVE, JSON.stringify(this.v)) } catch { /* memoria piena: resta per questa volta */ } }
}

/** Registra la discesa: quattro istantanee al secondo bastano. */
export class Registro {
  constructor() { this.k = []; this.ogni = 0 }
  passo(dt, d, s) { if ((this.ogni -= dt) > 0) return; this.ogni += PASSO; this.scatta(d, s) }
  scatta(d, s) { if (this.k.length < 6000) this.k.push(Math.round(d.x * 10), Math.round(d.z * 10), Math.round(d.rotta * 100), Math.round(d.spigolo), Math.round(s * 10)) }
  /** L'ultima istantanea è sul traguardo, anche se dalla penultima è passato meno di un quarto di secondo. */
  fine(t, d, s, vero = t) { this.scatta(d, s); return { t: +t.toFixed(2), r: +vero.toFixed(2), k: this.k } } // r: il cronometro senza le penalità
}

/** Una discesa registrata da rivedere. */
export class Traccia {
  constructor({ t, r = t, k }) { this.t = t; this.k = k; this.n = k.length / 5; this.mio = true; this.coda = Math.max(0.01, Math.min(PASSO, r - (this.n - 2) * PASSO)) } // coda: quanto dura l'ultimo tratto
  a(t) {
    const ult = this.n - 2, u = limita(t > ult * PASSO ? ult + (t - ult * PASSO) / this.coda : t / PASSO, 0, this.n - 1), i = Math.min(this.n - 2, u | 0), f = u - i, k = this.k, q = (o) => k[i * 5 + o] + (k[i * 5 + 5 + o] - k[i * 5 + o]) * f
    const r = k[i * 5 + 2] / 100, e = k[i * 5 + 7] / 100 - r
    return { x: q(0) / 10, z: q(1) / 10, rotta: r + Math.atan2(Math.sin(e), Math.cos(e)) * f, spigolo: q(3), s: q(4) / 10, finito: t > this.t }
  }
  /** A che tempo passava da `s` metri. */
  tempo(s) { const k = this.k, v = s * 10; let i = 0; while (i < this.n - 1 && k[i * 5 + 4] < v) i++; if (!i) return 0; if (k[i * 5 + 4] < v) return this.t; const a = k[i * 5 - 1], b = k[i * 5 + 4]; return (i - 1) * PASSO + (b > a ? (v - a) / (b - a) : 0) * (i === this.n - 1 ? this.coda : PASSO) }
}

/** Il rivale: passa fra le porte e arriva in `t` secondi esatti. posto(s) → { x, z, tx, tz }; porte: [{ s, l }] */
export class Rivale {
  constructor({ t, lunga, posto, porte }) { Object.assign(this, { t, lunga, posto, porte }); this.av = Math.min(3.2, t / 4) } // i primi secondi prende velocità
  s(t) { const v = this.lunga / (this.t - this.av / 2); return t < this.av ? v * t * t / 2 / this.av : v * (t - this.av / 2) }
  l(s) { const P = this.porte; let i = 0; while (i < P.length && P[i].s < s) i++; const a = P[i - 1] ?? { s: 0, l: 0 }, b = P[i] ?? { s: this.lunga + 20, l: 0 }, u = limita((s - a.s) / (b.s - a.s || 1), 0, 1); return a.l + (b.l - a.l) * (0.5 - 0.5 * Math.cos(Math.PI * u)) }
  tempo(s) { const v = this.lunga / (this.t - this.av / 2), sa = v * this.av / 2; return s < sa ? Math.sqrt(2 * s * this.av / v) : s / v + this.av / 2 }
  a(t) {
    const s = Math.min(this.lunga + 6, this.s(t)), P = this.posto(s), l = this.l(s), k = 3, dl = (this.l(s + k) - this.l(s - k)) / (2 * k), curva = (this.l(s + k) + this.l(s - k) - 2 * l) / (k * k), v = this.lunga / this.t
    return { x: P.x + P.tz * l, z: P.z - P.tx * l, rotta: Math.atan2(P.tx, -P.tz) - Math.atan(dl), spigolo: limita(-Math.atan(v * v * curva / 9.81) * 74, -55, 55), s, finito: t > this.t }
  }
}

/** Lo sciatore in più sulla pista: è quello del maestro, che nel mondo aperto riposa. */
export class Ombra {
  constructor(scena, posa) { this.scena = scena; this.posa = posa; this.su = false }
  /** colore: { giacca, spalle, pantaloni, filo } */
  entra(chi, colore) { this.chi = chi; this.su = true; const G = this.scena.maestro; G.atleta?.colora?.(colore); this.scena.ap.scena.add(G.gruppo); G.gruppo.visible = true; this.passo(0, null) }
  passo(t, d) {
    if (!this.su) return
    const q = this.chi.a(t), G = this.scena.maestro
    G.gruppo.visible = !(q.finito || (d && Math.hypot(q.x - d.x, q.z - d.z) < 1.5)) // se vi passate attraverso, sparisce lui
    if (!G.gruppo.visible) return
    G.applica({ ...this.posa(q.spigolo), rotta: 0 }); G.colloca(q.x, q.z, this.scena.ap, q.rotta)
  }
  esci() { if (!this.su) return; this.su = false; this.chi = null; const G = this.scena.maestro; G.atleta?.colora?.(null); G.gruppo.visible = false; this.scena.s.add(G.gruppo) }
}
