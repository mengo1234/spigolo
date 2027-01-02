// Prendere le cose passando: il braccio dalla parte giusta si allunga poco prima di arrivarci, la mano si chiude quando la tocca e poi torna. Cubi, gettoni e le monete del baule.
// Si guarda dove si sta andando davvero, non un tempo fisso: se si cambia strada, si cade o si fa un trick il braccio torna giù da dove sta. Prova: prove/prendi-passando.mjs.
import * as THREE from 'three'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), sfuma = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), T1 = V(), T2 = V(), X = V(), Y = V(), Z = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), SU = V(0, 1, 0)
/** Quanto si allunga un braccio dalla spalla, e quanto passa al massimo di lato una cosa che si prova a prendere. */
const LUNGO = 0.56, LATO = 1.5
/** Quanto svelta la mano insegue (1/s): chi corre le si guarda avanti di altrettanto, se no arriva sempre tardi. */
const SEGUE = 22

/** Quando una cosa è presa: non appena si entra nel cerchio, ma quando le si arriva accanto. dentro: si è nel cerchio; vicino: la mano ci arriva già. Se si esce passando in fretta vale lo stesso. */
export function tocca(q, l, dentro, vicino = 0.85) {
  const era = q.avvicina; if (!dentro) { q.avvicina = null; return era != null && l < 4 }
  q.avvicina = l; if (l < vicino || (era != null && l >= era - 1e-3)) { q.avvicina = null; return true } return false
}
/** Fra quanto e a che distanza di lato (destra positiva) passa un punto fermo, andando con velocità (vx, vz). */
export function passa(dx, dz, vx, vz) { const v2 = vx * vx + vz * vz; if (v2 < 0.04) return { fra: Math.hypot(dx, dz) < 1 ? 0 : 9, lato: 0 }; const v = Math.sqrt(v2); return { fra: (dx * vx + dz * vz) / v2, lato: (-dx * vz + dz * vx) / v } }

/** Il gettone preso sta prima in mano, per il bordo, poi vola via. da: dov'era, mano: dov'è la mano adesso, t: secondi dalla presa. Torna [x, y, z, grandezza], o null quando la mano lo lascia. */
export const STRETTO = 0.2, PICCOLO = 0.55
export function stretto(da, mano, t, raggio = 0.306) {
  if (!(t < STRETTO)) return null; const k = sfuma(0, 0.09, t), s = 1 + (PICCOLO - 1) * k
  return [da.x + (mano.x - da.x) * k, da.y + (mano.y - raggio * s * 0.92 - da.y) * k, da.z + (mano.z - da.z) * k, s]
}

