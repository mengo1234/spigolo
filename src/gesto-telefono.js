// Il gesto del telefono: la destra lascia il bastone al laccio, scende alla tasca della giacca, tira fuori il telefono e lo porta davanti agli occhi; poi lo rimette via.
// Una linea sola, u da 0 (in tasca) a 1 (lo guardi): si può girare a metà e il braccio non salta mai. Il braccio lo piega sciatore.js, le dita le chiude mani.js (PRESE.telefono).
//   gesto.tira() · gesto.riponi() · gesto.passo(dt) ogni quadro · gesto.posa(p) prima di tu.applica · gesto.segui(tu) dopo
import * as THREE from 'three'
import { telefono } from './telefono-vicino.js'
import { presa } from './prese.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** Parte e arriva ferma, come un braccio vero. */
const dolce = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * t * (10 - 15 * t + 6 * t * t) }
export const FUORI = 1.2, DENTRO = 0.95 // secondi
const TASCA = 0.45, PRESO = 0.5 // a che punto della linea la mano è in tasca, e quando ne esce
const NIENTE = { k: 0 }, M = new THREE.Matrix4(), UNO = V(1, 1, 1)

export class GestoTelefono {
  constructor() { this.u = 0; this.verso = 0; this.ampio = 1; this.sosta = 0; this.t = 0; this.o = null; this.T = { p: V(), q: new THREE.Quaternion(), k: 0, polo: V(), presa: 'telefono' }; this.qa = new THREE.Quaternion(); this.qb = new THREE.Quaternion(); this.pa = V(); this.pb = V() }
  /** Si vede ancora qualcosa muoversi? */
  get attivo() { return this.verso > 0 || this.u > 0 }
  get fermo() { return this.verso > 0 && this.u >= 1 }
  tira() { this.verso = 1 }
  riponi() { this.verso = -1 }
  /** Caduta, salto, cambio di scena: via subito, senza gesto. */
  via() { this.verso = this.u = 0; if (this.o) this.o.visible = false }
  /** fermo: il gioco è in pausa, ma lui respira e le dita si muovono. */
  passo(dt, fermo = false) { this.t += dt; if (fermo && this.attivo) this.sosta += dt; this.u = lim(this.u + 1 / this.ampio * (this.verso > 0 ? dt / FUORI : this.verso < 0 ? -dt / DENTRO : 0)); if (!this.u && this.verso < 0) this.verso = 0 }

