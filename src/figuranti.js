// Chi si muove attorno a una stazione: la fila che avanza e sale quando arriva la seggiola, chi in cima si alza e scivola via,
// chi entra ed esce dalle cabine con la porta aperta, e l'addetto che va avanti e indietro. Sono le stesse persone che poi
// si vedono sedute, quindi il passaggio dal nastro al sedile non salta. Tutto è funzione del tempo del convoglio: niente stato.
import * as THREE from 'three'
import { materialeGente, gruppoDiGente, CAMMINATORI, PASSO } from './folla.js'
import { occupati, seduto, sciAiPiedi } from './veicoli.js'
import { MISURE } from './misure.js'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), SU = new THREE.Vector3(0, 1, 0)
const NASTRO = 1.05, RIGA = 1.7, RIGHE = 3 // velocità del nastro, distanza fra le file, quante file oltre a chi è sul nastro
const CANCELLO = { 'Malga Calice': 7.9, Blosegg: 2.4 } // dove aspetta la prima fila (z di stazione)

export class Figuranti {
  constructor(imp, gruppo, F, ferro) {
    this.imp = imp; this.cabine = imp.tipo === 'cabinovia'; this.gruppo = new THREE.Group(); gruppo.add(this.gruppo); this.n = 0
    const metti = (g, m, q) => { const o = new THREE.InstancedMesh(g, m, q); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; this.gruppo.add(o); return o }
    if (!this.cabine) {
      this.posti = occupati(imp.posti)
      const m = Math.ceil(this.posti.length / 2); this.meta = [this.posti.slice(0, m), this.posti.slice(m)].filter((q) => q.length) // due mezze file: una maglia e un disegno ciascuna
      this.gente = this.meta.map((q) => metti(gruppoDiGente(F, q.map((i) => ({ posa: 'coda', giacca: i * 7 + imp.posti, x: seduto(imp.posti, i) * 1.03, y: 0, z: 0.12 * Math.sin(i * 2.3) }))), materialeGente, 10)); this.sci = this.meta.map((q) => metti(sciAiPiedi(q.map((i) => [seduto(imp.posti, i) * 1.03, 0.12 * Math.sin(i * 2.3)])), ferro, 10))
    } else this.gente = []
    this.piedi = [] // chi cammina davvero: maglie coi fotogrammi del passo
    const cammina = (v) => { const o = new THREE.Mesh(F.camminatore(v, 1), materialeGente); o.visible = false; o.castShadow = o.receiveShadow = true; o.updateMorphTargets(); this.gruppo.add(o); return o }
    if (this.cabine) this.piedi = Array.from({ length: 8 }, (_, i) => cammina([0, 2, 1, 0][i % 4] % CAMMINATORI.length))
    this.addetto = cammina(imp.nome.length % 2 ? 1 : 3)
  }

  /** Coordinate di stazione → mondo. */
  base(capo) {
    const i = this.imp, valle = capo === 'valle', q = valle ? 0 : i.L, [x, z] = i.punto(q), a = i.giro(q) + (valle ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a)
    return (u, v, su = 0) => { const X = x + u * c + v * s, Z = z - u * s + v * c; return [X, i.suolo(X, Z) + su, Z, a] }
  }
  passo(o, [x, y, z, a], giro, strada, fermo) { // strada: metri fatti a piedi, così il piede a terra non scivola
    o.visible = true; o.position.set(x, y, z); o.rotation.y = a + giro
    const w = o.morphTargetInfluences, k = ((strada / PASSO) % 1 + 1) % 1 * 6, i = Math.floor(k), f = k - i; w.fill(0)
    for (const [j, p] of [[i, 1 - f], [(i + 1) % 6, f]]) if (j) w[j - 1] += p * (1 - fermo)
    w[5] = fermo
  }
  nascondi() { if (this.n === 0) return; this.n = 0; for (const o of [...this.gente, ...(this.sci ?? [])]) { o.count = 0; o.visible = false } for (const o of this.piedi) o.visible = false; this.addetto.visible = false }

