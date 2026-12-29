// Scolpisce la mano nuda e il guanto attorno alle ossa delle persone e li scrive in public/mani/mani.bin.
//   node strumenti/mani/scolpisci.mjs
// Si lavora in millimetri nel sistema (u, v, w) dal polso: u verso le dita, v verso il pollice, w verso il palmo. Nel file finisce la mano destra
// nel sistema del gioco (origine nel pugno, y lungo il bastone, −z le nocche, +x il dorso), con le dita distese e appena aperte.
import { readFileSync, writeFileSync } from 'node:fs'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
const D = JSON.parse(readFileSync('public/gente/persone.json')), O = Object.fromEntries(D.ossa.map(([n, , x, y, z]) => [n, [x, y, z]]))
const men = (a, b) => a.map((v, i) => v - b[i]), piu = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), per = (a, k) => a.map((v) => v * k), pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lun = (a) => Math.hypot(...a), uni = (a) => per(a, 1 / (lun(a) || 1))
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, G = (x, s) => Math.exp(-(x * x) / (s * s)), lim = (x, a, b) => Math.min(b, Math.max(a, x))
// il sistema della mano: lo stesso di Posa.M in src/persone-ossa.js
const H = O.R_Hand, d = uni(men(O.R_Finger2, H)); let n = uni(cro(d, men(O.R_Finger4, O.R_Finger1))); if (n[0] - n[1] * 0.4 < 0) n = per(n, -1); const y = cro(d, n), loc = (p) => { const q = men(p, H); return [pun(q, d), pun(q, y), pun(q, n)].map((v) => v * 1000) }
const RIPOSO = [0, 1, 2, 3, 4].map((k) => ['', '1', '2'].map((g) => loc(O[`R_Finger${k}${g}`])))
export const PUNTA = [27, 23.5, 24.5, 23.5, 20.5]   // dall'ultima nocca alla punta
const APERTE = [0, 7, 0.5, -7, -15]
// la posa in cui si scolpisce: dita dritte e un po' aperte (il pollice resta com'è)
const POSA = RIPOSO.map((f, k) => { if (!k) { const v = uni(men(f[2], f[1])); return [...f, piu(f[2], v, PUNTA[0])] } const a = APERTE[k] * Math.PI / 180, o = [f[0]]; [[0, 1], [1, 2], [2, 3]].forEach(([i, j], g) => { const l = j < 3 ? lun(men(f[j], f[i])) : PUNTA[k], w = [0.1, 0.16, 0.2][g], v = uni([Math.cos(a), Math.sin(a), w]); o.push(piu(o[g], v, l)) }); return o })
/** La rotazione più corta fra due versi (quaternione). */
const gira = (a, b) => { const q = [...cro(a, b), 1 + pun(a, b)], l = Math.hypot(...q); return q.map((v) => v / l) }

const cono = (a, b, r0, r1) => { const v = men(b, a), l = pun(v, v) || 1; return (p) => { const q = men(p, a), t = lim(pun(q, v) / l, 0, 1); return Math.hypot(q[0] - v[0] * t, q[1] - v[1] * t, q[2] - v[2] * t) - (r0 + (r1 - r0) * t) } }
const uovo = (c, r) => { const m = Math.min(...r); return (p) => { const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]], k = Math.hypot(...q); const g = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]) || 1e-6; return k < 0.05 ? -m : k * (k - 1) / g } }
const mor = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }, scava = (a, b, k) => -mor(-a, b, k)
/** Distanza da una spezzata, col punto più vicino lungo la via (0..n). */
const via = (L) => (p) => { let m = 1e9, s = 0; for (let i = 0; i + 1 < L.length; i++) { const v = men(L[i + 1], L[i]), q = men(p, L[i]), t = lim(pun(q, v) / pun(v, v), 0, 1), e = Math.hypot(q[0] - v[0] * t, q[1] - v[1] * t, q[2] - v[2] * t); if (e < m) { m = e; s = i + t } } return [m, s] }

