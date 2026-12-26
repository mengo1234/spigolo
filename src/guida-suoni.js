// Il motore: due onde a dente di sega un po' stonate, il soffio dello scarico e il filtro che si apre col gas. Slitta a due cilindri, gatto diesel.
import { limita } from './corpo.js'
const TIPI = { slitta: { minimo: 46, giri: 7.4, tetto: 215, tono: 380, apre: 2300, forte: 0.15, zoppica: 13 }, gatto: { minimo: 27, giri: 7, tetto: 62, tono: 190, apre: 620, forte: 0.22, zoppica: 6.5 } }
export class Motore {
  constructor(S, di, tipo) {
    this.T = TIPI[di]; this.giri = 0.2; const c = this.c = S?.c; if (!c || !S.g) { this.muto = true; return } const k = tipo === 'montagna' ? 0.9 : tipo === 'soccorso' ? 0.8 : 1; this.k = k
    const g = this.g = c.createGain(), f = this.f = c.createBiquadFilter(), z = c.createGain(), l = c.createOscillator(), lg = c.createGain(); g.gain.value = 0; f.type = 'lowpass'; f.Q.value = 1.1; f.frequency.value = this.T.tono; l.frequency.value = this.T.zoppica; lg.gain.value = 0.25; l.connect(lg).connect(z.gain); z.gain.value = 0.75; f.connect(z).connect(g).connect(S.g)
    this.o = [1, 1.007, 0.5].map((m, i) => { const o = c.createOscillator(), a = c.createGain(); o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.value = this.T.minimo * m; a.gain.value = [0.5, 0.4, 0.5][i]; o.connect(a).connect(f); o.start(); return [o, m] }); l.start(); this.l = l
    if (S.buf) { const n = this.n = c.createBufferSource(), a = this.na = c.createGain(), b = c.createBiquadFilter(); n.buffer = S.buf; n.loop = true; b.type = 'bandpass'; b.frequency.value = di === 'gatto' ? 420 : 1100; b.Q.value = 0.7; a.gain.value = 0; n.connect(b).connect(a).connect(S.g); n.start() }
    // lo strappo dell'avviamento
    const t = c.currentTime; for (let i = 0; i < 3; i++) { g.gain.setValueAtTime(0, t + i * 0.15); g.gain.linearRampToValueAtTime(this.T.forte * 0.7, t + i * 0.15 + 0.05); g.gain.linearRampToValueAtTime(0.01, t + i * 0.15 + 0.12) }
    this.da = t + 0.5
  }
  passo(dt, f, c, q) {
    if (this.muto) return; const T = this.T, gas = Math.abs(limita(c.gas, -1, 1)), v = Math.abs(f.v), vuole = limita(0.12 + v / (T === TIPI.gatto ? 9 : 34) + gas * 0.38 + (f.pattina ?? 0) * 0.4 + (f.aria ? gas * 0.4 : 0), 0.1, 1); this.giri += (vuole - this.giri) * (1 - Math.exp(-dt * (vuole > this.giri ? 5 : 2.6)))
    if (this.c.currentTime < this.da || (this.sosta = (this.sosta ?? 0) - dt) > 0) return; this.sosta = 0.04; const t = this.c.currentTime, malato = q.vita < 0.45 ? 1 + 0.12 * Math.sin(t * 21) : 1, h = (T.minimo + (T.tetto - T.minimo) * this.giri) * this.k * malato; for (const [o, m] of this.o) o.frequency.setTargetAtTime(h * m, t, 0.05)
    this.f.frequency.setTargetAtTime(T.tono + T.apre * this.giri * (0.4 + 0.6 * gas), t, 0.06); this.g.gain.setTargetAtTime(T.forte * (0.45 + 0.4 * this.giri + 0.25 * gas), t, 0.06); this.na?.gain.setTargetAtTime(T.forte * (0.05 + 0.3 * limita(v / 20, 0, 1) + 0.1 * gas), t, 0.1)
  }
  spegni() { if (this.muto) return; const t = this.c.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, 0.12); this.na?.gain.setTargetAtTime(0, t, 0.08); for (const [o] of this.o) { o.frequency.setTargetAtTime(12, t, 0.15); o.stop(t + 0.8) } this.l.stop(t + 0.8); this.n?.stop(t + 0.6); this.muto = true }
}
