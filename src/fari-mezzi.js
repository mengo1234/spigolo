// I fari di chi guida, di sera: schiariscono davvero neve, muri e gente, con gli stessi lumi di fuochi e lanterne (src/lumi.js). Nessuna luce di three.js, quindi niente da ricompilare.
// Tre pozze una dopo l'altra: vicina e larga, a metà, lontana. Di giorno lumi.js non le conta nemmeno.
import * as THREE from 'three'
import { accendi } from './lumi.js'

/** [di lato, da terra, avanti, raggio, forza] per ogni mezzo. */
export const FASCI = {
  auto: [[0, 1.3, 6.5, 4.2, 0.95], [0.4, 2.1, 15, 7.5, 0.75], [0, 3.6, 30, 13, 0.45]],
  slitta: [[0, 1.2, 5, 3.4, 0.9], [0, 2.0, 13, 6.5, 0.6]],
  gatto: [[0, 1.9, 7.5, 5.5, 1.0], [0, 2.8, 17, 9, 0.75], [0, 4.5, 33, 14, 0.4]],
}
export class Fari {
  constructor() { this.gruppi = new Map(); this.acceso = null }
  passo(q, si) {
    const di = q.auto ? 'auto' : q.T.di; let g = this.gruppi.get(di); if (!g) { g = new THREE.Group(); g.name = 'fari-' + di; accendi(g, FASCI[di].map(([x, y, z, r, k]) => [x, y, z, r, '#ffe9c8', { forza: k }])); this.gruppi.set(di, g) }
    const casa = q.visto?.g; if (!casa) return; if (this.acceso && this.acceso !== g) this.acceso.removeFromParent(); this.acceso = g; if (g.parent !== casa) casa.add(g); g.visible = !!si && q.vita > 0.05
  }
  spegni() { this.acceso?.removeFromParent(); this.acceso = null }
}
