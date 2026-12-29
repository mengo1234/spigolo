// Chi si siede nella neve ci lascia la forma: i talloni che spingendo avanti aprono un solco e si piantano in fondo, la conca del sedere, le mani dietro.
// Scava con l'impronta di chi cade (impronta.js): pareti che franano e orlo rialzato vengono da lì. Una volta sola per ogni posto, poi il segno resta.
import { Vector3 } from 'three'
import { SUOLA_SCI } from './scarponi.js'

/** Di quanto entra il tallone, e quanto è lungo il solco che ha fatto scivolando. In metri. */
export const TALLONI = { giu: 0.075, lungo: 0.36, largo: 0.056 }
const T = new Vector3(), A = new Vector3(), B = new Vector3()

/** S: sciatore.js già messo al suo posto. chi: chi si siede, ci si ricorda dove. Torna vero quando ha appena scavato. */
export function solcaSeduto(S, chi, I) {
  const J = S.punti, G = S.gruppo; if (!I || !J?.anche || chi.solcoIn && Math.hypot(chi.solcoIn.x - G.position.x, chi.solcoIn.z - G.position.z) < 0.08) return false
  chi.solcoIn = { x: G.position.x, z: G.position.z }; const era = I.duro, neve = (x, z) => I.nuda(x, z), k = G.scale.x, premi = (a, b, r, giuA, giuB) => I.premi(a.x, neve(a.x, a.z) - giuA + r, a.z, b.x, neve(b.x, b.z) - giuB + r, b.z, r, 0, 0.12, 1)
  I.duro = 0.6; A.copy(J.anche).applyMatrix4(G.matrixWorld)
  for (const P of S.piedi) {
    T.set(0, SUOLA_SCI, 0.16).applyMatrix4(P.matrixWorld); const giu = Math.max(0.02, neve(T.x, T.z) - T.y) + 0.008; B.copy(A).sub(T).setY(0); const l = B.length() || 1; B.multiplyScalar(TALLONI.lungo * k / l).add(T)
    premi(B, T, TALLONI.largo * k, 0.022, giu * 0.9); premi(T, T, TALLONI.largo * 1.15 * k, giu, giu) // dove si è fermato è più fondo e più largo
  }
  T.copy(J.ank[0]).applyMatrix4(G.matrixWorld); B.copy(J.ank[1]).applyMatrix4(G.matrixWorld); premi(T, B, 0.17 * k, 0.035, 0.035) // il sedere: da un'anca all'altra
  for (const m of J.manine) { T.copy(m).applyMatrix4(G.matrixWorld); if (T.y - neve(T.x, T.z) < 0.09) premi(T, T, 0.058 * k, 0.02, 0.02) }
  I.duro = era ?? I.duro; I.aggiorna(6); return true
}
