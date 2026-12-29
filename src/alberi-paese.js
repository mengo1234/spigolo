// Gli alberi di Racines di Dentro dove stanno davvero, letti a occhio dalla veduta dal satellite (scarto 2–3 m): la fascia lungo il torrente fra la
// statale e i parcheggi, le siepi degli alberghi, i gruppi e gli alberi soli sui prati. Dentro il riquadro il bosco a caso non mette più piante isolate;
// i boschi veri restano quelli di OpenStreetMap. Chi li disegna: src/alberi.js (`veri`) e src/mughi.js (gli arbusti).
const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }

/** Il riquadro guardato: x da, x a, z da, z a. */
const ZONA = [-60, 530, -1560, -1235]
export const inPaese = (x, z) => x > ZONA[0] && x < ZONA[1] && z > ZONA[2] && z < ZONA[3]

/** Le fasce: punti della linea, mezza larghezza, metri fra una pianta e l'altra, quanti abeti (0–1; il resto larici), quanto alti, arbusti ogni m². */
const FASCE = [
  // fra la statale e il parcheggio, da ponente: la quinta di abeti alti davanti ai Tenne, poi il torrente
  [[[-58, -1337], [-20, -1336], [4, -1336]], 5, 6.5, 0.45, 9, 0.1], [[[4, -1337], [30, -1339], [54, -1342]], 5.5, 4.6, 0.95, 17, 0.02],
  [[[58, -1346], [84, -1352], [104, -1359]], 4, 6.5, 0.3, 7, 0.14], [[[132, -1372], [160, -1376], [192, -1374], [212, -1370]], 3.5, 6, 0.4, 8.5, 0.12], [[[150, -1364], [180, -1364], [205, -1360]], 2.5, 7.5, 0.15, 7, 0.1],
  // fra il ponte delle macchine e la passerella, poi giù verso levante su tutte e due le rive
  [[[224, -1366], [240, -1357]], 5, 5, 0.6, 10, 0.1], [[[251, -1360], [275, -1353], [300, -1347], [330, -1337]], 4.5, 4.8, 0.65, 11, 0.09], [[[252, -1348], [285, -1343], [315, -1334], [340, -1322]], 3.5, 5.5, 0.6, 10, 0.08],
  [[[340, -1332], [362, -1325], [384, -1321]], 5, 5, 0.7, 11, 0.06], [[[383, -1326], [398, -1327], [414, -1326]], 4, 5, 0.9, 16, 0.02], [[[372, -1303], [394, -1296]], 6, 6, 0.4, 8, 0.1],
  [[[424, -1329], [446, -1328], [468, -1322]], 7, 5, 0.75, 13, 0.05], [[[428, -1312], [470, -1311], [526, -1314]], 11, 5, 0.9, 16, 0.02],
  // il rio che scende dietro il Wald e l'orlo del bosco sul prato
  [[[136, -1318], [118, -1304], [103, -1290], [86, -1277], [64, -1264]], 2.5, 8, 0.1, 8, 0.05], [[[30, -1288], [58, -1289], [84, -1296]], 3.5, 6, 0.5, 9, 0.05], [[[133, -1312], [156, -1306]], 6, 4.8, 0.9, 13, 0.02],
  // sotto lo Schölzhorn e lungo la via che scende
  [[[482, -1394], [498, -1386], [492, -1374], [505, -1368]], 6, 5.5, 0.55, 9.5, 0.08], [[[448, -1390], [476, -1386]], 3, 6, 0.3, 6, 0.1], [[[508, -1364], [528, -1366]], 2.5, 4, 1, 9, 0], [[[423.5, -1398], [424, -1352]], 1.4, 7, 0.4, 5.5, 0.12],
  // le siepi di abeti fra le case in alto e la macchia dietro la segheria
  [[[372, -1523], [392, -1529]], 1.2, 3.2, 1, 5.5, 0], [[[366, -1507], [376, -1517]], 1.6, 3, 1, 6, 0], [[[418, -1558], [428, -1544], [418, -1530]], 6, 5, 0.5, 9, 0.08], [[[322, -1477], [340, -1480], [356, -1489]], 1.2, 5, 0.5, 4, 0.1],
  // il boschetto sopra la statale verso il prato, e la fila di cespugli al bordo
  [[[165, -1446], [172, -1436], [180, -1424]], 3.5, 5, 0.6, 11, 0.05],
]
/** Gli alberi soli: x, z, che cosa (0–2 abete, 3 larice), alti. */
const SOLI = [
  [-55, -1361, 0, 19], [-46, -1360, 1, 16], [-51, -1365, 0, 14], // i due abeti sopra la strada, a ponente dei Tenne
  [131, -1409, 3, 10], [107, -1386, 3, 4.5], [113, -1391, 1, 5], [172, -1382, 1, 8], [185, -1381, 0, 9],
  [181, -1327, 0, 15], [188, -1328, 0, 13], [194, -1331, 3, 9], // accanto allo Stub'n
  [299, -1394, 3, 7], [310, -1395, 3, 8], [317, -1394, 3, 7], [299, -1378, 3, 9], [302, -1403, 1, 8], [307, -1403, 0, 8], [312, -1404, 1, 9],
  [152, -1500, 0, 14], [150, -1491, 3, 11], [146, -1494, 1, 8], [153, -1478, 0, 9], [155, -1471, 3, 7], [164, -1497, 3, 12], [167, -1506, 3, 13], [173, -1504, 3, 12], [160, -1505, 0, 13], [193, -1529, 1, 11], [196, -1523, 3, 6], [235, -1543, 3, 4], // sul prato alto
  [117, -1446, 3, 9], [96, -1467, 3, 6], [111, -1448, 3, 5], [190, -1427, 1, 8], [198, -1424, 1, 7],
  [430, -1408, 0, 9], [441, -1402, 1, 9], [428, -1352, 0, 12], [497, -1355, 1, 10], [425, -1346, 3, 4.5],
  [493, -1497, 3, 10], [499, -1499, 3, 9], [506, -1489, 3, 7], [489, -1546, 3, 6], [508, -1552, 3, 9], [345, -1529, 1, 5], [353, -1525, 1, 5], [361, -1531, 0, 6], [351, -1507, 0, 7], [330, -1459, 3, 5],
]

