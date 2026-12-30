// Gli elenchi corti di un pezzo di chi scia: solo conti, li fa tu-leggero.worker.js fuori dal filo del gioco (e le prove in Node).
// d: { I indici, n vertici, P posizioni in metri, Q normali, U posto sulla stoffa, M: [altre forme, in metri di scarto da P] }: sci che si flette, scaldacollo che scende. Un elenco vale solo se va bene per tutte.
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { FASCE_MM, OMBRA_MM, ordina } from './ordine-triangoli.js'
export async function elenchi({ I, n, P, Q, U, M = [] }) {
  await S.ready; const scala = S.getScale(P, 3) || 1, k = 5 + M.length * 3, A = new Float32Array(n * k), pesi = [.3, .3, .3, .5, .5, ...M.flatMap(() => [1, 1, 1])], ombra = pesi.map((x, i) => (i < 5 ? 0 : x))
  for (let i = 0; i < n; i++) { const o = i * k; if (Q) for (let c = 0; c < 3; c++) A[o + c] = Q[i * 3 + c]; if (U) { A[o + 3] = U[i * 2]; A[o + 4] = U[i * 2 + 1] } M.forEach((m, j) => { for (let c = 0; c < 3; c++) A[o + 5 + j * 3 + c] = m[i * 3 + c] / scala }) }
  const pieno = ordina(I, 0, I.length, n), T = [pieno]; let ora = Uint32Array.from(pieno)
  const corto = (da, w, mm) => { const [r] = S.simplifyWithAttributes(da, P, 3, A, k, w, null, 0, mm / 1000 / scala, []); return r.length < da.length ? Uint32Array.from(ordina(r, 0, r.length, n)) : da }
  for (const mm of FASCE_MM) T.push(ora = corto(Uint32Array.from(pieno), pesi, mm)); T.push(corto(ora, ombra, OMBRA_MM))
  const F = [], tutti = new (n > 65535 ? Uint32Array : Uint16Array)(T.reduce((s, x) => s + x.length, 0)); let o = 0
  T.forEach((x, i) => { tutti.set(x, o); F.push([o, x.length, i ? FASCE_MM[i - 1] ?? Infinity : 0]); o += x.length }); return { tutti, F }
}
