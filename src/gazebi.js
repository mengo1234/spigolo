// I gazebi del bar, uno diverso per ogni rifugio, e la merce che li riempie. src/chiosco.js fa l'ossatura e passa gli attrezzi (T); qui c'è che cosa si vende e come sta esposto.
//   arredoDi('Flecknerhütte')      → il numero dell'arredo in STILI (chiosco.js)
//   MERCE.norcineria(T, S, D, G, K) → a fettine, aggiunge i pezzi: D opachi, G vetri, K carta
// Misure: piano del banco 1,052; in mezzo (x fra −0,25 e 0,5) il banco resta libero, ci si serve; sopra la testa dell'oste niente sotto 1,95.
import * as THREE from 'three'
import { caso, nuvole, scolpisci, poni } from './scultura.js'

const PI = Math.PI, TAU = PI * 2, PIANO = 1.052
/** Gli arredi nuovi, in coda ai cinque di chiosco.js. paiolo: false = al suo posto c'è altro; bott: da x a x dove stanno le bottiglie, mensola per mensola. */
export const NUOVI = [
  { nome: 'norcineria', assi: ['#6f4a2c', '#5d3b22', '#7c5533', '#66432a'], scuro: '#2a1a10', trave: '#49301d', piano: '#a8743f', tazze: ['#f1ead8', '#8c1f1c', '#f1ead8'], stoffa: '#8c1f1c', luce: [2.05, 1.12, 0.4], lucine: [[2, 1.15, 0.45]], cose: ['pane', 'cassa'], fronte: 'tondelli', dietro: 'legna', paiolo: false, bott: [[0.35, 1.3], [0.05, 1.3]], merce: 'norcineria' },
]
/** Quale arredo ha ogni rifugio. Chi non c'è ancora prende a giro i primi cinque. */
const DI = { Flecknerhütte: 5 }
export const arredoDi = (nome, i = 0) => DI[nome] ?? ((i % 5) + 5) % 5

