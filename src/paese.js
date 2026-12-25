// Il paese ai piedi della cabinovia (Racines di Dentro), i masi, le strade e i parcheggi, e dove stanno davvero i rifugi.
// Posizioni, misure e versi letti dalle mappe viste dall'alto; le forme e i disegni sono nostri, nessuna immagine è copiata.
import * as THREE from 'three'
import { inverno } from './ombre.js'
import { segnaStrade } from './impianti.js'
import { CASE_VERE as TUTTE } from './case-vere.js'
import { TOLTE } from './case-segni.js'
import { strade, materialiStrade, Tela } from './strade.js'

/** Il posto vero di ogni rifugio: punto, verso del davanti (gradi), raggio spianato, piazzale [mezza larghezza, da, a], altezza del nome. */
const POSTI = {
  Kalcheralm: { p: [1344, 245], g: -28, raggio: 19, piazzale: [12.5, -9, 14], alta: 10.8 },
  Saxnerhütte: { p: [-1140, 650], g: -12, raggio: 19, piazzale: [14, -10, 15], alta: 9.8 },
  Waldhütte: { p: [-170, 441], g: -30, raggio: 19, piazzale: [13, -7, 11], alta: 10 },
  'Midls Kostn': { p: [-158, -956], g: -25, alta: 17 },
  'Wasserfaller Alm': { p: [-606, 782], g: -63, raggio: 19, piazzale: [14, -9, 16], alta: 11.5 },
  Edelweisshütte: { p: [1237, 1446], g: 59, alta: 10 },
  'Panorama-Hütte': { p: [1316, 1349], g: 30, piazzale: [8, -6, 7], alta: 8.6 },
  Jaufenalm: { p: [565, 1832], g: -35, alta: 13 },
  Enzianhütte: { p: [-139.5, 1556], g: -8, alta: 14.5 },
  'Bergrestaurant Rinneralm': { p: [68, 408], g: -10, raggio: 31, piazzale: [23, -17, 22], alta: 15.5 },
  Flecknerhütte: { p: [-1432, 1448], g: 3, alta: 14 },
  "Ratschingser Stub'n": { p: [219, -1313], g: -20, piazzale: [9, -5, 10], alta: 11.5 },
  'Pizzeria zum Sepp': { p: [794, -1427], g: 10, alta: 17, piazzale: [9, -5, 8] },
  'Tenne Lodges': { p: [62, -1389], g: 12, alta: 18.5, piazzale: [17, -5, 6] },
}
export function posaRifugi(rifugi) {
  for (const r of rifugi) { const q = POSTI[r.n]; if (q) Object.assign(r, { p: [...q.p], rot: q.g * Math.PI / 180, raggio: q.raggio, piazzale: q.piazzale, alta: q.alta }) }
}

/** Le impronte da costruire: senza quelle che fanno già parte dei modelli dei rifugi. */
const CASE_VERE = TUTTE.filter(([x, z]) => !TOLTE.some(([a, b]) => Math.hypot(a - x, b - z) < 3))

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
const R = { terra: 0, imposte: 1, bianco: 2, legno: 3, chiaro: 4, vetrata: 5, arcate: 6, assi: 7, pietra: 8, chiesa: 9, garage: 10, liscio: 11, ringhiera: 12 }
const NR = 13 // quante strisce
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
  da16(700, 1750, [0, 285, 100, 250, 200, 235, 300, 195, 350, 150, 420, 135, 520, 150, 600, 215, 650, 245, 740, 210, 850, 175]).concat([[1071, 1347], [1112, 1354], [1154, 1362], [1185, 1378], [1216, 1390], [1243, 1406], [1270, 1413], [1290, 1404], [1315, 1382], [1335, 1363], [1359, 1356], [1418, 1349], [1491, 1345]], da16(700, 1750, [1210, 140])),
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

/** Le strade sono lette a occhio, le case sono quelle vere: dove una strada entrerebbe in una casa, gira al largo. */
function scosta(p, m) {
  for (let giro = 0; giro < 4; giro++) {
    for (let k = 1; k + 1 < p.length; k++) for (const [a, b, w, d, g] of CASE_VERE) {
      if (Math.abs(p[k][0] - a) > 80 || Math.abs(p[k][1] - b) > 80) continue
      const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), dx = p[k][0] - a, dz = p[k][1] - b
      const u = dx * c - dz * s, v = dx * s + dz * c, pu = w / 2 + m + 1 - Math.abs(u), pv = d / 2 + m + 1 - Math.abs(v)
      if (pu <= 0 || pv <= 0) continue
      const du = pu < pv ? pu * Math.sign(u || 1) : 0, dv = pu < pv ? 0 : pv * Math.sign(v || 1)
      p[k] = [p[k][0] + du * c + dv * s, p[k][1] - du * s + dv * c]
    }
    p = p.map((q, k) => (k && k + 1 < p.length ? [(p[k - 1][0] + 2 * q[0] + p[k + 1][0]) / 4, (p[k - 1][1] + 2 * q[1] + p[k + 1][1]) / 4] : q))
  }
  return p
}

/** Le strade in metri del gioco: la spezzata letta dalla mappa diventa una curva morbida, un punto ogni 4 m. */
let TRACCIATI
export function tracciati() {
  if (TRACCIATI) return TRACCIATI
  const fa = (punti, largo) => {
    const curva = new THREE.CatmullRomCurve3(punti.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
    return { largo, p: scosta(curva.getSpacedPoints(Math.max(2, Math.ceil(curva.getLength() / 4))).map((q) => [q.x, q.z]), largo / 2) }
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
      for (let u = -m - 5; u <= m + 5; u += 2) for (let v = -m - 5; v <= m + 5; v += 2) celle.add(Math.floor((x + u) / 4) * 8192 + Math.floor((z + v) / 4))
    })
  }
  for (const [n, { d, h }] of meglio) {
    const x = M.x0 + (n % M.w) * M.passo, z = M.z0 + Math.floor(n / M.w) * M.passo
    if (mondo.piste.vicina(x, z, P).margine > -7) continue // sulla neve battuta il pendio resta quello
    if (mondo.impianti.some((i) => i.annessi.some((a) => Math.abs(x - a.x) < a.D.d / 2 + 4 && Math.abs(z - a.z) < a.D.d / 2 + 4))) continue
    // la sede della strada (fino a una maglia oltre il ciglio) è sua; più in là non si tocca sotto case e rifugi
    if (d > 4.5 && (CASE_VERE.some(([a, b, w, p]) => Math.abs(x - a) < Math.max(w, p) / 2 + 4 && Math.abs(z - b) < Math.max(w, p) / 2 + 4) || M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < 20))) continue
    if (d > 0.5 && M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < 13)) continue
    const t = Math.min(1, Math.max(0, (d - 4) / 10))
    mondo.q[n] += Math.max(-14, Math.min(14, h - 0.15 - mondo.q[n])) * (1 - t * t * (3 - 2 * t)) // in costa la strada si scava il suo posto
  }
  mondo.celleStrada = celle
  spianaCase(mondo, meglio)
}

