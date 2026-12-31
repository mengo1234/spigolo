// Da una maglia di three.js ai numeri che servono a tu-elenchi.js. Sta da solo perché lo usa anche l'operaio: per ogni pezzo sono milioni di conti, e nel filo del gioco facevano uno scatto.
export const PIEGA = .4
const fila = (a, k, s = 1) => { const n = a.count, r = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) r[i * k + c] = a.getComponent(i, c) * s; return r }
/** Quello che serve all'operaio. scala: quanti metri fa un'unità della maglia. */
export function dati(g, scala = 1) {
  const A = g.attributes, P = fila(A.position, 3, scala), M = [], u = A.uv ?? A.metri
  for (const q of g.morphAttributes.position ?? []) { const m = fila(q, 3, scala); if (!g.morphTargetsRelative) for (let i = 0; i < m.length; i++) m[i] -= P[i]; M.push(m) }
  if (A.giuP) { const m = fila(A.giuP, 3, scala); for (let i = 0; i < m.length; i++) m[i] -= P[i]; M.push(m) }
  // la stoffa che segue le ossa: due piegature finte (ogni osso va per conto suo di PIEGA metri). Un elenco che le sbaglia non passa, così gomiti e ginocchia si piegano uguali
  if (A.skinIndex && A.skinWeight) for (const seme of [1, 2]) { const m = new Float32Array(P.length); for (let i = 0; i < A.position.count; i++) for (let e = 0; e < 4; e++) { const w = A.skinWeight.getComponent(i, e), b = A.skinIndex.getComponent(i, e); if (w) for (let c = 0; c < 3; c++) m[i * 3 + c] += w * PIEGA * Math.sin((b + 1) * (2.4 + c * 1.7) * seme + c) } M.push(m) }
  return { I: Uint32Array.from(g.index.array), n: A.position.count, P, Q: A.normal && fila(A.normal, 3), U: u && fila(u, 2), M }
}
const nudo = (a) => ({ v: a.array.byteLength === a.array.buffer.byteLength ? a.array : a.array.slice(), passo: a.itemSize, count: a.count, norma: !!a.normalized })
/** I vertici di chi scia che serviranno a `spoglia`: finché un pezzo non ha i suoi elenchi la copia nella pagina resta (una-copia.js), se no andrebbe riletta dalla scheda. */
export function daTenere(gruppo) {
  const S = new Set(); gruppo?.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.userData.corto || !(g.index?.count >= 4500)) return; for (const k of ['normal', 'uv', 'metri', 'giuP', 'skinIndex', 'skinWeight']) { const a = g.attributes[k]; if (a) S.add(a.data ?? a) } for (const a of g.morphAttributes.position ?? []) S.add(a.data ?? a) }); return S
}
/** Solo i numeri della maglia, da mandare all'operaio così come sono. */
export function spoglia(g) {
  const A = {}; for (const k of ['position', 'normal', 'uv', 'metri', 'giuP', 'skinIndex', 'skinWeight']) { const a = g.attributes[k]; if (a) A[k] = a.isInterleavedBufferAttribute ? { v: fila(a, a.itemSize), passo: a.itemSize, count: a.count, norma: false } : nudo(a) }
  return { A, i: nudo(g.index), M: (g.morphAttributes.position ?? []).map((a) => a.isInterleavedBufferAttribute ? { v: fila(a, 3), passo: 3, count: a.count, norma: false } : nudo(a)), relativi: g.morphTargetsRelative }
}
/** E dall'altra parte: una maglia finta, quanto basta a `dati`. */
export function rivesti({ A, i, M, relativi }) {
  const letto = ({ v, passo, count, norma }) => { const m = !norma ? 1 : { Int8Array: 127, Uint8Array: 255, Uint8ClampedArray: 255, Int16Array: 32767, Uint16Array: 65535 }[v.constructor.name] ?? 1; return { array: v, count, getComponent: (k, c) => m === 1 ? v[k * passo + c] : Math.max(v[k * passo + c] / m, -1) } }
  return { attributes: Object.fromEntries(Object.entries(A).map(([k, a]) => [k, letto(a)])), index: letto(i), morphAttributes: M.length ? { position: M.map(letto) } : {}, morphTargetsRelative: relativi }
}
