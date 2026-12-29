// La latifoglia spoglia d'inverno (ontano, acero, frassino): il fusto si apre presto in tre branche grosse, ogni ramo si divide in due, e i due in altri due,
// fino ai rametti fini. La chioma è larga e tonda, non a cono. Lo scheletro è uno solo e serve a tutte e tre le versioni dell'albero (src/alberi.js): cambia quanto è fine.
import { lama } from './fronde.js'
import { ramettoLegno } from './natura-rami.js'

const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const somma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unita = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }
/** V piegato di `quanto` verso l'azimut `giro` attorno a sé stesso. */
const piega = (V, quanto, giro) => { const x = unita(Math.abs(V[1]) > 0.98 ? [1, 0, 0] : croce(V, [0, 1, 0])), y = croce(x, V), c = Math.cos(giro), s = Math.sin(giro); return unita(somma(V.map((v) => v * Math.cos(quanto)), somma(x.map((v) => v * c), y, s), Math.sin(quanto))) }

/** Tutto in altezze d'albero. FORCA: dove il fusto si apre; CHIOMA: il tondo dentro cui stanno i rametti. */
export const FUSTO = 0.0165, FORCA = 0.33, CHIOMA = { y: 0.64, largo: 0.29, alto: 0.305 }
const fuori = ([x, y, z]) => Math.hypot(x / CHIOMA.largo, (y - CHIOMA.y) / CHIOMA.alto, z / CHIOMA.largo)
// le branche che partono dal fusto: a che altezza, verso dove, quanto si alzano, quanto è lungo il primo tratto, quanto sono grosse. Le prime tre sono il fusto che si divide
const BRANCHE = [
  [0.335, 0.5, 1.30, 0.235, 0.0100], [0.340, 2.75, 1.16, 0.215, 0.0088], [0.345, 4.75, 1.08, 0.205, 0.0082],
  [0.286, 1.65, 0.58, 0.170, 0.0056], [0.296, 3.75, 0.55, 0.170, 0.0058], [0.318, 5.75, 0.60, 0.165, 0.0056], [0.358, 0.05, 0.72, 0.160, 0.0052], [0.348, 2.15, 0.66, 0.155, 0.0050],
]

