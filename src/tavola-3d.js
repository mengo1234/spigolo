// La tavola addosso: lamina, attacchi con le fasce e scarponi morbidi (attacchi.js, scarponi.js), e il modo di metterli al posto degli sci.
// Origine della tavola: al centro fra i piedi, sulla neve; la punta guarda −z. Origine dello scarpone: sotto il piede, la punta guarda −z.
import * as THREE from 'three'
import { appoggiaOrlo, liberaOrlo } from './orlo-gambale.js'
import { gambaleAllacciato, piegaGambale } from './gambe-tavola.js'
import { apriFasce } from './attacco-snowboard.js'
import { limita } from './corpo.js'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { TAVOLE, formaTavola } from './attrezzi-grafiche.js'
import { CAVIGLIA_TAVOLA, foglioScarpone } from './scarponi.js'
import { SOTTOPIEDE, attaccoTavola, geometriaAttrezzo } from './attacchi.js'
import { perScheda } from './neve-attrezzi.js'
import { Manto } from './neve-manto.js'
import { Scarpa, caratteri, flessione, prendiFoglio, segueNeve } from './attrezzatura.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180, v0 = V(), q0 = new THREE.Quaternion(), DRITTO = V(0, 1, -0.2).normalize()
export const PASSO = 0.275, INDIETRO = 0.014 // dove stanno i piedi, dal centro; e di quanto il piede sta verso i talloni, così sporgono uguali punta e tacco
/** Gradi degli attacchi: davanti +15, dietro −9 (a papera), come chi va anche in switch. */
export const ATTACCHI = [15, -9]
const FORME = new Map(), una = (k, f) => { if (!FORME.has(k)) FORME.set(k, f()); return FORME.get(k) }

