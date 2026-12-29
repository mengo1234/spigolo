import { ruggisci } from './ruggito.js'
import { pallaAddosso } from './palla-suoni.js'
// I suoni di pedane, cubi e percorsi: tutti fatti al momento con rumore e oscillatori, nessun campione.
export class SuoniGioco {
  constructor(suono) { this.s = suono }
  get c() { return this.s.c }
  rumore() { if (!this.b) { const c = this.c, n = c.sampleRate * 2; this.b = c.createBuffer(1, n, c.sampleRate); const d = this.b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1 } return this.b }
  /** Un soffio di rumore filtrato che scivola da una frequenza all'altra. */
  soffio(f0, f1, dur, vol, { tipo = 'bandpass', q = 1.2, quando = 0, attacco = 0.03 } = {}) {
    if (!this.c) return; const c = this.c, t = c.currentTime + quando, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rumore(); s.loop = true; k.type = tipo; k.Q.value = q
    k.frequency.setValueAtTime(f0, t); k.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(k).connect(g).connect(this.s.g); s.start(t, Math.random()); s.stop(t + dur + 0.05)
  }
  scivola(f0, f1, dur, vol, tipo = 'triangle', quando = 0) { if (!this.c) return; const c = this.c, t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(this.s.g); o.start(t); o.stop(t + dur + 0.05) }
  pedana() { this.soffio(320, 3400, 0.95, 0.42, { q: 0.9 }); this.scivola(110, 440, 0.7, 0.11); this.scivola(165, 660, 0.7, 0.07, 'sine', 0.05) }
  cubo() { this.soffio(5200, 2600, 0.22, 0.2, { q: 2 }); [1319, 1760, 2217, 2960].forEach((f, i) => this.s.nota(f, 0.22, 0.075, i * 0.05)) }
  lancio() { this.soffio(700, 2400, 0.22, 0.32, { q: 1.4, attacco: 0.05 }) }
  splat() { this.soffio(1500, 260, 0.24, 0.6, { tipo: 'lowpass', q: 0.6, attacco: 0.004 }); this.s.nota(140, 0.12, 0.2) }
  /** Una palla di neve ha preso qualcuno. dove: 'giacca', 'casco' o 'viso'; vicino 0…1; forza 0,35…1,3; mio: ha preso te. */
  pallaAddosso(dove, vicino, forza, mio) { pallaAddosso(this.s, dove, vicino, forza, mio) }
  sorso() { [0, 0.16, 0.32].forEach((q) => this.scivola(240, 420, 0.11, 0.13, 'sine', q)); [523, 659, 784].forEach((f, i) => this.s.nota(f, 0.3, 0.08, 0.5 + i * 0.06)) }
  ruggito() { ruggisci(this.s) }
  segreto() { [392, 523, 622, 784, 1047].forEach((f, i) => { this.s.nota(f, 0.5, 0.085, i * 0.09); this.s.nota(f * 2.01, 0.3, 0.025, i * 0.09 + 0.02) }) }
  premio() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.s.nota(f, 0.34, 0.11, i * 0.085)); this.soffio(6000, 9000, 0.8, 0.05, { q: 3, quando: 0.35 }) }
  crepa() { this.soffio(2600, 160, 0.5, 0.75, { tipo: 'lowpass', attacco: 0.004 }); this.s.nota(52, 1.1, 0.4, 0.02) }
  /** Il tonfo sordo dello strato debole che cede sotto la placca. */
  tonfo() { this.scivola(72, 31, 0.95, 0.62, 'sine'); this.soffio(210, 60, 0.8, 0.7, { tipo: 'lowpass', attacco: 0.01 }); this.soffio(1700, 500, 0.6, 0.12, { quando: 0.1 }) }
  /** L'airbag: lo scoppio della bombola e l'aria che riempie i cuscini. */
  airbag() { this.soffio(5200, 1500, 0.16, 0.6, { q: 0.7, attacco: 0.003 }); this.soffio(2600, 420, 1.1, 0.42, { q: 0.8, quando: 0.08 }); this.s.nota(66, 0.3, 0.3) }
  /** Il respiro sotto la neve: vicino all'orecchio, senza alti. */
  fiato(k = 0.5) { this.soffio(420, 760, 0.7, 0.1 + 0.12 * k, { q: 0.7, attacco: 0.25 }); this.soffio(620, 260, 0.95, 0.09 + 0.12 * k, { tipo: 'lowpass', quando: 0.95, attacco: 0.12 }); this.scivola(62, 40, 0.13, 0.26, 'sine'); this.scivola(56, 38, 0.15, 0.18, 'sine', 0.24) }
  pala(k = 0.6) { this.soffio(500 + 1500 * k, 220, 0.3, 0.1 + 0.3 * k, { tipo: 'lowpass', attacco: 0.02 }) }
  sondata(vuota) { this.soffio(900, 300, 0.35, 0.14, { tipo: 'lowpass' }); if (!vuota) this.s.nota(104, 0.2, 0.3, 0.05) }
  bip(f) { this.s.nota(f, 0.07, 0.085) }
  graffio() { this.soffio(3000, 1700, 0.26, 0.24, { q: 1.5 }) }
  neve() { this.soffio(900, 300, 0.6, 0.3, { tipo: 'lowpass' }) }
  goccia() { this.s.nota(1500 + Math.random() * 900, 0.3, 0.035); this.s.nota(1100 + Math.random() * 500, 0.4, 0.02, 0.16) }
  /** Il rombo continuo della valanga, 0–1. */
  rombo(k) {
    if (!this.c || (!k && !this.r)) return; const c = this.c
    if (!this.r) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rumore(); s.loop = true; s.playbackRate.value = 0.35; f.type = 'lowpass'; f.frequency.value = 150; f.Q.value = 0.9; g.gain.value = 0; s.connect(f).connect(g).connect(this.s.g); s.start(); this.r = { f, g } }
    this.r.g.gain.setTargetAtTime(k * 0.95, c.currentTime, 0.18); this.r.f.frequency.setTargetAtTime(90 + 260 * k, c.currentTime, 0.2)
  }
}
