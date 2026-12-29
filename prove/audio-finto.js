// Un AudioContext per Node: esegue il grafo vero del gioco e restituisce i campioni, senza browser né scheda audio.
// Blocchi da 128 come nei browser. Filtri, pan, rampe e ritardi seguono la specifica Web Audio.
// Il compressore è un'approssimazione: serve al confronto prima/dopo, non a predire al decimo di dB quello di Chrome.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const N = 128

class Param {
  constructor(c, v) { this.c = c; this.v = v; this.e = []; this.in = [] }
  get value() { return this.v }
  set value(v) { this.v = v; this.e = this.e.filter(q => q.t > this.c.currentTime) }
  metti(q) { const i = this.e.findIndex(x => x.t > q.t); i < 0 ? this.e.push(q) : this.e.splice(i, 0, q); return this }
  setValueAtTime(v, t) { return this.metti({ che: 'v', v, t }) }
  linearRampToValueAtTime(v, t) { return this.metti({ che: 'l', v, t }) }
  exponentialRampToValueAtTime(v, t) { return this.metti({ che: 'x', v, t }) }
  setTargetAtTime(v, t, k) { return this.metti({ che: 'k', v, t: Math.max(t, this.c.currentTime), k }) }
  setValueCurveAtTime(a, t, d) { return this.metti({ che: 'c', a, t, d }) }
  cancelScheduledValues(t) { this.e = this.e.filter(q => q.t < t); return this }
  // valore al tempo t; gli eventi già superati si consumano
  a(t) {
    if (this.fatto === t) return this.v
    const da = this.fatto ?? 0; this.fatto = t
    for (;;) {
      const q = this.e[0], poi = this.e[1]
      if (!q) break
      if (q.che === 'l' || q.che === 'x') {
        this.p0 ??= { v: this.v, t: Math.min(da, q.t) }
        const { v, t: t0 } = this.p0, u = q.t > t0 ? Math.min(1, (t - t0) / (q.t - t0)) : 1
        this.v = q.che === 'l' ? v + (q.v - v) * u : v * (q.v / v) ** u
        if (t < q.t) return this.v
        this.v = q.v; this.p0 = { v: q.v, t: q.t }; this.e.shift(); continue
      }
      if (q.t > t) break
      if (q.che === 'v') { this.v = q.v; this.p0 = { v: q.v, t: q.t }; this.e.shift(); continue }
      if (q.che === 'c') { const u = Math.min(1, (t - q.t) / q.d) * (q.a.length - 1), i = Math.floor(u); this.v = q.a[i] + ((q.a[i + 1] ?? q.a[i]) - q.a[i]) * (u - i); if (t < q.t + q.d) return this.v; this.p0 = { v: this.v, t: q.t + q.d }; this.e.shift(); continue }
      const fino = poi && poi.t <= t ? poi.t : t, dal = Math.max(q.da ?? q.t, Math.min(da, fino))
      this.v = q.v + (this.v - q.v) * Math.exp(-(fino - (q.da ?? q.t)) / q.k); q.da = fino; this.p0 = null
      if (poi && poi.t <= t) { this.e.shift(); continue }
      break
    }
    return this.v
  }
}
class Nodo {
  constructor(c) { this.context = this.c = c; this.in = []; this.l = new Float32Array(N); this.r = new Float32Array(N); this.mono = true; c.nodi++ }
  connect(n) { n.in.push(this); return n }
  disconnect(n) { for (const x of this.c.tutti) if (!n || x === n) { const i = x.in.indexOf(this); if (i >= 0) x.in.splice(i, 1) } }
  somma() {
    const { l, r } = this; l.fill(0); r.fill(0); this.mono = true
    for (const q of this.in) { q.tira(); if (!q.mono) this.mono = false; for (let i = 0; i < N; i++) { l[i] += q.l[i]; r[i] += q.r[i] } }
  }
  tira() { if (this.b === this.c.blocco) return; this.b = this.c.blocco; this.fai() }
  fai() { this.somma() }
  // valore a inizio e fine blocco, per interpolare senza gradini finti
  estremi(p) { const m = p.in.length ? p.in.reduce((s, n) => (n.tira(), s + n.l[0]), 0) : 0, fine = this.c.t + N / this.c.sampleRate, salta = p.e.some(q => q.che === 'v' && q.t <= fine), a = p.ieri ?? p.a(this.c.t), b = p.a(fine) + m; p.ieri = b; return [salta ? b : a, b] /* un valore imposto è un gradino, non una rampa */ }
}
class Gain extends Nodo { constructor(c) { super(c); this.gain = new Param(c, 1) } fai() { this.somma(); const [a, b] = this.estremi(this.gain); for (let i = 0; i < N; i++) { const g = a + (b - a) * i / N; this.l[i] *= g; this.r[i] *= g } } }
class Pan extends Nodo {
  constructor(c) { super(c); this.pan = new Param(c, 0) }
  fai() {
    this.somma(); const [a, b] = this.estremi(this.pan), m = this.mono, { l, r } = this
    for (let i = 0; i < N; i++) {
      const p = Math.max(-1, Math.min(1, a + (b - a) * i / N)), x = (m ? (p + 1) / 2 : p <= 0 ? p + 1 : p) * Math.PI / 2, A = Math.cos(x), B = Math.sin(x), L = l[i], R = r[i]
      if (m) { l[i] = L * A; r[i] = L * B } else if (p <= 0) { l[i] = L + R * A; r[i] = R * B } else { l[i] = L * A; r[i] = R + L * B }
    }
    this.mono = false
  }
}
class Filtro extends Nodo {
  constructor(c) { super(c); this.type = 'lowpass'; this.frequency = new Param(c, 350); this.Q = new Param(c, 1); this.gain = new Param(c, 0); this.detune = new Param(c, 0); this.s = [0, 0, 0, 0, 0, 0, 0, 0] }
  fai() {
    this.somma(); const [, f] = this.estremi(this.frequency), Q = this.Q.a(this.c.t), G = this.gain.a(this.c.t)
    const w = 2 * Math.PI * Math.max(1, Math.min(f, this.c.sampleRate * .499)) / this.c.sampleRate, C = Math.cos(w), S = Math.sin(w), A = 10 ** (G / 40), t = this.type
    let al = S / (2 * (t === 'lowpass' || t === 'highpass' ? 10 ** (Q / 20) : Math.max(1e-4, Q))), b0, b1, b2, a0 = 1 + al, a1 = -2 * C, a2 = 1 - al
    if (t === 'lowpass') { b1 = 1 - C; b0 = b2 = b1 / 2 } else if (t === 'highpass') { b1 = -1 - C; b0 = b2 = -b1 / 2 } else if (t === 'bandpass') { b0 = al; b1 = 0; b2 = -al }
    else if (t === 'peaking') { b0 = 1 + al * A; b1 = a1; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A }
    else if (t === 'highshelf' || t === 'lowshelf') { const s = t === 'highshelf' ? 1 : -1, q = 2 * Math.sqrt(A) * S / Math.SQRT2; b0 = A * (A + 1 + s * (A - 1) * C + q); b1 = -2 * s * A * (A - 1 + s * (A + 1) * C); b2 = A * (A + 1 + s * (A - 1) * C - q); a0 = A + 1 - s * (A - 1) * C + q; a1 = 2 * s * (A - 1 - s * (A + 1) * C); a2 = A + 1 - s * (A - 1) * C - q }
    else throw Error('Filtro non previsto: ' + t)
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    for (const [y, k] of this.mono ? [[this.l, 0]] : [[this.l, 0], [this.r, 4]]) {
      let [x1, x2, y1, y2] = this.s.slice(k, k + 4)
      for (let i = 0; i < N; i++) { const x = y[i], z = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = z; y[i] = z }
      this.s.splice(k, 4, x1, x2, y1, y2)
    }
    if (this.mono) { this.r.set(this.l); for (let i = 0; i < 4; i++) this.s[4 + i] = this.s[i] }
  }
}
class Ritardo extends Nodo {
  constructor(c, max) { super(c); this.delayTime = new Param(c, 0); this.m = [0, 1].map(() => new Float32Array(Math.ceil((max + .01) * c.sampleRate))); this.w = 0 }
  // il blocco corrente esce prima di leggere gli ingressi: così gli anelli con ritorno si chiudono
  fai() { const L = this.m[0].length, d = Math.max(N, Math.round(this.delayTime.a(this.c.t) * this.c.sampleRate)); for (let i = 0; i < N; i++) { const j = (this.w + i - d + L * 4) % L; this.l[i] = this.m[0][j]; this.r[i] = this.m[1][j] } this.c.dopo.push(this) }
  scrivi() { const L = this.m[0].length, a = this.l.slice(), b = this.r.slice(), m = this.mono; this.somma(); for (let i = 0; i < N; i++) { const j = (this.w + i) % L; this.m[0][j] = this.l[i]; this.m[1][j] = this.r[i] } this.w = (this.w + N) % L; this.l.set(a); this.r.set(b) }
}
class Piega extends Nodo {
  constructor(c) { super(c); this.curve = null }
  fai() { this.somma(); const y = this.curve; if (!y) return; const n = y.length - 1, f = x => { const p = Math.max(0, Math.min(n, (x + 1) / 2 * n)), i = Math.min(n - 1, Math.floor(p)); return y[i] + (y[i + 1] - y[i]) * (p - i) }; for (let i = 0; i < N; i++) { this.l[i] = f(this.l[i]); this.r[i] = f(this.r[i]) } }
}
class Compressore extends Nodo {
  constructor(c) { super(c); for (const [k, v] of Object.entries({ threshold: -24, knee: 30, ratio: 12, attack: .003, release: .25 })) this[k] = new Param(c, v); this.e = 0; this.reduction = 0 }
  fai() {
    this.somma(); const T = this.threshold.v, K = this.knee.v, Z = this.ratio.v, su = Math.exp(-1 / (this.attack.v * this.c.sampleRate)), giu = Math.exp(-1 / (this.release.v * this.c.sampleRate))
    const curva = x => x < T ? 0 : x < T + K ? (1 / Z - 1) * (x - T) ** 2 / (2 * K) : (1 / Z - 1) * (x - T - K / 2), pieno = -curva(0) * .6
    for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(this.l[i]), Math.abs(this.r[i])), k = curva(20 * Math.log10(p + 1e-9)); this.e = k < this.e ? k + (this.e - k) * su : k + (this.e - k) * giu; const g = 10 ** ((this.e + pieno) / 20); this.l[i] *= g; this.r[i] *= g }
    this.reduction = this.e
  }
}
class Fonte extends Nodo {
  constructor(c) { super(c); this.playbackRate = new Param(c, 1); this.detune = new Param(c, 0); this.loop = false; this.loopStart = this.loopEnd = 0 }
  start(t = 0, da = 0, dura) { this.t0 = Math.max(t, this.c.currentTime); this.pos = da; this.dura = dura; this.c.avviate++; this.c.vive.add(this) }
  stop(t = 0) { this.t1 = Math.max(t, this.c.currentTime) }
  fine() { if (this.via) return; this.via = true; this.c.vive.delete(this); this.c.eventi.push(() => this.onended?.()) }
  fai() {
    const { l, r, c } = this, R = c.sampleRate; l.fill(0); r.fill(0); this.mono = true; if (this.t0 === undefined || this.via) return
    const b = this.buffer, d = b.getChannelData(0), e = b.numberOfChannels > 1 ? b.getChannelData(1) : null, k = this.playbackRate.a(c.t) * 2 ** (this.detune.a(c.t) / 1200) * b.sampleRate / R; this.mono = !e; let x = this.x ?? this.pos * b.sampleRate
    for (let i = 0; i < N; i++) {
      const t = c.t + i / R; if (t < this.t0) continue
      if (t >= (this.t1 ?? Infinity) || (this.dura !== undefined && x >= (this.pos + this.dura) * b.sampleRate) || (!this.loop && x >= d.length)) { this.fine(); break }
      if (this.loop) x %= d.length; const j = Math.floor(x), u = x - j, g = (j + 1) % d.length; l[i] = d[j] + (d[g] - d[j]) * u; r[i] = e ? e[j] + (e[g] - e[j]) * u : l[i]; x += k
    }
    this.x = x
  }
}
class Onda extends Fonte {
  constructor(c) { super(c); this.type = 'sine'; this.frequency = new Param(c, 440); this.f = 0 }
  fai() {
    const { l, r, c } = this, R = c.sampleRate; l.fill(0); this.mono = true; if (this.t0 === undefined || this.via) return r.fill(0)
    const [a, b] = this.estremi(this.frequency), D = 2 ** (this.detune.a(c.t) / 1200)
    for (let i = 0; i < N; i++) { const t = c.t + i / R; if (t < this.t0) continue; if (t >= (this.t1 ?? Infinity)) { this.fine(); break } const f = this.f; l[i] = this.type === 'sine' ? Math.sin(2 * Math.PI * f) : this.type === 'square' ? f < .5 ? 1 : -1 : this.type === 'triangle' ? 1 - 4 * Math.abs(((f + .25) % 1) - .5) : 2 * ((f + .5) % 1) - 1; this.f = (f + (a + (b - a) * i / N) * D / R) % 1 }
    r.set(l)
  }
}
class Memoria { constructor(ch, n, sr) { this.numberOfChannels = ch; this.length = n; this.sampleRate = sr; this.duration = n / sr; this.d = Array.from({ length: ch }, () => new Float32Array(n)) } getChannelData(i) { return this.d[i] } copyToChannel(a, i) { this.d[i].set(a) } }

