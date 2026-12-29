// I suoni dell'azione, campioni e sintesi: lo schiocco, il tuono in petto e la valle che risponde; botti, urla, sirena, motori.
import { vivo } from './vivo.js'
import { fila } from './scoppi.js'
const VOCI = {
  caccia: { schiocco: 0.95, petto: 0.9, f: 68, coda: 0.55, eco: 1 }, doppietta: { schiocco: 0.8, petto: 1.15, f: 52, coda: 0.75, eco: 0.95 },
  biathlon: { schiocco: 0.62, petto: 0.28, f: 120, coda: 0.16, eco: 0.45 }, pistola: { schiocco: 0.8, petto: 0.5, f: 92, coda: 0.24, eco: 0.6 }, botto: { schiocco: 0.75, petto: 1.7, f: 36, coda: 1.5, eco: 1.2 },
}
export class SuoniAzione {
  constructor(suono) { this.s = suono }
  get c() { return this.s?.c }
  rumore() { if (!this.b) { const c = this.c, n = c.sampleRate * 2; this.b = c.createBuffer(1, n, c.sampleRate); const d = this.b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1 } return this.b }
  /** Un soffio di rumore. */
  soffio(f0, f1, dur, vol, { tipo = 'lowpass', q = 0.7, quando = 0, attacco = 0.002, pan = 0 } = {}) {
    if (!this.c || vol < 0.002) return; const c = this.c, t = c.currentTime + quando, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.rumore(); s.loop = true; k.type = tipo; k.Q.value = q; p.pan.value = pan
    k.frequency.setValueAtTime(f0, t); k.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); s.connect(k).connect(g).connect(p).connect(this.s.g); s.start(t, Math.random()); s.stop(t + dur + 0.05)
  }
  tono(f0, f1, dur, vol, { tipo = 'sine', quando = 0, pan = 0, attacco = 0.004, vibra = 0 } = {}) {
    if (!this.c || vol < 0.002) return; const c = this.c, t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = tipo; p.pan.value = pan; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur)
    if (vibra) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = 7 + Math.random() * 4; m.gain.value = f0 * vibra; l.connect(m).connect(o.frequency); l.start(t); l.stop(t + dur) }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); o.connect(g).connect(p).connect(this.s.g); o.start(t); o.stop(t + dur + 0.05)
  }
  /** Uno sparo a `d` metri: da lontano arriva tardi, senza lo schiocco, solo il tuono. Poi risponde la valle. */
  sparo(id, d = 0, pan = 0) {
    const V = VOCI[id] ?? VOCI.caccia, l = 0.72 / (1 + d / 28), quando = Math.min(1.2, d / 340), r = 0.93 + 0.14 * Math.random(), k = 0.92 + 0.16 * Math.random() // due colpi uguali non esistono
    this.soffio(9000 * r, 1400, 0.055, V.schiocco * l * l * k, { tipo: 'highpass', quando, pan, attacco: 0.0008 }); this.soffio(5200 * r, 300, 0.17 + V.coda * 0.22, V.schiocco * l, { quando, pan }); this.soffio(700 * r, 60, V.coda, V.petto * 0.8 * l * k, { quando: quando + 0.008, pan }); this.tono(V.f * 2.2 * r, V.f * 0.6, 0.16 + V.coda * 0.3, V.petto * 0.6 * l, { quando, pan })
    this.risponde(V, l, quando, pan)
  }
  /** I versanti rimandano il colpo uno dopo l'altro: ogni ritorno è più tardo, più scuro, più largo, da un'altra parte. In fondo resta un rotolio. */
  risponde(V, l, quando, pan) {
    const E = V.eco * Math.sqrt(l) * Math.min(1, l * 25); let t = quando + 0.17 + 0.1 * Math.random(), lato = Math.random() < 0.5 ? -1 : 1
    for (let i = 0; i < 7; i++) { const u = i / 6, v = E * 0.42 * (1 - 0.8 * u) * (0.65 + 0.7 * Math.random()); this.soffio(2300 * (1 - u) ** 1.6 + 340, 150, 0.28 + 0.75 * u, v, { quando: t, attacco: 0.012 + 0.13 * u, pan: Math.max(-1, Math.min(1, pan * 0.3 + lato * (0.35 + 0.55 * Math.random()))) }); lato = -lato; t += 0.16 + 0.34 * Math.random() + 0.14 * u }
    this.soffio(420, 90, 2.6 + 1.2 * V.eco, E * 0.2, { quando: quando + 0.35, attacco: 0.5 })
  }
  neve() { this.soffio(260, 1300, 0.16, 0.7, { tipo: 'bandpass', q: 1.1 }); this.tono(190, 60, 0.2, 0.45) }
  vuoto() { this.soffio(4200, 2600, 0.03, 0.3, { tipo: 'bandpass', q: 5 }) }
  ricarica(id) { const p = id === 'doppietta' ? [[0, 1700], [0.3, 900], [0.42, 950], [0.85, 2100]] : [[0.12, 2500], [0.24, 1500], [0.42, 1700], [0.55, 2900]]; for (const [t, f] of p) this.soffio(f, f * 0.7, 0.045, 0.24, { tipo: 'bandpass', q: 4, quando: t }) }
  bossolo() { for (let i = 0; i < 3; i++) this.tono(3400 - i * 260, 3100, 0.09, 0.03 / (i + 1), { quando: 0.42 + i * 0.09, tipo: 'triangle' }) }
  colpito(l = 1) { this.soffio(900, 120, 0.13, 0.55 * l); this.tono(120, 60, 0.12, 0.3 * l) }
  legno(l = 1) { this.soffio(1800, 500, 0.09, 0.4 * l, { tipo: 'bandpass', q: 2.2 }) }
  sibilo(pan) { this.soffio(5200, 1300, 0.16, 0.25, { tipo: 'bandpass', q: 7, pan }) }
  /** Un urlo inventato: due corde con le formanti che scendono. */
  urlo(d = 5, pan = 0, acuto = Math.random()) {
    if (this.s?.effetti?.urlo(d, pan, acuto)) return
    if (!this.c) return; const l = 0.17 / (1 + d / 16), f = 300 + 420 * acuto, dur = 0.5 + Math.random() * 0.7, c = this.c, t = c.currentTime + Math.min(0.3, d / 340), o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), v = c.createOscillator(), vm = c.createGain(); if (l < 0.012) return
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + 0.09); o.frequency.linearRampToValueAtTime(f * 0.85, t + dur); v.frequency.value = 6 + Math.random() * 5; vm.gain.value = f * 0.035; v.connect(vm).connect(o.frequency); p.pan.value = pan
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(l, t + 0.05); g.gain.setValueAtTime(l, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); for (const [F, k] of [[850 + 250 * acuto, 1], [1500 + 700 * acuto, 0.7], [3000, 0.3]]) { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = 6; q.gain.value = k * 2.4; o.connect(b).connect(q).connect(g) }
    g.connect(p).connect(this.s.g); for (const q of [o, v]) { q.start(t); q.stop(t + dur + 0.05) }
  }
  lamento(d = 4) { this.tono(210 + Math.random() * 60, 150, 0.7, 0.07 / (1 + d / 8), { tipo: 'sawtooth', attacco: 0.15, vibra: 0.02 }) }
  botto(d = 0) { this.sparo('botto', d); this.soffio(3000, 200, 1.4, 0.35 / (1 + d / 30), { quando: 0.12 + d / 340, attacco: 0.15 }) } // e la neve che ricade
  scoppietta(d = 0) { for (let i = 0; i < 7; i++) this.soffio(6000, 1200, 0.06, 0.2 / (1 + d / 40), { quando: Math.random() * 0.5, tipo: 'bandpass' }) }
  fischietto() { for (const q of [0, 0.22]) this.tono(2650, 2750, 0.17, 0.12, { tipo: 'square', quando: q, vibra: 0.03 }) }
  manette() { vivo.manda('manette'); for (const q of [0, 0.06, 0.12, 0.5, 0.56]) this.soffio(3800, 3000, 0.03, 0.3, { tipo: 'bandpass', q: 7, quando: q }) }
  radio() { this.soffio(1800, 1500, 0.35, 0.05, { tipo: 'bandpass', q: 3 }); this.tono(1250, 1250, 0.07, 0.04, { quando: 0.36 }) }
  /** Motori e sirena che restano: volumi 0–1. */
  fondo(sirena, moto, eli) {
    if (!this.c || (!this.f && !(sirena || moto || eli))) return; const c = this.c, t = c.currentTime
    if (!this.f) {
      const v = (tipo, f, F, q = 1) => { const o = c.createOscillator(), k = c.createBiquadFilter(), g = c.createGain(); o.type = tipo; o.frequency.value = f; k.type = 'lowpass'; k.frequency.value = F; k.Q.value = q; g.gain.value = 0; o.connect(k).connect(g).connect(this.s.g); o.start(); return { o, k, g } }, S = v('triangle', 392, 1800), motore = (tipo, F) => { const k = c.createBiquadFilter(), g = c.createGain(); k.type = 'lowpass'; k.frequency.value = F; g.gain.value = 0; k.connect(g).connect(this.s.g); return { o: fila(c, tipo, k), k, g } }, Mt = motore('slitta', 900), E = motore('pale', 700), l = c.createOscillator(), a = c.createGain(), s = c.createBufferSource(), k = c.createBiquadFilter(), n = c.createGain(), b = c.createOscillator(), h = c.createGain()
      l.type = 'square'; l.frequency.value = 0.85; a.gain.value = 58; l.connect(a).connect(S.o.frequency); l.start(); s.buffer = this.rumore(); s.loop = true; k.type = 'lowpass'; k.frequency.value = 480; n.gain.value = 0; b.frequency.value = 13; h.gain.value = 0; b.connect(h).connect(n.gain); s.connect(k).connect(n).connect(this.s.g); s.start(); b.start(); this.f = { S, Mt, E, n, h }
    }
    const { S, Mt, E, n, h } = this.f, vai = (p, x, k = 0.15) => p.setTargetAtTime(x, t, k); vai(S.g.gain, sirena * 0.05); vai(Mt.g.gain, moto * 0.34); Mt.o.giri(62 + 70 * moto, 0.15); vai(Mt.k.frequency, 400 + 1900 * moto); vai(E.g.gain, eli * 0.27); vai(E.k.frequency, 220 + 1500 * eli); vai(n.gain, eli * 0.07); vai(h.gain, eli * 0.06)
  }
  /** Dopo un botto vicino le orecchie fischiano e il mondo arriva ovattato. */
  ovatta(k) {
    const s = this.s, c = this.c; if (!c || !s.fine) return; if (!this.o) { this.o = c.createBiquadFilter(); this.o.type = 'lowpass'; this.o.frequency.value = 20000; const g = s.insieme ?? s.g; g.disconnect(); g.connect(this.o); this.o.connect(s.fine) }
    const t = c.currentTime, f = this.o.frequency; f.cancelScheduledValues(t); f.setValueAtTime(420 + 2500 * (1 - k), t); f.exponentialRampToValueAtTime(20000, t + 1 + 2.6 * k); this.tono(3900, 3850, 1.6 + 1.6 * k, 0.05 * k, { attacco: 0.1 })
  }
}
