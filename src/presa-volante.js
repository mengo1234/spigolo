// Le mani al volante: dove stringono, come si gira il polso, e quando si spostano. Vale per la corona di auto e gatto (un anello inclinato).
//   PRESE.volante        la presa vera: palmo sulla corona, quattro dita dietro, pollice disteso davanti; i gradi li trova chiudi() di mani.js
//   PRESE.manopola       la stessa cura per il manubrio della motoslitta, coi guanti
//   new Guida(anello)    → .passo(dt, giro) sposta le mani; .posa(tu, petto, assS, su, k, casa) → quello che vuole sciatore.js in `tiene`; .dita(i) → la presa
// Sotto i 40 gradi le mani girano col volante. Oltre, una alla volta allenta le dita, scorre sulla corona fino alla sua parte e ristringe (come s'insegna a scuola guida): i polsi non si annodano e il volante non resta mai senza mani.
import * as THREE from 'three'
import { PRESE, presa } from './prese.js'

export const TUBO = 0.0155, MANOPOLA = 0.0188 // raggi della corona e delle manopole
const R = Math.PI / 180, lim = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (t) => t * t * (3 - 2 * t), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
/** Il volante visto dalla mano: un anello, non una sbarra. FI: da che parte ci si appoggia il palmo (0 davanti a chi guida, 90 tutto di fuori). */
export const FI = 16 * R, RAGGIO = 0.183, STORTO = 34 * R
const anello = (x, y, z) => { // x dorso, y lungo la corona, z verso il polso; il mozzo sta verso (−cos FI, −sin FI) nel piano xz
  const a = -x * Math.cos(FI) - z * Math.sin(FI) - RAGGIO, b = -x * Math.sin(FI) + z * Math.cos(FI); return Math.hypot(Math.hypot(a, y) - RAGGIO, b) - TUBO }
PRESE.volante ??= { forma: anello, posto: [-0.0058, 0.005, -0.004], giro: [-STORTO, 0, 0], apre: [3, 1, -2, -5], pollice: [-0.021, 0.05, 0.004] }

PRESE.manopola ??= { forma: (x, y, z) => Math.hypot(x, z) - MANOPOLA, posto: [-0.0078, 0, -0.004], giro: [-10 * R, 0, 0], apre: [2, 0, -2, -4] }

const BX = V(), BY = V(), BY2 = V(), BZ = V(), N = V(), F = V(), P = V(), A = V(), B = V(), SP = V(), G = V(), E1 = V(), T1 = new THREE.Matrix4(), MOLLE = [0, 1].map(() => new Float32Array(21))
const TIENE = [0, 1].map(() => ({ k: 0, p: V(), q: new THREE.Quaternion(), polo: V(), presa: 'volante' }))
/** Il gomito: due aste e un verso. */
function gomito(a, c, polo, out) { const d = A.subVectors(c, a), l = Math.min(d.length(), 0.533), t = (0.285 ** 2 - 0.25 ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, 0.285 ** 2 - t * t)); d.normalize(); B.copy(polo).addScaledVector(d, -polo.dot(d)).normalize(); return out.copy(a).addScaledVector(d, t).addScaledVector(B, h) }
function terna(fi, st) { BZ.copy(N).multiplyScalar(Math.cos(fi)).addScaledVector(F, Math.sin(fi)); BX.crossVectors(BY, BZ); const c = Math.cos(st), s = Math.sin(st); BY2.copy(BY).multiplyScalar(c).addScaledVector(BZ, -s); BZ.multiplyScalar(c).addScaledVector(BY, s) }
/** Una mano su quello che passa per P lungo BY (verso il pollice); N e F: i due versi attorno, N quello di chi guida.
 *  Il polso segue l'avambraccio: la mano rotola attorno alla presa e s'inclina, ma solo finché le dita restano dove stringono. */
function afferra(tu, i, quale, petto, assS, su, k, polo, [f0, f1, storto]) {
  const l = i ? 1 : -1, T = TIENE[i]; SP.copy(petto).addScaledVector(assS, i ? 0.172 : -0.172).addScaledVector(su, -0.012); T.polo.set(l * polo[0], polo[1], polo[2]); let fi = (f0 + f1) / 2, st = 0; const metti = () => { terna(fi, st); T1.makeBasis(BX, BY2, BZ).setPosition(P); tu.dita.per(i, quale, T1, T) }
  for (let n = 0; n < 5; n++) { metti(); G.set(0.026 * l, 0, 0.095).applyQuaternion(T.q).add(T.p); gomito(SP, G, T.polo, E1).sub(G).normalize() // verso il gomito
    fi += (lim(Math.atan2(E1.dot(F), E1.dot(N)), f0, f1) - fi) * 0.7; st += (lim(Math.atan2(E1.dot(BY), Math.hypot(E1.dot(N), E1.dot(F))) + storto, -5 * R, 5 * R) - st) * 0.7 }
  metti(); T.k = k; T.presa = quale; return T
}
/** Le mani sulle manopole. M: { perno, dentro, fuori } nel sistema del mezzo (+x a sinistra, +z avanti): i due capi della manopola sinistra; gira: quanto è girato il manubrio. */
const SU = V(0, 1, 0)
export function sulManubrio(tu, M, gira, petto, assS, su, k = 1, casa = null, polo = [0.75, -0.9, 0.2]) {
  for (const i of [0, 1]) { const l = i ? 1 : -1, p = (q, o) => o.set(l * q[0], q[1] - M.perno[1], -(q[2] - M.perno[2])).applyAxisAngle(SU, gira).add(B.set(0, M.perno[1], -M.perno[2])); p(M.fuori, P); p(M.dentro, BY); BY.sub(P); const lungo = BY.length(); BY.divideScalar(lungo); P.addScaledVector(BY, lungo * 0.5); if (casa) casa(P)
    N.set(0, 0.35, 0.94); N.addScaledVector(BY, -N.dot(BY)).normalize(); F.crossVectors(BY, N).multiplyScalar(l); afferra(tu, i, 'manopola', petto, assS, su, k, polo, [-32 * R, 40 * R, 10 * R]) } return TIENE
}

