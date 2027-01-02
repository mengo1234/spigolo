// La vita nel mondo aperto vista da chi va in tavola: stanchezza e merende sul corpo messo di fianco, e la tavola slacciata quando ci si
// ferma al banco (in piedi nella neve) o si crolla (abbandonata lì vicino). Il disegno resta quello di tavola-posa.js.
import * as THREE from 'three'
import { BRACCIA } from './sciatore.js'
import { PASSO, giroPiede } from './tavola-3d.js'

const R = Math.PI / 180, NOMI = ['a', 'su', 'fr'], COPPIE = ['m', 'g', 'gi', 'p'], V = new THREE.Vector3(), DRITTO = new THREE.Quaternion()
const tra = (a, b, k) => a + (b - a) * k, sfuma = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
/** Dove riposa la tavola: centro e assetto [beccheggio, giro]. Al banco è piantata di coda e si appoggia al legno. */
const RIPOSO = { banco: { c: [1.12, 0.74, 0.02], g: [78, -8] }, neve: { c: [-0.86, 0.03, 0.12], g: [0, 34] } }
const mira = new THREE.Quaternion(), euler = new THREE.Euler()

/** Prima di disegnare chi va in tavola: aggiunge stanchezza e merenda. Le braccia pensate per chi guarda avanti si girano col petto. */
export function stancaTavola(d, p, P, dt) {
  if (!d.ritocca) return p
  d.avantiPetto = [P.F * Math.cos(P.apre * R), -Math.sin(P.apre * R)]; const prima = p.braccia, q = d.ritocca(p, dt); d.avantiPetto = null; if (q.caduto || d.caduta || d.trick) return q.caduto ? q : p
  const [wS, wD] = d.pesoBraccia ?? [0, 0]; if (wS + wD < 0.004 || q.braccia === prima) return q
  const a = P.apre * R, fx = P.F * Math.cos(a), fz = -Math.sin(a), B = {}
  for (const l of ['S', 'D']) for (const n of ['sopra', 'sotto']) { // avanti = dove guarda il petto
    const v = q.braccia[n + l], o = prima[n + l], w = l === 'S' ? wS : wD, r = [-v[0] * fz + v[2] * fx, v[1], -(v[0] * fx + v[2] * fz)]
    B[n + l] = P.suoi ? r : [0, 1, 2].map((i) => tra(o[i], r[i], w))
  }
  q.braccia = B; q.mischia = P.suoi ? d.pesoBraccia : p.mischia ? [Math.max(p.mischia[0], wS), Math.max(p.mischia[1], wD)] : null; return q // un altro gesto che tiene le braccia per poco non toglie la mano dallo zaino
}
/** Le braccia sono quelle di serie (levette) o le tue? */
export const diSerie = (B) => !B || Object.keys(BRACCIA).every((k) => BRACCIA[k].every((v, i) => Math.abs(v - B[k][i]) < 1e-3))

/** Il corpo slacciato dalla tavola: da com'eri a come vuole la scena, e la tavola per conto suo. */
export function riposaTavola(P, p, d) {
  const C = p.caduto, tu = P.tu, k = C.k, dove = RIPOSO[C.dove ?? 'neve'], g = P.T.gruppo, O = (P.sosta ??= {}); P.T.metti(true)
  if (!O.dentro) { O.dentro = true; O.c = g.position.clone(); O.q = g.quaternion.clone(); O.C = P.C ? structuredClone({ ...Object.fromEntries([...NOMI, ...COPPIE, 'te'].map((n) => [n, P.C[n]])) }) : null; O.fissi = P.C?.fissi?.map((q) => q.clone()); O.o = { ...C } }
  const o = Object.assign(O.o, C); o.k = 1; o.fissi = undefined
  if (k < 1 && O.C) { // ci si slaccia: i piedi si raddrizzano, il corpo segue
    const s = sfuma(k); for (const n of [...NOMI, 'te']) o[n] = C[n].map((v, i) => tra(O.C[n][i], v, s)); for (const n of COPPIE) o[n] = C[n].map((v, j) => v.map((x, i) => tra(O.C[n][j][i], x, s)))
    for (const j of [0, 1]) o.p[j][1] += 0.1 * Math.sin(Math.PI * s); o.fissi = O.fissi?.map((q) => q.clone().slerp(DRITTO, s))
  }
  tu.applica({ ...p, spigolo: 0, spazza: 0, apre: 0, raccolta: 0, presa: null, caduto: o })
  const s = sfuma(k), F = P.F, D = F > 0 ? 0 : 1; mira.setFromEuler(euler.set(dove.g[0] * R, dove.g[1] * R, 0, 'YXZ')); V.set(...dove.c); if (C.nascosta) V.y = -9
  P.o = { centro: V.clone().lerpVectors(O.c, V, s), q: O.q.clone().slerp(mira, s), z: [0, 1].map((i) => (i === D ? -PASSO : PASSO)), gira: [0, 1].map((i) => giroPiede(F, i === D)), rovescia: false, curva: 0, galla: 0, carica: 0 }
  if (k < 1) P.o.centro.y += 0.12 * Math.sin(Math.PI * s); P.T.segui(P.o); P.prima = null
}
/** Di nuovo in sella: la prossima sosta riparte da come sarai allora. */
export const inSella = (P) => { if (P.sosta) P.sosta.dentro = false }