/** Tutto quello che serve per scendere in tavola, da attaccare a uno Sciatore. Costruito una volta sola, alla prima scelta. */
export class Tavola {
  constructor(tu) {
    this.tu = tu; tu.tavola3d = this; const g = this.gruppo = new THREE.Group(), bianco = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); bianco.needsUpdate = true
    this.mat = materiaAttrezzi(bianco, { pezzo: 3 }); this.matsA = [0, 1].map((i) => materiaAttrezzi(bianco, { pezzo: 4, piede: i })); this.matsS = [0, 1].map((i) => materiaAttrezzi(bianco, { scritte: true, pezzo: 5, piede: i })); [this.matS] = this.matsS
    for (const m of [...this.matsA, ...this.matsS]) for (const k of ['uZone', 'uStatoN']) m.userData.U[k] = this.mat.userData.U[k]; const maglia = (q = this.mat) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), q); m.castShadow = m.receiveShadow = true; m.visible = false; m.userData.fatto = true; g.add(m); return m }
    this.lama = maglia(); this.lama.frustumCulled = false; this.lama.morphTargetInfluences = [0, 0, 0]; this.attacchi = this.matsA.map(maglia); this.manto = new Manto(this.lama, -1)
    this.scarponi = [0, 1].map((i) => new Scarpa(i ? 1 : -1, this.matsS[i], true))
    this.addosso = false; this.livello = tu.fine ?? 0; this.id = 't-cresta'; this.idS = 'm-duna'; this.misure(); caratteri.then(() => { this.pronta = true; this.monta() })
  }
  /** La forma scelta: F le misure, sopra la quota della suola, mezza e larga per la scia. */
  misure() { const F = this.F = formaTavola(this.id); this.dorso = F.alto * 1.025; this.sopra = this.dorso + SOTTOPIEDE; this.mezza = (F.avanti + F.dietro) / 2; this.larga = F.larghi[1] / 2 }
  veste({ tavola, morbidi } = {}) { if ((!tavola || tavola === this.id) && (!morbidi || morbidi === this.idS)) return; if (TAVOLE[tavola]) this.id = tavola; if (morbidi) this.idS = morbidi; this.misure(); this.monta() }
  dettaglio(livello) { if (livello !== this.livello) { this.livello = livello; this.monta() } }
  monta() {
    if (!this.pronta) return; const { id, idS, livello: l } = this, k = `${id},${l}`, D = TAVOLE[id]
    if (this.quale !== k) {
      this.quale = k; this.foglio = prendiFoglio(id, l, this.foglio); for (const m of [this.mat, ...this.matsA]) m.map = this.foglio.t; this.manto.forma(k, this.F, true); const L = this.lama, m = [...L.morphTargetInfluences]; L.geometry = una(k, () => geometriaAttrezzo(id, l)); L.updateMorphTargets(); L.morphTargetInfluences.splice(0, 3, ...m); L.visible = true
      this.attacchi.forEach((a, i) => { const s = i ? 1 : -1; const m = a.morphTargetInfluences?.slice(); a.geometry = una(`${s},${k}`, () => attaccoTavola(s, l, D.c1, D.c2, this.F.alto < 0.01)); a.updateMorphTargets(); if (m) a.morphTargetInfluences.splice(0, 3, ...m); a.visible = true })
    }
    for (const s of this.scarponi) {
      s.forma(idS, l)
      s.maglia.geometry = gambaleAllacciato(s.maglia.geometry)
    }
    for (const m of this.matsS) m.userData.U.uScritte.value = foglioScarpone(idS)
  }
  /** Mette la tavola ai piedi (o rimette gli sci). */
  metti(si) {
    if (si === this.addosso) return; this.addosso = si; const tu = this.tu
    if (!si) liberaOrlo(tu.atleta)
    if (si) { tu.gruppo.add(this.gruppo); tu.piedi.forEach((p, i) => p.add(this.scarponi[i])) } else { tu.gruppo.remove(this.gruppo); tu.piedi.forEach((p, i) => p.remove(this.scarponi[i])) }
    for (const p of tu.piedi) for (const o of p.children) if (!this.scarponi.includes(o)) o.visible = !si // sci, attacchi e scarponi rigidi restano lì, spenti
    for (const b of tu.bastoni) b.visible = !si
    if (tu.fine !== undefined) tu.dettaglio(tu.fine)
  }

  /** Dopo la posa: la tavola sotto i piedi, gli attacchi girati per chi la usa, il gambale sulla tibia. */
  segui(T) {
    const g = this.gruppo, F = this.F, m = this.lama.morphTargetInfluences, gira = this.gira = !!T.rovescia; g.position.copy(T.centro); g.quaternion.copy(T.q); this.lama.rotation.y = gira ? Math.PI : 0 // il disegno resta fermo sulla tavola quando si va in switch
    const G = gira ? { ...F, larghi: [...F.larghi].reverse(), tocca: [F.tocca[1], F.tocca[0]], avanti: F.dietro, dietro: F.avanti } : F, w = this.piega = flessione(G, T.curva ?? 0, T.galla ?? 0, T.scarico ?? 0, [0.13, 0.012]); if (gira) w.reverse(); w[gira ? 1 : 0] += 1.6 * (T.carica ?? 0)
    if (T.punta) w[gira ? 1 : 0] += 1.6 * T.punta // il nollie carica la punta
    m[0] = w[0]; m[1] = w[1]; m[2] = gira ? 0 : T.carica ?? 0
    { const N = this.tu.attrezzi?.nevi; if (N) { perScheda(N, this.mat.userData.U); this.manto.passo(N, this.livello < 2) } } // la neve è una sola: attrezzatura.js
    for (const i of [0, 1]) { this.attacchi[i].position.set(INDIETRO * Math.sin(T.gira[i]), this.dorso, T.z[i] + INDIETRO * Math.cos(T.gira[i])); if (this.attacchi[i].morphTargetInfluences) apriFasce(this.attacchi[i].morphTargetInfluences, T.aperti?.[i] ?? 0); this.attacchi[i].rotation.set(0, T.gira[i], 0) }
    const A = this.tu.atleta; let pieghe = 0
    for (const i of [0, 1]) { // il gambale morbido segue la tibia, e la caviglia fa le grinze
      const P = this.tu.piedi[i], s = this.scarponi[i].gamba, a = A ? A.gambe[i].caviglia : this.tu.punti.cav[i], k = A ? A.gambe[i].ginocchio : this.tu.punti.ginocchia[i]
      q0.copy(P.quaternion).invert(); v0.copy(k).sub(a).applyQuaternion(q0).normalize().lerp(DRITTO, 0.12).normalize()
      piegaGambale(s, v0, CAVIGLIA_TAVOLA)
      if (this.addosso) appoggiaOrlo(A,i,P,this.scarponi[i])
      pieghe += limita(Math.atan2(-v0.z, v0.y) / 0.6, 0, 1) / 2
    }
    for (const m of this.matsS) m.userData.U.uPieghe.value = 0.12 + 0.88 * pieghe
  }
  /** Le gobbe sotto punta e coda. */
  terreno(mondo, vale) { if (this.piega) segueNeve(this.gruppo, this.F, this.piega, this.lama.morphTargetInfluences, mondo, vale, this.gira) }
}
/** Il verso del piede sulla tavola: la punta guarda dove dice l'angolo dell'attacco. `F` +1 petto a destra, −1 a sinistra; davanti = piede avanti. */
export const giroPiede = (F, davanti) => -F * (90 - ATTACCHI[davanti ? 0 : 1]) * R
