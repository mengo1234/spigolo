// Gli attrezzi addosso a uno sciatore: sci (con l'attacco), scarponi e bastoni. Li costruisce, li cambia quando si sceglie nell'armadio,
// li fa più o meno fini secondo il livello, e dice allo sci come piegarsi: ponte da scarico, curva sulla lamina, punta che esce dalla fresca, gobbe sotto.
import * as THREE from 'three'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { SCI, foglioAttrezzo, formaSci } from './attrezzi-grafiche.js'
import { CAVIGLIA_TAVOLA, SNODO_SCI, SUOLA_SCI, foglioScarpone, geometriaScarpone } from './scarponi.js'
import { geometriaAttrezzo, geometriaBastone } from './attacchi.js'
import { RACCHETTE } from './bastoncini.js'
import { FLETTE, flette, formaInScala } from './attrezzi-forme.js'
import { NeveAttrezzi, perScheda } from './neve-attrezzi.js'
import { Manto } from './neve-manto.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), limita = (v, a, b) => Math.min(b, Math.max(a, v)), p0 = V(), p1 = V(), n0 = V()
/** Quanti punti ha il disegno per il lungo, secondo il livello. */
const GRANA = [4096, 2048, 1024]
/** I caratteri dei disegni: finché non ci sono, si aspetta a disegnare. */
export const caratteri = typeof document === 'undefined' ? Promise.resolve() : Promise.all(['700 40px', 'italic 700 40px'].map((f) => document.fonts.load(f + ' "Barlow Condensed"'))).catch(() => {})
const fatte = new Map(), una = (k, f) => { if (!fatte.has(k)) fatte.set(k, f()); return fatte.get(k) }
/** Un foglio per disegno e grana, in comune fra chi lo porta: quando nessuno lo usa più si libera la memoria. */
const FOGLI = new Map()
export function prendiFoglio(id, livello, vecchio = null) {
  const k = `${id},${GRANA[livello]}`; let q = FOGLI.get(k); if (!q) FOGLI.set(k, q = { t: foglioAttrezzo(id, id.startsWith('t-') ? GRANA[livello] / 2 : GRANA[livello]), n: 0 }); if (q === vecchio) return q; q.n++; lasciaFoglio(vecchio); return q
}
export const lasciaFoglio = (q) => { if (q && !--q.n) { q.t.dispose(); for (const [k, v] of FOGLI) if (v === q) FOGLI.delete(k) } }

/** Quanto si piegano punta e coda (pesi delle due forme): sulla lamina finché tutto il bordo tocca, in fresca con la punta fuori, da scarico col ponte.
 *  curva: tangente dell'angolo sulla lamina; scarico 0..1; alza: metri di punta e coda in fresca. */
export function flessione(F, curva, fresca, scarico, alza = [0.115, 0.02]) {
  const ponte = -F.ponte / FLETTE * scarico, q = [F.avanti, F.dietro]
  return [0, 1].map((k) => curva * (F.larghi[k * 2] - F.larghi[1]) / 2 / FLETTE * (1 - scarico) + fresca * (1 - scarico) * alza[k] / (FLETTE * flette(F, k ? q[1] : -q[0])) + ponte)
}
/** Le gobbe: punta e coda seguono la neve che hanno sotto, fin dove l'attrezzo si piega. o: chi ha l'assetto; w: pesi di partenza; m: le forme; gira: coda avanti. */
export function segueNeve(o, F, w, m, mondo, vale, gira = false) {
  for (const k of [0, 1]) {
    const c = F.tocca[k] * 0.96; let d = 0
    if (vale > 0) { const v = k !== +gira ? 1 : -1; o.localToWorld(p0.set(0, 0, v * c)); o.localToWorld(p1.set(0, 0, 0)); n0.set(0, 1, 0).transformDirection(o.matrixWorld); if (n0.y > 0.3) d = limita((mondo.altezza(p0.x, p0.z) - p0.y - (mondo.altezza(p1.x, p1.z) - p1.y)) / n0.y, -0.05, 0.09) * vale }
    m[k] = w[k] + d / (FLETTE * flette(F, k ? c : -c))
  }
}

