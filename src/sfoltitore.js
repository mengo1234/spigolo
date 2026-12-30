// Lo sfoltitore di maglie, da usare solo dentro un lavoratore (o in una prova): pesa e ci mette mezzo secondo.
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { ERRORI } from './gradini-armi.js'
export const sveglia = () => M.ready
const PER = 10
/** Quello che non va stravolto: come guarda la faccia, il colore, dove cade la grana e di che materia è. N, C, G: normali, colori e grana. */
export function tratti(N, C, G) { const n = N.length / 3, A = new Float32Array(n * PER); for (let i = 0; i < n; i++) { const j = i * PER; for (let k = 0; k < 3; k++) { A[j + k] = N[i * 3 + k]; A[j + 3 + k] = C[i * 3 + k] } for (let k = 0; k < 4; k++) A[j + 6 + k] = G[i * 4 + k] } return A }
/** Torna gli indici con le versioni in coda e gli intervalli [[da, quanti], …], uno per gradino. */
export function sfoltisci(P, A, I) {
  const L = [I]; for (const e of ERRORI) { const [q] = M.simplifyWithAttributes(I, P, 3, A, PER, [e, e, e, 4 * e, 4 * e, 4 * e, e, e, 1, e], null, 0, e, ['ErrorAbsolute']); L.push(q.length < L.at(-1).length * 0.92 ? q : null) }
  const indici = new Uint32Array(L.reduce((s, q) => s + (q?.length ?? 0), 0)), gradini = []; let da = 0; for (const q of L) { if (!q) { gradini.push(gradini.at(-1)); continue } indici.set(q, da); gradini.push([da, q.length]); da += q.length }
  return { indici, gradini }
}
