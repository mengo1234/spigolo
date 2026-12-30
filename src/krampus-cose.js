// Le cose rimediate dei Krampus: tronchi, balle di paglia, pallet, gomme, lamiere, corna, campanacci, pellicce, bidoni col fuoco.
// Ogni cosa si disegna attorno all'origine del cantiere. I particolari minuti stanno in C.in(1): da lontano non si disegnano.
import * as THREE from 'three'
import { mergeVertices, SASSO } from './edile.js'
import { pezzo, tornio, velo, nuvole, rumore, duefacce, scolpisci, fondiForme, F, caso } from './scultura.js'
import { fusto, vena } from './legno-tondo.js'
import { segno, dipingi } from './krampus-vissuto.js'

export const PI = Math.PI
export { caso, pezzo, tornio, velo, nuvole, rumore }
/** Le tinte del villaggio: legno di recupero di ogni età, ruggine, paglia, pelo. */
export function tinte(M) {
  const l = (h, o) => M.T('legno', h, { neve: 0.12, mosso: 0.16, ...o }), t = (h, o) => M.T('tinta', h, { neve: 0, mosso: 0.06, ...o }), f = (h, o) => M.T('metallo', h, { neve: 0, mosso: 0.08, ...o })
  // legno di recupero ingrigito, ruggine bruna, corda di canapa, bronzo annerito: niente colori da scatola
  const rossa = Object.assign(Object.create(M), { brace: { ...M.brace, c: M.brace.c.clone().setRGB(0.40, 0.055, 0.010) } }) // la brace chiara di notte sbianca e diventa rosa
  return { M: rossa, assi: [l(0xc7b8a5), l(0xd9cab6), l(0xac9b86), l(0xe3d5c0), l(0x998974), l(0xbfa07e)], dentro: [0xd9b284, 0xc49b74, 0xe3bf8e].map((h) => l(h, { neve: 0 })), dipinte: [l(0x965d4d), l(0x6e8489), l(0x7e896e), l(0xc9ba9b)], tronco: l(0xad967b, { neve: 0.2 }), scorza: l(0x846f5f, { neve: 0.3 }), arso: { ...t(0x241f1b), base: SASSO },
    ruggine: { ...f(0x895a43), base: M.B.metallo }, latta: f(0x7d8184, { neve: 0.2 }), ferro: f(0x4d4844), gomma: t(0x44423e, { neve: 0.12 }), paglia: { ...t(0xe2c888, { mosso: 0.1, neve: 0.12 }), base: SASSO }, stelo: t(0xd8bd7c, { mosso: 0.2 }), steloScuro: t(0xa07f45, { mosso: 0.2 }), telo: { ...M.T('tessuto', 0x6a2822, { neve: 0, mosso: 0.04 }) }, terra: { ...t(0x3a3029), base: SASSO }, spago: { ...t(0x9a8460), base: M.B.tessuto }, osso: t(0xd8ccb0, { mosso: 0.03 }), corno: t(0x897059), rosso: { ...t(0x742722), base: M.B.tessuto }, nero: t(0x15120f), tela: { ...M.T('tinta', 0x8a806a, { neve: 0.2, mosso: 0.05 }), base: M.B.tessuto }, cuoio: t(0x6c4836), ottone: f(0x7a6540), sasso: { ...M.T('conci', 0xb3aca0, { neve: 0.35, mosso: 0.1 }), base: SASSO }, pelo: [t(0x6b5644), t(0x9a8a74), t(0x4a3d34), t(0xc0b49c)], neve: M.neve }
}
/** Disegna in un sistema spostato e girato come si vuole. */
export function gira(C, p, r, fai) { C.pila.push(C.M4.clone()); C.M4.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); fai(); C.M4 = C.pila.pop() }
export const metti = (C, m, g, p = [0, 0, 0], r = [0, 0, 0]) => C.metti(g, m, ...p, ...r)
export const box = (C, m, w, h, d, r, p, g) => metti(C, m, pezzo(w, h, d, r), p, g)
export const tronco = (C, m, a, b, r, r2 = r, seme = 1, o = {}) => C.metti(vena(fusto(a, b, r, r2, { seme, lati: 14, giri: 9, storto: 0.03, sbieco: 0.12, ...o }), m.base.userData.metri ?? 1, seme), m)