/** Le impronte degli edifici del paese, dove finiscono davvero (le piste del gioco a volte li spostano). */
function impronte(mondo) {
  if (mondo.improntePaese) return mondo.improntePaese
  const annessi = mondo.impianti.flatMap((i) => [...i.annessi.map((a) => [a.x, a.z, Math.max(a.D.w, a.D.d) / 2 - 2]), [i.valle[0], i.valle[1], 9], [i.monte[0], i.monte[1], 9]])
  const P = {}, margine = (a, b) => mondo.piste.vicina(a, b, P).margine
  const libero = (x, z, w, d, giro) => {
    const Q = posa(x, z, giro)
    for (let u = -w / 2; u <= w / 2 + 0.1; u += w / Math.ceil(w / 4)) for (let v = -d / 2; v <= d / 2 + 0.1; v += d / Math.ceil(d / 4)) {
      const [a, , b] = Q(u, 0, v)
      if (margine(a, b) > -1 || annessi.some(([p, q, r]) => Math.hypot(a - p, b - q) < r)) return false
    }
    return true
  }
  const out = []
  for (const [x, z, w, d, g, piani, tipo] of CASE_VERE) {
    const giro = g * Math.PI / 180
    let posto = libero(x, z, w, d, giro) ? [x, z] : null
    if (!posto) for (const r of [5, 10, 16]) { for (let k = 0; k < 8 && !posto; k++) { const a = x + r * Math.cos(k * Math.PI / 4), b = z + r * Math.sin(k * Math.PI / 4); if (libero(a, b, w, d, giro)) posto = [a, b] } if (posto) break }
    if (posto) out.push({ x: posto[0], z: posto[1], w, d, giro, piani, tipo })
  }
  return (mondo.improntePaese = out)
}

/** Una casa in costa non sta su un muraglione: il terreno le si fa attorno, in piano, come si fa davvero. */
function spianaCase(mondo, strade) {
  const M = mondo.M, meglio = new Map(), P = {}
  const lista = [...impronte(mondo), { x: mappa('e', 508, 355)[0], z: mappa('e', 508, 355)[1], w: 24, d: 15, giro: 17 * Math.PI / 180 }, { x: 584, z: 1625, w: 7, d: 10, giro: 0.3 }]
  for (const e of lista) {
    const Q = posa(e.x, e.z, e.giro), q = []
    for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const v of [-0.5, -0.25, 0, 0.25, 0.5]) { const [a, , b] = Q(u * e.w, 0, v * e.d); q.push(mondo.grezza(a, b)) }
    q.sort((a, b) => a - b)
    const h = q[Math.floor(q.length * 0.4)], c = Math.cos(e.giro), s = Math.sin(e.giro), R = Math.hypot(e.w, e.d) / 2 + 17
    for (let j = Math.ceil((e.z - R - M.z0) / M.passo); j <= (e.z + R - M.z0) / M.passo; j++) for (let i = Math.ceil((e.x - R - M.x0) / M.passo); i <= (e.x + R - M.x0) / M.passo; i++) {
      if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
      const dx = M.x0 + i * M.passo - e.x, dz = M.z0 + j * M.passo - e.z
      const d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - e.w / 2), Math.max(0, Math.abs(dx * s + dz * c) - e.d / 2)), n = j * M.w + i, m = meglio.get(n)
      if (d < 16 && (!m || d < m.d)) meglio.set(n, { d, h })
    }
  }
  for (const [n, { d, h }] of meglio) {
    const x = M.x0 + (n % M.w) * M.passo, z = M.z0 + Math.floor(n / M.w) * M.passo, via = strade.get(n)?.d ?? 99
    if (via < 4.5 || mondo.piste.vicina(x, z, P).margine > -7) continue
    if (M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < (r.raggio ?? 17) + 2)) continue
    const t = Math.min(1, Math.max(0, (d - 5.5) / 10)), v = Math.min(1, (via - 4.5) / 4)
    mondo.q[n] += Math.max(-12, Math.min(12, h - 0.1 - mondo.q[n])) * (1 - t * t * (3 - 2 * t)) * (d < 3 ? Math.max(v, 0.6) : v)
  }
}

const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

/** Il disegno delle facciate: dodici strisce alte un piano, larghe quattro finestre (12,8 m). Tre fogli insieme:
 *  i colori, le altezze (finestre rientrate, telai e tavole in rilievo) e le luci accese dentro casa. */
