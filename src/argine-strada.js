// L'argine di neve ai lati della strada, attorno a chi guarda: la lama taglia una parete storta, sopra restano zolle rotte, al piede cadono i pezzi.
// Sotto c'è sempre la striscia semplice di strade.js, che si vede da lontano: qui la si ricopre con una maglia fitta, a posti fissi, riempiti pochi per volta.
import * as THREE from 'three'
import { qualita } from './qualita.js'

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const G = Float32Array.from({ length: 65536 }, (_, i) => caso(i * 0.7391, i >> 8)), ca = (i, j, s) => G[((i & 255) + (j & 255) * 256 + s * 7919) & 65535], liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const rum = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (ca(i, j, s) * (1 - u) + ca(i + 1, j, s) * u) * (1 - v) + (ca(i, j + 1, s) * (1 - u) + ca(i + 1, j + 1, s) * u) * v }
/** Zolle: ognuna col suo piano storto e la sua altezza, divise da solchi. Torna 0…1. */
function zolle(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y); let d1 = 9, d2 = 9, h = 0
  for (let p = i - 1; p <= i + 1; p++) for (let q = j - 1; q <= j + 1; q++) { const u = p + 0.1 + 0.8 * ca(p, q, s) - x, v = q + 0.1 + 0.8 * ca(p, q, s + 1) - y, d = Math.sqrt(u * u + v * v); if (d < d1) { d2 = d1; d1 = d; h = ca(p, q, s + 2) ** 1.6 + (u * (ca(p, q, s + 3) - 0.5) + v * (ca(p, q, s + 4) - 0.5)) * 1.1 } else if (d < d2) d2 = d }
  return Math.max(0, h) * liscio(0, 0.22, d2 - d1)
}
const RIGHE = 18, COLONNE = 26, V = RIGHE * COLONNE, FINE = { valle: 0.585, monte: 0.74 }, POSTI = 88, RAGGIO = 40
const profilo = (P, d) => { let i = 0; while (i + 2 < P.length && d > P[i + 1][0]) i++; const a = P[i], b = P[i + 1]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0] || 1))) }
const O = { piede: 0, largo: 0, H: 0, vivo: 0, muro: 0, da: 0 }
/** Come la lama ha tagliato in quel punto del ciglio (x, z sul bordo dell'asfalto). */
function taglio(a, b, t, x, z) {
  const n1 = rum(x * 0.31, z * 0.31, 3), n2 = rum(x * 1.25, z * 1.25, 11), n3 = rum(x * 4.1, z * 4.1, 17), n4 = rum(x * 0.13 + 7, z * 0.13, 23), muro = FINE[a.t] ?? 0
  O.da = a.da; O.muro = muro; const base = profilo(a.P, a.da + (muro ? 0.34 : 0.62)) * (1 - t) + profilo(b.P, b.da + (muro ? 0.34 : 0.62)) * t
  O.vivo = muro ? (a.vivo ?? 1) * (1 - t) + (b.vivo ?? 1) * t : liscio(0.02, 0.2, base) // agli incroci il mucchio muore
  O.piede = a.da + (muro ? -0.10 : -0.04) + (0.40 * (n1 - 0.5) + 0.17 * (n2 - 0.5) + 0.07 * (n3 - 0.5)) * (a.da > 1 ? 0.35 : 1)
  O.largo = 0.07 + 0.17 * n2 * n2 + 0.05 * n3
  O.H = (muro ? 0.05 + 0.30 * liscio(0.25, 0.8, n4 * 0.65 + n1 * 0.35) + 0.07 * (n2 - 0.3) : Math.max(0, base) * 0.86 + 0.05 + 0.17 * n1 + 0.09 * (n2 - 0.5)) * O.vivo; return O
}
/** L'altezza sopra l'asfalto a `d` metri dal ciglio. `o` è il taglio in quel punto. */
function quota(a, b, t, d, x, z, o) {
  const u = d - o.piede, base = profilo(a.P, d) * (1 - t) + profilo(b.P, d) * t; if (u <= 0) return Math.max(-0.012 + u * 0.9, a.da > 1 && d > a.da ? base + 0.01 : -1)
  const f = Math.min(1, u / o.largo), cresta = 1 - liscio(0.25, o.muro ? 0.9 : 1.25, u), fitte = zolle(x * 3.3, z * 3.3, 31), fini = zolle(x * 7.9, z * 7.9, 47)
  const parete = o.H * (0.30 * f + 0.70 * f * f * (3 - 2 * f)) * (0.88 + 0.24 * rum(x * 9, z * 9, 5))
  const sopra = o.muro ? parete + 0.10 * o.vivo * liscio(0, 0.6, u) * rum(x * 0.9, z * 0.9, 8) : parete * cresta + Math.max(0, base + 0.02) * (1 - cresta) * f
  const w = o.muro ? 0.055 : 0.13, tetto = Math.max(base, profilo(a.P, d - w) * (1 - t) + profilo(b.P, d - w) * t, profilo(a.P, d + w) * (1 - t) + profilo(b.P, d + w) * t) // gli spigoli della striscia sotto cadono fra un nodo e l'altro: senza questo spuntavano in una riga scura
  return Math.max(tetto + 0.014, sopra + (0.085 * fitte + 0.036 * fini) * o.vivo * liscio(0.01, 0.12, u) * (0.12 + 0.88 * cresta))
}
/** Un nodo della maglia: colonna c lungo il passo, riga r dal piede in su. Torna [x, y, z, metri dal piede, altezza]. */
function nodo(a, b, c, r, M, k) {
  const t = c / (COLONNE - 1), u = 1 - t, ex = a.x * u + b.x * t, ez = a.z * u + b.z * t, nx = a.nx * u + b.nx * t, nz = a.nz * u + b.nz * t, o = taglio(a, b, t, ex, ez), fin = FINE[a.t] ?? a.P.at(-1)[0] * u + b.P.at(-1)[0] * t - 0.02
  const d = r === 0 ? o.piede - 0.05 : r < 7 ? o.piede + o.largo * (r - 1) / 5 : o.piede + o.largo * 1.2 + (fin - o.piede - o.largo * 1.2) * ((r - 6) / (RIGHE - 7)) ** (o.muro ? 1 : 1.5), x = ex + nx * d, z = ez + nz * d
  let h = quota(a, b, t, d, x, z, o); if (r === RIGHE - 1 && !o.muro) h = profilo(a.P, d) * u + profilo(b.P, d) * t - 0.05
  M[k] = x; M[k + 1] = a.y * u + b.y * t + h; M[k + 2] = z; M[k + 3] = d - o.piede; M[k + 4] = h
}
const N4 = new Float64Array(20)
/** Il punto dell'argine a frazione t del passo e d metri dal piede della parete, sulla maglia che si vede: per appoggiarci i pezzi caduti. */
export function sullArgine(a, b, t, d, q) {
  const u = 1 - t, y = a.y * u + b.y * t; if (d <= 0) { const o = taglio(a, b, t, a.x * u + b.x * t, a.z * u + b.z * t), e = d + o.piede; return q.set(a.x * u + b.x * t + (a.nx * u + b.nx * t) * e, y, a.z * u + b.z * t + (a.nz * u + b.nz * t) * e) }
  const c = Math.min(COLONNE - 2, Math.floor(t * (COLONNE - 1))), f = t * (COLONNE - 1) - c; let r = 1
  for (;; r++) { nodo(a, b, c, r + 1, N4, 10); nodo(a, b, c + 1, r + 1, N4, 15); if (r + 2 >= RIGHE || N4[13] * (1 - f) + N4[18] * f >= d) break }
  nodo(a, b, c, r, N4, 0); nodo(a, b, c + 1, r, N4, 5); const g = (i) => N4[i] * (1 - f) + N4[i + 5] * f, k = Math.min(1, Math.max(0, (d - g(3)) / (g(13) - g(3) || 1)))
  return q.set(g(0) * (1 - k) + g(10) * k, Math.max(y, g(1) * (1 - k) + g(11) * k), g(2) * (1 - k) + g(12) * k)
}
export class Argini {
  constructor(gruppo, materiale) { this.gruppo = gruppo; this.materiale = materiale; this.posti = new Map(); this.da = [1e9, 1e9]; this.coda = [] }
  monta() {
    const g = this.g = new THREE.BufferGeometry(), n = POSTI * V, I = new Uint32Array(POSTI * (RIGHE - 1) * (COLONNE - 1) * 6); let k = 0
    for (let p = 0; p < POSTI; p++) for (let c = 0; c + 1 < COLONNE; c++) for (let r = 0; r + 1 < RIGHE; r++) { const a = p * V + c * RIGHE + r; I[k++] = a; I[k++] = a + RIGHE; I[k++] = a + 1; I[k++] = a + 1; I[k++] = a + RIGHE; I[k++] = a + RIGHE + 1 }
    for (const [nome, m] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const q = new THREE.BufferAttribute(new Float32Array(n * m), m); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, q) }
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0); const o = this.maglia = new THREE.Mesh(g, this.materiale); o.name = 'argini'; o.frustumCulled = false; o.receiveShadow = true; o.castShadow = true; o.matrixAutoUpdate = false; this.gruppo.add(o)
    this.liberi = Array.from({ length: POSTI }, (_, i) => POSTI - 1 - i); this.alto = 0
  }
  /** `celle`: quelle di Grumi, con i passi del ciglio. */
  aggiorna(x, z, celle) {
    if (Math.hypot(x - this.da[0], z - this.da[1]) > 5 || this.come !== qualita.livello) {
      this.da = [x, z]; this.come = qualita.livello; const quanti = Math.round(POSTI * Math.min(1, 0.3 + 0.7 * (qualita.ora.paese ?? 15) / 30)), L = []
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const c of celle.get((Math.floor(x / 16) + i) * 8192 + Math.floor(z / 16) + j) ?? []) { const d = Math.hypot((c[0].x + c[1].x) / 2 - x, (c[0].z + c[1].z) / 2 - z); if (d < RAGGIO) L.push([d, c]) }
      if (!L.length && !this.maglia) return; if (!this.maglia) this.monta(); L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, quanti)
      const tiene = new Set(L.map((q) => q[1])); for (const [c, p] of this.posti) if (!tiene.has(c)) { this.posti.delete(c); this.liberi.push(p); this.svuota(p) }
      this.coda = L.filter((q) => !this.posti.has(q[1])).map((q) => q[1])
    }
    const presto = this.posti.size < 6 ? 12 : 1; for (let i = 0; i < presto && this.coda.length && this.liberi.length; i++) { const c = this.coda.shift(), p = this.liberi.pop(); this.posti.set(c, p); this.riempi(p, c[0], c[1]) }
  }
  svuota(p) { const q = this.g.attributes.position; q.array.fill(0, p * V * 3, (p + 1) * V * 3); this.manda(p, q) }
  manda(p, ...A) { for (const a of A) { a.addUpdateRange(p * V * a.itemSize, V * a.itemSize); a.needsUpdate = true } if (p >= this.alto) { this.alto = p + 1; this.g.setDrawRange(0, this.alto * (RIGHE - 1) * (COLONNE - 1) * 6) } }
  riempi(p, a, b) {
    const { position: P, normal: N, uv: U, color: C } = this.g.attributes, M = PUNTI, W = COLONNE + 2
    for (let c = 0; c < W; c++) for (let r = 0; r < RIGHE; r++) nodo(a, b, c - 1, r, M, (c * RIGHE + r) * 5)
    const gira = (b.z - a.z) * a.nx - (b.x - a.x) * a.nz < 0 // i triangoli guardano sempre in su, da tutte e due le parti della strada
    for (let c = 0; c < COLONNE; c++) for (let r = 0; r < RIGHE; r++) {
      const i = p * V + (gira ? COLONNE - 1 - c : c) * RIGHE + r, k = ((c + 1) * RIGHE + r) * 5, s = k - RIGHE * 5, q = k + RIGHE * 5, g = r ? k - 5 : k, e = r + 1 < RIGHE ? k + 5 : k
      const ax = M[q] - M[s], ay = M[q + 1] - M[s + 1], az = M[q + 2] - M[s + 2], bx = M[e] - M[g], by = M[e + 1] - M[g + 1], bz = M[e + 2] - M[g + 2]; let X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx; const L = (Y < 0 ? -1 : 1) / (Math.hypot(X, Y, Z) || 1)
      P.setXYZ(i, M[k], M[k + 1], M[k + 2]); N.setXYZ(i, X * L, Y * L, Z * L); U.setXY(i, 0.785 + 0.175 * Math.min(1, Math.max(0, M[k + 3]) / 3.4), (M[k] + M[k + 2]) / 6)
      const cavo = (M[s + 1] + M[q + 1] + M[g + 1] + M[e + 1]) / 4 - M[k + 1], l = Math.max(0.5, Math.min(1.04, 1 - cavo * 9)) // nei solchi arriva meno luce
      C.setXYZ(i, l * 0.985, l * 0.99, l)
    }
    this.manda(p, P, N, U, C)
  }
}
const PUNTI = new Float64Array((COLONNE + 2) * RIGHE * 5)