  /** `t` è il tempo del convoglio, `ora` quello vero; (x, z) chi guarda; tuo: ci sei seduto tu. */
  muovi(x, z, t, ora) {
    const i = this.imp, dv = Math.hypot(x - i.valle0[0], z - i.valle0[1]), dm = Math.hypot(x - i.monte0[0], z - i.monte0[1]), capo = dv < dm ? 'valle' : 'monte'
    if (Math.min(dv, dm) > MISURE.figuranti) return this.nascondi()
    this.n = 1; const W = this.base(capo), K = i.corsa
    // l'addetto: fa tre passi, si ferma a guardare la linea, torna
    let [ax, az] = capo === 'valle' ? (this.cabine ? [-5.6, -2] : [-4.9, -0.6]) : (this.cabine ? [5.4, -3] : [5.3, 0.4]); const giro = 14, arrivi = capo === 'monte' && ((i.mia && i.mia.s > i.L - 9 ? (this.ospite = ora) : this.ospite ?? -99) > ora - 9), u = arrivi ? 0 : (ora % giro) / giro, va = smooth(0.08, 0.3, u) - smooth(0.58, 0.8, u), strada = va * 3.2, mosso = (u > 0.08 && u < 0.3) || (u > 0.58 && u < 0.8)
    const guarda = capo === 'valle' ? 1.15 : -1.15, dritto = u < 0.44 ? 0 : Math.PI, k = mosso ? 1 : 0, svolta = smooth(0.02, 0.08, u) * (1 - smooth(0.3, 0.36, u)) + smooth(0.52, 0.58, u) * (1 - smooth(0.8, 0.86, u))
    if (arrivi) { if (this.cabine) ax = 8.4, az = -6; else ax = 5.8, az = -5.2 } // arrivi tu: ti lascia passare
    this.passo(this.addetto, W(ax, az + strada, 0.02), guarda * (1 - svolta) + (dritto || 0) * svolta, strada, 1 - k * svolta)
    if (this.cabine) return this.conCabine(W, K, t, capo)
    const conta = this.gente.map(() => 0)
    const metti = (j, p, yaw, inclina = 0) => {
      const o = this.gente[j]; if (conta[j] >= 10) return
      Q.setFromAxisAngle(SU, yaw); if (inclina) Q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), inclina)); M.compose(P.set(...p), Q, S); this.sci[j].setMatrixAt(conta[j], M); o.setMatrixAt(conta[j]++, M)
    }
    const sale = K.da < 0.5 ? 0.5 - K.da : 0, scende = i.L - 0.5 - K.da // strada fatta quando ci si siede e quando ci si alza
    const tSale = K.quando(sale), tScende = K.quando(scende), zC = CANCELLO[i.nome] ?? 9.9, fila = (zC + 0.5) / NASTRO
    const mio = i.mia ? K.quando(Math.max(0, i.mia.s - K.da)) : -1 // sulla tua seggiola ci sei solo tu: chi occupava quel posto non c'è
    for (let n = 0; n < K.n; n++) {
      if (n % 3 === 0) continue // le seggiole che vanno su vuote
      const q = ((t + n * K.ogni) % K.T + K.T) % K.T
      if (mio >= 0 && Math.abs(((q - mio) % K.T + K.T * 1.5) % K.T - K.T / 2) < K.ogni * 0.7) continue
      if (capo === 'valle') {
        const tau = ((tSale - q) % K.T + K.T) % K.T; if (tau > fila + K.ogni * RIGHE) continue
        const r = Math.max(0, (tau - fila) / K.ogni), b = Math.floor(r), zq = tau < fila ? -0.5 + tau * NASTRO : zC + RIGA * (b + smooth(0.72, 1, r - b))
        this.meta.forEach((p, j) => { const w = W(-2.5, zq + (tau < fila ? 0 : 0.14 * Math.sin(n * 3.1 + j * 2.3)), 0.03); if (zq < 7.6 && zq > 0) w[1] += 0.09; metti(j, w, w[3] + Math.PI + 0.02 * Math.sin(n + j * 1.7)) })
      } else {
        const tau = q - tScende; if (tau < 0 || tau > 9) continue
        // ci si alza, la rampa dà la spinta, e ci si apre a ventaglio
        const d = tau * 1.5 + 0.24 * tau * tau, verso = n % 2 ? 1 : -1
        this.meta.forEach((p, j) => { const l = this.meta.length < 2 ? 0 : j ? 1 : -1, D = d * (1 - 0.07 * ((j + n) % 2)), apre = smooth(3, 22, D), X = 2.5 + l * apre * 1.1 + verso * apre * 3.2, w = W(X, -0.5 + D, 0.03), sotto = W(X, 0.4 + D); metti(j, w, w[3] + verso * apre * 0.22 + l * 0.03, Math.atan((w[1] - 0.03 - sotto[1]) / 0.9)) })
      }
    }
    this.gente.forEach((o, j) => { o.count = conta[j]; o.visible = conta[j] > 0; o.instanceMatrix.needsUpdate = true }); this.sci.forEach((o, j) => { o.count = conta[j]; o.visible = conta[j] > 0; o.instanceMatrix.needsUpdate = true })
  }

  /** Cabinovia: quattro per volta, entrano mentre la cabina passa piano lungo il marciapiede. */
  conCabine(W, K, t, capo) {
    let n = 0; const i = this.imp, valle = capo === 'valle', lato = valle ? -1 : 1, su = 0.14
    for (let c = 0; c < K.n && n < this.piedi.length; c++) {
      if (c % 4 === 1) continue
      const q = ((t + c * K.ogni) % K.T + K.T) % K.T
      for (let j = 0; j < 4 && n < this.piedi.length; j++) {
        const s0 = valle ? -2.6 + j * 0.75 : i.L - 1.6 + j * 0.8, tq = K.quando(s0 - K.da) // quando la porta gli passa davanti
        if (valle) {
          const tau = ((tq - q) % K.T + K.T) % K.T; if (tau > K.ogni * 2) continue
          const entra = 1 - smooth(0, 1.5, tau), r = Math.max(0, tau / K.ogni - 0.3), fila = r * 3.6, z = -s0 + 1.35 * (1 - entra) + Math.min(fila, 3.6 * 1.7), x = lato * (2.5 + 0.55 + 1.35 * (1 - entra) + 0.25 * (j % 2) * (1 - entra)), va = tau < 1.5 || r > 0
          this.passo(this.piedi[n++], W(x, z, su), Math.PI - lato * 1.1 * entra * (1 - entra) * 4 * -1, fila + entra * 1.6, va ? 0 : 1)
        } else {
          const tau = q - tq; if (tau < 0 || tau > 11) continue
          const esce = smooth(0, 1.6, tau), d = Math.max(0, tau - 1.1) * 1.15
          this.passo(this.piedi[n++], W(lato * (3.05 + 1.5 * esce + 0.05 * d), 1.6 - j * 0.8 + 0.8 * esce + d, su), lato * 1.4 * (1 - smooth(1, 2.2, tau)), esce * 1.5 + d, 0)
        }
      }
    }
    for (let k = n; k < this.piedi.length; k++) this.piedi[k].visible = false
  }
}
