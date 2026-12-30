// Le voci degli animali, generate al volo come tutti i suoni del gioco: ululato, abbaio, fischio d'allarme, gracchi, sbuffi.
import { VERSI, PORTATA, R_VERSO, cuociVerso } from './uccelli-versi.js'
export class Voci {
  constructor() { this.s = null; this.muto = false; this.cotti = new Map() }
  /** Un filo di suono che nasce lontano: più piano, più cupo e dalla parte giusta. */
  uscita(d, lato, portata) {
    const s = this.s, c = s?.c; if (!c || c.state !== 'running' || this.muto || d > portata) return null
    const g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); g.gain.value = Math.pow(1 - d / portata, 1.6); f.type = 'lowpass'; f.frequency.value = 900 + 9000 * Math.pow(1 - d / portata, 2); p.pan.value = Math.max(-0.85, Math.min(0.85, lato)); f.connect(g).connect(p).connect(s.g); return f
  }
  tono(dove, tipo, punti, vol, t0 = 0, vibra = 0) {
    const c = this.s.c, t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain(), fine = punti.at(-1)[0]; o.type = tipo; o.frequency.setValueAtTime(punti[0][1], t); g.gain.setValueAtTime(0.0001, t)
    for (const [q, f, v] of punti) { o.frequency.linearRampToValueAtTime(f, t + q); g.gain.linearRampToValueAtTime(Math.max(0.0001, v * vol), t + q) }
    if (vibra) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.2; lg.gain.value = vibra; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + fine) }
    o.connect(g).connect(dove); o.start(t); o.stop(t + fine + 0.05)
  }
  rumore(dove, tipo, freq, q, vol, dur, t0 = 0) {
    const c = this.s.c, t = c.currentTime + t0, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.s.buf; k.type = tipo; k.frequency.value = freq; k.Q.value = q
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(k).connect(g).connect(dove); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05)
  }
  ululato(d, lato, tono = 1, t0 = 0) {
    const u = this.uscita(d, lato, 600); if (!u) return; const f = 330 * tono, dur = 3.4 + Math.random()
    for (const [n, v] of [[1, 0.16], [2, 0.05], [3, 0.018]]) this.tono(u, n === 1 ? 'triangle' : 'sine', [[0.02, f * 0.62 * n, 0], [0.45, f * n, 0.8], [1.1, f * 1.34 * n, 1], [dur * 0.7, f * 1.26 * n, 0.9], [dur, f * 0.82 * n, 0]], v, t0, 5 * n)
  }
  abbaio(d, lato) { const u = this.uscita(d, lato, 130); if (!u) return; for (const t of [0, 0.34]) { this.tono(u, 'sawtooth', [[0.01, 210, 0.4], [0.04, 330, 1], [0.13, 150, 0]], 0.13, t); this.rumore(u, 'bandpass', 900, 0.9, 0.35, 0.13, t) } }
  ringhio(d, lato) { const u = this.uscita(d, lato, 60); if (!u) return; this.tono(u, 'sawtooth', [[0.1, 62, 0.8], [0.7, 74, 1], [1.2, 58, 0]], 0.09, 0, 16); this.rumore(u, 'bandpass', 420, 1.2, 0.20, 1.1) }
  /** Camoscio e marmotta: un fischio secco che mette in allarme tutti. */
  fischio(d, lato, alto = 1) { const u = this.uscita(d, lato, 260); if (!u) return; this.tono(u, 'sine', [[0.02, 2100 * alto, 1], [0.12, 2750 * alto, 1], [0.24, 1900 * alto, 0]], 0.13) }
  /** Capriolo e cervo: lo sbuffo rauco di chi ti ha visto. */
  sbuffo(d, lato, basso = 1) { const u = this.uscita(d, lato, 140); if (!u) return; this.tono(u, 'sawtooth', [[0.02, 260 * basso, 0.7], [0.08, 340 * basso, 1], [0.26, 170 * basso, 0]], 0.07); this.rumore(u, 'bandpass', 700 * basso, 0.8, 0.4, 0.28) }
  /** Il muggito: la gola che parte chiusa, si apre e cala; tre risonanze del cranio. rabbia 0..1: più corto, più alto, più rauco. */
  muggito(d, lato, tono = 1, rabbia = 0) {
    const u = this.uscita(d, lato, 220); if (!u) return; const c = this.s.c, f = (104 + 46 * rabbia) * tono, dur = 1.9 - 0.8 * rabbia + 0.5 * Math.random()
    for (const [q, Q, v] of [[230, 2.2, 1], [620, 4, 0.75], [1150, 5, 0.30 + 0.3 * rabbia]]) {
      const k = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; k.type = 'bandpass'; k.Q.value = Q; k.frequency.setValueAtTime(q * 0.72, t); k.frequency.linearRampToValueAtTime(q * 1.1, t + dur * 0.35); k.frequency.linearRampToValueAtTime(q * 0.85, t + dur); g.gain.value = v; k.connect(g).connect(u)
      this.tono(k, 'sawtooth', [[0.08, f * 0.92, 0.35], [dur * 0.30, f * 1.28, 1], [dur * 0.62, f * 1.36, 0.95], [dur * 0.88, f * 1.05, 0.5], [dur, f * 0.80, 0]], 0.42, 0, 3 + 9 * rabbia)
    }
    this.rumore(u, 'bandpass', 480, 0.8, 0.05 + 0.13 * rabbia, dur)
  }
  /** Lo sbuffo di una mucca che si scalda: aria sola, dalle narici, due colpi. */
  sbuffone(d, lato, forte = 1) { const u = this.uscita(d, lato, 90); if (!u) return; for (const [t, v] of [[0, 1], [0.34, 0.6]]) { this.rumore(u, 'bandpass', 380, 0.7, 0.55 * v * forte, 0.30, t); this.rumore(u, 'highpass', 2400, 0.5, 0.10 * v * forte, 0.22, t) } }
  /** Il campanaccio: lamiera battuta, i toni non vanno d'accordo fra loro e si spengono presto. */
  campanaccio(d, lato, tono = 1, forte = 1) { const u = this.uscita(d, lato, 120); if (!u) return; for (const [f, v, t] of [[410, 1, 0.42], [655, 0.6, 0.30], [1130, 0.45, 0.20], [1870, 0.25, 0.10]]) this.tono(u, 'triangle', [[0.003, f * tono, 1], [t * 0.3, f * tono, 0.35], [t, f * tono * 0.995, 0]], 0.050 * v * forte); this.rumore(u, 'bandpass', 2600, 1.5, 0.05 * forte, 0.03) }
  gracchio(d, lato) { const u = this.uscita(d, lato, 150); if (!u) return; const f = 2300 + 500 * Math.random(); this.tono(u, 'triangle', [[0.01, f, 0.6], [0.06, f * 1.25, 1], [0.20, f * 0.7, 0]], 0.045, 0, 60) }
  /** Quando un uccello nasce: i suoi versi si preparano in disparte, tre versioni l'uno. */
  preparaVersi(specie, tipi = Object.keys(VERSI[specie] ?? {})) {
    if (this.forno === undefined) { this.forno = null; try { this.forno = new Worker(new URL('./uccelli-versi.worker.js', import.meta.url), { type: 'module' }); this.forno.onmessage = ({ data }) => this.riponi(data.specie, data.tipo, data.y); this.forno.onerror = () => { this.forno = null } } catch { this.forno = null } }
    for (const tipo of tipi) { const k = specie + tipo; if (!VERSI[specie]?.[tipo] || this.cotti.has(k)) continue; this.cotti.set(k, []); for (let i = 0; i < 3; i++) if (this.forno) this.forno.postMessage({ specie, tipo }); else this.riponi(specie, tipo, cuociVerso(R_VERSO, specie, tipo)) }
  }
  riponi(specie, tipo, y) { this.cotti.get(specie + tipo).push(y) }
  /** Gli uccelli di src/uccelli-versi.js. tipo: 'richiamo', 'allarme', 'involo', e per il picchio 'tamburo'. Mai la stessa versione due volte di fila; da lontano arriva dopo. Torna i secondi che dura (0: zitto, troppo lontano o non ancora pronto), così il becco segue. */
  verso(specie, tipo = 'richiamo', d = 20, lato = 0) {
    const V = VERSI[specie]?.[tipo], [portata, vol] = PORTATA[specie] ?? [0, 0]; if (!V) return 0; this.preparaVersi(specie, [tipo]); const L = this.cotti.get(specie + tipo); if (!L.length) return 0
    const u = this.uscita(d, lato, tipo === 'involo' ? Math.min(portata, 45) : portata); if (!u) return 0
    const c = this.s.c, s = c.createBufferSource(), g = c.createGain(), passo = 0.97 + 0.06 * Math.random(); L.ora = L.length < 2 ? 0 : ((L.ora ?? 0) + 1 + (Math.random() * (L.length - 1) | 0)) % L.length
    let b = L[L.ora]; if (!b.getChannelData) { const y = b; b = L[L.ora] = c.createBuffer(1, y.length, R_VERSO); b.getChannelData(0).set(y) }
    s.buffer = b; s.playbackRate.value = passo; g.gain.value = vol; s.connect(g).connect(u); s.start(c.currentTime + d / 340); return V[0] / passo
  }
  aquila(d, lato) { const u = this.uscita(d, lato, 500); if (!u) return; for (let i = 0; i < 3; i++) this.tono(u, 'triangle', [[0.02, 1500, 0.7], [0.10, 1900, 1], [0.22, 1350, 0]], 0.04, i * 0.3) }
}
