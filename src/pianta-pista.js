// Il bastoncino di chi curva: la mano porta avanti il puntale, lo pianta, il corpo gli passa accanto mentre l'asta ruota nel pugno, poi si stacca e torna.
// Solo i punti dei corpi vicini (corpi-pista.js: +x la sinistra della persona, +z le punte). Prova: node prove/misura-bastoni-npc.mjs
import { Quaternion, Vector3 } from 'three'
import { raggioPresa } from './presa-pista.js'

const VOGLIA = 11 // in gente-pista.js, M.puntaS e M.puntaD: quanto chi scia vuole piantare, a sinistra e a destra
const ASTA = 1.113, RICHIAMO = .36, AVANTI = .44
const q = new Quaternion(), v = new Vector3(), a = new Vector3()
const morbido = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

/** Dopo passo e gesti: decide quando piantare e porta la mano. `libero` è falso quando le braccia servono ad altro. */
export function piantaInCurva(o, X, n, libero) {
  const w = n.maglie?.[0]?.morphTargetInfluences, dt = o.dt ?? 0
  let P = o.pianta
  if (!P) P = o.pianta = { fase: '', lato: 0, t: 0, quanto: 0, terra: new Vector3(), punta: new Vector3(), pronto: [true, true] }
  if (!w || dt > .25) { P.fase = ''; P.quanto = 0; return }
  for (const i of [0, 1]) if (w[VOGLIA + i] < .06) P.pronto[i] = true
  const vel = n.vc ?? 0
  if (!P.fase && libero && vel > 2) for (const i of [0, 1]) if (P.pronto[i] && w[VOGLIA + i] > .2 && X[74 + i] > .9) {
    P.pronto[i] = false; P.fase = 'porta'; P.lato = i; P.t = 0; break
  }
  if (!P.fase) { P.quanto = 0; return }
  const i = P.lato, l = i ? -1 : 1, k = o.k, porta = n.liv === 2 ? .24 : .30, corsa = n.liv === 2 ? .30 : .40, m = 9 + i * 3
  P.t += dt
  if (!libero && P.fase !== 'torna') { P.fase = 'torna'; P.t = 0; P.da = P.quanto }
  if (P.fase === 'porta') {
    const u = P.t / porta
    P.quanto = morbido(u); P.punta.set(.43 * l * k, (.03 + .13 * (1 - morbido((u - .35) / .65))) * k, AVANTI * k)
    if (u >= 1) {
      // il momento esatto del contatto cade fra due fotogrammi: si conta la strada già fatta da allora
      P.fase = 'carico'; P.t -= porta; P.quanto = 1
      P.terra.set(.43 * l * k, -.012, AVANTI * k - Math.min(corsa * k, vel * P.t)).applyQuaternion(n.g.quaternion).add(n.g.position)
    }
  }
  if (P.fase === 'carico') {
    q.copy(n.g.quaternion).invert(); P.punta.copy(P.terra).sub(n.g.position).applyQuaternion(q)
    if (P.punta.z < (AVANTI - corsa) * k || P.t > .3) { P.fase = 'torna'; P.t = 0; P.da = 1 }
  }
  if (P.fase === 'torna') {
    // si stacca seguendo l'arco che stava facendo, si alza e la mano torna al suo posto
    const u = P.t / RICHIAMO; P.quanto = P.da * (1 - morbido(u))
    P.punta.y = Math.max(P.punta.y, .03 * k + .22 * k * morbido(u * 1.6)); P.punta.z = Math.max(P.punta.z - vel * dt * Math.max(0, .5 - u * 2), -.12 * k)
    if (u >= 1) { P.fase = ''; P.quanto = 0; return }
  }
  // La mano sta sopra il puntale alla lunghezza dell'asta. Scende mentre il corpo passa: è il peso che ci si appoggia un attimo
  const L = P.raggio ??= raggioPresa(k, o.P.scala), passa = AVANTI * k - P.punta.z
  const x = l * .37 * k
  if (P.fase !== 'torna') {
    P.z = (AVANTI - .02) * k - .22 * morbido(passa / (.75 * k)) * k
    P.y = P.punta.y + Math.sqrt(Math.max(.4 * L * L, L * L - (x - P.punta.x) ** 2 - (P.z - P.punta.z) ** 2))
  }
  const { y, z } = P
  const dx = (x - X[m]) * P.quanto, dy = (y - X[m + 1]) * P.quanto, dz = (z - X[m + 2]) * P.quanto
  X[m] += dx; X[m + 1] += dy; X[m + 2] += dz
  X[m + 6] += dx * .5; X[m + 7] += dy * .5; X[m + 8] += dz * .5
  X[59 + i * 3] += dx; X[60 + i * 3] += dy; X[61 + i * 3] += dz
  // Il puntale lo risolve chi chiude il pugno (presa-pista.js), come nella spinta: la mano libera tiene la punta che ha già
  const S = o.passo; if (!S) return
  const mia = morbido(P.quanto * 4), sua = S.presa || 0, parte = sua / (sua + mia || 1) // se comincia una spinta, le cede il puntale
  for (const j of [0, 1]) {
    const Q = S.punta[j]; v.copy(Q); a.fromArray(X, 65 + j * 3).normalize(); Q.fromArray(X, 59 + j * 3).addScaledVector(a, ASTA * k)
    if (j === i) Q.lerp(P.punta, P.quanto)
    if (j !== i || P.fase !== 'carico') Q.y = Math.max(Q.y, .03 - (n.alto || 0))
    Q.lerp(v, parte)
  }
  S.presa = Math.max(mia, sua)
}

/** Fra una piantata e l'altra il puntale viaggia sopra la neve. */
export function puntaleAlto(X, o, n) {
  for (const j of [0, 1]) {
    a.fromArray(X, 65 + j * 3).normalize(); const y = Math.max(-1, (.05 - (n.alto || 0) - X[60 + j * 3]) / (ASTA * o.k))
    if (a.y >= y) continue
    const h = Math.hypot(a.x, a.z), f = Math.sqrt(1 - y * y) / Math.max(h, 1e-6)
    if (h < 1e-6) a.z = -Math.sqrt(1 - y * y); else { a.x *= f; a.z *= f }
    a.y = y; a.toArray(X, 65 + j * 3)
  }
}
