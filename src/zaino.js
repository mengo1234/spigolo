// Lo zaino: si vede sulle spalle, tiene poche cose, e una mano ci pesca dentro la merenda mentre gli sci continuano ad andare.
import * as THREE from 'three'
import { CIBI, POSTI, posti, boccone } from './dispensa.js'
import { modello } from './cibi.js'
import { limita } from './corpo.js'

const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// il braccio destro, dalla spalla: x a destra, y in su, z avanti
const DIETRO = [[0.5, -0.62, -0.6], [-0.62, 0.05, -0.78]], BOCCA = [[0.22, -0.42, 0.88], [-0.62, 0.78, -0.06]], DAVANTI = [[0.32, -0.66, 0.68], [-0.35, 0.42, 0.84]]

export class Zaino {
  constructor(fiato) { this.fiato = fiato; this.mano = new THREE.Group(); this.mano.visible = false; this.pezzi = new Map(); this.ora = null; this.cime = null; this.pieno = -1 }
  get dentro() { return this.fiato.v.zaino }
  get quanti() { return posti(this.dentro) }

  /** Tira fuori quello che serve. Torna l'id, o null se è vuoto o hai già le mani occupate. */
  apri(voglio = null) { if (this.ora) return null; const id = voglio && this.dentro[voglio] ? voglio : boccone(this.dentro, this.fiato.energia); if (!id) return null; this.fiato.togli(id); this.ora = { id, t: 0, dura: 1.25 + CIBI[id].secondi, morsi: 0 }; return id }
  /** Interrotto (caduta, scena): quello che avevi in mano torna nello zaino. */
  lascia() { if (this.ora && this.ora.t < 1.25 && this.quanti < POSTI) this.fiato.metti(this.ora.id); else if (this.ora) this.fiato.consuma(this.ora.id); this.ora = null; this.mano.visible = false }

  /** Torna 'morso' a ogni boccone e { finito: id } alla fine. */
  passo(dt, tu) {
    this.addosso(tu); const O = this.ora; if (!O) return null
    O.t += dt; if (this.mano.parent !== tu.gruppo) tu.gruppo.add(this.mano)
    if (O.t > 0.5 && !O.fuori) { O.fuori = true; this.mostra(O.id) }
    if (O.t >= O.dura) { this.ora = null; this.mano.visible = false; this.fiato.consuma(O.id); return { finito: O.id } }
    const n = Math.floor((O.t - 1.3) / 0.72); if (O.t > 1.3 && n >= O.morsi && O.t < O.dura - 0.5) { O.morsi = n + 1; const s = 1 - 0.16 * O.morsi; if (CIBI[O.id].tipo === 'zaino' && O.id !== 'thermos') this.mano.scale.set(1, 1, Math.max(0.35, s)); return 'morso' }
    return null
  }
  mostra(id) { let m = this.pezzi.get(id); if (!m) { this.pezzi.set(id, (m = modello(id))); this.mano.add(m) } for (const [k, q] of this.pezzi) q.visible = k === id; this.mano.scale.setScalar(1); this.mano.visible = true }

  /** Il braccio che pesca e porta alla bocca, sopra la posa che c'è. */
  posa(p) {
    const O = this.ora; this.peso = 0; if (!O) return p
    const t = O.t, k = sfuma(0, 0.28, t) * (1 - sfuma(O.dura - 0.3, O.dura, t)), cerca = 1 - sfuma(0.55, 0.95, t), su = sfuma(0.9, 1.25, t), f = t - 1.3, morso = f > 0 ? 0.5 + 0.5 * Math.cos((f / 0.72) * Math.PI * 2) : 1
    const verso = (i) => [0, 1, 2].map((j) => { const b = DAVANTI[i][j] + (BOCCA[i][j] - DAVANTI[i][j]) * su * (0.55 + 0.45 * morso); return b + (DIETRO[i][j] - b) * cerca })
    this.peso = k; p.braccia = { ...p.braccia }; for (const [i, n] of ['sopraD', 'sottoD'].entries()) { const q = verso(i); p.braccia[n] = p.braccia[n].map((v, j) => v + (q[j] - v) * k) }
    p.giroSpalle = (p.giroSpalle ?? 0) - 14 * cerca * k; p.testaS = (p.testaS ?? 0) + (O.id === 'thermos' ? 16 : 3) * su * morso * k; p.testaG = (p.testaG ?? 0) + 16 * cerca * k; p.uovo = (p.uovo ?? 0) * (1 - k)
    return p
  }
  /** Dopo la posa: la merenda segue la mano. */
  segui(tu) {
    if (!this.mano.visible) return; const m = tu.punti.manine?.[1], g = tu.punti.gomiti?.[1]; if (!m) return
    const alto = this.ora?.id === 'thermos'; this.mano.position.copy(m).add(V.set(0, alto ? -0.1 : 0.045, alto ? 0 : -0.01)); if (g) this.mano.rotation.set(alto ? 0.5 * sfuma(1.2, 1.5, this.ora.t) : -0.35, Math.atan2(m.x - g.x, m.z - g.z) + Math.PI * 0.5, 0)
  }

  /** Lo zaino modellato in zaini.js, quando c'è: `riempi(0..1)`, `apri()`, `chiudi()`. Qui restano il contenuto e i gesti. */
  vero(tu) { const z = tu.zaino; for (const q of [z, z?.userData, z?.userData?.zaino, tu.zainoVero]) if (typeof q?.riempi === 'function') return q; return null }
  /** Lo zaino sulle spalle, più gonfio se è pieno, con il thermos nella tasca di fianco e il pane che spunta. */
  addosso(tu) {
    const z = tu.zaino; if (!z) return; z.visible = true
    const Z = this.vero(tu); if (Z) { // si gonfia e si apre da solo: gli si dice solo quanto è pieno e quando la mano ci va
      if (Z !== this.suo) { this.suo = Z; this.pieno = -1; this.eAperto = false; this.boccia = null; if (Z.termos?.isObject3D) { this.boccia = modello('thermos'); this.boccia.position.y = -0.13; Z.termos.add(this.boccia) } }
      if (this.pieno !== this.quanti) { this.pieno = this.quanti; Z.riempi(this.quanti / POSTI) } if (this.boccia) this.boccia.visible = !!this.dentro.thermos
      const su = this.guarda || !!this.ora && this.ora.t < 1.1; if (su !== this.eAperto) { this.eAperto = su; su ? Z.apri?.() : Z.chiudi?.() } return
    }
    if (!this.cime || this.cime.parent !== z) { const C = (this.cime = new THREE.Group()); z.add(C); for (const c of z.children) if (c !== C) c.position.z += 0.035; const t = modello('thermos'); t.scale.setScalar(1.05); t.position.set(0.155, -0.17, 0.045); const p = modello('panino'); p.position.set(-0.03, 0.165, 0.04); p.rotation.set(0.9, 0, 0.35); const s = modello('stecca'); s.position.set(0.055, 0.19, 0.045); s.rotation.set(1.45, 0, -0.2); C.add(t, p, s); this.pieno = -1 }
    const q = this.quanti, D = this.dentro, chiave = q * 8 + (D.thermos ? 1 : 0) + (D.panino ? 2 : 0) + (D.stecca || D.barretta ? 4 : 0)
    if (chiave !== this.pieno) { this.pieno = chiave; const [t, p, s] = this.cime.children; t.visible = !!D.thermos; p.visible = !!D.panino; s.visible = !!(D.stecca || D.barretta); z.scale.set(1.05 + 0.02 * q, 1.05 + 0.01 * q, 0.95 + 0.13 * q) }
  }
}
const V = new THREE.Vector3()
