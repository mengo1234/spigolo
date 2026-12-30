// Come cade una persona: quattordici punti con il loro peso (anche, vita, spalle, testa, gomiti, mani, ginocchia, caviglie) legati dalle ossa.
// Non c'è una caduta scritta: le gambe cedono, le mani cercano terra, il busto arriva dopo, la neve frena. Ogni spinta, pendio e gradino dà la sua.
// Finita la caduta il corpo resta com'è finito, respira, e da lì si rialza (rialzarsi.js).
import { Matrix4, Quaternion, Vector3 } from 'three'
import { INDICE as I } from './persone-corpo.js'
import { appoggiaSnodo, versoTesta } from './rialzarsi.js'
const AS = 0, AD = 1, VI = 2, SS = 3, SD = 4, TE = 5, GS = 6, GD = 7, MS = 8, MD = 9, KS = 10, KD = 11, CS = 12, CD = 13, N = 14, PASSO = 1 / 120
const OSSO = ['L_Thigh', 'R_Thigh', 'Spine1', 'L_UpperArm', 'R_UpperArm', 'Head', 'L_Forearm', 'R_Forearm', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot']
const LEGGERO = [11, 11, 14, 9, 9, 5.5, 2.2, 2.2, 1.2, 1.2, 7, 7, 3.5, 3.5].map((m) => 1 / m), RAGGIO = [.115, .115, .115, .085, .085, .118, .05, .05, .040, .040, .065, .065, .058, .058]
// ossa: lunghezza fissa. Il resto: [a, b, minimo, massimo] in parti della distanza a riposo, oppure in metri se il minimo è negativo
const OSSA = [[AS, AD], [AS, VI], [AD, VI], [SS, SD], [SS, VI], [SD, VI], [SS, GS], [SD, GD], [GS, MS], [GD, MD], [AS, KS], [AD, KD], [KS, CS], [KD, CD]]
const LIMITI = [[AS, SS, .80, 1.04], [AD, SD, .80, 1.04], [AS, SD, .82, 1.05], [AD, SS, .82, 1.05], [TE, SS, .84, 1.20], [TE, SD, .84, 1.20], [TE, VI, .90, 1.01], [KS, KD, -.17], [CS, CD, -.15], [MS, MD, -.15], [MS, VI, -.21], [MD, VI, -.21], [GS, VI, -.20], [GD, VI, -.20], [KS, SS, -.36], [KD, SD, -.36], [CS, AD, -.32], [CD, AS, -.32], [MS, TE, -.17], [MD, TE, -.17]]
const caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }, liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// L'IK parte dall'ultimo orientamento dell'arto. Se ripartisse ogni volta
// dal riposo, allineandosi all'asse opposto potrebbe ruotare di mezzo giro
// anche se la punta del guanto si è spostata solo di pochi millimetri.
const ARTI = ['L', 'R'].flatMap(l => ['UpperArm', 'Forearm', 'Thigh', 'Calf'].map(o => l + '_' + o))
const ESTREMI = ['L_Hand', 'R_Hand', 'L_Foot', 'R_Foot']
const u = new Vector3(), v = new Vector3(), w = new Vector3(), M = new Matrix4(), qa = new Quaternion(), qb = new Quaternion(), qc = new Quaternion(), uno = new Quaternion()
/** L'orientamento di un pezzo di busto: sinistra, destra e un punto sopra (o sotto, se verso = -1). */
function telaio(q, p, s, d, alto, verso) {
  u.set(p[s * 3] - p[d * 3], p[s * 3 + 1] - p[d * 3 + 1], p[s * 3 + 2] - p[d * 3 + 2]).normalize(); v.set(p[alto * 3] - (p[s * 3] + p[d * 3]) / 2, p[alto * 3 + 1] - (p[s * 3 + 1] + p[d * 3 + 1]) / 2, p[alto * 3 + 2] - (p[s * 3 + 2] + p[d * 3 + 2]) / 2).multiplyScalar(verso)
  w.crossVectors(u, v).normalize(); v.crossVectors(w, u); return q.setFromRotationMatrix(M.makeBasis(u, v, w))
}
/** Una spinta che butta giù: (x, z) la direzione nel sistema del gruppo (non serve normalizzarla), forza in m/s presi dal corpo (1 = perde l'equilibrio, 3 = botta, 5+ = vola), alto = altezza del punto colpito in metri dai piedi, su = m/s verso l'alto.
 *  Colpito dalle anche in su cade dalla parte dove va la botta; colpito alle gambe gli partono i piedi e cade dalla parte da cui arriva. Mette la caduta in c.cade; chi chiama fa `c.cade.avanti(c, dt, suolo)` a ogni quadro (la gente dei rifugi lo fa già in Persone.terra: lì basta p.fis.alto). */
