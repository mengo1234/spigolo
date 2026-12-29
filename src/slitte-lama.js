// Le motoslitte lasciate in giro, prese piano dalla lama del gatto: finché l'acciaio le tocca sono un corpo rigido come i tronchi e le panche (carico-lama.js),
// si spingono, si alzano, si portano via e si rovesciano. Quando tornano ferme a terra ridiventano mezzi: in piedi, o sul fianco da raddrizzare.
import * as THREE from 'three'
import { Corpo } from './urti-conti.js'

export const SLITTA_LAMA = { v: 3.6, alta: 0.45, mezzi: [0.5, 0.42, 1.38], massa: 260 } // m/s fin dove la lama la prende invece di urtarla, quanto può essere alta la lama, la scatola
const Q = new THREE.Quaternion(), V = new THREE.Vector3(), AV = new THREE.Vector3(), SU = new THREE.Vector3()

export class SlitteLama {
  constructor(G) { this.G = G; this.lista = [] }
  /** La motoslitta o, davanti al coltello. Vero se da qui in poi è un corpo sulla lama. */
  prendi(o, f) {
    if (o.corpo) return true; if (o.perso || o === this.G.q) return false; const G = this.G; if (o.chi) G.autisti.scaccia(o, Math.random() < 0.5 ? 1 : -1); G.sveglia(o); const g = o.f; o.visto.segui(g); const q = o.visto.g; Q.copy(q.quaternion); V.set(0, SLITTA_LAMA.mezzi[1], 0).applyQuaternion(Q).add(q.position)
    o.corpo = new Corpo({ p: V.toArray(), q: Q.toArray(), v: [g.vx, 0, g.vz], w: [0, 0, 0], mezzi: [...SLITTA_LAMA.mezzi], massa: SLITTA_LAMA.massa, materia: 'metallo', aria: 0.05 }); o.motore = false; g.aria = false; this.lista.push(o); G.urti.colpo?.(G.q, 0.8, V.x, V.z, Math.sin(f.rotta), -Math.cos(f.rotta), 'metallo'); return true
  }
  /** Un fotogramma senza nessuno alla guida (guidare.js, daSolo): il corpo si muove, il mezzo lo segue. */
  passo(o, dt) {
    const c = o.corpo, M = this.G.M, k = o.infossa = Math.max(0, (o.infossa ?? 0) - dt * 1.4), h = k > 0.01 ? (x, z) => M.altezza(x, z) - k * Math.max(0, (M.mossa?.quanto(x, z) ?? 0) - 0.2) : this.h ??= (x, z) => M.altezza(x, z) /* spinta, sta dentro il mucchio, non ci sale sopra */, n = this.n ??= (x, z) => this.G.T.fresca(x, z); c.passo(dt, h, n); if (c.botta > 2.2) this.G.urti.tonfo(o, Math.min(1, c.botta / 7)); this.mostra(o); if (c.dorme) this.posa(o)
  }
  mostra(o) {
    const c = o.corpo, g = o.visto.g, f = o.f; Q.fromArray(c.q); V.set(0, -SLITTA_LAMA.mezzi[1], 0).applyQuaternion(Q); f.x = c.p[0] + V.x; f.y = c.p[1] + V.y; f.z = c.p[2] + V.z; f.vx = c.v[0]; f.vz = c.v[2]; AV.set(0, 0, 1).applyQuaternion(Q); if (Math.hypot(AV.x, AV.z) > 0.2) f.rotta = Math.atan2(AV.x, -AV.z); g.position.set(f.x, f.y, f.z); g.quaternion.copy(Q); g.updateMatrixWorld(true)
  }
  /** Torna un mezzo, com'è messo adesso. */
  posa(o) {
    const c = o.corpo; if (!c) return; this.mostra(o); const f = o.f, lato = SU.set(0, 1, 0).applyQuaternion(Q).x * Math.cos(f.rotta) + SU.z * Math.sin(f.rotta), dritta = SU.y > 0.55; f.metti(c.p[0], c.p[2], f.rotta, 0); if (!dritta) { f.giu = true; f.rollio = (Math.sign(lato) || 1) * 1.5 } // la cima verso destra: rollio +
    o.corpo = null; o.quieto = 0; o.scosso = false; const i = this.lista.indexOf(o); if (i >= 0) this.lista.splice(i, 1); o.visto.segui(f); if (o.mio) this.G.ricorda()
  }
}
