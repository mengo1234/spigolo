import { EffettiNeve } from './effetti-neve.js'
import { VENTO } from './vento.js'
import { canaleMusica } from './incisioni.js'
// Vento, sci sulla neve e segnali, con un banco di effetti e strati generati al volo.
// La neve ha quattro voci: il fruscio di chi scivola, il sibilo della lamina che incide, il gracchiare di chi
// derapa o frena, il tonfo ovattato della neve fresca. Il vento sale con la velocità e va a raffiche.
export class Suono {
  avvia() {
    if (this.c) return this.c.resume()
    const c = this.c = new AudioContext(), R = c.sampleRate, n = R * 3
    const liscio = c.createBuffer(1, n, R), grani = c.createBuffer(1, n, R), d = liscio.getChannelData(0), e = grani.getChannelData(0)
    let p = 0, q = 0
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1; p = (p + 0.03 * w) / 1.03; d[i] = w * 0.35 + p * 5
      if (Math.random() < 260 / R) q = 0.5 + Math.random() ** 2 * 2.2 // un granello grosso che salta
      e[i] = (Math.random() * 2 - 1) * (0.12 + q); q *= 0.994
    }
    const fine = c.createDynamicsCompressor(); fine.threshold.value = -12; fine.ratio.value = 4; this.fine = fine
    // quattro manopole: tutto, le voci, gli effetti, la musica. `insieme` è quello che le orecchie ovattate coprono (src/armi-suoni.js)
    const manopola = (dove) => { const g = c.createGain(); g.connect(dove); return g }
    this.tutto = manopola(c.destination); fine.connect(this.tutto); this.vocale = manopola(fine); this.insieme = manopola(fine); this.g = manopola(this.insieme); this.musica = manopola(this.insieme); canaleMusica(c, this.musica); this.alza(); this.buf = liscio; this.grani = grani
    this.effetti = new EffettiNeve(this)
    const voce = (buf, tipi, uscita = this.g) => {
      const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.85 + Math.random() * 0.3
      const f = tipi.map(([tipo, freq, Q]) => { const k = c.createBiquadFilter(); k.type = tipo; k.frequency.value = freq; k.Q.value = Q; return k })
      const g = c.createGain(); g.gain.value = 0; [s, ...f, g, uscita].reduce((a, b) => a.connect(b)); s.start(0, Math.random() * 3); return { k: f[0], g }
    }
    this.lato = c.createStereoPanner(); this.lato.connect(this.g) // la lamina si sente dalla parte in cui curvi
    this.vento = voce(liscio, [['lowpass', 400, 0.6]])
    this.fischio = voce(liscio, [['bandpass', 900, 3.5]])
    this.neve = voce(liscio, [['highpass', 1500, 0.5], ['lowpass', 5200, 0.5]])
    this.lama = voce(liscio, [['bandpass', 2400, 1.4]], this.lato)
    this.raschia = voce(grani, [['bandpass', 1500, 0.7]], this.lato)
    this.farina = voce(liscio, [['lowpass', 620, 0.8]])
    this.cassa = voce(grani, [['bandpass', 230, 1.6], ['lowpass', 900, 0.7]]) // la tavola è larga e vuota: quando gratta suona come una cassa
    this.voci = [this.vento, this.fischio, this.neve, this.lama, this.raschia, this.farina, this.cassa]
  }
  /** I volumi, da 0 a 1. L'orecchio non sente in linea retta: a metà corsa deve sembrare metà. */
  alza(v = this.volumi ?? {}) { this.volumi = v; if (!this.c) return; for (const [chi, k] of [['tutto', 'tutto'], ['vocale', 'voci'], ['g', 'effetti'], ['musica', 'musica']]) this[chi].gain.setTargetAtTime((v[k] ?? 1) ** 1.7, this.c.currentTime, 0.03) }
  /** d: la discesa, se c'è (volo, frenata, neve fresca). */
  scia(v, spigolo, sbando, d = null) {
    if (!this.c) return
    const t = this.c.currentTime, q = Math.min(1, v / 18), su = d?.aria ? 0 : 1, fr = d?.fresca ?? 0, gratta = Math.max(sbando, Math.abs(d?.derapata ?? 0), 0.4 * (d?.spazza ?? 0))
    const e = Math.min(1, Math.abs(spigolo) / 55), inciso = e * e * (3 - 2 * e) * (1 - gratta), mosso = Math.min(1, v / 7)
    const raffica = 1 + 0.22 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 2) + 0.12 * Math.sin(t * 2.7), vai = (p, x, k) => p.setTargetAtTime(x, t, k)
    vai(this.vento.g.gain, (0.015 + q * q * 0.17) * raffica * (su ? 1 : 1.25) + 0.012 * VENTO.brezza + 0.075 * VENTO.qui, 0.15); vai(this.vento.k.frequency, (260 + q * 900) * raffica, 0.2)
    vai(this.fischio.g.gain, q * q * q * 0.045 * raffica, 0.25); vai(this.fischio.k.frequency, 620 + 620 * q * raffica, 0.3)
    vai(this.neve.g.gain, su * q * (0.035 + 0.02 * e) * (1 - 0.75 * fr), 0.05); vai(this.neve.k.frequency, 1100 + 1500 * q, 0.1)
    vai(this.lama.g.gain, su * inciso * mosso * (0.05 + 0.2 * q) * (1 - 0.7 * fr), 0.05); vai(this.lama.k.frequency, 1500 + 1300 * e + 700 * q, 0.07)
    vai(this.raschia.g.gain, su * gratta * mosso * (0.16 + 0.42 * q) * (1 - 0.65 * fr), 0.04); vai(this.raschia.k.frequency, 2100 - 1100 * gratta, 0.08)
    vai(this.farina.g.gain, su * fr * mosso * (0.06 + 0.13 * q + 0.07 * e), 0.08); vai(this.farina.k.frequency, 380 + 520 * q, 0.1)
    // il ghiaccio stride più acuto e più forte; la tavola ha una lamina lunga sola e sta tutta più bassa
    const gelo = d?.gelo ?? 0, T = d?.attrezzo === 'tavola' ? 1 : 0
    if (gelo > 0.05 && su) { vai(this.raschia.g.gain, (gratta * 0.55 + inciso * 0.16) * mosso * (0.3 + 0.4 * q) * (1 + 0.5 * gelo), 0.04); vai(this.raschia.k.frequency, (2100 - 900 * gratta) * (1 + 0.75 * gelo), 0.06); vai(this.neve.k.frequency, 1100 + 1500 * q + 1300 * gelo, 0.1) }
    if (su && gelo > .15) this.effetti?.crepa(gelo * mosso * (gratta + inciso*.32), T)
    if (T) { vai(this.lama.k.frequency, 900 + 700 * e + 420 * q, 0.07); vai(this.raschia.k.frequency, (1350 - 620 * gratta) * (1 + 0.6 * gelo), 0.08); vai(this.neve.k.frequency, 760 + 1100 * q, 0.1) }
    vai(this.cassa.g.gain, T * su * mosso * (gratta * (0.2 + 0.4 * q) + 0.05 * q) * (1 - 0.8 * fr), 0.05); vai(this.cassa.k.frequency, 170 + 130 * q + 60 * e, 0.1)
    if (T && d.piedeFuori > 0.6 && d.passata > 0.05 && d.passata < 0.25) { if (!this.passo) { this.passo = true; this.soffio(this.grani, 'lowpass', 1100, 0.16, 0.16) } } else this.passo = false
    vai(this.lato.pan, Math.max(-0.45, Math.min(0.45, spigolo / 90)), 0.08)
  }
  ferma() { if (!this.c) return; for (const r of this.voci) r.g.gain.setTargetAtTime(0, this.c.currentTime, 0.3) }
  /** Un colpo di rumore filtrato, che si spegne da sé. */
  soffio(buf, tipo, freq, vol, dur) {
    if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain()
    s.buffer = buf; k.type = tipo; k.frequency.value = freq; g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    s.connect(k).connect(g).connect(this.g); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05)
  }
  /** Si entra su una lastra: uno schiocco di vetro e lo stridio delle lamine. */
  lastra(v = 8) { if (!this.c) return; const k = Math.min(1, v / 14); this.soffio(this.grani, 'highpass', 4200, 0.1 + 0.14 * k, 0.22); this.soffio(this.grani, 'bandpass', 2600, 0.12 * k, 0.4); this.nota(1870, 0.05, 0.03 * k); this.nota(2690, 0.07, 0.02 * k, 0.03) }
  /** La morsa che passa sotto i rulli di un pilone: un brontolio con otto battute, più fitte se si va forte. */
  rulliera(k = 1) {
    if (!this.c) return; this.soffio(this.buf, 'lowpass', 190, 0.2 + 0.12 * k, 0.75)
    for (let i = 0; i < 8; i++) this.nota(74 + (i % 2) * 9, 0.05, 0.05 + 0.03 * k, i * (0.09 - 0.045 * k))
  }
  stacco(d) {
    if (!this.c || this.effetti?.stacco(d)) return
    this.soffio(this.grani, 'bandpass', 1950, .22, .16)
  }
  /** L'atterraggio: il colpo delle solette e la neve che schizza, di più dopo un volo lungo. */
  atterra(durata, T = null, tavola = false) {
    if (!this.c) return
    this.effetti?.atterra(durata, T, tavola)
    if (T?.soffice > 0.3) { const f = Math.min(1, T.fondo), k = Math.min(1.2, T.vn / 8), m = T.soffice // nella farina niente colpo: un «fumf» sordo, la neve che frana dagli orli, e il fruscio mentre si riemerge
      this.soffio(this.buf, 'lowpass', 420 - 200 * f, 0.55 * k * m, 0.4 + 0.45 * f); this.nota(58, 0.3, 0.16 * k * m); this.soffio(this.grani, 'lowpass', 900, 0.24 * k * m, 0.9 + 0.7 * f); setTimeout(() => this.soffio(this.grani, 'bandpass', 700, 0.12 * m * f, 0.8), 1000 * (T.giu + T.fermo)); if (m > 0.75) return; durata *= 1 - m }
    if (T?.neve === 'ghiaccio') this.soffio(this.grani, 'highpass', 3200, 0.2, 0.16)
    const k = Math.min(1.3, 0.25 + durata)
    const t = this.c.currentTime, o = this.c.createOscillator(), g = this.c.createGain()
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(0.32 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g).connect(this.g); o.start(t); o.stop(t + 0.25)
    this.soffio(this.buf, 'lowpass', 900, 0.4 * k, 0.28); this.soffio(this.grani, 'bandpass', 1900, 0.22 * k, 0.45)
  }
  nota(f = 660, dur = 0.16, vol = 0.14, quando = 0) { if (!this.c) return; const t = this.c.currentTime + quando, o = this.c.createOscillator(), g = this.c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(this.g); o.start(t); o.stop(t + dur + 0.05) }
  /** Il tonfo di una caduta o di uno scontro. */
  botta(d) { if (d) this.effetti?.caduta(d); this.nota(120, 0.28, 0.3); this.nota(74, 0.4, 0.25, 0.04); this.soffio(this.grani, 'lowpass', 1400, 0.35, 0.5) }
  bene() { this.nota(784); this.nota(1175, 0.24, 0.12, 0.09) }
  correggi() { this.nota(392, 0.2, 0.16) }
}
