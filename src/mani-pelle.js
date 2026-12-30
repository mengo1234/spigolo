// Le mani appoggiate su un corpo a terra: una mappa delle altezze della pelle davanti a chi si china, e il guanto che scende finché tocca.
// Sul corno non ci si appoggia mai. Tutto nel riferimento di chi si china: x a destra, y in su, z indietro. Prova: node prove/carne-lati.mjs
import * as THREE from 'three'
import { OSSA } from './animali-corpo.js'
import { punti } from './animali-ferite.js'
import { POLSO } from './mani-addosso.js'
import { liscio } from './posa-piedi.js'

/** I punti più sporgenti del guanto verso quello che tocca, in millimetri nel sistema della mano: sinistra piatta, destra col coltello, destra piatta. */
const SINISTRA = [0,-11,92,1,-10,90,2,2,91,2,2,88,2,11,92,7,28,72,-5,-33,30,-5,-30,30,-6,-28,10,-3,-30,59,-2,9,68,-10,8,47,-8,8,6,10,30,61,6,29,49,-5,22,9,3,-44,-10,-3,-33,47,-3,-33,56,-3,-30,47,-8,10,10,-7,-3,-29,-4,29,21,22,50,29,-7,31,9,-10,-50,14,0,-51,-9,-1,-25,-29,-2,24,-28,23,50,32,-4,-32,70,16,-49,-29,13,-26,-49,16,-47,-32,3,-2,-49,16,-4,-69,8,31,70,18,50,51,-5,30,-27,16,-31,-58,16,-29,-55,11,25,-49,-9,32,90,15,-50,-29,-21,-51,30,14,-11,-72,16,-4,-74,8,30,-49,15,-51,-34,16,21,-59,13,30,-59,19,59,50,33,69,30,3,51,70,38,67,19,31,72,30,38,70,19,31,65,9,31,71,9]
const LAMA = [35,-38,98,39,-33,95,10,-41,65,12,-45,41,13,-37,98,7,-41,41,8,-39,65,24,-55,7,0,-57,-30,28,-49,-2,9,-55,-8,16,-55,17,-1,-56,-41,8,-43,22,3,-47,-6,-4,-55,-41,-5,-55,-34,23,-56,18,12,-35,97,-8,-33,-49,32,-44,47,-14,-30,-50,-23,-32,-41,-24,-32,-30,-28,-24,-35,-17,-4,-39,3,-12,73,13,2,41,10,-1,15,-38,-3,-26,-31,-13,-24,-39,-4,-20,2,-15,77,1,-16,97,-19,28,-29,-19,23,38,-20,23,28,-10,21,61,-25,25,37,-36,27,13,-1,17,86,-17,31,64,-42,30,14,-41,31,6]
const DESTRA = [0,-11,92,-1,-10,90,-2,2,91,-2,5,88,-2,11,92,-7,28,72,5,-33,30,5,-30,30,6,-28,10,3,-30,59,2,9,68,10,8,47,8,8,6,-10,30,61,-6,29,49,5,22,9,-3,-44,-10,3,-33,47,3,-33,56,3,-30,47,8,10,10,7,-3,-29,4,29,21,-22,50,29,7,31,9,10,-50,14,0,-51,-9,1,-25,-29,2,24,-28,-23,50,32,4,-32,70,-16,-49,-29,-13,-26,-49,-16,-47,-32,-3,-2,-49,-16,-7,-70,-8,31,70,-18,50,51,5,30,-27,-16,-31,-58,-16,-29,-55,-11,25,-49,9,32,90,-15,-50,-29,21,-51,30,-14,-11,-72,-16,-4,-74,-8,30,-49,-15,-51,-34,-16,21,-59,-13,30,-59,-19,59,50,-33,69,30,-3,51,70,-38,67,19,-31,72,30,-38,70,19,-31,65,9,-31,71,9]
const PASSO = 0.012, X0 = -0.42, Z0 = -0.92, NX = 71, NZ = 71, CORNA = OSSA.indexOf('corna'), PELO = 0.006
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Matrix4(), limita = (x, a, b) => Math.max(a, Math.min(b, x))

