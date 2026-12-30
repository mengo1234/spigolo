// Il bastoncino non attraversa mai chi lo porta. Data la presa e la direzione dell'asta, la gira verso l'esterno del corpo quel tanto che basta a
// sfiorare coscia, stinco, scarpone e busto, dove sono davvero in quel momento (le ossa già risolte). Sempre dallo stesso lato: niente salti da una parte
// all'altra della gamba. Il giro sta tutto nel pugno e nell'avambraccio, la mano non si sposta. Prova: node prove/bastoni-corpo.mjs
import { Quaternion, Vector3 } from 'three'
import { INDICE as I } from './persone-corpo.js'
import { versoFuori, giraAttorno as serve, volta } from './scansa.js'

const c = new Vector3(), a = new Vector3(), b = new Vector3(), r = new Vector3(), e = new Vector3(), d = new Vector3(), lato = new Vector3(), fuori = new Vector3(), q = new Quaternion()
const morbido = (x) => { const t = x < 0 ? 0 : x > 1 ? 1 : x; return t * t * (3 - 2 * t) }
// Ingombri coi vestiti addosso, dall'asse dell'osso, in metri a riposo: [da, a, raggio all'inizio, raggio alla fine, campioni]
const PEZZI = [['Thigh', 'Calf', .138, .122, 6], ['Calf', 'Foot', .118, .128, 6], ['Foot', 'Toe0', .115, .075, 2]], LARGO = .045, SPESSO = .185
let GAMBA = null // le ossa hanno un numero solo dopo che i corpi sono arrivati
const ossa = () => GAMBA = PEZZI.flatMap(([x, y, ...z]) => ['L_', 'R_'].map((l) => [I[l + x], I[l + y], ...z])).filter((g) => g[0] !== undefined && g[1] !== undefined)
const POMO = .13, MANICA = .1
const PIENO = 1.02 // quanto può girare, radianti

/** asse: verso il pomo, unitario, viene girato. centro: la presa. s: 1 sinistra, -1 destra. lungo: dalla presa al puntale. P: Posa già risolta (gambe comprese). Torna di quanto ha girato. */
export function scansaCorpo(asse, centro, s, lungo, P) {
  const k = P.scala, p = P.P
  d.copy(asse).negate(); lato.set(s, 0, 0).applyQuaternion(q.fromArray(P.R, I.Pelvis * 4))
  // a mano alzata il gomito sta in fuori: lì l'asta passa davanti
  c.fromArray(p, (s > 0 ? I.L_UpperArm : I.R_UpperArm) * 3).multiplyScalar(k); const alta = morbido((centro.y - c.y) / (.22 * k))
  fuori.copy(lato); if (alta) fuori.multiplyScalar(1 - alta).addScaledVector(r.set(0, 0, 1).applyQuaternion(q), alta).normalize()
  if (!versoFuori(d, fuori)) return 0
  let gira = 0
  for (const [x, y, r0, r1, m] of GAMBA ?? ossa()) { a.fromArray(p, x * 3); b.fromArray(p, y * 3); for (let j = 0; j <= m; j++) { const t = j / m; c.lerpVectors(a, b, t).multiplyScalar(k); gira = serve(c, centro, lungo, (r0 + (r1 - r0) * t) * k, gira) } }
  a.fromArray(p, I.Pelvis * 3); b.fromArray(p, I.Spine2 * 3)
  for (let j = -1; j <= 5; j++) { c.lerpVectors(a, b, j / 5).addScaledVector(lato, LARGO).multiplyScalar(k); gira = serve(c, centro, lungo, SPESSO * k, gira) }
  // con la mano alzata l'asta pende accanto alla spalla e alla testa, non ci passa in mezzo
  for (const [x, R] of [[s > 0 ? I.L_UpperArm : I.R_UpperArm, .125], [I.Neck, .13], [I.Head, .17]]) { c.fromArray(p, x * 3).multiplyScalar(k); if (c.y < centro.y - .12 * k) gira = serve(c, centro, lungo, R * k, gira) }
  // e nel saluto non taglia la manica del suo stesso braccio, fra spalla e gomito
  if (alta) { a.fromArray(p, (s > 0 ? I.L_UpperArm : I.R_UpperArm) * 3); b.fromArray(p, (s > 0 ? I.L_Forearm : I.R_Forearm) * 3); for (const t of [.25, .5, .75]) { c.lerpVectors(a, b, t).multiplyScalar(k); gira = serve(c, centro, lungo, MANICA * alta * k, gira) } }
  if (gira > 1e-4) { if (gira > PIENO) gira = PIENO; asse.copy(volta(d, gira)).negate() } else gira = 0
  // il pomo, dall'altra parte del pugno: con le mani al petto si inclina in fuori invece di entrare nella giacca
  a.fromArray(p, I.Pelvis * 3); b.fromArray(p, I.Spine2 * 3); e.subVectors(b, a); c.copy(centro).addScaledVector(asse, POMO * k).divideScalar(k)
  const t = Math.max(-.2, Math.min(1.1, r.subVectors(c, a).dot(e) / e.lengthSq())); r.subVectors(c, a).addScaledVector(e, -t); const D = r.length(), manca = SPESSO + .035 - D
  if (manca > 0 && D > .01) { asse.addScaledVector(r, Math.min(.9, manca / POMO) / D).normalize(); gira += manca }
  // e nemmeno nella manica dell'altro braccio (il sinistro è già al suo posto quando tocca al destro)
  if (s < 0) { a.fromArray(p, I.L_Forearm * 3); b.fromArray(p, I.L_Hand * 3); e.subVectors(b, a); c.copy(centro).addScaledVector(asse, POMO * k).divideScalar(k); const u = Math.max(0, Math.min(1, r.subVectors(c, a).dot(e) / e.lengthSq())); r.subVectors(c, a).addScaledVector(e, -u); const D = r.length(), m = .095 - D; if (m > 0 && D > .01) { asse.addScaledVector(r, m / POMO / D).normalize(); gira += m } }
  return gira
}
