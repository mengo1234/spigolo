// Lo zaino: si vede sulle spalle, tiene poche cose, e una mano ci pesca dentro la merenda mentre gli sci continuano ad andare.
import * as THREE from 'three'
import { CIBI, POSTI, posti, boccone } from './dispensa.js'
import { modello } from './cibi.js'
import { limita } from './corpo.js'

const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// il braccio destro, dalla spalla: x a destra, y in su, z avanti
const BOCCA = [[0.22, -0.42, 0.88], [-0.62, 0.78, -0.06]], DAVANTI = [[0.32, -0.66, 0.68], [-0.35, 0.42, 0.84]], DI_FIANCO = [[0.74, -0.5, 0.45], [0.3, 0.88, 0.36]] // fra un morso e l'altro sta di fianco: da dietro si vede cosa mangi
const MORSO = 0.92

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
    const n = Math.floor((O.t - 1.3) / MORSO); if (O.t > 1.3 && n >= O.morsi && O.t < O.dura - 0.5) { O.morsi = n + 1; const s = 1 - 0.16 * O.morsi; if (CIBI[O.id].tipo === 'zaino' && O.id !== 'thermos') this.mano.scale.set(1, 1, Math.max(0.35, s)); return 'morso' }
    return null
  }
  mostra(id) { let m = this.pezzi.get(id); if (!m) { this.pezzi.set(id, (m = modello(id))); this.mano.add(m) } for (const [k, q] of this.pezzi) q.visible = k === id; this.mano.scale.setScalar(1); this.mano.visible = true }

  /** Dove deve andare il braccio perché la mano entri nello zaino, sopra la spalla: due aste (omero, avambraccio col pugno) fino al punto `mano` di zaini.js.
      Si misura sul fotogramma prima. avanti: dove guarda il petto [x, z] nel disegno; torna le due direzioni come le vuole la posa. */
  dietro([fx, fz]) {
    const { tu } = this, A = tu?.atleta, Z = tu?.zaino; if (!A?.lun || !Z?.mano || !A.W?.R_Clavicle) return null
    const s = A.posto('R_UpperArm', 'R_Clavicle'), m = tu.gruppo.worldToLocal(Z.mano.getWorldPosition(V)).sub(s), a = A.lun.om, b = A.lun.av + 0.07, D = limita(m.length(), Math.abs(a - b) + 0.02, a + b - 0.01), n = m.clone().normalize()
    const k = (a * a + D * D - b * b) / (2 * D), h = Math.sqrt(Math.max(0, a * a - k * k)), g = new THREE.Vector3(-fz * 0.9 + fx * 0.25, 0.75, fx * 0.9 + fz * 0.25); g.addScaledVector(n, -g.dot(n)).normalize() // il gomito va in fuori e in su
    const o = n.clone().multiplyScalar(k).addScaledVector(g, h), v = n.multiplyScalar(D).sub(o), dir = (q) => { q.normalize(); return [-q.x * fz + q.z * fx, q.y, q.x * fx + q.z * fz] }
    return [dir(o), dir(v)]
  }
  /** Il braccio che pesca e porta alla bocca, sopra la posa che c'è. */
  posa(p, avanti = null) {
    const O = this.ora; this.peso = 0; if (!O) return p
    const t = O.t, k = sfuma(0, 0.28, t) * (1 - sfuma(O.dura - 0.3, O.dura, t)), cerca = 1 - sfuma(0.55, 0.95, t), su = sfuma(0.9, 1.25, t), f = t - 1.3, morso = f > 0 ? 0.5 + 0.5 * Math.cos((f / MORSO) * Math.PI * 2) : 1
    const r = (p.rotta ?? 0) * 0.65 * Math.PI / 180, DIETRO = (cerca > 0 && this.dietro(avanti ?? [-Math.sin(r), -Math.cos(r)])) || DAVANTI
    const verso = (i) => [0, 1, 2].map((j) => { const m = DI_FIANCO[i][j] + (BOCCA[i][j] - DI_FIANCO[i][j]) * morso, b = DAVANTI[i][j] + (m - DAVANTI[i][j]) * su; return b + (DIETRO[i][j] - b) * cerca })
    this.peso = k; p.braccia = { ...p.braccia }; for (const [i, n] of ['sopraD', 'sottoD'].entries()) { const q = verso(i); p.braccia[n] = p.braccia[n].map((v, j) => v + (q[j] - v) * k) }
    p.giroSpalle = (p.giroSpalle ?? 0) - 14 * cerca * k; p.testaS = (p.testaS ?? 0) + (O.id === 'thermos' ? 16 : 3) * su * morso * k; p.testaG = (p.testaG ?? 0) + 16 * cerca * k; p.uovo = (p.uovo ?? 0) * (1 - k); p.ciondola = [0, k]
    return p
  }
  /** Dopo la posa: la merenda segue la mano. */
  segui(tu) {
    if (!this.mano.visible) return; const m = tu.punti.manine?.[1], g = tu.punti.gomiti?.[1]; if (!m) return
    const id = this.ora?.id, alto = id === 'thermos', ritto = id === 'stecca' || id === 'barretta'; this.mano.position.copy(m).add(V.set(0, alto ? -0.1 : ritto ? 0.085 : 0.045, alto ? 0 : -0.01)) // le tavolette escono dritte dal pugno
    if (g) this.mano.rotation.set(alto ? 0.5 * sfuma(1.2, 1.5, this.ora.t) : ritto ? -1.25 : -0.35, Math.atan2(m.x - g.x, m.z - g.z) + Math.PI * 0.5, 0)
  }

  /** Lo zaino addosso è quello di zaini.js: gli si dice quanto è pieno e quando aprirsi. Il termos sta nella sua tasca di fianco. */
  addosso(tu) {
    this.tu = tu; const Z = tu.zaino; if (!Z?.riempi) return; Z.visible = true // finché il corpo non è arrivato c'è solo una sagoma
    if (Z !== this.suo) { this.suo = Z; this.pieno = -1; this.eAperto = false; this.boccia = modello('thermos'); this.boccia.position.y = -0.13; Z.termos.add(this.boccia)
      // nell'altra tasca di fianco, a specchio, spunta la merenda
      const O = Z.pelle.skeleton, inv = O.boneInverses[O.bones.indexOf(Z.osso)].clone().multiply(Z.pelle.bindMatrix), nel = (o) => o.position.clone().applyMatrix4(inv.clone().invert()), q0 = nel(Z.termos); q0.x = 2 * nel(Z.legati).x - q0.x
      const T = this.tasca = new THREE.Group(); T.position.copy(q0.applyMatrix4(inv)); T.quaternion.copy(Z.termos.quaternion); T.scale.copy(Z.termos.scale); Z.osso.add(T)
      this.spunta = ['stecca', 'barretta', 'panino'].map((id) => { const G = new THREE.Group(), m = modello(id), B = new THREE.Box3().setFromObject(m), q = B.getSize(new THREE.Vector3()); m.position.sub(B.getCenter(new THREE.Vector3())); G.add(m); if (q.x > q.y && q.x > q.z) G.rotation.z = Math.PI / 2; else if (q.z > q.y) G.rotation.set(Math.PI / 2, 0, 0); const F = new THREE.Group(); F.add(G); F.rotation.y = Math.PI / 2; F.position.y = Math.max(q.x, q.y, q.z) / 2 - 0.11; F.userData.id = id; T.add(F); return F }) }
    if (this.pieno !== this.quanti) { this.pieno = this.quanti; Z.riempi(this.quanti / POSTI) } this.boccia.visible = !!this.dentro.thermos; const primo = this.spunta.find((q) => this.dentro[q.userData.id]); for (const q of this.spunta) q.visible = q === primo
    const su = !!this.guarda || !!this.ora && this.ora.t < 1.1; if (su !== this.eAperto) { this.eAperto = su; su ? Z.apri() : Z.chiudi() }
  }
}
const V = new THREE.Vector3()