const TIPI = {
  nuda: { r: [[13, 11.2, 10.6, 9.2], [10, 9.3, 8.3, 7.2], [10.2, 9.6, 8.5, 7.4], [9.8, 9.1, 8.1, 7], [8.6, 7.9, 7.1, 6.2]], k: 4, mano: 0 },
  guanto: { r: [[16.8, 15, 13.8, 12.2], [12.9, 12.4, 11.6, 10.4], [13.1, 12.6, 11.8, 10.6], [12.7, 12.2, 11.4, 10.2], [11.6, 11.1, 10.4, 9.4]], k: 5, mano: 4 },
}
/** Un dito: tre falangi coi polpastrelli, le nocche e, sul guanto, le imbottiture strette alle cuciture. */
function dito(k, T, gu) {
  const P = POSA[k], r = T.r[k], punta = piu(P[3], uni(men(P[3], P[2])), -r[3]), v = uni(men(P[2], P[1])), lat = uni(cro([0, 0, 1], v)), palmo = k ? uni(cro(v, lat)) : PALMO0
  const ossi = [cono(P[0], P[1], r[0], r[1]), cono(P[1], P[2], r[1], r[2]), cono(P[2], punta, r[2], r[3])], mezzo = (a, b, t = 0.5) => piu(piu(P[a], men(P[b], P[a]), t), palmo, 0)
  const polp = gu ? [] : [uovo(piu(mezzo(0, 1, 0.55), palmo, 2.4), rad(v, palmo, 12, r[0] * 0.9, r[0] * 0.86)), uovo(piu(mezzo(1, 2), palmo, 2), rad(v, palmo, 9.5, r[1] * 0.9, r[1] * 0.88)), uovo(piu(piu(P[2], v, PUNTA[k] * 0.52), palmo, 1.8), rad(v, palmo, PUNTA[k] * 0.44, r[3] * 1.02, r[3] * 0.92))]
  const nocca = gu ? [] : [uovo(piu(P[1], palmo, -1.3), rad(v, palmo, 10, r[1] * 0.98, r[1] * 0.88))]
  return (p) => { let q = 1e9; for (const f of ossi) q = mor(q, f(p), T.k); for (const f of polp) q = mor(q, f(p), 5); for (const f of nocca) q = mor(q, f(p), 5)
    const [s, c, l] = lungo(k, p), J = [P[1], P[2]].map((j) => pun(men(p, j), v))
    if (gu) { if (s > 0.12) { for (const a of J) q += 1.15 * G(a, 2.1) + 0.5 * G(a, 5) * Math.max(0, c); q -= 0.55 * Math.max(0, -c) * Math.sin(Math.PI * (s % 1)) ; q += 0.55 * G(Math.abs(l) - 0.72, 0.09) } }
    else for (const a of J) q += (c > 0 ? 0.7 * c * G(a, 2.4) : 0)
    return q }
}
// raggi di un uovo allineato agli assi u v w: basta, le dita sono quasi dritte
const rad = (v, p, a, b, c) => { const o = [0, 0, 0], l = uni(cro(v, p)); for (let i = 0; i < 3; i++) o[i] = Math.hypot(v[i] * a, l[i] * b, p[i] * c); return o }
// il pollice guarda di lato: il suo palmo è verso le altre dita e verso il basso
const v0 = uni(men(POSA[0][2], POSA[0][1])), PALMO0 = uni(((g) => men(g, per(v0, pun(g, v0))))([0.25, -0.62, 0.72]))
/** Dove sta un punto lungo un dito: [falange 0..3, −1 dorso … 1 palmo, di fianco −1..1]. */
function lungo(k, p) {
  const P = POSA[k]; let m = 1e9, o = null; for (let g = 0; g < 3; g++) { const v = men(P[g + 1], P[g]), l = lun(v), e = per(v, 1 / l), q = men(p, P[g]), t = pun(q, e) / l, tt = lim(t, g ? 0 : -9, g < 2 ? 1 : 1.2), z = men(q, per(e, tt * l)), dd = lun(z); if (dd < m - 1e-6) { m = dd; const lat = k ? uni(cro([0, 0, 1], e)) : uni(cro(PALMO0, e)), pa = k ? cro(e, lat) : PALMO0, a = pun(z, lat), b = pun(z, pa), h = Math.hypot(a, b) || 1; o = [g + tt, b / h, a / h, dd, a, t * l] } } return o
}
function mano(tipo) {
  const T = TIPI[tipo], gu = tipo === 'guanto', g = T.mano, dita = [0, 1, 2, 3, 4].map((k) => dito(k, T, gu)), M = [1, 2, 3, 4].map((k) => POSA[k][0])
  const carpi = [[6, 11, 2], [5, 4, 2], [5, -5, 2], [6, -13, 3]], corpo = M.map((m, i) => cono(carpi[i], [m[0] - 2, m[1], 1.6 + (i === 3 ? 2 : 0)], [13.4, 13.8, 13.4, 12.4][i] + g * 0.8, [12, 12.4, 12, 10.8][i] + g))
  const tenar = [cono([16, 15, 7], [46, 40, 26], 12.5 + g * 0.8, 11.5 + g), uovo([37, 19, 10], [30, 15.5 + g, 11.8 + g * 0.7])], ipo = [uovo([42, -27, 8], [37, 12.5 + g, 12.5 + g * 0.8]), uovo([84, -8, 6], [14, 38 + g, 9.5 + g])]
  const tela = [cono([44, 33, 18], [80, 26, 6], 8.5 + g * 0.6, 7 + g)], reti = [0, 1, 2].map((i) => cono([M[i][0] + 7, M[i][1], 3], [M[i + 1][0] + 7, M[i + 1][1], 3], 7 + g * 0.7, 7 + g * 0.7))
  const polso = [cono([4, 7, 1], [-110, 14, -2], 17.5 + g, 24 + g), cono([4, -7, 1], [-110, -18, -2], 17 + g, 23 + g)], ulna = uovo([-14, -18, -8], [10, 8, 8.6])
  const nocche = M.map((m, i) => uovo([m[0] - 1, m[1], -4.5], [11, 8.6, 8 + [0.3, 0.7, 0.4, 0][i]])), fossa = uovo([60, -4, 47], [40, 26, 33])
  const tendini = M.map((m) => via([[18, m[1] * 0.35, -10], [55, m[1] * 0.75, -12], [m[0], m[1], -13]])), vene = [[[8, -12, -14], [30, -20, -14], [52, -14, -14], [72, -11, -13], [90, -11, -10]], [[52, -14, -14], [70, -31, -12], [82, -31, -8]], [[30, -20, -14], [46, 2, -14], [66, 11, -13], [86, 11, -10]], [[4, 14, -14], [28, 20, -12], [46, 2, -14]], [[-60, 6, -20], [-30, 14, -19], [4, 14, -14]]].map(via)
  const pal = (p) => { let q = 1e9; for (const f of corpo) q = mor(q, f(p), 11); for (const f of tenar) q = mor(q, f(p), 10); for (const f of ipo) q = mor(q, f(p), 10); for (const f of tela) q = mor(q, f(p), 12); for (const f of reti) q = mor(q, f(p), 7); q = mor(q, mor(polso[0](p), polso[1](p), 16), 16); q = scava(q, fossa(p), gu ? 16 : 12)
    if (!gu) { for (const f of nocche) q = mor(q, f(p), 9); q = mor(q, ulna(p), 12); if (p[2] < 0) { const k = S(0, -7, p[2]); for (const f of tendini) { const [e, s] = f(p); q -= k * 0.6 * G(e, 3.8) * S(0, 0.6, s) } for (const f of vene) q -= k * 0.26 * G(f(p)[0], 3) } else { const k = S(2, 8, p[2]); for (const [L, a] of PIEGHE) q += k * a * G(via2(L, p), 3) } }
    else { for (const f of nocche) q = mor(q, f(p) - g * 0.9, 8); if (p[2] < 2) { const a = S(2, -6, p[2]); q -= a * 0.9 * S(20, 34, p[0]) * S(82, 66, p[0]); q += a * 0.9 * (G(p[0] - 74, 1.6) + G(p[0] - 27, 1.8)) ; for (const l of [11.8, -11, -31]) q += a * 0.7 * G(p[1] - l * S(0, 95, p[0] + 20), 1.5) * S(27, 32, p[0]) * S(74, 68, p[0]) } else q += 0.6 * S(2, 9, p[2]) * G(tenarCucito(p), 1.6) }
    return q }
  const tutto = (p) => { const b = pal(p); let q = b; const a = dita.map((f) => f(p)); q = mor(q, a[0], gu ? 9 : 8); let m = 1e9; for (let k = 1; k < 5; k++) m = Math.min(m, mor(b, a[k], gu ? 5 : 6)); return Math.min(q, m) }
  return { tutto, dita, pal }
}
// le tre pieghe del palmo (v, u) e la cucitura attorno al pollice del guanto
const PIEGHE = [[[[88, 20], [80, 0], [76, -14], [73, -36]], 0.55], [[[74, 31], [66, 12], [55, -8], [47, -26]], 0.55], [[[78, 28], [62, 16], [40, 6], [16, 3]], 0.7]].map(([L, a]) => [curva(L), a])
function curva(L) { const o = []; for (let i = 0; i + 1 < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], e = L[Math.min(L.length - 1, i + 2)]; for (let t = 0; t < 1; t += 0.2) o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3))) } o.push(L.at(-1)); return o }
function via2(L, p) { let m = 1e9; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], x = b[0] - a[0], z = b[1] - a[1], t = lim(((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z), 0, 1); m = Math.min(m, Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - z * t)) } return m }
const TEN = curva([[84, 26], [66, 11], [44, 3], [18, 6]]), tenarCucito = (p) => via2(TEN, p)