  /** Aggiunge il gesto alla posa pronta. L'altra mano resta a chi la teneva. */
  posa(p, corpo = null) {
    if (this.sosta) p.tempo = (p.tempo ?? 0) + this.sosta; const u = this.u; if (!u) return p; if (u < 0.05) this.ampio = 1 + 0.35 * (p.uovo ?? 0); /* da uovo la strada è più lunga */ const k = dolce(0, TASCA, u), su = dolce(PRESO, 1, u), cerca = k * (1 - su), prima = p.tiene
    // si guarda la tasca un attimo, poi lo schermo; la spalla accompagna la mano
    const vivo = su * 1.2 * Math.sin(this.t * 0.9) + su * 0.7 * Math.sin(this.t * 2.3 + 1), m = (a, b, w) => (a ?? 0) + (b - (a ?? 0)) * w
    p.testaS = m(m(p.testaS, -13, cerca), -21 + vivo, su); p.testaG = m(m(p.testaG, 17, cerca), 5, su); p.testaL = m(p.testaL, 3, su); if (corpo?.te) { corpo.te[0] += -13 * cerca + (vivo - 21) * su; corpo.te[1] += 17 * cerca + 5 * su } // a piedi la testa la porta il fotogramma
    p.giroSpalle = (p.giroSpalle ?? 0) + 5 * cerca - 3 * su; p.uovo = (p.uovo ?? 0) * (1 - k); p.bustoAvanti = m(p.bustoAvanti ?? 20, Math.min(p.bustoAvanti ?? 20, 17), k)
    if (p.punta) p.punta = [p.punta[0], p.punta[1] * (1 - k)]; p.spinge = (p.spinge ?? 0) * (1 - k)
    p.mani = [p.mani?.[0], u < TASCA * 0.45 ? p.mani?.[1] ?? 'sciolta' : u < TASCA ? 'tesa' : this.dita(su)]
    p.tiene = (tu, ...a) => [prima?.(tu, ...a)?.[0] ?? NIENTE, this.mano(tu, k, u, ...a)]
    return p
  }
  /** La presa, col pollice che ogni tanto scorre sul vetro. */
  dita(su) {
    const P = presa('telefono', this.tipo ?? 'guanto')?.P; if (!P) return 'sciolta'; const D = (this.D ??= new Float32Array(21)); D.set(P)
    const c = (this.t % 2.6) / 0.5, scorre = su * (c < 1 ? Math.sin(Math.PI * c) : 0); D[17] -= 7 * scorre; D[18] += 5 * scorre; D[19] -= 9 * scorre; return D
  }
  mano(tu, k, u, petto, destra, su, fronte) {
    const T = this.T, D = tu.dita; this.tipo = D.tipo; if (!D.pronte || !presa('telefono', D.tipo)) return NIENTE
    const x = destra, z = V().crossVectors(destra, su).normalize(), alto = V(0, 1, 0).lerp(su, 0.5).normalize()
    // in tasca: di taglio lungo il fianco, le nocche in giù, il pollice davanti
    const pa = this.pa.copy(petto).addScaledVector(x, 0.215).addScaledVector(su, -0.33).addScaledVector(z, -0.09), g = su.clone().addScaledVector(x, 0.22).addScaledVector(z, 0.95).normalize(), l = x.clone().addScaledVector(z, 0.25); l.addScaledVector(g, -l.dot(g)).normalize()
    this.qa.setFromRotationMatrix(M.makeBasis(l, V().crossVectors(g, l), g))
    // davanti: a una spanna e mezza dagli occhi, il vetro verso il viso
    const drittezza = lim(su.y), occhi = tu.testa.position.clone().addScaledVector(fronte, 0.08), c = petto.clone().addScaledVector(fronte, 0.31).addScaledVector(x, 0.055).addScaledVector(alto, 0.115 * drittezza + 0.004 * Math.sin(this.t * 1.7)).addScaledVector(x, 0.003 * Math.sin(this.t * 1.1))
    const nv = occhi.sub(c).normalize(), cima = alto.clone().addScaledVector(x, 0.1); cima.addScaledVector(nv, -cima.dot(nv)).normalize(); M.makeBasis(cima, V().crossVectors(nv, cima), nv).setPosition(c)
    D.per(1, 'telefono', M, { p: this.pb, q: this.qb })
    const s = dolce(PRESO, 1, u), arco = Math.sin(Math.PI * s), scende = k
    T.p.copy(pa).lerp(this.pb, s).addScaledVector(x, 0.05 * arco + 0.07 * (1 - scende)).addScaledVector(z, -0.06 * arco - 0.05 * (1 - scende)); T.q.copy(this.qa).slerp(this.qb, dolce(PRESO, 0.95, u))
    T.p.addScaledVector(su, -0.028 * Math.sin(Math.PI * lim((u - TASCA + 0.1) / 0.2)) ** 2) // la mano affonda e risale
    T.polo.copy(x).multiplyScalar(0.62 - 0.12 * s).addScaledVector(su, -1).addScaledVector(z, 0.35 * (1 - s) + 0.2); T.k = k; return T
  }
  /** Dopo la posa: il telefono sta nella mano come la mano lo stringe, e in tasca non si vede. */
  segui(tu) {
    const si = this.u > TASCA + 0.02 && tu.dita?.pronte; if (!si) { if (this.o) this.o.visible = false; return }
    if (!this.o) { this.o = new THREE.Group(); for (const [g, m] of telefono()) { const q = new THREE.Mesh(g, m); q.castShadow = true; this.o.add(q) } }
    if (this.o.parent !== tu.gruppo) tu.gruppo.add(this.o); this.o.visible = true; tu.dita.dove(1, 'telefono', M); M.decompose(this.o.position, this.o.quaternion, this.o.scale)
  }
}
