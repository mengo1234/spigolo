// La musica del campo dei Krampus: la fisarmonica rattoppata e il tamburo di Burga, e il fuoco. Motivi nostri, scritti qui sotto nota per nota; suoni calcolati, nessuna registrazione.
//   «ballo»: re minore, quattro tempi pesanti sul ritmo di Burga (tum, tum, pausa, tum). «sera»: tre tempi lenti, solo fisarmonica, quando restano in pochi attorno al fuoco.
//   incidi('ballo-fisa' | 'ballo-tamburo' | 'sera-fisa' | 'fuoco') → giro chiuso a FS: la coda ricade sull'inizio, si ripete senza stacco.
import { canaleMusica } from './incisioni.js'
import { FS, TAU, LEGNO, cala, campana, corpo, dado, fascia, gola, mischia, tonfo } from './krampus-ricette.js'
/** Secondi di un ottavo, ottavi per battuta. Chi balla si regola su questi. */
export const TEMPI = { ballo: { ottavo: 0.21, battuta: 8, battute: 16 }, sera: { ottavo: 0.36, battuta: 6, battute: 16 } }
export const durata = (che) => { const T = TEMPI[che]; return T.ottavo * T.battuta * T.battute }
// accordi: basso, quinta, tre voci
const A = { Rem: [38, 45, [57, 62, 65]], DO: [36, 43, [55, 60, 64]], Lam: [45, 40, [57, 60, 64]], FA: [41, 36, [57, 60, 65]], Solm: [43, 38, [55, 58, 62]], LA: [45, 40, [57, 61, 64]], SIb: [46, 41, [58, 62, 65]] }
// numero = nota, _ = tenuta, . = silenzio
export const MOTIVI = {
  ballo: ['Rem 74 _ 77 76 74 _ 69 .', 'DO 72 _ 76 74 72 _ 67 .', 'Rem 74 76 77 79 81 _ 77 _', 'Lam 76 _ 72 _ 69 _ . .', 'Rem 74 _ 77 76 74 _ 69 .', 'FA 77 _ 81 79 77 _ 72 .', 'DO 76 74 72 74 76 _ 79 _', 'Rem 74 _ _ . 74 . 74 .',
    'FA 81 _ . 81 79 77 79 81', 'DO 79 _ . 79 76 74 72 .', 'Solm 82 _ . 82 81 79 77 79', 'Rem 81 _ 77 _ 74 _ . .', 'Solm 82 81 79 77 79 _ 82 _', 'Rem 81 79 77 76 77 _ 74 .', 'LA 76 _ 73 _ 76 _ 79 _', 'Rem 74 _ _ _ 74 . . .'],
  sera: ['Rem 69 _ _ _ 74 _', 'Solm 74 _ 70 _ _ .', 'Rem 69 _ 74 _ 77 _', 'LA 76 _ _ _ _ .', 'Rem 77 _ 76 _ 74 _', 'SIb 74 _ 70 _ 74 _', 'FA 72 _ _ _ 69 _', 'LA 69 _ _ _ _ .',
    'FA 77 _ _ _ 81 _', 'DO 79 _ 76 _ _ .', 'Solm 74 _ 79 _ 77 _', 'Rem 77 _ 74 _ _ .', 'Solm 70 _ 74 _ 79 _', 'Rem 77 _ 76 _ 74 _', 'LA 73 _ _ _ 76 _', 'Rem 74 _ _ _ _ .'],
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
/** Un'ancia di metallo: un ciclo solo, ricco di armoniche, con quel mezzo naso che hanno le fisarmoniche. */
const TAVOLE = new Map()
function tavola(f) { const H = Math.max(3, Math.min(20, Math.floor(8500 / f))); let y = TAVOLE.get(H); if (y) return y; TAVOLE.set(H, (y = new Float32Array(1025))); for (let h = 1; h <= H; h++) { const k = (1 + 0.8 * Math.exp(-(((h - 4) / 2.2) ** 2))) / h ** 1.25 * (1 - 0.5 * h / H); for (let i = 0; i <= 1024; i++) y[i] += Math.sin(TAU * h * i / 1024 + h * h * 0.9) * k } return y } // niente sopra gli 8,5 kHz: né asprezza né fischi falsi
/** Una nota: due ance appena scordate (il tremolo), una un'ottava sotto. `gira`: quello che esce dalla fine rientra dall'inizio. */
function ancia(y, r, da, dura, m, vol, sotto = 0.35) {
  const stona = m % 12 === 9 ? -13 : m % 12 === 5 ? 8 : 0, n0 = Math.round(da * FS), n = Math.round((dura + 0.09) * FS), N = y.length // il la e il fa di questa fisarmonica non sono mai stati a posto
  for (const [c, k, ott] of [[stona - 7, 1, 1], [stona + 8, 0.85, 1], [stona, sotto, 0.5]]) {
    const passo = hz(m) * ott * 2 ** (c / 1200) * 1024 / FS; const T = tavola(hz(m) * ott); let p = r() * 1024, g = 0; const lp = Math.min(1, 0.25 + 900 / (hz(m) * ott + 900)); let l = 0
    for (let i = 0; i < n; i++) { const t = i / FS, su = Math.min(1, t / 0.028), giu = Math.min(1, Math.max(0, (dura + 0.05 - t) / 0.06)); g = su * giu * (0.86 + 0.14 * Math.sin(Math.min(1, t / Math.max(0.3, dura)) * Math.PI)); const j = p | 0; l += lp * (T[j] + (T[j + 1] - T[j]) * (p - j) - l); y[(n0 + i) % N] += l * g * k * vol; if ((p += passo) >= 1024) p -= 1024 }
  }
}
const righe = (che) => MOTIVI[che].map((q) => { const [a, ...n] = q.split(' '); return [A[a], n] })
/** Le note con la loro durata: [secondi, durata, nota]. */
export function note(che) {
  const { ottavo, battuta } = TEMPI[che], T = righe(che).flatMap(([, n]) => n), L = []; if (T.length !== battuta * MOTIVI[che].length) throw Error('battute storte in ' + che)
  T.forEach((x, i) => { if (!/^\d/.test(x)) return; let k = 1; while (T[i + k] === '_') k++; L.push([i * ottavo, k * ottavo * 0.94, +x]) }); return L
}
/** Un giro chiuso da un pezzo più lungo: la coda si somma all'inizio. */
function chiude(y, dura) { const N = Math.round(dura * FS), o = y.slice(0, N); for (let i = N; i < y.length; i++) o[i - N] += y[i]; return o }
function pareggia(y, picco = 0.85) { let m = 1e-9; for (const x of y) m = Math.max(m, Math.abs(x)); for (let i = 0; i < y.length; i++) y[i] *= picco / m; return y }

const PEZZI = {
  'ballo-fisa'(r) {
    const { ottavo: o } = TEMPI.ballo, D = durata('ballo'), y = new Float32Array(Math.round(D * FS))
    for (const [t, d, m] of note('ballo')) { const s = 0.012 * (r() - 0.4); ancia(y, r, Math.max(0, t + s), d, m, 0.5 * (0.88 + 0.24 * r())); if (t > D / 2) ancia(y, r, Math.max(0, t + s), d, m - ([2, 4, 9, 1].includes(m % 12) ? 4 : 3), 0.2, 0) } // nella risposta la seconda voce, una terza sotto
    righe('ballo').forEach(([[b, q, pa]], i) => { const t = i * 8 * o; ancia(y, r, t, o * 1.5, b + 12, 0.42, 0.7); ancia(y, r, t + 4 * o, o * 1.2, q + 12, 0.34, 0.7); for (const k of [2, 6]) for (const m of pa) ancia(y, r, t + k * o, o * 0.75, m, 0.17, 0) })
    return y
  },
  'ballo-tamburo'(r) {
    const { ottavo: o } = TEMPI.ballo, D = durata('ballo'), y = new Float32Array(Math.round((D + 2) * FS))
    for (let b = 0; b < 16; b++) {
      const t = b * 8 * o, colpo = (k, v) => { const q = t + k * o + 0.008 * r(); tonfo(y, q, 128, 67, 0.17, v, 0.045); corpo(y, q, [[107, 0.4, 0.13], [154, 0.3, 0.08]], v); fascia(y, r, q, 0.08, 300, 2400, ((e) => (x) => v * e(x))(cala(0.012, 0.0006))) }, orlo = (k, v) => { corpo(y, t + k * o, LEGNO(520, 0.018), v); fascia(y, r, t + k * o, 0.03, 900, 5000, ((e) => (x) => v * e(x))(cala(0.003, 0.0003))) }
      colpo(0, 1); colpo(2, 0.72); colpo(6, 0.85); orlo(4, 0.2); orlo(5, 0.13); if (b % 4 === 3) { colpo(7, 0.5); orlo(3, 0.16) }
      if (b % 8 === 7) { for (const [k, a] of [[0.78, 0], [1, 0.02], [1.34, 0.035]]) mischia(y, gola(r, [[0, 190 * k, 560, 1500, 0], [0.04, 260 * k, 720, 1800, 1], [0.2, 235 * k, 620, 1900, 0.8], [0.34, 170 * k, 460, 1700, 0]], { ruvida: 0.45, aria: 0.3 }), t + 6 * o + a, 0.2); campana(y, r, t + 6 * o, 'ferro', 0.22, 0.7) } // «hei!» e un campanaccio, a fine giro
    }
    return chiude(y, D)
  },
  'sera-fisa'(r) {
    const { ottavo: o } = TEMPI.sera, D = durata('sera'), y = new Float32Array(Math.round(D * FS)); for (const [t, d, m] of note('sera')) ancia(y, r, t + 0.03 * r(), d, m, 0.5 * (0.85 + 0.3 * r()))
    righe('sera').forEach(([[b, , pa]], i) => { const t = i * 6 * o; ancia(y, r, t, o * 5.6, b + 12, 0.28, 0.6); for (const m of pa) ancia(y, r, t + 2 * o + 0.02 * r(), o * 3.4, m, 0.085, 0) })
    { const v = new Float32Array(y.length); fascia(v, r, 0, D, 500, 2600, (t) => 0.02 + 0.03 * Math.sin(Math.PI * ((t / (6 * o)) % 1)) ** 2); for (let i = 0; i < y.length; i++) y[i] += v[i] } return y // il mantice perde aria
  },
  /** Il fuoco: il soffio basso della fiamma, lo sfrigolio, gli schiocchi della resina. Undici secondi. */
  fuoco(r) {
    const D = 11, y = new Float32Array(Math.round((D + 1) * FS)); let e = 0.5; const E = Array.from({ length: 121 }, () => (e += (r() - 0.5) * 0.5 - (e - 0.5) * 0.3)), vivo = (t) => { const x = t * 10, i = Math.min(119, x | 0); return Math.max(0.1, E[i] + (E[i + 1] - E[i]) * (x - i)) }, sale = (t) => Math.min(1, t, D + 1 - t)
    fascia(y, r, 0, D + 1, 45, 260, (t) => 1.5 * vivo(t) * Math.sqrt(Math.max(0, sale(t)))); fascia(y, r, 0, D + 1, 500, 2600, (t) => 0.1 * (0.5 + vivo(t)) * Math.sqrt(Math.max(0, sale(t))))
    for (let k = 0; k < 150; k++) { const t = D * r(), v = 0.05 + 0.5 * r() ** 4; fascia(y, r, t, 0.02, 1200, 4000 + 5000 * r(), ((q) => (x) => 3 * v * q(x))(cala(0.0012 + 0.002 * r(), 0.0002))) }
    for (let k = 0; k < 9; k++) { const t = D * r(), f = 500 + 900 * r(), v = 0.25 + 0.3 * r(); corpo(y, t, [[f, 1, 0.008], [f * 2.3, 0.7, 0.005]], v); fascia(y, r, t, 0.04, 800, 7000, ((q) => (x) => 2 * v * q(x))(cala(0.004, 0.0002))) } return chiude(y, D)
  },
}
export const GIRI = Object.keys(PEZZI)
export const incidi = (nome) => pareggia(PEZZI[nome](dado(GIRI.indexOf(nome) * 977 + 5)))

const limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** Il campo che suona. 'krampus:campo' arriva circa una volta al secondo finché chi gioca è a meno di 120 m:
 *    { x, z, fuoco: 0…1, musica: 'ballo' | 'sera' | null, burga: { x, z } }    x, z: il fuoco nel mondo; burga: chi suona, se non è lì.
 *  Quando un pezzo parte manda 'krampus:musica' { che, da, ottavo, battuta }: da = secondi di performance.now(), per ballare a tempo. */
export class Campo {
  constructor(suono, dove) { this.s = suono; this.dove = dove; this.giri = new Map(); this.buf = new Map(); this.visto = -9; this.zitta = 0 }
  get c() { return this.s?.c }
  prendi(nome) {
    const b = this.buf.get(nome); if (b) return b; if (this.buf.has(nome)) return null; this.buf.set(nome, null)
    const arriva = (y) => { const q = this.c.createBuffer(1, y.length, FS); q.getChannelData(0).set(y); this.buf.set(nome, q) }; if (typeof Worker === 'undefined') { arriva(incidi(nome)); return this.buf.get(nome) }
    try { const F = new Worker(new URL('./krampus-suoni.worker.js', import.meta.url), { type: 'module' }); F.onmessage = ({ data }) => { arriva(data[2]); F.terminate() }; F.onerror = () => F.terminate(); F.postMessage([nome, 0]) } catch { /* senza operaio il campo resta zitto */ } return null
  }
  /** Porta un giro al suo volume e al suo posto; a zero, dopo un po', lo stacca. */
  vai(nome, vol, p, vicino, quando = null) {
    const c = this.c, t = c.currentTime; let G = this.giri.get(nome); if (!G && vol < 0.002) return null
    if (!G) { const b = this.prendi(nome); if (!b) return null; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), P = c.createStereoPanner(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.Q.value = -1; g.gain.value = 0; s.connect(f).connect(g).connect(P).connect(nome === 'fuoco' ? this.s.letti ?? this.s.g : canaleMusica(c, this.s.g)); s.start(quando ?? t + 0.05); G = { s, f, g, P, muto: 0 }; this.giri.set(nome, G) }
    const { d, pan } = this.dove(p); const l = vol / (1 + (d / vicino) ** 1.5); G.g.gain.setTargetAtTime(l, t, 0.4); G.P.pan.setTargetAtTime(limita(pan * limita((d - 2) / 8, 0, 1), -1, 1), t, 0.2); G.f.frequency.setTargetAtTime(limita(16000 / (1 + (d / 28) ** 1.4), 350, 16000), t, 0.3); G.muto = l < 0.002 ? G.muto + 1 : 0
    if (G.muto > 3) { G.s.stop(t + 0.1); this.giri.delete(nome); for (const n of [G.f, G.g, G.P]) setTimeout(() => n.disconnect(), 300) } return G
  }
  campo({ x, z, fuoco = 1, musica = null, burga = null }) {
    if (!this.c || this.c.state !== 'running') return; const p = { x, z }, chi = burga ?? p, t = this.c.currentTime; this.p = p; this.visto = t; this.vai('fuoco', 0.42 * fuoco, p, 5); const suona = t >= this.zitta ? musica : null
    for (const che of ['ballo', 'sera']) {
      const pezzi = che === 'ballo' ? ['ballo-fisa', 'ballo-tamburo'] : ['sera-fisa'], si = suona === che
      if (si && !this.giri.has(pezzi[0])) { if (!pezzi.map((n) => this.prendi(n)).every(Boolean)) continue; const da = t + 0.15; for (const n of pezzi) this.vai(n, 0.001 + VOLUMI[n], chi, 14, da); this.vivo?.manda('krampus:musica', { che, da: (globalThis.performance?.now() ?? 0) / 1000 + 0.15, ...TEMPI[che] }) } else for (const n of pezzi) this.vai(n, si ? VOLUMI[n] : 0, chi, 14)
    }
  }
  /** Guai in vista: Burga molla la fisarmonica a metà nota, e ricomincia solo quando si è calmata l'aria. */
  smette(secondi = 25) { if (!this.c) return; this.zitta = this.c.currentTime + secondi; for (const [n, G] of this.giri) if (n !== 'fuoco') { G.g.gain.cancelScheduledValues?.(this.c.currentTime); G.g.gain.setTargetAtTime(0, this.c.currentTime, 0.05); G.muto = 3 } }
  /** Il campo non si fa più sentire da un po': siamo lontani. */
  passo() { if (this.c && this.giri.size && this.c.currentTime - this.visto > 4) for (const n of [...this.giri.keys()]) this.vai(n, 0, this.p, 14) }
  ascolta(vivo) {
    this.vivo = vivo; const via = [vivo.su('krampus:campo', (d) => Number.isFinite(d.x) && this.campo(d)), ...['rissa', 'chiama', 'arma'].map((n) => vivo.su('krampus:' + n, () => this.smette())), vivo.su('krampus:finita', () => this.smette(12))]; const ogni = typeof window === 'undefined' ? 0 : setInterval(() => this.passo(), 1500)
    return () => { clearInterval(ogni); for (const f of via) f(); for (const G of this.giri.values()) G.s.stop(); this.giri.clear() }
  }
}
export const VOLUMI = { 'ballo-fisa': 0.4, 'ballo-tamburo': 0.42, 'sera-fisa': 0.34 }