/** Reti di superficie, coi vertici riportati sulla forma. */
function rete(f, da, a, q) {
  const N = [0, 1, 2].map((i) => Math.ceil((a[i] - da[i]) / q) + 1), [X, Y, Z] = N, V = new Float32Array(X * Y * Z), id = (i, j, k) => i + X * (j + Y * k); { // prima a passi larghi: si guarda fitto solo vicino alla pelle
    const g = 4; for (let k = 0; k < Z; k += g) for (let j = 0; j < Y; j += g) for (let i = 0; i < X; i += g) { const c = f([da[0] + (i + 1.5) * q, da[1] + (j + 1.5) * q, da[2] + (k + 1.5) * q]), lontano = Math.abs(c) > 4.2 * q; for (let z = k; z < Math.min(Z, k + g); z++) for (let h = j; h < Math.min(Y, j + g); h++) for (let e = i; e < Math.min(X, i + g); e++) V[id(e, h, z)] = lontano ? c : f([da[0] + e * q, da[1] + h * q, da[2] + z * q]) } }
  const I = new Int32Array(X * Y * Z).fill(-1), P = [], F = [], C = []
  for (let k = 0; k + 1 < Z; k++) for (let j = 0; j + 1 < Y; j++) for (let i = 0; i + 1 < X; i++) { let m = 0; for (let c = 0; c < 8; c++) { C[c] = V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (C[c] < 0) m |= 1 << c } if (!m || m === 255) continue; const s = [0, 0, 0]; let t = 0; for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b) && C[c] < 0 !== C[c | b] < 0) { const w = C[c] / (C[c] - C[c | b]); s[0] += (c & 1) + (b === 1 ? w : 0); s[1] += (c >> 1 & 1) + (b === 2 ? w : 0); s[2] += (c >> 2) + (b === 4 ? w : 0); t++ } I[id(i, j, k)] = P.length; P.push([da[0] + (i + s[0] / t) * q, da[1] + (j + s[1] / t) * q, da[2] + (k + s[2] / t) * q]) }
  const quad = (a, b, c, e, g) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; const L = [a, b, c, e], D = (i, j) => lun(men(P[L[i]], P[L[j]])); const t = D(0, 2) <= D(1, 3) ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]; for (const [i, j, k] of t) F.push(g ? [L[i], L[j], L[k]] : [L[i], L[k], L[j]]) }
  for (let k = 1; k + 1 < Z; k++) for (let j = 1; j + 1 < Y; j++) for (let i = 1; i + 1 < X; i++) { const s = V[id(i, j, k)] < 0; if (s !== V[id(i + 1, j, k)] < 0) quad(I[id(i, j - 1, k - 1)], I[id(i, j, k - 1)], I[id(i, j, k)], I[id(i, j - 1, k)], s); if (s !== V[id(i, j + 1, k)] < 0) quad(I[id(i - 1, j, k - 1)], I[id(i - 1, j, k)], I[id(i, j, k)], I[id(i, j, k - 1)], s); if (s !== V[id(i, j, k + 1)] < 0) quad(I[id(i - 1, j - 1, k)], I[id(i, j - 1, k)], I[id(i, j, k)], I[id(i - 1, j, k)], s) }
  const norma = (p, e = 0.5) => uni([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return f(a) - f(b) })); for (let g = 0; g < 3; g++) for (let i = 0; i < P.length; i++) P[i] = piu(P[i], norma(P[i], 0.8), -lim(f(P[i]), -q, q))
  return { P, F, N: P.map((p) => norma(p)) }
}
const cresce = (a, b, x) => S(a, b, x)
/** Pesi delle ossa (0 mano, 1..15 falangi, 16 avambraccio) e coordinate per il disegno. */
function veste(p, M) {
  const W = new Float64Array(17); let tipo = 1, seg = 0, lat = 0, fia = 0, giu = 9; const a = M.dita.map((f) => f(p)); let m = 1, best = 1e9; for (let k = 1; k < 5; k++) if (a[k] < best) { best = a[k]; m = k }
  const L0 = lungo(0, p), tp = S(24, 9, a[0] + 9 - 9 * S(1, 1.2, L0[0])) * cresce(-0.25, 0.75, L0[0]); let resto = 1
  if (a[0] < best || L0[0] < 1) { const w1 = cresce(0.72, 1.24, L0[0]), w2 = cresce(1.8, 2.18, L0[0]), t = L0[0] > 0.95 && a[0] < 3 ? Math.max(tp, S(0.95, 1.25, L0[0])) : tp; if (a[0] < best + 6 || p[1] > 10) { W[1] += t * (1 - w1); W[2] += t * w1 * (1 - w2); W[3] += t * w1 * w2; resto -= t } if (a[0] < best && a[0] < 2.2 && L0[0] > 1.02) { tipo = 2; seg = L0[0]; lat = L0[1]; fia = L0[2]; giu = PUNTA[0] - L0[5] } }
  // le quattro dita: chi è vicino a due (la rete fra le dita) segue tutte e due
  let so = 0; const q = [0, 0, 0, 0, 0]; for (let k = 1; k < 5; k++) { q[k] = Math.exp(-(a[k] - best) / 1.6); so += q[k] }
  for (let k = 1; k < 5; k++) { const l = lungo(k, p), P = POSA[k], v0 = uni(men(P[1], P[0])), s0 = pun(men(p, P[0]), v0), e = q[k] / so * resto, w0 = S(-9, 11, s0 + (p[2] < 0 ? 0 : -2)), w1 = S(-5, 5, (l[0] - 1) * lun(men(P[l[0] < 1 ? 1 : 2], P[l[0] < 1 ? 0 : 1]))), w2 = S(-4.2, 4.2, (l[0] - 2) * (l[0] < 2 ? lun(men(P[2], P[1])) : PUNTA[k])); const b = 1 + k * 3; W[0] += e * (1 - w0); W[b] += e * w0 * (1 - w1); W[b + 1] += e * w0 * w1 * (1 - w2); W[b + 2] += e * w0 * w1 * w2; if (k === m && a[k] < 1.6 && s0 > 6 && tipo === 1) { tipo = 2 + k; seg = l[0]; lat = l[1]; fia = l[2]; giu = PUNTA[k] - (l[0] >= 2 ? l[5] : -9) } }
  const av = S(10, -14, p[0]); if (av > 0) { for (let i = 0; i < 16; i++) W[i] *= 1 - av; W[16] = av }
  const s = W.reduce((x, z) => x + z, 0), or = [...W.keys()].sort((x, z) => W[z] - W[x]).slice(0, 4), t = or.reduce((x, i) => x + W[i], 0); return { o: or, w: or.map((i) => W[i] / t), tipo, seg, lat, fia, giu, s }
}
const X0 = 26, Z0 = 95, Y0 = 0, gioco = (p) => [X0 - p[2], p[1] + Y0, Z0 - p[0]], giocoV = (p) => [-p[2], p[1], -p[0]]
const FINEZZA = [['nuda', 0, 2.8], ['nuda', 1, 4.2], ['guanto', 0, 2.9], ['guanto', 1, 4.4]]
function fai([tipo, liv, q]) {
  const M = mano(tipo), fondo = tipo === 'nuda' ? -88 : -24, taglio = (p) => Math.max(M.tutto(p), fondo + 0.01 - p[0]), R = rete(taglio, [fondo - 5, -66, -34], [200, 92, 78], q), giu = (i) => R.P[i][0] < fondo + 0.8 && R.N[i][0] < -0.7
  const F = R.F.filter((f) => !(giu(f[0]) && giu(f[1]) && giu(f[2]))), vivi = new Map(); for (const f of F) for (const i of f) if (!vivi.has(i)) vivi.set(i, vivi.size)
  const V = []; for (const i of vivi.keys()) { const p = R.P[i], no = R.N[i], z = veste(p, M); let ao = 0; for (const [h, k] of [[2, 0.2], [5, 0.12], [10, 0.05], [18, 0.02]]) ao += Math.max(0, h - M.tutto(piu(p, no, h))) * k; if (z.tipo === 1) { z.lat = no[2]; z.fia = no[1] } V.push({ p: gioco(p), n: giocoV(no), ...z, ao: lim(1 - ao * 0.55, 0.2, 1) }) }
  // la protezione sulle nocche del guanto: una placca morbida con quattro gobbe, appoggiata sulla stoffa e ferma sulla mano
  if (tipo === 'guanto') { const na = liv ? 24 : 44, nb = liv ? 7 : 12, da = V.length, h = (p) => { let w = -60; for (let i = 0; i < 40; i++) { const e = M.tutto([p[0], p[1], w]); if (e < 0.02) break; w += e * 0.8 } return w }
    const pl = (a, b) => { const v = 33 - 80 * a, x = b * 2 - 1, y = a * 2 - 1, u = 92.5 - 11 * S(0.45, 1, a) - 2 * S(0.35, 0, a) - x * (10.5 - 3.5 * y * y), g = 0.5 + 0.5 * Math.cos((v - 23.3) / 21.3 * Math.PI * 2), o = Math.max(0, 1 - Math.max(Math.abs(x) ** 5, Math.abs(y) ** 9)); return [u, v, h([u, v]) - 3.4 * o ** 0.35 * (0.5 + 0.5 * g) + 0.7 - 0.35 * o * (Math.abs(((v - 23.3) / 21.3 % 1 + 1) % 1 - 0.5) < 0.07 ? 1 : 0)] }
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const a = i / na, b = j / nb, p = pl(a, b), e = 0.004, x = men(pl(Math.min(1, a + e), b), pl(Math.max(0, a - e), b)), z = men(pl(a, Math.min(1, b + e)), pl(a, Math.max(0, b - e))); let no = uni(cro(x, z)); if (no[2] > 0) no = per(no, -1); V.push({ p: gioco(p), n: giocoV(no), o: [0, 1, 2, 3], w: [1, 0, 0, 0], tipo: 9, seg: b, lat: a, fia: 0, giu: 9, ao: 1 }) }
    let P9 = []; for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const q = da + j * (na + 1) + i; P9.push([q, q + 1, q + na + 1], [q + 1, q + na + 2, q + na + 1]) } var placca = P9 }
  const giusto = (f) => { const [a, b, c] = f.map((x) => V[x]); return pun(cro(men(b.p, a.p), men(c.p, a.p)), piu(piu(a.n, b.n), c.n)) < 0 ? [f[0], f[2], f[1]] : f }
  const I = F.flatMap((f) => f.map((i) => vivi.get(i))); let k = 0; for (let j = 0; j < I.length; j += 3) { const [a, b, c] = [I[j], I[j + 1], I[j + 2]].map((x) => V[x]); k += Math.sign(pun(cro(men(b.p, a.p), men(c.p, a.p)), a.n)) } if (k < 0) for (let j = 0; j < I.length; j += 3) [I[j + 1], I[j + 2]] = [I[j + 2], I[j + 1]]; for (const f of placca ?? []) I.push(...giusto(f))
  return { V, I }
}
if (!isMainThread) { parentPort.postMessage(fai(workerData)); process.exit() }
const fatti = await Promise.all(FINEZZA.map((q) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: q }).on('message', ok).on('error', no))))
const pezzi = {}, V = [], I = []; fatti.forEach((z, k) => { const [tipo, liv] = FINEZZA[k]; pezzi[tipo + liv] = [V.length, z.V.length, I.length, z.I.length]; for (const v of z.V) V.push(v); for (const i of z.I) I.push(i); console.log(tipo, liv, z.V.length, 'vertici') }); const nv = V.length
const PASSO = 28, B = Buffer.alloc(nv * PASSO + I.length * 2), i16 = (v) => Math.round(lim(v, -32767, 32767)); V.forEach((v, k) => { const o = k * PASSO; v.p.forEach((x, i) => B.writeInt16LE(i16(x * 100), o + i * 2)); B.writeInt16LE(i16(v.seg * 8000), o + 6); B.writeInt16LE(i16(v.lat * 32000), o + 8); B.writeInt16LE(i16(v.fia * 32000), o + 10); B.writeInt16LE(i16(v.giu * 300), o + 12); v.n.forEach((x, i) => B.writeInt8(Math.round(x * 127), o + 14 + i)); B[o + 17] = Math.round(v.ao * 255); v.o.forEach((x, i) => (B[o + 18 + i] = x)); let s = 0; v.w.forEach((x, i) => { const z = i ? Math.round(x * 255) : 0; B[o + 22 + i] = z; s += z }); B[o + 22] = 255 - s; B[o + 26] = v.tipo }); I.forEach((x, k) => B.writeUInt16LE(x, nv * PASSO + k * 2))
// la posa scolpita, per legare le ossa: posizione e rotazione (nel sistema del gioco) di ogni falange
const lega = POSA.flatMap((P, k) => [0, 1, 2].map((g) => { const f = RIPOSO[k], a = uni(g < 2 ? men(f[g + 1], f[g]) : men(f[2], f[1])), b = uni(men(P[g + 1], P[g])); return { p: gioco(P[g]).map((x) => +(x / 1000).toFixed(6)), q: gira(uni(giocoV(a)), uni(giocoV(b))).map((x) => +x.toFixed(6)) } }))
writeFileSync('public/mani/mani.bin', B); writeFileSync('public/mani/mani.json', JSON.stringify({ passo: PASSO, vertici: nv, pezzi, polso: gioco([0, 0, 0]).map((x) => x / 1000), lega, punta: PUNTA.map((x) => x / 1000), raggi: Object.fromEntries(Object.entries(TIPI).map(([n, t]) => [n, t.r.map((r) => r.map((x) => +(x / 1000).toFixed(5)))])) })); console.log(B.length, 'byte')