export class PrendiPassando {
  constructor(dado = Math.random) { this.dado = dado; this.t = 0; this.ultimo = 1; this.b = [0, 1].map(() => ({ k: 0, cosa: null, presa: 9, p: V(), c: V(), pronto: false })); this.conca = 0; this.H = [0, 1].map((i) => ({ p: V(), q: new THREE.Quaternion(), polo: V(i ? 0.7 : -0.7, -0.7, 0.2), k: 0, presa: 'tesa' })) }
  /** cose: [{ q, x, y, z, presa }] vicine; occupate: [sinistra, destra] mani che hanno altro da fare; ferma: niente gesti (caduta, trick…); svelto: di fretta. */
  passo(dt, { d, vx, vz, cose, occupate = [false, false], ferma = false, svelto = false, baule = null }) {
    this.t += dt; this.d = d; this.vx = vx; this.vz = vz; const anticipo = (d.piedi ? 0.55 : 0.4) * (svelto ? 0.8 : 1)
    for (const i of [0, 1]) { const b = this.b[i]; b.presa += dt; if (b.cosa && (ferma || occupate[i])) b.cosa = null }
    if (!ferma) for (const c of cose) {
      const mio = this.b.find((b) => b.cosa?.q === c.q); if (mio) { if (!mio.cosa.presa && !c.presa) { mio.cosa.x = c.x; mio.cosa.y = c.y; mio.cosa.z = c.z } if (c.presa && mio.cosa && !mio.cosa.presa) { mio.cosa.presa = true; mio.presa = 0 } continue } if (c.presa) continue
      const { fra, lato } = passa(c.x - d.x, c.z - d.z, vx, vz); if (fra < -0.05 || Math.abs(lato) > LATO || fra > anticipo * (c.prima ??= 0.85 + 0.3 * this.dado())) continue
      let i = Math.abs(lato) > 0.18 ? +(lato > 0) : 1 - this.ultimo; const libero = (j) => !occupate[j] && (!this.b[j].cosa || this.b[j].cosa.presa); if (!libero(i)) { if (Math.abs(lato) > 0.55 || !libero(1 - i)) continue; i = 1 - i }
      const b = this.b[i]; b.cosa = { q: c.q, x: c.x, y: c.y, z: c.z, raggio: c.raggio ?? 0, presa: false }; b.storto = (this.dado() - 0.5) * 0.12; b.presa = 9; this.ultimo = i
    }
    for (const b of this.b) {
      if (b.cosa && !b.cosa.presa) { const { fra } = passa(b.cosa.x - d.x, b.cosa.z - d.z, vx, vz); if (fra < -0.12 || fra > 1.1) b.cosa = null } // passata, o si è cambiata strada
      if (b.cosa?.presa && b.presa > 0.1) b.cosa = null // un attimo col pugno chiuso lì, poi giù
      const su = b.cosa ? 1 : 0; b.k = limita(b.k + (su ? dt / (svelto ? 0.15 : 0.2) : -dt / 0.34), 0, 1); if (!b.k) b.pronto = false; b.dt = dt
    }
    const B = baule && !ferma && baule.t > 0.3 && baule.t < 1.75 && !occupate[0] && !occupate[1]; this.conca = limita(this.conca + (B ? dt / 0.3 : -dt / 0.4), 0, 1)
  }
  /** Quale mano sta prendendo q (0 sinistra, 1 destra), o null. */
  quale(q) { const i = this.b.findIndex((b) => b.cosa?.q === q && b.k > 0.5); return i < 0 ? null : i }
  /** Dov'è quella mano nel mondo. */
  dove(i, v) { const tu = this.tu, m = tu?.punti?.manine?.[i]; return m ? tu.gruppo.localToWorld(v.copy(m)) : null }
  get attiva() { return this.conca > 0 || this.b.some((b) => b.k > 0) }
  /** Sopra la posa che c'è. Chi tiene già una cosa in quella mano vince. */
  vesti(p, tu) {
    this.tu = tu; if (!this.attiva) return; const era = p.tiene; let testa = 0; for (const [i, b] of this.b.entries()) testa += (i ? 1 : -1) * 20 * sfuma(0, 1, b.k) * (b.cosa && !b.cosa.presa ? 1 : 0.4); const c = this.sguardo = (this.sguardo ?? 0) + (testa - (this.sguardo ?? 0)) * 0.2
    const giu = 9 * sfuma(0, 1, this.conca); p.testaG = (p.testaG ?? 0) + c; p.testaS = (p.testaS ?? 0) - giu; if (p.scalzo) { const prima = p.inPiedi; p.inPiedi = (F) => { prima?.(F); F.te[1] += c; F.te[0] -= giu } }
    p.tiene = (s, ...a) => { const R = era?.(s, ...a) ?? [{ k: 0 }, { k: 0 }]; return [0, 1].map((i) => (R[i]?.k > 0 ? R[i] : this.mano(i, s ?? tu))) }
  }
  mano(i, tu) {
    const b = this.b[i], H = this.H[i], l = i ? 1 : -1, d = this.d, spalla = tu.atleta?.braccia?.[i]?.spalla ?? T1.set(0.2 * l, 1.4, 0); H.k = 0; if (!tu.dita?.pronte) return H
    if (this.conca > 0) { // le mani a conca davanti alla pancia: le monete ci finiscono dentro
      const k = sfuma(0, 1, this.conca); H.p.set(0.07 * l, spalla.y - 0.36 + 0.012 * Math.sin(this.t * 19 + i), spalla.z - 0.36); X.set(0.25, -l, 0).normalize(); Z.set(0.35 * l, 0.1, 1); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); H.q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); H.k = k; H.presa = 'sciolta'; return H
    }
    if (!(b.k > 0)) return H
    if (b.cosa && !(b.cosa.presa && b.pronto)) { /* presa, viene via con la mano: non si insegue più */ T2.set(b.cosa.x - d.x - (this.vx ?? 0) / SEGUE, b.cosa.y - (tu.gruppo?.position.y ?? d.y ?? 0), b.cosa.z - d.z - (this.vz ?? 0) / SEGUE).applyQuaternion(Q.copy(tu.gruppo.quaternion).invert()).sub(spalla); const lungo = T2.length(), bordo = Math.max(0.2, lungo - b.cosa.raggio * 0.95) /* un gettone si prende per il bordo */; T2.multiplyScalar(Math.min(bordo, LUNGO) / lungo); T2.z = Math.min(T2.z, 0.12); T2.x = l * Math.max(-0.12, l * T2.x); T2.x += b.storto; if (!b.pronto) { b.c.copy(T2); b.pronto = true } else { const dt = b.dt ?? 0.016; T2.sub(b.c).multiplyScalar(1 - Math.exp(-dt * SEGUE)).clampLength(0, 6.5 * dt); b.c.add(T2) } /* nessun braccio va più svelto */ }
    H.p.copy(spalla).add(b.c); Z.copy(b.c).negate().normalize(); Y.copy(SU).addScaledVector(Z, -Z.y); if (Y.lengthSq() < 0.05) Y.set(0, 0, 1).addScaledVector(Z, -Z.z); Y.normalize(); X.crossVectors(Y, Z); H.q.setFromRotationMatrix(M.makeBasis(X, Y, Z))
    H.k = sfuma(0, 1, b.k); H.presa = b.presa < 0.3 ? 'pugno' : 'tesa'; return H
  }
}
