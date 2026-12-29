// Quanto deve girare un'asta impugnata per sfiorare un ingombro tondo senza attraversarlo, sempre verso l'esterno. Solo conti: lo usano chi gioca
// (presa-bastoni.js) e la gente (asta-libera.js). Si chiama versoFuori, poi giraAttorno per ogni punto del corpo, poi volta.
import { Vector3 } from 'three'
const r = new Vector3(), e = new Vector3(), n = new Vector3(), d = new Vector3()
const morbido = (x) => { const t = x < 0 ? 0 : x > 1 ? 1 : x; return t * t * (3 - 2 * t) }
/** giu: dalla presa al puntale, unitario. fuori: la direzione che si allontana dal corpo. Falso se l'asta punta già tutta in fuori. */
export function versoFuori(giu, fuori) { d.copy(giu); e.copy(fuori).addScaledVector(d, -fuori.dot(d)); if (e.lengthSq() < .02) return false; e.normalize(); n.crossVectors(d, e); return true }
/** c, R: un punto del corpo e il suo raggio. gira: il giro che serviva già. Torna quello che serve adesso, in radianti. */
export function giraAttorno(c, centro, lungo, R, gira) {
  r.subVectors(c, centro); const t = r.dot(d); if (t < .02 || t > lungo + .20) return gira
  const u = r.dot(e), h = r.dot(n), D = Math.hypot(t, u), k = (R - h * h / (2 * R)) / D // il cerchio visto di taglio: la parabola entra ed esce piano
  const w = morbido((t - .02) / .12) * morbido((lungo + .20 - t) / .16), v = (Math.atan2(u, t) + Math.asin(k > 1 ? 1 : k < -1 ? -1 : k)) * w
  return v > gira ? v : gira
}
/** Gira la direzione giu di tanto. */
export function volta(giu, gira) { return gira > 0 ? giu.multiplyScalar(Math.cos(gira)).addScaledVector(e, Math.sin(gira)).normalize() : giu }
