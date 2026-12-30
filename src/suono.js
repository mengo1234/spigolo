import { EffettiNeve } from './effetti-neve.js'
import { VENTO } from './vento.js'
import { canaleMusica } from './incisioni.js'
import { aBlocchi } from './eco.js'
import { StratiDiscesa } from './strati-discesa.js'
// Vento, sci sulla neve e segnali, con un banco di effetti e strati generati al volo. Vento, neve, lamina, raschio e fresca, legati a velocità, spigolo, carico e tipo di neve, stanno in strati-discesa.js.
/** L'ultimo argine prima delle casse: sotto -3 dB non tocca niente, sopra piega i picchi invece di tagliarli. Motore, urto e musica insieme arrivavano a fondo scala. */
export function argine(c) {
  if (!c.createWaveShaper) return c.destination
  const g = c.createGain(), w = c.createWaveShaper(), n = 8193, y = new Float32Array(n); g.gain.value = 0.25 // la curva copre fino a quattro volte il fondo scala
  for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 4, a = Math.abs(x); y[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.2 * Math.tanh((a - 0.7) / 0.2)) }
  w.curve = y; g.connect(w).connect(c.destination); return g
}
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
    this.tutto = manopola(argine(c)); fine.connect(this.tutto); this.vocale = manopola(fine); this.insieme = manopola(fine); this.musica = manopola(this.muro = this.filtro('lowpass', 20000, 0)); this.muro.connect(this.insieme); this.etere = manopola(this.radio = manopola(this.insieme)) // la radio (src/radio.js) segue la manopola della musica, ma non passa dal muro del rifugio: lì dentro c'è un apparecchio
    // il mondo passa da `sotto`: quando qualcuno parla si scava un posto fra 1 e 4 kHz, dove stanno le consonanti, invece di spegnere tutto. I segnali del gioco (note, conferme) non hanno eco: non stanno nella valle
    this.sotto = this.filtro('peaking', 2200, 0.55); this.sotto.connect(this.insieme); this.g = manopola(this.sotto); this.segnali = manopola(this.insieme); this.letti = manopola(this.g); canaleMusica(c, this.musica); this.alza(); this.buf = liscio; this.grani = grani
    this.effetti = new EffettiNeve(this)
    this.corsa = manopola(this.fuori = manopola(this.g)); this.strati = new StratiDiscesa(c, this.corsa)
  }
  /** I volumi, da 0 a 1. L'orecchio non sente in linea retta: a metà corsa deve sembrare metà. */
  alza(v = this.volumi ?? {}) { this.volumi = v; if (!this.c) return; for (const [chi, k] of [['tutto', 'tutto'], ['vocale', 'voci'], ['g', 'effetti'], ['segnali', 'effetti'], ['musica', 'musica'], ['radio', 'musica']]) this[chi].gain.setTargetAtTime((v[k] ?? 1) ** 1.7, this.c.currentTime, 0.03) }
  /** d: la discesa, se c'è (volo, frenata, neve fresca). */
  scia(v, spigolo, sbando, d = null) {
    if (!this.c) return; if (d?.tuffo && d.aria) v = Math.hypot(v, d.vy) // in tuffo il vento è quello della caduta
    const T = d?.attrezzo === 'tavola' ? 1 : 0, gelo = d?.gelo ?? 0; this.strati.passo(v, spigolo, sbando, d, VENTO.brezza, VENTO.qui)
    if (!d?.aria && gelo > .15) { const gratta = Math.max(sbando, Math.abs(d.derapata ?? 0), .4 * (d.spazza ?? 0)), e = Math.min(1, Math.abs(spigolo) / 55); this.effetti?.crepa(gelo * Math.min(1, v / 7) * (gratta + e * e * (3 - 2 * e) * (1 - gratta) * .32), T) }
    if (T && d.piedeFuori > 0.6 && d.passata > 0.05 && d.passata < 0.25) { if (!this.passo) { this.passo = true; this.soffio(this.grani, 'lowpass', 1100, 0.16, 0.16) } } else this.passo = false
  }
  ferma() { if (!this.c) return; this.strati.ferma(); this.sospesi = true; this.fiato() }
  filtro(tipo, hz, Q) { const f = this.c.createBiquadFilter(); f.type = tipo; f.frequency.value = hz; f.Q.value = Q; return aBlocchi(f) }
  /** Quanto si sente il fondo dei luoghi (src/luoghi.js): meno se qualcuno parla, quasi niente nei momenti in cui si trattiene il fiato, zero in pausa. */
  fiato() { const p = this.trattiene ?? 0; this.etere.gain.setTargetAtTime(this.sospesi ? 0 : this.parla ? 0.28 : 1, this.c.currentTime, this.parla || this.sospesi ? 0.06 : 0.5); this.letti.gain.setTargetAtTime(this.sospesi ? 0 : (1 - 0.88 * p) * (this.parla ? 0.55 : 1), this.c.currentTime, this.sospesi ? 0.2 : p ? 0.07 : this.parla ? 0.06 : 0.7) }
  /** 0..1: in volo e dopo una botta il mondo si ferma. La musica lo legge da qui (src/colonna.js). */
  trattieni(k) { this.sospesi = false; this.trattiene = k; if (this.c) this.fiato() }
  /** Dentro il rifugio: vento e musica della terrazza restano di là dal muro. fra: secondi, quando l'anta si chiude davvero. */
  chiudi(k, fra = 0) { if (!this.c) return; const t = this.c.currentTime + fra; this.fuori.gain.setTargetAtTime(1 - 0.9 * k, t, 0.09); this.muro.frequency.setTargetAtTime(k ? 330 : 20000, t, 0.09) }
  /** Mentre qualcuno parla vento e neve si tirano indietro di 7 dB, poi tornano con calma: a 80 all'ora coprivano le consonanti. */
  sottoVoce(parla) { if (!this.c) return; this.parla = parla; const t = this.c.currentTime, k = parla ? 0.04 : 0.28; this.corsa.gain.setTargetAtTime(parla ? 0.44 : 1, t, k); this.sotto.gain.setTargetAtTime(parla ? -9 : 0, t, k); this.fiato() }
  /** Un colpo di rumore filtrato, che si spegne da sé. */
  soffio(buf, tipo, freq, vol, dur) {
    if (!this.c) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain()
    s.buffer = buf; k.type = tipo; k.frequency.value = freq; g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    s.connect(k).connect(g).connect(this.g); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05)
  }
  /** Si entra su una lastra: uno schiocco di vetro e lo stridio delle lamine. */
  lastra(v = 8) { if (!this.c) return; const k = Math.min(1, v / 14); this.soffio(this.grani, 'highpass', 4200, 0.1 + 0.14 * k, 0.22); this.soffio(this.grani, 'bandpass', 2600, 0.12 * k, 0.4); this.tonfo(1870, 0.05, 0.03 * k); this.tonfo(2690, 0.07, 0.02 * k, 0.03) }
  /** La morsa che passa sotto i rulli di un pilone: un brontolio con otto battute, più fitte se si va forte. */
  rulliera(k = 1) {
    if (!this.c) return; this.soffio(this.buf, 'lowpass', 190, 0.2 + 0.12 * k, 0.75)
    for (let i = 0; i < 8; i++) this.tonfo(74 + (i % 2) * 9, 0.05, 0.05 + 0.03 * k, i * (0.09 - 0.045 * k))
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
      this.soffio(this.buf, 'lowpass', 420 - 200 * f, 0.55 * k * m, 0.4 + 0.45 * f); this.tonfo(58, 0.3, 0.16 * k * m); this.soffio(this.grani, 'lowpass', 900, 0.24 * k * m, 0.9 + 0.7 * f); setTimeout(() => this.soffio(this.grani, 'bandpass', 700, 0.12 * m * f, 0.8), 1000 * (T.giu + T.fermo)); if (m > 0.75) return; durata *= 1 - m }
    if (T?.neve === 'ghiaccio') this.soffio(this.grani, 'highpass', 3200, 0.2, 0.16)
    const k = Math.min(1.3, 0.25 + durata)
    const t = this.c.currentTime, o = this.c.createOscillator(), g = this.c.createGain()
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(0.23 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g).connect(this.g); o.start(t); o.stop(t + 0.25)
    this.soffio(this.buf, 'lowpass', 900, 0.28 * k, 0.28); this.soffio(this.grani, 'bandpass', 1900, 0.17 * k, 0.45)
  }
  /** La stessa nota, ma nel mondo: un colpo che la valle rimanda. */
  tonfo(f, dur, vol, quando = 0) { this.nota(f, dur, vol, quando, this.g) }
  nota(f = 660, dur = 0.16, vol = 0.14, quando = 0, dove = this.segnali) { if (!this.c) return; const t = this.c.currentTime + quando, o = this.c.createOscillator(), g = this.c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(dove); o.start(t); o.stop(t + dur + 0.05) }
  /** Il tonfo di una caduta o di uno scontro. */
  botta(d) { if (d) this.effetti?.caduta(d); const r = 0.88 + 0.26 * Math.random(); this.tonfo(120 * r, 0.28, 0.3); this.tonfo(74 * r, 0.4, 0.25, 0.03 + 0.03 * Math.random()); this.soffio(this.grani, 'lowpass', 1400, 0.35, 0.5) }
  bene() { this.nota(784); this.nota(1175, 0.24, 0.12, 0.09) }
  correggi() { this.nota(392, 0.2, 0.16) }
}