/** Lo scarpone con le sue due ossa. `gambale` è l'osso della gamba: chi muove le gambe lo mette sulla tibia. */
export class Scarpa extends THREE.Group {
  constructor(lato, materiale, tavola) {
    super(); this.lato = lato; const perno = this.perno = tavola ? CAVIGLIA_TAVOLA : SNODO_SCI, piede = new THREE.Bone(), gamba = this.gamba = new THREE.Bone(); gamba.position.copy(perno); this.add(piede, gamba); this.userData.gambale = gamba
    const m = this.maglia = new THREE.SkinnedMesh(new THREE.BufferGeometry(), materiale); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.userData.fatto = true
    m.bind(new THREE.Skeleton([piede, gamba], [new THREE.Matrix4(), new THREE.Matrix4().makeTranslation(-perno.x, -perno.y, -perno.z)]), new THREE.Matrix4()); this.add(m)
  }
  forma(id, livello, indossato = true) { const k = `${id},${livello},${indossato}`; if (this.quale === k) return; this.quale = k; const m = this.maglia, q = m.morphTargetInfluences?.[0] ?? 0; m.geometry = geometriaScarpone(id, this.lato, livello, indossato); m.updateMorphTargets(); if (m.geometry.morphAttributes.position) m.morphTargetInfluences[0] = q; else m.morphTargetInfluences = undefined; m.visible = true }
  /** I ganci: 0 chiusi, 1 aperti. */
  ganci(q) { const w = this.maglia.morphTargetInfluences; if (w) w[0] = q }
}

