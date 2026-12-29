// La macchina del caffè dei chioschi: due gruppi sotto la calotta smaltata, portafiltri col doppio becco, griglia, manometro, lance del vapore, tazzine.
// Riferimento: il centro della base sul ripiano. +Z verso l'oste. Misure in metri.
import { materia, pezzo, poni } from './scultura.js'
const PI = Math.PI, TAU = PI * 2, INOX = '#c9ced4', CROMO = { metallo: 1, ruvido: 0.13 }, SATINATO = { metallo: 1, ruvido: 0.34 }, GOMMA = { ruvido: 0.5 }, SMALTO = { ruvido: 0.16 }, BIANCO = '#f3efe4', ROSSO = '#a3201f'
const seno = (q, e) => Math.sign(q) * Math.abs(q) ** e
/** La sezione della calotta: un rettangolo tutto curvo, z e y. */
const calotta = (a, k = 1) => [0.132 * k * seno(Math.cos(a), 0.55), 0.282 + 0.078 * k * seno(Math.sin(a), 0.6)]

export function caffeChiosco(D, S, { velo, filo, tornio }, dove) {
  const m = (g, c, o, x = 0, y = 0, z = 0, giro = [0, 0, 0]) => D.push(poni(poni(materia(g, c, o), [x, y, z], giro), dove))
  // piedi, vasca con la griglia, schiena
  for (const x of [-0.24, 0.24]) for (const z of [-0.12, 0.13]) m(tornio([[0.0005, 0], [0.017, 0], [0.018, 0.004], [0.012, 0.012], [0.012, 0.028]], { lati: 20 }), '#17181a', GOMMA, x, 0, z)
  m(pezzo(0.56, 0.04, 0.33, 0.012), INOX, SATINATO, 0, 0.044, 0); m(pezzo(0.5, 0.002, 0.2, 0.0008), '#0d0e10', { ruvido: 0.8 }, 0, 0.0645, 0.045); for (let i = 0; i < 26; i++) m(pezzo(0.006, 0.005, 0.2, 0.002), INOX, CROMO, -0.2375 + i * 0.019, 0.067, 0.045)
  for (const z of [-0.055, 0.145]) m(pezzo(0.506, 0.007, 0.007, 0.003), INOX, CROMO, 0, 0.067, z); m(pezzo(0.53, 0.17, 0.09, 0.01), INOX, SATINATO, 0, 0.145, -0.1)
  // la calotta smaltata, le guance cromate, i filetti
  m(velo((u, v) => { const [z, y] = calotta(-u * TAU); return [(v - 0.5) * 0.52, y, z] }, 48, 4), ROSSO, { ...SMALTO, doppio: true })
  for (const l of [-1, 1]) { m(velo((u, v) => { const [z, y] = calotta(-u * TAU, 1.045 * v); return [l * (0.262 + 0.016 * Math.sqrt(Math.max(0, 1 - v ** 6))), y, z] }, 48, 10), INOX, { ...CROMO, doppio: true }); m(velo((u, v) => { const [z, y] = calotta(-u * TAU, 1.045); return [l * (0.248 + 0.014 * v), y, z] }, 48, 1), INOX, { ...CROMO, doppio: true }) }
  for (const y of [0.262, 0.302]) for (const l of [-1, 1]) m(filo([[l * 0.026, y, 0.1325], [l * 0.247, y, 0.1325]], 0.0026, 8, 3), INOX, CROMO)
  // il manometro: ghiera, quadrante, tacche, lancetta
  m(tornio([[0.0265, 0], [0.034, 0.002], [0.035, 0.009], [0.031, 0.013], [0.0275, 0.0115], [0.027, 0.006]], { lati: 44 }), INOX, CROMO, 0, 0.282, 0.128, [PI / 2, 0, 0]); m(tornio([[0.0005, 0.0065], [0.028, 0.006]], { lati: 40, duro: true }), BIANCO, { ruvido: 0.3, doppio: true }, 0, 0.282, 0.128, [PI / 2, 0, 0])
  for (let i = 0; i < 13; i++) { const a = -PI * 0.25 + i / 12 * PI * 1.5, r = i % 3 ? 0.0225 : 0.0212; m(pezzo(i % 3 ? 0.003 : 0.0055, i % 3 ? 0.0009 : 0.0014, 0.0006, 0.0002), i > 9 ? '#b01818' : '#151515', GOMMA, Math.cos(a) * r, 0.282 + Math.sin(a) * r, 0.1352, [0, 0, a]) }
  m(pezzo(0.0205, 0.0017, 0.0008, 0.0003), '#b01818', GOMMA, Math.cos(2.2) * 0.0085, 0.282 + Math.sin(2.2) * 0.0085, 0.1362, [0, 0, 2.2]); m(tornio([[0.0003, 0.0022], [0.0026, 0.0016], [0.003, 0]], { lati: 12 }), '#151515', GOMMA, 0, 0.282, 0.1355, [PI / 2, 0, 0])
  for (const l of [-0.13, 0.13]) {
    // tre tasti sopra ogni gruppo, il gruppo, il portafiltro col manico, i due becchi e la tazzina sotto
    for (let i = -1; i < 2; i++) { m(tornio([[0.0005, 0.007], [0.008, 0.0065], [0.0092, 0.004], [0.0095, 0]], { lati: 22 }), i === 1 ? '#c9a13a' : '#ece8dc', { ruvido: 0.25 }, l + i * 0.028, 0.282, 0.131, [PI / 2, 0, 0]); m(tornio([[0.0095, 0], [0.012, 0.0005], [0.0118, 0.003], [0.0095, 0.0035]], { lati: 22 }), INOX, CROMO, l + i * 0.028, 0.282, 0.131, [PI / 2, 0, 0]) }
    m(tornio([[0.0005, 0.044], [0.03, 0.044], [0.031, 0.026], [0.041, 0.022], [0.0425, 0.016], [0.0425, 0.003], [0.04, 0], [0.0005, 0]], { lati: 40 }), INOX, CROMO, l, 0.171, 0.055)
    m(tornio([[0.0005, 0], [0.012, 0], [0.026, 0.004], [0.033, 0.012], [0.0345, 0.024], [0.037, 0.026], [0.037, 0.031], [0.0005, 0.032]], { lati: 40 }), INOX, CROMO, l, 0.139, 0.055)
    m(tornio([[0.0005, 0], [0.0095, 0], [0.0095, 0.022], [0.0125, 0.024], [0.0125, 0.032], [0.0105, 0.034]], { lati: 24 }), INOX, CROMO, l, 0.156, 0.085, [PI / 2 + 0.09, 0, 0]); m(tornio([[0.0105, 0], [0.012, 0.006], [0.0115, 0.03], [0.0135, 0.062], [0.015, 0.09], [0.0125, 0.103], [0.0005, 0.107]], { lati: 26 }), '#17120f', { ruvido: 0.28 }, l, 0.1532, 0.117, [PI / 2 + 0.09, 0, 0])
    for (const q of [-1, 1]) m(filo([[0, 0.012, 0], [q * 0.004, 0.002, 0], [q * 0.013, -0.003, 0], [q * 0.0145, -0.013, 0]], 0.0048, 12, 18), INOX, CROMO, l, 0.136, 0.055)
    m(tornio([[0.0005, 0.002], [0.017, 0], [0.018, 0.003], [0.0265, 0.018], [0.0295, 0.041], [0.0285, 0.0418], [0.0272, 0.041], [0.0245, 0.019], [0.0005, 0.012]], { lati: 32 }), BIANCO, SMALTO, l, 0.0697, 0.055); m(tornio([[0.0005, 0.0301], [0.0262, 0.03]], { lati: 28, duro: true }), (x, y, z) => (Math.hypot(x, z) > 0.022 ? [0.42, 0.21, 0.08] : [0.27, 0.12, 0.042]), { ruvido: 0.35, doppio: true }, l, 0.0697, 0.055)
    m(filo([[0.0265, 0.034, 0], [0.039, 0.034, 0], [0.041, 0.022, 0], [0.0255, 0.014, 0]], 0.0028, 9, 22), BIANCO, SMALTO, l, 0.0697, 0.055, [0, l > 0 ? -0.7 : PI + 0.7, 0])
  }
  // le lance del vapore col pomello
  for (const l of [-1, 1]) { m(filo([[l * 0.232, 0.212, 0.09], [l * 0.246, 0.2, 0.125], [l * 0.256, 0.15, 0.15], [l * 0.25, 0.092, 0.157]], 0.0042, 11, 34), INOX, CROMO); m(tornio([[0.0005, 0], [0.0035, 0.001], [0.006, 0.007], [0.005, 0.014], [0.004, 0.015]], { lati: 16 }), INOX, CROMO, l * 0.2505, 0.086, 0.1565); m(filo([[l * 0.2555, 0.156, 0.1485], [l * 0.253, 0.12, 0.1545]], 0.0068, 12, 6), '#17181a', GOMMA)
    m(tornio([[0.007, 0], [0.007, 0.01], [0.0165, 0.012], [0.018, 0.018], [0.0165, 0.026], [0.0005, 0.028]], { lati: 30 }), '#17120f', { ruvido: 0.3 }, l * 0.212, 0.282, 0.129, [PI / 2, 0, 0]) }
  // il piano scaldatazze: vassoio, ringhierina, tazzine a rovescio e dritte
  m(pezzo(0.5, 0.012, 0.235, 0.005), INOX, SATINATO, 0, 0.362, 0); m(filo([[-0.244, 0, 0.112], [-0.244, 0, -0.112], [0.244, 0, -0.112], [0.244, 0, 0.112]].flatMap(([x, y, z], i, a) => { const w = a[i + 1]; return w ? [[x, y, z], [x + (w[0] - x) * 0.03, y, z + (w[2] - z) * 0.03], [x + (w[0] - x) * 0.97, y, z + (w[2] - z) * 0.97]] : [[x, y, z]] }), 0.003, 8, 60), INOX, CROMO, 0, 0.392, 0); m(filo([[-0.244, 0.392, 0.112], [0.244, 0.392, 0.112]], 0.003, 8, 3), INOX, CROMO)
  for (const x of [-0.244, 0, 0.244]) for (const z of [-0.112, 0.112]) m(tornio([[0.003, 0], [0.003, 0.024]], { lati: 9, giri: 1 }), INOX, CROMO, x, 0.367, z)
  for (let i = 0; i < 14; i++) { const x = -0.195 + (i % 7) * 0.065, z = -0.045 + 0.085 * Math.floor(i / 7), capo = i % 3 === 1, a = i * 1.9; m(tornio([[0.0005, 0.002], [0.016, 0], [0.017, 0.003], [0.0245, 0.018], [0.0275, 0.041], [0.0262, 0.0418], [0.025, 0.04], [0.0225, 0.019], [0.0005, 0.008]], { lati: 28 }), i % 5 ? BIANCO : ROSSO, SMALTO, x, capo ? 0.41 : 0.368, z, [capo ? PI : 0, 0, 0]); m(filo([[0.0245, 0.034, 0], [0.036, 0.034, 0], [0.038, 0.022, 0], [0.0235, 0.014, 0]], 0.0026, 8, 18), i % 5 ? BIANCO : ROSSO, SMALTO, x, capo ? 0.41 : 0.368, z, [capo ? PI : 0, a, 0]) }
}