export class ContestoFinto {
  constructor(sr = 48000) { this.sampleRate = sr; this.blocco = 0; this.t = 0; this.nodi = 0; this.avviate = 0; this.tutti = []; this.vive = new Set(); this.eventi = []; this.dopo = []; this.state = 'running'; this.destination = this.nuovo(new Nodo(this)) }
  get currentTime() { return this.t }
  nuovo(n) { this.tutti.push(n); return n }
  resume() { return Promise.resolve() }
  createBuffer(ch, n, sr) { return new Memoria(ch, n, sr) }
  createGain() { return this.nuovo(new Gain(this)) }
  createStereoPanner() { return this.nuovo(new Pan(this)) }
  createBiquadFilter() { return this.nuovo(new Filtro(this)) }
  createWaveShaper() { return this.nuovo(new Piega(this)) }
  createDelay(m = 1) { return this.nuovo(new Ritardo(this, m)) }
  createDynamicsCompressor() { return this.nuovo(new Compressore(this)) }
  createBufferSource() { return this.nuovo(new Fonte(this)) }
  createOscillator() { return this.nuovo(new Onda(this)) }
  async decodeAudioData(b) { return decodifica(b) }
  /** Un blocco: riempie L e R da `da`. `spie` sono nodi del gioco da ascoltare a parte. */
  passo(L, R, da, spie = []) {
    this.blocco++; this.destination.tira(); for (const n of this.vive) n.tira(); for (const [n, a, b] of spie) { n.tira(); a.set(n.l, da); b.set(n.r, da) }
    while (this.dopo.length) this.dopo.pop().scrivi()
    L.set(this.destination.l, da); R.set(this.destination.r, da); this.t = this.blocco * N / this.sampleRate
    if (this.eventi.length) { for (const f of this.eventi.splice(0)) f(); this.tutti = this.tutti.filter(n => !n.via) }
  }
}
export function decodifica(b, sr = 24000, canali = 1) {
  const q = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', 'pipe:0', '-ac', String(canali), '-ar', String(sr), '-f', 'f32le', 'pipe:1'], { input: Buffer.from(b), maxBuffer: 1 << 30 }); if (q.status || !q.stdout?.length) throw Error('ffmpeg: ' + q.stderr)
  if (canali > 1) { const y = new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + (q.stdout.length & ~3))), m = new Memoria(canali, y.length / canali | 0, sr); for (let k = 0; k < canali; k++) for (let i = 0; i < m.length; i++) m.d[k][i] = y[i * canali + k]; return m }
  const m = new Memoria(1, q.stdout.length >> 2, sr); m.d[0].set(new Float32Array(q.stdout.buffer.slice(q.stdout.byteOffset, q.stdout.byteOffset + (q.stdout.length & ~3)))); return m
}
/** Caso ripetibile, contesto finto e file letti dal disco. */
export function allestisci(voci, seme = 7) {
  let s = seme >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  globalThis.AudioContext = ContestoFinto; globalThis.OfflineAudioContext = undefined
  globalThis.fetch = async (u) => { try { const b = readFileSync(voci + '/' + String(u).split('/').at(-1).replace('.m4a', '.ogg')); /* un m4a via pipe può non aprirsi: stesso suono dall'Opus */ return { ok: true, arrayBuffer: async () => b } } catch { return { ok: false } } }
}
export function wav(canali, sr) {
  const n = canali[0].length, c = canali.length, b = Buffer.alloc(44 + n * c * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40)
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(canali[k][i] * 32767))), 44 + (i * c + k) * 2)
  return b
}

