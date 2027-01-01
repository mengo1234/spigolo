// La neve che si stacca dagli attrezzi diventa grumi e farina veri, con la spinta di chi corre: i grumi (zolle.js) restano sulla neve qualche secondo.
// E l'aria che c'è: freddo, sole, nevicata, rifugio, acqua. Il quanto lo dice neve-attrezzi.js.
import * as THREE from 'three'
import { limita } from './corpo.js'
const P = new THREE.Vector3(), tra = (a, b) => a + (b - a) * Math.random()
//            spatola davanti puntale tallon. dietro sotto fibbie rotella — metri davanti al piede, quota
const LUNGO = [0.82, 0.46, 0.17, -0.22, -0.56, 0.08, 0.05, 0], ALTO = [0.06, 0.03, 0.05, 0.06, 0.03, 0.045, 0.16, 0]
const LUNGO_T = [0.62, 0, 0, -0.06, -0.62, 0.02, 0.05, 0], ALTO_T = [0.04, 0.02, 0.10, 0.20, 0.03, 0.02, 0.16, 0]

export function aria(M, d, o = {}) {
  const C = M?.cielo, N = M?.nevicata, su = Math.max(0, C?.vS?.y ?? 0.4) * (1 - (C?.T?.grigio ?? 0.2)), g = M?.lago?.gelo?.bagno ?? 0, P = M?.pedone
  o.sole = su; o.nevica = N?.cade ?? 0; o.gradi = P?.dentro ? 18 : -8 + 8 * su + 3 * (N?.umida ?? 0) - 2 * o.nevica; o.dentro = P?.dentro ? 1 : 0; o.acqua = limita((g - 0.9) * 10, 0, 1); return o
}
/** fx: Effetti (sp, zolle). dove(piede, zona, P): mette in P il punto nel mondo. vx, vz: la corsa di chi la perde. quota 0..1: quante particelle. */
export function cadute(nv, fx, dove, vx, vz, suolo, quanta = 1) {
  const L = nv.prendi(); if (!L.length || !fx?.sp) return 0; const A = nv.avanza ??= [0, 0]; let fatte = 0
  for (const q of L) {
    const pezzo = q.come === 'pezzo', pressa = pezzo && q.zona === 5,  umida = Math.max(q.umida, q.crosta); A[0] += q.quanto * (pressa ? 60 : pezzo ? 26 + 20 * umida : 5 * umida) * quanta; // quella pressata sotto la suola viene via a scaglie
    A[1] += q.quanto * (pezzo ? 60 : 230) * (1 - 0.6 * umida) * quanta
    for (let n = Math.min(9, A[0] | 0); n > 0; n--) { A[0]--; dove(q.piede, q.zona, P); const s = pezzo ? tra(0.45, 0.8) : tra(0.6, 0.9), r = tra(0.5, 1) ** 2 * (pressa ? 0.021 : pezzo ? 0.019 + 0.010 * umida : 0.009); fx.zolle?.lancia(P.x + tra(-0.03, 0.03), P.y + 0.012, P.z + tra(-0.03, 0.03), vx * s + tra(-0.5, 0.5), tra(0.05, 0.75), vz * s + tra(-0.5, 0.5), Math.max(0.005, r), tra(7, 12)); fatte++ }
    for (let n = Math.min(14, A[1] | 0); n > 0; n--) { A[1]--; dove(q.piede, q.zona, P); const s = tra(0.35, 0.8); fx.sp.lancia(P.x + tra(-0.04, 0.04), P.y + 0.01, P.z + tra(-0.06, 0.06), vx * s + tra(-0.3, 0.3), tra(0.05, 0.55), vz * s + tra(-0.3, 0.3), tra(0.004, 0.012), 0, suolo?.(P.x, P.z) ?? P.y - 0.1, 0.85, 0.8); fatte++ }
  }
  A[0] = Math.min(A[0], 12); A[1] = Math.min(A[1], 24); return fatte
}
/** Dove sta una zona: `oggetto` ha la punta a −z (sci e scarponi di chi gioca). */
export const zonaNelMondo = (oggetto, zona, p, tavola = false, lungo = 0) => oggetto.localToWorld(p.set(tra(-0.03, 0.03), (tavola ? ALTO_T : ALTO)[zona], lungo - (tavola ? LUNGO_T : LUNGO)[zona] + tra(-0.07, 0.07)))
/** Con la punta a +z (gente). */
export const zonaGente = (m, zona, p, tavola = false) => p.set(tra(-0.03, 0.03), (tavola ? ALTO_T : ALTO)[zona], (tavola ? LUNGO_T : LUNGO)[zona] + tra(-0.07, 0.07)).applyMatrix4(m)
