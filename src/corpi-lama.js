// La gente col corpo vero sulla lama del gatto: chi viene preso piano da davanti ci casca dentro, sale con lei, si dimena e rotola giù quando la si inclina.
// Vale per chi scia e per chi sta sulle terrazze. Il corpo è quello coi muscoli di lotta.js: qui gli si dà solo il pavimento che si muove, cioè l'acciaio.
// Bambini, allievi e maestri mai: `protetto` si ricontrolla qui. Nessuno si fa male.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { protetto } from './armi.js'
import { dice } from './gente-pista.js'
import { LAMA } from './gatti.js'
import { vivo } from './vivo.js'

export const RETTO = { resta: 14, sponda: 0.14, bordo: 0.85, sede: 0.3, dentro: 0.28, cresta: 0.85, tira: 2.4 } // secondi che ci sta prima di buttarsi giù, neve pigiata sul coltello: quanto è alta e quanto sporge (m), dove siede a lama bassa, dove siede sul carico alzato, quanto più avanti sta sul mucchio che si spinge, m/s con cui ci scivola
const LIBERO = [], N = 14, PASSO = 1 / 120, FETTE = 9, A0 = -0.54, A1 = 0.96, tra = (a, b) => a + Math.random() * (b - a), W0 = new THREE.Matrix4().makeTranslation(-LAMA.perno[0], -LAMA.perno[1], -LAMA.perno[2])
const FRASI = ['Mettimi giù!', 'Ehi! Ma sei matto?', 'Aiuto, fermati!', 'Lass mich runter!', 'Fammi scendere subito!'], M = new THREE.Matrix4(), INV = new THREE.Matrix4(), V = new THREE.Vector3(), O = { x: 0, y: 0, z: 0 }

