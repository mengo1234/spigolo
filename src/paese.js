// Il paese ai piedi della cabinovia (Racines di Dentro), i masi, le strade e i parcheggi, e dove stanno davvero i rifugi.
// Posizioni, misure e versi letti dalle mappe viste dall'alto; le forme e i disegni sono nostri, nessuna immagine è copiata.
import * as THREE from 'three'
import { inverno } from './ombre.js'
import { CASE_VERE } from './case-vere.js'

/** Il posto vero di ogni rifugio: punto, verso del davanti (gradi), raggio spianato, piazzale [mezza larghezza, da, a], altezza del nome. */
const POSTI = {
  Kalcheralm: { p: [1344, 245], g: -28, raggio: 19, piazzale: [12.5, -9, 14] },
  Saxnerhütte: { p: [-1140, 650], g: -12, raggio: 19, piazzale: [14, -10, 15] },
  Waldhütte: { p: [-170, 441], g: -30, raggio: 19, piazzale: [13, -7, 11] },
  'Midls Kostn': { p: [-158, -956], g: -25 },
  'Wasserfaller Alm': { p: [-606, 782], g: -63, raggio: 19, piazzale: [14, -9, 16] },
  Edelweisshütte: { p: [1237, 1446], g: 59 },
  'Panorama-Hütte': { p: [1316, 1349], g: 30, piazzale: [8, -6, 7] },
  Jaufenalm: { p: [565, 1832], g: -35 },
  Enzianhütte: { p: [-139.5, 1556], g: -8 },
  'Bergrestaurant Rinneralm': { p: [68, 408], g: -10, raggio: 31, piazzale: [23, -17, 22], alta: 17.5 },
  Flecknerhütte: { p: [-1432, 1448], g: 3 },
  "Ratschingser Stub'n": { p: [219, -1313], g: -20, piazzale: [9, -5, 10] },
  'Pizzeria zum Sepp': { p: [794, -1427], g: 10, alta: 12.5, piazzale: [9, -5, 8] },
  'Tenne Lodges': { p: [62, -1389], g: 12, alta: 13, piazzale: [17, -5, 6] },
}
export function posaRifugi(rifugi) {
  for (const r of rifugi) { const q = POSTI[r.n]; if (q) Object.assign(r, { p: [...q.p], rot: q.g * Math.PI / 180, raggio: q.raggio, piazzale: q.piazzale, alta: q.alta }) }
}

