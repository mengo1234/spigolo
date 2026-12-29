// I suoni degli eventi della montagna, dai fatti di vivo.js (elenco in MONDO_VIVO.md): l'aereo che passa, il telo, la cassa, la marmotta
// che si sgonfia, le lanterne, i bicchieri. E il ronzio dei pali della Valquieta. Chi manda il fatto non sa chi lo suona.
//   ronzio  { x, y, z, forza: 0..1, vicino: 0..1 }   da mandare almeno ogni mezzo secondo; se smetti si spegne da solo
import { vivo as mondo } from './vivo.js'
import { fila } from './scoppi.js'
const SUONO = 343, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), caso = (a, b) => a + (b - a) * Math.random()

export class SuoniMontagna {
  /** orecchio(): { x, y, z, destra: [x, z] } di chi ascolta, o null. */
  constructor(suono, orecchio) { this.s = suono; this.orecchio = orecchio }
  get c() { return this.s?.c }
  get pronto() { return this.c?.state === 'running' && !!this.s.g }
  dove(p) { const o = this.orecchio() ?? p, dx = p.x - o.x, dy = (p.y ?? o.y ?? 0) - (o.y ?? 0), dz = p.z - o.z, piano = Math.hypot(dx, dz), d = Math.hypot(piano, dy); return { d, dx, dy, dz, pan: o.destra ? limita((dx * o.destra[0] + dz * o.destra[1]) / Math.max(6, d), -1, 1) * 0.85 : 0 } }
  /** Un colpo di rumore nel mondo: arriva tardi, più piano e più scuro quanto più è lontano. */
  rumore(q, f0, f1, dura, vol, { tipo = 'bandpass', Q = 0.8, attacco = 0.004, quando = 0, trema = 0 } = {}) {
    const c = this.c, v = vol / (1 + q.d / 22); if (v < 0.002) return; const t = c.currentTime + quando + Math.min(1.5, q.d / SUONO), s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.s.buf; s.loop = true; f.type = tipo; f.Q.value = Q; a.type = 'lowpass'; a.frequency.value = this.aria(q.d); p.pan.value = q.pan
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dura); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dura); s.connect(f).connect(a).connect(g); let fuori = g
    if (trema) { const w = c.createGain(), o = c.createOscillator(), m = c.createGain(); w.gain.value = 0.55; m.gain.value = 0.45; o.type = 'square'; o.frequency.setValueAtTime(trema, t); o.frequency.exponentialRampToValueAtTime(trema * 0.3, t + dura); o.connect(m).connect(w.gain); g.connect(w); fuori = w; o.start(t); o.stop(t + dura) }
    fuori.connect(p).connect(this.s.g); s.start(t, Math.random() * 2); s.stop(t + dura + 0.05)
  }
  nota(q, f0, f1, dura, vol, { tipo = 'sine', quando = 0, attacco = 0.003 } = {}) {
    const c = this.c, v = vol / (1 + q.d / 22); if (v < 0.002) return; const t = c.currentTime + quando + Math.min(1.5, q.d / SUONO), o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attacco); g.gain.exponentialRampToValueAtTime(0.0006, t + dura); p.pan.value = q.pan; o.connect(g).connect(p).connect(this.s.g); o.start(t); o.stop(t + dura + 0.05)
  }
  aria(d) { return 500 + 13000 * Math.exp(-d / 210) } // l'aria si mangia prima gli acuti
  legno(q, vol, quando = 0) { const r = caso(0.85, 1.15); for (const [f, k, d] of [[180, 1, 0.13], [365, 0.6, 0.09], [710, 0.35, 0.05]]) this.nota(q, f * r, f * r * 0.96, d, vol * k, { quando }); this.rumore(q, 1500 * r, 700, 0.06, vol * 0.9, { quando }) }
  vetro(q, vol, quando = 0) { const r = caso(0.9, 1.12); for (const [f, k, d] of [[2150, 1, 0.34], [3890, 0.55, 0.22], [5730, 0.3, 0.14]]) this.nota(q, f * r, f * r, d, vol * k, { quando }) }

  // ───────── suoni che restano finché arrivano i fatti
  resta(chi, crea) { this.vivi ??= {}; const c = this.c; let V = this.vivi[chi]; if (V && V.fine < c.currentTime) V = null; if (!V) V = this.vivi[chi] = crea(); const t = c.currentTime; V.g.gain.cancelScheduledValues(t); V.g.gain.setTargetAtTime(0, t + 0.9, 0.25); V.fine = t + 2.6; V.stop(V.fine); return V }
  motore(m) {
    if (!this.pronto) return; const c = this.c, t = c.currentTime, q = this.dove(m)
    const V = this.resta('aereo', () => {
      const entra = c.createGain(), corpo = c.createBiquadFilter(), f = c.createBiquadFilter(), somma = c.createGain(), suolo = c.createDelay(0.05), rim = c.createGain(), g = c.createGain(), p = c.createStereoPanner(), s = c.createBufferSource(), sf = c.createBiquadFilter(), sg = c.createGain(), o = fila(c, 'elica', entra); g.gain.value = 0
      corpo.type = 'peaking'; corpo.frequency.value = 210; corpo.Q.value = 0.8; corpo.gain.value = 4; f.type = 'lowpass'; f.frequency.value = 600; rim.gain.value = 0.55; s.buffer = this.s.buf; s.loop = true; sf.type = 'bandpass'; sf.frequency.value = 1500; sf.Q.value = 0.5; sg.gain.value = 0.16; s.connect(sf).connect(sg).connect(entra); s.start()
      entra.connect(corpo).connect(f).connect(somma); f.connect(suolo).connect(rim).connect(somma); somma.connect(g).connect(p).connect(this.s.g); this.primo = true // il suono arriva anche rimbalzando sulla neve, un attimo dopo: è quello che fa «uoosh» quando passa sopra
      return { g, f, p, o, suolo, stop: (q) => { o.stop(q); s.stop(q) } }
    })
    const lontana = (m.vx * q.dx + m.vy * q.dy + m.vz * q.dz) / Math.max(20, q.d), giri = (88 + 90 * limita(m.sale ?? 0, -0.1, 0.3)) / (1 + lontana / SUONO), k = this.primo ? 0.02 : 0.28, forza = m.forza ?? limita(1 - q.d / 1300); this.primo = false
    V.o.giri(giri, k); V.f.frequency.setTargetAtTime(this.aria(q.d * 0.8), t, k); V.p.pan.setTargetAtTime(q.pan, t, k); V.suolo.delayTime.setTargetAtTime(0.0012 + 0.009 * limita(Math.abs(q.dy) / Math.max(1, q.d)), t, k)
    V.g.gain.cancelScheduledValues(t); V.g.gain.setTargetAtTime(0.62 * forza * (0.35 + 0.65 / (1 + q.d / 160)), t, 0.25); V.g.gain.setTargetAtTime(0, t + 0.9, 0.25); m.suonato = true
  }
  ronzio(m) {
    if (!this.pronto) return; const c = this.c, t = c.currentTime, q = this.dove(m), vicino = limita(m.vicino ?? 1 - q.d / 70), forza = limita(m.forza ?? 1)
    const V = this.resta('ronzio', () => {
      const g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(), tutti = []; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 200; f.Q.value = 2
      // un trasformatore sepolto: cinquanta e cento, più un compagno appena stonato che batte lento
      for (const [h, v, tipo] of [[50, 0.6, 'sine'], [100, 0.5, 'sawtooth'], [100.7, 0.35, 'sawtooth'], [149.4, 0.22, 'square']]) { const o = c.createOscillator(), w = c.createGain(); o.type = tipo; o.frequency.value = h; w.gain.value = v; o.connect(w).connect(f); o.start(); tutti.push(o) }
      f.connect(g).connect(p).connect(this.s.g); return { g, f, p, stop: (q) => { for (const o of tutti) o.stop(q) } }
    })
    V.f.frequency.setTargetAtTime(110 + 520 * vicino ** 2, t, 0.2); V.p.pan.setTargetAtTime(q.pan * (1 - 0.6 * vicino), t, 0.2); V.g.gain.setTargetAtTime(forza * (0.025 + 0.22 * vicino ** 1.6), t, 0.2); V.g.gain.cancelScheduledValues(t + 0.5); V.g.gain.setTargetAtTime(0, t + 0.9, 0.25)
    // i colpi sotto la neve si infittiscono avvicinandosi: da uno ogni due secondi a cinque al secondo
    if (!(this.colpo > t)) this.colpo = t + 0.02; const passo = 2 - 1.8 * vicino ** 0.7; while (this.colpo < t + 0.55) { const Q = { d: 0, pan: q.pan * 0.6 }, v = forza * (0.1 + 0.26 * vicino), r = caso(0.94, 1.06); this.nota(Q, 74 * r, 41, 0.2, v, { quando: this.colpo - t }); this.rumore(Q, 260 * r, 120, 0.12, v * 0.8, { tipo: 'lowpass', quando: this.colpo - t }); this.colpo += passo * caso(0.93, 1.07) }
    m.suonato = true
  }

  // ───────── colpi
  aereo(m) { if (!this.pronto || m.stato !== 'lancia') return; const q = this.dove(m); this.rumore(q, 500, 240, 0.9, 0.5, { attacco: 0.2 }) }
  paracadute(m) { if (!this.pronto || m.stato !== 'aperto') return; const q = this.dove(m); this.rumore(q, 420, 1500, 0.16, 1.1, { attacco: 0.07 }); this.rumore(q, 1100, 240, 0.4, 2.4, { tipo: 'lowpass', quando: 0.15 }); for (let i = 0; i < 5; i++) this.rumore(q, caso(600, 1000), 320, 0.13, 0.9 - 0.14 * i, { quando: 0.42 + i * caso(0.13, 0.2), attacco: 0.02 }); m.suonato = true }
  pacco(m) {
    if (!this.pronto) return; const q = this.dove(m)
    if (m.stato === 'posato') { const k = 0.5 + 0.5 * (m.forza ?? 0.6); this.nota(q, 88, 38, 0.32, 0.75 * k); this.rumore(q, 480, 150, 0.45, 1.1 * k, { tipo: 'lowpass' }); this.legno(q, 0.3 * k, 0.03); this.legno(q, 0.16 * k, 0.17); this.rumore(q, 2600, 1100, 0.9, 0.26 * k, { quando: 0.1, attacco: 0.12 }); m.suonato = true }
    else if (m.stato === 'aperto') { this.rumore(q, 3100, 2400, 0.03, 0.5, { Q: 4 }); this.rumore(q, 420, 900, 0.5, 0.42, { Q: 9, quando: 0.12, attacco: 0.1, trema: 46 }); this.legno(q, 0.3, 0.62); m.suonato = true }
    else if (m.stato === 'scatola') { this.legno(q, 0.2); this.rumore(q, 1900, 900, 0.18, 0.2, { quando: 0.05 }) }
    else if (m.stato === 'portato via') this.rumore(q, 900, 500, 0.8, 0.3, { attacco: 0.25, trema: 9 })
  }
  marmotta(m) {
    if (!this.pronto) return; const q = this.dove(m), gomma = (quando, v) => this.rumore(q, caso(700, 950), caso(1500, 2100), 0.16, v, { Q: 14, quando, attacco: 0.03 })
    if (m.stato === 'scappa') { this.nota(q, 420, 140, 0.09, 0.5); gomma(0.1, 1.2); gomma(0.34, 0.9) } else if (m.stato === 'passa' || m.stato === 'impigliata') { gomma(0, 1.1); gomma(caso(0.25, 0.4), 0.8); if (m.stato === 'impigliata') this.rumore(q, 2400, 1300, 0.4, 0.5) }
    else if (m.stato === 'presa') { this.nota(q, 700, 200, 0.05, 0.4); this.rumore(q, 1500, 330, 3.1, 1.25, { Q: 5, attacco: 0.05, trema: 58 }); this.rumore(q, 5200, 2200, 2.8, 0.3, { attacco: 0.05 }); gomma(3.05, 0.5); m.suonato = true }
  }
  fiaccolata(m) { if (!this.pronto) return; const q = this.dove(m); if (m.stato === 'accesa') { this.rumore(q, 3600, 1500, 0.12, 0.35, { attacco: 0.02 }); this.rumore(q, 260, 620, 0.7, 0.5, { tipo: 'lowpass', quando: 0.08, attacco: 0.12 }) } else if (m.stato === 'vola') for (let i = 0; i < Math.min(8, m.n ?? 5); i++) this.rumore(q, 340, 900, 1.3, 0.3, { quando: i * 0.22, attacco: 0.5 }) }
  vassoio(m) {
    if (!this.pronto) return; const q = { d: 1.5, pan: 0.2 }, n = m.restano ?? 6
    if (m.stato === 'preso') for (let i = 0; i < 4; i++) this.vetro(q, 0.045, i * caso(0.05, 0.1)); else if (m.stato === 'cade') { this.vetro(q, 0.06); this.rumore(q, 5200, 3100, 0.3, 0.4, { quando: 0.16 }); for (let i = 0; i < 5; i++) this.vetro(q, 0.05 - 0.007 * i, 0.16 + i * caso(0.02, 0.06)); m.suonato = true }
    else if (m.stato === 'consegnato') { this.legno(q, 0.18); for (let i = 0; i < n; i++) this.vetro(q, 0.05, 0.06 + i * caso(0.05, 0.09)) }
  }
  ascolta(vivo = mondo) { const via = ['motore', 'ronzio', 'aereo', 'paracadute', 'pacco', 'marmotta', 'fiaccolata', 'vassoio'].map((k) => vivo.su(k, (m) => this[k](m))); return () => { for (const f of via) f() } }
}
