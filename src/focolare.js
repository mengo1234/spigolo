// Il fuoco della Rinneralm sotto il portale d'acciaio: anello di lamiera calandrata con la saldatura e i piedi, cenere e ciocchi che bruciano,
// la cappa a campana appesa con tre tiranti, le piastre imbullonate ai nodi del telaio e la neve sulle travi. Coordinate del portale, terra a y = 0.
import * as THREE from 'three'
import { giro } from './arredi-fini.js'
import { fusto, vena, filoDiNeve } from './legno-tondo.js'

const PI = Math.PI, caso = (n) => { const v = Math.sin(n * 91.3 + 7.7) * 43758.5453; return v - Math.floor(v) }
/** Lo strato «luce» accende anche il grigio: le parti spente sono quasi nere, se no sembrano cristalli. */
/** Un pezzo di brace: sasso di carbone irregolare, crosta grigia di cenere sopra e rosso vivo nelle crepe e sotto. `vivo` da 0 a 1. */
function tizzone(C, M, p, l, seme, vivo) {
  const F = C.foglio(M.brace), NA = 9, NR = 6, sx = 0.8 + 0.7 * caso(seme * 2.1), sz = 0.7 + 0.5 * caso(seme * 4.7), sy = 0.6 + 0.35 * caso(seme * 6.1), g = caso(seme * 9) * 6.28, cg = Math.cos(g), sg = Math.sin(g)
  const P = (i, j) => { const a = (i % NA) / NA * 2 * PI, b = j / NR * PI, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], capo = j === 0 || j === NR, r = l * (0.80 + 0.42 * caso(seme + (capo ? 0 : i % NA) * 3.3 + j * 8.9)), x = d[0] * r * sx, z = d[2] * r * sz, q = caso(seme * 5 + (capo ? 0 : i % NA) * 7.7 + j * 2.3), crepa = q > 0.62 ? 1 : 0, caldo = vivo * (0.10 + 0.9 * Math.max(crepa, 0.6 - 0.75 * d[1])), cenere = 0.004 + 0.010 * Math.max(0, d[1]) * q
    return [[p[0] + x * cg + z * sg, p[1] + d[1] * r * sy, p[2] - x * sg + z * cg], [d[0] * cg + d[2] * sg, d[1], -d[0] * sg + d[2] * cg], [Math.min(0.9, cenere + 0.95 * caldo * caldo), cenere * 0.97 + 0.15 * caldo ** 3, cenere * 0.9 + 0.004 * caldo ** 4, 0]] }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const T of [j ? [a, b, c] : null, j < NR - 1 ? [a, c, d] : null]) if (T) { const da = F.n; C.tri(F, T[0][2], ...T.map((q) => q[0]), ...T.map((q) => q[1]), [0, 0], [0, 0], [0, 0]); T.forEach((q, k) => { for (let w = 0; w < 4; w++) F.v[da + k * 13 + 8 + w] = q[2][w] }) } }
}
export function focolare(C, M, Q) {
  const nero = { ...M.ferro, neve: 0.12 }, bruciato = { ...M.ferro, c: M.ferro.c.clone().lerp(new THREE.Color(0x4a3a30), 0.45), neve: 0 }
  // l'anello: battiscopa rientrato, lamiera, tubo di bordo, dentro la parete arrostita
  giro(C, nero, [[0.82, 0], [0.82, 0.07], [0.9, 0.075], [0.9, 0.49]], 48); giro(C, nero, [[0.9, 0.49], [0.917, 0.497], [0.925, 0.515], [0.917, 0.533], [0.9, 0.54], [0.878, 0.533]], 48); giro(C, bruciato, [[0.878, 0.533], [0.868, 0.5], [0.862, 0.34]], 36)
  { // il letto di cenere: gobbe e buche, grigio chiaro dove è fresca, nero di carbone verso il fuoco
    const m = { ...M.cemento, neve: 0 }, F = C.foglio(m), NA = 40, NR = 9, letto = (i, j) => { const a = (i % NA) / NA * 2 * PI, r = 0.864 * j / NR, q = 0.018 * Math.sin(a * 5 + r * 9) + 0.014 * Math.sin(a * 9 - r * 17 + 2) + 0.010 * Math.sin(a * 3 + r * 31); return [Math.cos(a) * r, 0.435 - 0.09 * (r / 0.864) ** 2 + q * Math.min(1, r * 5) * (1 - 0.5 * (r / 0.864) ** 6), Math.sin(a) * r] }
    const punto = (i, j) => { const p = letto(i, j), A = letto(i + 1, j), B = letto(i + NA - 1, j), D = letto(i, Math.min(NR, j + 1)), E = letto(i, Math.max(0, j - 1)), u = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], v = [D[0] - E[0], D[1] - E[1], D[2] - E[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); n = l < 1e-6 ? [0, 1, 0] : n.map((q) => q / l * (n[1] < 0 ? -1 : 1)); const r = Math.hypot(p[0], p[2]), k = (0.05 + 0.13 * caso(i % NA * 3.1 + j * 7.7)) * (0.30 + 0.9 * Math.min(1, r / 0.7)); return [p, n, [k * 1.02, k, k * 0.96, 0]] }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = punto(i, j), b = punto(i + 1, j), c = punto(i + 1, j + 1), d = punto(i, j + 1); for (const T of j ? [[a, b, c], [a, c, d]] : [[a, c, d]]) { const da = F.n; C.tri(F, T[0][2], ...T.map((q) => q[0]), ...T.map((q) => q[1]), ...T.map((q) => [q[0][0] / 3, q[0][2] / 3])); T.forEach((q, k) => { for (let w = 0; w < 4; w++) F.v[da + k * 13 + 8 + w] = q[2][w] }) } }
  }
  C.in(1, () => {
    C.tondo([0.902, 0.08, 0], [0.902, 0.49, 0], 0.006, bruciato, 6) // il cordone di saldatura
    for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; C.entro(Math.cos(a) * 0.9, 0.3, Math.sin(a) * 0.9, -a + PI / 2, () => { C.scatola(0.13, 0.05, 0.02, nero, 0, 0, 0.01); for (const l of [-0.045, 0.045]) C.tondo([l, 0, 0.02], [l, 0, 0.03], 0.011, M.zinco, 6) }) }
    for (let k = 0; k < 58; k++) { const a = caso(k) * 2 * PI, r = 0.62 * caso(k + 40) ** 0.8, l = 0.018 + 0.026 * caso(k + 80); tizzone(C, M, [Math.cos(a) * r, 0.437 - 0.09 * (r / 0.864) ** 2 + l * 0.35, Math.sin(a) * r], l, k, Math.max(0, 1.15 - r * 1.75 + 0.5 * (caso(k * 3) - 0.5))) }
  })
  // i ciocchi appoggiati a capanna: legno ai piedi, carbone screpolato e cenere dove il fuoco li ha presi
  const legna = { ...M.vecchio, c: M.vecchio.c.clone().multiplyScalar(0.8), neve: 0 }
  const arso = (g, k) => { const F = C.foglio(legna), da = F.n; C.metti(vena(g, M.vecchio.base.userData.metri, k), legna); const e = C.M4.elements; for (let i = da; i < F.n; i += 13) { const x = F.v[i] - e[12], y = F.v[i + 1] - e[13], z = F.v[i + 2] - e[14], n = 0.5 + 0.25 * Math.sin(x * 23 + y * 17 + k * 2) + 0.25 * Math.sin(z * 29 - y * 13 + k * 5), v = Math.min(1, Math.max(0, 1.75 - Math.hypot(x, z) * 3.1 + (y - 0.45) * 0.7 + 0.35 * (n - 0.5))), cenere = 0.075 * Math.max(0, v - 0.6) * Math.max(0, n - 0.45) / 0.22; for (let w = 0; w < 3; w++) F.v[i + 8 + w] = F.v[i + 8 + w] * (1 - 0.93 * v) + cenere * (1 - 0.04 * w) } }
  for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.4 * caso(k), r = 0.5 + 0.08 * caso(k * 3), h = 0.86 + 0.1 * caso(k * 7); arso(fusto([Math.cos(a) * r, 0.42, Math.sin(a) * r], [Math.cos(a + 2.7) * 0.09, h, Math.sin(a + 2.7) * 0.09], 0.062, 0.043, { seme: k + 2, lati: 15, giri: 14, storto: 0.02, sbieco: 0.3 }), k) }
  for (let k = 0; k < 3; k++) { const a = k * 2.1; arso(fusto([Math.cos(a) * 0.55, 0.45, Math.sin(a) * 0.55], [Math.cos(a + 2.9) * 0.5, 0.47, Math.sin(a + 2.9) * 0.5], 0.07, 0.058, { seme: k + 20, lati: 15, giri: 14, storto: 0.02, sbieco: 0.25 }), k + 9) }
  C.fuma(0, 0.46, 0, 1.25); C.fuma(0, 4.2, 0)
  // la cappa: gonna svasata col labbro, spalla, collo e cappello, aperta sotto
  giro(C, nero, [[0.7, 2.86], [0.72, 2.85], [0.728, 2.87], [0.715, 2.9], [0.6, 3.1], [0.44, 3.36], [0.31, 3.56], [0.245, 3.68], [0.235, 3.78]], 44); giro(C, nero, [[0.235, 3.78], [0.262, 3.785], [0.262, 3.83], [0.235, 3.835], [0.2, 3.84], [0.2, 4.02]], 32)
  giro(C, bruciato, [[0.2, 3.84], [0.3, 3.55], [0.43, 3.35], [0.59, 3.09], [0.7, 2.86]], 36, { fuori: -1 }); giro(C, nero, [[0.001, 4.02], [0.33, 4.03]], 32, { fuori: -1 }); giro(C, nero, [[0.33, 4.03], [0.335, 4.045], [0.2, 4.12], [0.001, 4.16]], 32)
  C.in(1, () => {
    giro(C, M.neve, [[0.31, 4.05], [0.3, 4.1], [0.2, 4.18], [0.09, 4.22], [0.001, 4.225]], 22)
    for (let k = 0; k < 18; k++) { const a = k * PI / 9; C.tondo([Math.cos(a) * 0.262, 3.808, Math.sin(a) * 0.262], [Math.cos(a) * 0.271, 3.808, Math.sin(a) * 0.271], 0.0085, M.zinco, 6) }
    for (const [i, q] of [[0, Q[0]], [1, Q[1]], [2, Q[2]], [3, Q[3]]]) { const a = Math.atan2(q[2], q[0]), giu = [Math.cos(a) * 0.5, 3.32, Math.sin(a) * 0.5], su = [q[0] * 0.93, q[1] - 0.2, q[2] * 0.93]; C.tondo(giu, su, 0.011, M.zinco, 8); const m = (t) => giu.map((v, j) => v + (su[j] - v) * t); C.tondo(m(0.46), m(0.54), 0.026, M.zinco, 8); C.tondo(m(0), m(0.035), 0.03, nero, 8, 0.02) }
    // i fazzoletti ai nodi con quattro bulloni, e la neve sulle travi dove il vento la lascia
    Q.forEach((q, k) => { const r = Q[(k + 1) % 4], d = [r[0] - q[0], r[1] - q[1], r[2] - q[2]], L = Math.hypot(...d), g = Math.atan2(-d[2], d[0]), i = Math.asin(d[1] / L), f = 0.206
      for (const t of [0.34, L - 0.34]) C.entro(q[0] + d[0] * t / L, q[1] + d[1] * t / L, q[2] + d[2] * t / L, g, () => { for (const l of [-1, 1]) { C.scatola(0.34, 0.3, 0.012, nero, 0, 0, l * f, 0, 0, i); for (const [u, v] of [[-0.11, -0.09], [0.11, -0.09], [-0.11, 0.09], [0.11, 0.09]]) { const X = u * Math.cos(i) - v * Math.sin(i), Y = u * Math.sin(i) + v * Math.cos(i); C.tondo([X, Y, l * (f + 0.006)], [X, Y, l * (f + 0.022)], 0.017, M.zinco, 6) } } })
      for (const g of filoDiNeve([q[0], q[1] + 0.04, q[2]], [r[0], r[1] + 0.04, r[2]], 0.225, { seme: k * 7 + 3, alto: 0.12, tratto: 0.3, vuoti: 0.3 })) C.metti(g, M.neve) })
  })
}