const E2 = V()
/** Da che parte punta la leva, nel sistema del mezzo: `a` in avanti (abbassa la lama), `b` di lato (radianti). */
export const direzioneLeva = (L, a = 0, b = 0, out = V()) => out.set(L.su[0] + b, L.su[1], L.su[2] + a).normalize()
export class Guida {
  /** W: { o, y, z, r, pende } nel sistema del mezzo (+x a sinistra, +z avanti). */
  constructor(W, { posto = 86, polo = [0.8, -1, 0], limite = 42, fianco = 9, leva = null } = {}) { this.W = W; this.leva = leva; /* { perno, su, presa }: la mano destra sta lì, e la sinistra tiene il volantino senza mai lasciarlo */ this.polo = [lim((fianco - W.o - 0.22) * 5, 0.05, polo[0]), polo[0]].map((x) => [x, polo[1], polo[2]]) /* nelle auto strette il gomito dalla parte della porta sta contro il fianco */; this.limite = limite * R; this.mani = [1, -1].map((w) => ({ w, base: w * posto * R, tiene: w * posto * R, t: -1, da: 0, a: 0, fermo: 0, alza: 0 })); this.giro = 0 }
  /** giro: di quanto è girato il volante (radianti, + verso l'esterno della mano sinistra, come corona() di furto-auto.js). */
  passo(dt, giro) {
    const v = dt > 0 ? (giro - this.giro) / dt : 0; this.giro = giro; if (this.leva) return
    for (const [i, m] of this.mani.entries()) {
      const altra = this.mani[1 - i], fuori = m.tiene + giro - m.base
      if (m.t >= 0) { m.t += dt / (0.30 + 0.10 * Math.abs(m.a - m.da)); const k = liscio(Math.min(1, m.t)); m.tiene = m.da + (m.a - m.da) * k; m.alza = Math.sin(Math.PI * Math.min(1, m.t)); if (m.t >= 1) { m.t = -1; m.alza = 0; m.fermo = 0 } continue } // m.da e m.a sono sulla corona: chi riprende il volante lo prende mentre gira
      m.fermo = Math.abs(v) < 0.25 && Math.abs(fuori) > 7 * R ? m.fermo + dt : 0
      const troppo = Math.abs(fuori) > this.limite, piu = Math.abs(fuori) >= Math.abs(altra.tiene + giro - altra.base) - 1e-6
      if (altra.t < 0 && piu && (troppo || m.fermo > 0.5)) { m.t = 0; m.da = m.tiene; m.a = m.base - giro - (troppo ? Math.sign(fuori) * 16 * R * Math.min(1, Math.abs(v) / 1.2) : 0) }
      else if (Math.abs(fuori) > this.limite * 1.45) m.tiene = m.base - giro + Math.sign(fuori) * this.limite * 1.45 // l'altra è ancora per aria: questa scivola sulla corona
    }
  }
  angolo(i) { return this.mani[i].tiene + this.giro }
  /** Le mani nello spazio del corpo: x a destra, −z avanti. petto, assS, su: quelli che sciatore.js passa a `tiene`. casa(v): dal mezzo al corpo (se il corpo non è sull'origine). */
  posa(tu, petto, assS, su, k = 1, casa = null) {
    const W = this.W, c = Math.cos(W.pende), s = Math.sin(W.pende)
    for (const i of [0, 1]) {
      if (i && this.leva) { const L = this.leva; direzioneLeva(L, L.a, L.b, BY); P.set(-L.perno[0], L.perno[1], -L.perno[2]).addScaledVector(E2.set(-BY.x, BY.y, -BY.z), L.presa); BY.copy(E2); if (casa) casa(P); N.set(0.10, 0, 1); N.addScaledVector(BY, -N.dot(BY)).normalize(); F.crossVectors(BY, N); afferra(tu, 1, 'manopola', petto, assS, su, k, [0.75, -1, 0.1], [-20 * R, 45 * R, 0]); continue }
      const m = this.mani[i], a = this.angolo(i), x = Math.sin(a), y = Math.cos(a); P.set(-(W.o + x * W.r), W.y + y * W.r * c, -(W.z + y * W.r * s)); if (casa) casa(P)
      F.set(-x, y * c, -y * s); N.set(0, s, c); BY.crossVectors(N, F).multiplyScalar(i ? 1 : -1).normalize() // lungo la corona, dalla parte del pollice
      P.addScaledVector(N, 0.007 * m.alza).addScaledVector(F, 0.009 * m.alza); afferra(tu, i, 'volante', petto, assS, su, k, this.polo[i], [2 * R, 60 * R, STORTO]).presa = this.dita(i, tu.dita.tipo)
    } return TIENE
  }
  /** Le dita: chiuse sulla corona; mentre la mano si sposta si aprono quel tanto che basta. */
  dita(i, tipo) { const m = this.mani[i]; if (!(m.alza > 0.02)) return 'volante'; const C = presa('volante', tipo)?.P; if (!C) return 'volante'; const D = MOLLE[i]; for (let j = 0; j < 21; j++) D[j] = C[j] * (1 - (j < 12 ? 0.42 : 0.3) * Math.min(1, m.alza * 1.6)); return D }
}
