// Il lavoretto: cinque piatti in pila su un vassoio, e l'oste che paga quelli che arrivano interi. Il vassoio pende da solo: ci si piega
// dall'altra parte. Prima i conti (si provano anche senza grafica), poi i piatti che si vedono.
import * as THREE from 'three'
import { PIATTI, paga } from './dispensa.js'
import { modello } from './cibi.js'

export const DURATA = 13
/** Il pendolo: `spinta` -1..1 è quanto ti pieghi. Torna 'cade' quando un piatto scivola via, 'fine' alla fine. */
export class Vassoio {
  constructor(caso = Math.random) { this.a = 0.05; this.w = 0; this.t = 0; this.interi = PIATTI; this.caso = caso; this.fase = caso() * 6; this.calma = 1.2 }
  get paga() { return paga(this.interi) }
  passo(dt, spinta) {
    this.t += dt; this.calma = Math.max(0, this.calma - dt); if (this.t >= DURATA) return 'fine'
    const dura = 0.75 + 0.45 * this.t / DURATA, onda = Math.sin(this.t * 1.55 + this.fase) * 0.55 + Math.sin(this.t * 2.7 + this.fase * 2) * 0.3
    // ti pieghi a destra → il vassoio va a destra: per raddrizzarlo ci si piega dove è alto
    this.w += (2.1 * dura * this.a + 0.95 * dura * onda + 3.4 * Math.max(-1, Math.min(1, spinta)) - 1.5 * this.w) * dt * (this.calma ? 0.35 : 1); this.a += this.w * dt
    if (Math.abs(this.a) < 0.4 || !this.interi) { this.a = Math.max(-0.6, Math.min(0.6, this.a)); return null }
    this.interi--; this.lato = Math.sign(this.a); this.a *= 0.25; this.w *= -0.2; this.calma = 0.9; return 'cade'
  }
}

/** Il vassoio con la pila, tenuto fra le mani; i piatti caduti volano e si piantano nella neve. */
export class Pila {
  constructor() {
    this.G = new THREE.Group(); this.volanti = []; const legno = modello('asse'); legno.scale.set(1.9, 1.1, 1.9); this.G.add(legno)
    this.piatti = Array.from({ length: PIATTI }, (_, i) => { const p = modello('piatto'); p.position.y = 0.022 + i * 0.019; p.rotation.y = i; this.G.add(p); return p })
  }
  /** Torna dov'è finito: un botto lo fa chi chiama. */
  cade(scena, lato, restano) { const p = this.piatti[restano]; p.updateWorldMatrix(true, false); p.getWorldPosition(V); p.getWorldQuaternion(Q); scena.add(p); p.position.copy(V); p.quaternion.copy(Q); const v = new THREE.Vector3(lato, 0, 0.3).applyQuaternion(Q).multiplyScalar(1.5); v.y = 1.1; this.volanti.push({ p, v, lato }) }
  passo(dt, altezza, piega) {
    this.piatti.forEach((p, i) => { if (p.parent === this.G) p.position.x = Math.sin(piega) * i * 0.021 })
    for (const q of this.volanti) { if (q.giu) continue; q.v.y -= 9.8 * dt; q.p.position.addScaledVector(q.v, dt); q.p.rotateZ(-q.lato * 7 * dt); const h = altezza(q.p.position.x, q.p.position.z) + 0.03; if (q.p.position.y < h) { q.p.position.y = h; q.giu = true } }
  }
  togli() { this.G.removeFromParent(); for (const q of this.volanti) q.p.removeFromParent() }
}
const V = new THREE.Vector3(), Q = new THREE.Quaternion()
