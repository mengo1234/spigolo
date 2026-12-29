// Sci, tavola e bastoncini lasciati per terra sono cose vere: hanno un peso, una soletta che scorre per il lungo e una lamina che tiene di traverso.
// Se ci cammini sopra scappano da sotto lo scarpone, se li urti girano e ruzzolano, sul ripido scivolano a valle finché lo skistopper non li ferma. I due sci sono
// due pezzi: si possono dividere, e allora si va a prenderli uno per volta. Qui dentro c'è solo il conto (nessuna grafica oltre alla matrice dell'oggetto): lo prova `prove/in-giro.mjs`.
import * as THREE from 'three'
import { limita } from './corpo.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), g = 9.81, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), segno = (v) => (v < 0 ? -1 : 1), QUIETO = 0.35
/** lungo e largo: metà misure (metri). f: attrito per il lungo, per traverso. dorso: spessore su cui si sale. */
const TIPI = {
  sci: { lungo: 0.84, largo: 0.055, f: [0.4, 0.66], dorso: 0.035, massa: 3 },
  tavola: { lungo: 0.77, largo: 0.14, f: [0.4, 0.55], dorso: 0.07, massa: 4.4 },
  asta: { lungo: 0.56, largo: 0.014, f: [0.5, 0.5], dorso: 0.012, massa: 0.3 },
}
const F = V(), N = V(), D = V(), P = V(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UNO = V(1, 1, 1)

export class Pezzo {
  /** o: l'oggetto già nel mondo, messo giusto. La sua posa di adesso, rispetto alla neve lì sotto, resta la sua posa a riposo. */
  constructor(o, che, x, z, rotta, mondo) {
    Object.assign(this, { o, che, T: TIPI[che], x, z, rotta, mondo, vx: 0, vz: 0, w: 0, alto: 0, vy: 0, rolla: 0, vr: 0, sveglio: false, quieto: 0, preme: 0, dritto: false, t: 0, strada: 0 }); this.tara()
  }
  tara() { this.o.updateWorldMatrix(true, false); this.B = M1.copy(this.suolo(M2)).invert().multiply(this.o.matrix).clone() }
  /** La neve sotto un attrezzo lungo: si appoggia sulle punte, non segue ogni gobba. */
  suolo(M) {
    const W = this.mondo, s = Math.sin(this.rotta), c = -Math.cos(this.rotta), l = this.T.lungo * 0.72, a = W.altezza(this.x + s * l, this.z + c * l), b = W.altezza(this.x - s * l, this.z - c * l), m = W.altezza(this.x, this.z), q = Math.max(0.1, this.T.largo * 1.6), d = W.altezza(this.x - c * q, this.z + s * q), e = W.altezza(this.x + c * q, this.z - s * q)
    F.set(s * 2 * l, a - b, c * 2 * l).normalize(); D.set(-c * 2 * q, d - e, s * 2 * q).normalize(); N.crossVectors(D, F).normalize(); D.crossVectors(F, N); return M.makeBasis(D, N, F.negate()).setPosition(this.x, Math.max((a + b) / 2, m) + this.alto, this.z)
  }
  disegna() { const M = this.suolo(M2); if (this.rolla || this.preme) { Q.setFromAxisAngle(F.set(0, 0, 1), this.rolla); M1.compose(P.set(0, -0.014 * this.preme, 0), Q, UNO); M.multiply(M1) } M.multiply(this.B).decompose(this.o.position, this.o.quaternion, this.o.scale); this.o.updateMatrix() }

  /** Un colpo in un punto: velocità (vx, vz) data lì. Più è lontano dal mezzo, più gira. */
  colpo(vx, vz, x = this.x, z = this.z, su = 0) {
    const a = x - this.x, b = z - this.z, I = this.T.lungo * this.T.lungo * 0.42, coppia = limita((b * vx - a * vz) / I * -1, -9, 9); this.vx += vx; this.vz += vz; this.w += coppia * 0.55; if (su > 0) { this.vy = Math.max(this.vy, su); this.alto = Math.max(this.alto, 1e-3) } this.sveglio = true; this.quieto = 0
  }
  /** Coordinate di un punto sul pezzo: per il lungo, di traverso. */
  dove(x, z) { const s = Math.sin(this.rotta), c = -Math.cos(this.rotta), a = x - this.x, b = z - this.z; return [a * s + b * c, -a * c + b * s] }
  sopra(x, z, r = 0) { const [u, w] = this.dove(x, z); return Math.abs(u) < this.T.lungo + r * 0.6 && Math.abs(w) < this.T.largo + r }

  /** Un passo di tempo. neve: { fresca, gelo } sotto il pezzo. */
  passo(dt, neve) {
    this.t += dt; const W = this.mondo, T = this.T, pre = this.preme; if (this.pestato > 0) this.pestato -= dt; else this.preme = Math.max(0, this.preme - dt * 7); if (!this.sveglio) { if (pre !== this.preme) this.disegna(); return }
    const e = 0.5, gx = (W.altezza(this.x + e, this.z) - W.altezza(this.x - e, this.z)) / (2 * e), gz = (W.altezza(this.x, this.z + e) - W.altezza(this.x, this.z - e)) / (2 * e), n2 = 1 + gx * gx + gz * gz, cos = 1 / Math.sqrt(n2), x0 = this.x, z0 = this.z, { fresca = 0, gelo = 0 } = neve ?? {}
    if (this.alto > 0 || this.vy > 0) { this.vy -= g * dt; this.alto += this.vy * dt; if (this.alto <= 0) { const c = -this.vy; this.alto = 0; this.vy = c > 1.2 ? c * 0.22 : 0; if (this.vy) this.alto = 1e-3; this.vr *= 0.4; this.tocco = Math.min(1, c / 3) } }
    const aTerra = this.alto <= 0; if (aTerra) {
      this.vx -= g * gx / n2 * dt; this.vz -= g * gz / n2 * dt; const aria = 1 / (1 + 0.03 * Math.hypot(this.vx, this.vz) * dt); this.vx *= aria; this.vz *= aria
      // attrito secco, diverso per il lungo e di traverso; nella fresca pianta, sul ghiaccio quasi niente
      const s = Math.sin(this.rotta), c = -Math.cos(this.rotta), k = (1 + 1.1 * fresca - 0.62 * gelo) * g * cos * dt; let u = this.vx * s + this.vz * c, w = -this.vx * c + this.vz * s; const v = Math.hypot(u, w), corre = limita((v - 3) / 5, 0, 1); let fu = T.f[0] * (1 - 0.15 * corre) * k, fw = T.f[1] * (1 - 0.2 * corre) * k
      if (v > 1e-6) { const l = Math.hypot(u / v * fu, w / v * fw); if (l >= v) { u = w = 0 } else { u -= u / v * fu; w -= w / v * fw } } this.vx = u * s - w * c; this.vz = u * c + w * s
      const a = v > 0.6 ? giro(Math.atan2(this.vx, -this.vz) - this.rotta) : 0, b = Math.abs(a) > Math.PI / 2 ? giro(a + Math.PI) : a; this.w += b * Math.min(v, 6) * 0.9 * dt; const fr = (4.5 + 4 * fresca) * (1 - 0.6 * gelo) * dt; this.w = Math.abs(this.w) <= fr && Math.abs(b) < 0.4 ? 0 : this.w - segno(this.w) * Math.min(Math.abs(this.w), fr)
    }
    this.x += this.vx * dt; this.z += this.vz * dt; this.rotta += this.w * dt; this.rolla += this.vr * dt; if (aTerra) { this.vr = 0; this.rolla *= Math.exp(-dt * 14); if (Math.abs(this.rolla) < 0.01) this.rolla = 0 }
    const muro = W.urto?.(this.x, this.z); if (muro) { const a = x0 - muro[0], b = z0 - muro[1], l = Math.hypot(a, b) || 1, vn = this.vx * a / l + this.vz * b / l; this.x = x0; this.z = z0; if (vn < 0) { this.vx -= 1.35 * vn * a / l; this.vz -= 1.35 * vn * b / l; this.w += vn * 0.8; this.tocco = Math.min(1, -vn / 3) } else { this.x += a / l * dt; this.z += b / l * dt } }
    if (W.min) { this.x = limita(this.x, W.min[0] + 35, W.max[0] - 35); this.z = limita(this.z, W.min[1] + 35, W.max[1] - 35) } this.strada += Math.hypot(this.x - x0, this.z - z0)
    const v = Math.hypot(this.vx, this.vz); if (v < 0.02 && Math.abs(this.w) < 0.02 && this.alto <= 0) { if ((this.quieto += dt) > QUIETO) { this.sveglio = false; this.vx = this.vz = this.w = 0 } } else this.quieto = 0; this.disegna()
  }
}

/** Un bastoncino piantato: sta su da solo finché qualcosa non lo butta giù, poi diventa un pezzo come gli altri. */
export class Asta extends Pezzo {
  constructor(o, mondo) { o.updateMatrix(); const p = V(0, -1.07, 0).applyMatrix4(o.matrix); super(o, 'asta', p.x, p.z, 0, mondo); this.dritto = true; this.piede = p; this.M0 = o.matrix.clone(); this.a = 0; this.va = 0 }
  colpo(vx, vz, x, z, su) { if (!this.dritto) return super.colpo(vx, vz, x, z, su); if (this.va) return; this.verso = Math.atan2(vx, -vz); this.va = 0.8 + Math.hypot(vx, vz) * 0.9; this.spinta = [vx * 0.3, vz * 0.3]; this.sveglio = true }
  sopra(x, z, r = 0) { return this.dritto ? Math.hypot(x - this.piede.x, z - this.piede.z) < 0.05 + r : super.sopra(x, z, r) }
  passo(dt, neve) {
    if (!this.dritto) return super.passo(dt, neve); if (!this.va) return; this.va += 7.5 * Math.sin(this.a + 0.1) * dt; this.a += this.va * dt; const s = Math.sin(this.verso), c = -Math.cos(this.verso), W = this.mondo, q = this.piede, fine = Math.PI / 2 - Math.atan2(W.altezza(q.x + s, q.z + c) - q.y, 1) - this.inclinata(s, c), a = Math.min(this.a, fine)
    // si rovescia attorno alla punta, verso dove l'hai spinto
    M1.makeRotationAxis(F.set(c, 0, -s), a); this.o.matrix.copy(M2.makeTranslation(q.x, q.y, q.z).multiply(M1).multiply(new THREE.Matrix4().makeTranslation(-q.x, -q.y, -q.z)).multiply(this.M0)); this.o.matrix.decompose(this.o.position, this.o.quaternion, this.o.scale)
    if (this.a >= fine) { this.dritto = false; this.x = q.x + s * 0.55; this.z = q.z + c * 0.55; this.rotta = this.verso; this.tara(); this.vx = this.spinta[0]; this.vz = this.spinta[1]; this.vy = 0.5; this.alto = 1e-3; this.tocco = 0.4 }
  }
  inclinata(s, c) { const d = D.set(0, 1, 0).transformDirection(this.M0); return Math.atan2(d.x * s + d.z * c, d.y) }
}

/** Un paio (o una tavola) lasciato: i suoi pezzi e quello che si può dire di loro tutti insieme. */
export class Paio {
  constructor(pezzi, aste = []) { this.pezzi = pezzi; this.aste = aste; this.tutti = [...pezzi, ...aste] }
  get fermi() { return !this.pezzi.some((p) => p.sveglio) }
  /** Divisi: troppo lontani per accostarli chinandosi in mezzo ai due (un braccio di qua, uno di là). */
  get divisi() { const [a, b] = this.pezzi; return !!b && !(a.mano || b.mano) && Math.hypot(a.x - b.x, a.z - b.z) > 1.8 }
  get storti() { const [a, b] = this.pezzi; if (!b) return Math.abs(a.rolla) > 0.05; const w = a.dove(b.x, b.z), l = Math.abs(w[1]); return Math.abs(giro(a.rotta - b.rotta)) > 0.05 || l < 0.18 || l > 0.37 || Math.abs(w[0]) > 0.05 }
  /** Metà della distanza fra i due sci, com'erano ai piedi di chi li ha lasciati. */
  get mezzo() { const [a, b] = this.pezzi; return b ? limita(Math.abs(a.dove(b.x, b.z)[1]) / 2, 0.105, 0.17) : 0.105 }
  centro() { let x = 0, z = 0, s = 0, c = 0; const L = this.pezzi.filter((p) => !p.mano); for (const p of L) { x += p.x; z += p.z; const r = Math.cos(p.rotta - L[0].rotta) < 0 ? p.rotta + Math.PI : p.rotta; s += Math.sin(r); c += Math.cos(r) } return { x: x / L.length, z: z / L.length, rotta: Math.atan2(s, c) } }
  /** Dove deve stare ognuno perché ci si salga: { x, z, rotta }. */
  posto(i, C) { const l = this.pezzi.length < 2 ? 0 : i ? C.mezzo ?? 0.105 : -(C.mezzo ?? 0.105); return { x: C.x + Math.cos(C.rotta) * l, z: C.z + Math.sin(C.rotta) * l, rotta: C.rotta } }
}

/** Uno scarpone contro un attrezzo a terra. f: { x, z, su, vx, vz } (su: quanto è alto da terra). Torna quanto ci si inciampa, 0..1. */
export function calpesta(p, f, era, dt, corre = 0) {
  const R = 0.055, dentro = p.sopra(f.x, f.z, R); if (!dentro || p.mano) { if (p.sotto === era) p.sotto = null; return 0 }
  const v = Math.hypot(f.vx, f.vz), s = Math.sin(p.rotta), c = -Math.cos(p.rotta)
  if (p.dritto) { if (v > 0.3) p.colpo(f.vx * 0.5, f.vz * 0.5); return 0 }
  if (f.su > p.T.dorso + 0.055) { p.sotto = null; return 0 } // ci passa sopra
  if (f.giu) { // lo scarpone ci si è posato sopra: la soletta scorre e scappa all'indietro
    if (p.sotto === era) { p.preme = 1; p.pestato = 0.1; return 0 } p.sotto = era; p.preme = 1; p.pestato = 0.1; const [u] = p.dove(f.x, f.z), lungo = f.px * s + f.pz * c, kick = -lungo * (0.85 + 0.1 * corre), lato = -f.px * c + f.pz * s, vv = p.che === 'asta' ? 0.3 : 1; p.colpo((s * kick + -c * lato * 0.16) * vv, (c * kick + s * lato * 0.16) * vv, f.x, f.z); p.w += limita(u * lato * 0.9, -2.5, 2.5) * vv; return Math.min(1, Math.abs(kick) * 0.17 + 0.12 * corre)
  }
  if (v < 0.25) return 0; const gia = Math.hypot(p.vx, p.vz); if (gia > v * 0.8) return 0; const forza = Math.min(1, 0.55 * (p.che === 'asta' ? 1.2 : 1)); p.colpo((f.vx - p.vx) * forza, (f.vz - p.vz) * forza, f.x, f.z, v > 2.5 ? 0.5 + 0.18 * v : 0); if (v > 3) p.vr = (v - 2) * 1.3 * segno(p.dove(f.x, f.z)[1]); return Math.min(1, v * 0.13) // il piede lo prende di lato, come un calcio
}
