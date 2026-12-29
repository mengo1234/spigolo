// Le persone vicine pesano (100-170 mila triangoli l'una) e il loro corpo lo muove il programma: three.js non sa dove finisce, e le mandava tutte alla scheda, anche di lato e alle spalle.
// Qui ognuna ha una palla che la contiene di sicuro.
//   occhio   tutta fuori dal campo: non si disegna
//   ombra    si calcola solo se, scendendo coi raggi del sole, può arrivare dentro il campo
// Si sbaglia sempre dalla parte di chi disegna. L'immagine è la stessa: prove/gente-campo.mjs e, nel gioco, GENTE.tutta = true per confrontare.
import * as THREE from 'three'
import { campoDellOcchio } from './fuori-dal-campo.js'

export const GENTE = { tutta: false, fuori: 0, ombre: 0 }
export const LARGA = 2.3, SCIA = 170 // metri: braccia, sci e bastoncini compresi; fin dove si segue un'ombra (la carta delle ombre vicine ne copre al massimo 144)
const S = new THREE.Sphere(), G = new THREE.Vector3(), O = new THREE.Vector3()

/** La palla che scivola lungo d per «lunga» metri resta tutta fuori? Vero solo quando un piano solo la lascia fuori dall'inizio alla fine. */
export function ombraFuori(f, s, d, lunga = SCIA) {
  for (const p of f.planes) { const a = p.distanceToPoint(s.center); if (a < -s.radius && a + p.normal.dot(d) * lunga < -s.radius) return true }
  return false
}
/** Dopo quanti metri di raggio la palla è tutta sotto la neve, un metro buono e per tre passi di fila: da lì in poi l'ombra non la vede nessuno. */
export function finoATerra(s, d, quota) {
  let sotto = 0; for (let t = 0; t < SCIA; t += 3) if (s.center.y + d.y * t + s.radius + 1 < quota(s.center.x + d.x * t, s.center.z + d.z * t)) { if (++sotto > 2) return t } else sotto = 0
  return SCIA
}
/** o: una maglia di persone; palla(S): scrive la palla nel mondo, e torna false se adesso non si sa (allora si disegna). mondo(): { sole: la luce che fa le ombre vicine, altezza(x, z) }. */
export function genteNelCampo(o, palla, mondo) {
  o.frustumCulled = true
  o.intersectsFrustum = (f) => {
    if (GENTE.tutta || palla(S) === false) return true
    const occhio = campoDellOcchio(f); if (occhio === f) { if (f.intersectsSphere(S)) return true; GENTE.fuori++; return false }
    const M = mondo?.(), l = M?.sole; if (!occhio || !l || l.shadow.getFrustum() !== f) return true // specchi, fotografie, ombre lontane: come sempre
    if (!f.intersectsSphere(S)) return false
    G.setFromMatrixPosition(l.target.matrixWorld).sub(O.setFromMatrixPosition(l.matrixWorld)).normalize()
    if (!ombraFuori(occhio, S, G) && !(M.altezza && ombraFuori(occhio, S, G, finoATerra(S, G, (x, z) => M.altezza(x, z))))) return true
    GENTE.ombre++; return false
  }
  return o
}
/** La palla di una persona sola. */
export const pallaDi = (p) => (s) => { if (p.lotta || p.fis || p.rif.stato === 'giu') return false; const c = p.corpo; s.center.set(c.x, c.y + 1, c.z).applyMatrix4(p.gruppo.G.matrixWorld); s.radius = LARGA }
/** La palla di tutto un gruppo cucito insieme. */
export const pallaDelGruppo = (g) => (s) => {
  let a = 1e9, b = 1e9, c = 1e9, A = -1e9, B = -1e9, C = -1e9; for (const p of g.gente) { if (p.lotta || p.fis || p.rif.stato === 'giu') return false; const { x, y, z } = p.corpo; a = Math.min(a, x); A = Math.max(A, x); b = Math.min(b, y); B = Math.max(B, y); c = Math.min(c, z); C = Math.max(C, z) }
  if (A < a) return false; s.center.set((a + A) / 2, (b + B) / 2 + 1, (c + C) / 2).applyMatrix4(g.G.matrixWorld); s.radius = Math.hypot(A - a, B - b, C - c) / 2 + LARGA
}
/** Un corpo appeso a un Group ai suoi piedi, sci compresi: chi cade e rotola gli resta attorno. */
export const pallaDiGruppo = (g) => (s) => { s.center.setFromMatrixPosition(g.matrixWorld); s.center.y += 0.9; s.radius = 3.6 }
