// Le mani e i guanti della gente visti da vicino: la maglia del file (poche facce) si infittisce solo dove curva, seguendo la rotondità, così le dita sono tonde.
// Nei guanti le coordinate del disegno diventano: u quanto si è lontani dal polso, v da che parte si guarda (0 palmo, .5 cucitura sul fianco, 1 dorso). Le legge persone-corpo.js.
import { SCALA, PASSO } from './capelli.js'
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Da metri lungo la mano a u e ritorno: u = (h + .08) / .32. */
export const GUANTO = { da: .08, largo: .32 }
/** B: i dati di persone.bin; z: il pezzo; ossa: le posizioni a riposo (RIPOSO) e INDICE. */
export function mani(B, z, ossa, I, guanto) {
  const [v0, n, i0, m] = z.liv[0], V = []; let T = Array.from({ length: m }, (_, k) => B.i[i0 + k])
  for (let k = 0; k < n; k++) { const o = (v0 + k) * PASSO, h = o >> 1; V.push({ p: [0, 1, 2].map((a) => B.i16[h + a] * SCALA), n: uni([0, 1, 2].map((a) => B.i8[o + 6 + a])), t: B.u8[o + 9], u: B.u16[h + 5] / 65535, v: B.u16[h + 6] / 65535, o: [...B.u8.subarray(o + 14, o + 18)], w: [...B.u8.subarray(o + 18, o + 22)] }) }
  { const M = new Map(); for (const q of V) { const k = q.p.map((x) => Math.round(x * 4000)).join(); q.k = k; const g = M.get(k) ?? [0, 0, 0]; M.set(k, g.map((x, i) => x + q.n[i])) } for (const q of V) q.n = uni(M.get(q.k)) }
  for (const [curva, lungo, corto] of [[.95, .0090, .0032]]) { const gia = new Map(), N = [], mezzo = (a, b) => {
    const A = V[a], C = V[b], d = meno(C.p, A.p), l = Math.hypot(...d); if (l < corto || (l < lungo && dot(A.n, C.n) > curva)) return -1; const k = a < b ? a * 65536 + b : b * 65536 + a; if (gia.has(k)) return gia.get(k)
    const W = new Map(); for (const q of [A, C]) q.o.forEach((o, i) => W.set(o, (W.get(o) ?? 0) + q.w[i])); const w = [...W].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4), s = w.reduce((x, y) => x + y[1], 0) || 1; while (w.length < 4) w.push([0, 0])
    const M = A.p.map((x, i) => (x + C.p[i]) / 2), da = dot(A.n, meno(M, A.p)), db = dot(C.n, meno(M, C.p)), q = { p: M.map((x, i) => x - (da * A.n[i] + db * C.n[i]) / 4), n: uni(A.n.map((x, i) => x + C.n[i])), t: A.t, u: (A.u + C.u) / 2, v: (A.v + C.v) / 2, o: w.map((x) => x[0]), w: w.map((x) => Math.round(255 * x[1] / s)) }; q.w[0] += 255 - q.w.reduce((x, y) => x + y, 0); V.push(q); gia.set(k, V.length - 1); return V.length - 1 }
    for (let k = 0; k < T.length; k += 3) { const [a, b, d] = [T[k], T[k + 1], T[k + 2]], x = mezzo(a, b), y = mezzo(b, d), w = mezzo(d, a), q = (x >= 0) + (y >= 0) + (w >= 0)
      if (!q) N.push(a, b, d); else if (q === 3) N.push(a, x, w, x, b, y, w, y, d, x, y, w); else if (q === 1) x >= 0 ? N.push(a, x, d, x, b, d) : y >= 0 ? N.push(a, b, y, a, y, d) : N.push(a, b, w, w, b, d); else x < 0 ? N.push(a, b, y, a, y, w, w, y, d) : y < 0 ? N.push(a, x, w, x, b, d, x, d, w) : N.push(a, x, d, x, b, y, x, y, d) } T = N }
  if (guanto) for (const l of ['L', 'R']) { // dove sta ogni punto: il segmento di dito più vicino, o il palmo
    const o = (e) => ossa[I[`${l}_${e}`]], s = l === 'L' ? 1 : -1, W = o('Hand'), d = uni(meno(o('Finger2'), W)); let a = meno(o('Finger1'), o('Finger4')); a = uni(a.map((x, i) => x - dot(a, d) * d[i])); const c = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]].map((x) => -x * s), seg = []
    for (let f = 0; f < 5; f++) { const A = [0, 1, 2].map((g) => o(`Finger${f}${g || ''}`)); A.push(A[2].map((x, i) => x + (x - A[1][i]) * .9)); let h = dot(meno(A[0], W), d); for (let g = 0; g < 3; g++) { const e = meno(A[g + 1], A[g]), L = Math.hypot(...e); seg.push({ a: A[g], e: uni(e), L, h, f, g }); h += L } }
    for (const q of V) { if (Math.sign(q.p[0]) !== s) continue; let best = null, bd = .017; for (const g of seg) { const r = meno(q.p, g.a), t = dot(r, g.e); if (t < (g.g ? -.002 : .006) || t > g.L + .012) continue; const x = r.map((y, i) => y - g.e[i] * t), D = Math.hypot(...x); if (D < bd) { bd = D; best = { h: g.h + t, q: dot(x, c) / Math.max(.004, D), f: g.f } } }
      const r = meno(q.p, W), h = best ? best.h : dot(r, d), lato = dot(q.n, c), dorso = best ? .5 * best.q + .5 * lato : lato; q.v = .5 + .5 * Math.max(-1, Math.min(1, dorso))
      // imbottitura: nocche e dorso gonfi, il cinturino al polso stringe
      const g = S(.1, .6, dorso) * (.0022 * Math.exp(-(((h - .088) / .012) ** 2)) * (best?.f === 0 ? 0 : 1) + .0012 * S(.02, .05, h)) - .0018 * Math.exp(-(((h - .004) / .011) ** 2)); q.p = q.p.map((x, i) => x + q.n[i] * g)
      // La distanza lungo la falange più vicina serve per l'imbottitura.
      // Per il disegno salterebbe di diversi mm fra pollice, mano e dita.
      // Proietta invece sullo stesso asse il guanto già imbottito. Il primo
      // solco precede di 2 mm il centro del dorso, quello delle nocche segue
      // la convessità del guanto. Al cinturino restano le quote originali.
      const pelle = meno(q.p, W), quota = dot(pelle, d)
      const stampa = S(.014, .032, quota), nocche = S(.047, .070, quota)
      const rilievo = .64 * Math.max(0, dot(pelle, c))
      const anticipo = (.002 + (rilievo - .002) * nocche) * S(.118, .090, quota)
      const u = h + (quota + anticipo - h) * stampa
      q.u = Math.min(1, Math.max(0, (u + GUANTO.da) / GUANTO.largo))
    }
  }
  const b = new ArrayBuffer(V.length * PASSO), i16 = new Int16Array(b), u16 = new Uint16Array(b), i8 = new Int8Array(b), u8 = new Uint8Array(b)
  V.forEach((q, k) => { const o = k * PASSO, h = o >> 1; for (let a = 0; a < 3; a++) { i16[h + a] = Math.round(q.p[a] / SCALA); i8[o + 6 + a] = Math.round(q.n[a] * 127) } u8[o + 9] = q.t; u16[h + 5] = q.u * 65535; u16[h + 6] = q.v * 65535; for (let a = 0; a < 4; a++) { u8[o + 14 + a] = q.o[a]; u8[o + 18 + a] = q.w[a] } })
  return { i16, i8, u8, i: new Uint16Array(T), v0: 0, n: V.length, i0: 0, m: T.length, strato: guanto ? 12 : z.strato }
}
