// Le inquadrature della sosta: si prova da dove si vede davvero e fra quelle buone se ne prende una a caso, mai due volte di fila la stessa.
// Coordinate del banco. Solo numeri: prove/sosta-conti.mjs.
import { LAMPADE } from './chiosco.js'
/** Le cose che possono coprire, come colonne: x, z, raggio, da che altezza a che altezza. Pali, lanterne, chi serve, l'ospite. */
const COLONNE = [[-1.5, 0.45, 0.13, 0, 2.3], [1.5, 0.45, 0.13, 0, 2.3], [-1.5, -1.4, 0.1, 0, 2.3], [1.5, -1.4, 0.1, 0, 2.3], ...LAMPADE.map(([x, y, z]) => [x, z, 0.13, y - 0.15, y + 0.35]), [0.08, -0.47, 0.34, 0.9, 1.85], [1.04, 0.99, 0.36, 0.3, 1.5]]
// da dove, verso dove. beve e mangia: il viso in tre quarti; sgabello: tu seduto, con l'oste o la valle dietro
const TAGLI = {
  beve: [[[-1.25, 1.66, -1.3], [0.05, 1.45, 0.66]], [[-1.75, 1.75, 1.75], [0.02, 1.4, 0.62]], [[-0.62, 1.62, -1.25], [0.06, 1.47, 0.7]], [[-0.95, 1.56, -0.72], [0.05, 1.5, 0.72]]],
  mangia: [[[-1.3, 1.86, -1.1], [0.02, 1.27, 0.42]], [[-0.95, 1.8, -0.95], [0.03, 1.3, 0.5]], [[-1.7, 1.9, 1.5], [0.03, 1.25, 0.5]]],
  sgabello: [[[-0.45, 1.85, -1.12], [-0.9, 1.12, 0.85]], [[1.85, 1.5, 2.05], [-0.72, 0.98, 0.75]], [[0.55, 1.45, 3.0], [-0.72, 1.0, 0.7]], [[-1.9, 1.7, 3.1], [-0.5, 1.1, 0.35]]],
}
/** Quanto passa vicino alle colonne il raggio dalla camera alla mira (0 libero, 1 coperto). */
export function coperto(da, a) {
  let peggio = 0; for (const [x, z, r, giu, su] of COLONNE) { const dx = a[0] - da[0], dz = a[2] - da[2], t = Math.max(0.04, Math.min(0.9, ((x - da[0]) * dx + (z - da[2]) * dz) / (dx * dx + dz * dz))), h = da[1] + (a[1] - da[1]) * t; if (h < giu || h > su) continue; const l = Math.hypot(da[0] + dx * t - x, da[2] + dz * t - z); peggio = Math.max(peggio, Math.min(1, Math.max(0, (r + 0.1 - l) / 0.1))) }
  return peggio
}
/** n: quale; da, a: camera e mira; va: di quanto si muove piano in quattro secondi. libero(x, h, z): nel mondo vero la camera ci sta. */
export function scegliTaglio(nome, alto, { libero = () => true, prima = -1, forza = null } = {}, caso = Math.random) {
  const V = TAGLI[nome].map(([da, a], n) => { const k = alto ? 1.32 : 1, p = da.map((v, i) => a[i] + (v - a[i]) * (i === 1 ? 1 : k)); return { n, da: p, a, voto: coperto(p, a) * 2 + (libero(...p) ? 0 : 3) + (n === prima ? 0.5 : 0) + 0.45 * caso() - (n === forza ? 99 : 0) } }).sort((x, y) => x.voto - y.voto), T = V[0]
  const g = (caso() - 0.5) * 0.14, c = Math.cos(g), s = Math.sin(g), x = T.da[0] - T.a[0], z = T.da[2] - T.a[2]; T.da = [T.a[0] + x * c - z * s, T.da[1] + (caso() - 0.5) * 0.1, T.a[2] + x * s + z * c]; const v = (caso() < 0.5 ? -1 : 1) * 0.07, l = Math.hypot(x, z); T.va = [-z / l * v, x / l * v]; return T
}
