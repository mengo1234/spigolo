// Le due portiere del gatto si aprono davvero: la cabina è un pezzo solo, qui la si taglia lungo la fessura (anche i triangoli a cavallo) e ogni portiera gira sulla sua cerniera.
// Chiuse, si disegna la cabina intera di sempre e non costano niente; i pezzi tagliati si vedono solo mentre una è aperta. I materiali sono gli stessi, quindi niente da preparare.
import * as THREE from 'three'
import { PRIMO } from './primo-vertice.js'
import { PORTA } from './salita-gatto.js'

/** La fessura: dietro al montante c, davanti al montante b (inclinati), sopra i gradini, sotto il tetto. Ogni piano: nx·|x| + ny·y + nz·z ≥ d. */
export const PIANI = [[0, 1, 0, PORTA.soglia], [0, -1, 0, -PORTA.cima], [0, -0.012, 1, -0.090], [0, -0.082, -1, -0.803]]
const dentro = (y) => (y < 1.6 ? 0.87 : 0.87 - (y - 1.6) * 0.07) // più in là di così è portiera, più in qua è roba della cabina

/** Taglia una forma: { resto, s, d } con gli stessi attributi. Un passo alla volta. */
export function* taglia(g) {
  const nomi = Object.keys(g.attributes), A = nomi.map((n) => g.attributes[n]), S = A.map((a) => a.itemSize), larga = S.reduce((a, b) => a + b, 0), I = g.index.array, P = g.attributes.position, iG = nomi.indexOf('grana'), oG = iG < 0 ? -1 : S.slice(0, iG).reduce((a, b) => a + b, 0) + 2
  const oP = S.slice(0, nomi.indexOf('position')).reduce((a, b) => a + b, 0), nuovi = [], n0 = P.count, indici = { resto: [], s: [], d: [] }, leggi = (i) => { const v = new Float32Array(larga); let o = 0; A.forEach((a, j) => { for (let c = 0; c < S[j]; c++) v[o++] = a.getComponent(i, c) }); return v }
  const poligono = (L, Q, sostanza) => { const b = n0 + nuovi.length; for (const q of Q) { const v = q.slice(); if (oG >= 0) v[oG] = sostanza; nuovi.push(v) } for (let j = 1; j < Q.length - 1; j++) L.push(b, b + j, b + j + 1) }
  for (let t = 0; t < I.length; t += 3) {
    if (t % 9000 === 8997) yield; const a = I[t], b = I[t + 1], c = I[t + 2], x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3
    const y0 = Math.min(P.getY(a), P.getY(b), P.getY(c)), y1 = Math.max(P.getY(a), P.getY(b), P.getY(c)), z0 = Math.min(P.getZ(a), P.getZ(b), P.getZ(c)), z1 = Math.max(P.getZ(a), P.getZ(b), P.getZ(c))
    if (Math.abs(x) < dentro(y) || Math.abs(x) > 1.13 || y1 < PORTA.soglia || y0 > PORTA.cima || z1 < -0.08 || z0 > 0.70) { indici.resto.push(a, b, c); continue }
    const lato = x > 0 ? 's' : 'd'; let Q = [leggi(a), leggi(b), leggi(c)]; const sostanza = oG >= 0 ? Q[PRIMO ? 0 : 2][oG] : 0, fuori = [] // fra due sostanze decide un vertice solo: quale, lo dice primo-vertice.js
    for (const [, ny, nz, e] of PIANI) { const [i, o] = spezza(Q, (q) => q[oP + 1] * ny + q[oP + 2] * nz - e, larga); if (o) fuori.push(o); Q = i; if (!Q) break }
    if (!Q) { indici.resto.push(a, b, c); continue } if (!fuori.length) { indici[lato].push(a, b, c); continue }
    poligono(indici[lato], Q, sostanza); for (const o of fuori) poligono(indici.resto, o, sostanza)
  }
  yield; const n = n0 + nuovi.length, comuni = {}; let o = 0
  A.forEach((a, j) => { const v = new a.array.constructor(n * S[j]); v.set(a.array.subarray(0, n0 * S[j])); const q = new THREE.BufferAttribute(v, S[j], a.normalized); nuovi.forEach((r, i) => { for (let c = 0; c < S[j]; c++) q.setComponent(n0 + i, c, r[o + c]) }); o += S[j]; comuni[nomi[j]] = q }); yield
  const out = {}; for (const [k, L] of Object.entries(indici)) { const q = new THREE.BufferGeometry(); for (const m of nomi) q.setAttribute(m, comuni[m]); q.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(L) : new Uint32Array(L), 1)); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.4, 0), 3.8); out[k] = q } return out
}
function spezza(P, f, larga) {
  const s = P.map(f); if (s.every((v) => v >= -1e-6)) return [P, null]; if (s.every((v) => v <= 1e-6)) return [null, P]; const A = [], B = []
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = s[i], b = s[(i + 1) % P.length]; if (a >= 0) A.push(p); if (a <= 0) B.push(p); if (a * b < 0) { const t = a / (a - b), v = new Float32Array(larga); for (let j = 0; j < larga; j++) v[j] = p[j] + (q[j] - p[j]) * t; A.push(v); B.push(v) } }); return [A.length > 2 ? A : null, B.length > 2 ? B : null]
}