export function spingi(c, { x = 0, z = 1, forza = 2, alto = 1.2, su = 0, ostacoli = [] } = {}) { const l = Math.hypot(x, z) || 1; return c.cade = new Caduta(c, { vx: x / l * forza, vz: z / l * forza, vy: su, alto, ostacoli }) }
export class Caduta {
  /** c: Corpo in piedi (o seduto). vx, vz, vy: la spinta, nel gruppo. alto: a che altezza è arrivata (m), se si sa. scivola: partono i piedi e il busto resta indietro. ostacoli: [{ x, z, w, d, giro }]. */
  constructor(c, { vx = 0, vz = 0, vy = 0, scivola = false, alto = null, ostacoli = [] } = {}) {
    const P = c.posa, k = c.k, p = this.p = new Float64Array(N * 3), o = this.o = new Float64Array(N * 3), r = P.r, s = Math.sin(c.giro), q = Math.cos(c.giro); this.k = k; this.t = 0; this.resto = 0; this.a = 0; this.terra = 0; this.fermo = 0; this.ostacoli = ostacoli; this.seme = c.seme; this.colpo = 0; this.giro0 = c.giro
    const l = Math.hypot(vx, vz) || 1; this.dx = vx / l; this.dz = vz / l; const pi = P.piega, cp = Math.cos(pi), sp = Math.sin(pi)
    this.r = new Float64Array(N * 3)
    for (let i = 0; i < N; i++) { const b = I[OSSO[i]] * 3, j = i * 3, testa = i === TE ? .09 : 0; let x = P.P[b], y = P.P[b + 1] + testa, z = P.P[b + 2]; { const y1 = y * cp - z * sp; z = y * sp + z * cp; y = y1 } p[j] = c.x + (x * q + z * s) * k; p[j + 1] = P.y + y * k; p[j + 2] = c.z + (-x * s + z * q) * k; this.r[j] = r[b]; this.r[j + 1] = r[b + 1] + testa; this.r[j + 2] = r[b + 2] }
    const rip = (a, b) => Math.hypot(this.r[a * 3] - this.r[b * 3], this.r[a * 3 + 1] - this.r[b * 3 + 1], this.r[a * 3 + 2] - this.r[b * 3 + 2]) * k; this.L = OSSA.map(([a, b]) => rip(a, b)); this.G = LIMITI.map(([a, b, m, n]) => m < 0 ? [-m * k, 9] : [rip(a, b) * m, rip(a, b) * n]); this.gamba = (this.L[10] + this.L[12]); this.braccio = this.L[6] + this.L[8]
    // la spinta prende il busto, i piedi restano indietro; chi scivola fa il contrario. Un filo di torsione, così nessuno cade dritto
    const tor = (caso(c.seme * 3.1) - .5) * 1.6; for (let i = 0; i < N; i++) { const j = i * 3, h = Math.min(1.25, Math.max(0, (p[j + 1] - P.y) / (1.15 * k))), f = scivola ? 1.25 - 1.15 * h : alto == null ? .12 + .95 * h : Math.max(-.35, Math.min(1.7, .72 * (1 + ((p[j + 1] - P.y) / k - .95) * (alto / k - .95) / .26))), lato = ((p[j] - c.x) * q - (p[j + 2] - c.z) * s) / k; o[j] = p[j] - (vx * f + c.vx * (1 - f) * .5 - lato * s * tor) * PASSO; o[j + 1] = p[j + 1] - vy * PASSO; o[j + 2] = p[j + 2] - (vz * f + c.vz * (1 - f) * .5 - lato * q * tor) * PASSO }
    this.dq = new Float32Array(P.q); this.db = [P.bx, P.by, P.bz]; this.qA = telaio(new Quaternion(), this.r, AS, AD, VI, 1).invert(); this.qB = telaio(new Quaternion(), this.r, SS, SD, VI, -1).invert(); this.piede = [0, 1].map((i) => c.piedi[i].g); this.scivola = scivola; P.piega = P.lato = 0; c.alza = 0
  }
  /** Una molla morbida: porta il punto i verso (x, y, z). */
  tira(i, x, y, z, f) { const p = this.p, j = i * 3, h = f * PASSO * PASSO; p[j] += (x - p[j]) * h; p[j + 1] += (y - p[j + 1]) * h; p[j + 2] += (z - p[j + 2]) * h }
  lega(a, b, min, max, forza = 1) { const p = this.p, A = a * 3, B = b * 3; const dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], d = Math.hypot(dx, dy, dz) || 1e-6; if (d >= min && d <= max) return; const wa = LEGGERO[a], wb = LEGGERO[b], g = (d - (d < min ? min : max)) / d / (wa + wb) * forza; p[A] += dx * g * wa; p[A + 1] += dy * g * wa; p[A + 2] += dz * g * wa; p[B] -= dx * g * wb; p[B + 1] -= dy * g * wb; p[B + 2] -= dz * g * wb }
  passo(suolo) {
    const { p, o, k, t } = this, tono = this.a ? Math.max(.12, Math.exp(-(t - this.a) * 3.2)) : 1, g = 9.8 * PASSO * PASSO, fr = this.colpo > 3 ? .990 : .9985
    for (let i = 0; i < N; i++) { const j = i * 3; for (let a = 0; a < 3; a++) { const x = p[j + a]; p[j + a] += (x - o[j + a]) * fr - (a === 1 ? g : 0); o[j + a] = x } }
    // davanti al bacino e davanti al petto
    telaio(qa, p, AS, AD, VI, 1); const fx = w.x, fy = w.y, fz = w.z; telaio(qb, p, SS, SD, VI, -1); const cx = w.x, cy = w.y, cz = w.z, prono = this.prono = cy < 0
    // i riflessi: le mani vanno dove si sta per cadere, il mento rientra
    if (tono > .15) { const f = tono * 95; for (const [m, s, l] of [[MS, SS, 1], [MD, SD, -1]]) { const S = s * 3, lx = p[SS * 3] - p[SD * 3], lz = p[SS * 3 + 2] - p[SD * 3 + 2], n = Math.hypot(lx, lz) || 1, x = p[S] + this.dx * .40 * k + lx / n * l * .10 * k, z = p[S + 2] + this.dz * .40 * k + lz / n * l * .10 * k; this.tira(m, x, Math.max(p[S + 1] - .42 * k, suolo(x, z) + .04 * k), z, f * liscio(.04, .22, t)) } this.tira(TE, p[TE * 3] + cx * .22, p[TE * 3 + 1] + cy * .22 + .04, p[TE * 3 + 2] + cz * .22, tono * 60) }
    // le gambe cedono, una prima dell'altra; a terra si rilassano
    const ced = this.a ? liscio(this.a, this.a + .9, t) : 0; for (const [a, c, s] of [[AS, CS, 0], [AD, CD, 1]]) { const pr = .03 + .13 * caso(this.seme * 2.3 + s), giu = 1 - (.22 + .12 * caso(this.seme * 7.7 + s)) * liscio(pr, pr + .42, t); this.lega(a, c, .58 * this.gamba, this.gamba * Math.max(.995 * ced, giu), .22) }
    for (let n = 0; n < 7; n++) {
      for (let i = 0; i < OSSA.length; i++) this.lega(OSSA[i][0], OSSA[i][1], this.L[i], this.L[i]); for (let i = 0; i < LIMITI.length; i++) if (!(this.incrocia && (i === 7 || i === 8))) this.lega(LIMITI[i][0], LIMITI[i][1], this.G[i][0], this.G[i][1], .6)
      const reg = this.braccio * (.30 + .42 * tono); this.lega(SS, MS, reg, 9, .25); this.lega(SD, MD, reg, 9, .25); this.lega(AS, CS, .60 * this.gamba, 9, .8); this.lega(AD, CD, .60 * this.gamba, 9, .8)
      // Il busto cede fra anche e spalle, ma non può avvitarsi di mezzo
      // giro. Sopra i 60 gradi riportiamo gli assi nello stesso emisfero
      // con forze opposte sulle due estremità, senza traslare il baricentro.
      u.fromArray(p, AS * 3).sub(v.fromArray(p, AD * 3)).normalize()
      w.fromArray(p, SS * 3).sub(v.fromArray(p, SD * 3)).normalize()
      const ang = u.dot(w)
      if (ang < .50) {
        const e = Math.min(.0015, (.50 - ang) * .012) * k
        for (let j = 0; j < 3; j++) {
          const a = u.getComponent(j), b = w.getComponent(j)
          const anca = (b - ang * a) * e, spalla = (a - ang * b) * e
          p[AS * 3 + j] += anca; p[AD * 3 + j] -= anca
          p[SS * 3 + j] += spalla; p[SD * 3 + j] -= spalla
        }
      }
      // ginocchia e gomiti si piegano da una parte sola; la coscia non va dietro la schiena
      for (const [a, b, c, x, y, z, m] of [[AS, KS, CS, fx, fy, fz, .02], [AD, KD, CD, fx, fy, fz, .02], [SS, GS, MS, -cx, -cy, -cz, -.02], [SD, GD, MD, -cx, -cy, -cz, -.02]]) { const A = a * 3, B = b * 3, C = c * 3, d = (p[B] - (p[A] + p[C]) / 2) * x + (p[B + 1] - (p[A + 1] + p[C + 1]) / 2) * y + (p[B + 2] - (p[A + 2] + p[C + 2]) / 2) * z; if (d < m * k) { const e = Math.min(.004, (m * k - d) * .5); p[B] += x * e; p[B + 1] += y * e; p[B + 2] += z * e; p[C] -= x * e * .7; p[C + 1] -= y * e * .7; p[C + 2] -= z * e * .7 } }
      for (const [a, b] of [[AS, KS], [AD, KD]]) { const A = a * 3, B = b * 3, d = (p[B] - p[A]) * fx + (p[B + 1] - p[A + 1]) * fy + (p[B + 2] - p[A + 2]) * fz, m = -.12 * k; if (d < m) { const e = Math.min(.004, (m - d) * .5); p[B] += fx * e; p[B + 1] += fy * e; p[B + 2] += fz * e } }
      // col bacino basso lo stinco non si rizza: il piede scende e scivola via, il ginocchio lo accompagna
      if (this.bassa > 0) for (const [a, g, c] of [[AS, KS, CS], [AD, KD, CD]]) { const A = a * 3, G = g * 3, C = c * 3, d = p[C + 1] - suolo(p[C], p[C + 2]) - p[G + 1] + suolo(p[G], p[G + 2]) - .07 * k; if (d > 0) { const e = Math.min(.0022, d * .3) * this.bassa, x = p[C] - p[A], z = p[C + 2] - p[A + 2], l = Math.max(.1, Math.hypot(x, z)); p[C + 1] -= e; p[C] += x / l * e; p[C + 2] += z / l * e } }
      // la neve sotto, i gradini e i tavoli attorno
      let toc = 0; for (let i = 0; i < N; i++) {
        const j = i * 3, R = this.spesso(i) * k; for (const q of this.ostacoli) { const s = Math.sin(q.giro ?? 0), c = Math.cos(q.giro ?? 0), ux = (p[j] - q.x) * c - (p[j + 2] - q.z) * s, uz = (p[j] - q.x) * s + (p[j + 2] - q.z) * c, ex = q.w / 2 + R - Math.abs(ux), ez = q.d / 2 + R - Math.abs(uz); if (ex > 0 && ez > 0 && p[j + 1] - this.suolo0 < .75) { const e = Math.min(ex, ez, .02), a = ex < ez ? Math.sign(ux) : 0, b = ex < ez ? 0 : Math.sign(uz); p[j] += (a * c + b * s) * e; p[j + 2] += (-a * s + b * c) * e; this.urta = true } }
        let h = suolo(p[j], p[j + 2]) + R; if (h - p[j + 1] > .24 * k) { p[j] = o[j]; p[j + 2] = o[j + 2]; h = suolo(p[j], p[j + 2]) + R } if (p[j + 1] >= h) continue
        // La prima proiezione può già togliere il contatto. Campionare
        // soltanto all'ultima iterazione perdeva gran parte degli impatti.
        if (i <= TE && o[j + 1] > h) this.botta = Math.max(this.botta ?? 0, (o[j + 1] - h) / PASSO)
        const giu = h - p[j + 1]; p[j + 1] = h; const vx = p[j] - o[j], vz = p[j + 2] - o[j + 2], l = Math.hypot(vx, vz), presa = (i >= CS ? .9 : .42) * (this.a && i >= CS ? .5 : 1) * giu + 1.2e-4, e = l > presa ? presa / l : 1; p[j] -= vx * e; p[j + 2] -= vz * e; if (n === 6) o[j + 1] = p[j + 1]; if (i <= SD) toc++
      } this.colpo = toc
    }
    this.piedi(suolo); this.pesa()
    // nessun arto va più svelto di quanto può andare davvero
    for (let i = 0; i < N; i++) { const j = i * 3, x = p[j] - o[j], y = p[j + 1] - o[j + 1], z = p[j + 2] - o[j + 2], l = Math.hypot(x, y, z), m = (this.svelto ?? 7.4) * PASSO; if (l > m) { const e = m / l; p[j] = o[j] + x * e; p[j + 1] = o[j + 1] + y * e; p[j + 2] = o[j + 2] + z * e } }
    // chi resta in bilico su un fianco si lascia andare; poi si riprende: una mano alla testa, un ginocchio che sale
    if (this.a && Math.abs(cy) < .75) { const g = 5 * PASSO * PASSO * (prono ? 1 : -1), n = Math.hypot(cx, cz) || 1; for (const [a, b] of [[SS, SD], [AS, AD]]) { const j = (p[a * 3 + 1] > p[b * 3 + 1] ? a : b) * 3; p[j] += cx / n * g; p[j + 2] += cz / n * g } }
    if (this.a) { const e = liscio(this.a + .5, this.a + 1.1, t) * (1 - liscio(this.a + 1.2, this.a + 1.6, t)), i = caso(this.seme * 4.9) > .5 ? 1 : 0; if (e > .01) { const m = (i ? MD : MS), T = TE * 3; if (caso(this.seme * 8.3) > .35) this.tira(m, p[T] + cx * .1 * k, p[T + 1] + .1 * k, p[T + 2] + cz * .1 * k, e * 34) } this.riprende = e; this.quale = i ? 0 : 1 }
    if (!this.a && this.colpo >= 1) this.a = t
    if (this.a) { const e = this.era ??= new Float64Array(N * 3); e.set(p); this.distende(suolo); this.sulPosto(e); this.striscia(suolo) }
    // Alla fine della distensione smorziamo le oscillazioni residue
    // solo mentre il busto tocca terra. Il volo conserva la sua inerzia.
    if (this.colpo && this.a && t > this.a + 2.4) {
      const perdita = .075 * liscio(2.4, 2.9, t - this.a)
      for (let j = 0; j < p.length; j++) o[j] += (p[j] - o[j]) * perdita
    }
    this.t += PASSO
  }
  /** Rilassarsi muove gli arti, non fa girare né camminare chi è steso: quanto distende() ha spostato tutto il corpo si toglie, e metà di quanto l'ha girato (tutto farebbe scattare le braccia). era: i punti di prima. */
  sulPosto(era) {
    const { p, o } = this; let m = 0, x = 0, z = 0, X = 0, Z = 0; for (let i = 0; i < N; i++) { const j = i * 3, w = 1 / LEGGERO[i]; m += w; x += era[j] * w; z += era[j + 2] * w; X += p[j] * w; Z += p[j + 2] * w } x /= m; z /= m; X /= m; Z /= m
    let a = 0, b = 0; for (let i = 0; i < N; i++) { const j = i * 3, w = 1 / LEGGERO[i], ex = era[j] - x, ez = era[j + 2] - z, px = p[j] - X, pz = p[j + 2] - Z; a += w * (ex * pz - ez * px); b += w * (ex * px + ez * pz) }
    const g = -.5 * Math.atan2(a, b), c = Math.cos(g), s = Math.sin(g); for (const q of [p, o]) for (let j = 0; j < N * 3; j += 3) { const u = q[j] - X, v = q[j + 2] - Z; q[j] = x + u * c - v * s; q[j + 2] = z + u * s + v * c }
  }
  /** Lo stesso in orizzontale: ossa e riflessi tirano fra loro e non possono far ripartire tutto il corpo. A terra si va più svelti di prima solo se spinge il pendio, o piano, per finire di adagiarsi. Contro un tavolo (urta) il corpo ne esce, ma senza prendere slancio. */
  striscia(suolo) {
    const { p, o } = this, t = this.t - this.a; let m = 0, x = 0, z = 0, X = 0, Z = 0; for (let i = 0; i < N; i++) { const j = i * 3, w = 1 / LEGGERO[i]; m += w; X += p[j] * w; Z += p[j + 2] * w; x += (p[j] - o[j]) * w; z += (p[j + 2] - o[j + 2]) * w } x /= m; z /= m; X /= m; Z /= m
    const v = Math.hypot(x, z), piano = (.9 - .6 * liscio(.05, .5, t)) * PASSO; if (v > piano) {
      const h = suolo(X, Z), a = Math.max(-.8, Math.min(.8, (h - suolo(X + .1, Z)) / .1)), b = Math.max(-.8, Math.min(.8, (h - suolo(X, Z + .1)) / .1)), giu = Math.max(0, (a * x + b * z) / v) / (1 + a * a + b * b) * 9.8 * PASSO * PASSO, puo = Math.max(piano, (this.corsa ?? v) + giu)
      if (v > puo) { const e = 1 - puo / v, f = this.urta ? o : p, s = this.urta ? e : -e; for (let j = 0; j < N * 3; j += 3) { f[j] += x * s; f[j + 2] += z * s } this.corsa = puo } else this.corsa = v
    } else this.corsa = v
    this.urta = false
  }
  /** La terra ferma chi cade, non lo rilancia: se le ossa puntellate danno al corpo intero una spinta in su che prima non aveva, si toglie a tutti i punti allo stesso modo. */
  pesa() {
    const { p, o } = this; let m = 0, v = 0; for (let i = 0; i < N; i++) { const w = 1 / LEGGERO[i]; m += w; v += w * (p[i * 3 + 1] - o[i * 3 + 1]) } v /= m
    const prima = this.saliva ?? v, puo = Math.max(prima - 9.8 * PASSO * PASSO, .25 * PASSO); if (v > puo) { const e = v - puo; for (let i = 0; i < N; i++) o[i * 3 + 1] += e; v = puo } this.saliva = v
    if (this.bassa > 0) { // col bacino basso anche girare costa: niente capriole né trottole da soli
      const su = .9 * PASSO; for (let j = 1; j < N * 3; j += 3) { const e = p[j] - o[j] - su; if (e > 0) o[j] += e * .6 * this.bassa }
      let x = 0, z = 0, X = 0, Z = 0; for (let i = 0; i < N; i++) { const j = i * 3, w = 1 / LEGGERO[i] / m; x += p[j] * w; z += p[j + 2] * w; X += (p[j] - o[j]) * w; Z += (p[j + 2] - o[j + 2]) * w }
      let a = 0, b = 1e-6; for (let i = 0; i < N; i++) { const j = i * 3, w = 1 / LEGGERO[i], u = p[j] - x, q = p[j + 2] - z; a += w * (u * (p[j + 2] - o[j + 2] - Z) - q * (p[j] - o[j] - X)); b += w * (u * u + q * q) }
      const g = a / b * (this.colpo ? .06 : .02) * this.bassa; for (let j = 0; j < N * 3; j += 3) { o[j] -= (p[j + 2] - z) * g; o[j + 2] += (p[j] - x) * g }
    }
  }
  /** I piedi pesano (scarpa e stinco) e chi cade non li tira su: strisciano dietro alle ginocchia. Possono staccarsi appena, e quando il bacino è basso lo stinco ricade. */
  piedi(suolo) {
    const { p, o, k } = this, bacino = (p[1] + p[4]) / 2, sale = Math.max(0, bacino - (o[1] + o[4]) / 2), basso = this.bassa = 1 - liscio(.45 * k, .75 * k, bacino - suolo((p[0] + p[3]) / 2, (p[2] + p[5]) / 2))
    for (const [a, g, c] of [[AS, KS, CS], [AD, KD, CD]]) {
      const A = a * 3, G = g * 3, C = c * 3, h = p[C + 1] - suolo(p[C], p[C + 2]) - this.spesso(c) * k; if (h < .02 * k) continue
      const v = p[C + 1] - o[C + 1] - sale, su = (.9 - .7 * liscio(.10 * k, .32 * k, h)) * PASSO; if (v > su) o[C + 1] += (v - su) * .5 // non scalcia verso l'alto
      const ritto = liscio(-.04 * k, .16 * k, h + this.spesso(c) * k - p[G + 1] + suolo(p[G], p[G + 2])) * basso; if (ritto > 0) { p[C + 1] -= Math.min(h, 40 * ritto * PASSO * PASSO); const x = p[C] - p[A], z = p[C + 2] - p[A + 2], l = Math.hypot(x, z), e = l > .1 * k ? 26 * ritto * PASSO * PASSO / l : 0; p[C] += x * e; p[C + 2] += z * e /* il ginocchio si apre: il piede scivola indietro */; for (const j of [0, 2]) o[C + j] += (p[C + j] - o[C + j]) * .02 * ritto }
    }
  }
  /** Quanto è spesso quel punto: la mano, passato il colpo, si spiana sulla neve. */
  spesso(i) { return RAGGIO[i] - (this.a && (i === MS || i === MD) ? .012 * liscio(.6, 1.3, this.t - this.a) : 0) }
  /** A terra i muscoli mollano: le gambe scivolano in giù e si distendono, una quasi dritta e l'altra un po' piegata in fuori, diverse per ognuno. Senza, restavano a rana o addosso al petto. */
  distende(suolo) {
    const t = this.t - this.a, e = liscio(.05, .40, t) * (1 - liscio(2.4, 2.85, t)); if (e < .001) return; const { p, o, k } = this
    let gx = (p[0] + p[3] - p[SS * 3] - p[SD * 3]) / 2, gz = (p[2] + p[5] - p[SS * 3 + 2] - p[SD * 3 + 2]) / 2; const l = Math.hypot(gx, gz); if (l < .12 * k) return; gx /= l; gz /= l; const sale = this.riprende ?? 0
    const lato = (p[0] - p[3]) * -gz + (p[2] - p[5]) * gx < 0 ? -1 : 1, dritta = caso(this.seme * 5.3) > .5 ? 1 : 0 // da che parte sta la gamba sinistra
    const va = (i, x, z, su, v) => { const j = i * 3, y = suolo(x, z) + this.spesso(i) * k + su, dx = x - p[j], dy = y - p[j + 1], dz = z - p[j + 2], d = Math.hypot(dx, dy, dz); if (d < .004) return; const corre = Math.hypot(p[j] - o[j], p[j + 1] - o[j + 1], p[j + 2] - o[j + 2]) / PASSO, m = Math.min(v, d * 5) * e * PASSO / d * Math.max(0, 1 - corre / 2.2); // chi sta già volando non riceve altra spinta
      for (const q of [p, o]) { q[j] += dx * m; q[j + 1] += dy * m; q[j + 2] += dz * m } }
    // ginocchia o caviglie incrociate: una gamba si alza un poco e passa sopra l'altra, se no si spingono a vicenda e restano annodate
    const tra = (a, b) => ((p[a * 3] - p[b * 3]) * -gz + (p[a * 3 + 2] - p[b * 3 + 2]) * gx) * lato / k, nodo = 1 - liscio(.02, .15, Math.min(tra(KS, KD), tra(CS, CD))); this.incrocia = nodo > .05 && t < 2.3
    this.braccia(va, gx, gz, lato, k)
    for (const i of [AS, AD]) va(i, p[i * 3], p[i * 3 + 2], 0, 1.0) // e anche il fianco rimasto su
    for (const [a, g, c, s] of [[AS, KS, CS, 0], [AD, KD, CD, 1]]) {
      const f = s ? -lato : lato, fx = -gz * f, fz = gx * f, r = caso(this.seme * 9.1 + s), A = a * 3, G = g * 3, C = c * 3, dentro = 1 - liscio(-.01, .05, ((p[G] - (p[A] + p[C]) / 2) * fx + (p[G + 2] - (p[A + 2] + p[C + 2]) / 2) * fz) / k), apre = s === dritta ? .05 + .10 * r : .13 + .17 * r, su = s === this.quale ? sale : 0, piega = (s === dritta ? .992 : this.prono ? .955 + .025 * r : .93 + .045 * r) - .10 * su, lungo = this.gamba * (piega + (.997 - piega) * dentro), ca = Math.cos(apre), sa = Math.sin(apre) // un ginocchio caduto in dentro prima si raddrizza, poi si apre dalla parte sua
      const sopra = this.incrocia && s !== dritta ? .15 * nodo * k : 0, x = p[A] + (gx * ca + fx * sa) * lungo, z = p[A + 2] + (gz * ca + fz * sa) * lungo, h = Math.sqrt(Math.max(0, this.gamba * this.gamba - lungo * lungo)) / 2
      const gi = (p[G] - p[A]) * gx + (p[G + 2] - p[A + 2]) * gz, alta = this.prono ? liscio(.18, .28, (p[A + 1] - suolo(p[A], p[A + 2])) / k) : 0, w = (1 - liscio(-.14, .06, gi / k)) * (1 - alta), m = (a, b) => a + (b - a) * w // il ginocchio è ancora verso il petto: prima esce di lato, poi scende
      if (alta > 0) { const h = 1.1 * alta * e * PASSO; for (const q of [p, o]) { q[G] += gx * h; q[G + 2] += gz * h; q[C] += gx * h; q[C + 2] += gz * h; q[A] -= gx * h * .5; q[A + 2] -= gz * h * .5 } } // in ginocchio col petto a terra: le ginocchia scivolano indietro e la pancia scende
      va(c, m(x, p[A] + (fx * .55 + gx * .40) * k), m(z, p[A + 2] + (fz * .55 + gz * .40) * k), m(sopra, .10 * k), 1.6)
      va(g, m((p[A] + x) / 2 + (fx * ca - gx * sa) * h, p[A] + (fx * .32 + gx * .32) * k), m((p[A + 2] + z) / 2 + (fz * ca - gz * sa) * h, p[A + 2] + (fz * .32 + gz * .32) * k), m(this.prono ? 0 : h * (.35 + .5 * su) + .10 * k * dentro, .12 * k) + sopra, 1.3)
    }
  }
  /** Anche le braccia mollano: girano attorno alla spalla, sempre dalla parte di fuori, e si posano lungo il corpo o di lato, col gomito un po' piegato. A pancia in giù una mano resta vicino al viso. */
  braccia(va, gx, gz, lato, k) {
    const { p } = this, t = this.t - this.a, forte = liscio(.30, .80, t), testa = this.riprende ?? 0
    for (const [S, G, M, s] of [[SS, GS, MS, 0], [SD, GD, MD, 1]]) {
      const f = s ? -lato : lato, fx = -gz * f, fz = gx * f, r = caso(this.seme * 6.7 + s * 2.3), q = caso(this.seme * 3.9 + s * 5.1), su = this.prono && (caso(this.seme * 2.1) > .5 ? 1 : 0) === s, w = forte * (1 - (s === 1 - (this.quale ?? 9) ? testa : 0)); if (w < .01 || this.scosta === s) continue
      const A = S * 3, B = G * 3, ora = Math.atan2((p[B] - p[A]) * fx + (p[B + 2] - p[A + 2]) * fz, (p[B] - p[A]) * gx + (p[B + 2] - p[A + 2]) * gz), alfa = su ? 1.25 + .35 * r : .38 + .55 * r, beta = su ? 1.0 + .5 * q : this.prono ? -.05 + .4 * q : -.30 + .75 * q
      const a = Math.max(.25, ora < -1.6 ? 2.4 : Math.abs(alfa - ora) > .7 ? ora + Math.sign(alfa - ora) * .7 : alfa), b = a + beta, x = p[A] + (gx * Math.cos(a) + fx * Math.sin(a)) * this.L[6], z = p[A + 2] + (gz * Math.cos(a) + fz * Math.sin(a)) * this.L[6]
      va(S, p[A], p[A + 2], 0, .9 * w) // la spalla rimasta puntellata scende sulla neve
      va(G, x, z, 0, 1.3 * w); va(M, x + (gx * Math.cos(b) + fx * Math.sin(b)) * this.L[8] * .985, z + (gz * Math.cos(b) + fz * Math.sin(b)) * this.L[8] * .985, 0, 1.7 * w)
    }
  }
  /** Qualcuno si inginocchia lì accanto (this.posto = {x, z}): il braccio da quella parte gira attorno alla spalla e va in su, vicino alla testa, se no ci starebbe sopra col ginocchio. */
  faiPosto(dt) {
    if (!this.a || this.t < this.a + 1.2) return; const { p, o, posto: h } = this, d = (i) => Math.hypot(p[i * 3] - h.x, p[i * 3 + 2] - h.z), s = this.scosta ??= d(SS) < d(SD) ? 0 : 1, A = (s ? SD : SS) * 3, altra = (s ? SS : SD) * 3, B = (s ? GD : GS) * 3, C = (s ? MD : MS) * 3
    let gx = (p[0] + p[3]) / 2 - (p[SS * 3] + p[SD * 3]) / 2, gz = (p[2] + p[5]) / 2 - (p[SS * 3 + 2] + p[SD * 3 + 2]) / 2; const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l
    const f = (p[A] - p[altra]) * -gz + (p[A + 2] - p[altra + 2]) * gx < 0 ? -1 : 1, fx = -gz * f, fz = gx * f, x = p[B] - p[A], z = p[B + 2] - p[A + 2]; let ora = Math.atan2(x * fx + z * fz, x * gx + z * gz); if (ora < -1.6) ora += Math.PI * 2; const manca = 2.8 - ora; if (manca < .02) return
    const w = Math.min(manca, Math.min(1.5, .15 + manca * 3) * dt) * f, c = Math.cos(w), n = Math.sin(w); for (const j of [B, C]) { const X = p[j] - p[A], Z = p[j + 2] - p[A + 2], x1 = p[A] + X * c - Z * n, z1 = p[A + 2] + X * n + Z * c; o[j] += x1 - p[j]; o[j + 2] += z1 - p[j + 2]; p[j] = x1; p[j + 2] = z1 }
  }
  /** Avanza e porta con sé il Corpo. suolo(x, z): l'altezza nel gruppo. Ritorna true quando è fermo. */
  avanti(c, dt, suolo) {
    this.resto = Math.min(.14, this.resto + dt); this.suolo = suolo; this.suolo0 = suolo(c.x, c.z); const p = this.p, px = p[0], pz = p[2]; if (this.dorme) { this.t += this.resto; this.resto = 0 } while (this.resto >= PASSO) { this.passo(suolo); this.resto -= PASSO }
    if (this.posto) this.faiPosto(dt)
    c.x = (p[0] + p[3]) / 2; c.z = (p[2] + p[5]) / 2; c.y = suolo(c.x, c.z); const mosso = Math.hypot(p[0] - px, p[2] - pz) / Math.max(dt, .004); this.fermo = this.a && mosso < .12 ? this.fermo + dt : 0; if (this.a && this.t > this.a + 2.9 && this.fermo > .3) this.dorme = true; return this.fermo > .35
  }
  /** Dentro quadro(): la posa di chi cade, al posto di quella normale. */
  posa(c) {
    const P = c.posa, { q, r } = P, { p, k } = this, s = Math.sin(c.giro), co = Math.cos(c.giro), Lo = this.lo ??= new Float64Array(N * 3); P.y = c.y; P.piega = P.lato = 0
    for (let i = 0; i < N; i++) { const j = i * 3, x = p[j] - c.x, z = p[j + 2] - c.z; Lo[j] = (x * co - z * s) / k; Lo[j + 1] = (p[j + 1] - c.y) / k; Lo[j + 2] = (x * s + z * co) / k }
    const met = (i, Q) => { i *= 4; q[i] = Q.x; q[i + 1] = Q.y; q[i + 2] = Q.z; q[i + 3] = Q.w }, parte = (o, Q, f) => met(I[o], qc.copy(uno).slerp(Q, f)); telaio(qa, Lo, AS, AD, VI, 1).multiply(this.qA); met(I.Pelvis, qa)
    v.set((r[I.L_Thigh * 3] + r[I.R_Thigh * 3]) / 2 - r[0], (r[I.L_Thigh * 3 + 1] + r[I.R_Thigh * 3 + 1]) / 2 - r[1], (r[I.L_Thigh * 3 + 2] + r[I.R_Thigh * 3 + 2]) / 2 - r[2]).applyQuaternion(qa); const y = (Lo[1] + Lo[4]) / 2 - v.y; P.bx = (Lo[0] + Lo[3]) / 2 - v.x - r[0]; P.by = y - r[1]; P.bz = (Lo[2] + Lo[5]) / 2 - v.z - r[2]
    telaio(qb, Lo, SS, SD, VI, -1).multiply(this.qB); qa.invert().multiply(qb); if (qa.w < 0) qa.set(-qa.x, -qa.y, -qa.z, -qa.w); for (const o of ['Spine', 'Spine1', 'Spine2']) parte(o, qa, 1 / 3)
    if (this.a) P.gira('Spine2', -1.7 * liscio(0, .6, this.t - this.a) * Math.sin((this.t - this.a) * 3.1)) // il fiato corto di chi ha preso la botta
    // la testa guarda dove dicono collo e schiena, con la sua inclinazione
    const b = this.r, nx = (b[SS * 3] + b[SD * 3]) / 2, ny = (b[SS * 3 + 1] + b[SD * 3 + 1]) / 2, nz = (b[SS * 3 + 2] + b[SD * 3 + 2]) / 2; u.set(b[TE * 3] - nx, b[TE * 3 + 1] - ny, b[TE * 3 + 2] - nz).normalize(); v.set(Lo[TE * 3] - (Lo[SS * 3] + Lo[SD * 3]) / 2, Lo[TE * 3 + 1] - (Lo[SS * 3 + 1] + Lo[SD * 3 + 1]) / 2, Lo[TE * 3 + 2] - (Lo[SS * 3 + 2] + Lo[SD * 3 + 2]) / 2).normalize().applyQuaternion(qb.invert()); qa.setFromUnitVectors(u, v); parte('Neck', qa, .45); parte('Head', qa, .5)
    for (const l of ['L', 'R']) for (const o of ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot', 'Toe0']) met(I[l + '_' + o], uno); P.avanti()
    if (this.a) { const f = liscio(.1, .9, this.t - this.a); for (const l of ['L', 'R']) P.gira(l + '_Foot', (this.prono ? 44 : 24) * f) } // la caviglia di chi non regge più peso si rilassa: la punta cade
    // Se in torsione la base del collo è già sotto il pendio, la testa
    // da sola non può rientrare. Flette il busto a partire dalla vita.
    if (this.suolo) {
      const n = I.Neck * 3, x = P.P[n], z = P.P[n + 2]
      const h = (this.suolo(c.x + (x * co + z * s) * k, c.z + (-x * s + z * co) * k) - c.y) / k + .035
      if (P.P[n + 1] < h) {
        u.fromArray(P.P, n).sub(v.fromArray(P.P, I.Spine * 3))
        const lungo = u.length(), avanti = Math.hypot(u.x, u.z)
        if (avanti > .035) {
          const angolo = Math.asin(Math.min(.995, (h - v.y) / lungo)) - Math.atan2(u.y, avanti)
          qa.setFromAxisAngle(v.set(-u.z / avanti, 0, u.x / avanti), Math.max(0, Math.min(.38, angolo)))
          const i = I.Spine * 4
          qb.fromArray(P.R, i).normalize()
          qa.multiply(qb).premultiply(qb.invert())
          qc.fromArray(q, i).multiply(qa).normalize().toArray(q, i)
          P.avanti()
        }
      }
    }
    // il cranio vero poggia sulla neve, non ci entra: il collo si piega di quanto manca
    if (this.suolo) for (let g = 0; g < 2; g++) {
      const H = I.Head, C = I.Neck * 3; qb.set(P.R[H * 4], P.R[H * 4 + 1], P.R[H * 4 + 2], P.R[H * 4 + 3]); u.set(0, .09, 0).applyQuaternion(qb); u.x += P.P[H * 3]; u.y += P.P[H * 3 + 1]; u.z += P.P[H * 3 + 2]
      const manca = (this.suolo(c.x + (u.x * co + u.z * s) * k, c.z + (-u.x * s + u.z * co) * k) - c.y) / k + .105 - u.y; if (manca <= 0) break
      u.x -= P.P[C]; u.z -= P.P[C + 2]; const oriz = Math.hypot(u.x, u.z); if (oriz < .03) break; v.set(-u.z / oriz, 0, u.x / oriz); qa.setFromAxisAngle(v, Math.min(.6, manca / oriz))
      const S = I.Spine2 * 4, n = I.Neck * 4; qc.set(P.R[S], P.R[S + 1], P.R[S + 2], P.R[S + 3]); qb.copy(qc).invert().multiply(qa).multiply(qc); qc.set(q[n], q[n + 1], q[n + 2], q[n + 3]); met(I.Neck, qb.multiply(qc)); P.avanti()
    }
    const prima = this.arti ??= new Float32Array(this.dq)
    const poli = this.poli ??= [new Vector3(), new Vector3()]
    // Alla ripresa finita() riallinea l'intera persona con la neve.
    if (this.assePoli !== undefined && this.assePoli !== c.giro) {
      v.set(0, 1, 0)
      for (const polo of poli) polo.applyAxisAngle(v, this.assePoli - c.giro)
    }
    this.assePoli = c.giro
    const dt = Math.max(0, this.t - (this.ultimo ?? 0))
    for (const osso of ARTI) { const b = I[osso] * 4; for (let j = b; j < b + 4; j++) q[j] = prima[j] }
    for (const [l, a, g, m, h, n, f, i] of [['L', SS, GS, MS, AS, KS, CS, 0], ['R', SD, GD, MD, AD, KD, CD, 1]]) {
      const verso = (A, B, C, da, a1, a2) => {
        const x = Lo[B * 3] - (Lo[A * 3] + Lo[C * 3]) / 2, y = Lo[B * 3 + 1] - (Lo[A * 3 + 1] + Lo[C * 3 + 1]) / 2, z = Lo[B * 3 + 2] - (Lo[A * 3 + 2] + Lo[C * 3 + 2]) / 2
        u.set(x, y, z)
        if (A === a) {
          // A braccio quasi teso il gomito può cambiare lato di colpo.
          // Ruota il suo piano attorno all'asse spalla-polso. Il bersaglio
          // della mano resta esattamente sul punto misurato dal risolutore.
          v.fromArray(Lo, C * 3).sub(w.fromArray(Lo, A * 3)).normalize()
          u.addScaledVector(v, -u.dot(v)).normalize()
          const polo = poli[i]
          polo.addScaledVector(v, -polo.dot(v)).normalize()
          if (polo.lengthSq() > .5) {
            const angolo = Math.atan2(w.crossVectors(polo, u).dot(v), polo.dot(u))
            u.copy(polo).applyAxisAngle(v, Math.max(-29 * dt, Math.min(29 * dt, angolo)))
          }
          polo.copy(u)
        }
        P.due(I[l + da], I[l + a1], I[l + a2], Lo[C * 3], Lo[C * 3 + 1], Lo[C * 3 + 2], u.x, u.y, u.z)
      }
      verso(a, g, m, '_UpperArm', '_Forearm', '_Hand'); verso(h, n, f, '_Thigh', '_Calf', '_Foot')
      // la mano a terra si apre col palmo in giù; il piede continua lo stinco, e se è a terra si adagia
      const G = g * 3, J = m * 3, bassa = 1 - liscio(.05, .22, Lo[J + 1]); let x = Lo[J] - Lo[G], y = Lo[J + 1] - Lo[G + 1], z = Lo[J + 2] - Lo[G + 2]; const d = Math.hypot(x, y, z) || 1; y = y / d * (1 - bassa * .92)
      // sulla schiena l'avambraccio si gira e il palmo guarda in su e un po' verso il corpo; le dita si chiudono da sole, appena
      const molle = this.a && !this.prono ? liscio(.3, 1.2, this.t - this.a) * bassa : 0, mx = (Lo[VI * 3] - Lo[a * 3]) * molle, mz = (Lo[VI * 3 + 2] - Lo[a * 3 + 2]) * molle; P.palmo(l, x / d, y, z / d, mx * 2.6, -1 + 1.75 * molle, mz * 2.6, .35 + .6 * bassa); if (this.a) P.dita(l, .16 + .24 * molle, .12 + .22 * molle, .25)
    }
    const e = liscio(0, .14, this.t); if (e < 1) { const a = this.dq; for (let i = 0; i < q.length; i += 4) { const g = q[i] * a[i] + q[i + 1] * a[i + 1] + q[i + 2] * a[i + 2] + q[i + 3] * a[i + 3] < 0 ? -1 : 1; let n = 0; for (let j = 0; j < 4; j++) { q[i + j] = q[i + j] * e + a[i + j] * g * (1 - e); n += q[i + j] ** 2 } n = 1 / Math.sqrt(n || 1); for (let j = 0; j < 4; j++) q[i + j] *= n } }
    if (this.suolo && e === 1) for (const l of ['L', 'R']) {
      const b = I[l + '_Forearm'], x = P.P[b * 3], z = P.P[b * 3 + 2]
      const h = (this.suolo(c.x + (x * co + z * s) * k, c.z + (-x * s + z * co) * k) - c.y) / k
      appoggiaSnodo(P, I[l + '_UpperArm'], b, I[l + '_Hand'], h + .022 - P.P[b * 3 + 1])
    }
    // Il palmo si rovescia con l'avambraccio. Limitiamo solo la rotazione
    // del polso e della scarpa, senza frenare il contatto calcolato dall'IK.
    for (const osso of ESTREMI) {
      const b = I[osso] * 4
      qa.fromArray(prima, b).normalize()
      qb.fromArray(q, b).normalize()
      qa.rotateTowards(qb, 16 * dt).toArray(q, b)
    }
    prima.set(q)
    this.ultimo = this.t
  }
  /** Da che parte è finito: 1 a pancia in giù, -1 sulla schiena. Gira il Corpo in modo che la testa punti dove la vuole rialzarsi.js: il corpo steso resta dov'è. */
  finita(c) {
    const p = this.p, m = this.prono ? 1 : -1, x = p[SS * 3] + p[SD * 3] - p[0] - p[3], z = p[SS * 3 + 2] + p[SD * 3 + 2] - p[2] - p[5]; c.giro = Math.atan2(x, z) - versoTesta(c, m); this.t = Math.max(this.t, 1); this.posa(c); c.posa.avanti(); return m
  }
}
