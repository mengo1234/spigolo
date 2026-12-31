// L'abito di chi serve al banco: via le facce doppie, poi versioni sfoltite in coda agli indici, sugli stessi vertici. Si usa dove l'abito si taglia (abito-sarto.worker.js); a scegliere quale disegnare è abito-oste.js.
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { ERRORI } from './gradini-armi.js'

export const sveglia = () => M.ready
const caso = (i) => { const x = Math.sin(i * 127.1 + 3) * 43758.5453; return x - Math.floor(x) }, PER = 13, PIEGA = 0.12, STRETTI = ERRORI.map((e, i) => e * [0.7, 0.7, 0.4][i]) // più stretti di quanto chiede la distanza: una stoffa piegata si scosta più di una ferma, e i pizzi sono sottili
/** Normali, colori, grana e materia, e dove finisce il punto quando il corpo si piega: ogni osso si sposta di suo, fino a sei centimetri, quanto si scosta la stoffa attorno a un gomito. Così un gomito che si piega resta fitto quanto serve. */
export function tratti({ normal: N, color: C, grana: G, ossa4: O, pesi4: W }) {
  const n = N.length / 3, A = new Float32Array(n * PER)
  for (let i = 0; i < n; i++) { const j = i * PER, w = i * 4, s = W[w] + W[w + 1] + W[w + 2] + W[w + 3] || 1; for (let k = 0; k < 3; k++) { A[j + k] = N[i * 3 + k]; A[j + 3 + k] = Math.sqrt(C[i * 3 + k]) } for (let k = 0; k < 4; k++) { A[j + 6 + k] = G[w + k]; if (W[w + k]) for (let h = 0; h < 3; h++) A[j + 10 + h] += W[w + k] / s * PIEGA * (caso(O[w + k] * 3 + h) - 0.5) } } return A
}
/** a: gli attributi in soli numeri, I: gli indici. Torna gli indici con le versioni in coda e gli intervalli [[da, quanti], …]: intero, un gradino per ogni errore di ERRORI, l'ombra. La piega pesa 12: con 1 un gomito piegato si scostava di quattro volte tanto.
 * 'Permissive': i vestiti hanno i punti divisi fra una stoffa e l'altra, senza non si scendeva sotto i settantamila triangoli. */
export function sfoltisci(a, I) {
  const P = a.position, A = tratti(a), L = [I], fai = (e, pesi) => M.simplifyWithAttributes(I, P, 3, A, PER, pesi, null, 0, e, ['ErrorAbsolute', 'Permissive'])[0]
  for (const e of STRETTI) { const c = 300 * e, q = fai(e, [e, e, e, c, c, c, 1, 1, 1, e, 12, 12, 12]); L.push(q.length < L.at(-1).length * 0.92 ? q : null) }
  L.push(fai(STRETTI.at(-1), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 12, 12])) // l'ombra: conta la forma, anche piegata
  const indici = new Uint32Array(L.reduce((s, q) => s + (q?.length ?? 0), 0)), gradini = []; let da = 0; for (const q of L) { if (!q) { gradini.push(gradini.at(-1)); continue } indici.set(q, da); gradini.push([da, q.length]); da += q.length }
  return { indici, gradini }
}