function facciate() {
  const fogli = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256 * NR; const k = c.getContext('2d'); k.scale(2, 2); return [c, k] })
  const [[c, x], [ca, h], [cl, luce]] = fogli
  const box = (cx, cy, w, al, col, alt) => { x.fillStyle = col; x.fillRect(cx, cy, w, al); if (alt != null) { h.fillStyle = `rgb(${alt},${alt},${alt})`; h.fillRect(cx, cy, w, al) } }
  const grana = (y, n, a) => { for (let k = 0; k < n * 2; k++) box(caso(k, y) * 512, y + caso(y, k) * 126, 1.5, 1.5, `rgba(${caso(k) > 0.5 ? '255,255,255' : '60,45,30'},${a})`) }
  /** Il vetro col cielo riflesso o, in certe stanze, la luce calda con le tende. */
  const vetro = (cx, y, w, al, arco = false) => {
    const accesa = caso(cx * 0.37, y * 0.11) > 0.76, g = x.createLinearGradient(cx - w / 2, y, cx + w / 2, y + al)
    g.addColorStop(0, accesa ? '#ffd58a' : '#7d9cbb'); g.addColorStop(0.45, accesa ? '#f0a94c' : '#3a526b'); g.addColorStop(0.5, accesa ? '#ffc776' : '#57738f'); g.addColorStop(1, accesa ? '#b9752c' : '#1b2937')
    const forma = (k) => { k.beginPath(); if (arco) { k.moveTo(cx - w / 2, y + al); k.lineTo(cx - w / 2, y + w / 2); k.arc(cx, y + w / 2, w / 2, Math.PI, 0); k.lineTo(cx + w / 2, y + al) } else k.rect(cx - w / 2, y, w, al); k.fill() }
    x.fillStyle = g; forma(x); h.fillStyle = '#303030'; forma(h)
    if (accesa) { luce.fillStyle = caso(cx, y) > 0.5 ? '#c07c2c' : '#d99a45'; forma(luce); luce.fillStyle = 'rgba(0,0,0,.45)'; luce.fillRect(cx - w * 0.12, y + al * 0.55, w * 0.3, al * 0.45) }
    for (const l of [-1, 1]) { // le tende
      const t = (k, col) => { k.fillStyle = col; k.beginPath(); k.moveTo(cx + l * w / 2, y + (arco ? w / 2 : 0)); k.lineTo(cx + l * w * 0.16, y + (arco ? w / 2 : 0)); k.quadraticCurveTo(cx + l * w * 0.38, y + al * 0.5, cx + l * w / 2, y + al * 0.8); k.fill() }
      t(x, accesa ? 'rgba(255,236,200,.75)' : 'rgba(232,230,222,.5)'); if (accesa) t(luce, 'rgba(120,70,30,.55)')
    }
  }
  const finestra = (cx, y, w, al, imposte, telaio = '#e9e2d2') => {
    box(cx - w / 2 - 5, y - 5, w + 10, al + 10, 'rgba(70,50,30,.35)', 120); box(cx - w / 2 - 3.5, y - 3.5, w + 7, al + 7, telaio, 205)
    vetro(cx, y, w, al)
    box(cx - w / 2, y, w, 3, 'rgba(10,14,20,.5)'); box(cx - 1.5, y, 3, al, telaio, 170); box(cx - w / 2, y + al * 0.42, w, 2, telaio, 170); luce.fillStyle = '#000'; luce.fillRect(cx - 1.5, y, 3, al); luce.fillRect(cx - w / 2, y + al * 0.42, w, 2)
    box(cx - w / 2 - 7, y + al + 4, w + 14, 4.5, '#6b4a30', 255); box(cx - w / 2 - 6, y + al + 0.5, w + 12, 4, '#f4f8ff', 250); box(cx - w / 2 - 6, y + al + 8.5, w + 12, 3, 'rgba(30,20,10,.35)')
    if (imposte) for (const l of [-1, 1]) { const ax = cx + l * (w / 2 + 14); box(ax - 9.5, y - 4, 19, al + 8, 'rgba(30,18,8,.5)', 110); box(ax - 8.5, y - 3, 17, al + 6, imposte, 225); for (let j = 3; j < al; j += 6) box(ax - 6, y + j, 12, 2.5, 'rgba(0,0,0,.3)', 170); box(ax - 8.5, y + al * 0.5 - 1, 17, 2, 'rgba(255,255,255,.18)', 240) }
    else if (caso(cx + 3, y) > 0.72) { box(cx - w / 2 - 2, y - 9, w + 4, 6, '#b9ad97', 230) } // il cassonetto degli avvolgibili
  }
  const stucco = (y) => { box(0, y, 512, 128, '#e9e3d6', 150); grana(y, 700, 0.1); box(0, y, 512, 5, 'rgba(70,55,40,.35)', 190); for (let k = 0; k < 10; k++) box(caso(k, y) * 500, y + 90 + caso(y, k) * 30, 6 + caso(k) * 20, 1.5, 'rgba(110,95,70,.1)') }
  const tavole = (y, col, scuro) => { box(0, y, 512, 128, col, 165); for (let j = 0; j < 128; j += 13) { box(0, y + j, 512, 2, scuro, 90); box(0, y + j + 2, 512, 1.2, 'rgba(255,225,180,.16)'); for (let k = 0; k < 5; k++) box(caso(k, j + y) * 512, y + j, 1.5, 13, scuro, 100) } for (let k = 0; k < 160; k++) box(caso(k, y + 1) * 512, y + caso(y + 1, k) * 126, 5 + 18 * caso(k, 2), 1, 'rgba(30,14,4,.28)'); grana(y, 500, 0.12) }
  const sasso = (y, x0, w, y0, al, v) => { box(x0, y + y0, w, al, `rgb(${v + 6},${v},${v - 10})`, 185); box(x0, y + y0, w, 2, 'rgba(255,255,255,.28)', 210); box(x0, y + y0 + al - 2.5, w, 2.5, 'rgba(0,0,0,.32)', 150) }
  for (let riga = 0; riga < NR; riga++) {
    const y = riga * 128
    if (riga === R.terra) {
      stucco(y); box(0, y + 100, 512, 28, '#77716a', 120)
      for (let k = 0; k < 40; k++) sasso(y, k * 13 + 1, 11, 102 + (k % 2) * 13, 11.5, 120 + 60 * caso(k))
      for (const b of [0, 2, 3]) finestra(64 + b * 128, y + 34, 44, 50)
      box(160, y + 20, 64, 108, '#d8d0bd', 200); box(165, y + 25, 54, 103, '#5a3a22', 120); for (let j = 0; j < 4; j++) box(169 + j * 13, y + 90, 9, 36, 'rgba(0,0,0,.25)', 80)
      vetro(180, y + 32, 18, 48); vetro(204, y + 32, 18, 48); box(190, y + 90, 4, 8, '#d8c690', 255); box(154, y + 14, 76, 6, '#6b4a30', 255); box(154, y + 10, 76, 5, '#f4f8ff', 255)
      box(236, y + 40, 8, 13, '#2b2b2b', 220); box(237.5, y + 42, 5, 8, '#ffd98c'); luce.fillStyle = '#ffcf7a'; luce.fillRect(237.5, y + 42, 5, 8)
    }
    else if (riga === R.imposte) { stucco(y); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 34, 40, 56, b % 3 === 2 ? '#7a4a2a' : '#6e4526') }
    else if (riga === R.bianco) { stucco(y); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 28, b % 2 ? 40 : 62, b % 2 ? 56 : 84) }
    else if (riga === R.legno) { tavole(y, '#7a4f30', 'rgba(35,18,6,.6)'); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 32, 46, 56) }
    else if (riga === R.chiaro) { tavole(y, '#b98a58', 'rgba(70,40,15,.55)'); for (let b = 0; b < 4; b++) finestra(64 + b * 128, y + 34, 42, 52) }
    else if (riga === R.vetrata) { box(0, y, 512, 128, '#5c4634', 190); for (let b = 0; b < 8; b++) { vetro(b * 64 + 32, y + 14, 54, 108); box(b * 64 + 30.5, y + 14, 3, 108, '#9a8a72', 200); box(b * 64 + 5, y + 82, 54, 2.5, '#9a8a72', 200) } box(0, y + 6, 512, 8, '#c9b28c', 250) }
    else if (riga === R.arcate) {
      stucco(y); box(0, y + 106, 512, 22, '#8d867a', 130); for (let k = 0; k < 24; k++) sasso(y, k * 22 + 1, 20, 108, 18, 130 + 50 * caso(k, 2))
      for (let b = 0; b < 4; b++) { const cx = 64 + b * 128; for (const [k, col] of [[x, '#e9e2d2'], [h, '#d0d0d0']]) { k.fillStyle = col; k.beginPath(); k.arc(cx, y + 54, 42, Math.PI, 0); k.fill(); k.fillRect(cx - 42, y + 54, 84, 56) }
        vetro(cx, y + 19, 70, 87, true); box(cx - 1.5, y + 20, 3, 86, '#e9e2d2', 190); box(cx - 35, y + 54, 70, 3, '#e9e2d2', 190); for (const d of [-18, 18]) box(cx + d - 1, y + 56, 2, 50, '#e9e2d2', 190); luce.fillStyle = '#000'; luce.fillRect(cx - 1.5, y + 20, 3, 86) }
    }
    else if (riga === R.assi) { box(0, y, 512, 128, '#6d5038', 170); for (let i = 0; i < 512; i += 17) { box(i, y, 15, 128, `rgba(${caso(i) > 0.5 ? '255,220,180' : '30,15,5'},${0.05 + 0.2 * caso(i, 3)})`); box(i + 15, y, 2, 128, '#24160c', 60); for (let k = 0; k < 4; k++) box(i + 2 + caso(k, i) * 10, y + caso(i, k) * 110, 1, 8 + 14 * caso(k), 'rgba(30,14,4,.35)') } for (const u of [196, 420]) { box(u - 3, y + 37, 46, 42, '#4a3420', 220); box(u, y + 40, 40, 36, '#1b1008', 60) } grana(y, 500, 0.14) }
    else if (riga === R.pietra) {
      box(0, y, 512, 128, '#6f6a62', 110)
      for (let j = 0; j < 5; j++) for (let i = -30, k = 0; i < 512; k++) { const w = 24 + 36 * caso(k, j + 3); sasso(y, i + 1.5, w - 3, j * 25.6 + 1.5, 22.5, 112 + 74 * caso(k, j + 9)); i += w }
      box(228, y + 34, 44, 94, '#8a6a48', 210); box(232, y + 38, 36, 90, '#2a2018', 70); grana(y, 700, 0.16)
    }
    else if (riga === R.chiesa) { box(0, y, 512, 128, '#eadfbf', 150); grana(y, 700, 0.1); for (let b = 0; b < 4; b++) { const cx = 64 + b * 128; x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(cx, y + 36, 17, Math.PI, 0); x.fill(); box(cx - 17, y + 36, 34, 62, '#f4efe0', 210); vetro(cx, y + 24, 24, 69, true); box(cx - 1, y + 25, 2, 68, '#cfc6ac', 180) } box(0, y + 114, 512, 14, '#b7ab92', 200); box(0, y + 2, 512, 5, '#cbbd98', 210) }
    else if (riga === R.garage) { box(0, y, 512, 128, '#c9c4ba', 160); for (let b = 0; b < 4; b++) { box(b * 128 + 14, y + 26, 100, 102, '#3a3f46', 90); for (let j = 34; j < 128; j += 14) box(b * 128 + 16, y + j, 96, 2, '#565d66', 140) } grana(y, 400, 0.1) }
    else if (riga === R.ringhiera) { // il parapetto dei balconi: assi traforate, corrimano, gerani d'inverno (abete e palline)
      box(0, y, 512, 128, '#23150b', 40)
      for (let i = 0; i < 512; i += 10) { const v = 0.85 + 0.35 * caso(i, 7); box(i + 1, y + 10, 7.6, 118, `rgb(${150 * v},${96 * v},${56 * v})`, 190); box(i + 1, y + 10, 1.4, 118, 'rgba(255,220,170,.3)', 210); box(i + 3.2, y + 46, 3.6, 12, '#1b0f07', 70); box(i + 3.8, y + 66, 2.4, 20, '#1b0f07', 70) }
      box(0, y, 512, 12, '#6d4427', 250); box(0, y, 512, 4, '#b58459', 255); box(0, y + 116, 512, 12, '#4d2f1a', 220)
      for (let k = 0; k < 4; k++) { const cx = 40 + k * 128 + 40 * caso(k, 3); box(cx - 26, y + 10, 52, 16, '#3c2414', 230); for (let j = 0; j < 46; j++) { x.fillStyle = caso(j, k) > 0.86 ? '#c2262a' : caso(j, k) > 0.72 ? '#f4f8ff' : `rgb(30,${60 + 40 * caso(k, j)},40)`; x.beginPath(); x.arc(cx - 28 + 56 * caso(j + k, 1), y + 3 + 15 * caso(j, k + 5), 2.5 + 2.5 * caso(j, 9), 0, 7); x.fill() } }
    }
    else { box(0, y, 512, 128, '#eeeae2', 150); grana(y, 500, 0.08) }
  }
  // un filo di luce propria (come prima) sotto le finestre accese
  luce.globalCompositeOperation = 'lighter'; luce.globalAlpha = 0.06; luce.drawImage(c, 0, 0, 512, 128 * NR); luce.globalAlpha = 1
  // dalle altezze alle normali, a metà risoluzione
  const W = 512, H = 128 * NR, m = document.createElement('canvas'); m.width = W; m.height = H; const mk = m.getContext('2d', { willReadFrequently: true }); mk.drawImage(ca, 0, 0, W, H)
  const alte = mk.getImageData(0, 0, W, H).data, n = new ImageData(W, H)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = (u, v) => alte[(Math.min(H - 1, Math.max(0, v)) * W + ((u + W) % W)) * 4] / 255
    const nx = (q(i - 1, j) - q(i + 1, j)) * 2.2, ny = (q(i, j + 1) - q(i, j - 1)) * 2.2, l = Math.hypot(nx, ny, 1), k = (j * W + i) * 4
    n.data[k] = 127.5 + 127.5 * nx / l; n.data[k + 1] = 127.5 + 127.5 * ny / l; n.data[k + 2] = 127.5 + 127.5 / l; n.data[k + 3] = 255
  }
  mk.putImageData(n, 0, 0)
  const tex = (img, colore) => { const t = new THREE.CanvasTexture(img); if (colore) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t }
  const luci = document.createElement('canvas'); luci.width = W; luci.height = H; luci.getContext('2d').drawImage(cl, 0, 0, W, H) // le luci bastano a metà risoluzione (meno memoria)
  return { map: tex(c, true), normalMap: tex(m), emissiveMap: tex(luci, true) }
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
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u1 = sfasa + Math.max(1, Math.round(L / 3.2)) / 4, v0 = 1 - (riga + 1) / NR + 0.0012, v1 = 1 - riga / NR - 0.0012
  F.quad(P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(b[0], y1, b[1]), P(a[0], y1, a[1]), c, c2, [sfasa, v0], [u1, v0], [u1, v1], [sfasa, v1])
}
/** Il manto dei tetti: a sinistra le file di tegole (10 m dal colmo alla gronda), a destra la neve posata. */
function manto() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')
  x.fillStyle = '#b4b4b4'; x.fillRect(0, 0, 256, 512)
  for (let r = 0, a = 7; r < 37; r++) for (let k = -1, yy = -caso(r, 4) * 14; yy < 512; k++) {
    const l = 11 + 4 * caso(r, k), v = 150 + 95 * caso(r * 3, k + 2)
    x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(r * a, yy, a - 1, l - 1.2)
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(r * a + a - 2.2, yy, 2.2, l); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(r * a, yy, 1.2, l - 1.2)
    yy += l
  }
  x.fillStyle = '#fbfcff'; x.fillRect(256, 0, 256, 512)
  for (let k = 0; k < 2600; k++) { x.fillStyle = `rgba(${caso(k) > 0.5 ? '255,255,255' : '130,160,205'},${0.08 + 0.14 * caso(k, 2)})`; x.beginPath(); x.ellipse(256 + caso(k, 3) * 256, caso(k, 5) * 512, 2 + 6 * caso(k, 7), 2 + 5 * caso(k, 8), 0, 0, 7); x.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t
}