// ───────── Il paese. Ogni tavola è un riquadro di mappa: [centro x, centro z], 0,345 m per punto.
const TAVOLE = { c: [145.7, -1401], e: [550, -1390], u: [955, -1420], w: [-260, -1420], o: [-600, -1450], s: [145, -1190], n: [300, -1640] }
const mappa = (t, px, py) => [TAVOLE[t][0] + (px - 605.5) * 0.345, TAVOLE[t][1] + (py - 454) * 0.345]
// [tavola, px, py, largo, fondo, giro, piani, tipo]; con tavola '' px e py sono già metri del gioco
const CASE = [
  ['c', 45, 150, 22, 14, -1, 3, 'maso'], ['c', 101, 134, 15, 23, -1, 2, 'stalla'], ['c', 532, 445, 12, 16, 12, 3, 'casa'],
  ['c', 1050, 372, 40, 22, 15, 4, 'albergo'], ['c', 1092, 305, 12, 11, 15, 3, 'albergo'], ['c', 1135, 535, 24, 16, -12, 3, 'wsh'],
  // Tenne Lodges: le ali ai lati e dietro il corpo col nome
  ['', 34.2, -1385, 23, 17, 12, 3, 'lodge'], ['', 89, -1397, 23, 17, 12, 3, 'lodge'], ['', 59.3, -1402, 32, 13, 12, 3, 'lodge'],
  ['s', 212, 228, 23, 13, 31, 3, 'albergo'], ['s', 28, 283, 19, 14, 4, 2, 'maso'], ['s', 12, 314, 9, 5, 2, 1, 'stalla'],
  ['s', 601, 290, 16, 19, -10, 3, 'maso'], ['s', 622, 328, 6, 6, -15, 1, 'stalla'], ['s', 639, 385, 23, 16, 4, 2, 'stalla'],
  ['e', 95, 250, 46, 21, 18, 4, 'albergo'], ['e', 178, 236, 7, 6, 30, 1, 'casa'], ['e', 112, 486, 50, 21, -35, 4, 'wsh'], ['e', 38, 508, 28, 15, 0, 3, 'wsh'],
  ['e', 250, 285, 56, 20, 31, 2, 'negozio'], ['e', 368, 213, 17, 16, 25, 3, 'casa'], ['e', 483, 212, 14, 21, -2, 3, 'casa'], ['e', 565, 166, 19, 19, -27, 3, 'casa'],
  ['e', 112, 146, 15, 13, 35, 3, 'giallo'], ['e', 165, 100, 17, 17, 40, 3, 'chalet'], ['e', 118, 15, 26, 12, 10, 2, 'casa'], ['e', 247, 63, 21, 12, 25, 2, 'chalet'],
  ['e', 56, 73, 8, 7, 40, 1, 'stalla'], ['e', 15, 120, 19, 17, 40, 3, 'maso'], ['e', 45, 202, 31, 17, 20, 3, 'casa'], ['e', 450, 300, 43, 16, 8, 4, 'albergo'],
  ['e', 385, 372, 18, 22, 25, 3, 'chalet'], ['e', 264, 418, 12, 11, 30, 2, 'rosa'], ['e', 995, 225, 20, 16, 35, 3, 'maso'], ['e', 1020, 185, 10, 8, 40, 1, 'stalla'],
  ['e', 1112, 350, 22, 14, 0, 2, 'maso'], ['e', 655, 825, 20, 22, -12, 3, 'chalet'], ['e', 716, 804, 10, 9, -12, 1, 'stalla'], ['e', 530, 885, 30, 16, -3, 2, 'stalla'],
  ['e', 70, 722, 48, 17, -6, 1, 'garage'],
  ['u', 85, 122, 16, 15, 25, 3, 'chalet'], ['u', 157, 108, 25, 17, 25, 3, 'albergo'], ['u', 205, 162, 15, 14, 12, 3, 'casa'], ['u', 215, 190, 8, 6, 12, 1, 'casa'],
  ['u', 36, 190, 13, 12, 10, 2, 'giallo'], ['u', 128, 185, 24, 17, 14, 3, 'albergo'], ['u', 95, 255, 15, 22, 12, 3, 'casa'], ['u', 160, 242, 17, 13, 5, 3, 'rosa'],
  ['u', 202, 232, 12, 11, 2, 2, 'casa'], ['u', 215, 280, 14, 17, 2, 3, 'casa'], ['u', 125, 325, 26, 21, 8, 3, 'chalet'], ['u', 178, 362, 19, 19, 2, 3, 'casa'],
  ['u', 115, 383, 11, 8, 5, 1, 'stalla'], ['u', 308, 255, 24, 17, 14, 4, 'albergo'], ['u', 292, 325, 19, 11, 14, 2, 'casa'], ['u', 342, 304, 8, 8, 10, 1, 'casa'],
  ['u', 246, 87, 17, 15, 40, 3, 'casa'], ['u', 296, 135, 17, 17, 40, 3, 'giallo'], ['u', 347, 78, 44, 18, -34, 3, 'albergo'], ['u', 510, 188, 16, 13, 38, 2, 'casa'],
  ['u', 608, 168, 8, 8, 25, 1, 'stalla'], ['u', 35, 424, 27, 11, 3, 2, 'maso'], ['u', 418, 637, 30, 20, 8, 2, 'pompieri'], ['u', 430, 672, 13, 8, 8, 1, 'garage'],
  ['u', 742, 848, 17, 17, 2, 3, 'maso'], ['u', 845, 852, 17, 22, -8, 3, 'maso'], ['u', 923, 842, 20, 24, -8, 3, 'chalet'],
  ['', 792.4, -1436, 22, 9, 10, 3, 'sepp'],
  ['w', 560, 275, 38, 21, -5, 4, 'albergo'], ['w', 420, 168, 35, 9, -26, 1, 'stalla'], ['w', 357, 212, 17, 24, -28, 2, 'stalla'], ['w', 410, 258, 22, 20, -28, 3, 'maso'],
  ['w', 710, 250, 35, 12, 14, 3, 'casa'], ['w', 796, 236, 19, 13, 14, 3, 'giallo'], ['w', 868, 207, 22, 15, 14, 3, 'casa'], ['w', 723, 332, 49, 14, 14, 3, 'rosa'],
  ['w', 862, 362, 29, 18, 30, 3, 'chalet'], ['w', 952, 357, 15, 13, 8, 3, 'maso'], ['w', 933, 405, 10, 11, 30, 2, 'stalla'], ['w', 986, 400, 17, 14, 8, 2, 'stalla'],
  ['w', 1055, 366, 17, 16, 25, 3, 'casa'], ['w', 582, 408, 24, 14, -14, 3, 'casa'], ['w', 490, 385, 20, 14, -16, 3, 'giallo'], ['w', 671, 426, 6, 6, 10, 1, 'stalla'], ['w', 793, 802, 11, 9, -25, 1, 'stalla'],
  ['o', 622, 192, 26, 19, -28, 3, 'albergo'], ['o', 663, 328, 20, 23, -26, 3, 'maso'], ['o', 722, 322, 10, 11, -22, 1, 'stalla'], ['o', 703, 367, 15, 8, -28, 1, 'stalla'],
  ['o', 795, 368, 38, 20, -24, 3, 'maso'], ['o', 778, 275, 17, 8, -12, 1, 'stalla'], ['o', 841, 298, 15, 9, -12, 1, 'stalla'], ['o', 1000, 355, 29, 18, -14, 3, 'casa'],
  ['o', 922, 404, 23, 18, -25, 3, 'maso'], ['o', 888, 450, 12, 11, -22, 2, 'stalla'], ['o', 923, 458, 8, 6, -20, 1, 'stalla'], ['o', 990, 455, 22, 14, -15, 3, 'chalet'],
  ['o', 565, 733, 17, 12, -18, 1, 'stalla'], ['o', 555, 698, 6, 6, -15, 1, 'stalla'],
  ['n', 222, 485, 23, 17, 10, 3, 'maso'], ['n', 208, 590, 18, 20, 15, 3, 'chalet'], ['n', 274, 541, 19, 15, 40, 3, 'casa'], ['n', 200, 535, 10, 7, 10, 1, 'stalla'],
  ['n', 100, 512, 21, 14, 15, 2, 'maso'], ['n', 137, 572, 18, 20, 8, 3, 'maso'], ['n', 96, 600, 15, 16, 15, 3, 'casa'], ['n', 68, 644, 18, 14, 30, 2, 'maso'],
  ['n', 35, 656, 7, 6, 30, 1, 'stalla'], ['n', 161, 374, 7, 5, 0, 1, 'stalla'], ['n', 820, 745, 27, 22, 8, 3, 'chalet'], ['n', 865, 840, 22, 18, 35, 3, 'casa'], ['n', 948, 810, 21, 13, 25, 2, 'stalla'],
  // gli chalet di Blosegg attorno al Midls, lo Skistodl
  ['', -135, -970, 16, 14, -20, 2, 'chalet'], ['', -129, -945, 18, 16, -25, 2, 'chalet'], ['', -153, -915, 16, 15, -20, 2, 'chalet'], ['', -169, -891, 20, 17, -20, 3, 'albergo'],
  ['', -90, -1170, 20, 13, 0, 2, 'chalet'], ['', -127, -1158, 14, 10, 0, 1, 'stalla'],
  // le stalle e le case accanto ai rifugi
  ['', 1309.5, 241.5, 33, 11, -28, 2, 'stallaRossa'], ['', 1345, 273, 8, 8, -28, 1, 'stalla'], ['', -612.5, 757, 22, 9.5, 29, 2, 'stalla'],
  ['', 505, 1858, 40, 11, -8, 1, 'stalla'], ['', 659, 1810, 11, 12, -8, 2, 'stallaRossa'], ['', -1466, 1441, 17, 15, 0, 2, 'solare'], ['', -1434, 1434, 12, 8, 3, 1, 'stalla'],
  ['', -186, 1539, 9, 6, -8, 1, 'stalla'],
]
// righe del disegno delle facciate
const R = { terra: 0, imposte: 1, bianco: 2, legno: 3, chiaro: 4, vetrata: 5, arcate: 6, assi: 7, pietra: 8, chiesa: 9, garage: 10, liscio: 11 }
const TIPI = {
  casa: { piani: [R.terra, R.imposte, R.imposte, R.bianco], balconi: 1, tetto: 0x4a3428, timpano: R.legno },
  giallo: { piani: [R.terra, R.imposte, R.imposte, R.bianco], balconi: 1, tinta: 0xf1d79a, tetto: 0x573023, timpano: R.legno },
  rosa: { piani: [R.terra, R.imposte, R.imposte, R.bianco], balconi: 1, tinta: 0xedc3ac, tetto: 0x4b4f55, timpano: R.chiaro },
  chalet: { piani: [R.terra, R.bianco, R.legno, R.legno], balconi: 2, tetto: 0x4a3428, timpano: R.legno },
  maso: { piani: [R.terra, R.legno, R.legno, R.legno], balconi: 1, tetto: 0x503a2c, timpano: R.assi },
  albergo: { piani: [R.arcate, R.bianco, R.bianco, R.legno], balconi: 3, tetto: 0x5a4335, timpano: R.chiaro },
  sepp: { piani: [R.arcate, R.bianco, R.bianco, R.bianco], balconi: 2, tetto: 0x585d63, timpano: R.bianco },
  wsh: { piani: [R.arcate, R.bianco, R.bianco, R.legno], balconi: 3, tetto: 0x6b4a3a, timpano: R.legno },
  lodge: { piani: [R.vetrata, R.legno, R.legno, R.legno], balconi: 2, tetto: 0x44494f, timpano: R.legno },
  negozio: { piani: [R.vetrata, R.bianco, R.bianco], balconi: 0, tetto: 0x53423a, timpano: R.chiaro },
  stalla: { piani: [R.pietra, R.assi, R.assi], balconi: 0, tetto: 0x55504a, timpano: R.assi, basso: true },
  stallaRossa: { piani: [R.terra, R.assi, R.assi], balconi: 0, tetto: 0x7a3426, timpano: R.assi, basso: true },
  solare: { piani: [R.pietra, R.assi], balconi: 0, tetto: 0x262b38, timpano: R.assi, pannelli: true },
  pompieri: { piani: [R.garage, R.bianco], balconi: 0, tinta: 0xf0e6d8, tetto: 0x8c2a22, timpano: R.bianco },
  garage: { piani: [R.garage], balconi: 0, tetto: 0x44484c, timpano: R.pietra, piatto: true },
}