export class Attrezzatura {
  constructor(tu, { sci = 'cresta', scarponi = 's-cresta' } = {}) {
    this.livello = 0; this.id = sci; this.idS = scarponi; this.F = formaInScala(formaSci(sci)); const bianco = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); bianco.needsUpdate = true
    // un materiale per piede (stesso programma): ognuno ha la sua neve, e i conti stanno in neve-attrezzi.js
    this.nevi = new NeveAttrezzi().metti({ davanti: 0.05, puntale: 0.12, talloniera: 0.10 }); const due = (f) => [0, 1].map(f)
    this.mats = due((i) => materiaAttrezzi(bianco, { pezzo: 1, piede: i })); this.matsB = due((i) => materiaAttrezzi(bianco, { pezzo: 7, piede: i })); this.matsS = due((i) => materiaAttrezzi(bianco, { scritte: true, pezzo: 5, piede: i })); [this.mat] = this.mats; [this.matS] = this.matsS
    for (const m of [...this.mats, ...this.matsB, ...this.matsS]) for (const k of ['uZone', 'uStatoN']) m.userData.U[k] = this.mat.userData.U[k]; for (const m of this.matsS) m.userData.U.uSnodo.value.set(SNODO_SCI.y, SNODO_SCI.z, 1); perScheda(this.nevi, this.mat.userData.U)
    this.piedi = [0, 1].map((i) => {
      const P = new THREE.Group(), sci = P.userData.sci = new THREE.Group(), lama = P.userData.lama = new THREE.Mesh(new THREE.BufferGeometry(), this.mats[i]); lama.castShadow = lama.receiveShadow = true; lama.visible = false; lama.frustumCulled = false; lama.morphTargetInfluences = [0, 0, 0]; lama.userData.fatto = true; sci.add(lama)
      P.add(sci, (P.userData.scarpa = new Scarpa(i ? 1 : -1, this.matsS[i], false))); return P
    })
    this.manti = this.piedi.map((P, i) => new Manto(P.userData.lama, i))
    this.bastoni = [0, 1].map((i) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BufferGeometry(), this.matsB[i]); m.castShadow = m.receiveShadow = true; m.visible = false; m.userData.fatto = true; g.add(m); return g })
    this.pronti = caratteri.then(() => { this.prontiOra = true; this.monta() })
  }
  veste({ sci, scarponi, racchette }) { if (racchette) this.idR = racchette; if (sci && SCI[sci]) this.id = sci; if (scarponi) this.idS = scarponi; if (this.prontiOra) this.monta() }
  dettaglio(livello) { this.livello = livello; if (this.prontiOra) this.monta() }
  monta() {
    const { id, idS, livello: l } = this, k = `${id},${l}`, R = RACCHETTE[this.idR], kr = R ? `b,${this.idR},${l}` : `b,${id},${l}`
    if (this.qualeR !== kr) { this.qualeR = kr; const b = una(kr, () => geometriaBastone(R?.da ?? id, l, R)); for (const q of this.bastoni) { q.children[0].geometry = b; q.children[0].visible = true } }
    if (this.quale !== k) {
      this.quale = k; this.F = formaInScala(formaSci(id)); this.foglio = prendiFoglio(id, l, this.foglio); for (const m of [...this.mats, ...this.matsB]) m.map = this.foglio.t; for (const m of this.manti) m.forma(`${id},${l}`, this.F, false)
      const g = una(`${id},${l}`, () => geometriaAttrezzo(id, l, true)); for (const P of this.piedi) { const L = P.userData.lama, m = [...L.morphTargetInfluences]; L.geometry = g; L.updateMorphTargets(); L.morphTargetInfluences.splice(0, 3, ...m); L.visible = true }
    }
    for (const P of this.piedi) P.userData.scarpa.forma(idS, l); for (const m of this.matsS) m.userData.U.uScritte.value = foglioScarpone(idS)
  }
  /** Un passo di neve sugli attrezzi: o come in NeveAttrezzi.passo. La tavola usa gli stessi conti (tavola-3d.js). */
  nevica(dt, o) { this.nevi.passo(dt, { ...o, sci: (o.tavola || this.piedi[0].userData.sci.visible) && !(this.aggancia > 0) }); if (this.aggancia > 0) this.aggancia--; perScheda(this.nevi, this.mat.userData.U); if (!o.tavola && this.livello < 2) { const i = this.turnoM = 1 - (this.turnoM ?? 0); this.manti[i].passo(this.nevi) } } // un piede per volta
  /** Un ritratto, senza tempo che passa: neve addosso [corpo, gambe] 0..1. */
  neve(n, g, bagnato = 0) { const q = Math.max(n, g); this.nevi.metti({ spatola: 0.4 * q, davanti: 0.05 + 0.6 * q, puntale: 0.12 + 0.7 * q, talloniera: 0.1 + 0.7 * q, dietro: 0.55 * q, fibbie: 0.75 * q, rotella: 0.4 * q }, { bagnato, umido: bagnato }); perScheda(this.nevi, this.mat.userData.U); for (const m of this.manti) m.passo(this.nevi, this.livello < 2) }
  /** Di quanto si alza lo sci sulla lamina perché tocchi con lo spigolo e non con la mezzeria; la lamina incide qualche millimetro. */
  spigolo(e) { const s = Math.abs(Math.sin(e)); return s * this.F.larghi[1] / 2 - 0.005 * Math.min(1, s / 0.3) }
  /** e: angolo sulla lamina (rad), scarico 0..1, resta 0..1 (1 − caduta). */
  piega(P, e, fresca, scarico, resta) { const w = P.userData.piega = flessione(this.F, Math.tan(Math.min(1.05, Math.abs(e))), fresca, Math.max(scarico, 1 - resta)), m = P.userData.lama.morphTargetInfluences; m[0] = w[0]; m[1] = w[1] }
  /** Morso e freni: 0 con lo scarpone dentro, 1 senza. */
  apri(P, quanto) { P.userData.lama.morphTargetInfluences[2] = quanto }
  /** Camminando i ganci stanno aperti; rimessi gli sci si chiudono uno scatto dopo, prima il destro e poi il sinistro. voluto: 0 chiusi, 1 aperti. */
  allaccia(voluto) {
    const ora = performance.now(), dt = Math.min(0.1, (ora - (this.oraG ?? ora)) / 1000); this.oraG = ora; if (voluto === 0 && !this.slacciati) return
    if (voluto > 0.5) this.slacciati = 1; else this.slacciati = Math.max(0, (this.slacciati ?? 0) - dt / 0.9)
    this.piedi.forEach((P, i) => { const q = limita(this.slacciati * 2 - (i ? 1 : 0) * 1, 0, 1); P.userData.scarpa.ganci(q * q * (3 - 2 * q)) })
  }
  /** Dopo che lo sciatore è al suo posto. */
  terreno(mondo, vale) { for (const P of this.piedi) if (P.userData.piega) segueNeve(P, this.F, P.userData.piega, P.userData.lama.morphTargetInfluences, mondo, vale) }
}
/** Negli scarponi da sci la caviglia quasi non si piega: camminando il piede dondola dal tallone alla punta insieme alla tibia. quanto: 0..1. */
export function passoRigido(piedi, quanto, ank, cav, ginocchio, SUOLA, TALLONE) {
  for (const i of [0, 1]) {
    const P = piedi[i], gi = ginocchio(i), v = p0.copy(gi).sub(cav[i]), pende = Math.atan2(-v.z, v.y), gira = (pende - limita(pende, 0.12, 0.42)) * quanto, basso = P.position.y; P.rotation.x -= gira
    const s = Math.sin(P.rotation.x), c = Math.cos(P.rotation.x), giu = Math.min(SUOLA_SCI * c + 0.178 * s, SUOLA_SCI * c - 0.166 * s) // il punto più basso della suola: davanti o dietro
    P.position.y = basso + SUOLA_SCI - giu; const q = p1.set(0, SUOLA, TALLONE).applyQuaternion(P.quaternion).add(P.position); P.position.z += cav[i].z - q.z; P.position.x += cav[i].x - q.x; cav[i].y = q.y
  }
}