let tutti = null
/** Tutti, una volta sola: alberi [x, z, tipo, alto] e arbusti [x, z, alto]. Sempre gli stessi. */
function elenco() {
  if (tutti) return tutti
  const alberi = SOLI.map((q) => [...q]), arbusti = []
  FASCE.forEach(([P, mezza, passo, abeti, alto, siepe], f) => {
    for (let i = 1; i < P.length; i++) {
      const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L, file = Math.max(1, Math.round(mezza * 2 / passo))
      for (let k = 0; k * passo < L; k++) for (let r = 0; r < file; r++) {
        const q = f * 37 + i * 11 + r * 5.3, a = caso(k, q), b = caso(q, k + 9), c = caso(k + 3, q + 7), t = (k + 0.15 + 0.7 * a) * passo / L; if (t >= 1 || caso(q + 2, k * 3 + 1) < 0.1) continue // qualche varco
        const l = (file > 1 ? ((r + 0.5) / file * 2 - 1) * mezza : 0) + (b - 0.5) * Math.min(passo * 0.7, mezza * 1.2)
        alberi.push([ax + (bx - ax) * t + nx * l, az + (bz - az) * t + nz * l, c < abeti ? (c < abeti * 0.5 ? 0 : c < abeti * 0.8 ? 1 : 2) : 3, alto * (0.62 + 0.55 * caso(q, k + 31))])
      }
      for (let k = 0, n = L * mezza * 3.4 * siepe; k < n; k++) { const t = caso(k, f + i * 7 + 0.3), l = (caso(f + i, k + 0.7) * 2 - 1) * (mezza + 0.6); arbusti.push([ax + (bx - ax) * t + nx * l, az + (bz - az) * t + nz * l, 0.9 + 1.3 * caso(k, f + 55)]) }
    }
  })
  return (tutti = { alberi, arbusti })
}
const dentro = (L, x0, z0, lato) => L.filter(([x, z]) => x >= x0 && z >= z0 && x < x0 + lato && z < z0 + lato)
export const alberiVeri = (x0, z0, lato) => dentro(elenco().alberi, x0, z0, lato)
export const arbustiVeri = (x0, z0, lato) => dentro(elenco().arbusti, x0, z0, lato)
/** Le celle di lato `lato` che hanno almeno un arbusto: [i, j]. */
export const celleArbusti = (lato) => [...new Set(elenco().arbusti.map(([x, z]) => Math.floor(x / lato) + ',' + Math.floor(z / lato)))].map((k) => k.split(',').map(Number))
