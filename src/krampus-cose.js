// Le cose rimediate dei Krampus: tronchi, balle di paglia, pallet, gomme, lamiere, corna, campanacci, pellicce, bidoni col fuoco.
// Ogni cosa si disegna attorno all'origine del cantiere. I particolari minuti stanno in C.in(1): da lontano non si disegnano.
import * as THREE from 'three'
import { mergeVertices, SASSO } from './edile.js'
import { pezzo, tornio, velo, nuvole, rumore, duefacce, scolpisci, fondiForme, F, caso } from './scultura.js'
import { fusto, vena } from './legno-tondo.js'

export const PI = Math.PI
export { caso, pezzo, tornio, velo, nuvole, rumore }
/** Le tinte del villaggio: legno di recupero di ogni età, ruggine, paglia, pelo. */
export function tinte(M) {
  const l = (h, o) => M.T('legno', h, { neve: 0.12, mosso: 0.16, ...o }), t = (h, o) => M.T('tinta', h, { neve: 0, mosso: 0.06, ...o }), f = (h, o) => M.T('metallo', h, { neve: 0, mosso: 0.08, ...o })
  return { M, assi: [l(0x7d6a58), l(0x8f7f6e), l(0x6a5443), l(0x9a8a78), l(0x5a4638), l(0x84603f)], dentro: [0x9c7a56, 0x8a6a4a, 0xa88862].map((h) => l(h, { neve: 0 })), dipinte: [l(0x7a2a22), l(0x2f4a56), l(0x3c5238), l(0xb09a5e)], tronco: l(0x77624e, { neve: 0.2 }), scorza: l(0x4c3c30, { neve: 0.3 }), arso: t(0x17130f),
    ruggine: f(0x7a4a30), latta: f(0x767b7e, { neve: 0.2 }), ferro: f(0x34302c), gomma: t(0x1d1d1e, { neve: 0.25 }), paglia: t(0xc6a45c, { mosso: 0.12, neve: 0.25 }), stelo: t(0xdcc07c, { mosso: 0.2 }), spago: t(0x8a3a22), osso: t(0xe0d5bc, { mosso: 0.03 }), corno: t(0x4a3a2c), rosso: t(0x8e1c18), nero: t(0x15120f), tela: M.T('tinta', 0x6e6552, { neve: 0.2, mosso: 0.05 }), cuoio: t(0x4a2c1a), ottone: f(0xa07a3a), sasso: { ...M.T('conci', 0x8b857c, { neve: 0.35, mosso: 0.1 }), base: SASSO }, pelo: [t(0x5a4636), t(0x8c7a64), t(0x3a2f28), t(0xb8aa92)], neve: M.neve }
}
/** Disegna in un sistema spostato e girato come si vuole. */
export function gira(C, p, r, fai) { C.pila.push(C.M4.clone()); C.M4.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); fai(); C.M4 = C.pila.pop() }
export const metti = (C, m, g, p = [0, 0, 0], r = [0, 0, 0]) => C.metti(g, m, ...p, ...r)
export const box = (C, m, w, h, d, r, p, g) => metti(C, m, pezzo(w, h, d, r), p, g)
export const tronco = (C, m, a, b, r, r2 = r, seme = 1, o = {}) => C.metti(vena(fusto(a, b, r, r2, { seme, lati: 14, giri: 9, storto: 0.03, sbieco: 0.12, ...o }), m.base.userData.metri ?? 1, seme), m)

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
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); C.metti(g, m)
}
/** Una balla di paglia legata con due spaghi: l'origine sta al centro. */
export function balla(C, K, seme = 1, { l = 1, h = 0.42, p = 0.5 } = {}) {
  const s = seme * 3.3, stretta = (x) => Math.max(0, 1 - Math.abs(Math.abs(x) - l * 0.24) / 0.05)
  C.metti(mossa(l, h, p, 0.045, 0.062, (x, y, z) => 0.045 * (nuvole(x * 9 + s, y * 13, z * 9, 2) - 0.5) + 0.02 * (rumore(x * 34, y * 40 + s, z * 34) - 0.5) - 0.022 * stretta(x)), K.paglia)
  C.in(1, () => {
    for (const x of [-l * 0.24, l * 0.24]) { const a = h / 2 - 0.004, b = p / 2 - 0.004; for (const e of [-1, 1]) { box(C, K.spago, 0.009, 0.009, p * 0.98, 0.003, [x, e * a, 0]); box(C, K.spago, 0.009, h * 0.98, 0.009, 0.003, [x, 0, e * b]) } }
    fili(C, K.stelo, 190, (k) => { const f = Math.floor(caso(k * 1.3 + s) * 5), a = caso(k * 2.1 + s) - 0.5, b = caso(k * 4.7 + s) - 0.5, o = 0.035 + 0.07 * caso(k * 7.9 + s), j = () => (caso(++k * 9.1 + s) - 0.5) * 1.6, S = [[[a * l, h / 2, b * p], [0, 1, 0]], [[a * l, b * h, p / 2], [0, 0, 1]], [[a * l, b * h, -p / 2], [0, 0, -1]], [[l / 2, a * h, b * p], [1, 0, 0]], [[-l / 2, a * h, b * p], [-1, 0, 0]]][f], v = [j() + S[1][0] * 0.5, j() * 0.6 + S[1][1] * 0.5, j() + S[1][2] * 0.5]; return [S[0], v.map((x) => x * o), S[1]] }, 0.0055)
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
  const n = 44, m = 14; C.metti(velo((u, v) => { const a = -u * 2 * PI, b = (v * 2 - 1) * PI * 0.86, c = Math.cos(b), s = Math.sin(b), e = (x, k) => Math.sign(x) * Math.abs(x) ** k; let R = r * 0.77 + e(c, 0.62) * r * 0.23; const batt = Math.abs(v - 0.5) < 0.15, i = Math.round(u * n), j = Math.round(v * m); if (batt && ((i + (j % 2) * 2) % 4 === 0 || j === m / 2)) R -= 0.011; return [Math.cos(a) * R, e(s, 0.7) * l / 2, Math.sin(a) * R] }, n, m), K.gomma)
  C.in(1, () => { if (caso(seme) > 0.6) C.metti(tornio([[r * 0.88, l * 0.46], [r * 0.89, l * 0.49], [r * 0.84, l * 0.5], [r * 0.83, l * 0.47]], { lati: 36, duro: true }), K.osso) })
}
/** Una lamiera ondulata: onde lungo x, lunga in z, piegata e arrugginita. */
export function lamiera(C, m, w, l, seme = 1, piega = 0.03) {
  const o = Math.max(4, Math.round(w / 0.076)); C.metti(duefacce(velo((u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * l; return [x, 0.0095 * Math.sin(u * o * 2 * PI) + piega * (nuvole(x * 1.3 + seme * 5, z * 1.1, seme, 2) - 0.5) - 0.02 * Math.max(0, Math.abs(v * 2 - 1) - 0.9) * 10 * caso(seme + Math.round(u * 4)), z] }, o * 6, 3, false)), m)
}
/** Un corno che gira all'indietro, con gli anelli. `lato` ±1. L'origine è alla radice. */
export function corno(C, m, lato = 1, k = 1, giro = 1) { C.metti(curvo((t) => { const a = t * 2.1 * giro; return [lato * k * (0.10 * t + 0.12 * Math.sin(a * 0.9)), k * 0.42 * Math.sin(a * 0.78), -k * 0.30 * (1 - Math.cos(a))] }, (t) => k * 0.043 * (1 - t) ** 0.72 + 0.002, 14, 40, (a, v) => 1 + 0.055 * Math.sin(v * 95) * (1 - v) + 0.06 * Math.cos(a * 2)), m) }
/** Un teschio di caprone: scolpito, con le orbite e i denti, e due corna vere. Guarda verso +z. */
let _teschio = null
export function teschio(C, K, k = 1) {
  _teschio ??= scolpisci(fondiForme([F.uovo([0, 0.08, -0.03], [0.085, 0.085, 0.1]), F.osso([0, 0.07, 0.03], [0, -0.13, 0.13], 0.066, 0.034), F.uovo([0.066, 0.045, 0.035], [0.026, 0.034, 0.036]), F.uovo([-0.066, 0.045, 0.035], [0.026, 0.034, 0.036]), F.osso([0.035, -0.03, 0.06], [0.02, -0.16, 0.115], 0.024, 0.014), F.osso([-0.035, -0.03, 0.06], [-0.02, -0.16, 0.115], 0.024, 0.014)], 0.03, [F.uovo([0.066, 0.045, 0.062], [0.024, 0.026, 0.034]), F.uovo([-0.066, 0.045, 0.062], [0.024, 0.026, 0.034]), F.uovo([0.013, -0.115, 0.168], [0.009, 0.034, 0.03]), F.uovo([-0.013, -0.115, 0.168], [0.009, 0.034, 0.03])], 0.01), [-0.12, -0.21, -0.16], [0.12, 0.19, 0.2], 0.0085)
  C.metti(_teschio.clone().scale(k, k, k), K.osso); for (const l of [-1, 1]) gira(C, [l * 0.05 * k, 0.13 * k, -0.03 * k], [-0.25, 0, -l * 0.25], () => corno(C, K.corno, l, k * 1.35))
}
/** Un campanaccio di lamiera battuta col batacchio e la cinghia. Pende dall'origine. */
export function campanaccio(C, K, k = 1) {
  C.metti(velo((u, v) => { const a = u * 2 * PI, e = (x) => Math.sign(x) * Math.abs(x) ** 0.62, w = 0.036 + 0.026 * v ** 1.5 - (v > 0.93 ? 0.003 : 0), d = 0.022 + 0.022 * v; const q = v < 0.12 ? v / 0.12 * 0.9 + 0.1 : 1; return [e(Math.cos(a)) * w * q * k, (-0.055 - 0.125 * v ** 0.9 + 0.003 * Math.sin(a * 6 + v * 9)) * k, e(Math.sin(a)) * d * q * k] }, 24, 12), K.ottone)
  C.metti(curvo((t) => [Math.cos(PI * t) * 0.022 * k, (-0.055 + Math.sin(PI * t) * 0.03) * k, 0], () => 0.004 * k, 8, 12), K.ferro); box(C, K.cuoio, 0.03 * k, 0.05 * k, 0.005 * k, 0.002, [0, -0.012 * k, 0]); C.tondo([0, -0.1 * k, 0], [0, -0.185 * k, 0], 0.004 * k, K.ferro, 6); C.metti(new THREE.IcosahedronGeometry(0.011 * k, 2), K.ferro, 0, -0.188 * k, 0)
}
/** Una pelliccia buttata: spessa, mossa, coi ciuffi. Coricata, al centro. */
export function pelliccia(C, K, w, d, seme = 1, h = 0.055, m = K.pelo[Math.floor(caso(seme) * 4)]) {
  const o = (x, z) => 1 - 0.16 * nuvole(Math.atan2(z / d, x / w) * 2.3 + seme, seme, 0, 2); C.metti(mossa(w, h, d, h * 0.45, 0.072, (x, y, z) => 0.03 * (nuvole(x * 7 + seme, y * 7, z * 7, 3) - 0.4) - 0.07 * (1 - o(x, z)) * (Math.abs(y) < h * 0.3 ? 1 : 0)), m)
  C.in(1, () => fili(C, { ...m, c: m.c.clone().multiplyScalar(1.18), mosso: 0.2 }, Math.round(1500 * w * d) + 160, (k) => { const bordo = k < 160, a = caso(k * 1.7 + seme), b = caso(k * 2.9 + seme), l = 0.035 + 0.045 * caso(k * 5.3 + seme); if (bordo) { const e = Math.floor(b * 4), t = a - 0.5, p = [[t * w, 0, d / 2], [t * w, 0, -d / 2], [w / 2, 0, t * d], [-w / 2, 0, t * d]][e], n = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]][e]; return [p, [n[0] * l + 0.02 * (b - 0.5), -0.02, n[2] * l + 0.02 * (a - 0.5)], [n[0] * 0.5, 0.8, n[2] * 0.5]] } return [[(a - 0.5) * w * 0.96, h / 2 + 0.008, (b - 0.5) * d * 0.96], [0.03 * (caso(k + 3) - 0.5) + 0.02, l * 0.55, 0.05 * caso(k + 7) + 0.015], [0.2, 0.95, 0.2]] }, 0.007))
}
/** Neve posata su un piano inclinato: `p(u, v)` il punto, `n` il verso in su. Il bordo è rotto, lo spessore cambia. */
export function neveSu(C, m, p, n, lu, lv, alto, seme = 1, passo = 0.16) {
  const nu = Math.max(8, Math.round(lu / passo)), nv = Math.max(8, Math.round(lv / passo)); C.metti(velo((u, v) => { const e = 0.05 + 0.10 * nuvole(u * lu * 1.3 + seme, v * lv * 1.3, seme * 2, 2), a = u + (0.5 - u) * e * Math.abs(2 * u - 1) ** 3 * 2, b = v + (0.5 - v) * e * Math.abs(2 * v - 1) ** 3 * 2, bordo = Math.min(1, Math.min(u, 1 - u) * lu / (alto * 1.1), Math.min(v, 1 - v) * lv / (alto * 1.1)), s = alto * Math.sqrt(1 - (1 - bordo) ** 2) * (0.7 + 0.6 * nuvole(a * lu * 0.8 + seme * 3, b * lv * 0.8, 3, 3)), q = p(a, b); return q.map((x, i) => x + n[i] * (s - 0.01)) }, nu, nv, false), m)
}
/** Un cumulo spinto dal vento: ripido da una parte, con la cresta. Origine a terra al centro, `suolo(a, b)` la quota. */
export function duna(C, m, w, d, alto, seme, suolo = () => 0, passo = 0.3) {
  const nu = Math.round(w / passo), nv = Math.round(d / passo); C.metti(velo((u, v) => { const x = (u - 0.5) * w, z = (v - 0.5) * d, r = Math.min(1, Math.hypot(2 * u - 1, (2 * v - 1) * 1.04)), k = (1 - r * r) ** 1.4, t = Math.min(1, Math.max(0, v + 0.12 * Math.sin(u * 7 + seme))), cresta = t < 0.58 ? (t / 0.58) ** 1.7 : 1 - ((t - 0.58) / 0.42) ** 0.8; return [x, suolo(x, z) - 0.06 + alto * k * (0.45 + 0.75 * Math.max(0, cresta)) * (0.82 + 0.36 * nuvole(x * 0.7 + seme, z * 0.7, seme, 3)) + 0.018 * k * Math.sin(z * 9 + 3 * nuvole(x + seme, z, 1, 2)), z] }, nu, nv, false), m)
}
/** Un bidone di latta col fuoco dentro. */
export function bidone(C, K, seme = 1, vampa = 0.75) {
  C.metti(tornio([[0, 0.01], [0.27, 0.01], [0.285, 0], [0.29, 0.02], [0.283, 0.035], [0.283, 0.28], [0.294, 0.295], [0.283, 0.31], [0.283, 0.56], [0.294, 0.575], [0.283, 0.59], [0.283, 0.84], [0.293, 0.855], [0.288, 0.87], [0.276, 0.86], [0.272, 0.62], [0, 0.6]], { lati: 36, duro: true, storto: (a, v, r) => r * (1 + 0.012 * Math.sin(a * 3 + seme * 5 + v * 7)) }), K.ruggine)
  C.in(1, () => { for (let k = 0; k < 14; k++) { const a = k * 0.449, y = 0.16 + (k % 2) * 0.07; metti(C, K.M.brace, new THREE.CylinderGeometry(0.018, 0.018, 0.004, 9), [Math.cos(a) * 0.284, y, Math.sin(a) * 0.284], [0, -a, PI / 2]) } }); for (let k = 0; k < 4; k++) { const a = k * 1.7 + seme; tronco(C, K.arso, [Math.cos(a) * 0.17, 0.6, Math.sin(a) * 0.17], [-Math.cos(a) * 0.12, 1.02 + 0.1 * caso(k + seme), -Math.sin(a) * 0.1], 0.036, 0.03, k + seme * 3) }
  if (vampa) C.fuma(0, 0.72, 0, vampa)
}
/** Un sasso. */
export const sasso = (C, K, w, h, d, seme, p, m = K.sasso) => C.metti(mossa(w, h, d, Math.min(w, h, d) * 0.42, Math.max(w, d) / 7, (x, y, z) => w * (0.22 * (nuvole(x / w * 2.1 + seme, y / h * 2, z / d * 2.1, 3) - 0.5))), m, ...p, 0.2 * caso(seme), seme * 2.3, 0.2 * caso(seme + 4))
/** Una corda che pende fra due punti. */
export const corda = (C, m, a, b, pancia = 0.1, r = 0.009) => C.metti(curvo((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], () => r, 7, 18, (u, v) => 1 + 0.18 * Math.sin(u * 3 + v * 120)), m)
