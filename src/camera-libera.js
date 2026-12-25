// Guardarsi attorno mentre si scia: la camera di sempre fa il suo lavoro, qui la si gira intorno a te. Nessun filtro sul gesto:
// si muove nello stesso fotogramma. Lasciata stare, torna dietro da sola.
import * as THREE from 'three'
import { limita } from './corpo.js'

const Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), O = new THREE.Vector3(), F = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Quaternion()

export class CameraLibera {
  constructor() { this.azzera() }
  azzera() { this.giro = 0; this.su = 0; this.quiete = 9 }
  /** Radianti da aggiungere: giro a destra, sguardo in su. */
  muovi(a, b) { if (!a && !b) return; this.giro = Math.atan2(Math.sin(this.giro + a), Math.cos(this.giro + a)); this.su = limita(this.su + b, -0.95, 0.62); this.quiete = 0 }
  /** Torna dietro dopo un attimo che non la tocchi, più in fretta se vai forte. */
  passo(dt, v = 0, ferma = false) {
    this.quiete += dt; if (ferma || this.quiete < 1.1 || v < 1.5) return
    const k = Math.exp(-dt * (1.4 + Math.min(2.4, v * 0.16)) * Math.min(1, (this.quiete - 1.1) * 1.6)); this.giro *= k; this.su *= k
    if (Math.abs(this.giro) + Math.abs(this.su) < 0.002) this.giro = this.su = 0
  }
  get ferma() { return !this.giro && !this.su }
  /** Dopo che la scena ha messo la camera. centro: attorno a cosa girare; null = si gira solo lo sguardo (dal sedile). */
  applica(c, centro, altezza) {
    if (this.ferma) return
    c.updateMatrixWorld(); F.set(0, 0, -1).applyQuaternion(c.quaternion); D.crossVectors(F, Y).normalize()
    Q.setFromAxisAngle(Y, -this.giro).multiply(P.setFromAxisAngle(D, this.su))
    if (centro) {
      O.copy(c.position).sub(centro).applyQuaternion(Q).add(centro)
      const sotto = altezza ? altezza(O.x, O.z) + 0.7 - O.y : 0; if (sotto > 0) O.y += sotto // la camera non entra nella neve
      F.multiplyScalar(c.position.distanceTo(centro) + 2.5).applyQuaternion(Q).add(O); if (sotto > 0) F.y -= sotto * 1.4
      c.position.copy(O); c.up.set(0, 1, 0); c.lookAt(F)
    } else c.quaternion.premultiply(Q)
    c.updateMatrixWorld()
  }
}