// strade: [tavola, larghezza, punti...]
const STRADE = [
  ['o', 7, 0, 340, 100, 360, 200, 410, 290, 415, 440, 420, 560, 460, 650, 495, 730, 545, 810, 600, 900, 680, 980, 715, 1080, 730, 1210, 750],
  ['w', 7, 0, 600, 200, 640, 520, 668, 800, 650, 900, 660, 1050, 682, 1210, 665],
  ['c', 7, 0, 590, 140, 580, 380, 545, 520, 520, 640, 490, 745, 495, 850, 522, 1000, 572, 1210, 640],
  ['e', 7, 0, 578, 230, 592, 420, 576, 640, 516, 850, 480, 1210, 450],
  ['u', 7, 0, 500, 250, 470, 400, 432, 600, 386, 800, 310, 900, 260, 1100, 140, 1210, 75],
  ['w', 4.5, 0, 195, 150, 265, 360, 295, 520, 365, 660, 395, 780, 388, 880, 320, 1000, 300, 1100, 280, 1210, 275],
  ['o', 4.5, 100, 360, 140, 160, 200, 110, 290, 92, 350, 125, 440, 200, 520, 255, 600, 280, 700, 283, 800, 305, 865, 320, 1000, 320, 1100, 365, 1160, 385, 1210, 395],
  ['c', 4.5, 0, 188, 110, 245, 360, 265, 560, 297, 640, 270, 1070, 250, 1150, 280, 1162, 370, 1150, 470, 1118, 482, 850, 495],
  ['c', 4, 110, 243, 250, 170, 500, 0],
  ['e', 4.5, 360, 290, 600, 265, 800, 230, 960, 175, 1210, 60],
  ['e', 4.5, 0, 405, 230, 365, 340, 292, 362, 290],
  ['e', 4, 228, 576, 216, 430, 290, 370, 342, 318, 342, 290],
  ['u', 4.5, 250, 470, 245, 230, 196, 46], ['u', 4, 0, 146, 196, 46, 420, 8], ['u', 4, 245, 230, 450, 185, 486, 213],
  ['u', 4, 290, 480, 300, 590, 380, 680, 460, 740, 600, 790, 730, 806, 940, 786, 1085, 876],
  ['c', 4.5, 0, 712, 180, 692, 600, 590, 700, 602, 1210, 720],
  ['e', 4, 0, 648, 230, 680, 300, 715, 410, 820, 610, 850],
  ['w', 4.5, 750, 662, 800, 788, 1210, 796],
  ['n', 4.5, 620, 900, 690, 826, 740, 745, 766, 736], ['n', 4, 0, 650, 70, 560, 140, 525, 246, 508],
]
// la statale del Passo Giovo (metri del gioco, coi tornanti)
const da16 = (cx, cz, q) => { const o = []; for (let k = 0; k < q.length; k += 2) o.push([cx + (q[k] - 605.5) * 1.381, cz + (q[k + 1] - 454) * 1.381]); return o }
const STATALE = [
  da16(700, 1750, [0, 285, 100, 250, 200, 235, 300, 195, 350, 150, 420, 135, 520, 150, 600, 215, 650, 245, 740, 210, 850, 175, 930, 185]).concat([[1071, 1347], [1112, 1354], [1154, 1362], [1185, 1378], [1216, 1390], [1243, 1406], [1270, 1413], [1290, 1404], [1315, 1382], [1335, 1363], [1359, 1356], [1418, 1349], [1491, 1345]], da16(700, 1750, [1210, 140])),
  da16(700, 1750, [0, 335, 100, 305, 250, 295, 400, 300, 470, 330, 515, 400, 515, 450, 560, 500, 600, 530, 612, 600, 620, 700, 690, 800, 730, 835]),
  da16(700, 1750, [0, 690, 60, 680, 150, 640, 230, 640, 250, 685, 300, 690, 340, 665, 450, 665, 550, 660, 620, 710, 640, 760, 700, 820, 740, 840]),
  da16(-850, 1800, [880, 325, 900, 320, 960, 330, 1050, 330, 1210, 325]),
  da16(-850, 1800, [900, 320, 940, 300, 1000, 285, 1050, 290, 1100, 305, 1150, 283, 1210, 250]),
  da16(1600, 900, [1045, 0, 1030, 60, 970, 160, 870, 260, 820, 350, 730, 420, 690, 455, 640, 470, 625, 485, 640, 495, 700, 470, 715, 490, 690, 495, 650, 520, 600, 540, 540, 550, 470, 575, 400, 595, 355, 600, 355, 620, 390, 665, 440, 700, 480, 735, 540, 725, 585, 715, 585, 735, 545, 780, 480, 765, 410, 785, 360, 815, 330, 800, 280, 775, 200, 775, 100, 795, 0, 830]),
]
// parcheggi: [x, z, largo, fondo, giro, pieno]
const PARCHI = [
  [-122, -1299, 140, 15, -3, 0.75], [170, -1332, 34, 20, -18, 0.8], [84, -1367, 40, 11, 12, 0.7], [818, -1423, 17, 13, 10, 0.7],
  [-262, -1456, 26, 11, -5, 0.6], [358, -1433, 22, 9, 25, 0.6], [1244, 1419, 22, 14, 30, 0.8], [1334, 1343, 16, 11, 30, 0.6],
]

