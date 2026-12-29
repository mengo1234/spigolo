// Fischio, accendino e sbuffo, calcolati la prima volta che servono e poi tenuti. Nessun campione.
//   vivo.manda('fumo', { che: 'fischio'|'accendino'|'sbuffo', variante?, x, y, z, forza? })   poi nel fatto si trovano `suonato`, `variante`, `dura` e, per l'accendino, `accesa`
import { vivo as mondo } from './vivo.js'
const R = 32000, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), caso = (a, b) => a + (b - a) * Math.random(), liscio = (x) => { x = limita(x); return x * x * (3 - 2 * x) }
const tela = (s) => new Float32Array(Math.ceil(s * R))
/** Rumore in una fascia che può spostarsi (f: numero o funzione del tempo). Stessa forza a ogni altezza, niente rimbombo sotto. */
function fascia(y, da, dura, f, q, vol) {
  let a = 0, b = 0; const n = Math.min(y.length, Math.round((da + dura) * R)), i0 = Math.round(da * R), F = typeof f === 'function' ? f : () => f; let c = 0, r = 0
  for (let i = i0; i < n; i++) { const t = (i - i0) / R; if ((i - i0) % 32 === 0) { const w = 2 * Math.PI * Math.min(F(t), R * 0.45) / R; r = Math.exp(-w / (2 * q)); c = 2 * r * Math.cos(w) } const x = (Math.random() * 2 - 1) * Math.sqrt(1 - r) + c * a - r * r * b; y[i] += (x - b) * vol(t); b = a; a = x }
}
function metallo(y, da, modi, vol) { const i0 = Math.round(da * R); for (const [f, k, s] of modi) { const n = Math.min(y.length, i0 + Math.round(s * 7 * R)), p = 2 * Math.PI * f / R; for (let i = i0; i < n; i++) y[i] += vol * k * Math.sin(p * (i - i0)) * Math.exp(-(i - i0) / R / s) * Math.min(1, (i - i0) / 12) } }

// ───────── il fischio: note = [inizio, fine, [altezze lungo la nota], forza]; aria = quanto fiato si sente
const FISCHI = {
  chiama: { note: [[0, 0.2, [1450, 1900, 2350], 0.9], [0.27, 0.68, [2300, 2050, 1500], 1]], aria: 0.22 },          // «fiù-fiò»: ehi, vieni qui
  corto: { note: [[0, 0.17, [1750, 2600], 1]], aria: 0.3 },                                                       // uno solo, all'insù
  dolce: { note: [[0, 0.13, [1650, 1720], 0.7], [0.2, 0.34, [1640, 1700], 0.75]], aria: 0.55 },                    // due piccoli, a mezza bocca
  dita: { note: [[0, 0.24, [1900, 3050, 3000], 1], [0.3, 0.86, [2100, 3250, 3150, 1900], 1]], aria: 0.12, forte: 1 }, // con due dita, si sente da un versante all'altro
  distratto: { note: [[0, 0.3, [1320, 1480], 0.6], [0.34, 0.56, [1660, 1650], 0.65], [0.6, 1.15, [1480, 1310, 1240], 0.6]], aria: 0.42 }, // fra sé e sé
}
function fischio(nome) {
  const { note, aria, forte = 0 } = FISCHI[nome], y = tela(note.at(-1)[1] + 0.09); let ph = 0
  for (const [a, b, h, k] of note) {
    const n = b - a, alt = (u) => { const x = limita(u) * (h.length - 1), i = Math.min(h.length - 2, Math.floor(x)); return h[i] * (h[i + 1] / h[i]) ** liscio(x - i) }, inv = (t) => liscio(t / 0.03) * liscio((n - t) / 0.06) * (0.85 + 0.15 * Math.sin(t * 9)); let vaga = 0, tr = 0
    for (let i = 0; i < n * R; i++) { const t = i / R; if (i % 64 === 0) { vaga = vaga * 0.92 + (Math.random() - 0.5) * 0.006; tr = 0.006 * Math.sin(2 * Math.PI * 5.5 * t) * liscio((t - 0.15) / 0.2) } ph += 2 * Math.PI * alt(t / n) * (1 + vaga + tr) / R; const e = inv(t) * k; y[Math.round(a * R) + i] += e * (0.5 * Math.sin(ph) + (0.05 + 0.16 * forte) * Math.sin(2 * ph) + 0.07 * forte * Math.sin(3 * ph)) }
    fascia(y, a, n + 0.02, (t) => alt(t / n), 9, (t) => 0.5 * aria * k * liscio(t / 0.02) * liscio((n + 0.02 - t) / 0.05)); fascia(y, Math.max(0, a - 0.01), n + 0.05, 5200, 0.7, (t) => 0.25 * aria * k * liscio(t / 0.015) * liscio((n + 0.05 - t) / 0.06)) // il fiato che passa accanto alla nota
  }
  return { y, vol: 0.16 + 0.3 * forte }
}

