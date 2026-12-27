// Quello che senti nelle mani: un solo posto mescola la neve sotto gli sci, la lamina, le botte, i pugni e gli spari, e lo dà al joystick
// o al telefono. Due motori: il grosso a sinistra è il corpo (tonfi, neve fonda), il piccolo a destra è la grana (lamina, ghiaccio, scatti).
// In aria non si sente niente: è quel silenzio che fa sentire l'atterraggio.
import { limita } from './corpo.js'

export const FORZE = { forte: ['Forte', 1], leggera: ['Leggera', 0.5], spenta: ['Spenta', 0] }
const PASSO = 0.05 // ogni quanto si aggiorna il motore: più fitto il browser perde colpi, più rado si sente a scalini
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Cosa si sente nelle mani mentre si scia, [grosso, piccolo] 0..1. `caso` 0..1 è la grana di questo istante. */
export function neveNelleMani(d, caso = 0.5) {
  if (!d || d.aria || d.caduta || d.piedi || d.mezzo || d.v < 1) return [0, 0]
  const v = limita(d.v / 22, 0, 1.1), gelo = d.gelo ?? 0, fresca = d.fresca ?? 0, sbando = Math.min(1, d.sbando ?? 0), lama = liscio(14, 50, Math.abs(d.spigolo ?? 0)), grana = 0.6 + 0.8 * caso
  const fondo = 0.045 * v * v * (1 - fresca) * (1 + 1.4 * gelo) + limita((d.scossoni ?? 0) * 1.1, 0, 0.3) // la pista che scorre, le gobbe
  const taglia = 0.13 * lama * v * (1 - sbando) * (1 - 0.7 * fresca), gratta = sbando * liscio(3, 12, d.v) // in conduzione un filo continuo; di traverso raschia
  return [limita(0.10 * fresca * v + 0.5 * fondo + 0.24 * gratta * (0.5 + 0.5 * caso) + 0.05 * lama * v, 0, 1), limita(fondo * grana + taglia + 0.42 * gratta * grana * (1 + 0.5 * gelo) * (1 - 0.5 * fresca), 0, 1)]
}
/** Tenersi una botta: scende presto, con la coda per quelle grosse. */
const resta = (q) => (q.t < q.dura ? (1 - q.t / q.dura) ** 0.7 : 0)

export class Tremito {
  /** pad(): il joystick di adesso; tipo(): 'tocco' | 'tasti' | 'xbox' | 'ps'. */
  constructor({ pad, tipo }) { this.pad = pad; this.tipo = tipo; this.forza = 1; this.azzera() }
  azzera() { this.L = []; this.fondo = [0, 0]; this.dopo = 0; this.zitto = true }
  /** Una botta: grosso e piccolo 0..1, ms, e quanto nei grilletti [sinistro, destro] per i pad che li hanno. */
  colpo(grosso, piccolo, ms, grilletti = null) {
    if (!this.forza) return; const t = this.tipo()
    if (t === 'tocco') { const n = Math.min(90, ms * 0.35 * Math.max(grosso, piccolo * 0.6) * this.forza) | 0; if (n > 5) navigator.vibrate?.(n); return }
    if (t === 'tasti') return; this.L.push({ g: grosso, p: piccolo, dura: ms / 1000, t: 0 }); if (this.L.length > 6) this.L.shift(); this.dopo = 0
    if (grilletti && this.haGrilletti()) this.suona('trigger-rumble', { duration: Math.min(ms, 140), startDelay: 0, strongMagnitude: limita(grosso * this.forza, 0, 1), weakMagnitude: limita(piccolo * this.forza, 0, 1), leftTrigger: grilletti[0] * this.forza, rightTrigger: grilletti[1] * this.forza })
  }
  haGrilletti() { return !!this.pad()?.vibrationActuator?.effects?.includes?.('trigger-rumble') }
  suona(che, dati) { this.pad()?.vibrationActuator?.playEffect?.(che, dati)?.catch?.(() => {}) }
  /** Il fondo continuo di questo fotogramma. */
  continuo(g, p) { this.fondo[0] = g; this.fondo[1] = p }
  passo(dt) {
    for (const q of this.L) q.t += dt; if (this.L.length) this.L = this.L.filter((q) => q.t < q.dura)
    const t = this.tipo(); if (t === 'tocco' || t === 'tasti') { this.fondo[0] = this.fondo[1] = 0; return }
    if ((this.dopo -= dt) > 0) return; this.dopo = PASSO
    let [g, p] = this.fondo; for (const q of this.L) { const k = resta(q); g = Math.max(g, q.g * k); p = Math.max(p, q.p * k) } g = limita(g * this.forza, 0, 1); p = limita(p * this.forza, 0, 1)
    if (g < 0.012 && p < 0.012) { if (!this.zitto) { this.zitto = true; this.pad()?.vibrationActuator?.reset?.()?.catch?.(() => {}) } return }
    this.zitto = false; this.ultimo = [g, p]; this.suona('dual-rumble', { duration: PASSO * 1000 + 45, startDelay: 0, strongMagnitude: g, weakMagnitude: p }) // si accavalla al prossimo: nessun buco
  }
}
