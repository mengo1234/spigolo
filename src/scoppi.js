// Tracce di scoppi per motori, eliche e pale. Un motore vero non è una nota: è una fila di colpi, ognuno un po' diverso dagli altri.
// Ogni traccia gira senza giunta (la coda dell'ultimo colpo finisce sopra il primo) e la velocità di lettura fa i giri.
// base: colpi al secondo a velocità 1 · n: colpi nella traccia · tono, cala: la risonanza dello scarico · schiocco: rumore del colpo · zoppo: quanto i colpi differiscono
const TIPI = {
  slitta: { base: 110, tono: 210, cala: 0.0075, schiocco: 0.5, soffio: 0.0022, zoppo: 0.3, tempo: 0.07, giro: 2 },
  gatto: { base: 44, tono: 82, cala: 0.017, schiocco: 0.42, soffio: 0.0035, zoppo: 0.22, tempo: 0.035, giro: 6 },
  elica: { base: 92, tono: 125, cala: 0.006, schiocco: 0.3, soffio: 0.004, zoppo: 0.12, tempo: 0.012, giro: 4 },
  pale: { base: 13, tono: 68, cala: 0.021, schiocco: 0.85, soffio: 0.018, zoppo: 0.18, tempo: 0.015, giro: 4 },
}
const LUNGHE = [47, 61], R = 24000, pronte = new WeakMap()
export const base = (tipo) => TIPI[tipo].base
export function scoppi(c, tipo, n) {
  let P = pronte.get(c); if (!P) pronte.set(c, P = new Map()); const chiave = tipo + n; if (P.has(chiave)) return P.get(chiave)
  const T = TIPI[tipo], passo = R / T.base, L = Math.round(n * passo), b = c.createBuffer(1, L, R), d = b.getChannelData(0), dura = Math.min(L, Math.round(R * T.cala * 5)), k1 = Math.exp(-1 / (R * T.cala)), k2 = Math.exp(-1 / (R * T.soffio))
  const cilindri = Array.from({ length: T.giro }, () => 1 + T.zoppo * (Math.random() - 0.5) * 1.4) // ogni cilindro ha il suo carattere, e torna ogni giro
  for (let k = 0; k < n; k++) {
    const da = Math.round((k + T.tempo * (Math.random() - 0.5)) * passo), forza = cilindri[k % T.giro] * (1 + T.zoppo * (Math.random() - 0.5)), w = 2 * Math.PI * T.tono * (1 + 0.06 * (Math.random() - 0.5)) / R, giro = 2 * Math.cos(w); let r = 0, e1 = forza, e2 = forza * T.schiocco, s0 = 0, s1 = -Math.sin(w), j = ((da % L) + L) % L
    for (let i = 0; i < dura; i++) { const su = i < 9 ? i / 9 : 1; r += (Math.random() * 2 - 1 - r) * 0.55; d[j] += su * (e1 * (s0 + 0.5 * s0 * Math.abs(s0)) + e2 * r); const s = giro * s0 - s1; s1 = s0; s0 = s; e1 *= k1; e2 *= k2; if (++j === L) j = 0 }
  }
  let m = 0, e = 0; for (const x of d) m += x; m /= L; for (let i = 0; i < L; i++) { d[i] -= m; e += d[i] ** 2 } const g = 0.22 / Math.sqrt(e / L); for (let i = 0; i < L; i++) d[i] *= g
  P.set(chiave, b); return b
}
/** Prepara le tracce una per volta appena c'è l'audio, così salire sulla slitta non fa scattare l'immagine. altri: altre cose da scaldare. */
export function prepara(c, altri = []) {
  const coda = [...altri, ...Object.keys(TIPI).flatMap((t) => LUNGHE.map((n) => () => scoppi(c, t, n)))], avanti = () => { const f = coda.shift(); if (!f || c.state === 'closed') return; try { f() } catch { return } setTimeout(avanti, 150) } // se non si può, ogni traccia nasce quando serve
  setTimeout(avanti, 1500)
}
/** Due file di scoppi alla stessa velocità e di lunghezza diversa: insieme tornano uguali solo dopo migliaia di colpi. */
export function fila(c, tipo, dove, lunghe = LUNGHE) {
  const S = lunghe.map((n) => { const s = c.createBufferSource(); s.buffer = scoppi(c, tipo, n); s.loop = true; s.connect(dove); s.start(); return s })
  return { giri(colpi, k = 0.05) { for (const s of S) s.playbackRate.setTargetAtTime(colpi / TIPI[tipo].base, c.currentTime, k) }, subito(colpi) { for (const s of S) s.playbackRate.value = colpi / TIPI[tipo].base }, stop(t) { for (const s of S) s.stop(t) }, S }
}