/** Quanto si piega il polso (radianti) con la mano lì: gomito in fuori e un po' in basso, come lo tiene il corpo. */
function polso(i, sy, w, q) {
  const l = i ? 1 : -1; A.set(0.016 + l * 0.172, sy, -0.19); B.copy(w).sub(A); const d = Math.min(0.53, B.length()), a = (0.285 ** 2 - 0.25 ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 0.285 ** 2 - a * a)); B.normalize(); C.set(l * 0.85, -0.3, 0.3); C.addScaledVector(B, -C.dot(B)).normalize()
  A.addScaledVector(B, a).addScaledVector(C, h); B.copy(w).sub(A).normalize(); return C.set(0, 0, -1).applyQuaternion(q).angleTo(B)
}

export class Pelle {
  /** b: l'animale; d: chi si china; suolo(x, z): la neve. */
  constructor(b, d, suolo) {
    const s = Math.sin(d.rotta), c = Math.cos(d.rotta), y0 = this.y0 = suolo(d.x, d.z), qui = (x, z) => suolo(d.x + x * c - z * s, d.z + x * s + z * c) - y0
    const n0 = qui(0, -0.5), px = (qui(0.3, -0.5) - qui(-0.3, -0.5)) / 0.6, pz = (qui(0, -0.8) - qui(0, -0.2)) / -0.6
    const H = this.H = new Float32Array(NX * NZ), K = this.K = new Uint8Array(NX * NZ) /* 0 neve, 1 pelle; +2 vicino al corno */
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = n0 + px * (X0 + i * PASSO) + pz * (Z0 + j * PASSO + 0.5)
    const { P, I, o, w } = punti(b.X, b.C, 2), corno = (i) => { for (let j = 0; j < 4; j++) if (w[i * 4 + j] && o[i * 4 + j] === CORNA) return true; return false }
    const u = (i) => (((P[i * 3] - d.x) * c + (P[i * 3 + 2] - d.z) * s) - X0) / PASSO, v = (i) => (((P[i * 3 + 2] - d.z) * c - (P[i * 3] - d.x) * s) - Z0) / PASSO
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t], e = I[t + 1], f = I[t + 2], ua = u(a), va = v(a), ue = u(e), ve = v(e), uf = u(f), vf = v(f), i0 = Math.max(0, Math.ceil(Math.min(ua, ue, uf))), i1 = Math.min(NX - 1, Math.floor(Math.max(ua, ue, uf))), j0 = Math.max(0, Math.ceil(Math.min(va, ve, vf))), j1 = Math.min(NZ - 1, Math.floor(Math.max(va, ve, vf)))
      if (corno(a)) { for (let j = Math.max(0, Math.round(va) - 4); j <= Math.min(NZ - 1, Math.round(va) + 4); j++) for (let i = Math.max(0, Math.round(ua) - 4); i <= Math.min(NX - 1, Math.round(ua) + 4); i++) K[j * NX + i] |= 2; continue }
      if (i1 < i0 || j1 < j0) continue; const D = (ue - ua) * (vf - va) - (uf - ua) * (ve - va); if (Math.abs(D) < 1e-9) continue; const ya = P[a * 3 + 1] - y0, ye = P[e * 3 + 1] - y0, yf = P[f * 3 + 1] - y0
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const l = ((i - ua) * (vf - va) - (uf - ua) * (j - va)) / D, m = ((ue - ua) * (j - va) - (i - ua) * (ve - va)) / D; if (l < 0 || m < 0 || l + m > 1) continue; const y = ya + l * (ye - ya) + m * (yf - ya), k = j * NX + i; if (y > H[k]) { H[k] = y; K[k] |= 1 } }
    }
  }
  casa(x, z) { return limita(Math.round((z - Z0) / PASSO), 0, NZ - 1) * NX + limita(Math.round((x - X0) / PASSO), 0, NX - 1) }
  alta(x, z) { return this.H[this.casa(x, z)] }
  /** Com'è girata la mano i in quel punto: la sinistra (e la destra senza coltello) col palmo sulla pelle, la destra col coltello che entra di sbieco. */
  gira(i, x, z, lama, v = 1, q = new THREE.Quaternion()) { // v: 0–2, quanto pende (col coltello) o quanto è voltata in dentro
    if (i && lama) { C.set(-0.12, -0.05 - 0.42 * v, -0.9).normalize(); B.set(-0.5, 0.85, 0); B.addScaledVector(C, -B.dot(C)).normalize(); C.negate(); A.crossVectors(B, C) }
    else { const r = 0.045; A.set(this.alta(x - r, z) - this.alta(x + r, z), 2 * r * 1.35, this.alta(x, z - r) - this.alta(x, z + r)).normalize(); const l = A.y < 0.62 ? 1 : 0; if (l) { A.y = 0; A.setLength(0.785); A.y = 0.62 } C.set((i ? -1 : 1) * (0.55 * v - 0.2), 0, -0.95); C.addScaledVector(A, -C.dot(A)).normalize().negate(); if (!i) A.negate(); B.crossVectors(C, A) }
    return q.setFromRotationMatrix(M.makeBasis(A, B, C))
  }
  /** Dove si ferma la mano scendendo lì: y del suo centro, quanto resta vuoto sotto, se tocca la pelle, se c'è un corno. */
  scende(i, x, z, q, lama, out = {}) {
    const T = i ? (lama ? LAMA : DESTRA) : SINISTRA; let y = -9, su = 0, n = 0, vuoto = 0, corno = false, pelle = false
    for (let j = 0; j < T.length; j += 3) { A.set(T[j] / 1000, T[j + 1] / 1000, T[j + 2] / 1000).applyQuaternion(q); const k = this.casa(x + A.x, z + A.z), h = this.H[k] - A.y; if (this.K[k] & 2) corno = true; if (h > y) { y = h; pelle = !!(this.K[k] & 1) } if (T[j + 2] < 60) { su += h; n++ } }
    vuoto = y - su / n; out.y = y - PELO; out.vuoto = vuoto; out.pelle = pelle; out.corno = corno; return out
  }
  /** I due posti migliori: vicini a dove cadono le mani, dove il guanto posa bene e il braccio arriva. A passi: si cerca mentre si cammina verso l'animale. */
  *cerca(lama) {
    let alto = 0; for (const x of [-0.1, 0, 0.1]) for (const z of [-0.4, -0.5]) alto += this.alta(x, z) / 6; const basso = this.basso = 1 - liscio(0.12, 0.36, alto), sy = 0.85 - 0.27 * basso, R = {}, scelte = [[], []]
    for (const i of [0, 1]) { const l = i ? 1 : -1
      for (let a = -0.04; a <= 0.26; a += 0.035, yield) for (let z = -0.68; z <= -0.27; z += 0.035) for (let v = 0; v < 3; v++) {
        const x = l * a, q = this.gira(i, x, z, lama, v), r = this.scende(i, x, z, q, lama, R); if (r.corno || !r.pelle) continue; const p = new THREE.Vector3(x, r.y, z), w = new THREE.Vector3(POLSO.x * l, POLSO.y, POLSO.z).applyQuaternion(q).add(p), lungo = Math.hypot(w.x - 0.016 - l * 0.172, w.y - sy, w.z + 0.19)
        const piega = polso(i, sy, w, q); scelte[i].push({ p, q, w, manca: Math.max(0, lungo - 0.47), voto: Math.hypot(a - 0.1, (z + 0.46) * 0.8) + 2.5 * r.vuoto + 12 * Math.max(0, lungo - 0.49) + 3 * Math.max(0, 0.26 - lungo) + 0.5 * Math.max(0, piega - 0.5) + 3 * Math.max(0, piega - 0.85) })
      } scelte[i].sort((a, b) => a.voto - b.voto); scelte[i].length = Math.min(40, scelte[i].length) }
    let m = null, v = 1e9; for (const a of scelte[0]) for (const b of scelte[1]) { const s = a.voto + b.voto + 8 * Math.max(0, 0.17 - Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z)) + 2 * Math.max(0, Math.abs(a.p.y - b.p.y) - 0.1) + (b.p.x < a.p.x + 0.04 ? 1 : 0); if (s < v) { v = s; m = [a, b] } } return m
  }
}
