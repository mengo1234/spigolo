// Gli elenchi corti di triangoli per edifici e stazioni da lontano (src/magri.js). Lavora negli operai, mai nella pagina.
// La riduzione è di meshoptimizer (MIT, Arseny Kapoulkine), che sta dentro three.js: tiene i vertici che ci sono e garantisce l'errore.
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'

export const ERRORI = [0.08, 0.2, 0.5] // metri
export const pronta = M.ready
/** Solo per l'ombra, solo sui telefoni (src/ombre-magre.js): conta la sagoma, non le tinte. Le pareti lisce, spezzate per gli angoli scuri, tornano di pochi triangoli. Errore garantito in metri, sotto un punto della carta (4 cm). */
export const TELEFONO = /android|iphone|ipad|mobile/i.test(globalThis.navigator?.userAgent ?? ''), OMBRA = 0.02
export function perOmbra(p, i, minimo = 1500) {
  if (!M.supported || !i || i.length / 3 < minimo) return null
  const [r] = M.simplify(Uint32Array.from(i), p, 3, 0, OMBRA / M.getScale(p, 3), []); return !r.length || r.length > i.length * 0.75 ? null : p.length / 3 < 65536 ? Uint16Array.from(r) : r
}
/** p: posizioni; tinte: [[numeri, passo, quanti, scala, peso], …] quello che non si deve mescolare (normali, colori, materia); i: indici. Torna [[errore, indici], …]. */
export function magrezza(p, tinte, i, minimo = 1500) {
  if (!M.supported || i.length / 3 < minimo) return []
  const n = p.length / 3, w = tinte.reduce((s, t) => s + t[2], 0), A = new Float32Array(n * w), pesi = []; let c = 0
  for (const [v, passo, quanti, scala, peso] of tinte) { for (let j = 0; j < quanti; j++, c++) { pesi.push(peso); for (let k = 0; k < n; k++) A[k * w + c] = v[k * passo + j] / scala } }
  const scala = M.getScale(p, 3), out = []; let prima = Uint32Array.from(i)
  for (const e of ERRORI) {
    const [r] = M.simplifyWithAttributes(prima, p, 3, A, w, pesi, null, 0, e / scala, ['Prune']); if (!r.length || r.length > prima.length * 0.75) continue // non vale un buffer in più
    prima = r; out.push([e, n < 65536 ? Uint16Array.from(r) : r])
  }
  return out
}
