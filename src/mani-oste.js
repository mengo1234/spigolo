// Le mani di chi serve al banco: le stesse mani scolpite di chi gioca (src/mani.js, src/prese.js), attaccate allo scheletro di una persona di src/persone.js.
// Si vedono solo da vicino, al posto di quelle del suo corpo; da lontano tornano le sue. Tutto nel sistema del banco.
//   K.nasce(p)                      → la persona è pronta: pelle del suo colore, polsini di lana
//   K.per(l, nome, M, O)            → dove deve stare la mano l (0 sinistra, 1 destra) perché la cosa stia in M
//   K.va(l, O, w) · K.vuole(l, nome) · K.stringe(l, cosa, nome) · K.lascia(l)
//   K.guida(corpo, dt) prima di corpo.quadro(), K.dopo(corpo) subito dopo: la mano sta dove è finito il braccio, e la cosa sta in mano
import * as THREE from 'three'
import { ManiAddosso, POLSO, carica } from './mani-addosso.js'
import { Mano, pelle } from './mani.js'
import { presa, specchia } from './prese.js'
import { materia, velo, ricco } from './scultura.js'
import { INDICE } from './persone-corpo.js'
import { qAsse, qPer } from './persone-ossa.js'
import { POSTO } from './persone-corpo.js'
import { B } from './movimenti.js'
export { carica }

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), C = V(), D = V(), P = V(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = V(), M = new THREE.Matrix4(), N = new THREE.Matrix4(), SU = V(0, 1, 0), T = new Float64Array(16), H = { x: 0, y: 0, z: 0 }
/** Queste si tengono per il manico: con la sinistra il manico sta dall'altra parte, e il gomito resta largo. */
const MANICO = { bombardino: 0.45, brule: 0.45, te: 0.45, cioccolata: 0.45, bricco: 0.6 }

/** Il polsino di maglia: coste, orlo rigirato in cima e in fondo. */
function lana() {
  const N = 40, g = velo((u, v) => {
    const a = -u * Math.PI * 2, w = v * 1.06 - 0.03, k = Math.min(1, Math.max(0, w)), z = 0.012 + 0.108 * k, giro = Math.max(0, 1 - Math.min(k, 1 - k) / 0.1), c = Math.abs(Math.sin(a * N / 2)), r = 0.0009 * c + 0.0016 * giro - (w < 0 || w > 1 ? 0.004 : 0) + 0.0007 * Math.sin(k * 9 + 2 * Math.sin(a))
    return [Math.cos(a) * (0.0295 + 0.011 * k + r), Math.sin(a) * (0.0345 + 0.0075 * k + r), z]
  }, N * 5, 34)
  return materia(g, (x, y, z) => { const a = Math.atan2(y, x), c = Math.abs(Math.sin(a * N / 2)), m = 0.5 + 0.5 * Math.sin(z * 2300 + (Math.floor(a * N / 2 / Math.PI) & 1) * 3.1), k = (0.45 + 0.55 * c) * (0.8 + 0.2 * m), f = (z > 0.03 && z < 0.036) || (z > 0.096 && z < 0.102) ? 1 : 0; return f ? [0.86 * k, 0.8 * k, 0.68 * k] : [k, k, k] }, { ruvido: 0.95 })
}
/** Il polsino della camicia di chi ha le maniche lunghe: due strati, l'impuntura e il bottone. */
function tela() {
  const g = velo((u, v) => { const a = -u * Math.PI * 2, k = Math.abs(v * 2 - 1), dentro = v > 0.5, z = 0.046 + 0.062 * k, r = dentro ? -0.0028 : 0, or = 0.0012 * Math.exp(-(1 - k) / 0.08) + 0.0010 * Math.exp(-k / 0.05); return [Math.cos(a) * (0.0335 + 0.0065 * k + r + or + 0.0006 * Math.sin(a * 3)), Math.sin(a) * (0.0390 + 0.0050 * k + r + or), z] }, 96, 40)
  return materia(g, (x, y, z) => { const s = Math.abs(z - 0.0505) < 0.0007 || Math.abs(z - 0.098) < 0.0007 ? 0.66 : 1, m = 0.94 + 0.06 * Math.sin(z * 4200) * Math.sin(Math.atan2(y, x) * 160); return [s * m, s * m, s * m] }, { ruvido: 0.88 })
}
let LANA = null, TELA = null

export class ManiOste extends ManiAddosso {
  constructor(G) {
    super({ mat: { mani: undefined } }); this.G = G; this.senza = true; this.s = 1; this.t = 0; this.chi = null; this.sinistre = new Map()
    this.mani = [0, 1].map(() => ({ p: V(), q: new THREE.Quaternion(), p1: V(), q1: new THREE.Quaternion(), vP: V(), vQ: new THREE.Quaternion(), w: 9, cosa: null, nome: null, dp: V(), dq: new THREE.Quaternion(), da: 0 })); this.nuovo = true
    for (const q of this.pezzi) { q.mano.clear(); q.polso.clear(); q.vuole = 'sciolta'; q.mano.visible = q.polso.visible = false; G.add(q.mano, q.polso) }
  }
  nasce(p) {
    this.chi = p; this.nuovo = true; for (const m of this.mani) m.cosa = null; const tinta = p.spec.tinte.find((q) => q[0] === POSTO.pelle)[1], donna = p.spec.donna; this.s = (donna ? 0.93 : 1.0) * Math.min(1.03, p.spec.scala / (donna ? 0.95 : 1)); this.sinistre.clear()
    if (!this.pelle) {
      this.pelle = pelle(tinta); this.pelle.defines = { ...this.pelle.defines, RIMBALZO: 1 }; this.pelle.userData.condivisa = true; LANA ??= lana(); this.matLana = ricco()
      for (const q of this.pezzi) { q.nuda = q.vera = new Mano(q.lato, 'nuda', this.pelle, 0, q); q.lana = new THREE.Mesh(LANA, this.matLana); q.lana.castShadow = q.lana.receiveShadow = true; q.polso.add(q.lana); if (q.P) q.vera.metti(q.P) }
      this.tutte = this.pezzi.flatMap((q) => [q.nuda.maglia, q.lana]); this.corpi = () => { const p = this.chi; return p && (p.liv < 2 ? p.maglie : p.gruppo.maglia) }; for (const o of this.tutte) o.userData.corpi = this.corpi // la guardia le disegna solo col loro corpo
      this.pronte = true
    }
    // la stessa pelle del suo corpo, che toglie un po' d'arancio per la luce fredda
    const c = this.pelle.color.setHex(tinta), l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15; c.lerp(A2.setRGB(l, l, l), 0.16); TELA ??= tela(); this.matLana.color?.set(donna ? p.d.lana ?? 0x8c2a2a : p.d.camicia ?? '#dcd5c6'); for (const q of this.pezzi) q.lana.geometry = donna ? LANA : TELA
    for (const capo of p.spec.capi) if (capo.n === 'mani') capo.da = 1 // da vicino le mani sono queste
  }
  via() { this.chi = null; for (const m of this.mani) m.cosa = null; for (const q of this.pezzi) q.mano.visible = q.polso.visible = false }

  posto(i, nome) {
    const k = nome + i; let r = this.sinistre.get(k); if (r) return r; const o = presa(nome, 'nuda')?.posto; if (!o) return null; const g = MANICO[nome] ?? 0
    r = i ? o.clone() : specchia(o); if (!i && g) r.multiply(M.makeRotationY(Math.PI)); if (g) r.premultiply(M.makeRotationY(i ? -g : g)); const e = r.elements; e[12] *= this.s; e[13] *= this.s; e[14] *= this.s; this.sinistre.set(k, r); return r
  }
  vuole(i, che, svelta = 13) { super.vuole(i, che, svelta) }
  va(i, O, w = 9) { const m = this.mani[i]; m.vP.copy(O.p); m.vQ.copy(O.q); m.w = w }
  /** Da adesso la cosa è in mano: ci arriva in un decimo di secondo da dov'era. */
  stringe(i, cosa, nome) { const m = this.mani[i]; if (m.cosa === cosa && m.nome === nome) return; m.cosa = cosa; m.nome = nome; m.da = this.t; if (this.corpi) cosa.traverse((o) => { if (o.isMesh) o.userData.corpi = () => (this.mani.some((q) => q.cosa === cosa) ? this.corpi() : null) }) /* né la brocca resta su da sola */; this.dove(i, nome, N).decompose(A, Q, S); m.dp.copy(cosa.position).sub(A); m.dq.copy(cosa.quaternion).premultiply(Q.invert()); this.vuole(i, nome) }
  lascia(i) { const m = this.mani[i], c = m.cosa; m.cosa = null; return c }

  /** Il braccio va dove serve: niente molle in mezzo, il filtro è questo. */
  guida(c, dt) {
    this.t += dt; const g = c.giro, co = Math.cos(g), si = Math.sin(g), qua = (v) => [v.x * co - v.z * si, v.y, v.x * si + v.z * co]
    for (const [i, m] of this.mani.entries()) {
      const l = i ? 1 : -1, o = i ? B.R : B.L; if (this.nuovo) { m.p.copy(m.vP); m.p1.copy(m.vP); m.q.copy(m.vQ); m.q1.copy(m.vQ) }
      const k = 1 - Math.exp(-dt * m.w * 1.7); m.p1.lerp(m.vP, k); m.p.lerp(m.p1, k); m.q1.slerp(m.vQ, k); m.q.slerp(m.q1, k)
      A.set(POLSO.x * l, POLSO.y, POLSO.z).multiplyScalar(this.s).applyQuaternion(m.q).add(m.p); const w = c.locale(H, A.x, A.y, A.z); c.mano(i, w.x, w.y, w.z, 1)
      c.palmo(i, ...qua(A.set(0, 0, -1).applyQuaternion(m.q)), ...qua(C.set(-l, 0, 0).applyQuaternion(m.q))); c.dita(i, 0.55, 0.45)
      for (let j = 0; j < 12; j++) if (j < 3 || j > 5) { c.X[o + j] = c.T[o + j]; c.V[o + j] = 0 } const z = i ? B.mR : B.mL; c.X[z] = c.T[z] = 1
    }
    this.nuovo = false
  }
  dopo(c) {
    const p = this.chi; if (!p || !this.pronte) return; const X = c.posa, vedi = p.liv === 0 && p.mix > 0.5 && !!p.maglie[0]
    for (const [i, m] of this.mani.entries()) {
      const L = i ? 'R' : 'L', l = i ? 1 : -1, g = this.pezzi[i], h = INDICE[L + '_Hand']; X.punto(P, h); X.punto(D, L + '_Forearm'); qAsse(T, 0, 0, 1, 0, X.giro); qPer(T, 4, T, 0, X.R, h * 4)
      g.mano.quaternion.set(T[4], T[5], T[6], T[7]).multiply(Q.copy(g.nuda.base.quaternion).invert()); g.mano.scale.setScalar(this.s); g.mano.position.copy(P).sub(A.set(POLSO.x * l, POLSO.y, POLSO.z).multiplyScalar(this.s).applyQuaternion(g.mano.quaternion))
      const z = D.sub(P).normalize(), y = A.copy(SU).applyQuaternion(g.mano.quaternion); y.addScaledVector(z, -y.dot(z)).normalize(); g.polso.quaternion.setFromRotationMatrix(M.makeBasis(C.crossVectors(y, z), y, z)); g.polso.position.copy(P); g.polso.scale.setScalar(this.s); g.mano.visible = g.polso.visible = vedi
      if (m.cosa) { this.dove(i, m.nome, N).decompose(A, Q, S); const k = Math.max(0, 1 - (this.t - m.da) / 0.12); if (k > 0) { A.addScaledVector(m.dp, k); Q.multiply(Q2.identity().slerp(m.dq, k)) } m.cosa.position.copy(A); m.cosa.quaternion.copy(Q) }
    }
    super.passo(this.t)
  }
  passo() {}
}
const A2 = new THREE.Color()
