// Le teste a riposo, ritoccate una volta sola quando si caricano: cranio tondo al posto dei capelli scolpiti del modello d'origine, e più punti dove il profilo si vedeva a spigoli.
import { CRANI, MAGLIE, PASSO, SCALA, normaleCranio, sulCranio } from './capelli.js'
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, uni = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }
/** Quanto un punto appartiene al cranio (1) o al viso, alle orecchie, al collo (0). */
function calotta([x, y, z]) { const an = Math.abs(Math.atan2(x, z - .008)) * 180 / Math.PI, da = an < 60 ? 1.722 : an < 75 ? 1.722 - (an - 60) * .0006 : an < 112 ? 1.713 : 1.713 - Math.min(1, (an - 112) / 26) * .075; return S(da, da + (an < 75 ? .036 : .022), y) }
/** Prende un pezzo nel formato di persone.bin e ne restituisce uno nuovo. fini: lunghezza (m) oltre cui un lato si divide, per ogni passata. */
export function ritocca(B, [v0, n, i0, m], testa, fini) {
  const c = CRANI[testa], V = [], I = Array.from({ length: m }, (_, k) => B.i[i0 + k])
  for (let k = 0; k < n; k++) { const o = (v0 + k) * PASSO, h = o >> 1, u = B.u16[h + 5] / 65535, v = B.u16[h + 6] / 65535; V.push({ p: [B.i16[h] * SCALA, B.i16[h + 1] * SCALA, B.i16[h + 2] * SCALA], n: uni([B.i8[o + 6], B.i8[o + 7], B.i8[o + 8]]), t: B.u8[o + 9], u, v, o: [...B.u8.subarray(o + 14, o + 18)], w: [...B.u8.subarray(o + 18, o + 22)], fermo: u < .36 && v > .6 }) }
  const tondo = (q) => { if (q.fermo) return; const k = calotta(q.p); if (k <= 0) return; const p = sulCranio(q.p, c), f = normaleCranio(q.p, c); q.p = q.p.map((x, a) => x + (p[a] - x) * k); q.n = uni(q.n.map((x, a) => x + (f[a] - x) * k)) }; V.forEach(tondo)
  let T = I; for (const soglia of fini) { const gia = new Map(), nuovi = [], mezzo = (a, b) => {
    if (V[a].fermo || V[b].fermo) return -1; const A = V[a], C = V[b], l = Math.hypot(A.p[0] - C.p[0], A.p[1] - C.p[1], A.p[2] - C.p[2]); if (l < soglia || A.n[0] * C.n[0] + A.n[1] * C.n[1] + A.n[2] * C.n[2] > .992 - (l > .02 ? .004 : 0)) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a; if (gia.has(k)) return gia.get(k)
    const M = A.p.map((x, i) => (x + C.p[i]) / 2), da = A.n.reduce((s, x, i) => s + x * (M[i] - A.p[i]), 0), db = C.n.reduce((s, x, i) => s + x * (M[i] - C.p[i]), 0), p = M.map((x, i) => x - .62 * (da * A.n[i] + db * C.n[i]) / 2), W = new Map(); for (const q of [A, C]) q.o.forEach((o, i) => W.set(o, (W.get(o) ?? 0) + q.w[i])); const w = [...W].sort((x, y) => y[1] - x[1]).slice(0, 4), s = w.reduce((x, y) => x + y[1], 0) || 1; while (w.length < 4) w.push([0, 0])
    const q = { p, n: uni(A.n.map((x, i) => x + C.n[i])), t: A.t, u: (A.u + C.u) / 2, v: (A.v + C.v) / 2, o: w.map((x) => x[0]), w: w.map((x) => Math.round(255 * x[1] / s)), fermo: false }; q.w[0] += 255 - q.w.reduce((x, y) => x + y, 0); tondo(q); V.push(q); gia.set(k, V.length - 1); return V.length - 1 }
    for (let k = 0; k < T.length; k += 3) { const [a, b, d] = [T[k], T[k + 1], T[k + 2]], x = mezzo(a, b), y = mezzo(b, d), z = mezzo(d, a), q = (x >= 0) + (y >= 0) + (z >= 0)
      if (!q) nuovi.push(a, b, d); else if (q === 3) nuovi.push(a, x, z, x, b, y, z, y, d, x, y, z); else if (q === 1) x >= 0 ? nuovi.push(a, x, d, x, b, d) : y >= 0 ? nuovi.push(a, b, y, a, y, d) : nuovi.push(a, b, z, z, b, d); else x < 0 ? nuovi.push(a, b, y, a, y, z, z, y, d) : y < 0 ? nuovi.push(a, x, z, x, b, d, x, d, z) : nuovi.push(a, x, d, x, b, y, x, y, d) } T = nuovi }
  if (fini.length) MAGLIE[testa] = { V, T }
  const b = new ArrayBuffer(V.length * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b)
  V.forEach((q, k) => { const o = k * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(q.p[a] / SCALA); i8[o + 6 + a] = Math.round(q.n[a] * 127) } u8[o + 9] = q.t; u16[h + 5] = Math.round(q.u * 65535); u16[h + 6] = Math.round(q.v * 65535); for (let a = 0; a < 4; a++) { u8[o + 14 + a] = q.o[a]; u8[o + 18 + a] = q.w[a] } })
  return { i16, i8, u8, i: new Uint16Array(T), v0: 0, n: V.length, i0: 0, m: T.length }
}