/** Il tetto a due falde col colmo lungo v (davanti–dietro) e lo sporto, spesso, con gronde, mantovane, colmo e travetti.
 *  `neve` 0…1: quanta ne resta dal colmo in giù. M = { T: tinta unita, T2: manto col disegno }. */
function falde(M, P, w, d, y, alzata, hex, sporto = 0.8, neve = 1) {
  const T = M.T, m = w / 2 + sporto, p = d / 2 + sporto, pend = alzata / (w / 2), yg = y - pend * sporto, ym = y + alzata, s = 0.24
  const sotto = col(0x3a2416), legno = col(0x4a2f1c), coperto = +neve, bianco = col(0xeef3fb)
  for (const l of [-1, 1]) {
    const gira = (a, b, c, e, co) => (l > 0 ? T.quad(a, b, c, e, co) : T.quad(e, c, b, a, co))
    // la falda a fasce: neve dal colmo fin dove è rimasta, sotto si vedono le file di tegole
    const punto = (f, v) => P(l * m * f, ym + s - (ym - yg) * f, v), L = Math.hypot(m, ym - yg)
    for (const [a, b, nevosa] of coperto >= 0.99 ? [[0, 1, true]] : coperto <= 0.01 ? [[0, 1, false]] : [[0, coperto, true], [coperto, 1, false]]) {
      const u = (f) => (nevosa ? 0.52 + 0.46 * f : Math.min(0.49, 0.01 + f * L / 20.5)), q = [punto(b, p), punto(b, -p), punto(a, -p), punto(a, p)], uv = [[u(b), p / 10], [u(b), -p / 10], [u(a), -p / 10], [u(a), p / 10]]
      if (l < 0) { q.reverse(); uv.reverse() }
      M.T2.quad(q[0], q[1], q[2], q[3], nevosa ? bianco : col(hex, 1.5), nevosa ? bianco : col(hex, 1.5), ...uv)
    }
    gira(P(l * m, yg, -p), P(l * m, yg, p), P(0, ym, p), P(0, ym, -p), sotto)
    gira(P(l * m, yg, p), P(l * m, yg, -p), P(l * m, yg + s, -p), P(l * m, yg + s, p), legno)
    gira(P(l * m, yg, p), P(l * m, yg + s, p), P(0, ym + s, p), P(0, ym, p), legno)
    gira(P(0, ym, -p), P(0, ym + s, -p), P(l * m, yg + s, -p), P(l * m, yg, -p), legno)
    // il canale di gronda e le teste dei travetti
    scatola(T, P, l * (m + 0.07), yg + 0.04, 0, 0.16, 0.12, 2 * p, col(0x6f767d), true)
    for (let v = -d / 2 + 0.2; v <= d / 2; v += 1.6) scatola(T, P, l * (w / 2 + sporto * 0.45), y - pend * sporto * 0.45 - 0.1, v, sporto * 0.85, 0.14, 0.14, legno, true)
    if (coperto < 0.6) { const f = 0.86, yy = ym + s - (ym - yg) * f; scatola(T, P, l * m * f, yy + 0.09, 0, 0.09, 0.13, 2 * p - 0.3, col(0x6b665e)) } // i fermaneve
  }
  scatola(T, P, 0, ym + s + 0.03, 0, 0.34, 0.14, 2 * p + 0.04, coperto > 0.02 ? bianco : col(hex, 0.7))
}

