// Una macchina del traffico mandata su un punto di una stradina: la usano strade-passa.mjs (conti) e giro-fluido.mjs (foto). Le stradine sono a senso unico: se il punto è all'imbocco si arriva dall'altra strada e si svolta.
export const PUNTI = { unterdorf: [-379.3, -1473.1], maso: [-50, -1482], sala: [-41, -1306.9], fermata: [226.1, -1386.5], doppio: [768, -1533], chalet: [846, -1414], bivio: [338, -1406.4] }
/** Il punto della stradina più vicino a [x, z]. */
export const presso = (T, [x, z]) => { let b = null; T.tratti.forEach((o, t) => o.stretta && o.P.forEach(([a, , c], k) => { const d = Math.hypot(a - x, c - z); if (!b || d < b.d) b = { t, k, d } })); return b }
/** L'auto pronta a partire, una cinquantina di metri prima del punto b. */
export function manda(T, b, posa, seme = 5003) {
  const t = T.tratti[b.t], u = b.k < 40 ? t.capi[0] : null, c = { i: b.t, k: Math.max(1, b.k - 48), verso: 1, F: [], s: 8, v: 5, giro: 0, sterzo: 0, seme, posa, brio: 1, fermo: 0 }
  if (u) { const o = T.tratti[u.t], n = o.P.length, v = u.k > 52 ? 1 : -1; if (v > 0 || (!o.stretta && u.k < n - 52)) { c.i = u.t; c.verso = v; for (let k = u.k - 48 * v; k !== u.k - 7 * v; k += v) { c.k = k; T.punto(c, T.corsia(u.t, k, v)) } T.curva(c, b.t, 7, 1) } }
  if (!c.F.length) T.punto(c, T.corsia(b.t, c.k, 1)); T.allunga(c); T.metti(c, 0); T.auto.push(c); return c
}