/** Le strade in metri del gioco: la spezzata letta dalla mappa diventa una curva morbida, un punto ogni 4 m. */
let TRACCIATI
function tracciati() {
  if (TRACCIATI) return TRACCIATI
  const fa = (punti, largo) => {
    const curva = new THREE.CatmullRomCurve3(punti.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
    return { largo, p: curva.getSpacedPoints(Math.max(2, Math.ceil(curva.getLength() / 4))).map((q) => [q.x, q.z]) }
  }
  return (TRACCIATI = [
    ...STRADE.map(([t, largo, ...q]) => { const punti = []; for (let k = 0; k < q.length; k += 2) punti.push(mappa(t, q[k], q[k + 1])); return fa(punti, largo) }),
    ...STATALE.map((q) => fa(q, 7.5)),
  ])
}
/** Una strada non sale e scende a ogni gobba: se ne liscia il profilo e si porta il terreno (lontano dalle piste) a quel livello. */
export function livella(mondo) {
  const M = mondo.M, meglio = new Map(), celle = new Set(), P = {}
  for (const { p, largo } of tracciati()) {
    let y = p.map(([x, z]) => mondo.grezza(x, z))
    for (let giro = 0; giro < 3; giro++) y = y.map((_, k) => { const n = Math.min(9, k, y.length - 1 - k); let t = 0; for (let j = k - n; j <= k + n; j++) t += y[j]; return t / (2 * n + 1) })
    const m = largo / 2, R = m + 15
    p.forEach(([x, z], k) => {
      for (let j = Math.ceil((z - R - M.z0) / M.passo); j <= (z + R - M.z0) / M.passo; j++) for (let i = Math.ceil((x - R - M.x0) / M.passo); i <= (x + R - M.x0) / M.passo; i++) {
        if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
        const d = Math.hypot(M.x0 + i * M.passo - x, M.z0 + j * M.passo - z) - m, n = j * M.w + i, q = meglio.get(n)
        if (d < 15 && (!q || d < q.d)) meglio.set(n, { d, h: y[k] })
      }
      for (let u = -m - 3; u <= m + 3; u += 2) for (let v = -m - 3; v <= m + 3; v += 2) celle.add(Math.floor((x + u) / 4) * 8192 + Math.floor((z + v) / 4))
    })
  }
  for (const [n, { d, h }] of meglio) {
    const x = M.x0 + (n % M.w) * M.passo, z = M.z0 + Math.floor(n / M.w) * M.passo
    if (mondo.piste.vicina(x, z, P).margine > -7) continue // sulla neve battuta il pendio resta quello
    if (mondo.impianti.some((i) => i.annessi.some((a) => Math.abs(x - a.x) < a.D.d / 2 + 4 && Math.abs(z - a.z) < a.D.d / 2 + 4))) continue
    if (d > 1.5 && (CASE_VERE.some(([a, b, w, p]) => Math.abs(x - a) < Math.max(w, p) / 2 + 4 && Math.abs(z - b) < Math.max(w, p) / 2 + 4) || M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < 20))) continue
    const t = Math.min(1, Math.max(0, (d - 4) / 10))
    mondo.q[n] += Math.max(-4, Math.min(4, h - 0.05 - mondo.q[n])) * (1 - t * t * (3 - 2 * t))
  }
  mondo.celleStrada = celle
}

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** Il disegno delle facciate: dodici strisce alte un piano, larghe quattro finestre (12,8 m). */
function facciate() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1536; const x = c.getContext('2d')
  const box = (cx, cy, w, h, col) => { x.fillStyle = col; x.fillRect(cx, cy, w, h) }
  const grana = (y, n, a) => { for (let k = 0; k < n; k++) box(caso(k, y) * 512, y + caso(y, k) * 126, 2, 2, `rgba(${caso(k) > 0.5 ? '255,255,255' : '60,45,30'},${a})`) }
  const finestra = (cx, y, w, h, imposte, telaio = '#e9e2d2') => {
    box(cx - w / 2 - 4, y - 4, w + 8, h + 8, telaio); box(cx - w / 2, y, w, h, '#26374a'); box(cx - w / 2, y, w, h * 0.34, '#4f6b86'); box(cx - 1.5, y, 3, h, telaio); box(cx - w / 2, y + h * 0.42, w, 3, telaio)
    box(cx - w / 2 - 6, y + h + 4, w + 12, 5, '#6b4a30'); box(cx - w / 2 - 5, y + h + 1, w + 10, 4, '#f4f8ff')
    if (imposte) for (const l of [-1, 1]) { const ax = cx + l * (w / 2 + 14); box(ax - 9, y - 3, 18, h + 6, imposte); for (let j = 4; j < h; j += 9) box(ax - 7, y + j, 14, 3, 'rgba(0,0,0,.28)') }
  }
  const stucco = (y) => { box(0, y, 512, 128, '#e9e3d6'); grana(y, 700, 0.1); box(0, y, 512, 6, 'rgba(70,55,40,.35)') }
  const tavole = (y, col, scuro) => { box(0, y, 512, 128, col); for (let j = 0; j < 128; j += 13) { box(0, y + j, 512, 2, scuro); for (let k = 0; k < 6; k++) box(caso(k, j + y) * 512, y + j, 2, 13, scuro) } grana(y, 500, 0.12) }
  for (let riga = 0; riga < 12; riga++) {
    const y = riga * 128
    if (riga === R.terra) { stucco(y); box(0, y + 100, 512, 28, '#8d877c'); for (let k = 0; k < 40; k++) box(k * 13 + 1, y + 102 + (k % 2) * 12, 11, 11, `rgba(255,255,255,${0.08 + 0.2 * caso(k)})`); for (const b of [0, 2, 3]) finestra(64 + b * 128, y + 34, 44, 50); box(164, y + 24, 56, 104, '#5a3a22'); box(170, y + 30, 20, 60, '#26374a'); box(194, y + 30, 20, 60, '#26374a'); box(188, y + 76, 4, 10, '#d8c690') }
    else if (riga === R.imposte) { stucco(y); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 34, 40, 56, '#6e4526') }
    else if (riga === R.bianco) { stucco(y); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 28, b % 2 ? 40 : 62, b % 2 ? 56 : 84) }
    else if (riga === R.legno) { tavole(y, '#7a4f30', 'rgba(35,18,6,.6)'); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 32, 46, 56) }
    else if (riga === R.chiaro) { tavole(y, '#b98a58', 'rgba(70,40,15,.55)'); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 34, 42, 52) }
    else if (riga === R.vetrata) { box(0, y, 512, 128, '#5c4634'); for (let b = 0; b < 8; b++) { box(b * 64 + 5, y + 14, 54, 108, '#22354a'); box(b * 64 + 5, y + 14, 54, 34, '#56718c'); box(b * 64 + 30, y + 14, 3, 108, '#9a8a72') } box(0, y + 6, 512, 8, '#c9b28c') }
    else if (riga === R.arcate) { stucco(y); box(0, y + 106, 512, 22, '#9a9284'); for (let b = 0; b < 4; b++) { const cx = 64 + b * 128; x.fillStyle = '#e9e2d2'; x.beginPath(); x.arc(cx, y + 54, 41, Math.PI, 0); x.fill(); box(cx - 41, y + 54, 82, 56, '#e9e2d2'); x.fillStyle = '#2b3f54'; x.beginPath(); x.arc(cx, y + 54, 35, Math.PI, 0); x.fill(); box(cx - 35, y + 54, 70, 52, '#22354a'); box(cx - 1.5, y + 20, 3, 86, '#e9e2d2'); box(cx - 35, y + 54, 70, 3, '#e9e2d2') } }
    else if (riga === R.assi) { box(0, y, 512, 128, '#6d5038'); for (let i = 0; i < 512; i += 17) { box(i, y, 15, 128, `rgba(${caso(i) > 0.5 ? '255,220,180' : '30,15,5'},${0.05 + 0.2 * caso(i, 3)})`); box(i + 15, y, 2, 128, '#24160c') } box(196, y + 40, 40, 36, '#1b1008'); box(420, y + 66, 30, 22, '#1b1008'); grana(y, 500, 0.14) }
    else if (riga === R.pietra) { box(0, y, 512, 128, '#8b857a'); for (let j = 0; j < 4; j++) for (let i = -1; i < 12; i++) { const v = 110 + 80 * caso(i, j + 9); box(i * 46 + (j % 2) * 23 + 2, y + j * 32 + 2, 42, 28, `rgb(${v + 6},${v},${v - 10})`) } box(230, y + 36, 40, 92, '#2a2018'); grana(y, 700, 0.16) }
    else if (riga === R.chiesa) { box(0, y, 512, 128, '#eadfbf'); grana(y, 700, 0.1); for (let b = 0; b < 4; b++) { const cx = 64 + b * 128; x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(cx, y + 36, 17, Math.PI, 0); x.fill(); box(cx - 17, y + 36, 34, 62, '#f4efe0'); x.fillStyle = '#33465c'; x.beginPath(); x.arc(cx, y + 36, 12, Math.PI, 0); x.fill(); box(cx - 12, y + 36, 24, 57, '#33465c'); box(cx - 1, y + 25, 2, 68, '#cfc6ac') } box(0, y + 114, 512, 14, '#b7ab92'); box(0, y + 2, 512, 5, '#cbbd98') }
    else if (riga === R.garage) { box(0, y, 512, 128, '#c9c4ba'); for (let b = 0; b < 4; b++) { box(b * 128 + 14, y + 26, 100, 102, '#3a3f46'); for (let j = 34; j < 128; j += 14) box(b * 128 + 16, y + j, 96, 2, '#565d66') } grana(y, 400, 0.1) }
    else { box(0, y, 512, 128, '#eeeae2'); grana(y, 500, 0.08) }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t
}

/** Un mucchio di triangoli dello stesso materiale: posizione, colore e, per le facciate, il punto del disegno. */
class Mucchio {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = [] }
  tri(a, b, c, ca, cb = ca, cc = ca, ua, ub, uc) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L
    this.p.push(...a, ...b, ...c); this.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz); this.c.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b)
    if (ua) this.u.push(...ua, ...ub, ...uc)
  }
  quad(a, b, c, d, col, col2 = col, ua, ub, uc, ud) { this.tri(a, b, c, col, col, col2, ua, ub, uc); this.tri(a, c, d, col, col2, col2, ua, uc, ud) }
  maglia(m) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    if (this.u.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2))
    g.computeBoundingSphere(); return new THREE.Mesh(g, m)
  }
}

const tinte = new Map()
const col = (hex, k = 1) => { const q = hex + ':' + k; let c = tinte.get(q); if (!c) tinte.set(q, (c = new THREE.Color(hex).multiplyScalar(k))); return c }
/** Da coordinate di un edificio (u lungo la facciata, v verso il davanti) al mondo. */
const posa = (x, z, giro) => { const c = Math.cos(giro), s = Math.sin(giro); return (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c] }
/** Una scatola orientata; senza il fondo, che non si vede. */
function scatola(M, P, u, y, v, w, h, d, c, sotto = false) {
  const x0 = u - w / 2, x1 = u + w / 2, y0 = y - h / 2, y1 = y + h / 2, z0 = v - d / 2, z1 = v + d / 2
  M.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), c)
  M.quad(P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), c)
  M.quad(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), c)
  M.quad(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), c)
  M.quad(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), c)
  if (sotto) M.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), c)
}
/** Una parete da a a b (in coordinate dell'edificio), col disegno della riga. */
function parete(F, P, a, b, y0, y1, riga, c, c2 = c, sfasa = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u1 = sfasa + Math.max(1, Math.round(L / 3.2)) / 4, v0 = 1 - (riga + 1) / 12 + 0.0012, v1 = 1 - riga / 12 - 0.0012
  F.quad(P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(b[0], y1, b[1]), P(a[0], y1, a[1]), c, c2, [sfasa, v0], [u1, v0], [u1, v1], [sfasa, v1])
}
/** Il tetto a due falde col colmo lungo v (davanti–dietro) e lo sporto, spesso. `neve` 0…1: quanta ne resta dal colmo in giù. */
function falde(T, P, w, d, y, alzata, hex, sporto = 0.8, neve = 1) {
  const m = w / 2 + sporto, p = d / 2 + sporto, pend = alzata / (w / 2), yg = y - pend * sporto, ym = y + alzata, s = 0.24
  const orlo = col(hex), sotto = col(0x3a2416), coperto = +neve, bianco = col(0xeef3fb)
  for (const l of [-1, 1]) {
    const gira = (a, b, c, e, co) => (l > 0 ? T.quad(a, b, c, e, co) : T.quad(e, c, b, a, co))
    // la falda a fasce: neve dal colmo fin dove è rimasta, sotto si vedono le file di tegole
    const punto = (f, v) => P(l * m * f, ym + s - (ym - yg) * f, v), fasce = coperto >= 1 ? [0, 1] : [0, ...[1, 2, 3, 4, 5, 6, 7].map((k) => k / 7)]
    for (let k = 0; k + 1 < fasce.length; k++) {
      const a = fasce[k], b = fasce[k + 1], nevosa = a < coperto - 0.01
      gira(punto(b, p), punto(b, -p), punto(a, -p), punto(a, p), nevosa ? bianco : col(hex, k % 2 ? 1.28 : 1.02))
    }
    gira(P(l * m, yg, -p), P(l * m, yg, p), P(0, ym, p), P(0, ym, -p), sotto)
    gira(P(l * m, yg, p), P(l * m, yg, -p), P(l * m, yg + s, -p), P(l * m, yg + s, p), orlo)
    gira(P(l * m, yg, p), P(l * m, yg + s, p), P(0, ym + s, p), P(0, ym, p), orlo)
    gira(P(0, ym, -p), P(0, ym + s, -p), P(l * m, yg + s, -p), P(l * m, yg, -p), orlo)
  }
}