/** Fa una cosa e poi le passa sopra il pennello: `f` come in vissuto.js, nelle coordinate di chi chiama. */
export function colora(C, fai, f) { const s = segno(C); fai(); dipingi(C, s, f) }
const g3 = (x, y, z, a, b, c, r) => Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / (r * r))

/** Un tubo lungo una curva qualunque: c(t) il centro, r(t) il raggio. Corna, zanne, corde, manici. */
export function curvo(c, r, nu = 14, nv = 24, mosso = null) {
  const V = (t) => new THREE.Vector3(...c(Math.min(1, Math.max(0, t)))), A = [], up = new THREE.Vector3(0.13, 0.31, 0.94)
  let N = null; for (let k = 0; k <= nv; k++) { const t = k / nv, d = V(t + 0.01).sub(V(t - 0.01)).normalize(); N = (N ?? up).clone().addScaledVector(d, -(N ?? up).dot(d)).normalize(); A.push([V(t), N, new THREE.Vector3().crossVectors(d, N)]) }
  return velo((u, v) => { const k = Math.round(v * nv), [o, n, b] = A[k], a = u * 2 * PI, q = r(v) * (mosso ? mosso(a, v) : 1); return [0, 1, 2].map((i) => o.getComponent(i) + (Math.cos(a) * n.getComponent(i) + Math.sin(a) * b.getComponent(i)) * q) }, nu, nv)
}
/** Una scatola dagli spigoli tondi con la superficie mossa: sacchi, balle, sassi, cuscini. `f(x, y, z)` dice quanto si gonfia. */
export function mossa(w, h, d, r, passo, f) {
  const P = [], I = [], H = [w / 2, h / 2, d / 2], q = [0, 0, 0]; r = Math.min(r, w / 2.02, h / 2.02, d / 2.02)
  for (const [a, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const l of [-1, 1]) { const nu = Math.max(2, Math.round(2 * H[u] / passo)), nv = Math.max(2, Math.round(2 * H[v] / passo)), b = P.length / 3
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { q[a] = l * H[a]; q[u] = H[u] * (2 * i / nu - 1); q[v] = H[v] * (2 * j / nv - 1); const c = q.map((x, k) => Math.max(-H[k] + r, Math.min(H[k] - r, x))), n = q.map((x, k) => x - c[k]), L = Math.hypot(...n) || 1, p = c.map((x, k) => x + n[k] / L * r), e = f ? f(...p) : 0; P.push(...p.map((x, k) => x + n[k] / L * e)) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = b + j * (nu + 1) + i, e = o + nu + 1; if (l > 0) I.push(o, o + 1, e, o + 1, e + 1, e); else I.push(o, e, o + 1, o + 1, e, e + 1) } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g
}
/** Fili sottili piantati su una superficie: `dove(k)` dà [punto, verso]. Paglia che esce, pelo. Un triangolo per parte. */
export function fili(C, m, n, dove, largo) {
  const P = [], N = []; for (let k = 0; k < n; k++) { const [p, v, c = null] = dove(k), a = caso(k * 3.7) * 6.28, s = new THREE.Vector3(Math.cos(a), 0.3, Math.sin(a)).cross(new THREE.Vector3(...v)).normalize().multiplyScalar(largo / 2), q = p.map((x, i) => x + v[i]), w = [p[0] + s.x, p[1] + s.y, p[2] + s.z], z = [p[0] - s.x, p[1] - s.y, p[2] - s.z], nn = c ?? [0, 1, 0]; P.push(...w, ...z, ...q, ...z, ...w, ...q); for (let i = 0; i < 6; i++) N.push(...nn) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); colora(C, () => C.metti(g, m), (x, y, z, ny, i) => { const q = 0.78 + 0.44 * caso((i / 6 | 0) * 7.1); return i % 3 === 2 ? 1.28 * q : 0.52 * q }) // la radice è in ombra, la punta prende luce
}
/** Una balla di paglia legata con due spaghi: l'origine sta al centro. */
export function balla(C, K, seme = 1, { l = 1, h = 0.42, p = 0.5 } = {}) {
  // la pressa la fa a fette: ogni fetta sporge per conto suo, e gli spaghi la strozzano
  const s = seme * 3.3, stretta = (x) => Math.max(0, 1 - Math.abs(Math.abs(x) - l * 0.24) / 0.06), fetta = (x) => { const q = x / 0.085 + s + 0.3 * rumore(x * 9, s), k = Math.floor(q), f = q - k; return 0.030 * (caso(k * 3.1 + s) - 0.5) - 0.016 * Math.max(0, 1 - Math.min(f, 1 - f) / 0.16) }
  const s_ = segno(C); C.metti(mossa(l, h, p, 0.035, 0.05, (x, y, z) => fetta(x) + 0.05 * (nuvole(x * 5 + s, y * 7, z * 7, 2) - 0.5) + 0.022 * (rumore(x * 60 + s, y * 15, z * 15) - 0.5) - 0.024 * stretta(x)), K.paglia)
  const paglia = (x, y, z) => { const v = 0.62 + 0.40 * rumore(x * 55 + s, y * 9, z * 9) + 0.34 * (nuvole(x * 4 + s, y * 4, z * 4, 2) - 0.5) - 0.25 * stretta(x); return [v, v * 0.985, v * 0.93] }; dipingi(C, s_, paglia)
  C.in(1, () => {
    for (const x of [-l * 0.24, l * 0.24]) { const a = h / 2 - 0.012, b = p / 2 - 0.012, P = [[-b, a], [0, a + 0.006], [b, a], [b + 0.005, 0], [b, -a], [0, -a - 0.004], [-b, -a], [-b - 0.005, 0], [-b, a]]; metti(C, K.spago, curvo((t) => { const q = Math.min(7.999, t * 8), i = Math.floor(q), f = q - i; return [x + 0.006 * Math.sin(t * 19 + s), P[i][1] + (P[i + 1][1] - P[i][1]) * f, P[i][0] + (P[i + 1][0] - P[i][0]) * f] }, () => 0.0045, 5, 24)) }
    const pelo = (m, n, j0) => fili(C, m, n, (k) => { k += j0; const q = caso(k * 1.3 + s) * 5, f = Math.floor(q), a = caso(k * 2.1 + s) - 0.5, b = caso(k * 4.7 + s) - 0.5, o = 0.05 + 0.10 * caso(k * 7.9 + s), j = (i) => (caso(k * 9.1 + i * 3.7 + s) - 0.5) * 1.5, S = [[[a * l, h / 2, b * p], [0, 1, 0]], [[a * l, b * h, p / 2], [0, 0, 1]], [[a * l, b * h, -p / 2], [0, 0, -1]], [[l / 2, a * h, b * p], [1, 0, 0]], [[-l / 2, a * h, b * p], [-1, 0, 0]]][f], fuori = caso(k * 13.7) > 0.93 ? 0.55 : 0.05, v = [j(1) * 0.55 + S[1][0] * fuori, j(2) + S[1][1] * fuori, j(3) + S[1][2] * fuori]; return [S[0].map((x, i) => x + S[1][i] * 0.004), v.map((x) => x * o), S[1]] }, 0.0036)
    pelo(K.stelo, 620, 0); pelo(K.steloScuro, 380, 900)
  })
}
/** Un pallet: cinque tavole, nove tacchi, tre fondi. Origine al centro, alto 0,145. Qualche tavola manca o è spezzata. */
export function pallet(C, K, seme = 1, col = null) {
  const m = (k) => col ?? K.assi[Math.floor(caso(seme * 7 + k) * K.assi.length)], A = (w, h, d, p, k) => C.smussa([-w / 2 + p[0], p[1], p[2]], [w / 2 + p[0], p[1], p[2]], d, h, m(k), 0.003)
  for (let k = 0; k < 5; k++) { if (caso(seme * 3 + k * 1.9) > 0.93) continue; const corta = caso(seme * 5 + k) > 0.9 ? 0.6 : 1; A(1.2 * corta, 0.021, k % 2 ? 0.095 : 0.12, [(corta - 1) * 0.3, 0.062 + 0.002 * caso(k + seme), -0.34 + k * 0.17], k) }
  for (const z of [-0.34, 0, 0.34]) { A(1.2, 0.02, 0.1, [0, -0.062, z], z * 9 + 8); for (const x of [-0.53, 0, 0.53]) A(0.13, 0.082, 0.095, [x, -0.011, z], x * 5 + z) }
  for (const x of [-0.53, 0, 0.53]) C.smussa([x, 0.041, -0.4], [x, 0.041, 0.4], 0.11, 0.02, m(x * 3 + 20), 0.003)
  C.in(1, () => { for (const x of [-0.53, 0, 0.53]) for (let k = 0; k < 5; k++) metti(C, K.ferro, new THREE.CylinderGeometry(0.004, 0.004, 0.002, 6), [x + 0.02 * (caso(k + x) - 0.5), 0.074, -0.34 + k * 0.17]) })
}
/** Una gomma da macchina coricata, col battistrada scolpito e le scritte in rilievo consumate. */
export function gomma(C, K, r = 0.32, l = 0.2, seme = 1) {
  // fianco: spalla tonda, un cordone e l'anello delle scritte; battistrada: quattro solchi in giro e i tasselli sfalsati
  const n = 60, F = [[0.60, -0.40], [0.64, -0.47], [0.70, -0.50], [0.76, -0.505], [0.78, -0.488], [0.88, -0.49], [0.945, -0.455], [0.985, -0.40], [0.992, -0.30], [0.955, -0.285], [0.955, -0.245], [1, -0.23], [1, -0.03], [0.958, -0.02]], P = [...F, ...F.map(([a, b]) => [a, -b]).reverse()], m = P.length - 1
  colora(C, () => C.metti(velo((u, v) => { const j = Math.round(v * m), i = Math.round(u * n) % n, a = -u * 2 * PI, [q, y] = P[j], b = Math.abs(y); let R = q * r; const lato = y < 0 ? 0 : 2; if (q > 0.98) R -= (i + lato) % 4 === 0 ? 0.013 : 0; R *= 1 + 0.012 * Math.sin(a * 2 + seme); return [Math.cos(a) * R, y * l + (b > 0.45 ? 0.004 * Math.sin(a + seme) : 0), Math.sin(a) * R] }, n, m), K.gomma), (x, y, z) => { const q = Math.hypot(x, z) / r, p = nuvole(x * 9 + seme, y * 9, z * 9, 2); if (q > 0.93) return q < 0.972 ? 0.42 : 0.95 + 0.7 * p; return [0.85 + 1.15 * p, 0.83 + 1.08 * p, 0.80 + 0.98 * p] }) // polvere e sale sui fianchi, nero nei solchi
}
/** Una lamiera ondulata: onde lungo x, lunga in z, piegata e arrugginita. */
export function lamiera(C, m, w, l, seme = 1, piega = 0.03) {
  const o = Math.max(4, Math.round(w / 0.076)); colora(C, () => C.metti(duefacce(velo((u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * l; return [x, 0.0095 * Math.sin(u * o * 2 * PI) + piega * (nuvole(x * 1.3 + seme * 5, z * 1.1, seme, 2) - 0.5) - 0.02 * Math.max(0, Math.abs(v * 2 - 1) - 0.9) * 10 * caso(seme + Math.round(u * 4)), z] }, o * 6, 4, false)), m), (x, y, z) => { const c = Math.max(0, rumore(x * 9 + seme * 7, z * 0.7, seme) - 0.45) * 1.9, n = nuvole(x * 3 + seme, z * 2, seme, 3), v = 0.72 + 0.5 * n - 0.35 * c; return [v * (1 + 0.45 * c), v * (1 + 0.05 * c), v * (1 - 0.3 * c)] }) // la ruggine cola nel verso dell'acqua
}
/** Un corno che gira all'indietro, con gli anelli. `lato` ±1. L'origine è alla radice. */
export function corno(C, m, lato = 1, k = 1, giro = 1) { colora(C, () => C.metti(curvo((t) => { const a = t * 2.1 * giro; return [lato * k * (0.10 * t + 0.12 * Math.sin(a * 0.9)), k * 0.42 * Math.sin(a * 0.78), -k * 0.30 * (1 - Math.cos(a))] }, (t) => k * 0.043 * (1 - t) ** 0.72 + 0.002, k < 1.2 ? 9 : 14, k < 1.2 ? 22 : 40, (a, v) => 1 + 0.055 * Math.sin(v * 95) * (1 - v) + 0.06 * Math.cos(a * 2)), m), (x, y, z) => { const t = Math.min(1, Math.hypot(x, y, z) / (0.5 * k)), v = 1.25 - 0.75 * t + 0.45 * (rumore(x * 40 / k, y * 90 / k, z * 40 / k) - 0.5); return [v, v * 0.97, v * 0.92] }) }
/** Un teschio di caprone: scolpito, con le orbite e i denti, e due corna vere. Guarda verso +z. */
let _teschio = null
export function teschio(C, K, k = 1) {
  _teschio ??= scolpisci(fondiForme([F.uovo([0, 0.08, -0.03], [0.085, 0.085, 0.1]), F.osso([0, 0.07, 0.03], [0, -0.13, 0.13], 0.066, 0.034), F.uovo([0.066, 0.045, 0.035], [0.026, 0.034, 0.036]), F.uovo([-0.066, 0.045, 0.035], [0.026, 0.034, 0.036]), F.osso([0.035, -0.03, 0.06], [0.02, -0.16, 0.115], 0.024, 0.014), F.osso([-0.035, -0.03, 0.06], [-0.02, -0.16, 0.115], 0.024, 0.014)], 0.03, [F.uovo([0.066, 0.045, 0.062], [0.024, 0.026, 0.034]), F.uovo([-0.066, 0.045, 0.062], [0.024, 0.026, 0.034]), F.uovo([0.013, -0.115, 0.168], [0.009, 0.034, 0.03]), F.uovo([-0.013, -0.115, 0.168], [0.009, 0.034, 0.03])], 0.01), [-0.12, -0.21, -0.16], [0.12, 0.19, 0.2], 0.0085)
  colora(C, () => C.metti(_teschio.clone().scale(k, k, k), K.osso), (x, y, z) => { const X = Math.abs(x / k), Y = y / k, Z = z / k, b = g3(X, Y, Z, 0.066, 0.045, 0.050, 0.034) + g3(X, Y, Z, 0.012, -0.115, 0.160, 0.026) + 0.6 * g3(X, Y, Z, 0.03, -0.09, 0.04, 0.045), n = nuvole(X * 16, Y * 13, Z * 16, 3), v = (0.68 + 0.52 * n) * (1 - 0.86 * Math.min(1, b)); return [v, v * (0.90 + 0.10 * n), v * (0.72 + 0.26 * n)] }) // orbite nere, osso macchiato
  for (const l of [-1, 1]) gira(C, [l * 0.05 * k, 0.13 * k, -0.03 * k], [-0.25, 0, -l * 0.25], () => corno(C, K.corno, l, k * 1.35))
}
/** Un campanaccio di lamiera battuta col batacchio e la cinghia. Pende dall'origine. */
export function campanaccio(C, K, k = 1) {
  colora(C, () => C.metti(velo((u, v) => { const a = u * 2 * PI, e = (x) => Math.sign(x) * Math.abs(x) ** 0.62, w = 0.036 + 0.026 * v ** 1.5 - (v > 0.93 ? 0.003 : 0), d = 0.022 + 0.022 * v; const q = v < 0.12 ? v / 0.12 * 0.9 + 0.1 : 1; return [e(Math.cos(a)) * w * q * k, (-0.055 - 0.125 * v ** 0.9 + 0.003 * Math.sin(a * 6 + v * 9)) * k, e(Math.sin(a)) * d * q * k] }, 24, 12), K.ottone), (x, y, z) => { const n = nuvole(x * 38 / k, y * 24 / k, z * 38 / k, 3), v = 0.45 + 0.95 * n; return [v, v * (1.03 - 0.1 * n), v * (1.12 - 0.3 * n)] })
  C.metti(curvo((t) => [Math.cos(PI * t) * 0.022 * k, (-0.055 + Math.sin(PI * t) * 0.03) * k, 0], () => 0.004 * k, 8, 12), K.ferro); box(C, K.cuoio, 0.03 * k, 0.05 * k, 0.005 * k, 0.002, [0, -0.012 * k, 0]); C.tondo([0, -0.1 * k, 0], [0, -0.185 * k, 0], 0.004 * k, K.ferro, 6); C.metti(new THREE.IcosahedronGeometry(0.011 * k, 2), K.ferro, 0, -0.188 * k, 0)
}
/** Una pelliccia buttata: spessa, mossa, coi ciuffi. Coricata, al centro. */
export function pelliccia(C, K, w, d, seme = 1, h = 0.055, m = K.pelo[Math.floor(caso(seme) * 4)]) {
  // il vello: bioccoli allungati nel verso del pelo sulla forma, poi ciocche fitte e quasi coricate; l'orlo è quello di una pelle, non di un cuscino
  const verso = seme * 1.7, vx = Math.cos(verso), vz = Math.sin(verso), bio = (x, z) => { const a = x * vx + z * vz, b = -x * vz + z * vx; return nuvole(a * 9 + seme, b * 26, seme, 2) }, orlo = (x, z) => 0.10 * (nuvole(Math.atan2(z / d, x / w) * 2.6 + seme, seme, 0, 2) - 0.35) * Math.min(w, d)
  colora(C, () => C.metti(mossa(w, h, d, h * 0.45, 0.05, (x, y, z) => { const lato = Math.abs(x) > w / 2 - h || Math.abs(z) > d / 2 - h; return y > -h * 0.2 ? 0.030 * (bio(x, z) - 0.5) + (lato ? -orlo(x, z) - 0.01 : 0) : lato ? -orlo(x, z) : 0 }), m), (x, y, z) => 0.38 + 0.62 * bio(x, z))
  const ciocche = (k0, n, tono) => fili(C, { ...m, c: m.c.clone().multiplyScalar(tono), mosso: 0.12 }, n, (k) => { k += k0; const a = caso(k * 1.7 + seme) - 0.5, b = caso(k * 2.9 + seme) - 0.5, l = 0.018 + 0.034 * caso(k * 5.3 + seme), g = verso + 0.9 * (caso(k * 3.1) - 0.5); if (k % 6 === 0) { const e = Math.floor(caso(k * 11.3) * 4), n2 = [[0, 1], [0, -1], [1, 0], [-1, 0]][e], p = [n2[0] ? n2[0] * w / 2 : a * w, 0, n2[1] ? n2[1] * d / 2 : a * d], o = orlo(p[0], p[2]) + 0.012; return [[p[0] - n2[0] * o, -0.002, p[2] - n2[1] * o], [n2[0] * l + 0.5 * l * vx, -0.012, n2[1] * l + 0.5 * l * vz], [n2[0] * 0.5, 0.8, n2[1] * 0.5]] } const x = a * (w - 0.05), z = b * (d - 0.05); return [[x, h / 2 + 0.030 * (bio(x, z) - 0.5) - 0.002, z], [Math.cos(g) * l, 0.010 + 0.010 * caso(k * 7), Math.sin(g) * l], [vx * 0.25, 0.95, vz * 0.25]] }, 0.005)
  C.in(1, () => { const n = Math.min(2150, Math.round(2300 * w * d) + 80); ciocche(0, n, 1.16); ciocche(5000, n, 0.82) })
}
/** Neve posata su un piano inclinato: `p(u, v)` il punto, `n` il verso in su. Il bordo è rotto, lo spessore cambia. */
export function neveSu(C, m, p, n, lu, lv, alto, seme = 1, passo = 0.16) {
  const nu = Math.max(8, Math.round(lu / passo)), nv = Math.max(8, Math.round(lv / passo)); C.metti(velo((u, v) => { const e = 0.05 + 0.10 * nuvole(u * lu * 1.3 + seme, v * lv * 1.3, seme * 2, 2), a = u + (0.5 - u) * e * Math.abs(2 * u - 1) ** 3 * 2, b = v + (0.5 - v) * e * Math.abs(2 * v - 1) ** 3 * 2, bordo = Math.min(1, Math.min(u, 1 - u) * lu / (alto * 1.1), Math.min(v, 1 - v) * lv / (alto * 1.1)), s = alto * Math.sqrt(1 - (1 - bordo) ** 2) * (0.7 + 0.6 * nuvole(a * lu * 0.8 + seme * 3, b * lv * 0.8, 3, 3)), q = p(a, b); return q.map((x, i) => x + n[i] * (s - 0.01)) }, nu, nv, false), m)
}
/** Un cumulo spinto dal vento: ripido da una parte, con la cresta. Origine a terra al centro, `suolo(a, b)` la quota. */
export function duna(C, m, w, d, alto, seme, suolo = () => 0, passo = 0.3) {
  // una gobba lunga: sale piano dalla parte del vento, scende più in fretta dall'altra, e ai bordi si perde nella neve senza scalino
  passo = Math.min(passo, 0.205); const nu = Math.round(w / passo), nv = Math.round(d / passo), S = (x) => x * x * (3 - 2 * x)
  C.metti(velo((u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * d, a = 2 * u - 1, b = 2 * v - 1 + 0.22 * Math.sin(u * 4 + seme), r = Math.hypot(a, 2 * v - 1) * (1 + 0.20 * (nuvole(Math.atan2(2 * v - 1, a) * 1.1 + seme, seme, 0, 2) - 0.5)), k = S(Math.max(0, 1 - r)) ** 1.15, c = b < 0.25 ? 0.72 + 0.28 * S(Math.max(0, (b + 1) / 1.25)) : 1 - 0.45 * S(Math.min(1, (b - 0.25) / 0.75)); return [x, suolo(x, z) - 0.02 - 0.10 * Math.max(0, r - 0.88) + alto * k * 1.12 * c * (0.86 + 0.28 * nuvole(x * 0.55 + seme, z * 0.55, seme, 2)) + 0.02 * k * nuvole(x * 2.2, z * 2.2 + seme, 1, 2), z] }, nu, nv, false), m)
}
/** Neve pestata, a chiazze coi bordi che si sfaldano: `forma(a)` il raggio secondo la direzione. Un velo sopra la neve, con le impronte. */
export function pestata(C, K, x, z, rx, rz, suolo, seme = 1, forza = 0.8) {
  const nu = 40, nv = Math.max(3, Math.round(Math.max(rx, rz) / 0.35)), g = velo((u, v) => { const a = -u * 2 * PI, q = v * (0.82 + 0.36 * nuvole(Math.cos(a) * 1.4 + seme, Math.sin(a) * 1.4, seme, 2)), X = x + Math.cos(a) * rx * q, Z = z + Math.sin(a) * rz * q; return [X, suolo(X, Z) + 0.022, Z] }, nu, nv)
  C.metti(g, { ...K.M.pesta, neve: forza, mosso: 0 })
}
/** Ciocche lunghe che cadono: `dove(k)` dà [radice, verso, lunghezza]. Crini delle maschere e delle tende. */
export function ciocche(C, m, n, dove, largo = 0.016) {
  for (let k = 0; k < n; k++) { const [p, v, l] = dove(k), s = caso(k * 3.3) * 6.28, L = Math.hypot(v[0], v[2]) || 1, tx = -v[2] / L, tz = v[0] / L; C.metti(duefacce(velo((u, t) => { const q = (u - 0.5) * largo * (1 - 0.9 * t * t) * (0.6 + 0.8 * caso(k * 7)), o = 0.10 * l * Math.sin(t * 5 + s) * t; return [p[0] + v[0] * l * t * (1 - 0.35 * t) + tx * (q + o), p[1] + v[1] * l * t - 0.55 * l * t * t, p[2] + v[2] * l * t * (1 - 0.35 * t) + tz * (q + o) + (1 - 4 * (u - 0.5) ** 2) * 0.003] }, 1, 4, false)), { ...m, c: m.c.clone().multiplyScalar(0.75 + 0.5 * caso(k * 5.1)) }) }
}
/** Ferro arrugginito a chiazze: scaglie arancio, bruno, resti di vernice; `fumo` 0–1 lo annerisce. */
export const ruggine = (x, y, z, seme = 0, fumo = 0) => { const n = nuvole(x * 6 + seme, y * 4, z * 6, 4), m = Math.min(1, Math.max(0, (n - 0.42) * 6)), l = (0.55 + 0.7 * m) * (1 - 0.82 * Math.min(1, fumo)) * (0.85 + 0.3 * rumore(x * 40, y * 40, z * 40)); return [l * (0.92 + 0.32 * m), l, l * (1.12 - 0.3 * m)] }
/** Un bidone di latta col fuoco dentro. */
export function bidone(C, K, seme = 1, vampa = 0.75) {
  colora(C, () => C.metti(tornio([[0, 0.01], [0.27, 0.01], [0.285, 0], [0.29, 0.02], [0.283, 0.035], [0.283, 0.28], [0.294, 0.295], [0.283, 0.31], [0.283, 0.56], [0.294, 0.575], [0.283, 0.59], [0.283, 0.84], [0.293, 0.855], [0.288, 0.87], [0.276, 0.86], [0.272, 0.62], [0, 0.6]], { lati: 36, duro: true, storto: (a, v, r) => r * (1 + 0.012 * Math.sin(a * 3 + seme * 5 + v * 7)) }), K.ruggine), (x, y, z) => ruggine(x, y, z, seme, vampa ? Math.max(0, (y - 0.42) / 0.45) : 0))
  C.in(1, () => { for (let k = 0; k < 14; k++) { const a = k * 0.449, y = 0.16 + (k % 2) * 0.07; metti(C, K.M.brace, new THREE.CylinderGeometry(0.018, 0.018, 0.004, 9), [Math.cos(a) * 0.284, y, Math.sin(a) * 0.284], [0, -a, PI / 2]) } }); for (let k = 0; k < 4; k++) { const a = k * 1.7 + seme; tronco(C, K.arso, [Math.cos(a) * 0.17, 0.6, Math.sin(a) * 0.17], [-Math.cos(a) * 0.12, 1.02 + 0.1 * caso(k + seme), -Math.sin(a) * 0.1], 0.036, 0.03, k + seme * 3) }
  if (vampa) C.fuma(0, 0.72, 0, vampa)
}
/** Un sasso. */
export const sasso = (C, K, w, h, d, seme, p, m = K.sasso) => C.metti(mossa(w, h, d, Math.min(w, h, d) * 0.42, Math.max(w, d) / 7, (x, y, z) => w * (0.22 * (nuvole(x / w * 2.1 + seme, y / h * 2, z / d * 2.1, 3) - 0.5))), m, ...p, 0.2 * caso(seme), seme * 2.3, 0.2 * caso(seme + 4))
/** Una corda che pende fra due punti. */
/** Una corda tesa: più è lunga, più è grossa, se no da lontano si spezza in trattini. */
export const corda = (C, m, a, b, pancia = 0.1, r = 0.009) => C.metti(curvo((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], () => Math.max(r, Math.min(0.018, 0.0028 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))), 7, 18, (u, v) => 1 + 0.18 * Math.sin(u * 3 + v * 120)), m)