// ───── le misure
const dB = x => 20 * Math.log10(x + 1e-9)
export function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] } } for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, C = new Float64Array(h), S = new Float64Array(h); for (let k = 0; k < h; k++) { C[k] = Math.cos(2 * Math.PI * k / L); S[k] = -Math.sin(2 * Math.PI * k / L) } for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * C[k] - im[b] * S[k], y = re[b] * S[k] + im[b] * C[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y } } }
/** Quanto un suono torna uguale a sé stesso: 0 mai, 1 copia esatta. Solo ritardi fra `min` e `max` secondi. */
export function ripetizione(y, sr, min = .5, max = 9) {
  let m = 0; for (const x of y) m += x; m /= y.length; let n = 1; while (n < 2 * y.length) n *= 2; const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < y.length; i++) re[i] = y[i] - m
  fft(re, im); for (let i = 0; i < n; i++) { re[i] = re[i] ** 2 + im[i] ** 2; im[i] = 0 } fft(re, im); let k = 0, dove = 0; for (let i = Math.round(min * sr); i < Math.min(y.length * .75, max * sr); i++) { const q = re[i] / re[0] * y.length / (y.length - i); if (q > k) { k = q; dove = i / sr } } return { quanto: +k.toFixed(3), ogni: +dove.toFixed(2) }
}
/** Livello, picco, campioni saturi e scatti: gradini fuori scala rispetto ai 20 ms attorno. */
export function misura(y, sr) {
  let e = 0, p = 0, saturi = 0, scatti = 0; for (const x of y) { e += x * x; const a = Math.abs(x); if (a > p) p = a; if (a >= .999) saturi++ }
  const f = Math.round(sr * .02); for (let i = 2; i + f < y.length; i += f) { let m = 0, s = 0; for (let j = i; j < i + f; j++) { const d = Math.abs(y[j] - 2 * y[j - 1] + y[j - 2]); s += d; if (d > m) m = d } if (m > .02 && m > 14 * s / f) scatti++ }
  return { rms: +dB(Math.sqrt(e / y.length)).toFixed(1), picco: +dB(p).toFixed(1), saturi, scatti }
}
export function inviluppo(y, sr, ms = 10) { const f = Math.round(sr * ms / 1000), o = new Float32Array(Math.floor(y.length / f)); for (let i = 0; i < o.length; i++) { let s = 0; for (let j = i * f; j < (i + 1) * f; j++) s += y[j] ** 2; o[i] = Math.sqrt(s / f) } return o }