// ───────── I pezzi. Ognuno nasce attorno a [0,0,0]; `metti` lo copia dove serve, girato e scalato.
const metti = (g, p, r, s = 1) => poni(g.clone(), p, r, Array.isArray(s) ? s : [s, s, s])
/** La baffa di speck intera, appesa per il capo: crosta scura di pepe e fumo, il grasso che affiora sui bordi. taglio: la fetta mancante mostra magro e grasso. */
export function baffa(T, seme, taglio = 0) {
  const f = (x, y, z) => { const w = 0.082 * (1 + 0.55 * -y / 0.2) * (1 - 0.35 * Math.max(0, y - 0.1) / 0.1), a = Math.abs(x) - w + 0.028, b = Math.abs(y) - 0.185 + 0.028, c = Math.abs(z + 0.05 * x * x * 9) - 0.027 - 0.01 * nuvole(x * 9 + seme, y * 9, 2, 2) + 0.022, e = Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(0, Math.max(a, b, c)) - 0.024 + 0.011 * (nuvole(x * 17 + seme, y * 17, z * 17, 3) - 0.5); return taglio ? Math.max(e, -y - 0.075) : e }
  const pepe = T.lin('#1b0f0a'), crosta = T.lin('#4a2415'), rosso = T.lin('#8f2a26'), grasso = T.lin('#ecd9c2')
  return T.materia(scolpisci(f, [-0.15, -0.22, -0.075], [0.15, 0.22, 0.075], 0.0085), (x, y, z, u, v) => {
    if (taglio && v < -0.75) { const q = nuvole(x * 26 + seme, 3, z * 70, 3), s = Math.sin((z + 0.012 * nuvole(x * 14, seme, 1, 2)) * 330); return z < -0.014 || s > 0.62 || q > 0.72 ? T.misto(grasso, rosso, 0.12 + 0.2 * q) : T.misto(rosso, pepe, 0.35 * q) }
    const k = nuvole(x * 70 + seme, y * 70, z * 70, 3), l = nuvole(x * 11, y * 11 + seme, z * 11, 3), b = T.misto(crosta, pepe, k > 0.56 ? 0.9 : 0.25); return l > 0.6 ? T.misto(b, grasso, 0.35 * (l - 0.6) / 0.4) : b }, { ruvido: 0.58 })
}
/** Un salame legato: la muffa bianca a chiazze, lo spago che lo strozza. */
export function salame(T, seme, lungo = 0.24, r = 0.029) {
  const nodi = 5 + (seme % 3), g = T.tornio([[0.001, -lungo / 2], [r * 0.62, -lungo * 0.47], [r, -lungo * 0.36], [r * 1.05, 0], [r * 0.96, lungo * 0.36], [r * 0.5, lungo * 0.47], [0.003, lungo / 2]], { lati: 30, giri: 60, storto: (a, v, q) => q * (1 + 0.05 * Math.sin(a * 2 + v * 5 + seme) - 0.09 * Math.exp(-(((v * nodi) % 1 - 0.5) ** 2) * 420)) })
  const muffa = T.lin('#d9d0c2'), carne = T.lin('#6b2a22'), spago = T.lin('#c9b48a'); return T.materia(g, (x, y, z) => { const v = (y + lungo / 2) / lungo, d = Math.abs((v * nodi) % 1 - 0.5), a = Math.atan2(z, x), k = nuvole(x * 70 + seme, y * 45, z * 70, 3); return d < 0.028 || Math.abs(Math.sin(a * 2 + seme)) < 0.05 ? spago : T.misto(carne, muffa, Math.min(1, Math.max(0, (k - 0.3) * 2.6))) }, { ruvido: 0.8 })
}
/** Due salsicce affumicate legate insieme: si appendono a cavallo del bastone. */
export function coppia(T, seme) {
  const L = [], c = T.lin('#5a1f16'), g = T.lin('#a8604a'); for (const l of [-1, 1]) { const P = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [l * (0.012 + 0.02 * Math.sin(t * PI)), -0.025 - 0.17 * t, 0.012 * Math.sin(t * 3 + seme + l)] }); L.push(T.materia(T.filo(P, 0.0098 + 0.001 * caso(seme + l), 12, 26), (x, y, z) => { const k = nuvole(x * 160 + seme, y * 60, z * 160, 3); return T.misto(c, g, k > 0.6 ? 0.7 : 0.1) }, { ruvido: 0.38 })); L.push(poni(T.materia(T.pallina(0.0098, 12, 8), c, { ruvido: 0.4 }), P[6])) }
  L.push(T.materia(T.filo([[-0.013, -0.028, 0], [-0.006, 0.004, 0], [0.006, 0.004, 0], [0.013, -0.028, 0]], 0.0017, 5, 12), '#c9b48a', { ruvido: 0.9 })); return L
}
/** Una forma di formaggio, con o senza lo spicchio già venduto. crosta e pasta sono colori. */
export function forma(T, seme, r, h, crosta, pasta, spicchio = 0) {
  const a0 = spicchio / 2, a1 = TAU - spicchio / 2, cr = T.lin(crosta), pa = T.lin(pasta), P = [[0, 0], [0.93, 0], [1, 0.12], [1.012, 0.5], [1, 0.88], [0.93, 1], [0, 1]], L = []
  L.push(T.materia(T.velo((u, v) => { const k = Math.min(P.length - 1.0001, v * (P.length - 1)), i = Math.floor(k), t = k - i, q = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t, a = -(a0 + (a1 - a0) * u), R = r * q * (1 + 0.012 * Math.sin(a * 3 + seme)); return [Math.cos(a) * R, y * h, Math.sin(a) * R] }, 54, 18, !spicchio), (x, y, z) => { const k = nuvole(x * 32 + seme, y * 60, z * 32, 3); return cr.map((c) => c * (0.62 + 0.7 * k)) }, { ruvido: 0.72 }))
  if (spicchio) for (const a of [-a0, -a1]) L.push(T.materia(T.velo((u, v) => [Math.cos(a) * r * 0.985 * u, h * (0.012 + 0.976 * v), Math.sin(a) * r * 0.985 * u], 26, 14, false), (x, y, z) => { const q = Math.hypot(x, z), b = Math.max(0, (q / r - 0.9) * 9, Math.abs(y / h - 0.5) * 2 - 0.86), o = nuvole(q * 95 + seme * 3, y * 95, a, 2); return o > 0.735 ? pa.map((c) => c * 0.48) : T.misto(pa, cr, Math.min(0.7, b)) }, { ruvido: 0.42, doppio: true }))
  return L
}
/** L'affettatrice a mano: base smaltata, volano coi raggi, lama tonda, carrello con la baffa sopra. */
export function affettatrice(T, S) {
  const L = [], smalto = S.stoffa, lucido = { ruvido: 0.16 }, ferro = { metallo: 1, ruvido: 0.2 }, oro = { metallo: 1, ruvido: 0.28 }, m = (g, c, o, p, r) => L.push(poni(T.materia(g, c, o), p, r))
  for (const x of [-0.12, 0.12]) for (const z of [-0.075, 0.075]) m(T.tornio([[0.02, 0], [0.022, 0.008], [0.013, 0.02], [0.014, 0.03]], { lati: 20 }), '#1d1e21', { ruvido: 0.5 }, [x, 0, z])
  m(T.pezzo(0.32, 0.05, 0.21, 0.02), smalto, lucido, [0, 0.054, 0]); m(T.pezzo(0.09, 0.17, 0.075, 0.026), smalto, lucido, [0.085, 0.155, -0.055]); for (const z of [0.02, 0.075]) m(T.filo([[-0.15, 0, 0], [0.06, 0, 0]], 0.0055, 10, 3), '#c9ced4', ferro, [0, 0.092, z])
  // la lama e il suo riparo
  m(T.tornio([[0.0005, 0.004], [0.03, 0.0055], [0.085, 0.003], [0.1, 0.0004], [0.1, -0.0004], [0.03, -0.004], [0.0005, -0.004]], { lati: 72, duro: true }), '#d5d9de', { metallo: 1, ruvido: 0.12 }, [0.05, 0.205, -0.002], [PI / 2, 0, 0]); m(T.filo(Array.from({ length: 15 }, (_, i) => { const a = -0.5 + i / 14 * 3.5; return [Math.cos(a) * 0.107, Math.sin(a) * 0.107, 0] }), 0.007, 10, 40), smalto, lucido, [0.05, 0.205, -0.004]); m(T.pallina(0.02, 20, 12), '#c79a45', oro, [0.05, 0.205, 0.004], [0, 0, 0])
  // il volano, di fianco, coi raggi curvi e il pomello
  const v = [0.165, 0.185, -0.03]; const V = (g, c, o, p = [0, 0, 0], r = [0, 0, 0]) => L.push(poni(poni(T.materia(g, c, o), p, r), v, [0, PI / 2, 0])); V(new THREE.TorusGeometry(0.115, 0.0095, 12, 48), smalto, lucido); V(new THREE.TorusGeometry(0.115, 0.0035, 8, 48), '#c79a45', oro, [0, 0, 0.0085]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; V(T.filo([[Math.cos(a) * 0.016, Math.sin(a) * 0.016, 0], [Math.cos(a + 0.28) * 0.065, Math.sin(a + 0.28) * 0.065, 0], [Math.cos(a + 0.2) * 0.111, Math.sin(a + 0.2) * 0.111, 0]], 0.006, 8, 12), smalto, lucido) } V(T.pallina(0.022, 18, 12), '#c79a45', oro); V(T.filo([[0.09, 0.07, 0.005], [0.09, 0.07, 0.03]], 0.004, 8, 2), '#c9ced4', ferro); V(T.pallina(0.0165, 18, 12), '#2a1a10', { ruvido: 0.3 }, [0.09, 0.07, 0.042])
  m(T.pezzo(0.2, 0.012, 0.11, 0.004), '#c9ced4', ferro, [-0.05, 0.104, 0.05]); return L
}
/** Una fetta sottile di speck, piegata su se stessa: il magro, la riga di grasso, il bordo scuro. */
export function fetta(T, seme) {
  const rosso = T.lin('#a5332f'), grasso = T.lin('#f0ddc8'), orlo = T.lin('#4a2114'); return T.materia(T.velo((u, v) => [(u - 0.5) * 0.105, 0.0035 + 0.0075 * Math.abs(Math.sin(u * 7 + seme)) * (0.4 + v) + 0.003 * Math.sin(v * 9 + seme), (v - 0.5) * 0.036 * (1 + 0.15 * Math.sin(u * 5 + seme))], 26, 8, false), (x, y, z) => { const v = z / 0.036 + 0.5 + 0.09 * (nuvole(x * 45 + seme, 1, 1, 2) - 0.5); return v < 0.07 || Math.abs(x) > 0.0515 ? orlo : v < 0.3 || Math.abs(v - 0.62) < 0.045 ? grasso : T.misto(rosso, grasso, 0.25 * nuvole(x * 90, seme, z * 200, 2)) }, { ruvido: 0.3, doppio: true })
}
/** Un vaso di vetro col coperchio di stoffa legato, pieno di cose tonde. */
export function vaso(T, seme, dove, G, D, tinte, stoffa, h = 0.15, r = 0.046) {
  const om = T.ombra(...dove); G.push(T.tinta(poni(T.tornio([[0.0005, 0.003], [r * 0.93, 0.002], [r, 0.012], [r, h * 0.76], [r * 0.8, h * 0.88], [r * 0.8, h]], { lati: 28, giri: 22 }), dove), [0.86, 0.95, 0.93].map((c) => c * om), 0.13))
  const q = r * 0.3, passo = q * 1.75; for (let j = 0; 0.012 + q + j * passo < h * 0.8; j++) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + j * 0.45, k = tinte[Math.floor(caso(seme * 7 + j * 11 + i) * tinte.length)]; D.push(poni(T.materia(T.pallina((x, y, z) => q * (1 + 0.1 * nuvole(x * 2 + i, y * 2 + j, z * 2 + seme, 2)), 9, 6), T.lin(k).map((c) => c * om), { ruvido: 0.22 }), [dove[0] + Math.cos(a) * (r - q * 1.12), dove[1] + 0.008 + q + j * passo, dove[2] + Math.sin(a) * (r - q * 1.12)])) }
  const st = T.lin(stoffa).map((c) => c * om), bi = [0.84, 0.81, 0.73].map((c) => c * om); D.push(poni(T.materia(T.velo((u, v) => { const a = -u * TAU, s = Math.max(0, v - 0.6) / 0.4, R = r * (0.84 * Math.min(1, v / 0.6) + 0.42 * s) * (1 + 0.09 * s * Math.sin(a * 9 + seme)); return [Math.cos(a) * R, h + 0.007 - 0.004 * v - 0.034 * s ** 0.7, Math.sin(a) * R] }, 54, 14), (x, y, z) => { const c = (Math.sin(x * 420) > 0 ? 1 : 0) + (Math.sin(z * 420) > 0 ? 1 : 0); return c === 2 ? st : c ? T.misto(st, bi, 0.5) : bi }, { ruvido: 0.9, doppio: true }), dove, [0, seme, 0])); D.push(poni(T.materia(new THREE.TorusGeometry(r * 0.85, 0.0022, 6, 28), '#c9b48a', { ruvido: 0.9 }), [dove[0], dove[1] + h - 0.008, dove[2]], [PI / 2, 0, 0]))
}
/** Una treccia d'aglio e un mazzo di rosmarino, appesi dal capo. */
export function treccia(T, seme, n = 11) { const L = [], c = T.lin('#e9e0d2'), v = T.lin('#a98aa0'); for (let i = 0; i < n; i++) { const a = i * 2.3, y = -0.05 - i * 0.027, r = 0.021 + 0.004 * caso(seme + i); L.push(poni(T.materia(T.pallina((x, k, z) => r * (1 + 0.07 * Math.cos(Math.atan2(z, x) * 7)) * (k > 0.7 ? 1 + (k - 0.7) * 1.6 : 1), 20, 12), (x, k, z) => T.misto(c, v, Math.max(0, Math.sin(Math.atan2(z, x) * 14)) * 0.5 + (k > 0.6 * r ? 0.1 : 0)), { ruvido: 0.55 }), [Math.cos(a) * 0.022, y, Math.sin(a) * 0.022], [0.4 * Math.sin(a), a, 0.5 * Math.cos(a)])) } L.push(T.materia(T.filo([[0, 0.01, 0], [0.004, -0.08, 0.003], [-0.003, -0.05 - n * 0.026, 0]], 0.0065, 8, 18), '#b9a878', { ruvido: 0.95 })); return L }
export function mazzo(T, seme, colore = '#4f6040') { const L = []; for (let i = 0; i < 16; i++) { const a = caso(seme + i) * TAU, r = 0.04 * Math.sqrt(caso(seme + i * 3)), l = 0.13 + 0.06 * caso(seme + i * 5), P = [[0, 0, 0], [Math.cos(a) * r * 0.4, -l * 0.5, Math.sin(a) * r * 0.4], [Math.cos(a) * r, -l, Math.sin(a) * r]]; L.push(T.materia(T.filo(P, 0.0036, 5, 10), (x, y, z) => T.lin(colore).map((c) => c * (0.6 + 0.8 * nuvole(x * 300, y * 220 + seme, z * 300, 2))), { ruvido: 0.9 })) } L.push(T.materia(T.filo([[-0.008, -0.022, 0], [0, -0.024, 0.009], [0.008, -0.022, 0], [0, -0.02, -0.009], [-0.008, -0.022, 0]], 0.003, 6, 16), '#c9b48a', { ruvido: 0.9 })); return L }
/** Un cartellino di carta infilato nella merce, stampato come le etichette. */
const cartellino = (T, K, dove, k, giro = 0) => K.push(T.carta(T.velo((u, v) => [(u - 0.5) * 0.07, v * 0.062, -0.012 * v], 2, 2, false), dove, giro, [(k % 4) / 8, Math.floor(k / 4) / 6, 1 / 8, 1 / 6], T.ombra(...dove)))