export class CorpiLama {
  constructor(G) { this.G = G; this.lista = []; this.prima = new THREE.Matrix4(); this.di = null; this.u = new Float32Array(FETTE); this.y = new Float32Array(FETTE); this.s = 0; this.c = 1; this.x = this.z = this.pende = 0; this.vale = false }
  /** Uno davanti al coltello. tipo: 'gente' (in pista) o 'festa' (al rifugio). Vero se la lama se lo prende. */
  prendi(tipo, n, ux, uz, v, S) {
    if (protetto(n) || n.bambino) return false; const I = this.G.investe, B = I?.corpo(tipo, n, S); if (!B || B.g?.nome === 'banco') return false /* chi serve al banco è legato al suo posto (oste.js) */; if (B.lama) return true
    I.lancia(B, ux, uz, (h) => [(h < 0.45 ? 1 : -0.35) + tra(-0.1, 0.1) /* velocità rispetto alla lama: a portarlo avanti ci pensa passo() */, h < 0.45 ? 0.4 : 0, tra(-0.15, 0.15)], 'seduto') // l'acciaio gli porta via le gambe: si siede nella lama
    const c = B.c, sotto = c.suolo, q = { B, n, tipo, sotto, orme: new Float32Array(N * 3), t: 0, parla: tra(0.6, 1.6) }; c.suolo = (x, z) => Math.max(sotto(x, z), this.pavimento(B, x, z)); q.ostacoli = B.ostacoli; B.ostacoli = LIBERO; const A = B.R.A; if (A?.ostacoli) { q.A = A; A.ostacoli = LIBERO } // tavoli e staccionate stanno fermi al loro posto: sulla lama non lo trattengono
    B.lama = true; this.lista.push(q); return true
  }
  /** Quanto è alto l'acciaio (o la neve sul coltello) in un punto, nelle coordinate di quel corpo. */
  pavimento(B, x, z) {
    if (!this.vale) return -1e9; O.x = x; O.y = 0; O.z = z; B.fuori(O); const X = O.x, Z = O.z, dx = X - this.x, dz = Z - this.z, u = dx * this.s - dz * this.c, l = dx * this.c + dz * this.s, U = this.u, Y = this.y
    if (Math.abs(l) > LAMA.mezza + 0.15 || u > U[0] + RETTO.bordo || u < U[FETTE - 1] - 0.5) return -1e9; let y = Y[FETTE - 1]; for (let i = 1; i < FETTE; i++) if (u >= U[i]) { const k = limita((u - U[i]) / Math.max(1e-3, U[i - 1] - U[i]), 0, 1); y = Y[i] + (Y[i - 1] - Y[i]) * k; break }
    if (u > U[0] - 0.4) y = Math.max(y, Y[0] + RETTO.sponda + Math.max(0, u - U[0]) * this.pende); return B.dentro(X, y, Z, O).y
  }
  /** Il profilo della lama adesso, dal coltello in su: quanto avanti e quanto alto. */
  leggi(f) { const e = M.elements; this.pende = limita(e[9] / Math.max(0.2, Math.hypot(e[8], e[10])), 0, 0.9); /* inclinata all'indietro, il bordo sale e trattiene */ this.s = Math.sin(f.rotta); this.c = Math.cos(f.rotta); this.x = f.x; this.z = f.z; let max = 1e9; for (let i = 0; i < FETTE; i++) { const a = A0 + (A1 - A0) * i / (FETTE - 1); V.set(0, Math.sin(a) * 0.78 + 0.42, LAMA.z - Math.cos(a) * 0.44 + 0.34).applyMatrix4(M); max = this.u[i] = Math.min(max - 1e-4, (V.x - f.x) * this.s - (V.z - f.z) * this.c); this.y[i] = V.y } }
  /** Dopo che la gente si è mossa. lama: gatto.js. */
  passo(dt, S, lama) {
    const q = lama.di, f = q?.f; if (!f) { while (this.lista.length) this.lascia(0, null); return } q.visto.pala.updateWorldMatrix(true, false); M.multiplyMatrices(q.visto.pala.matrixWorld, W0); if (this.di !== q) { this.di = q; this.prima.copy(M) }
    INV.copy(this.prima).invert(); this.leggi(f); this.vale = lama.b > 0.12; const sede = lama.b > 0.3 ? RETTO.dentro : RETTO.sede + RETTO.cresta * limita((lama.carico - 0.8) / 2.5, 0, 1) /* spingendo sta in cima al mucchio, non sepolto dietro */
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const e = this.lista[i], { B } = e, A = B.R.A; e.t += dt; if (B.morto || !B.R.giu || !A) { this.sfila(i); continue }
      if (q.perso || lama.apre > 0.35 || e.t > RETTO.resta || (lama.b < 0.2 && Math.abs(f.v) < 0.4 && e.t > 2.5)) { this.lascia(i, f, e.t > RETTO.resta ? 0.5 : lama.b < 0.2 ? 2.6 : 1.3); continue }
      // viaggia con l'acciaio: ogni punto si sposta come si sposta la lama, poi scivola verso il fondo
      let cx = 0, cz = 0; for (let k = 0; k < 6; k++) { this.fuori(B, A.p, k * 3); V.applyMatrix4(INV); cx += V.x / 6; cz += V.z / 6 }
      if (cz > LAMA.z + 1.7 || cz < LAMA.z - 1.6) { this.lascia(i, f, 0); continue } // rotolato fuori: non viaggia più con la lama
      const frena = 1 - Math.exp(-dt * 5), giu = limita(LAMA.z + sede + Math.max(0, Math.abs(cx) - 1.5) * 0.45 /* le ali vengono avanti */ - cz, -RETTO.tira * dt, RETTO.tira * dt), lato = limita(limita(cx, -LAMA.mezza + 0.8, LAMA.mezza - 0.8) - cx, -RETTO.tira * dt, RETTO.tira * dt)
      for (let k = 0; k < N; k++) for (const P of [A.p, A.o]) { this.fuori(B, P, k * 3); V.applyMatrix4(INV); V.x += lato; V.z += giu; if (P === A.p) { e.orme[k * 3] = V.x; e.orme[k * 3 + 1] = V.y; e.orme[k * 3 + 2] = V.z } V.applyMatrix4(M); B.dentro(V.x, V.y, V.z, O); P[k * 3] = O.x; P[k * 3 + 1] = O.y; P[k * 3 + 2] = O.z }
      for (let k = 0; k < N * 3; k += 3) { A.o[k] += (A.p[k] - A.o[k]) * frena; A.o[k + 2] += (A.p[k + 2] - A.o[k + 2]) * frena } // sulla neve pigiata non si scivola lontano
      A.dorme = false; A.fermo = 0; if (!B.grave) B.R.resta = Math.max(B.R.resta, B.R.f + 5, 5); B.spinto = 0.3
      if (!B.R.morto) for (let k = 6; k < N; k++) if (Math.random() < dt * 5) { A.o[k * 3 + 1] -= tra(0.4, 1.5) * PASSO; A.o[k * 3] -= tra(-1, 1) * PASSO; A.o[k * 3 + 2] -= tra(-1, 1) * PASSO } // braccia e gambe non stanno ferme
      if ((e.parla -= dt) < 0 && !B.R.morto) { e.parla = tra(3, 5); const t = FRASI[Math.random() * FRASI.length | 0]; if (e.tipo === 'gente') dice(e.n, t, 2.2, 1.2); else this.G.M.persone?.dice?.(e.n, t) }
    }
    this.prima.copy(M)
  }
  fuori(B, P, j) { O.x = P[j]; O.y = P[j + 1]; O.z = P[j + 2]; B.fuori(O); V.set(O.x, O.y, O.z) }
  sfila(i) { const [e] = this.lista.splice(i, 1); e.B.c.suolo = e.sotto; e.B.lama = false; e.B.ostacoli = e.ostacoli; if (e.A) e.A.ostacoli = e.ostacoli; return e }
  /** Giù: con la velocità del mezzo e una spinta in avanti. */
  lascia(i, f, via = 0) {
    const { B, n } = this.sfila(i), A = B.R.A; if (!A) return; if (f) { const s = Math.sin(f.rotta), c = Math.cos(f.rotta), w = B.verso(f.vx + s * via, f.vz - c * via); for (let k = 0; k < N; k++) { A.o[k * 3] = A.p[k * 3] - (w[0] + tra(-0.3, 0.3)) * PASSO; A.o[k * 3 + 1] = A.p[k * 3 + 1] - (via > 2 ? 1.1 * PASSO : 0) /* posata a terra, rotola fuori dalla neve della lama */; A.o[k * 3 + 2] = A.p[k * 3 + 2] - (w[1] + tra(-0.3, 0.3)) * PASSO } }
    A.dorme = false; if (!B.grave) B.R.resta = tra(1.2, 2.4); const p = B.punto('pancia', {}); vivo.manda('rovesciato', { n, x: p.x, z: p.z })
  }
}
