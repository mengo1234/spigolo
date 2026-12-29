// Il fuoco sulle case: attacca il legno, sale lungo le assi, passa alla stanza accanto, fa cadere le tavole bruciate e lascia il muro nero (arso.js).
// Le fiamme, il fumo e quanto durano li tiene src/danni.js, insieme a quelle dei mezzi: qui si decide dove attaccano e dove vanno.
import * as THREE from 'three'
import { STRATI } from './disegni-misure.js'
import { perLivello } from './qualita.js'
import { segna, pulisci, invecchia } from './arso.js'
import { vivo } from './vivo.js'

export const ROGO = { case: 7, tizzoni: 4, figli: 2 } // quanti fuochi sulle case, quanti pezzi accesi in volo, in quanti posti passa ognuno
perLivello(ROGO, { leggera: { case: 3, tizzoni: 2, figli: 1 }, media: { case: 5, tizzoni: 3 }, ultra: { case: 10, tizzoni: 7, figli: 3 } })
const LEGNOSI = new Set([STRATI.legno, STRATI.trave, STRATI.testa, STRATI.scandole, STRATI.tinta]), tra = (a, b) => a + (b - a) * Math.random(), V = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0)
export const brucia = (strato) => LEGNOSI.has(strato)

export class Rogo {
  constructor(brecce) { this.B = brecce; this.t = 0; this.conti = { accesi: 0, passati: 0, crolli: 0 } }
  get danni() { return this.B.M.mezzi?.danni ?? null }
  mie() { return this.danni?.fuochi.filter((f) => f.casa) ?? [] }
  /** Un fuoco su una superficie: p e n nel mondo. Torna il fuoco, o null se lì non può. */
  accendi(E, p, n, { forza = 0.12, r = 0.34, dura = tra(26, 42), da = 0 } = {}) {
    const D = this.danni, L = this.mie(); if (!D || L.length >= ROGO.case || L.some((f) => Math.hypot(f.x - p.x, f.y - p.y, f.z - p.z) < 0.75)) return null
    const giu = Math.abs(n.y) > 0.75, f = { casa: E, n: n.clone(), t: 0, dura, forza, r: giu ? r * 1.5 : r, x: p.x + n.x * 0.16, y: p.y + n.y * 0.05 - (giu ? 0 : 0.25), z: p.z + n.z * 0.16, alto: giu ? 0.5 : 0.95, lungo: giu ? r * 1.5 : 0.75, giro: Math.atan2(n.z, n.x), sale: tra(3, 6), figli: 0, da }
    f.segno = segna(p.x, p.y + 0.35, p.z, 0.9, 0.05, E); D.fuochi.push(f); this.conti.accesi++; vivo.manda('fuoco', { x: f.x, z: f.z }); return f
  }
  /** Un'asse accesa che vola: la fiamma le sta addosso finché dura. */
  tizzone(q) { const D = this.danni; if (!D || D.fuochi.filter((f) => f.s).length >= ROGO.tizzoni) return; const [x, y, z] = q.c.p; D.fuochi.push({ s: q, t: 0, dura: tra(7, 13), forza: 0.7, r: 0.13, alto: 0.12, x, y, z }) }
  /** Un fuoco vicino (un mezzo, un cartello) arriva alla parete di legno. */
  contagia(f) { const c = V.set(f.x, f.y + 0.8, f.z).clone(); for (const E of this.B.vicini(f.x, f.z, 2.2)) { const s = this.cerca(E, c, 2 + f.r); if (s) return this.accendi(E, s.p, s.n) } return null }
  /** Il legno più vicino a un punto del mondo. */
  cerca(E, c, r) {
    const l = c.clone().applyMatrix4(E.inv.copy(E.R.matrixWorld).invert()), s = this.B.superfici(E, l, r).find((q) => brucia(q.strato)); if (!s) return null
    return { s, p: s.p.clone().applyMatrix4(E.R.matrixWorld), n: s.n.clone().transformDirection(E.R.matrixWorld) }
  }
  /** Chiamato da danni.js per ogni fuoco di una casa, a ogni fotogramma. */
  avanza(f, dt, ora) {
    const u = f.t / f.dura, q = f.segno; if (u > 0.72) f.forza *= Math.max(0, 1 - dt * 0.35)
    if (q && !q.via) { q.k = Math.min(1, q.k + dt * 0.055 * f.forza); q.r = Math.min(2.1, q.r + dt * 0.05 * f.forza); q.fuoco = f.forza * (0.8 + 0.13 * Math.sin(ora * 13 + f.x) + 0.1 * Math.sin(ora * 23.7 + f.z)) }
    if ((f.sale -= dt) < 0) { f.sale = tra(2.6, 5); if (f.forza > 0.5 && f.figli < ROGO.figli && u < 0.8) this.passa(f) }
    if (!f.caduto && u > 0.5 && f.forza > 0.35) { f.caduto = true; if (Math.random() < 0.6) this.cede(f) }
  }
  /** Sale: prova un metro più su, un po' di lato. Il calcolo della parete vicina costa poco e si fa uno ogni tanto. */
  passa(f) {
    if (!f.casa.R.parent || f.casa.buttato) return; const piano = Math.abs(f.n.y) > 0.75, t = piano ? new THREE.Vector3(tra(-1, 1), 0, tra(-1, 1)).normalize() : f.n.clone().cross(SU).normalize()
    const c = new THREE.Vector3(f.x, f.y + 0.25, f.z).addScaledVector(t, tra(-1.1, 1.1)).addScaledVector(SU, piano ? 0.2 : tra(0.75, 1.5)).addScaledVector(f.n, 0.2), s = this.cerca(f.casa, c, 0.9)
    if (s && this.accendi(f.casa, s.p, s.n, { dura: f.dura * tra(0.7, 1), da: f.da + 1 })) { f.figli++; this.conti.passati++ }
  }
  /** Le assi bruciate non tengono più: cadono giù, ancora accese. */
  cede(f) {
    const E = f.casa, s = this.cerca(E, V.set(f.x, f.y + 0.4, f.z).clone(), 0.8); if (!s || this.B.quante(E) >= this.B.tante) return
    const n = s.n, F = this.B.apri(E, s.s, s.s.p.clone(), tra(0.42, 0.62), () => [n.x * tra(0.3, 1.1) + tra(-0.3, 0.3), tra(-0.2, 0.5), n.z * tra(0.3, 1.1) + tra(-0.3, 0.3)], { arso: 0.85 }); if (F) { this.conti.crolli++; this.B.rumore(F.D, f.x, f.y, f.z, 0.25); for (const q of F.volati.slice(0, 2)) this.tizzone(q); const D = this.danni; D?.faville?.(f.x, f.y + 0.4, f.z, 22) }
  }
  passo(dt) {
    this.t += dt; invecchia(dt); const L = this.mie(); this.vivi ??= new Set(); for (const q of this.vivi) if (!L.some((f) => f.segno === q)) { q.fuoco = Math.max(0, q.fuoco - dt * 0.12); if (!q.fuoco) this.vivi.delete(q) } // spento: le braci durano ancora un po'
    for (const f of L) if (f.segno) this.vivi.add(f.segno)
  }
  via(E = null) { const D = this.danni; if (D) for (let i = D.fuochi.length - 1; i >= 0; i--) if (D.fuochi[i].casa && (!E || D.fuochi[i].casa === E)) D.fuochi.splice(i, 1); pulisci(E) }
}
