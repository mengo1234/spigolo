// La vecchia cassa di ottone dei chioschi: cassetto di legno, corpo fuso coi fregi, tasti tondi, manovella, importo leggibile dai due lati.
// Riferimento: il centro della base. +Z verso l'oste, quindi chi ordina ne vede il dorso. Misure in metri.
import { materia, nuvole, pezzo, poni } from './scultura.js'
const PI = Math.PI, TAU = PI * 2, FINE = 0.62 * PI, METALLO = { metallo: 1, ruvido: 0.36 }, LUCIDO = { metallo: 1, ruvido: 0.2 }, CHIARO = '#b98d42', NERO = '#17130f'
/** Ottone vecchio: le macchie e il nero nei fondi. */
const fuso = (k) => (x, y, z) => { const q = k * (0.62 + 0.55 * nuvole(x * 46, y * 46, z * 46, 3)); return [0.47 * q, 0.31 * q, 0.115 * q] }
/** Il profilo del corpo, dai tasti (a = 0) al dorso (a = FINE). */
const profilo = (a) => [0.07 + 0.15 * Math.sin(a) ** 0.8, 0.11 - 0.16 * (1 - Math.cos(a))]
/** Un ricciolo che parte largo e si chiude in (x, y). */
const ricciolo = (x, y, r, da, verso, giri = 1.35, n = 18) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = da + verso * t * giri * TAU, q = r * (1 - 0.86 * t); return [x + Math.cos(a) * q, y + Math.sin(a) * q, 0] })
const CIFRE = { 3: [[-1, 0.8], [-0.4, 1], [0.6, 0.9], [0.7, 0.45], [-0.1, 0.05], [0.8, -0.35], [0.6, -0.9], [-0.4, -1], [-1, -0.75]], 5: [[0.8, 1], [-0.7, 1], [-0.8, 0.1], [0.2, 0.25], [0.85, -0.2], [0.6, -0.85], [-0.2, -1], [-0.9, -0.75]], 0: [[0, 1], [-0.75, 0.6], [-0.85, 0], [-0.75, -0.6], [0, -1], [0.75, -0.6], [0.85, 0], [0.75, 0.6], [0, 1]] }

