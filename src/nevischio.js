// La neve sollevata da pedane, palle, cubi e valanga: le stesse nuvole degli sci, con una chiamata più corta.
import { SOLE } from './mondo.js'
import { Spruzzi, GRANELLO, NUVOLA } from './spruzzi.js'

export class Nevischio extends Spruzzi {
  constructor(scena, mondo, n) { super(scena, mondo.volta?.material.uniforms?.uSole?.value ?? SOLE, n); this.m.visible = false }
  /** dim: quanto è grosso il batuffolo; sotto i 25 cm sono granelli lanciati. */
  lancia(x, y, z, vx, vy, vz, dim = 0.2) {
    if (dim < 0.25) super.lancia(x, y, z, vx, vy, vz, dim * 0.22, GRANELLO, y - 3)
    else super.lancia(x, y, z, vx, vy, vz, dim * 0.8, NUVOLA, y - 3)
  }
  passo(dt, d) { this.eroe.set(d.x, (d.y ?? 0) + 0.9, d.z); if (this.vivi) this.aggiorna(dt); this.m.visible = this.g.instanceCount > 0 }
}