// ───────── Come sta esposta, rifugio per rifugio
export const MERCE = {
  /** Flecknerhütte: la bottega dello speck. */
  *norcineria(T, S, D, G, K) {
    const spegni = (g, p, r, s) => D.push(T.spegne(metti(g, p, r, s))), corda = (x, y0, y1, z) => D.push(T.spegne(T.materia(T.filo([[x, y0, z], [x + 0.002, (y0 + y1) / 2, z], [x, y1, z]], 0.0021, 5, 4), '#c9b48a', { ruvido: 0.9 })))
    const B = []; for (const [i, t] of [0, 1, 0].entries()) { B.push(baffa(T, i * 7 + 2, t)); yield } const Z = [0, 1, 2].map((i) => salame(T, i * 5 + 1, 0.2 + 0.05 * i, 0.025 + 0.004 * i)), W = [0, 1].map((i) => coppia(T, i * 3)); yield
    // due bastoni sotto il tetto: baffe ai lati, basse; in mezzo solo pezzi corti, sopra la testa di chi serve
    for (const [z, y] of [[-0.42, 2.3], [-0.86, 2.36]]) D.push(T.spegne(T.materia(T.filo([[-1.38, y, z], [0, y - 0.006, z], [1.38, y, z]], 0.016, 14, 12), S.trave, { tipo: 'legno', ruvido: 0.7, seme: 9, lungo: 0 })))
    let k = 0; for (const [x, z, y] of [[-1.24, -0.42, 2.3], [-0.98, -0.42, 2.3], [1.0, -0.42, 2.3], [1.26, -0.42, 2.3], [-1.12, -0.86, 2.36], [-0.8, -0.86, 2.36], [0.84, -0.86, 2.36], [1.12, -0.86, 2.36]]) { const s = 0.86 + 0.26 * caso(k * 3 + 1), giu = 0.05 + 0.05 * caso(k), g = 0.9 * (caso(k * 5) - 0.5); corda(x, y + 0.016, y - giu - 0.01, z); spegni(B[k % 3], [x, y - giu - 0.185 * s, z], [0.05 * (caso(k * 7) - 0.5), g, 0.08 * (caso(k * 9) - 0.5)], s); k++; yield }
    for (let i = 0; i < 9; i++) { const x = -0.62 + i * 0.15 + 0.02 * caso(i), z = i & 1 ? -0.42 : -0.86, y = (i & 1 ? 2.3 : 2.36) + 0.012; if (i % 3 === 1) { corda(x, y, y - 0.05, z); spegni(Z[i % 3], [x, y - 0.05 - 0.1, z], [0, i, 0.05]) } else for (const g of W[i & 1]) spegni(g, [x, y, z], [0, 0.4 * (caso(i * 3) - 0.5), 0], 0.92) } yield
    for (const g of treccia(T, 4)) spegni(g, [-1.4, 2.2, -0.1], [0, 0, 0]); for (const g of mazzo(T, 7)) spegni(g, [1.4, 2.2, -0.14], [0, 0, 0]); for (const g of mazzo(T, 21, '#6a6a3c')) spegni(g, [1.38, 2.22, -0.24], [0, 1, 0], 0.9); yield
    // sul ripiano e sulla mensola bassa, a sinistra: formaggi impilati, uno aperto; sopra, i salami in piedi in un vaso di coccio
    const M = 1.417, R0 = 0.95; let s = 0; for (const [x, y, z, r, h, c, p, q] of [[-1.13, M, -1.37, 0.1, 0.062, '#b98a45', '#ecd590', 0], [-1.13, M + 0.063, -1.375, 0.094, 0.058, '#8e7a58', '#e8d8a4', 0], [-1.12, M + 0.122, -1.37, 0.08, 0.05, '#c8a462', '#efdfae', 1], [-0.88, M, -1.37, 0.106, 0.075, '#6f6250', '#ead79a', 0.9], [-0.64, M, -1.38, 0.09, 0.055, '#c79a4a', '#f0e0ac', 0], [-0.64, M + 0.056, -1.375, 0.086, 0.055, '#a9803f', '#ecd590', 0], [-0.4, M, -1.37, 0.098, 0.066, '#4d4438', '#e6d29a', 1.2]]) { for (const g of forma(T, ++s, r, h, c, p, q)) spegni(g, [x + 0.008 * caso(s), y, z], [0, q ? -PI / 2 + 0.3 * (caso(s) - 0.5) : caso(s) * 6, 0]); yield }
    for (const [i, x] of [-0.16, -0.04, 0.09, 0.2].entries()) vaso(T, i + 3, [x, M, -1.375 + 0.02 * caso(i)], G, D, [['#6d7a2c', '#8a9440'], ['#c9532e', '#b33a24', '#d9893a'], ['#e6dcc0', '#d8cda8'], ['#5c1a2c', '#7a2338']][i], i & 1 ? '#2f5a3c' : S.stoffa, 0.15 + 0.025 * caso(i * 3), 0.048); yield
    // la mensola alta, a sinistra: salami coricati a catasta, vasi grandi
    for (let j = 0, i = 0; j < 3; j++) for (let q = 0; q < 5 - j; q++, i++) spegni(Z[i % 3], [-0.96 + (caso(i) - 0.5) * 0.03, 1.797 + 0.029 + j * 0.05, -1.47 + (q + j * 0.5) * 0.043], [0, 0.05 * (caso(i * 3) - 0.5), PI / 2], 0.94); for (const [i, x] of [-0.62, -0.46, -0.3, -0.14].entries()) vaso(T, i + 11, [x, 1.797, -1.385], G, D, [['#d9893a', '#c9532e'], ['#6d7a2c'], ['#7a2338', '#4a1424'], ['#e0b04a', '#d19a35']][i], i & 1 ? S.stoffa : '#23365a', 0.17 + 0.03 * caso(i * 5), 0.054); yield
    // sul banco: a sinistra l'affettatrice con la baffa sul carrello, accanto il tagliere con le fette fresche
    const a = [-1.13, PIANO, -0.02]; for (const g of affettatrice(T, S)) D.push(poni(g, a, [0, 0.32, 0])); spegni(B[1], [-1.2, PIANO + 0.142, 0.06], [PI / 2, 0.32, 0], [0.62, 0.5, 0.95]); yield
    D.push(T.legno(0.3, 0.02, 0.19, S.piano, [-0.6, PIANO + 0.01, 0.16], [0, -0.1, 0], { seme: 77, tondo: 0.008 })); for (let i = 0; i < 15; i++) D.push(poni(fetta(T, i * 1.7), [-0.7 + 0.05 * (i % 5) + 0.012 * caso(i), PIANO + 0.0205 + 0.0045 * Math.floor(i / 5), 0.115 + 0.036 * Math.floor(i / 5) + 0.01 * caso(i * 3)], [0, 0.5 * (caso(i * 5) - 0.5) + 0.9, 0])); for (const g of coppia(T, 9)) D.push(poni(g, [-0.44, PIANO + 0.031, 0.13], [PI / 2, 0, 0.25])); yield
    // a destra la forma grande aperta, coi suoi spicchi, e i cartellini
    for (const g of forma(T, 31, 0.135, 0.092, '#8a6a3a', '#efd98f', 1.05)) D.push(poni(g, [0.8, PIANO + 0.021, 0.09], [0, -1.25, 0])); D.push(T.materia(poni(T.tornio([[0.0005, 0], [0.165, 0], [0.17, 0.008], [0.166, 0.02], [0.0005, 0.021]], { lati: 60, duro: true }), [0.8, PIANO, 0.09]), S.piano, { tipo: 'legno', ruvido: 0.6, seme: 5, lungo: 0 })); cartellino(T, K, [0.8, PIANO + 0.113, 0.06], 2, 0.1); cartellino(T, K, [-0.88, PIANO, 0.26], 5, -0.15)
    for (let i = 0; i < 4; i++) spegni(Z[i % 3], [1.13 + 0.045 * i, PIANO + 0.03, 0.17 + 0.012 * caso(i)], [PI / 2, 0, 0.12 * (caso(i * 3) - 0.5)], 0.95); void R0
  },
}
