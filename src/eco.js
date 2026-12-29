// Il posto attorno risponde: quattro riflessi dalle pareti vicine (il ritardo è la distanza vera, andata e ritorno), una coda corta fatta di
// quattro ritardi in anello (stanza, facciate, tronchi) e due ritorni lunghi dai versanti. Lo misura src/luoghi.js; qui c'è solo il suono.
// All'aperto, dove non risponde niente, si stacca e non costa.
const SUONO = 343, ANELLO = [0.0293, 0.0371, 0.0437, 0.0533]
const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/** Il browser ricalcola un filtro che si muove a ogni campione, 48.000 volte al secondo. A blocchi di 128 l'orecchio non se ne accorge e il lavoro scende di molto. */
export const aBlocchi = (f) => { for (const k of ['frequency', 'Q', 'gain', 'detune']) if (f[k]) f[k].automationRate = 'k-rate'; return f }

export class Eco {
  /** sorgente: da dove prende il suono; uscita: dove lo rimanda. */
  constructor(c, sorgente, uscita) {
    Object.assign(this, { c, sorgente, acceso: false, detto: new Map(), muta: 0 })
    const g = (v) => { const n = c.createGain(); n.gain.value = v; return n }, f = (tipo, hz) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = hz; n.Q.value = tipo === 'lowpass' ? -3 : 0; return aBlocchi(n) }, pan = (x) => { const n = c.createStereoPanner(); n.pan.value = x; return n }, r = (max, t) => { const n = c.createDelay(max); n.delayTime.value = t; return n }
    this.entra = f('highpass', 220); this.entra.channelCount = 1; this.entra.channelCountMode = 'explicit' // un canale: ogni riflesso ha già il suo lato, e il lavoro si dimezza
    // i bassi del vento non rimbalzano: impasterebbero e basta
    this.vicini = Array.from({ length: 4 }, () => { const d = r(0.3, 0.02), k = f('lowpass', 4000), v = g(0), p = pan(0); this.entra.connect(d).connect(k).connect(v).connect(p).connect(uscita); return { d, k, v, p } })
    this.lontani = Array.from({ length: 2 }, () => { const d = r(1.9, 0.6), k = f('lowpass', 1100), v = g(0), p = pan(0); this.entra.connect(d).connect(k).connect(v).connect(p).connect(uscita); return { d, k, v, p } })
    this.dose = g(0); this.entra.connect(this.dose); const lati = [pan(-0.8), pan(0.8)]; for (const p of lati) p.connect(uscita)
    this.coda = ANELLO.map((t, i) => { const d = r(0.1, t), k = f('lowpass', 3000), v = g(0); this.dose.connect(d); d.connect(k).connect(v); v.connect(lati[i % 2]); return { d, k, v, t } })
    this.coda.forEach((q, i) => q.v.connect(this.coda[(i + 1) % 4].d))
  }
  metti(p, x, k = 0.25) { const y = this.detto.get(p); if (y !== undefined && Math.abs(x - y) <= 0.03 * Math.max(Math.abs(y), 0.02)) return; this.detto.set(p, x); p.setTargetAtTime(x, this.c.currentTime, k) }
  /** vicini, lontani: [{ m, forza 0..1, lato -1..1, scuro Hz }]; coda 0..1, lunga in secondi, scuro in Hz. subito: si è cambiato posto di colpo. */
  posto({ vicini = [], lontani = [], coda = 0, lunga = 0.3, scuro = 3000 }, subito = false) {
    const t = this.c.currentTime, k = subito ? 0.02 : 0.25, vivo = coda > 0.01 || [...vicini, ...lontani].some((q) => q?.forza > 0.01)
    if (vivo) { this.muta = 0; if (!this.acceso) { this.acceso = true; this.sorgente.connect(this.entra) } } else if (!this.acceso) return
    else if (!this.muta) this.muta = t + 2; else if (t > this.muta) { this.acceso = false; this.muta = 0; this.sorgente.disconnect(this.entra); return }
    const riga = (L, q, max, s) => L.forEach((n, i) => { const o = q[i], v = o?.forza ?? 0; this.metti(n.v.gain, v, k); if (v > 0.005) { this.metti(n.d.delayTime, limita(2 * o.m / SUONO, 0.004, max), k); this.metti(n.p.pan, limita(o.lato ?? 0, -1, 1), k); this.metti(n.k.frequency, o.scuro ?? s, k) } })
    riga(this.vicini, vicini, 0.29, 4000); riga(this.lontani, lontani, 1.85, 1100)
    this.metti(this.dose.gain, coda, k); for (const q of this.coda) { this.metti(q.v.gain, 10 ** (-3 * q.t / Math.max(0.05, lunga)), k); this.metti(q.k.frequency, scuro, k) }
  }
}