export function cassaChiosco(D, S, { velo, filo, tornio }, dove, gira) {
  const M = [], m = (g, c, o = METALLO) => { const q = materia(g, c, o); M.push(q); return q }, legno = (w, h, d, x, y, z, seme, c = S.trave) => m(pezzo(w, h, d, 0.005), c, { tipo: 'legno', ruvido: 0.42, seme }).translate(x, y, z)
  // la base: zoccolo, cassetto col suo gioco e il pomello, cornice
  legno(0.268, 0.014, 0.258, 0, 0.011, 0, 8); legno(0.25, 0.046, 0.236, 0, 0.038, -0.002, 9); legno(0.264, 0.01, 0.254, 0, 0.0655, 0, 10); m(pezzo(0.222, 0.038, 0.004, 0.001), NERO, { ruvido: 0.9 }).translate(0, 0.0385, 0.1155); legno(0.216, 0.033, 0.012, 0, 0.0385, 0.1165, 11)
  M.push(poni(materia(tornio([[0.0005, 0.02], [0.006, 0.019], [0.0095, 0.013], [0.006, 0.006], [0.0045, 0.003], [0.01, 0.001], [0.0105, 0]], { lati: 22 }), CHIARO, LUCIDO), [0, 0.0385, 0.1225], [PI / 2, 0, 0]))
  for (const x of [-0.115, 0.115]) for (const z of [-0.11, 0.11]) m(tornio([[0.0005, 0], [0.011, 0], [0.013, 0.003], [0.01, 0.0065]], { lati: 16 }), CHIARO, METALLO).translate(x, 0, z)
  // il corpo: il manto curvo, i fianchi, il dorso
  m(velo((u, v) => { const [y, z] = profilo(v * FINE); return [(u - 0.5) * 0.23, y, z] }, 14, 26, false), fuso(1), { ...METALLO, doppio: true })
  for (const l of [-1, 1]) {
    m(velo((u, v) => { const [y, z] = profilo(u * FINE); return [l * 0.112, 0.07 + (y - 0.07) * v, z] }, 26, 4, false), fuso(0.55), { ...METALLO, doppio: true })
    m(filo(Array.from({ length: 17 }, (_, i) => { const [y, z] = profilo(i / 16 * FINE); return [l * 0.1145, y - 0.001, z] }), 0.0046, 9, 40), CHIARO); m(filo([[l * 0.1145, 0.074, 0.108], [l * 0.1145, 0.074, -0.106]], 0.0046, 9, 4), CHIARO)
    // il fregio del fianco: due riccioli che si guardano e una rosetta
    for (const [z, y, r, da, v] of [[0.03, 0.118, 0.03, PI, -1], [-0.045, 0.142, 0.036, 0, 1], [-0.062, 0.098, 0.016, 0, -1]]) M.push(poni(materia(filo(ricciolo(z, y, r, da, v), 0.0023, 7, 44), CHIARO, LUCIDO), [l * 0.1128, 0, 0], [0, -PI / 2, 0]))
    M.push(poni(materia(tornio([[0.0005, 0.005], [0.004, 0.0045], [0.006, 0.002], [0.0105, 0.0025], [0.012, 0]], { lati: 20 }), CHIARO, LUCIDO), [l * 0.112, 0.1, -0.008], [0, 0, -l * PI / 2]))
  }
  const dietro = (g, c, o, x = 0, y = 0, z = 0, giro = [0, 0, 0]) => M.push(poni(materia(g, c, o), [x, y, -0.108 - z], giro)), fondo = (u) => 0.142 + u
  m(pezzo(0.228, 0.142, 0.008, 0.003), fuso(0.5)).translate(0, 0.14, -0.104)
  const quadro = (w, h, r, z) => { for (const l of [-1, 1]) { dietro(filo([[-w, 0, 0], [w, 0, 0]], r, 8, 3), CHIARO, METALLO, 0, fondo(l * h), z); dietro(filo([[0, -h, 0], [0, h, 0]], r, 8, 3), CHIARO, METALLO, l * w, fondo(0), z); for (const q of [-1, 1]) dietro(tornio([[0.0004, 0.0062], [0.0045, 0.005], [0.0072, 0]], { lati: 18 }), CHIARO, LUCIDO, l * w, fondo(q * h), z, [-PI / 2, 0, 0]) } }
  quadro(0.107, 0.064, 0.0042, 0.001); for (const [x0, y0, x1, y1, n] of [[-0.096, 0.054, 0.096, 0.054, 24], [-0.096, -0.054, 0.096, -0.054, 24], [-0.096, -0.045, -0.096, 0.045, 11], [0.096, -0.045, 0.096, 0.045, 11]]) for (let i = 0; i < n; i++) dietro(tornio([[0.0003, 0.0024], [0.0019, 0.0016], [0.0026, 0]], { lati: 8, giri: 3 }), CHIARO, LUCIDO, x0 + (x1 - x0) * i / (n - 1), fondo(y0 + (y1 - y0) * i / (n - 1)), 0, [-PI / 2, 0, 0])
  for (const l of [-1, 1]) for (const [x, y, r, da, v] of [[0.06, 0.02, 0.024, PI, -1], [0.06, -0.02, 0.024, PI, 1], [0.083, 0, 0.011, 0, 1]]) dietro(filo(ricciolo(x, y, r, da, v).map((p) => [l * p[0], p[1], 0]), 0.0023, 7, 44), CHIARO, LUCIDO, 0, fondo(0), 0.0008)
  // il medaglione smaltato: due cime e la neve
  const smalto = S.stoffa; dietro(tornio([[0.0005, 0.0045], [0.026, 0.0035], [0.0285, 0.0055], [0.032, 0.005], [0.0335, 0]], { lati: 40 }), (x, y, z) => (Math.hypot(x, z) > 0.0262 ? [0.5, 0.35, 0.14] : [0.2, 0.36, 0.5]), { ruvido: 0.16 }, 0, fondo(0), 0.001, [-PI / 2, 0, 0])
  for (const [x, h, w, z] of [[0.008, 0.013, 0.013, 0.0046], [-0.006, 0.019, 0.016, 0.0052]]) { dietro(velo((u, v) => [x + (u - 0.5) * 2 * w * (1 - v), -0.013 + h * v, 0], 12, 6, false), '#26323f', { ruvido: 0.2, doppio: true }, 0, fondo(0), z); dietro(velo((u, v) => { const k = (u - 0.5) * 2, b = 0.62 + 0.09 * Math.cos(k * 9.4); return [x + k * w * (1 - (b + (1 - b) * v)), -0.013 + h * (b + (1 - b) * v), 0] }, 12, 6, false), '#f2f4f6', { ruvido: 0.25, doppio: true }, 0, fondo(0), z + 0.0004) }
  dietro(filo(Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * TAU) * 0.0365, Math.sin(i / 20 * TAU) * 0.0365, 0]), 0.0016, 6, 48), smalto, { ruvido: 0.25 }, 0, fondo(0), 0.001)
  // l'importo, uguale davanti e dietro: finestra nera, quattro bandierine color crema
  m(pezzo(0.17, 0.02, 0.04, 0.006), fuso(0.8)).translate(0, 0.226, -0.05); m(pezzo(0.2, 0.062, 0.044, 0.008), fuso(1)).translate(0, 0.264, -0.05); m(pezzo(0.21, 0.008, 0.052, 0.003), CHIARO).translate(0, 0.297, -0.05)
  for (const l of [1, -1]) { const faccia = (g, c, o, x, y, z) => M.push(poni(materia(g, c, o).translate(x, y, z), [0, 0.263, -0.05], [0, l > 0 ? 0 : PI, 0]))
    faccia(pezzo(0.176, 0.044, 0.002, 0.0008), NERO, { ruvido: 0.7 }, 0, 0, 0.0222); for (const y of [-0.0235, 0.0235]) faccia(filo([[-0.09, 0, 0], [0.09, 0, 0]], 0.0026, 7, 3), CHIARO, LUCIDO, 0, y, 0.0232); for (const x of [-0.09, 0.09]) faccia(filo([[0, -0.0235, 0], [0, 0.0235, 0]], 0.0026, 7, 3), CHIARO, LUCIDO, x, 0, 0.0232)
    for (const [i, c] of ['3', '5', '0'].entries()) { const x = [-0.05, 0.012, 0.055][i]; faccia(pezzo(0.036, 0.036, 0.0016, 0.0006), '#e9e0c8', { ruvido: 0.45 }, x, -0.001, 0.0236); faccia(filo(CIFRE[c].map(([a, b]) => [a * 0.0078, b * 0.0118, 0]), 0.0017, 6, 26), '#16120f', { ruvido: 0.5 }, x, -0.001, 0.0243) }
    faccia(filo([[0.001, 0.003, 0], [-0.001, -0.004, 0]], 0.0018, 6, 3), '#e9e0c8', { ruvido: 0.5 }, -0.0195, -0.013, 0.0236) }
  // il fastigio e le due palline
  for (const l of [-1, 1]) { for (const [x, y, r, da, v] of [[0.03, 0.316, 0.017, PI, -1], [0.066, 0.311, 0.012, PI, -1]]) m(filo(ricciolo(x, y, r, da, v).map((p) => [l * p[0], p[1], 0]), 0.0026, 7, 40), CHIARO, LUCIDO).translate(0, 0, -0.05); m(tornio([[0.0045, 0], [0.003, 0.005], [0.0065, 0.009], [0.007, 0.0125], [0.004, 0.017], [0.0004, 0.019]], { lati: 18 }), CHIARO, LUCIDO).translate(l * 0.094, 0.3, -0.05) }
  m(tornio([[0.0045, 0], [0.0035, 0.008], [0.009, 0.014], [0.0105, 0.021], [0.006, 0.029], [0.0004, 0.033]], { lati: 22 }), CHIARO, LUCIDO).translate(0, 0.3, -0.05)
  // i tasti: gambo, ghiera e bottone
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const [y, z] = profilo((0.2 + r * 0.17) * FINE); M.push(poni(materia(tornio([[0.002, -0.008], [0.002, 0.006], [0.0095, 0.007], [0.0098, 0.0105], [0.0005, 0.011]], { lati: 24, duro: true }), (x, b, q) => { const d = Math.hypot(x, q); return d > 0.0085 || b < 0.006 ? [0.5, 0.36, 0.14] : c === 5 ? [0.5, 0.05, 0.05] : [0.86, 0.83, 0.74] }, { ruvido: 0.25 }), [-0.085 + c * 0.034, y, z], [0.95 - r * 0.2, 0, 0])) }
  // la manovella, dal lato del palo
  const X = -0.116; M.push(poni(materia(tornio([[0.0005, 0.012], [0.007, 0.012], [0.0085, 0.007], [0.017, 0.005], [0.018, 0]], { lati: 24 }), CHIARO, METALLO), [X, 0.128, 0.02], [0, 0, PI / 2])); m(filo([[X - 0.009, 0.128, 0.02], [X - 0.013, 0.145, 0.028], [X - 0.014, 0.176, 0.046]], 0.0042, 9, 16), CHIARO, LUCIDO)
  M.push(poni(materia(tornio([[0.004, 0], [0.0075, 0.006], [0.0095, 0.02], [0.0075, 0.034], [0.0004, 0.038]], { lati: 20 }), S.scuro, { ruvido: 0.3 }), [X - 0.013, 0.176, 0.046], [0, 0, PI / 2]))
  for (const q of M) D.push(poni(q, dove, gira))
}