/** Un abbaino sulla falda `l`, alla quota di mezzo: muretto, finestra e il suo tettuccio. */
function abbaino(M, P, a, h, alzata, l, v, riga, hex, neve) {
  const u = l * a * 0.27, y = h + alzata * (1 - 0.54) + 0.2, fronte = l * (a * 0.27 + 1.1), k = 0.0035
  const Q = [[fronte, v + l * 0.85], [fronte, v - l * 0.85]], vv = 1 - riga / NR - 0.02, v0 = 1 - (riga + 1) / NR + 0.02
  M.F.quad(M.P(Q[0][0], y - 0.35, Q[0][1]), M.P(Q[1][0], y - 0.35, Q[1][1]), M.P(Q[1][0], y + 1, Q[1][1]), M.P(Q[0][0], y + 1, Q[0][1]), col(0xffffff), col(0xffffff), [k, v0], [0.25 - k, v0], [0.25 - k, vv], [k, vv])
  for (const d of [-1, 1]) { // le guance e le due faldine
    const g = (q) => (d * l > 0 ? q : q.reverse())
    M.T.quad(...g([P(fronte, y - 0.35, v + d * 0.85), P(u - l * 0.9, y + 0.9, v + d * 0.85), P(u - l * 0.9, y + 1, v + d * 0.85), P(fronte, y + 1, v + d * 0.85)]), col(0x5a3d28))
    M.T.quad(...g([P(fronte + l * 0.3, y + 1, v + d * 1.1), P(u - l * 1.6, y + 1.3, v + d * 1.1), P(u - l * 1.6, y + 1.75, v), P(fronte + l * 0.3, y + 1.55, v)]), neve > 0.3 ? col(0xeef3fb) : col(hex, 1.2))
  }
  M.T.tri(P(fronte, y + 1, v - l * 0.85), P(fronte, y + 1.45, v), P(fronte, y + 1, v + l * 0.85), col(0x6a4a30))
}

