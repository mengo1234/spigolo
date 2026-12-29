// Da che parte può andare un gomito vero. Chi scrive una posa dice dove vorrebbe il gomito; ma quando la mano finisce dietro la testa o sotto il corpo quel verso può essere impossibile, e il braccio si piega al contrario.
// Prova: node prove/giunture-pose.mjs cadute
import { Vector3, Quaternion } from 'three'
const GIU = new Vector3(0, -1, 0), o = new Vector3(), v = new Vector3(), n = new Vector3(), t = new Vector3(), q = new Quaternion(), LIBERO = 1.05, FINE = 1.35
const morbido = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
/** d: dalla spalla alla mano (unitario); polo: dove andrebbe il gomito; x, su, av: gli assi del petto, x dalla parte del braccio. Riscrive `polo`.
 *  Fino a 60° dal verso naturale (a braccio giù il gomito guarda indietro, a braccio avanti in basso) non cambia niente; oltre cede piano, senza mai saltare da una parte all'altra. */
export function gomitoSano(d, polo, x, su, av) {
  o.set(d.dot(x), d.dot(su), d.dot(av)); const w = 1 - morbido(.72, .94, o.y); if (w <= 0) return polo // a braccio dritto in alto il gomito gira dove vuole
  v.set(polo.dot(x), polo.dot(su), polo.dot(av)).addScaledVector(o, -(polo.dot(d))); if (v.lengthSq() < 1e-6) return polo; v.normalize()
  n.set(.35, 0, -1).normalize().applyQuaternion(q.setFromUnitVectors(GIU, o)); n.addScaledVector(o, -n.dot(o)).normalize(); t.crossVectors(o, n)
  const g = Math.atan2(v.dot(t), v.dot(n)), a = Math.abs(g); if (a <= LIBERO) return polo
  const f = a < 1.9 ? LIBERO + (FINE - LIBERO) * Math.sin((a - LIBERO) / .85 * Math.PI / 2) : FINE * Math.cos((a - 1.9) / (Math.PI - 1.9) * Math.PI / 2), h = Math.sign(g) * (a + (f - a) * w)
  v.copy(n).multiplyScalar(Math.cos(h)).addScaledVector(t, Math.sin(h)); return polo.copy(x).multiplyScalar(v.x).addScaledVector(su, v.y).addScaledVector(av, v.z)
}
/** Quanto può distendersi e chiudersi un braccio: dritto del tutto non sta mai, e oltre i 140° la manica entrerebbe in se stessa. */
export function portata(l1, l2) { const D = (g) => Math.sqrt(l1 * l1 + l2 * l2 + 2 * l1 * l2 * Math.cos(g / 57.2958)); return [D(140), D(14), D(145)] } // il terzo: una mano che va al viso può chiudere un poco di più
const e = new Vector3(), m = new Vector3(), SVELTO = 16
/** Il gomito non salta da una parte all'altra del braccio: ci gira attorno, al massimo a SVELTO rad/s, e dal lato che resta sopra la neve. M: la memoria di quel braccio; n: il verso di adesso (si riscrive); torna true se l'ha frenato. */
export function gomitoSegue(M, n, d, qPetto, t, centroY, raggio, minimo) {
  const dt = t - (M.t ?? -9), prima = dt >= 0 && dt < .2 && M.n; let frenato = false
  if (prima) {
    e.copy(M.n).applyQuaternion(qPetto); e.addScaledVector(d, -e.dot(d))
    if (e.lengthSq() > 1e-4) {
      e.normalize(); v.crossVectors(d, e); let g = Math.atan2(n.dot(v), n.dot(e)); const max = SVELTO * dt
      if (Math.abs(g) > max) { m.copy(e).multiplyScalar(Math.cos(g / 2)).addScaledVector(v, Math.sin(g / 2)); if (minimo && Math.abs(g) > .8 && centroY + m.y * raggio < minimo) g -= Math.sign(g) * 2 * Math.PI; const k = Math.sign(g) * max; n.copy(e).multiplyScalar(Math.cos(k)).addScaledVector(v, Math.sin(k)); frenato = true }
    }
  }
  M.t = t; return frenato
}
export function ricorda(M, n, qPetto) { (M.n ??= new Vector3()).copy(n).applyQuaternion(q.copy(qPetto).invert()) }
