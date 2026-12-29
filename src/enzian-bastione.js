// Il piazzale dell'Enzianhütte sopra la statale: un ventaglio di lastre chiuso da un bastione curvo di pietra calda, col corso
// di lastre sporgenti a metà parapetto, i pilastri murati e la ringhiera di ferro ruggine. Da Street View e dal satellite;
// l'altezza del muro è stimata. Il ciglio è lo stesso che scava il terreno (costa-enzian.js).
import { CIGLIO, SALTO } from './costa-enzian.js'
import { SASSO, cuscino, parapetto, rami } from './edile.js'
import { scalaRifugio } from './scale-rifugi.js'

const PI = Math.PI, Y = 0.57, NORD = -1.9, LEV = [9.3, NORD], PON = [-19.8, NORD], CRESTA = Y + 0.5
/** I pilastri murati: indici del ciglio. */
const PILASTRI = [0, 5, 10, 14]

/** Le normali in fuori ai nodi del ciglio (la media dei due lati). */
const FUORI = CIGLIO.map((_, i) => {
  let x = 0, z = 0
  for (const k of [i, i + 1]) { const a = CIGLIO[k - 1], b = CIGLIO[k]; if (!a || !b) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); x -= (b[1] - a[1]) / L; z += (b[0] - a[0]) / L }
  const L = Math.hypot(x, z); return [x / L, z / L]
})
const spostato = (i, d) => [CIGLIO[i][0] + FUORI[i][0] * d, CIGLIO[i][1] + FUORI[i][1] * d]

/** Fascia di lastre che segue la curva: sopra, sotto e i due cigli. */
function corso(C, m, y0, y1, fuori, dentro) {
  const col = C.tinta({ ...m, mosso: 0 })
  for (let i = 1; i < CIGLIO.length; i++) {
    const a = spostato(i - 1, fuori), b = spostato(i, fuori), c = spostato(i, dentro), d = spostato(i - 1, dentro), P = ([x, z], y) => [x, y, z], O = { liscio: true }
    C.quad(m, P(a, y0), P(b, y0), P(b, y1), P(a, y1), null, col, O); C.quad(m, P(a, y1), P(b, y1), P(c, y1), P(d, y1), null, col, O)
    C.quad(m, P(d, y0), P(c, y0), P(b, y0), P(a, y0), null, col, O); C.quad(m, P(c, y0), P(d, y0), P(d, y1), P(c, y1), null, col, O)
  }
}

