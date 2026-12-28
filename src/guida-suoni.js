// Il motore: file di scoppi irregolari (scoppi.js), lo scarico che si apre col gas, la meccanica, il soffio. Slitta a due cilindri, gatto diesel.
import { limita } from './corpo.js'
import { fila } from './scoppi.js'
const TIPI = {
  slitta: { minimo: 46, tetto: 215, tono: 420, apre: 3300, forte: 0.26, corpo: 190, metallo: 2600, ferro: 0.2 },
  gatto: { minimo: 27, tetto: 62, tono: 260, apre: 900, forte: 0.25, corpo: 95, metallo: 1500, ferro: 0.42 },
}
export class Motore {
  constructor(S, di, tipo) {
    this.T = TIPI[di]; this.giri = 0.2; const c = this.c = S?.c; if (!c || !S.g) { this.muto = true; return } const T = this.T, k = tipo === 'montagna' ? 0.9 : tipo === 'soccorso' ? 0.8 : 1; this.k = k
    const nodo = (tipo, f, q, v) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.Q.value = q; if (v !== undefined) n.gain.value = v; return n }, g = this.g = c.createGain(), entra = c.createGain(), f = this.f = nodo('lowpass', T.tono, 1), ferro = this.ferro = c.createGain(); g.gain.value = 0; ferro.gain.value = 0
    this.o = fila(c, di, entra); this.o.subito(T.minimo * k)
    entra.connect(nodo('peaking', T.corpo, 0.9, 5)).connect(f).connect(g) // la cassa e lo scarico
    entra.connect(nodo('bandpass', T.metallo, 0.8)).connect(ferro).connect(g); g.connect(S.g) // valvole, catena, iniettori: si sentono soprattutto al minimo
    if (S.buf) { const n = this.n = c.createBufferSource(), a = this.na = c.createGain(), b = nodo('bandpass', di === 'gatto' ? 420 : 1100, 0.7); n.buffer = S.buf; n.loop = true; a.gain.value = 0; n.connect(b).connect(a).connect(S.g); n.start(0, Math.random() * 2) }
    // l'avviamento: qualche giro a vuoto, poi prende
    const t = c.currentTime, colpi = di === 'gatto' ? 5 : 3, passo = di === 'gatto' ? 0.12 : 0.15; g.gain.setValueAtTime(0, t); for (let i = 0; i < colpi; i++) { g.gain.linearRampToValueAtTime(T.forte * (0.3 + 0.1 * i), t + i * passo + 0.05); g.gain.linearRampToValueAtTime(0.03, t + (i + 1) * passo - 0.01) }
    this.da = t + colpi * passo + 0.02
  }
  passo(dt, f, c, q) {
    if (this.muto) return; const T = this.T, gas = Math.abs(limita(c.gas, -1, 1)), v = Math.abs(f.v), vuole = limita(0.12 + v / (T === TIPI.gatto ? 9 : 34) + gas * 0.38 + (f.pattina ?? 0) * 0.4 + (f.aria ? gas * 0.4 : 0), 0.1, 1); this.giri += (vuole - this.giri) * (1 - Math.exp(-dt * (vuole > this.giri ? 5 : 2.6)))
    if (this.c.currentTime < this.da || (this.sosta = (this.sosta ?? 0) - dt) > 0) return; this.sosta = 0.04; const t = this.c.currentTime, malato = q.vita < 0.45 ? 1 + 0.12 * Math.sin(t * 21) - (Math.random() < 0.05 ? 0.3 : 0) : 1 // un motore ferito perde colpi
    this.o.giri((T.minimo + (T.tetto - T.minimo) * this.giri) * this.k * malato, 0.05)
    const molla = gas < 0.1 && this.giri > 0.35 ? 0.7 : 1 // a gas chiuso scoppietta sordo
    this.f.frequency.setTargetAtTime(T.tono + T.apre * this.giri * (0.25 + 0.75 * gas), t, 0.06); this.ferro.gain.setTargetAtTime(T.ferro * (1.2 - 0.6 * gas), t, 0.08); this.g.gain.setTargetAtTime(T.forte * molla * (0.4 + 0.35 * this.giri + 0.3 * gas), t, 0.06); this.na?.gain.setTargetAtTime(0.03 + 0.06 * limita(v / 20, 0, 1) + 0.02 * gas, t, 0.1)
  }
  spegni() { if (this.muto) return; const t = this.c.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setTargetAtTime(0, t, 0.16); this.na?.gain.setTargetAtTime(0, t, 0.08); this.o.giri(this.T.minimo * 0.3, 0.25); this.o.stop(t + 1); this.n?.stop(t + 0.7); this.muto = true }
}
