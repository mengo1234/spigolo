// Una palla di neve che arriva addosso: giacca (tonfo imbottito), casco (guscio che risuona), viso (schiaffo bagnato). Più la farina che ricade.
// Tutto calcolato qui, campione per campione: nessuna registrazione. Si cuoce al primo colpo e poi resta (pochi millesimi, una volta).
export const FS = 24000
const VERSIONI = 4, TAU = 2 * Math.PI
function dado(seme) { let s = seme >>> 0; return () => { s = (s + 0x9e3779b9) >>> 0; let x = Math.imul(s ^ (s >>> 16), 0x21f0aaad); x = Math.imul(x ^ (x >>> 15), 0x735a2d97); return ((x ^ (x >>> 15)) >>> 0) / 4294967296 } }
/** Rumore fra due frequenze, che cala con `tau` secondi e sale in `su`. */
function soffio(y, r, da, basso, alto, tau, forza, su = 0.001) {
  const a = 1 - Math.exp(-TAU * alto / FS), b = 1 - Math.exp(-TAU * basso / FS), n0 = da * FS | 0; let l1 = 0, l2 = 0, h = 0
  for (let i = n0; i < y.length; i++) { const t = (i - n0) / FS, e = Math.exp(-t / tau); if (e < 1e-4) break; l1 += a * (r() * 2 - 1 - l1); l2 += a * (l1 - l2); h += b * (l2 - h); y[i] += (l2 - h) * e * Math.min(1, t / su) * forza }
}
function tono(y, da, f0, f1, tau, forza) { let w = 0; const n0 = da * FS | 0; for (let i = n0; i < y.length; i++) { const t = (i - n0) / FS, e = Math.exp(-t / tau); if (e < 1e-4) break; w += TAU * (f1 + (f0 - f1) * Math.exp(-t / 0.03)) / FS; y[i] += Math.sin(w) * e * Math.min(1, t / 0.0015) * forza } }
/** I pezzetti che si staccano e cadono: tanti granelli cortissimi, sempre più radi. */
function briciole(y, r, da, quanti, dura, basso, alto, forza) { for (let k = 0; k < quanti; k++) { const t = da + dura * r() ** 1.8; if (t < y.length / FS - 0.02) soffio(y, r, t, basso, alto * (0.6 + 0.6 * r()), 0.0015 + 0.005 * r(), forza * (0.25 + 0.75 * r()) * (1 - (t - da) / dura * 0.7), 0.0004) } }

const FARE = {
  giacca(y, r) { const k = 0.9 + 0.2 * r(); tono(y, 0, 150 * k, 66 * k, 0.05, 0.62); soffio(y, r, 0, 140, 1050 * k, 0.028, 2.6); soffio(y, r, 0.006 + 0.004 * r(), 300, 2300, 0.05, 0.75, 0.006); briciole(y, r, 0.025, 26, 0.26, 500, 3600, 0.85) },
  casco(y, r) { const k = 0.94 + 0.12 * r(); for (const [f, tau, a] of [[395, 0.034, 0.34], [830, 0.024, 0.26], [1490, 0.015, 0.17], [2620, 0.008, 0.1]]) tono(y, 0, f * k * 1.02, f * k, tau, a); tono(y, 0, 190, 105, 0.03, 0.3); soffio(y, r, 0, 700, 5200, 0.009, 1.5, 0.0004); soffio(y, r, 0.004, 250, 1700, 0.045, 0.8, 0.004); briciole(y, r, 0.02, 34, 0.3, 1300, 6200, 0.75) },
  viso(y, r) { const k = 0.92 + 0.16 * r(); tono(y, 0, 210 * k, 120 * k, 0.018, 0.22); soffio(y, r, 0, 500, 3300 * k, 0.013, 2.4, 0.0005); soffio(y, r, 0.009 + 0.004 * r(), 350, 1900, 0.05, 1.05, 0.004); briciole(y, r, 0.03, 20, 0.2, 900, 4800, 0.6) },
  farina(y, r) { soffio(y, r, 0, 2600, 8000, 0.16, 0.5, 0.07); briciole(y, r, 0.03, 70, 0.62, 2400, 8500, 0.6) },
}
/** I campioni di un colpo. `versione` cambia ogni grano, non il carattere. */
export function palla(dove, versione = 0) {
  const y = new Float32Array(FS * (dove === 'farina' ? 0.75 : 0.42) | 0); FARE[dove](y, dado(1 + versione * 7919 + dove.length * 104729 + dove.charCodeAt(0)))
  let e = 0; for (const v of y) e = Math.max(e, Math.abs(v)); const g = 0.86 / e, coda = FS * 0.04 | 0; for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, (y.length - 1 - i) / coda); return y
}

const PRONTE = new WeakMap()
/** suono: { c, g }. dove: 'giacca' | 'casco' | 'viso'. vicino 0…1, forza 0,35…1,3. mio: ha preso te, e la farina ti ricade addosso. */
export function pallaAddosso(suono, dove, vicino = 1, forza = 1, mio = false) {
  const { c, g } = suono; if (!c || !FARE[dove]) return; let P = PRONTE.get(c); if (!P) PRONTE.set(c, (P = { buf: {}, ultima: {} }))
  const k = Math.min(1, Math.max(0, vicino)), f = Math.min(1.3, Math.max(0.35, forza))
  const suona = (che, vol, taglio, quando) => {
    let v = Math.random() * VERSIONI | 0; if (v === P.ultima[che]) v = (v + 1) % VERSIONI; P.ultima[che] = v
    const b = (P.buf[che + v] ??= (() => { const y = palla(che, v), q = c.createBuffer(1, y.length, FS); q.getChannelData(0).set(y); return q })()), s = c.createBufferSource(), h = c.createBiquadFilter(), G = c.createGain()
    s.buffer = b; s.playbackRate.value = (1.06 - 0.09 * f) * (0.97 + 0.06 * Math.random()); h.type = 'lowpass'; h.Q.value = 0.5; h.frequency.value = taglio; G.gain.value = vol; s.connect(h).connect(G).connect(g); s.onended = () => { s.disconnect(); h.disconnect(); G.disconnect() }; s.start(c.currentTime + quando)
  }
  suona(dove, 0.62 * f ** 0.8 * (0.08 + 0.92 * k ** 1.4), (380 + 11000 * k ** 1.6) * (0.7 + 0.3 * f), 0) // da lontano resta la parte bassa; più è forte, più è chiaro
  if (mio) suona('farina', 0.1 + 0.06 * f, 9000, 0.1)
}
