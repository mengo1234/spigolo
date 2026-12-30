// Quello che le armi lasciano sulla neve: bossoli, cartucce sparate e caricatori vuoti. Rimbalzano poco, affondano un dito, restano un po' e poi spariscono sotto.
// Un disegno solo per tipo, a posti contati: chi arriva quando è pieno prende il posto del più vecchio.
import * as THREE from 'three'
import { materialiArmi } from './armi-modelli.js'
const G = 9.81, POSTI = 48, RESTA = 40, SPARISCE = 3, caso = (a, b) => a + Math.random() * (b - a), O = new THREE.Object3D()
/** [materiale, profilo [y, raggio]]: vuoti dentro, il fondello sta in basso. raggio: quanto sta alto da sdraiato. */
const PROFILI = {
  corto: { r: 0.0049, l: 0.019, parti: [['ottone', [[-0.0095, 0.0001], [-0.0095, 0.0046], [-0.0085, 0.0049], [-0.0081, 0.0043], [-0.0073, 0.0043], [-0.0067, 0.0048], [0.0095, 0.0047], [0.0095, 0.0042], [-0.0060, 0.0041], [-0.0062, 0.0001]]]] },
  piccolo: { r: 0.0029, l: 0.015, parti: [['ottone', [[-0.0077, 0.0001], [-0.0077, 0.0033], [-0.0068, 0.0033], [-0.0066, 0.0028], [0.0077, 0.0028], [0.0077, 0.0025], [-0.0058, 0.0024], [-0.0060, 0.0001]]]] },
  lungo: { r: 0.0060, l: 0.051, parti: [['ottone', [[-0.0255, 0.0001], [-0.0255, 0.0055], [-0.0250, 0.0060], [-0.0242, 0.0060], [-0.0238, 0.0052], [-0.0226, 0.0052], [-0.0218, 0.0060], [0.0140, 0.0057], [0.0190, 0.0041], [0.0255, 0.0040], [0.0255, 0.0036], [0.0185, 0.0036], [-0.0200, 0.0050], [-0.0205, 0.0001]]]] },
  cartuccia: { r: 0.0104, l: 0.068, parti: [['ottone', [[-0.0340, 0.0001], [-0.0344, 0.0040], [-0.0344, 0.0108], [-0.0338, 0.0112], [-0.0324, 0.0112], [-0.0320, 0.0104], [-0.0165, 0.0104], [-0.0162, 0.0100]]], ['plastica', [[-0.0164, 0.0100], [0.0230, 0.0101], [0.0290, 0.0104], [0.0335, 0.0113], [0.0345, 0.0117], [0.0342, 0.0112], [0.0280, 0.0098], [-0.0150, 0.0093], [-0.0155, 0.0001]]]] },
}
export const BOSSOLO = { pistola: 'corto', mitraglietta: 'corto', biathlon: 'piccolo', caccia: 'lungo', cecchino: 'lungo', doppietta: 'cartuccia', pompa: 'cartuccia' } // le altre non ne lasciano
/** Un passo di caduta sulla neve per una cosa lunga e leggera. Torna vero al primo tocco. Pura: la usano anche le prove. */
export function cadeSulla(q, dt, altezza) {
  if (q.ferma) return false; q.vy -= G * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const h = altezza(q.x, q.z) + q.r; let tocca = false
  if (q.y < h) { q.y = h; tocca = !q.toccata; q.toccata = true; const k = Math.exp(-dt * 16); q.vx *= k; q.vz *= k; q.giro *= Math.exp(-dt * 14); q.sdraia = Math.min(1, (q.sdraia ?? 0) + dt * 6); if (q.vy < -1.2) { q.vy *= -0.14; q.vx *= 0.45; q.vz *= 0.45 } else q.vy = 0; if (q.sdraia >= 1 && !(q.ritto > 0.1) && Math.hypot(q.vx, q.vz) < 0.06) q.ferma = true }
  return tocca
}
export class RestiArmi {
  /** altezza(x, z): la neve disegnata. suoni: quelli delle armi. occhio(): dove sei, per la distanza. */
  constructor(scena, altezza, suoni, occhio) { Object.assign(this, { scena, alt: altezza, suoni, occhio, T: {}, C: [] }) }
  tipo(n) {
    return (this.T[n] ??= (() => { const P = PROFILI[n], M = materialiArmi(), D = P.parti.map(([m, p]) => { const g = new THREE.LatheGeometry(p.map(([y, r]) => new THREE.Vector2(r, y)), 14); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count * 4).fill(255), 4, true)); const o = new THREE.InstancedMesh(g, M[m], POSTI); o.count = 0; o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scena.add(o); return o }); return { P, D, L: [], sporco: false } })())
  }
  /** Un bossolo fuori dall'arma: p e v in coordinate del mondo. */
  bossolo(id, p, v) { const n = BOSSOLO[id]; if (!n) return null; const t = this.tipo(n), q = { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, r: t.P.r, giro: caso(18, 34) * (Math.random() < 0.5 ? -1 : 1), asse: new THREE.Vector3(caso(-1, 1), caso(-0.3, 0.3), caso(-1, 1)).normalize(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(caso(0, 6), caso(0, 6), 0)), t: 0, tipo: n }; if (t.L.length >= POSTI) t.L.shift(); t.L.push(q); return q }
  /** Un caricatore (o il serbatoio) che cade: si dà il gruppo del pezzo, se ne fa una copia che condivide le forme. */
  caricatore(pezzo, v) {
    const g = pezzo.clone(true); pezzo.updateWorldMatrix(true, false); pezzo.matrixWorld.decompose(g.position, g.quaternion, g.scale); this.scena.add(g); g.visible = true
    if (this.C.length >= 5) this.C.shift().g.removeFromParent(); const q = { g, x: g.position.x, y: g.position.y, z: g.position.z, vx: v.x, vy: v.y, vz: v.z, r: 0.012, giro: caso(3, 6), asse: new THREE.Vector3(1, 0, caso(-0.4, 0.4)).normalize(), q: g.quaternion.clone(), t: 0, tipo: pezzo.name === 'serbatoio' ? 'serbatoio' : 'caricatore' }; this.C.push(q); return q
  }
  muove(q, dt, asseLungo) {
    q.t += dt; if (q.ferma) return; if (cadeSulla(q, dt, this.alt)) { const o = this.occhio?.(); this.suoni?.cade?.(q.tipo in PROFILI && q.tipo !== 'cartuccia' ? 'bossolo' : q.tipo, 'neve', o ? Math.hypot(o.x - q.x, o.z - q.z) : 1.5) }
    q.q.premultiply(_r.setFromAxisAngle(q.asse, q.giro * dt)); if (q.sdraia) { const l = _a.copy(asseLungo).applyQuaternion(q.q), e = 0.5, n = _n.set(this.alt(q.x - e, q.z) - this.alt(q.x + e, q.z), 2 * e, this.alt(q.x, q.z - e) - this.alt(q.x, q.z + e)).normalize(), m = _m.copy(l).addScaledVector(n, -l.dot(n)); q.ritto = Math.abs(l.dot(n)); if (m.lengthSq() > 1e-4) q.q.premultiply(_r.setFromUnitVectors(l, m.normalize()).slerp(_i, 1 - Math.min(1, dt * 14))) } // si corica lungo il pendio
  }
  passo(dt) {
    for (const t of Object.values(this.T)) {
      const L = t.L; let vivo = false; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (!q.ferma || q.t > RESTA || q.nuova !== false) vivo = true; this.muove(q, dt, SU); q.nuova = !q.ferma; if (q.t > RESTA + SPARISCE) { L.splice(i, 1); vivo = true } }
      if (!vivo) continue; L.forEach((q, i) => { O.position.set(q.x, q.y - this.fondo(q), q.z); O.quaternion.copy(q.q); O.scale.setScalar(1); O.updateMatrix(); for (const d of t.D) d.setMatrixAt(i, O.matrix) }); for (const d of t.D) { d.count = L.length; d.instanceMatrix.needsUpdate = true }
    }
    for (let i = this.C.length - 1; i >= 0; i--) { const q = this.C[i]; this.muove(q, dt, SU); q.g.position.set(q.x, q.y - this.fondo(q), q.z); q.g.quaternion.copy(q.q); if (q.t > RESTA + SPARISCE) { q.g.removeFromParent(); this.C.splice(i, 1) } }
  }
  /** Caldo e pesante: affonda un po' appena fermo, e alla fine la neve se lo prende. */
  fondo(q) { return (q.sdraia ?? 0) * q.r * 0.75 + Math.max(0, q.t - RESTA) / SPARISCE * q.r * 3 }
  svuota() { for (const t of Object.values(this.T)) { t.L.length = 0; for (const d of t.D) d.count = 0 } for (const q of this.C) q.g.removeFromParent(); this.C.length = 0 }
}
const _r = new THREE.Quaternion(), _i = new THREE.Quaternion(), _a = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0)