let fatto = null
/** I pezzi dell'albero, sempre gli stessi: { ramo, g (0 grosso … 3 rametto), P(u), r0, r1, lungo, seme, segue } e, ramo per ramo, il perno sul fusto. */
export function scheletro() {
  if (fatto) return fatto
  const pezzi = [], rami = []
  const cresce = (ramo, A, V, lungo, r, g, seme) => {
    const su = g ? 0.10 + 0.10 * caso(seme, 1) : 0.16, storto = piega(V, Math.PI / 2, caso(seme, 2) * 6.283)
    let P; for (let k = 0; k < 9; k++, lungo *= 0.86) { // chi uscirebbe dalla chioma si accorcia
      const L = lungo, M = somma(somma(A, V, L * 0.5), storto, L * (0.05 + 0.07 * caso(seme, 3))), B = somma(somma(A, V, L), [0, 1, 0], L * su); P = (u) => [0, 1, 2].map((i) => A[i] * (1 - u) ** 2 + 2 * M[i] * u * (1 - u) + B[i] * u * u); if (fuori(P(1)) < 1 || k === 8) break }
    const q = { ramo, g, P, r0: r, r1: g === 3 ? r * 0.25 : r * 0.74, lungo, seme, segue: null }; pezzi.push(q); if (g === 3) return q
    const B = P(1), W = unita(somma(B, P(0.86), -1)), via = unita([B[0], (B[1] - CHIOMA.y) * 0.6, B[2]]), giro = caso(seme, 4) * 6.283, tende = (D) => unita(somma(somma(D, via, 0.26), [0, 1, 0], 0.14))
    // la forca: uno continua quasi dritto, l'altro si apre dalla parte opposta
    q.segue = cresce(ramo, B, tende(piega(W, 0.26 + 0.16 * caso(seme, 5), giro)), lungo * (0.72 + 0.16 * caso(seme, 6)), r * 0.70, g + 1, seme * 2.17 + 1.3)
    cresce(ramo, B, tende(piega(W, 0.62 + 0.26 * caso(seme, 7), giro + Math.PI + 0.5 * (caso(seme, 8) - 0.5))), lungo * (0.60 + 0.18 * caso(seme, 9)), r * 0.56, g + 1, seme * 1.71 + 5.9)
    if (g < 2) { const u = 0.50 + 0.16 * caso(seme, 10), D = unita(somma(P(u + 0.05), P(u - 0.05), -1)); cresce(ramo, P(u), tende(piega(D, 0.80 + 0.25 * caso(seme, 11), giro + 1.6)), lungo * (0.46 + 0.14 * caso(seme, 12)), r * 0.40, Math.min(3, g + 2), seme * 1.37 + 9.1) }
    return q
  }
  BRANCHE.forEach(([y, a, alza, lungo, r], i) => {
    const primo = cresce(i, [0, y, 0], [Math.cos(a) * Math.cos(alza), Math.sin(alza), Math.sin(a) * Math.cos(alza)], lungo, r, 0, 3.1 + i * 7.7), fila = []; for (let q = primo; q; q = q.segue) fila.push(q)
    const P = (u) => { const t = Math.min(0.9999, Math.max(0, u)) * fila.length, k = Math.floor(t); return fila[k].P(t - k) }, cima = P(1)
    rami.push(i < 3 ? null : { i: i - 2, a: Math.atan2(cima[2], cima[0]), y, L: Math.hypot(cima[0], cima[2]), t: 0.3, P }) // le tre branche del fusto ondeggiano con lui; le altre girano sul loro attacco
  })
  return (fatto = { pezzi, rami })
}