/** Lo spessore che si vede solo ad anta aperta: la soglia e lo stipite sulla cabina, il bordo sull'anta. */
function bordi(B, l, anta) {
  const e = anta ? 0.008 : -0.008, y = PORTA.soglia + e, z = (q, h) => (q ? 0.803 - 0.082 * h - e : -0.090 + 0.012 * h + e); B.con('#1b1e21', 'gomma', 0.1)
  B.scatola([0.13, 0.012, z(1, y) - z(0, y)], [l * 0.965, y, (z(0, y) + z(1, y)) / 2], null, 0.004); for (const q of [0, 1]) B.tubo([[l * 0.985, y, z(q, y)], [l * 0.985, 1.54, z(q, 1.54)], [l * 0.865, PORTA.cima - 0.02, z(q, PORTA.cima)]], anta ? 0.015 : 0.011, 7); if (anta) B.tubo([[l * 0.865, PORTA.cima - 0.02, z(0, PORTA.cima)], [l * 0.865, PORTA.cima - 0.02, z(1, PORTA.cima)]], 0.014, 7)
}

/** Da corpo e vetri di un modello: le forme intere e quelle tagliate. `Banco` è quello di banco.js. */
export function* portiere(corpo, vetri, Banco) {
  const c = yield* taglia(corpo), v = yield* taglia(vetri), orli = {}; for (const [n, l] of [['s', 1], ['d', -1]]) for (const anta of [true, false]) { const B = new Banco(1); bordi(B, l, anta); orli[n + (anta ? 'anta' : 'vano')] = B.forma(); yield } return { intere: { corpo, vetri }, corpo: c, vetri: v, orli }
}

const M = new THREE.Matrix4(), N = new THREE.Matrix4()
/** Le portiere di un gatto che si vede. corpo e vetri: le sue due maglie; i materiali si leggono da loro, così la neve e lo sporco sono gli stessi. */
export class Portiere {
  constructor(telaio, corpo, vetri, F) { Object.assign(this, { corpo, vetri, F, ang: { s: 0, d: 0 } }); this.ante = {}; for (const n of ['s', 'd']) { const g = this.ante[n] = new THREE.Group(); g.matrixAutoUpdate = false; g.visible = false; const a = this.maglia(F.corpo[n], corpo), b = this.maglia(F.vetri[n], vetri), c = this.maglia(F.orli[n + 'anta'], corpo), v = this.maglia(F.orli[n + 'vano'], corpo); g.add(a, b, c); v.visible = false; telaio.add(g, v); g.userData.pezzi = [a, b, c, v]; g.userData.vano = v } }
  maglia(g, da) { const o = new THREE.Mesh(g, da.material); o.castShadow = da.castShadow; o.receiveShadow = true; o.renderOrder = da.renderOrder; o.userData.senzaPiede = true; return o }
  /** quale: 's' o 'd' (sinistra: +x); ang in radianti da chiusa. */
  apri(quale, ang) {
    if (ang < 0.002) ang = 0; if (this.ang[quale] === ang) return; this.ang[quale] = ang; const g = this.ante[quale], l = quale === 's' ? 1 : -1; for (const n of ['s', 'd']) { const u = this.ante[n], via = this.ang.s + this.ang.d > 0; u.visible = via; u.userData.vano.visible = via; u.userData.pezzi.forEach((o, i) => { o.material = i === 1 ? this.vetri.material : this.corpo.material }) }
    const aperto = this.ang.s + this.ang.d > 0; this.corpo.geometry = aperto ? this.F.corpo.resto : this.F.intere.corpo; this.vetri.geometry = aperto ? this.F.vetri.resto : this.F.intere.vetri
    g.matrix.makeTranslation(l * (PORTA.o - 0.02), 0, PORTA.h).multiply(M.makeRotationY(-l * ang)).multiply(N.makeTranslation(-l * (PORTA.o - 0.02), 0, -PORTA.h)); g.matrixWorldNeedsUpdate = true
  }
}