// ───────── l'accendino: rotella, scintilla, gas che prende. `prove`: quante volte la rotella gira a vuoto
const ACCENDINI = { subito: { prove: [], }, secondo: { prove: [0.42] }, terzo: { prove: [0.36, 0.5] }, metallo: { prove: [], coperchio: 1 }, vento: { prove: [0.3, 0.27, 0.46], muore: 1 } }
function accendino(nome) {
  const { prove, coperchio, muore } = ACCENDINI[nome], prima = coperchio ? 0.34 : 0.02, scatti = [prima]; for (const p of prove) scatti.push(scatti.at(-1) + p * caso(0.9, 1.1))
  const prende = scatti.at(-1) + 0.085, fine = prende + (muore ? 0.42 : 0.95), y = tela(fine + (coperchio ? 0.5 : 0.1))
  if (coperchio) { metallo(y, 0.01, [[2350, 1, 0.035], [3920, 0.7, 0.05], [6150, 0.45, 0.03]], 0.2); fascia(y, 0.01, 0.03, 3500, 1, (t) => 0.5 * Math.exp(-t * 160)); metallo(y, fine + 0.12, [[1480, 1, 0.03], [2890, 0.8, 0.028], [4700, 0.4, 0.02]], 0.3); fascia(y, fine + 0.12, 0.04, 1900, 0.8, (t) => 0.8 * Math.exp(-t * 130)) }
  for (const a of scatti) { // la zigrinatura: denti sempre più fitti sotto il pollice
    let t = a; for (let i = 0; i < 17; i++) { const k = caso(0.35, 0.8) * (0.5 + i / 24), f = caso(3300, 5200); fascia(y, t, 0.006, f, 1.4, (q) => k * Math.exp(-q * 900)); t += 0.0072 * (1.25 - i * 0.035) * caso(0.75, 1.25) }
    fascia(y, a, 0.1, 6800, 0.8, (q) => 0.13 * liscio(q / 0.03) * Math.exp(-Math.max(0, q - 0.06) * 60)); metallo(y, t, [[1250, 0.6, 0.008], [2700, 0.5, 0.006]], 0.22) // la leva che batte in fondo
  }
  fascia(y, prende, fine - prende, 5600, 0.6, (t) => 0.05 * liscio(t / 0.03) * liscio((fine - prende - t) / 0.06)) // gas
  fascia(y, prende, 0.2, (t) => 260 + 500 * Math.exp(-t * 20), 0.9, (t) => 0.55 * liscio(t / 0.012) * Math.exp(-t * 26)) // prende: un «fup» piccolo
  let g = 0.5, v = 0.5; fascia(y, prende + 0.03, fine - prende - 0.03, (t) => 210 + 90 * Math.sin(t * 31), 0.7, (t) => { if (Math.random() < 0.0016) v = caso(0.25, 1); g += (v - g) * 0.0012; return 0.1 * g * liscio(t / 0.05) * liscio((fine - prende - 0.03 - t) / (muore ? 0.25 : 0.08)) }) // la fiamma trema
  return { y, vol: 0.5, accesa: prende, dopo: !muore }
}

// ───────── lo sbuffo: fiato che esce fra le labbra, senza voce. gola: risonanze della bocca, che si chiude piano
const SBUFFI = { lungo: { dura: 2.1, picco: 0.18, f: [620, 1500] }, calmo: { dura: 1.35, picco: 0.3, f: [560, 1250] }, corto: { dura: 0.42, picco: 0.12, f: [780, 1900], botto: 1 }, naso: { dura: 1.15, picco: 0.25, f: [950, 2300], naso: 1 }, anelli: { dura: 1.3, colpi: 3, f: [430, 900], botto: 1 } }
function sbuffo(nome) {
  const { dura, picco, f, botto, naso, colpi = 1 } = SBUFFI[nome], y = tela(dura + 0.12), passo = colpi > 1 ? dura / colpi : 0
  for (let j = 0; j < colpi; j++) {
    const da = 0.01 + j * passo, D = colpi > 1 ? 0.2 : dura, top = colpi > 1 ? 0.02 : picco, e = (t) => (t < top ? liscio(t / top) : liscio((D - t) / (D - top)) ** 1.25); let tr = 1, v = 1; const trema = () => { if (Math.random() < 0.0011) v = caso(0.78, 1.12); return tr += (v - tr) * 0.002 }, chiude = (t) => 1 - 0.3 * (t / D)
    fascia(y, da, D, (t) => f[0] * chiude(t), 1.6, (t) => 0.8 * e(t) * trema()); fascia(y, da, D, (t) => f[1] * chiude(t), 2, (t) => 0.5 * e(t) * tr); fascia(y, da, D, naso ? 3600 : 5400, 0.6, (t) => (naso ? 0.12 : 0.2) * e(t) ** 1.4 * tr)
    if (botto) fascia(y, da, 0.05, 240, 0.8, (t) => 0.6 * Math.exp(-t * 90) * liscio(t / 0.003)) // le labbra che si staccano
  }
  return { y, vol: 0.34 }
}
export const VARIANTI = { fischio: Object.keys(FISCHI), accendino: Object.keys(ACCENDINI), sbuffo: Object.keys(SBUFFI) }
/** Il suono nudo, senza contesto audio: { y, vol, accesa? } a `RITMO` campioni al secondo, picco 1. */
export const RITMO = R
export function forma(che, nome) { const q = { fischio, accendino, sbuffo }[che](nome); let m = 0, media = 0; for (const x of q.y) media += x; media /= q.y.length; for (let i = 0; i < q.y.length; i++) { q.y[i] -= media; m = Math.max(m, Math.abs(q.y[i])) } for (let i = 0; i < q.y.length; i++) q.y[i] *= Math.min(1, i / 60, (q.y.length - 1 - i) / 160) / m; return q }

