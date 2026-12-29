// Che cosa vende il negozio e dove sta appesa ogni cosa, nel sistema di negozio-misure.js. I capi e i prezzi sono quelli dell'armadio (progressi.js).
import { ARMADIO } from './progressi.js'

const vende = (f) => ARMADIO[f].filter((q) => !q.storia), PI = Math.PI
/** I reparti in fila, come li si gira: nome, fila dell'armadio e dove sta ogni capo { p, giro }. `alto` è quanto è grande la cosa, per l'inquadratura. */
export const REPARTI = [
  { fila: 'sci', nome: 'Sci', alto: 1.75, posto: (k) => ({ p: [-6.02, 0.36, -0.82 - k * 0.5], giro: PI / 2 }) },
  { fila: 'racchette', nome: 'Racchette', alto: 1.2, posto: (k) => ({ p: [-3.25 + k * 0.3, 1.62, -2.41], giro: 0 }) },
  { fila: 'tavola', nome: 'Tavole', alto: 1.55, posto: (k) => ({ p: [-5.3 + k * 0.47, 0.5, -5.86], giro: 0 }) },
  { fila: 'testa', nome: 'Caschi', alto: 0.34, posto: (k) => ({ p: [2.62 + (k % 6) * 0.6, k < 6 ? 1.62 : 1.17, -5.72], giro: 0 }) },
  { fila: 'occhiali', nome: 'Occhiali', alto: 0.24, posto: (k) => ({ p: [2.22 + (k < 6 ? k : k - 5.5) * 0.36, k < 6 ? 1.5 : 1.2, -2.6], giro: 0 }) },
  { fila: 'scarponi', nome: 'Scarponi', alto: 0.42, posto: (k) => ({ p: [5.92, 1.2, -1.0 - k * 0.98], giro: -PI / 2 }) },
  { fila: 'morbidi', nome: 'Da tavola', alto: 0.42, posto: (k) => ({ p: [5.92, 0.66, -1.0 - k * 0.98], giro: -PI / 2 }) },
].map((r) => ({ ...r, capi: vende(r.fila).map((q, k) => ({ id: q.id, ...r.posto(k) })) }))