export function* bastioneEnzian(C, M) {
  const sasso = M.T('pietra', 0xffe2bd), lastra = { ...M.T('conci', 0xb9a48c, { neve: 0.3 }), base: SASSO }, ruggine = M.T('tinta', 0x6e3428, { neve: 0.25 }), ferro = M.T('metallo', 0x4a3a36, { neve: 0.1, mosso: 0 })
  // ───── il piano: lastre, e sopra la neve pestata dagli scarponi
  const pesta = { ...M.pesta, neve: 0.85 }, k = 3.1, cl = C.tinta({ ...M.lastre, mosso: 0 }), cp = C.tinta({ ...pesta, mosso: 0 })
  const telo = (a, b) => {
    C.quad(M.lastre, [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], Y, NORD], [a[0], Y, NORD], null, cl)
    C.quad(pesta, [a[0], Y + 0.02, a[1]], [b[0], Y + 0.02, b[1]], [b[0], Y + 0.02, NORD], [a[0], Y + 0.02, NORD], [[a[0] / k, -a[1] / k], [b[0] / k, -b[1] / k], [b[0] / k, -NORD / k], [a[0] / k, -NORD / k]], cp)
  }
  telo(PON, CIGLIO[0]); for (let i = 1; i < CIGLIO.length; i++) telo(CIGLIO[i - 1], CIGLIO[i]); telo(CIGLIO.at(-1), [LEV[0], NORD + 0.001])
  yield
  // ───── il muro, un tratto per volta nel suo piano: la trama dei sassi continua da un tratto all'altro
  let s = 0; const cs = C.tinta({ ...sasso, mosso: 0 })
  const tratto = (a, b, fai) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; C.entro(a[0] - dx * s, 0, a[1] - dz * s, Math.atan2(-dz, dx), () => fai(s, s + L)); s += L }
  for (let i = 1; i < CIGLIO.length; i++) {
    tratto(CIGLIO[i - 1], CIGLIO[i], (p, q) => {
      C.quad(sasso, [p, Y - SALTO - 2.4, 0], [q, Y - SALTO - 2.4, 0], [q, CRESTA, 0], [p, CRESTA, 0], null, cs, { alto: 1.25 })
      C.quad(sasso, [q - 0.03, Y, -0.36], [p + 0.03, Y, -0.36], [p + 0.03, CRESTA, -0.36], [q - 0.03, CRESTA, -0.36], null, cs)
      C.in(1, () => cuscino(C, M, q - p - 0.02, 0.1, 0.4, (p + q) / 2, CRESTA + 0.075, -0.18))
      // la ringhiera: due correnti e i tondini fitti, come si vede dalla strada
      const z = 0.075, su = CRESTA + 0.66
      C.tondo([p, su, z], [q, su, z], 0.021, ruggine, 8); C.asta([p, CRESTA + 0.12, z], [q, CRESTA + 0.12, z], 0.012, 0.04, ruggine)
      C.in(1, () => { const n = Math.round((q - p) / 0.12); for (let j = 1; j < n; j++) { const x = p + (q - p) * j / n; C.asta([x, CRESTA + 0.12, z], [x, su, z], 0.011, 0.011, ferro, [0, 0, 1]) } })
    })
    if (i % 5 === 0) yield
  }
  corso(C, lastra, CRESTA, CRESTA + 0.075, 0.05, -0.41); corso(C, lastra, Y - 0.19, Y - 0.06, 0.1, -0.05)
  yield
  // ───── i ritti piatti, imbullonati davanti al muro sotto il corso di lastre
  CIGLIO.forEach((_, i) => {
    if (PILASTRI.includes(i)) return
    const [x, z] = spostato(i, 0.13), g = Math.atan2(FUORI[i][0], FUORI[i][1])
    C.entro(x, 0, z, g, () => {
      C.asta([0, Y - 0.62, 0], [0, CRESTA + 0.74, 0], 0.1, 0.05, ruggine, [0, 0, 1])
      C.in(1, () => { for (const y of [Y - 0.5, Y + 0.22]) { C.scatola(0.17, 0.13, 0.012, ruggine, 0, y, -0.026); for (const l of [-1, 1]) C.tondo([l * 0.064, y, -0.03], [l * 0.064, y, 0.004], 0.013, M.zinco, 6) } })
    })
  })
  for (const i of PILASTRI) {
    const [x, z] = spostato(i, -0.16), g = Math.atan2(FUORI[i][0], FUORI[i][1]), giu = Y - SALTO - 2.4, su = Y + 1.24
    C.entro(x, 0, z, g, () => { C.scatola(0.64, su - giu, 0.64, sasso, 0, (su + giu) / 2, 0); C.scatola(0.78, 0.085, 0.78, lastra, 0, su + 0.042, 0); cuscino(C, M, 0.72, 0.17, 0.72, 0, su + 0.08, 0) })
  }
  yield
  // ───── i lati diritti: muro basso e staccionata, con due scale verso lo spiazzo delle macchine
  const stanghe = { tipo: 'stanghe', m: M.vecchio, legno: M.vecchio }, muretto = (a, b, giu) => C.quad(sasso, [a[0], Y - giu, a[1]], [b[0], Y - giu, b[1]], [b[0], Y - 0.07, b[1]], [a[0], Y - 0.07, a[1]], null, undefined, { sx: 1, dx: 1 })
  muretto(PON, CIGLIO[0], 5.6); muretto(CIGLIO.at(-1), LEV, 5); muretto(LEV, PON, 1.4)
  for (const [a, b] of [[PON, CIGLIO[0]], [CIGLIO.at(-1), LEV], [LEV, PON]]) C.asta([a[0], Y - 0.035, a[1]], [b[0], Y - 0.035, b[1]], 0.2, 0.075, lastra)
  parapetto(C, M, [PON, CIGLIO[0]], Y, stanghe); parapetto(C, M, [CIGLIO.at(-1), LEV], Y, stanghe)
  parapetto(C, M, [PON, [-11.7, NORD]], Y, { ...stanghe, varchi: [[3.2, 5.8]] }); parapetto(C, M, [[0.7, NORD], LEV], Y, { ...stanghe, varchi: [[4, 6.2]] })
  C.entro(0, 0, 0, PI, () => { for (const [a, b] of [[14, 16.6], [-6.9, -4.7]]) scalaRifugio(C, M, { SASSO, cuscino }, a, b, -NORD, Y, M.lastre, stanghe, { quota: 0.15 }) })
  yield
  // ───── gli ingombri: a fette, senza la scarpata di neve riportata (sotto c'è il salto)
  for (const [a, b, z] of [[-19.7, -15.5, 8.4], [-15.5, -9.5, 10.5], [-9.5, -1.5, 11.1], [-1.5, 2.5, 10], [2.5, 6, 7.6], [6, 8.7, 3.6]]) C.impronta((a + b) / 2, (NORD + z) / 2, b - a, z - NORD, 0, false, -6)
  C.spiazzi = [...(C.spiazzi ?? []), { x0: PON[0], x1: LEV[0], z0: 4.3, z1: 11.2, y: Y }]
}

/** Fioriera di travetti rossicci accatastati, con le teste che sporgono agli angoli; d'inverno rami d'abete e neve. */
export function fioriera(C, M, x, z, giro = 0, L = 1.5, y = Y) {
  const m = M.T('legno', 0x7d3f2b, { neve: 0.4 }), P = 0.62, h = 0.105
  C.entro(x, y, z, giro, () => C.in(2, () => {
    C.tocca(0, 0, L / 2, P / 2)
    for (let k = 0; k < 6; k++) { const v = h * (k + 0.5) + 0.02, e = k % 2 ? 0.05 : 0; for (const l of [-1, 1]) { C.smussa([-L / 2 - e, v, l * P / 2], [L / 2 + e, v, l * P / 2], 0.075, h - 0.008, m, 0.01); C.smussa([l * L / 2, v, -P / 2 - 0.05 + e], [l * L / 2, v, P / 2 + 0.05 - e], 0.075, h - 0.008, m, 0.01) } }
    C.scatola(L - 0.06, 0.03, P - 0.06, M.nero, 0, 0.56, 0); cuscino(C, M, L - 0.08, 0.13, P - 0.08, 0, 0.56, 0); for (const v of [-0.14, 0.1]) rami(C, M, -L / 2 + 0.1, L / 2 - 0.1, 0.64, v)
  }))
}