/** Quanto è fine ogni versione: lati e tratti del legno per grossezza, lame per rametto, rametti in punta e lungo il ramo, e quanto sono grandi. */
const FINE = {
  ricco: { lati: [9, 7, 5, 4], tratti: [7, 6, 4, 3], viste: 3, punta: 3, lungo: 5, ell: 0.052, neve: [6, 6] },
  vicino: { lati: [6, 5, 3, 3], tratti: [4, 3, 2, 1], viste: 3, punta: 1, lungo: 1, ell: 0.098, neve: [3, 4] },
  mezzo: { lati: [4, 3, 3, 0], tratti: [2, 2, 1, 0], viste: 2, punta: 1, lungo: 0, ell: 0.108, neve: [3, 4] },
}
/** Mette l'albero nella forma F. SCORZA: il riquadro della corteccia. L'ombra la danno il fusto e i rami fino al terzo, che stanno in fondo. */
export function latifoglia(F, quale, SCORZA) {
  const D = FINE[quale], { pezzi, rami } = scheletro(), verso = (P, u) => unita(somma(P(Math.min(1, u + 0.06)), P(Math.max(0, u - 0.06)), -1)), con = (q) => F.palco(rami[q.ramo] ?? undefined)
  for (const q of pezzi) {
    const { g, P, seme, lungo } = q; if (g < 2 && quale !== 'ricco') continue; con(q)
    if (g > 1) { // i rametti fini: in punta e, da vicino, anche lungo il ramo
      const V = verso(P, 1), n = g === 3 ? D.punta : 0, m = g === 3 ? D.lungo : quale === 'ricco' ? 3 : quale === 'vicino' ? 1 : caso(seme, 19) < 0.5 ? 1 : 0
      for (let k = 0; k < n; k++) lama(F, 'foglia', P(k ? 0.92 : 0.72), piega(V, k ? 0.45 + 0.3 * caso(seme, 20 + k) : 0.08, seme + k * 3.1), D.ell * (0.85 + 0.35 * caso(seme, 23 + k)), 0.95, { quale: (k + Math.floor(seme * 7)) & 1, gira: seme + k, viste: D.viste, trema: quale === 'ricco' ? 1 : 0 })
      for (let k = 0; k < m; k++) { const u = 0.22 + 0.62 * (k + 0.6 * caso(seme, 30 + k)) / m; lama(F, 'foglia', P(u), somma(piega(verso(P, u), 0.65 + 0.35 * caso(seme, 36 + k), seme * 3 + k * 2.4), [0, 1, 0], 0.15), D.ell * (0.75 + 0.35 * caso(seme, 42 + k)), 0.9, { quale: k & 1, gira: seme + k * 2, viste: D.viste, trema: quale === 'ricco' ? 1 : 0 }) }
    }
    if (g === 3 && D.lati[3]) quale === 'ricco' ? F.arco(P, -0.03, 1, q.r0, q.r1, D.tratti[3], D.lati[3], 0.85, 0.95) : ramettoLegno(F, SCORZA, P(0), P(1), q.r0, 0.9)
  }
  for (const q of pezzi) { // la neve si ferma dove il ramo è più coricato, e nelle forche
    const { g, P, seme, lungo } = q, piano = Math.hypot(P(1)[0] - P(0)[0], P(1)[2] - P(0)[2]) / lungo; if (g > 2 || piano < 0.42 || caso(seme, 50) > (g ? 0.62 : 0.9) || (quale === 'mezzo' && g > 1)) continue; con(q)
    const da = 0.04 + 0.2 * caso(seme, 51), a = Math.min(0.97, da + 0.35 + 0.4 * caso(seme, 52)), alza = (q.r0 + q.r1) * 0.42; F.cuscino((u) => somma(P(u), [0, alza, 0]), da, a, 0.0060 + q.r0 * 1.35, 0.0052 + q.r0 * 0.55, seme * 3, D.neve[0] + (g ? 0 : 2), D.neve[1], 0.05)
  }
  F.palco(); F.ombraDa()
  for (const q of pezzi) if (q.g < 3) { con(q); F.arco(q.P, q.g ? -0.03 : 0, 1, q.r0 * (q.g ? 1 : 1.12), q.r1, D.tratti[q.g], D.lati[q.g], 0.80 + 0.04 * q.g, 0.84 + 0.04 * q.g, q.g === 0 || (q.g === 1 && q.ramo < 3) ? 0.002 : 0.5) } // 0,002: la corteccia a scaglie del fusto, ma restano interi anche quando il fusto svanisce davanti all'obiettivo
  F.palco(); fusto(F, quale === 'ricco' ? 18 : 12, SCORZA)
}

/** Il fusto: piede con le radici, dritto fin dove si apre, poi si perde dentro le branche. */
function fusto(F, lati, SCORZA) {
  const T = [[-0.05, 1.12, 1, 0, 0.62], [0.045, 1.02, 0.18, 0.12, 0.85], [0.17, 0.88, 0.06, 0.5, 0.95], [FORCA - 0.015, 0.86, 0, 0.95, 0.9], [FORCA + 0.035, 0.52, 0, 1, 0.8], [FORCA + 0.075, 0.1, 0, 0.9, 0.7]], righe = []
  for (const [y, k, radici, v, luce] of T) righe.push(Array.from({ length: lati + 1 }, (_, i) => {
    const a = (i % lati) / lati * 6.283185, c = Math.cos(a), s = Math.sin(a), nodo = 1.38 + 0.30 * Math.sin(a * 4 + 1), r = FUSTO * k * (radici === 1 ? nodo : 1 + (nodo - 1.38) * radici); return F.v(c * r, y, s * r, SCORZA, i / lati, v, c, 0.1, s, luce, 0) }))
  for (let j = 0; j + 1 < righe.length; j++) for (let i = 0; i < lati; i++) F.quad(righe[j][i], righe[j][i + 1], righe[j + 1][i], righe[j + 1][i + 1])
}
