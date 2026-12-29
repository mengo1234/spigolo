// Il ruggito dello yeti: corde vocali enormi e rotte, una gola che si apre e si richiude, il fiato, e la valle che lo rimanda.
const R = 24000, pronte = new WeakMap()
/** Due secondi e mezzo di corde: colpi che perdono il passo, uno forte e uno debole, col fiato in mezzo. */
export function corde(c) {
  if (pronte.has(c)) return pronte.get(c); const L = R * 2.5, b = c.createBuffer(1, L, R), d = b.getChannelData(0); let t = 0, k = 0, deriva = 0, r = 0
  while (t < L) {
    deriva += (Math.random() - 0.5) * 0.16; deriva *= 0.9; const passo = R / 92 * (1 + deriva + 0.09 * (Math.random() - 0.5)), forza = (k++ % 2 ? 0.45 : 1) * (0.7 + 0.6 * Math.random()), da = Math.round(t), n = Math.round(passo * 1.7)
    for (let i = 0; i < n && da + i < L; i++) { const x = i / passo; d[da + i] += forza * (x < 0.6 ? Math.sin(Math.PI * x / 0.6) ** 2 : -0.9 * Math.exp(-(x - 0.6) * 9)) } t += passo
  }
  for (let i = 0; i < L; i++) { r += (Math.random() * 2 - 1 - r) * 0.5; d[i] = d[i] * 0.8 + r * 0.35 * (0.35 + Math.abs(d[i])) } const m = 300; for (let i = 0; i < m; i++) { d[i] *= i / m; d[L - 1 - i] *= i / m } pronte.set(c, b); return b
}
/** forza 0..1; lontano 0..1. */
export function ruggisci(suono, forza = 1, lontano = 0) {
  const c = suono.c; if (!c) return; const t = c.currentTime + 0.01, dura = 1.7 + 0.7 * Math.random(), r = 0.85 + 0.25 * Math.random(), s = c.createBufferSource(), entra = c.createGain(), g = c.createGain(), vol = 0.62 * forza * (1 - 0.7 * lontano), picco = 0.18 + 0.1 * Math.random()
  s.buffer = corde(c); const P = s.playbackRate; P.setValueAtTime(0.62 * r, t); P.linearRampToValueAtTime(1.18 * r, t + picco); P.linearRampToValueAtTime(0.95 * r, t + dura * 0.55); P.linearRampToValueAtTime(0.5 * r, t + dura)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.09); g.gain.linearRampToValueAtTime(vol * 0.82, t + dura * 0.6); g.gain.linearRampToValueAtTime(0, t + dura); s.connect(entra)
  // la gola: chiusa, spalancata, di nuovo chiusa. Le risonanze sono basse perché è lunga il doppio della nostra
  for (const [a, b, q, k] of [[210, 430, 2.2, 1.5], [520, 880, 3.2, 1.25], [1250, 1650, 4, 0.8], [2300, 2700, 3.5, 0.45]]) { const f = c.createBiquadFilter(), w = c.createGain(), F = f.frequency; f.type = 'bandpass'; f.Q.value = q; w.gain.value = k; F.setValueAtTime(a, t); F.linearRampToValueAtTime(b, t + picco + 0.08); F.linearRampToValueAtTime(b * 0.93, t + dura * 0.55); F.linearRampToValueAtTime(a * 0.9, t + dura); entra.connect(f).connect(w).connect(g) }
  const petto = c.createBiquadFilter(); petto.type = 'lowpass'; petto.frequency.value = 130; entra.connect(petto).connect(g); const via = [g]; g.connect(suono.g)
  for (const [q, v, f, p] of [[0.38, 0.3, 1300, -0.7], [0.81, 0.2, 800, 0.75], [1.36, 0.12, 520, -0.3]]) { const D = c.createDelay(2), k = c.createBiquadFilter(), w = c.createGain(), l = c.createStereoPanner(); D.delayTime.value = q * (0.93 + 0.14 * Math.random()); k.type = 'lowpass'; k.frequency.value = f; w.gain.value = v; l.pan.value = p; g.connect(D).connect(k).connect(w).connect(l).connect(suono.g); via.push(l) }
  s.start(t, Math.random() * 0.2); s.stop(t + dura); setTimeout(() => { for (const n of via) n.disconnect() }, (dura + 2.5) * 1000)
}
