// Le guarnizioni di gomma attorno ai vetri delle auto: una striscia nera che segue il bordo vero di ogni vetro, appena sopra, larga poco più di un dito.
// Si fanno al caricamento sulla maglia di primo piano (auto.js); chi taglia le porte (portiere-auto.js) taglia anche loro.

export const GOMMA = -1
/** P, N, F: posizioni (3), normali (n4 in ±32767), «fatto» (4) · I: indici dei soli vetri · da: altezza sotto cui i vetri sono fari.
 *  Restituisce { P, N, I }: punti e normali nuovi, indici da zero. Due file di quadrilateri: il piatto sul vetro e il labbro che scende sulla lamiera. */
export function guarnizioni(P, I, da, largo = 0.013, alto = 0.0028) {
  const chiave = (k) => [0, 1, 2].map((j) => Math.round(P[k * 3 + j] * 2000)).join(), punti = new Map(), p = [], di = (k) => { const c = chiave(k); let i = punti.get(c); if (i === undefined) { punti.set(c, i = p.length); p.push([P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]) } return i }
  const lati = new Map(), togli = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, per = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  for (let i = 0; i < I.length; i += 3) {
    const t = [di(I[i]), di(I[i + 1]), di(I[i + 2])]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue
    if (Math.max(...t.map((k) => p[k][1])) < da) continue; const n = uno(croce(togli(p[t[1]], p[t[0]]), togli(p[t[2]], p[t[0]])))
    for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], c = a < b ? a + '_' + b : b + '_' + a, q = lati.get(c); if (q) q.n++; else lati.set(c, { a, b, n: 1, N: n, c: t[(j + 2) % 3] }) }
  }
  const bordo = [...lati.values()].filter((q) => q.n === 1), capi = new Map()
  for (const q of bordo) { // verso l'interno del vetro, nel suo piano
    const d = uno(togli(p[q.b], p[q.a])); let v = uno(croce(q.N, d)); if (per(v, togli(p[q.c], p[q.a])) < 0) v = v.map((x) => -x); q.v = v
    if (q.N[0] * p[q.a][0] * 1.6 + q.N[1] * (p[q.a][1] - da + 0.2) + q.N[2] * p[q.a][2] * 0.4 < 0) q.N = q.N.map((x) => -x) // in fuori
    for (const k of [q.a, q.b]) { const s = capi.get(k) ?? { v: [0, 0, 0], n: [0, 0, 0], L: [] }; for (let j = 0; j < 3; j++) { s.v[j] += v[j]; s.n[j] += q.N[j] } s.L.push(v); capi.set(k, s) }
  }
  const fP = [], fN = [], fI = [], posto = new Map()
  const capo = (k) => { let o = posto.get(k); if (o !== undefined) return o; o = fP.length / 3; posto.set(k, o); const s = capi.get(k), n = uno(s.n), v = uno(s.v), m = Math.min(1.8, 1 / Math.max(0.5, per(v, s.L[0]))), A = p[k] // ad angolo la striscia resta larga uguale
    for (const [dentro, su] of [[-0.004, -0.004], [0.001, alto], [largo * 0.8, alto], [largo, -0.001]]) for (let j = 0; j < 3; j++) fP.push(A[j] + v[j] * dentro * m + n[j] * su)
    for (const k2 of [-0.8, -0.25, 0.25, 0.9]) fN.push(...uno([0, 1, 2].map((j) => n[j] + v[j] * k2))); return o }
  for (const q of bordo) { const a = capo(q.a), b = capo(q.b), A = p[q.a], giro = per(croce(togli(p[q.b], A), q.v), q.N) > 0; for (let j = 0; j < 3; j++) { const f = [a + j, b + j, b + j + 1, a + j, b + j + 1, a + j + 1]; fI.push(...(giro ? f : f.reverse())) } }
  return { P: fP, N: fN, I: fI, lati: bordo.length }
}
/** Le mette nella maglia di un modello: { P, n, t, c, I } come li legge auto.js. uv: un punto qualsiasi, il colore è dello shader. */
export function conGomme({ P, n, t, c, I }, vetri, da) {
  const pieni = I.length - vetri, G = guarnizioni(P, I.subarray(pieni), da), v = P.length / 3, k = G.P.length / 3; if (!k || v + k > 65535) return null
  const cresci = (T, a, b) => { const o = new T(a.length + b.length); o.set(a); o.set(b, a.length); return o }, n4 = [], f4 = []; for (let i = 0; i < k; i++) { n4.push(...[0, 1, 2].map((j) => Math.round(G.N[i * 3 + j] * 32767)), 0); f4.push(GOMMA, 0, 0, 0) }
  const i2 = new Uint16Array(I.length + G.I.length); i2.set(I.subarray(0, pieni)); i2.set(G.I.map((q) => q + v), pieni); i2.set(I.subarray(pieni), pieni + G.I.length)
  return { P: cresci(Float32Array, P, G.P), n: cresci(Int16Array, n, n4), t: cresci(Uint16Array, t, new Array(k * 2).fill(0)), c: cresci(Float32Array, c, f4), I: i2, lati: G.lati }
}