export class Paese {
  constructor(mondo) {
    this.mondo = mondo; this.gruppo = new THREE.Group(); this.edifici = []
    this.celle = new Set(); this.muri = new Map(); this._p = {}
    this.zone = new Map()
    // i contorni veri di OpenStreetMap; CASE (a occhio) serve a dare tipo e colori, vedi strumenti/edifici.mjs
    const suolo = { p: [], c: [] }
    for (const { x, z, w, d, giro, piani, tipo } of impronte(mondo)) {
      this.casa(x, z, w, d, giro, piani, tipo)
      if (z > -700) continue
      // in fondo valle: il cortile pulito attorno alla casa e, vicino, un pezzo di prato scoperto
      const cx = x, cz = z, a = caso(cx, cz), b = caso(cz, cx)
      this.chiazza(suolo, cx, cz, w / 2 + 3 + a * 2, d / 2 + 3 + b * 2, giro, a > 0.5 ? 0x8f9298 : 0x9d9a92, a * 9, 0.4)
      if (b > 0.3) for (let k = 0; k < 4; k++) this.chiazza(suolo, cx + (caso(cx, k) - 0.5) * 40, cz + (caso(cz, k + 3) - 0.5) * 40, 2 + caso(a, k) * 3.5, 1.5 + caso(b, k) * 3, caso(cx, k + 7) * 6, caso(cz, k) > 0.5 ? 0x878165 : 0x7b735f, b * 11 + k)
    }
    this.chiesa(...mappa('e', 508, 355), 17 * Math.PI / 180)
    this.cappella(584, 1625, 0.3)
    this.strade()
    for (const q of PARCHI) this.parcheggio(...q)
    segnaStrade((x, z) => this.asfalto.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)))
    // si cuce tutto in poche maglie, una terna per quartiere
    const matF = inverno(new THREE.MeshStandardMaterial({ ...facciate(), vertexColors: true, roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.8 }))
    const matT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 })
    const matS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
    const vie = materialiStrade()
    const matR = new THREE.MeshStandardMaterial({ map: manto(), vertexColors: true, roughness: 0.8, envMapIntensity: 0.6 })
    for (const Z of this.zone.values()) for (const [M, mat, ombra] of [[Z.F, matF, true], [Z.T, matT, true], [Z.S, matS, false], [Z.R, matR, true]]) {
      if (!M.p.length) continue
      const o = M.maglia(mat); o.castShadow = ombra; o.receiveShadow = true; o.matrixAutoUpdate = false; this.gruppo.add(o)
    }
    for (const Z of this.zone.values()) for (const [M, mat] of [[Z.A, vie.via], [Z.W, vie.muro]]) if (M.i.length) this.gruppo.add(M.maglia(mat))
    this.zone = null
    if (suolo.p.length) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(suolo.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(suolo.c, 4)); g.computeVertexNormals()
      const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }))
      o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = -1; this.gruppo.add(o)
    }
    mondo.scena.add(this.gruppo)
  }

  zona(x, z) { const k = Math.round(x / 450) * 1000 + Math.round(z / 450); let q = this.zone.get(k); if (!q) this.zone.set(k, (q = { F: new Mucchio(), T: new Mucchio(), S: new Mucchio(), R: new Mucchio(), A: new Tela(), W: new Tela() })); return q }
  suolo(x, z) { return this.mondo.altezza(x, z) }
  margine(x, z) { return this.mondo.piste.vicina(x, z, this._p).margine }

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

  /** Una casa. Gli alberghi grandi non sono un blocco solo: due ali e un corpo basso in mezzo, o corpi in fila di altezze diverse. */
  casa(x, z, w, d, giro, piani, tipo) {
    // il colmo va lungo il lato lungo: se la casa è larga, la si gira di un quarto e il frontone guarda di lato
    let g = giro, a = w, b = d
    if (w > d * 1.25) { g = giro + Math.PI / 2; a = d; b = w }
    const P = posa(x, z, g), [basso, y] = this.appoggio(x, z, a, b, g)
    const parte = (uc, vc, la, lb, p, t = tipo, giu = 0) => { const [cx, , cz] = P(uc, 0, vc); this.corpo(cx, cz, la, lb, g, p, t, basso, y - giu) }
    const fila = (uc, la, lb, p) => { // corpi in fila lungo il colmo
      const n = Math.max(1, Math.round(lb / 26))
      for (let k = 0; k < n; k++) parte(uc + (n > 1 ? (k % 2 ? 0.7 : -0.7) : 0), -lb / 2 + (k + 0.5) * lb / n, la * (k % 2 && n > 1 ? 0.9 : 1), lb / n - (n > 1 ? 0.4 : 0), Math.max(2, p - (k % 2)))
    }
    if (a > 27 && b > 27) {
      const la = Math.min(17, a * 0.36)
      fila(-(a - la) / 2, la, b, piani); fila((a - la) / 2, la, b * 0.86, piani)
      parte(0, -b * 0.18, a - 2 * la + 0.6, Math.min(15, b * 0.4), Math.max(1, piani - 2), 'negozio')
    } else if (b > 42) fila(0, a, b, piani)
    else parte(0, 0, a, b, piani)
    this.ingombra(x, z, w, d, giro)
  }

  /** Un corpo di fabbrica: muri col disegno, zoccolo, balconi, tetto, abbaini e camini. `a` largo, `b` lungo il colmo. */
  corpo(x, z, a, b, g, piani, tipo, basso, y) {
    const t = TIPI[tipo], Z = this.zona(x, z), F = Z.F, T = Z.T, P = posa(x, z, g), seme = x * 0.7 + z * 1.3
    const hPiano = t.basso ? 2.5 : 2.85, h = y + piani * hPiano
    const tinta = col(t.tinta ?? [0xffffff, 0xfaf1e0, 0xf3f0ea, 0xfff8ea][Math.floor(caso(seme) * 4)])
    const lati = [[[-a / 2, b / 2], [a / 2, b / 2]], [[a / 2, b / 2], [a / 2, -b / 2]], [[a / 2, -b / 2], [-a / 2, -b / 2]], [[-a / 2, -b / 2], [-a / 2, b / 2]]]
    for (const [i, [p, q]] of lati.entries()) {
      // sotto il pavimento: uno zoccolo di pietra; se il terreno scende, un piano seminterrato intonacato con le sue finestre
      if (y - basso > 1.5) {
        parete(F, P, p, q, basso - 0.8, basso + 0.35, R.pietra, col(0xffffff, 0.8), col(0xffffff, 0.8), 0.3 * i)
        const n = Math.ceil((y - basso - 0.35) / 2.85), hs = (y - basso - 0.35) / n
        for (let k = 0; k < n; k++) parete(F, P, p, q, basso + 0.35 + k * hs, basso + 0.35 + (k + 1) * hs, R.terra, col(tinta.getHex(), 0.9), col(tinta.getHex(), 0.9), 0.25 * (i + k))
      } else parete(F, P, p, q, basso - 0.8, y + 0.02, R.pietra, col(0xffffff, 0.72), col(0xffffff, 0.95), 0.3 * i)
      for (let n = 0; n < piani; n++) {
        const riga = t.piani[Math.min(t.piani.length - 1, n === piani - 1 && piani > 1 ? t.piani.length - 1 : n)]
        const legno = riga === R.legno || riga === R.chiaro || riga === R.assi || riga === R.pietra
        const base = legno ? col(0xffffff) : tinta
        parete(F, P, p, q, y + n * hPiano, y + (n + 1) * hPiano, riga, n === 0 ? col(base.getHex(), 0.82) : base, n === piani - 1 ? col(base.getHex(), 0.74) : base, (i % 2) * 0.25)
      }
    }
    // gli spigoli: i cantonali di pietra o le teste delle travi
    if (!t.basso) for (const u of [-a / 2, a / 2]) for (const v of [-b / 2, b / 2]) scatola(T, P, u, (y + h) / 2, v, 0.22, h - y, 0.22, col(t.timpano === R.bianco ? 0xcfc6b2 : 0x5a3b24))
    // quale faccia è il davanti: quella che guarda più a sud
    const facce = [[0, 1, a, b], [1, 0, b, a], [0, -1, a, b], [-1, 0, b, a]].map(([du, dv, largo, via]) => ({ du, dv, largo, via, sud: du * -Math.sin(g) + dv * Math.cos(g) })).sort((m, n) => n.sud - m.sud)
    // in paese (in fondo valle) molti tetti sono liberi, del tutto o in parte; in quota restano bianchi
    const sorte = caso(seme, 7), neve = z > -700 ? 1 : sorte < 0.3 ? 0 : sorte < 0.65 ? 0.3 + sorte * 0.6 : 1
    for (let k = 0; k < Math.min(t.balconi, piani - 1); k++) {
      const yb = y + (piani - 1 - k) * hPiano + 0.05
      for (const f of facce.slice(0, tipo === 'albergo' || tipo === 'wsh' || tipo === 'lodge' ? 2 : 1)) {
        const fuori = f.via / 2 + 0.55, lu = f.largo - 0.7
        const Q = (u, yy, v) => (f.dv ? P(f.dv * u, yy, f.dv * v) : P(f.du * v, yy, -f.du * u))
        scatola(T, Q, 0, yb, fuori, lu, 0.16, 1.15, col(0x3d2a1b), true)
        const v = fuori + 0.56, x0 = -lu / 2, x1 = lu / 2, v0 = 1 - (R.ringhiera + 1) / NR + 0.0012, v1 = 1 - R.ringhiera / NR - 0.0012, n = lu / 6.4, tono = col(tipo === 'albergo' || tipo === 'sepp' ? 0xd9c2a8 : 0xffffff)
        F.quad(Q(x0, yb + 0.08, v), Q(x1, yb + 0.08, v), Q(x1, yb + 1.08, v), Q(x0, yb + 1.08, v), tono, tono, [0, v0], [n, v0], [n, v1], [0, v1])
        for (const l of [-1, 1]) scatola(T, Q, l * lu / 2, yb + 0.58, fuori + 0.05, 0.09, 1.0, 1.05, col(0x5c3d26))
        scatola(T, Q, 0, yb + 1.12, v, lu + 0.1, 0.08, 0.14, col(neve > 0.5 ? 0xeef3fb : 0x6b4a30))
        for (let u = x0 + 0.3; u < x1; u += 3.1) scatola(T, Q, u, yb - 0.24, fuori - 0.15, 0.16, 0.32, 0.8, col(0x4a2f1c), true) // le mensole
      }
    }
    if (t.piatto) scatola(T, P, 0, h + 0.2, 0, a + 0.8, 0.4, b + 0.8, col(t.tetto))
    else {
      const alzata = Math.min(a * (tipo === 'stallaRossa' ? 0.22 : 0.23), 4.6), sporto = t.basso ? 0.6 : 0.95
      for (const l of [-1, 1]) {
        const v0 = 1 - (t.timpano + 1) / NR, vm = 1 - t.timpano / NR, n = Math.max(1, Math.round(a / 3.2)) / 4, c = col(0xffffff, 0.86)
        const p = P(-a / 2 * l, h, l * b / 2), q = P(a / 2 * l, h, l * b / 2), m = P(0, h + alzata, l * b / 2)
        F.tri(p, q, m, c, c, c, [0, v0 + 0.001], [n, v0 + 0.001], [n / 2, vm - 0.001])
      }
      falde({ T, T2: Z.R }, P, a, b, h, alzata, t.tetto, sporto, neve)
      if (!t.basso && a > 9 && b > 12) { // abbaini sulle case grandi
        const n = Math.min(4, Math.floor(b / 9)), Q = { T, F, P }
        for (let k = 0; k < n; k++) for (const l of [-1, 1]) if (caso(seme + k, l) > 0.35) abbaino(Q, P, a, h, alzata, l, -b / 2 + (k + 0.5) * b / n, t.piani.at(-1), t.tetto, neve)
      }
      const falda = (u) => h + alzata * (1 - Math.abs(u) / (a / 2)) + 0.3
      if (t.pannelli || (neve < 0.5 && !t.basso && caso(seme, 11) > 0.55)) for (let v = -b / 2 + 2; v < b / 2 - 3; v += 3.4) for (const l of t.pannelli ? [-1, 1] : [caso(seme, 13) > 0.5 ? 1 : -1]) {
        const q = [P(l * a * 0.42, falda(a * 0.42), v), P(l * a * 0.12, falda(a * 0.12), v), P(l * a * 0.12, falda(a * 0.12), v + 2.9), P(l * a * 0.42, falda(a * 0.42), v + 2.9)]
        if (l > 0) q.reverse(); Z.S.quad(...q, col(0x14203a))
      }
      if (!t.basso) for (let k = 0; k < Math.max(1, Math.min(4, Math.round(a * b / 190))); k++) {
        const u = (k % 2 ? -1 : 1) * a * (0.12 + 0.14 * caso(seme, k + 2)), v = (-0.5 + (k + 0.5) / Math.max(1, Math.min(4, Math.round(a * b / 190)))) * b * 0.8, yy = falda(u) - 0.3
        scatola(T, P, u, yy + 0.55, v, 0.7, 1.3, 0.7, col(k % 2 ? 0xd9d2c4 : 0xb9b2a4)); scatola(T, P, u, yy + 1.3, v, 0.95, 0.14, 0.95, col(0x2b3036), true); scatola(T, P, u, yy + 1.46, v, 0.8, 0.12, 0.8, col(neve > 0 ? 0xeef3fb : 0x4a4e54))
      }
    }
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
      const [ax, az] = giro2[k], [bx, bz] = giro2[k + 1], lu = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax), n = Math.ceil(lu / 3)
      // a tratti corti che seguono il terreno: intonaco, coppi scuri, un filo di neve e i pilastrini
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, M = posa(cx, cz, ang), yy = this.suolo(cx, cz), l = lu / n + 0.08
        scatola(T, M, 0, yy + 0.25, 0, l, 1.8, 0.42, col(0xd9d2c0, 0.95)); scatola(T, M, 0, yy + 1.22, 0, l + 0.04, 0.14, 0.62, col(0x6a3a2e), true); scatola(T, M, 0, yy + 1.33, 0, l, 0.08, 0.46, col(0xeef3fb), true)
        scatola(T, M, -l / 2, yy + 0.4, 0, 0.36, 2.1, 0.6, col(0xcfc6b2))
      }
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
    falde({ T, T2: this.zona(x, z).R }, P, 5.2, 7.6, y + 3.5, 2.7, 0x55585c, 0.5, false)
    for (const [v, s] of [[3.8, 1], [-3.8, -1]]) T.tri(P(-2.6 * s, y + 3.5, v), P(2.6 * s, y + 3.5, v), P(0, y + 6.2, v), crema)
    scatola(T, P, 0, y + 6.6, 2.3, 1.1, 1.5, 1.1, crema); for (const d of [0, 1]) scatola(T, P, 0, y + 6.85, 2.3, d ? 1.14 : 0.4, 0.55, d ? 0.4 : 1.14, col(0x14100c), true)
    for (let k = 0; k < 4; k++) { const A = (k + 0.5) / 4 * 6.2832, B = (k + 1.5) / 4 * 6.2832; T.tri(P(0.95 * Math.sin(A), y + 7.35, 2.3 + 0.95 * Math.cos(A)), P(0.95 * Math.sin(B), y + 7.35, 2.3 + 0.95 * Math.cos(B)), P(0, y + 9.5, 2.3), col(0x8e3226)) }
    scatola(T, P, 0, y + 9.9, 2.3, 0.07, 0.8, 0.07, col(0x2b3036)); scatola(T, P, 0, y + 10, 2.3, 0.42, 0.07, 0.07, col(0x2b3036), true)
    scatola(T, P, 0, y + 0.95, 3.82, 1.2, 1.9, 0.1, col(0x6a4428)); scatola(T, P, 0, y + 2.9, 3.82, 0.7, 0.7, 0.08, col(0x22303f))
    for (const u of [-2.62, 2.62]) scatola(T, P, u, y + 1.9, 0, 0.06, 1.3, 0.7, col(0x22303f), true)
    this.ingombra(x, z, 6, 9, giro)
  }

  /** Le strade (vedi strade.js) e quello che ci sta ai lati. */
  strade() {
    this.asfalto = new Set()
    for (const { p, largo } of tracciati()) for (const [x, z] of p) if (this.margine(x, z) <= -1.5 - largo / 2) for (let u = -largo / 2 - 1; u <= largo / 2 + 1; u += 2) for (let v = -largo / 2 - 1; v <= largo / 2 + 1; v += 2) this.asfalto.add(Math.floor((x + u) / 4) * 8192 + Math.floor((z + v) / 4))
    const vetta = (x, z, y) => { const { T } = this.zona(x, z), P = posa(x, z, 0); scatola(T, P, 0, y + 0.8, 0, 0.09, 1.6, 0.09, col(0xe0601c)); scatola(T, P, 0, y + 1.5, 0, 0.11, 0.22, 0.11, col(0x17181a), true) }
    const steccato = ([ax, az], [bx, bz]) => { // due stanghe e il paletto, come quelli dei prati di Racines
      const L = Math.hypot(bx - ax, bz - az), g = Math.atan2(-(bz - az), bx - ax), { T } = this.zona(ax, az)
      const ya = this.suolo(ax, az), yb = this.suolo(bx, bz), c = Math.cos(g), sn = Math.sin(g)
      scatola(T, posa(ax, az, g), 0, ya + 0.5, 0, 0.13, 1.05, 0.13, col(0x6b5138))
      for (const h of [0.42, 0.78]) { const P = (u, y, v) => [ax + u * c + v * sn, y + h + ya + (yb - ya) * (u / L), az - u * sn + v * c]; scatola(T, P, L / 2, 0, 0, L, 0.09, 0.05, col(0x8a6c4c), true) }
    }
    strade(tracciati(), {
      suolo: (x, z) => this.suolo(x, z), grezza: (x, z) => this.mondo.grezza(x, z), margine: (x, z) => this.margine(x, z),
      zona: (x, z) => this.zona(x, z), occupa: (x, z, r) => this.occupa(x, z, r), casa: (x, z) => !!this.urto(x, z), palo: vetta, steccato,
    })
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
