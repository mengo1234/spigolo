// Il fuoco della Rinneralm sotto il portale d'acciaio: anello di lamiera calandrata con la saldatura e i piedi, cenere e ciocchi che bruciano,
// la cappa a campana appesa con tre tiranti, le piastre imbullonate ai nodi del telaio e la neve sulle travi. Coordinate del portale, terra a y = 0.
import * as THREE from 'three'
import { giro } from './arredi-fini.js'
import { fusto, vena, filoDiNeve } from './legno-tondo.js'

const PI = Math.PI, caso = (n) => { const v = Math.sin(n * 91.3 + 7.7) * 43758.5453; return v - Math.floor(v) }
export function focolare(C, M, Q) {
  const nero = { ...M.ferro, neve: 0.12 }, bruciato = { ...M.ferro, c: M.ferro.c.clone().lerp(new THREE.Color(0x4a3a30), 0.45), neve: 0 }
  // l'anello: battiscopa rientrato, lamiera, tubo di bordo, dentro la parete arrostita
  giro(C, nero, [[0.82, 0], [0.82, 0.07], [0.9, 0.075], [0.9, 0.49]], 48); giro(C, nero, [[0.9, 0.49], [0.917, 0.497], [0.925, 0.515], [0.917, 0.533], [0.9, 0.54], [0.878, 0.533]], 48); giro(C, bruciato, [[0.878, 0.533], [0.868, 0.5], [0.862, 0.34]], 36)
  giro(C, { ...M.cemento, c: M.cemento.c.clone().multiplyScalar(0.55), neve: 0 }, [[0.862, 0.36], [0.6, 0.395], [0.3, 0.42], [0.001, 0.43]], 28)
  C.in(1, () => {
    C.tondo([0.902, 0.08, 0], [0.902, 0.49, 0], 0.006, bruciato, 6) // il cordone di saldatura
    for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; C.entro(Math.cos(a) * 0.9, 0.3, Math.sin(a) * 0.9, -a + PI / 2, () => { C.scatola(0.13, 0.05, 0.02, nero, 0, 0, 0.01); for (const l of [-0.045, 0.045]) C.tondo([l, 0, 0.02], [l, 0, 0.03], 0.011, M.zinco, 6) }) }
    for (let k = 0; k < 44; k++) { const a = caso(k) * 2 * PI, r = 0.58 * caso(k + 40), l = 0.035 + 0.05 * caso(k + 80), vivo = caso(k * 3) > 0.25 + r; C.scatola(l, l * 0.6, l * 0.8, vivo ? { ...M.brace, c: new THREE.Color(0.55, 0.075, 0.012).multiplyScalar(0.35 + 0.9 * caso(k * 7)) } : M.buio, Math.cos(a) * r, 0.43 + 0.02 * caso(k * 5), Math.sin(a) * r, caso(k * 9), a, caso(k * 11)) }
  })
  // i ciocchi appoggiati a capanna, neri dove il fuoco li ha presi
  const legna = { ...M.vecchio, c: M.vecchio.c.clone().multiplyScalar(0.55), neve: 0 }
  for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.4 * caso(k), r = 0.5 + 0.08 * caso(k * 3), h = 0.86 + 0.1 * caso(k * 7); C.metti(vena(fusto([Math.cos(a) * r, 0.42, Math.sin(a) * r], [Math.cos(a + 2.7) * 0.09, h, Math.sin(a + 2.7) * 0.09], 0.062, 0.05, { seme: k + 2, lati: 9, giri: 3, storto: 0.012 }), M.vecchio.base.userData.metri, k), k % 3 ? legna : M.vecchio) }
  for (let k = 0; k < 3; k++) { const a = k * 2.1; C.metti(vena(fusto([Math.cos(a) * 0.55, 0.45, Math.sin(a) * 0.55], [Math.cos(a + 2.9) * 0.5, 0.47, Math.sin(a + 2.9) * 0.5], 0.07, 0.06, { seme: k + 20, lati: 9, giri: 3 }), M.vecchio.base.userData.metri, k + 9), legna) }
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
