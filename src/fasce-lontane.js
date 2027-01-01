// La figura leggera della festa: non un'altra persona, ma lo stesso corpo già vestito con meno triangoli. Vertici, ossa, stoffe, luce e programma restano quelli: cambia solo quale elenco di triangoli si disegna.
// ordine-triangoli.js accorcia un capo per volta, fino a tre millimetri. Qui si guarda la persona intera, e a ogni elenco si dice da quanti metri vale. Lo fa l'operaio (sarto.worker.js), mentre si gioca.
import { conFasce, fasceDi, ordina, QUARTO } from './ordine-triangoli.js'

/** Per il corpo intero e per quello medio: [millimetri che può sbagliare, metri da cui si usa su uno schermo alto 1440]. ombra: millimetri per la sola ombra di chi non ha già il suo elenco. */
export const LONTANE = [{ tieni: .8, passi: [[3, 8], [6, 14]] }, { tieni: 0, passi: [[3, 12], [6, 22], [12, 42]], ombra: 10 }]
/** fascia() sceglie per millimetri a schermo: questa è la misura che la fa scattare a quei metri. */
const scatta = (metri) => metri * QUARTO * 1000 / 1696
let M = null
export async function affilaLontane() { if (!M) { const m = (await import('three/examples/jsm/libs/meshopt_simplifier.module.js')).MeshoptSimplifier; await m.ready; M = m } }

/** g: una persona sola, di livello 0 o 1. Torna la stessa geometria con gli elenchi nuovi in coda; l'elenco pieno resta il primo. */
export function conLontane(g, livello) {
  const Q = LONTANE[livello]; if (!M || !Q) return g
  const vecchie = fasceDi(g) ?? [[0, g.index.count, 0]], I = g.index.array, P = g.attributes.position.array, n = P.length / 3, N = g.attributes.normal.array, U = g.attributes.uvp.array, A = new Float32Array(n * 5), scala = M.getScale(P, 3)
  for (let k = 0; k < n; k++) { for (let a = 0; a < 3; a++) A[k * 5 + a] = N[k * 4 + a] / 127; A[k * 5 + 3] = U[k * 2] / 65535; A[k * 5 + 4] = U[k * 2 + 1] / 65535 }
  const pezzo = (f) => I.subarray(f[0], f[0] + f[1]), corta = (da, mm) => { const [r] = M.simplifyWithAttributes(da, P, 3, A, 5, [.3, .3, .3, .2, .2], null, 0, mm / 1000 / scala, []); return r.length < da.length ? ordina(r, 0, r.length, n) : da }
  const L = vecchie.filter((f) => f[2] <= Q.tieni).map((f) => [pezzo(f), f[2]]), ombra = vecchie.find((f) => f[2] === Infinity); let da = Uint32Array.from(L.at(-1)[0])
  for (const [mm, metri] of Q.passi) { da = corta(da, mm); L.push([da, scatta(metri)]) }
  L.push([ombra ? pezzo(ombra) : corta(Uint32Array.from(L[0][0]), Q.ombra), Infinity])
  // il viso cucito sta in fondo a ogni elenco, e il quarto numero dice dove comincia: con la testa da vicino si smette lì (senzaViso in ordine-triangoli.js)
  const [d0, n0, , senza, chioma = 0] = vecchie[0]; let viso = null; if (senza) { viso = new Uint8Array(n); for (let i = d0; i < d0 + chioma; i++) viso[I[i]] = 2 /* i capelli cuciti invece stanno in testa, e il quinto numero dice quanti sono (senzaChioma) */; for (let i = d0 + senza; i < d0 + n0; i++) viso[I[i]] = 1 }
  const inFondo = (l) => { if (!viso) return [l]; const su = (i) => { const a = viso[l[i]]; return a && viso[l[i + 1]] === a && viso[l[i + 2]] === a ? a : 0 }, r = new Uint32Array(l.length); let q = 0; for (const si of [2, 0, 1]) { if (si === 0) r.capelli = q; if (si === 1) r.quanti = q; for (let i = 0; i < l.length; i += 3) if (su(i) === si) { r[q++] = l[i]; r[q++] = l[i + 1]; r[q++] = l[i + 2] } } return [r, r.quanti, r.capelli] }
  const tutti = new I.constructor(L.reduce((s, [l]) => s + l.length, 0)), fasce = []; let q = 0; for (const [l0, mm] of L) { const [l, k, h] = inFondo(l0); tutti.set(l, q); fasce.push(viso ? [q, l.length, mm, k, h] : [q, l.length, mm]); q += l.length }
  g.index.array = tutti; g.index.count = tutti.length; return conFasce(g, fasce)
}