export class SuoniFumo {
  /** dove(p) → { d, pan }: lo stesso dei suoni della montagna. */
  constructor(suono, dove = () => ({ d: 0, pan: 0 })) { this.s = suono; this.dove = dove; this.fatti = new Map(); this.ultima = {} }
  /** Si calcola tutto in disparte appena l'audio è acceso: mezzo secondo di conti che il gioco non deve sentire. */
  prepara() {
    if (this.lavoro || typeof Worker === 'undefined') return; const c = this.s?.c; if (c?.state !== 'running') return
    try {
      const w = this.lavoro = new Worker(new URL('./fumo.worker.js', import.meta.url), { type: 'module' }); w.onerror = () => w.terminate()
      w.onmessage = ({ data }) => { if (data.fine) return w.terminate(); this.tieni(data.che + data.nome, data.q) }
    } catch { this.lavoro = 'no' }
  }
  tieni(k, q) { if (this.fatti.has(k)) return this.fatti.get(k); q.b = this.s.c.createBuffer(1, q.y.length, R); q.b.getChannelData(0).set(q.y); q.y = null; this.fatti.set(k, q); return q }
  suona(che, m = {}) {
    const c = this.s?.c, L = VARIANTI[che]; if (!L || c?.state !== 'running' || !this.s.g) return null
    const lista = L.filter((n) => n !== this.ultima[che] && !(che === 'fischio' && n === 'dita') && n !== 'vento'), nome = L.includes(m.variante) ? m.variante : lista[Math.floor(Math.random() * lista.length)]; this.ultima[che] = nome // «dita» e «vento» solo a richiesta
    const q = this.fatti.get(che + nome) ?? this.tieni(che + nome, forma(che, nome))
    const p = m.x === undefined ? { d: 0, pan: 0 } : this.dove(m), passo = caso(0.955, 1.05), t = c.currentTime + Math.min(1.5, p.d / 343), vol = q.vol * limita(m.forza ?? 1, 0, 1.3) * caso(0.9, 1.05) / (1 + p.d / (nome === 'dita' ? 45 : che === 'fischio' ? 18 : 5)); m.suonato = true; m.variante = nome; m.dura = q.b.duration / passo; if (q.accesa) { m.accesa = t - c.currentTime + q.accesa / passo; m.resta = q.dopo }
    if (vol < 0.0015) return m; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createStereoPanner(); s.buffer = q.b; s.playbackRate.value = passo; f.type = 'lowpass'; f.frequency.value = 500 + 14000 * Math.exp(-p.d / 160); g.gain.value = vol; l.pan.value = p.pan; s.connect(f).connect(g).connect(l).connect(this.s.g); const via = [s, f, g, l]
    if (che === 'fischio') for (const [ritardo, k, taglio, lato] of nome === 'dita' ? [[0.47, 0.2, 2600, -0.6], [0.96, 0.12, 2000, 0.65]] : [[0.31, 0.07, 1900, 0.5]]) { const D = c.createDelay(1.2), e = c.createBiquadFilter(), w = c.createGain(), z = c.createStereoPanner(); D.delayTime.value = ritardo * caso(0.92, 1.08); e.type = 'lowpass'; e.frequency.value = taglio; w.gain.value = k; z.pan.value = lato; g.connect(D).connect(e).connect(w).connect(z).connect(this.s.g); via.push(D, e, w, z) } // la valle risponde
    s.start(t); if (che === 'fischio') { const fine = c.createBufferSource(); fine.buffer = q.b; fine.connect(D0(c, via)); fine.start(t + m.dura + 1.3); fine.stop(t + m.dura + 1.35); fine.onended = () => { for (const n of via) n.disconnect() } } else s.onended = () => { for (const n of via) n.disconnect() }
    return m
  }
  ascolta(vivo = mondo) { return vivo.su('fumo', (m) => { if (!m.suonato) this.suona(m.che, m) }) }
}
/** Un nodo muto: serve solo a sapere quando l'ultima eco è passata, con l'orologio dell'audio. */
function D0(c, via) { const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); via.push(g); return g }