export class Paese {
  constructor(mondo) {
    this.mondo = mondo; this.gruppo = new THREE.Group(); this.edifici = []
    this.celle = new Set(); this.muri = new Map(); this._p = {}
    this.zone = new Map()
    const annessi = mondo.impianti.flatMap((i) => [...i.annessi.map((a) => [a.x, a.z, Math.max(a.D.w, a.D.d) / 2 - 2]), [i.valle[0], i.valle[1], 9], [i.monte[0], i.monte[1], 9]])
    // i contorni veri di OpenStreetMap; CASE (a occhio) serve a dare tipo e colori, vedi strumenti/edifici.mjs
    const suolo = { p: [], c: [] }
    for (const [x, z, w, d, g, piani, tipo] of CASE_VERE) {
      const giro = g * Math.PI / 180
      const posto = this.posto(x, z, w, d, giro, annessi)
      if (!posto) continue
      this.casa(posto[0], posto[1], w, d, giro, piani, tipo)
      if (posto[1] > -700) continue
      // in fondo valle: il cortile pulito attorno alla casa e, vicino, un pezzo di prato scoperto
      const [cx, cz] = posto, a = caso(cx, cz), b = caso(cz, cx)
      this.chiazza(suolo, cx, cz, w / 2 + 3 + a * 2, d / 2 + 3 + b * 2, giro, a > 0.5 ? 0x8f9298 : 0x9d9a92, a * 9, 0.4)
      if (b > 0.3) for (let k = 0; k < 4; k++) this.chiazza(suolo, cx + (caso(cx, k) - 0.5) * 40, cz + (caso(cz, k + 3) - 0.5) * 40, 2 + caso(a, k) * 3.5, 1.5 + caso(b, k) * 3, caso(cx, k + 7) * 6, caso(cz, k) > 0.5 ? 0xa29c6e : 0xb3a57c, b * 11 + k)
    }
    this.chiesa(...mappa('e', 508, 355), 17 * Math.PI / 180)
    this.cappella(584, 1625, 0.3)
    for (const t of tracciati()) this.strada(t.p, t.largo)
    for (const q of PARCHI) this.parcheggio(...q)
    // si cuce tutto in poche maglie, una terna per quartiere
    const mappaF = facciate()
    const matF = inverno(new THREE.MeshStandardMaterial({ map: mappaF, vertexColors: true, roughness: 0.85, emissiveMap: mappaF, emissive: 0xffffff, emissiveIntensity: 0.06 }))
    const matT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 })
    const matS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
    for (const Z of this.zone.values()) for (const [M, mat, ombra] of [[Z.F, matF, true], [Z.T, matT, true], [Z.S, matS, false]]) {
      if (!M.p.length) continue
      const o = M.maglia(mat); o.castShadow = ombra; o.receiveShadow = true; o.matrixAutoUpdate = false; this.gruppo.add(o)
    }
    this.zone = null
    if (suolo.p.length) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(suolo.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(suolo.c, 4)); g.computeVertexNormals()
      const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }))
      o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = -1; this.gruppo.add(o)
    }
    mondo.scena.add(this.gruppo)
  }

  zona(x, z) { const k = Math.round(x / 450) * 1000 + Math.round(z / 450); let q = this.zone.get(k); if (!q) this.zone.set(k, (q = { F: new Mucchio(), T: new Mucchio(), S: new Mucchio() })); return q }
  suolo(x, z) { return this.mondo.altezza(x, z) }
  margine(x, z) { return this.mondo.piste.vicina(x, z, this._p).margine }

  /** Le piste del gioco sono più larghe di quelle vere: chi ci finisce dentro si scosta di poco, o non si fa. */
  posto(x, z, w, d, giro, annessi) {
    const libero = (cx, cz) => {
      const P = posa(cx, cz, giro)
      for (let u = -w / 2; u <= w / 2 + 0.1; u += w / Math.ceil(w / 4)) for (let v = -d / 2; v <= d / 2 + 0.1; v += d / Math.ceil(d / 4)) {
        const [a, , b] = P(u, 0, v)
        if (this.margine(a, b) > -1 || annessi.some(([p, q, r]) => Math.hypot(a - p, b - q) < r)) return false
      }
      return true
    }
    if (libero(x, z)) return [x, z]
    for (const r of [5, 10, 16]) for (let k = 0; k < 8; k++) { const a = x + r * Math.cos(k * Math.PI / 4), b = z + r * Math.sin(k * Math.PI / 4); if (libero(a, b)) return [a, b] }
    return null
  }

  occupa(x, z, r) { for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) this.celle.add(i * 8192 + j) }
  /** Qui c'è una casa, una strada o un parcheggio: niente alberi. */
  occupato(x, z) { return this.celle.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) }
  ingombra(x, z, w, d, giro) {
    const e = { x, z, c: Math.cos(giro), s: Math.sin(giro), w: w / 2, d: d / 2 }; this.edifici.push(e)
    const P = posa(x, z, giro); for (let u = -w / 2; u <= w / 2; u += 3) for (let v = -d / 2; v <= d / 2; v += 3) { const [a, , b] = P(u, 0, v); this.occupa(a, b, 4) }
    const r = Math.hypot(w, d) / 2 + 1
    for (let i = Math.floor((x - r) / 32); i <= Math.floor((x + r) / 32); i++) for (let j = Math.floor((z - r) / 32); j <= Math.floor((z + r) / 32); j++) { const k = i * 8192 + j; let q = this.muri.get(k); if (!q) this.muri.set(k, (q = [])); q.push(e) }
  }
  /** Contro un muro: il punto da cui allontanarsi (sull'asse lungo della casa). */
  urto(x, z) {
    const q = this.muri.get(Math.floor(x / 32) * 8192 + Math.floor(z / 32)); if (!q) return null
    for (const e of q) {
      const dx = x - e.x, dz = z - e.z, u = dx * e.c - dz * e.s, v = dx * e.s + dz * e.c
      if (Math.abs(u) > e.w + 0.6 || Math.abs(v) > e.d + 0.6) continue
      const a = e.w > e.d ? Math.max(e.d - e.w, Math.min(e.w - e.d, u)) : 0, b = e.w > e.d ? 0 : Math.max(e.w - e.d, Math.min(e.d - e.w, v))
      return [e.x + a * e.c + b * e.s, e.z - a * e.s + b * e.c]
    }
    return null
  }

  /** Terra sotto un rettangolo: la quota più bassa e quella del pavimento. */
  appoggio(x, z, w, d, giro) {
    const P = posa(x, z, giro), q = []
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, 1], [0, -1]]) { const [a, , b] = P(u * w / 2, 0, v * d / 2); q.push(this.suolo(a, b)) }
    const basso = Math.min(...q), alto = Math.max(...q)
    return [basso, basso + (alto - basso) * 0.5]
  }

  casa(x, z, w, d, giro, piani, tipo) {
    const t = TIPI[tipo], Z = this.zona(x, z), F = Z.F, T = Z.T
    // il colmo va lungo il lato lungo: se la casa è larga, la si gira di un quarto e il frontone guarda di lato
    let g = giro, a = w, b = d
    if (w > d * 1.25) { g = giro + Math.PI / 2; a = d; b = w }
    const P = posa(x, z, g), [basso, y] = this.appoggio(x, z, a, b, g), seme = x * 0.7 + z * 1.3
    const hPiano = t.basso ? 2.5 : 2.85, h = y + piani * hPiano
    const tinta = col(t.tinta ?? [0xffffff, 0xfaf1e0, 0xf3f0ea, 0xfff8ea][Math.floor(caso(seme) * 4)])
    const lati = [[[-a / 2, b / 2], [a / 2, b / 2]], [[a / 2, b / 2], [a / 2, -b / 2]], [[a / 2, -b / 2], [-a / 2, -b / 2]], [[-a / 2, -b / 2], [-a / 2, b / 2]]]
    for (const [i, [p, q]] of lati.entries()) {
      parete(F, P, p, q, basso - 0.8, y + 0.02, R.pietra, col(0xffffff, 0.72), col(0xffffff, 0.95), 0.3 * i)
      for (let n = 0; n < piani; n++) {
        const riga = t.piani[Math.min(t.piani.length - 1, n === piani - 1 && piani > 1 ? t.piani.length - 1 : n)]
        const legno = riga === R.legno || riga === R.chiaro || riga === R.assi || riga === R.pietra
        const base = legno ? col(0xffffff) : tinta
        parete(F, P, p, q, y + n * hPiano, y + (n + 1) * hPiano, riga, n === 0 ? col(base.getHex(), 0.82) : base, n === piani - 1 ? col(base.getHex(), 0.74) : base, (i % 2) * 0.25)
      }
    }
    // quale faccia è il davanti: quella che guarda più a sud
    const facce = [[0, 1, a, b], [1, 0, b, a], [0, -1, a, b], [-1, 0, b, a]].map(([du, dv, largo, via]) => ({ du, dv, largo, via, sud: du * -Math.sin(g) + dv * Math.cos(g) })).sort((m, n) => n.sud - m.sud)
    // in paese (in fondo valle) molti tetti sono liberi, del tutto o in parte; in quota restano bianchi
    const sorte = caso(seme, 7), neve = z > -700 ? 1 : sorte < 0.3 ? 0 : sorte < 0.65 ? 0.3 + sorte * 0.6 : 1
    for (let k = 0; k < Math.min(t.balconi, piani - 1); k++) {
      const yb = y + (piani - 1 - k) * hPiano + 0.05
      for (const f of facce.slice(0, tipo === 'albergo' || tipo === 'wsh' || tipo === 'lodge' ? 2 : 1)) {
        const fuori = f.via / 2 + 0.55, lu = f.largo - 0.7
        const Q = (u, yy, v) => (f.dv ? P(u, yy, f.dv * v) : P(f.du * v, yy, -u))
        // i versi delle facce restano giusti anche quando lo specchio è doppio
        const M = f.dv < 0 || f.du < 0 ? rovescio(T) : T
        scatola(M, Q, 0, yb, fuori, lu, 0.16, 1.15, col(0x3d2a1b), true)
        scatola(M, Q, 0, yb + 0.62, fuori + 0.54, lu, 0.86, 0.07, col(tipo === 'albergo' || tipo === 'sepp' ? 0x6b4428 : 0x7c5535), true)
        scatola(M, Q, 0, yb + 1.1, fuori + 0.54, lu + 0.1, 0.1, 0.14, col(neve > 0.5 ? 0xeef3fb : 0x5a3d28))
      }
    }
    if (t.piatto) scatola(T, P, 0, h + 0.2, 0, a + 0.8, 0.4, b + 0.8, col(t.tetto))
    else {
      const alzata = Math.min(a * (tipo === 'stallaRossa' ? 0.22 : 0.23), 4.6), sporto = t.basso ? 0.6 : 0.95
      for (const l of [-1, 1]) {
        const v0 = 1 - (t.timpano + 1) / 12, vm = 1 - t.timpano / 12, n = Math.max(1, Math.round(a / 3.2)) / 4, c = col(0xffffff, 0.86)
        const p = P(-a / 2 * l, h, l * b / 2), q = P(a / 2 * l, h, l * b / 2), m = P(0, h + alzata, l * b / 2)
        F.tri(p, q, m, c, c, c, [0, v0 + 0.001], [n, v0 + 0.001], [n / 2, vm - 0.001])
      }
      falde(T, P, a, b, h, alzata, t.tetto, sporto, neve)
      if (t.pannelli) for (let v = -b / 2 + 2; v < b / 2 - 1; v += 3.4) for (const l of [-1, 1]) {
        const yy = (u) => h + alzata * (1 - Math.abs(u) / (a / 2)) + 0.3, p = [P(l * a * 0.42, yy(a * 0.42), v), P(l * a * 0.1, yy(a * 0.1), v), P(l * a * 0.1, yy(a * 0.1), v + 2.6), P(l * a * 0.42, yy(a * 0.42), v + 2.6)]
        if (l < 0) p.reverse(); Z.S.quad(...p, col(0x16213a))
      }
      if (!t.basso) for (let k = 0; k < (a * b > 260 ? 2 : 1); k++) {
        const u = (k ? -1 : 1) * a * 0.22, v = (caso(seme, k) - 0.5) * b * 0.5, yy = h + alzata * (1 - Math.abs(u) / (a / 2))
        scatola(T, P, u, yy + 0.55, v, 0.7, 1.3, 0.7, col(0xb9b2a4)); scatola(T, P, u, yy + 1.3, v, 0.95, 0.2, 0.95, col(0x2b3036), true)
      }
    }
    this.ingombra(x, z, w, d, giro)
  }

  /** La parrocchiale di Sant'Andrea: navata col tetto ripido d'ardesia, abside tonda e campanile giallo con la guglia rossa. */
  chiesa(x, z, giro) {
    const { F, T } = this.zona(x, z), P = posa(x, z, giro), [basso, y] = this.appoggio(x, z, 24, 14, giro)
    const muro = col(0xffffff), ardesia = col(0x4a4f57), rosso = col(0x8e3226), oro = col(0xd9a825)
    const chiaro = col(0xffffff, 0.86), L = 17, l = 11, h = 8.5, x0 = -7, x1 = x0 + L
    for (const [p, q] of [[[x0, l / 2], [x1, l / 2]], [[x1, l / 2], [x1, -l / 2]], [[x1, -l / 2], [x0, -l / 2]], [[x0, -l / 2], [x0, l / 2]]]) { parete(F, P, p, q, basso - 0.8, y, R.pietra, chiaro); parete(F, P, p, q, y, y + h, R.chiesa, chiaro, muro) }
    // il tetto ripido della navata e i frontoni
    const ym = y + h + 6.2
    for (const s of [-1, 1]) {
      const p = [P(x0 - 0.3, y + h - 0.35, s * (l / 2 + 0.55)), P(x1 + 0.5, y + h - 0.35, s * (l / 2 + 0.55)), P(x1 + 0.5, ym, 0), P(x0 - 0.3, ym, 0)]
      if (s < 0) p.reverse(); T.quad(...p, ardesia)
    }
    for (const [u, s] of [[x1, 1], [x0, -1]]) T.tri(P(u, y + h, s * l / 2), P(u, y + h, -s * l / 2), P(u, ym - 0.1, 0), col(0xeadfbf))
    // abside a ovest, col suo mezzo cono
    const r = 4.6
    for (let k = 0; k < 6; k++) {
      const A = Math.PI / 2 + k * Math.PI / 6, B = A + Math.PI / 6, a = [x0 + r * Math.cos(A), r * Math.sin(A)], b = [x0 + r * Math.cos(B), r * Math.sin(B)]
      parete(F, P, b, a, basso - 0.8, y, R.pietra, chiaro); parete(F, P, b, a, y, y + h - 0.8, R.chiesa, chiaro, muro, k * 0.25)
      T.tri(P(x0 + 1.12 * (a[0] - x0), y + h - 1, 1.12 * a[1]), P(x0, y + h + 3.4, 0), P(x0 + 1.12 * (b[0] - x0), y + h - 1, 1.12 * b[1]), ardesia)
    }
    // il portale
    scatola(T, P, x1 + 0.12, y + 1.5, 0, 0.2, 3, 2.2, col(0x5a3a22)); scatola(T, P, x1 + 0.1, y + 3.25, 0, 0.26, 0.5, 2.8, col(0xd8cfb4)); scatola(T, P, x1 + 0.12, y + 6, 0, 0.18, 1.3, 1.3, col(0x33465c))
    // il campanile
    const cu = -3.5, cv = l / 2 + 2.4, lato = 5.2, ht = 24, giallo = col(0xf2d488)
    const Q = posa(...(() => { const [a, , b] = P(cu, 0, cv); return [a, b] })(), giro)
    scatola(T, Q, 0, (basso - 0.8 + y + ht) / 2, 0, lato, y + ht - basso + 0.8, lato, giallo)
    for (const yy of [y + 9, y + 17.2, y + ht - 0.15]) scatola(T, Q, 0, yy, 0, lato + 0.35, 0.3, lato + 0.35, col(0xc9a86a), true)
    for (const [du, dv] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const metti = (yy, w2, hh, c, k = 0.04) => scatola(T, Q, du * (lato / 2 + k), yy, dv * (lato / 2 + k), du ? 0.06 : w2, hh, du ? w2 : 0.06, c, true)
      metti(y + 19.6, 1.3, 2.9, col(0x2a241c)); metti(y + 21.25, 0.9, 0.5, col(0x2a241c)); metti(y + 13, 0.7, 1.3, col(0x2a241c))
      // il frontoncino con l'orologio
      const e = lato / 2 + 0.02, a = du ? [du * e, du * e] : [-dv * e, dv * e], b = du ? [du * e, -du * e] : [dv * e, dv * e]
      const punta = Q(du * e * 0.6, y + ht + 3.2, dv * e * 0.6)
      T.tri(Q(a[0], y + ht, a[1]), Q(b[0], y + ht, b[1]), punta, giallo)
      T.tri(Q(a[0] * 1.08, y + ht, a[1] * 1.08), punta, Q(0, y + ht + 5, 0), rosso); T.tri(punta, Q(b[0] * 1.08, y + ht, b[1] * 1.08), Q(0, y + ht + 5, 0), rosso)
      const P0 = (s, t) => Q(du * (e + 0.05) + dv * s, y + ht + 0.9 + t, dv * (e + 0.05) - du * s)
      for (let k = 0; k < 10; k++) { const A = k / 10 * 6.2832, B = (k + 1) / 10 * 6.2832; T.tri(P0(0, 0), P0(0.85 * Math.cos(A), 0.85 * Math.sin(A)), P0(0.85 * Math.cos(B), 0.85 * Math.sin(B)), col(0xf6f1e2)) }
      T.tri(P0(-0.06, 0), P0(0.06, 0), P0(0, 0.66), col(0x222222))
    }
    for (let k = 0; k < 8; k++) { // la guglia a otto facce
      const A = k / 8 * 6.2832, B = (k + 1) / 8 * 6.2832, r0 = 2.35, yb = y + ht + 2.2
      T.tri(Q(r0 * Math.sin(A), yb, r0 * Math.cos(A)), Q(r0 * Math.sin(B), yb, r0 * Math.cos(B)), Q(0, y + ht + 15, 0), k % 2 ? rosso : col(0xa03a2a))
    }
    scatola(T, Q, 0, y + ht + 15.2, 0, 0.55, 0.55, 0.55, oro, true); scatola(T, Q, 0, y + ht + 16.3, 0, 0.12, 1.7, 0.12, oro); scatola(T, Q, 0, y + ht + 16.6, 0, 0.75, 0.12, 0.12, oro, true)
    // il camposanto col muretto e le croci
    const giro2 = [[415, 392], [422, 432], [452, 447], [490, 442], [516, 408], [508, 386]].map((q) => mappa('e', ...q))
    for (let k = 0; k + 1 < giro2.length; k++) {
      const [ax, az] = giro2[k], [bx, bz] = giro2[k + 1], lu = Math.hypot(bx - ax, bz - az), M = posa((ax + bx) / 2, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax)), yy = this.suolo((ax + bx) / 2, (az + bz) / 2)
      scatola(T, M, 0, yy + 0.3, 0, lu + 0.4, 1.9, 0.45, col(0xd9cdae)); scatola(T, M, 0, yy + 1.32, 0, lu + 0.5, 0.16, 0.6, col(0x6a3a2e), true)
      this.occupa((ax + bx) / 2, (az + bz) / 2, lu / 2)
    }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const [a, b] = mappa('e', 434 + i * 12, 392 + j * 12), yy = this.suolo(a, b), M = posa(a, b, giro), c = col(caso(i, j) > 0.5 ? 0x2b2b2e : 0x8c877c)
      if (caso(i + 9, j) > 0.25) { scatola(T, M, 0, yy + 0.55, 0, 0.1, 1.1, 0.1, c); scatola(T, M, 0, yy + 0.82, 0, 0.55, 0.1, 0.1, c, true) }
    }
    this.ingombra(x, z, 24, 13, giro)
    this.ingombra(...(() => { const [a, , b] = P(cu, 0, cv); return [a, b] })(), lato, lato, giro)
    const nome = this.mondo.scritta('Racines di Dentro'); nome.position.set(x, y + 48, z); nome.scale.set(24, 4.5, 1); this.gruppo.add(nome)
  }

  /** La chiesetta sotto il passo: muri crema con gli angoli rosati, tetto di scandole grigie e la torretta rossa. */
  cappella(x, z, giro) {
    const { T } = this.zona(x, z), P = posa(x, z, giro), [basso, y] = this.appoggio(x, z, 6, 9, giro), crema = col(0xeadfc4)
    scatola(T, P, 0, (basso - 0.8 + y) / 2, 0, 6, y - basso + 0.8, 8.6, col(0x8d877c))
    scatola(T, P, 0, y + 1.75, 0, 5.2, 3.5, 7.6, crema)
    for (const u of [-2.55, 2.55]) for (const v of [-3.75, 3.75]) scatola(T, P, u, y + 1.75, v, 0.24, 3.5, 0.24, col(0xc58a72))
    falde(T, P, 5.2, 7.6, y + 3.5, 2.7, 0x55585c, 0.5, false)
    for (const [v, s] of [[3.8, 1], [-3.8, -1]]) T.tri(P(-2.6 * s, y + 3.5, v), P(2.6 * s, y + 3.5, v), P(0, y + 6.2, v), crema)
    scatola(T, P, 0, y + 6.6, 2.3, 1.1, 1.5, 1.1, crema); for (const d of [0, 1]) scatola(T, P, 0, y + 6.85, 2.3, d ? 1.14 : 0.4, 0.55, d ? 0.4 : 1.14, col(0x14100c), true)
    for (let k = 0; k < 4; k++) { const A = (k + 0.5) / 4 * 6.2832, B = (k + 1.5) / 4 * 6.2832; T.tri(P(0.95 * Math.sin(A), y + 7.35, 2.3 + 0.95 * Math.cos(A)), P(0.95 * Math.sin(B), y + 7.35, 2.3 + 0.95 * Math.cos(B)), P(0, y + 9.5, 2.3), col(0x8e3226)) }
    scatola(T, P, 0, y + 9.9, 2.3, 0.07, 0.8, 0.07, col(0x2b3036)); scatola(T, P, 0, y + 10, 2.3, 0.42, 0.07, 0.07, col(0x2b3036), true)
    scatola(T, P, 0, y + 0.95, 3.82, 1.2, 1.9, 0.1, col(0x6a4428)); scatola(T, P, 0, y + 2.9, 3.82, 0.7, 0.7, 0.08, col(0x22303f))
    for (const u of [-2.62, 2.62]) scatola(T, P, u, y + 1.9, 0, 0.06, 1.3, 0.7, col(0x22303f), true)
    this.ingombra(x, z, 6, 9, giro)
  }

  /** Strada spalata: asfalto scuro in mezzo, ai bordi il muretto di neve; segue il terreno. */
  strada(fitti, largo) {
    const m = largo / 2
    let prima = null, fatta = 0
    for (let k = 0; k < fitti.length; k++) {
      const [x, z] = fitti[k], a = fitti[Math.max(0, k - 1)], b = fitti[Math.min(fitti.length - 1, k + 1)]
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L
      if (this.margine(x, z) > -1.5 - largo / 2) { prima = null; continue } // dove passa una pista, la strada si interrompe
      const valle = z < -700, q = 0.8 + 0.4 * caso(k, m)   // in paese poca neve ai lati, in quota i muretti dello spazzaneve
      const bordo = col(valle ? 0xb9b4a8 : 0xe2e8f2, q > 1 ? 1 : 0.94), terra = col(valle ? 0x827a68 : 0xcfd6e2, q), asfalto = col(0x44484f, 0.95 + 0.1 * caso(k, 3))
      const alto = valle ? 0.34 * q : 0.6 * q
      const fianco = [[-m - (valle ? 1.5 : 1.8), 0.02, terra], [-m - 0.6, alto, bordo], [-m - 0.05, 0.27, asfalto], [-m * 0.5, 0.33, asfalto], [0, 0.34, asfalto], [m * 0.5, 0.33, asfalto], [m + 0.05, 0.27, asfalto], [m + 0.6, alto, bordo], [m + (valle ? 1.5 : 1.8), 0.02, terra]]
      const asse = this.mondo.grezza(x, z) // in piano da un bordo all'altro; le banchine di fuori si raccordano al terreno
      const ora = fianco.map(([s, su, c], i) => { const px = x + nx * s, pz = z + nz * s, giu = this.suolo(px, pz); return { p: [px, i === 0 || i === 8 ? giu + su : Math.max(asse + su, giu + su * 0.4), pz], c } })
      ora.lato = (s) => { const px = x + nx * s, pz = z + nz * s; return [px, Math.max(asse + 0.375, this.suolo(px, pz) + 0.19), pz] }
      this.occupa(x, z, largo / 2 + 1.5)
      if (prima) {
        const S = this.zona(x, z).S
        for (let i = 0; i < 8; i++) {
          const piano = i > 1 && i < 6 // l'asfalto è di un colore solo, lo stacco dai bordi è netto
          const c0 = piano ? asfalto : ora[i].c, c1 = piano ? asfalto : ora[i + 1].c
          S.tri(prima[i].p, prima[i + 1].p, ora[i + 1].p, c0, c1, c1); S.tri(prima[i].p, ora[i + 1].p, ora[i].p, c0, c1, c0)
        }
        if (largo >= 4.4) { // righe bianche ai lati e, sulle strade larghe, la mezzeria tratteggiata
          const bianco = col(0xd9dde2), riga = (s, meta) => { const a0 = prima.lato(s - meta), a1 = prima.lato(s + meta), b0 = ora.lato(s - meta), b1 = ora.lato(s + meta); S.quad(a0, a1, b1, b0, bianco) }
          riga(-m + 0.45, 0.09); riga(m - 0.45, 0.09)
          if (largo >= 6 && fatta++ % 2 === 0) riga(0, 0.1)
        }
      }
      prima = ora
    }
  }
  /** Una chiazza senza neve (erba d'inverno, ghiaia, asfalto pulito), sfumata nel bianco intorno. */
  chiazza(B, x, z, rx, rz, giro, hex, seme, forma = 1) {
    if (Math.abs(this.suolo(x + rx, z) - this.suolo(x - rx, z)) > rx * 0.7 || Math.abs(this.suolo(x, z + rz) - this.suolo(x, z - rz)) > rz * 0.7) return // sui pendii ripidi la neve resta
    const P = posa(x, z, giro), spicchi = 22, anelli = [0, 0.35, 0.62, 0.82, 1], tinta = new THREE.Color(hex)
    const nodo = (a, i) => {
      const t = (a % spicchi) / spicchi * Math.PI * 2, mosso = 1 + 0.34 * (caso(a % spicchi, seme) - 0.5) + 0.16 * Math.sin(t * 3 + seme), r = anelli[i] * (i ? mosso : 1)
      const co = Math.cos(t), se = Math.sin(t), [px, , pz] = P(Math.sign(co) * Math.abs(co) ** forma * rx * r, 0, Math.sign(se) * Math.abs(se) ** forma * rz * r), k = 0.93 + 0.14 * caso(px * 0.7, pz * 0.7)
      return { p: [px, this.suolo(px, pz) + 0.09, pz], c: [tinta.r * k, tinta.g * k, tinta.b * k, i === 4 ? 0 : i === 3 ? 0.5 : 0.88] }
    }
    for (let a = 0; a < spicchi; a++) for (let i = 0; i + 1 < anelli.length; i++) {
      const q = [nodo(a, i), nodo(a, i + 1), nodo(a + 1, i + 1), nodo(a + 1, i)]
      if (this.margine(q[1].p[0], q[1].p[2]) > -3) continue
      for (const j of i ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]) { B.p.push(...q[j].p); B.c.push(...q[j].c) }
    }
  }
  parcheggio(x, z, w, d, g, pieno) {
    const giro = g * Math.PI / 180, P = posa(x, z, giro), { S, T } = this.zona(x, z), nu = Math.ceil(w / 5), nv = Math.ceil(d / 5)
    const q = (i, j) => { const [a, , b] = P(-w / 2 + w * i / nu, 0, -d / 2 + d * j / nv); return [a, this.suolo(a, b) + 0.16, b] }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const p = q(i, j)
      if (this.margine(p[0], p[2]) > -4) continue
      S.quad(p, q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), col(caso(i, j + x) > 0.5 ? 0x8d9097 : 0xa3a8b2))
      this.occupa(p[0], p[2], 5)
    }
    const colori = [0xd9dde2, 0x15181d, 0x8d949c, 0x9e1b1b, 0x1c3f7a, 0x3c4248, 0xe8e6e0, 0x1e4a38]
    const file = d > 13 ? [-d / 2 + 2.6, d / 2 - 2.6] : [0]
    for (const [f, v] of file.entries()) for (let u = -w / 2 + 1.6; u < w / 2 - 1.2; u += 2.75) {
      const s = caso(u * 3.1 + x, f * 7 + z)
      if (s > pieno) continue
      const [a, , b] = P(u, 0, v)
      if (this.margine(a, b) > -4) continue
      this.macchina(T, a, b, giro + (caso(s * 91) > 0.5 ? Math.PI : 0) + (caso(s * 37) - 0.5) * 0.1, colori[Math.floor(caso(s * 13, u) * colori.length)])
    }
  }

  macchina(T, x, z, giro, hex) {
    const P = posa(x, z, giro), y = this.suolo(x, z) + 0.14, c = col(hex), vetro = col(0x131b25)
    for (const v of [-1.35, 1.35]) scatola(T, P, 0, y + 0.32, v, 1.86, 0.62, 0.66, col(0x101113), true)
    scatola(T, P, 0, y + 0.72, 0, 1.8, 0.62, 4.25, c, true)
    // l'abitacolo rastremato, coi vetri tutto intorno e il tetto del suo colore
    const b = [[-0.88, -1.6], [0.88, -1.6], [0.88, 0.85], [-0.88, 0.85]], t = [[-0.76, -1.3], [0.76, -1.3], [0.76, 0.25], [-0.76, 0.25]]
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; T.quad(P(b[j][0], y + 1.03, b[j][1]), P(b[k][0], y + 1.03, b[k][1]), P(t[k][0], y + 1.55, t[k][1]), P(t[j][0], y + 1.55, t[j][1]), vetro) }
    T.quad(P(t[3][0], y + 1.55, t[3][1]), P(t[2][0], y + 1.55, t[2][1]), P(t[1][0], y + 1.55, t[1][1]), P(t[0][0], y + 1.55, t[0][1]), c)
  }
}

/** Per le facce specchiate: lo stesso mucchio, coi triangoli girati. */
function rovescio(M) { return { quad: (a, b, c, d, col1) => M.quad(d, c, b, a, col1) } }
