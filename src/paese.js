// Il paese ai piedi della cabinovia (Racines di Dentro), i masi, le strade e i parcheggi, e dove stanno davvero i rifugi.
// Posizioni, misure e versi letti dalle mappe viste dall'alto; le forme e i disegni sono nostri, nessuna immagine è copiata.
import { STUBN } from './stubn-viva.js'
import { iscrivi } from './breccia.js'
import { STRATI } from './disegni-misure.js'
import * as THREE from 'three'
import { Grumi } from './ciglio.js'
import { viottolo } from './appoggio.js'
import { VIOTTOLO } from './passeggio.js'
import { inPaese } from './alberi-paese.js'
import { inverno } from './ombre.js'
import { segnaStrade } from './impianti.js'
import { CASE_VERE as TUTTE } from './case-vere.js'
import { TOLTE } from './case-segni.js'
import { risolvi, nelMondo, LATI, piano, balconiDi, alzata, sosta, uscio } from './casa.js'
import { PIANTA } from './chiesa.js'
import { Macchine } from './auto.js'
import { fianco } from './passeggio.js'
import { vivo } from './vivo.js'
import { pezzi, lampioni, segniATerra, rampa } from './marciapiedi.js'
import { Conducenti } from './gente-ferma.js'
import { GentePaese } from './gente-paese.js'
import { GenteSentieri } from './gente-sentieri.js'
import { Traffico } from './traffico.js'
import { ADESSO } from './edifici-livelli.js'
import { Quartiere } from './quartiere.js'
import { materiali } from './edile.js'
import { strade, materialiStrade, Tela, granito } from './strade.js'
import { SteccatiPaese, STANGHE, LATO } from './steccati-paese.js'
import { costaEnzian } from './costa-enzian.js'
import { FERMATA, tettoFermata, NAZIONI } from './fermata.js'
import { drappi } from './bandiere.js'
import { nelVillaggio } from './krampus-posti.js'

/** Il posto vero di ogni rifugio: punto, verso del davanti (gradi), raggio spianato, piazzale [mezza larghezza, da, a], altezza del nome; rastrelli [angolo dal davanti, metri]: da dove si cerca posto per le rastrelliere. */
const POSTI = {
  Kalcheralm: { p: [1344, 245], g: -28, raggio: 19, piazzale: [12.5, -9, 14], alta: 10.8 },
  Saxnerhütte: { p: [-1140, 650], g: -12, raggio: 19, piazzale: [14, -10, 15], alta: 9.8 },
  Waldhütte: { p: [-170, 441], g: -30, raggio: 19, piazzale: [13, -7, 11], alta: 10 },
  'Midls Kostn': { p: [-158, -956], g: -25, alta: 17 },
  'Wasserfaller Alm': { p: [-606, 782], g: -63, raggio: 19, piazzale: [14, -9, 16], alta: 11.5 },
  Edelweisshütte: { p: [1232.4, 1450], g: 230, alta: 10, piazzale: [12, -8, 5], piane: [[-22, -10, 4.5, 5, 7], [9, -4, 5, 9, 1.4], [-19.5, 2.5, 6, 6, 4.4], [-5, 1.5, 11.5, 8, 3.4]], dietro: [-8, -8, 0.12, -0.9, 5, 12, 4.35] }, // dietro: il prato che arriva al bordo del tetto [centro x, z, giro, dal muro, mezza larghezza, fin dove, quota]
  'Panorama-Hütte': { p: [1318.7, 1356.6], g: 116, piazzale: [8, -6, 7], alta: 8.6 },
  Jaufenalm: { p: [564.2, 1836.3], g: -60, piazzale: [10, -6, 17.5], rastrelli: [-0.66, 18], alta: 13 },
  Enzianhütte: { p: [-139.5, 1556], g: -8, alta: 14.5 },
  'Bergrestaurant Rinneralm': { p: [68, 408], g: -10, raggio: 31, piazzale: [23, -17, 22], alta: 15.5 },
  Flecknerhütte: { p: [-1432, 1448], g: 3, piazzale: [13, -5, 14], alta: 14 },
  "Ratschingser Stub'n": { p: [219, -1313], g: -20, piazzale: [9, -5, 10], alta: 11.5 },
  'Pizzeria zum Sepp': { p: [794, -1427], g: 10, alta: 17, piazzale: [9, -5, 8] },
  // il piazzale sta al livello della strada, non a metà pendio, e dietro il pendio è tagliato sotto le finestre della seconda fila: [x, z, raggio, sfumatura, quota] nelle coordinate del rifugio
  'Tenne Lodges': { p: [62, -1389], g: 12, alta: 25, piazzale: [17, -5, 6], piane: [...[-30, -20, -10, 0, 10, 20].map((x) => [x, -16.5, 9, 15, 3.2]), [-35, 3, 9, 7, -5.0], [-26, 3, 9, 7, -5.3], [-16, 3, 9, 7, -5.5], [28, 2, 12, 8, -6.3], [15, 2, 10, 7, -5.8], [-6, 3, 10, 7, -5.5], [5, 3, 10, 7, -5.5]] },
}
export function posaRifugi(rifugi) {
  for (const r of rifugi) { const q = POSTI[r.n]; if (q) Object.assign(r, { p: [...q.p], rot: q.g * Math.PI / 180, raggio: q.raggio, piazzale: q.piazzale, rastrelli: q.rastrelli, alta: q.alta, dietro: q.dietro, piane: q.piane?.map(([x, z, ...o]) => { const g = q.g * Math.PI / 180, s = Math.sin(g), c = Math.cos(g); return [q.p[0] + x * c + z * s, q.p[1] - x * s + z * c, ...o] }) }) }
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
  ['c', 4.5, 0, 712, 180, 692, 600, 590, 700, 602, 777, 610, 832, 620, 890, 620, 977, 622, 1117, 631, 1169, 677, 1210, 720],
  ['e', 4, 38, 688, 230, 680, 300, 715, 410, 820, 610, 850],
  ['w', 4.5, 750, 662, 800, 788, 1210, 796],
  ['n', 4.5, 620, 900, 690, 826, 740, 745, 766, 736], ['n', 4, 0, 650, 70, 560, 140, 525, 246, 508],
]
// la statale del Passo Giovo (metri del gioco, coi tornanti)
const da16 = (cx, cz, q) => { const o = []; for (let k = 0; k < q.length; k += 2) o.push([cx + (q[k] - 605.5) * 1.381, cz + (q[k + 1] - 454) * 1.381]); return o }
const STATALE = [
  // dal tornante dei Romani in su: davanti all'Enzianhütte, il Plätzwiese, la Panorama-Hütte e il passo
  [[-441.8, 1614.4], [-449.7, 1604.3], [-442.4, 1594.4], [-425, 1589.5], [-376.6, 1592.5], [-345, 1586], [-294, 1569], [-240, 1560], [-205, 1568], [-172, 1584], [-140, 1586], [-108, 1569], [-72, 1543], [-34, 1512], [9, 1487], [88, 1471], [134, 1469], [165, 1460], [212, 1439], [257, 1424], [284, 1398], [311, 1363], [338, 1343], [393, 1334], [420, 1325], [455, 1319], [489, 1326], [521, 1351], [560, 1365], [616, 1378], [651, 1411], [694, 1441], [743, 1459], [791, 1448], [846, 1417], [886, 1407], [950, 1381], [1038, 1361],
    [1071, 1347], [1112, 1354], [1154, 1362], [1185, 1378], [1216, 1390], [1243, 1406], [1270, 1413], [1290, 1404], [1315, 1382], [1335, 1363], [1359, 1356], [1418, 1349], [1491, 1345], [1535, 1316], [1552, 1303]],
  // dallo stesso tornante in giù, verso San Leonardo
  [[-442.4, 1594.4], [-449.7, 1604.3], [-441.8, 1614.4], [-424, 1617.5], [-376, 1612], [-341.7, 1606], [-217, 1605], [-161, 1625], [-92, 1605], [-16.7, 1591], [31.6, 1583], [60.6, 1575], [115, 1556], [195, 1545], [313, 1554.4], [364, 1546], [423, 1547.6], [475, 1554], [507, 1579], [532.5, 1613], [554, 1640], [576, 1680], [584, 1713], [594, 1760], [637, 1814], [692, 1855], [709, 1952]],
  da16(1600, 900, [1045, 0, 1030, 60, 970, 160, 870, 260, 820, 350, 730, 420, 690, 455, 640, 470, 625, 485, 640, 495, 700, 470, 715, 490, 690, 495, 650, 520, 600, 540, 540, 550, 470, 575, 400, 595, 355, 600, 355, 620, 390, 665, 440, 700, 480, 735, 540, 725, 585, 715, 592, 726]).concat([[1572, 1288], [1552, 1303], [1535, 1316]]),
]
// parcheggi: [x, z, largo, fondo, giro, pieno]
const PARCHI = [
  [-122, -1299, 140, 15, -3, 0.75], [170, -1332, 34, 20, -18, 0.8], [84, -1367, 40, 11, 12, 0.7], [818, -1423, 17, 13, 10, 0.7],
  // riportati dalla veduta aerea 42: lungo la strada sotto lo Sporthotel, sotto il Seeber, davanti alla sala, sotto la chiesa
  [306.6, -1366.4, 54, 14.2, -19, 0.86], [320, -1401.5, 13, 17, -14, 0.8], [374, -1416.5, 24, 7, -11, 0.8], [417, -1410.5, 25, 7, 20, 0.7],
  [-262, -1456, 26, 11, -5, 0.6], [358, -1433, 22, 9, 25, 0.6], [1244, 1419, 22, 14, 30, 0.8],
]

// piazzali in piano allo stesso livello della strada: [x, z, largo, fondo, giro, [punto che dà la quota], pendenza lungo il largo, da dove comincia a pendere]
const PIAZZE = [
  [1324.3, 1358.4, 29, 19.5, 30, [1318.7, 1356.6], -0.05, 4.5], // la Panorama-Hütte e il suo parcheggio al passo: in piano sotto la casa e i tavoli, poi scende con la statale
  [459.4, -1448.7, 21, 29, -60, [458, -1445], 0], // Via Colle, davanti alla Haus der Vereine
  [225.6, -1333, 21, 13.4, -20, [240, -1343], 0], // la strada sotto la Ratschingser Stub'n, un piano più in basso della sua terrazza
  [244, -1342, 31, 7.4, 2.5, [273.4, -1329.5], 0], // davanti alla biglietteria della cabinovia
  [265.6, -1374.2, 14, 9.6, -14, [267, -1366.5], 0], // la fermata del bus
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
  const letti = STRADE.map(([t, largo, ...q]) => { const punti = []; for (let k = 0; k < q.length; k += 2) punti.push(mappa(t, q[k], q[k + 1])); return [largo, punti] }), laterali = letti.filter(([l]) => l < 7)
  // la strada della valle è una sola: i riquadri di mappa si sovrappongono di qualche metro, qui si raccordano
  const valle = []; for (const [, punti] of letti.filter(([l]) => l === 7)) { const x = punti[0][0]; while (valle.length && valle.at(-1)[0] > x - 22) valle.pop(); valle.push(...punti.filter((q) => !valle.length || q[0] > x + 18)) }
  // davanti allo Sporthotel la spezzata passava dentro l'albergo e, scostata, faceva una S: qui il mezzo della strada com'è dal satellite, e la via che ci scende arriva fin lì
  const k0 = valle.findIndex((q) => q[0] > 319), k1 = valle.findIndex((q) => q[0] > 462); valle.splice(k0, k1 - k0, [322, -1352], [335, -1346.8], [350, -1341], [366, -1337], [386, -1335], [406, -1335.6], [426, -1337.8], [446, -1341.3])
  for (const [, punti] of laterali) for (const [e, i] of [[punti[0], 0], [punti.at(-1), punti.length]]) if (Math.hypot(e[0] - 419.8, e[1] + 1347.9) < 6) punti.splice(i, 0, [420.6, -1339.4])
  const vie = [fa(valle, 7), ...laterali.map(([largo, punti]) => fa(punti, largo)), ...STATALE.map((q) => fa(q, 7.5))]
  // sotto la sala la via che scende da Sant'Andrea finiva nove metri prima della strada della valle, sospesa sulla scarpata con le auto a metà nel vuoto: qui ci entra di fianco, dove hanno la stessa quota
  const scesa = vie.find(({ p }) => Math.hypot(p.at(-1)[0] - 230.1, p.at(-1)[1] + 1386.9) < 3); scesa?.p.push([226.1, -1386.5], [222.2, -1385.8], [218.3, -1384.9], [214.4, -1383.8], [210.5, -1383.1])
  // dove due fogli di mappa si coprono la stessa via era disegnata due volte, dieci metri più in là: si toglie il doppione e si ricuce con una curva dolce, se no le auto passavano da una all'altra sulla neve
  const capo = (x, z, k) => vie.find(({ p }) => Math.hypot(p.at(k)[0] - x, p.at(k)[1] - z) < 3)?.p
  for (const [fine, inizio, togli] of [[[-391.4, -1470.4], [-469.2, -1508.8], 28], [[-51.4, -1481.8], [-63.2, -1492.8], 5], [[-51.4, -1302], [-63.2, -1312], 9], [[758.6, -1525.9], [746.1, -1526.3], 10]]) {
    const A = capo(...fine, -1), B = capo(...inizio, 0); if (!A || !B) continue
    B.splice(0, togli); const [a, b] = [A.at(-1), B[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l * L, (q[1] - p[1]) / l * L] }, u = dir(A.at(-3), a), v = dir(b, B[2]), n = Math.max(1, Math.round(L / 4))
    for (let j = 1; j < n; j++) { const t = j / n, f = t * t * (3 - 2 * t), g = t * (1 - t) ** 2, h = t * t * (t - 1); A.push([0, 1].map((i) => a[i] * (1 - f) + b[i] * f + u[i] * g + v[i] * h)) }
    A.push(...B); vie.splice(vie.findIndex((q) => q.p === B), 1) // una strada sola: a pezzi il terreno sotto i due capi non si spianava
  }
  // due imbocchi si fermavano con due-cinque metri di neve prima dell'asfalto dell'altra strada: si allungano fin dentro la carreggiata
  for (const [x, z, k] of [[846.2, -1411, 0], [341.1, -1406.9, 0]]) {
    const P = capo(x, z, k); if (!P) continue; const e = P.at(k); let b = null; for (const { p } of vie) if (p !== P) for (const q of p) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (!b || d < b.d) b = { q, d } }
    const n = Math.max(1, Math.round(b.d / 4)); for (let j = 1; j <= n; j++) { const q = [0, 1].map((i) => e[i] + (b.q[i] - e[i]) * j / n); if (k) P.push(q); else P.unshift(q) }
  }
  return (TRACCIATI = vie)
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
    if (d > 0.5 && (M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < 13) || Math.hypot(x - 238.9, z + 1311) < 9)) continue // e il padiglione dello Stub'n
    const t = Math.min(1, Math.max(0, (d - 4) / 10))
    mondo.q[n] += Math.max(-14, Math.min(14, h - 0.15 - mondo.q[n])) * (1 - t * t * (3 - 2 * t)) // in costa la strada si scava il suo posto
  }
  mondo.celleStrada = celle
  spianaCase(mondo, meglio); sterra(mondo); parchi(mondo, meglio); piazze(mondo); dietro(mondo)
  mondo.costaEnzian = costaEnzian(mondo)
}


/** I piazzali: un piano appena inclinato, raccordato al pendio in pochi metri senza scavare sotto le case. */
function piazze(mondo) {
  const M = mondo.M, P = {}
  for (const [x, z, w, d, g, rif, pende, da] of PIAZZE) {
    const h0 = mondo.grezza(...rif), c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), R = Math.hypot(w, d) / 2 + 14
    for (let u = -w / 2 - 4; u <= w / 2 + 4; u += 2) for (let v = -d / 2 - 4; v <= d / 2 + 4; v += 2) mondo.celleStrada.add(Math.floor((x + u * c + v * s) / 4) * 8192 + Math.floor((z - u * s + v * c) / 4)) // spalato: niente cunette del vento
    for (let j = Math.ceil((z - R - M.z0) / M.passo); j <= (z + R - M.z0) / M.passo; j++) for (let i = Math.ceil((x - R - M.x0) / M.passo); i <= (x + R - M.x0) / M.passo; i++) {
      if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
      const X = M.x0 + i * M.passo, Z = M.z0 + j * M.passo, a = (X - x) * c - (Z - z) * s, b = (X - x) * s + (Z - z) * c, k = Math.hypot(Math.max(0, Math.abs(a) - w / 2 - 3), Math.max(0, Math.abs(b) - d / 2 - 3)), n = j * M.w + i // tre metri di piano in più dell'asfalto
      if (k > 9 || mondo.piste.vicina(X, Z, P).margine > -7) continue
      if (k > 0.5 && CASE_VERE.some(([p, q, e, f, t]) => { const C = Math.cos(t * Math.PI / 180), S = Math.sin(t * Math.PI / 180), dx = X - p, dz = Z - q; return Math.abs(dx * C - dz * S) < e / 2 + 1 && Math.abs(dx * S + dz * C) < f / 2 + 1 })) continue
      const t = Math.max(0, k - 1) / 8; mondo.q[n] += (h0 + (da === undefined ? Math.max(-w / 2, Math.min(w / 2, a)) : Math.max(0, Math.min(w / 2, a) - da)) * pende - mondo.q[n]) * (1 - t * t * (3 - 2 * t))
    }
  }
}
/** I parcheggi: seguono la strada per il lungo, ma di traverso sono un piano appena inclinato e senza gobbe del vento; sulla sede della strada non si tocca. */
function parchi(mondo, strade) {
  const M = mondo.M, P = {}, dolce = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }, casa = (X, Z) => CASE_VERE.some(([p, q, e, f, t]) => { const C = Math.cos(t * Math.PI / 180), S = Math.sin(t * Math.PI / 180), dx = X - p, dz = Z - q; return Math.abs(dx * C - dz * S) < e / 2 + 1 && Math.abs(dx * S + dz * C) < f / 2 + 1 })
  for (const [x, z, w, d, g] of PARCHI) {
    const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), dove = (u, v) => [x + u * c + v * s, z - u * s + v * c], R = Math.hypot(w, d) / 2 + 10, nu = Math.max(2, Math.round(w / 3)), nv = Math.max(2, Math.round(d / 2))
    let T = 0, V = 0; const righe = Array.from({ length: nu + 1 }, (_, i) => { let t = 0; for (let j = 0; j <= nv; j++) { const v = (j / nv - 0.5) * d, h = mondo.grezza(...dove((i / nu - 0.5) * w, v)); t += h; T += v * h; V += v * v } return t / (nv + 1) })
    const pende = Math.max(-0.045, Math.min(0.045, T / V)), liscia = righe.map((_, i) => { let t = 0, q = 0; for (let j = Math.max(0, i - 3); j <= Math.min(nu, i + 3); j++) { const p = 4 - Math.abs(i - j); t += righe[j] * p; q += p } return t / q })
    const quota = (u, v) => { const k = Math.max(0, Math.min(nu - 1e-6, (u / w + 0.5) * nu)), i = Math.floor(k); return liscia[i] + (liscia[i + 1] - liscia[i]) * (k - i) + Math.max(-d / 2, Math.min(d / 2, v)) * pende }
    for (let u = -w / 2 - 2; u <= w / 2 + 2; u += 2) for (let v = -d / 2 - 2; v <= d / 2 + 2; v += 2) { const [a, b] = dove(u, v); mondo.celleStrada.add(Math.floor(a / 4) * 8192 + Math.floor(b / 4)) }
    for (let j = Math.ceil((z - R - M.z0) / M.passo); j <= (z + R - M.z0) / M.passo; j++) for (let i = Math.ceil((x - R - M.x0) / M.passo); i <= (x + R - M.x0) / M.passo; i++) {
      if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
      const X = M.x0 + i * M.passo, Z = M.z0 + j * M.passo, a = (X - x) * c - (Z - z) * s, b = (X - x) * s + (Z - z) * c, k = Math.hypot(Math.max(0, Math.abs(a) - w / 2 - 1.5), Math.max(0, Math.abs(b) - d / 2 - 1.5)), n = j * M.w + i, via = strade.get(n)?.d ?? 99
      if (k > 7 || via < 2 || mondo.piste.vicina(X, Z, P).margine > -7 || casa(X, Z) || M.rifugi.some((r) => Math.hypot(X - r.p[0], Z - r.p[1]) < 15)) continue
      mondo.q[n] += Math.max(-2.5, Math.min(2.5, quota(a, b) - mondo.q[n])) * (1 - dolce(k / 7)) * dolce((via - 1) / 4)
    }
  }
}
/** I rifugi infilati nel pendio: alle spalle il terreno sale fino al tetto, e ci si scia sopra davvero. */
function dietro(mondo) {
  const M = mondo.M, P = {}, dolce = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }
  for (const r of M.rifugi) if (r.dietro) {
    const [cx, cz, g, v0, mezza, fino, quota] = r.dietro, y0 = mondo.grezza(...r.p), G = r.rot + g, c = Math.cos(G), s = Math.sin(G), k = Math.cos(r.rot), h = Math.sin(r.rot), x0 = r.p[0] + cx * k + cz * h, z0 = r.p[1] - cx * h + cz * k, R = mezza + fino + 8
    for (let j = Math.ceil((z0 - R - M.z0) / M.passo); j <= (z0 + R - M.z0) / M.passo; j++) for (let i = Math.ceil((x0 - R - M.x0) / M.passo); i <= (x0 + R - M.x0) / M.passo; i++) {
      if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
      const X = M.x0 + i * M.passo, Z = M.z0 + j * M.passo, u = (X - x0) * c - (Z - z0) * s, v = -((X - x0) * s + (Z - z0) * c), n = j * M.w + i; if (v < v0 || mondo.piste.vicina(X, Z, P).margine > -7) continue
      const t = (1 - dolce((Math.abs(u) - mezza) / 10)) * (1 - dolce((v - fino) / 8)), q = y0 + quota - 0.03 * (v - v0)
      if (q > mondo.q[n]) mondo.q[n] += (q - mondo.q[n]) * t
    }
  }
}
/** Agli incroci e ai tornanti il terreno, tirato da più strade, poteva restare più alto dell'asfalto: lì si scava fino alla sede. */
function sterra(mondo) {
  const M = mondo.M, P = {}, prima = Float32Array.from(mondo.q)
  for (let giro = 0; giro < 4; giro++) for (const { p, largo } of tracciati()) {
    const m = largo / 2, n = p.length; let h = p.map(([x, z]) => mondo.grezza(x, z))
    for (let g = 0; g < 2; g++) h = h.map((_, k) => { let t = 0, c = 0; for (let j = Math.max(0, k - 3); j <= Math.min(n - 1, k + 3); j++) { t += h[j]; c++ } return t / c })
    p.forEach(([x, z], k) => {
      const [a, b] = p[Math.max(0, k - 1)], [e, f] = p[Math.min(n - 1, k + 1)], L = Math.hypot(e - a, f - b) || 1, nx = -(f - b) / L, nz = (e - a) / L
      if (Math.max(...[-0.95, 0, 0.95].map((q) => mondo.grezza(x + nx * q * m, z + nz * q * m))) < h[k] + 0.26) return
      for (let j = Math.ceil((z - m - 4 - M.z0) / M.passo); j <= (z + m + 4 - M.z0) / M.passo; j++) for (let i = Math.ceil((x - m - 4 - M.x0) / M.passo); i <= (x + m + 4 - M.x0) / M.passo; i++) {
        if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
        const X = M.x0 + i * M.passo, Z = M.z0 + j * M.passo, o = j * M.w + i; if (Math.hypot(X - x, Z - z) > m + 4 || mondo.piste.vicina(X, Z, P).margine > -7) continue
        mondo.q[o] = Math.min(mondo.q[o], Math.max(prima[o] - 1.6, h[k] + 0.08))
      }
    })
  }
}
/** Su un piazzale (con un po' di margine)? Lì la strada non ha mucchi di neve ai lati. */
const inPiazza = (x, z, o = 1) => PIAZZE.some(([a, b, w, d, g]) => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), dx = x - a, dz = z - b; return Math.abs(dx * c - dz * s) < w / 2 + o && Math.abs(dx * s + dz * c) < d / 2 + o })

const POSATO = 0.1 // l'asfalto di parcheggi e piazzali sta un palmo di mano sopra la neve battuta
/** Quanto l'asfalto che si vede sta sopra la quota del terreno, sui parcheggi e sui piazzali: zero fuori, sale piano dove l'orlo sfuma nella neve. `capo(x, z)`: metri dalla stazione più vicina, dove l'asfalto non c'è. */
export const sopraAsfalto = (x, z, capo = () => 99) => {
  let alto = 0; for (const L of [PARCHI, PIAZZE]) for (const [a, b, w, d, g] of L) { const dx = x - a, dz = z - b; if (Math.abs(dx) + Math.abs(dz) > w + d) continue; const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), orlo = Math.min((w + 3) / 2 - Math.abs(dx * c - dz * s), (d + 3) / 2 - Math.abs(dx * s + dz * c)); if (orlo > 0.3) alto = Math.max(alto, Math.min(1, (orlo - 0.3) / 1.2)) }
  return alto ? POSATO * alto * Math.min(1, Math.max(0, (capo(x, z) - 8) / 2)) : 0
}
/** Le impronte degli edifici del paese, dove finiscono davvero (le piste del gioco a volte li spostano: il meno possibile, mai su un'altra casa o sul piazzale di un rifugio). */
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
  const tocca = (Q, w, d, [x, z, l, f, g]) => { // un punto della pianta dentro l'altra
    const s = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180); if (Math.hypot(Q(0, 0, 0)[0] - x, Q(0, 0, 0)[2] - z) > (w + d + l + f) / 2) return false
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const [a, , b] = Q((i / 8 - 0.5) * w, 0, (j / 8 - 0.5) * d), X = a - x, Z = b - z; if (Math.abs(X * c - Z * s) < l / 2 + 0.6 && Math.abs(X * s + Z * c) < f / 2 + 0.6) return true }
    return false
  }
  const piazzali = mondo.M.rifugi.filter((r) => r.piazzale).map(({ p: [x, z], rot, piazzale: [m, da, a] }) => { const v = (da + a) / 2; return [x + v * Math.sin(rot), z + v * Math.cos(rot), 2 * m, a - da, rot * 180 / Math.PI] })
  const out = [], messe = new Map(CASE_VERE.map((c) => [c, c]))
  for (const vera of CASE_VERE) {
    const [x, z, w, d, g, piani, tipo, parti] = vera
    const giro = g * Math.PI / 180
    let posto = libero(x, z, w, d, giro) ? [x, z] : null
    if (!posto) {
      const altre = [...piazzali, ...[...messe].filter(([k]) => k !== vera).map(([, q]) => q)].filter((q) => Math.hypot(q[0] - x, q[1] - z) < 90 && !tocca(posa(x, z, giro), w, d, q)) // chi si tocca già nel vero resta com'è
      for (let r = 1; r <= 16 && !posto; r++) for (let k = 0; k < 16 && !posto; k++) { const a = x + r * Math.cos(k * Math.PI / 8), b = z + r * Math.sin(k * Math.PI / 8); if (libero(a, b, w, d, giro) && !altre.some((q) => tocca(posa(a, b, giro), w, d, q))) posto = [a, b] }
    }
    if (posto) messe.set(vera, [posto[0], posto[1], w, d, g]); else messe.delete(vera)
    if (posto) out.push({ x: posto[0], z: posto[1], x0: x, z0: z, w, d, giro, piani, tipo, parti })
  }
  return (mondo.improntePaese = out)
}

/** Una casa in costa non sta su un muraglione: il terreno le si fa attorno, in piano, come si fa davvero. */
function spianaCase(mondo, strade) {
  const M = mondo.M, meglio = new Map(), P = {}
  const lista = [...impronte(mondo), { x: mappa('e', 508, 355)[0], z: mappa('e', 508, 355)[1], w: 24, d: 15, giro: 17 * Math.PI / 180 }, { x: 584, z: 1625, w: 7, d: 10, giro: 0.3 }, ...PARCHI.map(([x, z, w, d, g]) => ({ x, z, w, d, giro: g * Math.PI / 180, park: true }))], annessi = mondo.impianti.flatMap((i) => i.annessi)
  for (const e of lista) {
    const Q = posa(e.x, e.z, e.giro), q = []
    for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const v of [-0.5, -0.25, 0, 0.25, 0.5]) { const [a, , b] = Q(u * e.w, 0, v * e.d); q.push(mondo.grezza(a, b)) }
    q.sort((a, b) => a - b)
    const h = q[Math.floor(q.length * 0.4)], c = Math.cos(e.giro), s = Math.sin(e.giro), R = Math.hypot(e.w, e.d) / 2 + 17
    for (let j = Math.ceil((e.z - R - M.z0) / M.passo); j <= (e.z + R - M.z0) / M.passo; j++) for (let i = Math.ceil((e.x - R - M.x0) / M.passo); i <= (e.x + R - M.x0) / M.passo; i++) {
      if (i < 0 || j < 0 || i >= M.w || j >= M.h) continue
      const dx = M.x0 + i * M.passo - e.x, dz = M.z0 + j * M.passo - e.z
      const d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - e.w / 2), Math.max(0, Math.abs(dx * s + dz * c) - e.d / 2)), n = j * M.w + i, m = meglio.get(n)
      if (d < (e.park ? 9 : 16) && (!m || d < m.d)) meglio.set(n, { d, h, park: e.park })
    }
  }
  for (const [n, { d, h, park }] of meglio) {
    const x = M.x0 + (n % M.w) * M.passo, z = M.z0 + Math.floor(n / M.w) * M.passo, via = strade.get(n)?.d ?? 99
    if (via < 4.5 || mondo.piste.vicina(x, z, P).margine > -7) continue
    if (park && annessi.some((a) => Math.hypot(x - a.x, z - a.z) < Math.max(a.D.w, a.D.d) / 2 + 6)) continue // il piazzale della stazione non si tocca
    if (M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < (r.raggio ?? 17) + 2)) continue
    const t = Math.min(1, Math.max(0, park ? (d - 1) / 8 : (d - 5.5) / 10)), v = Math.min(1, (via - 4.5) / 4)
    mondo.q[n] += Math.max(-12, Math.min(12, h - 0.1 - mondo.q[n])) * (1 - t * t * (3 - 2 * t)) * (d < 3 ? Math.max(v, 0.6) : v)
  }
  distendi(mondo, strade, meglio)
}
/** Fra la strada e le case restavano le gobbe del pendio di prima: la neve vi si distende come un telo, dal ciglio al cortile. */
function distendi(mondo, strade, case_) {
  const M = mondo.M, P = {}, liberi = [], annessi = mondo.impianti.flatMap((i) => i.annessi)
  for (const n of new Set([...strade.keys(), ...case_.keys()])) {
    const via = strade.get(n)?.d ?? 99, d = case_.get(n)?.d ?? 99, i = n % M.w, j = Math.floor(n / M.w), x = M.x0 + i * M.passo, z = M.z0 + j * M.passo
    if (z > -700 || via < 4.5 || d < 3.2 || !i || !j || i === M.w - 1 || j === M.h - 1 || mondo.piste.vicina(x, z, P).margine > -7) continue
    if (M.rifugi.some((r) => Math.hypot(x - r.p[0], z - r.p[1]) < 13) || annessi.some((a) => Math.hypot(x - a.x, z - a.z) < Math.max(a.D.w, a.D.d) / 2 + 6)) continue
    liberi.push(n)
  }
  for (let giro = 0; giro < 60; giro++) for (const n of liberi) mondo.q[n] = 0.25 * (mondo.q[n - 1] + mondo.q[n + 1] + mondo.q[n - M.w] + mondo.q[n + M.w])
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
    else if (riga === R.chiesa) { box(0, y, 512, 128, '#f1ece0', 150); grana(y, 700, 0.1); for (let b = 0; b < 4; b++) { const cx = 64 + b * 128; x.fillStyle = '#f4efe0'; x.beginPath(); x.arc(cx, y + 36, 17, Math.PI, 0); x.fill(); box(cx - 17, y + 36, 34, 62, '#f4efe0', 210); vetro(cx, y + 24, 24, 69, true); box(cx - 1, y + 25, 2, 68, '#cfc6ac', 180) } box(0, y + 114, 512, 14, '#b7ab92', 200); box(0, y + 2, 512, 5, '#cbbd98', 210) }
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
  const luci = document.createElement('canvas'); luci.width = W; luci.height = H; { const k = luci.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, W, H); k.drawImage(cl, 0, 0, W, H) /* sul nero: da trasparente la scheda grafica leggeva il colore pieno del muro, e di notte le case brillavano intere */ } // le luci bastano a metà risoluzione (meno memoria)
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
    g.computeBoundingSphere(); this.g = g; this.p = this.n = this.c = this.u = null; return new THREE.Mesh(g, m)
  }
}
/** Spegne o riaccende una fetta di un mucchio già cucito: i suoi triangoli diventano un punto solo. */
function spegni(q, si) {
  if (!q.M.g || q.a === q.da || !!q.via === si) return
  const P = q.M.g.attributes.position; if (si) { q.via = P.array.slice(q.da, q.a); P.array.fill(0, q.da, q.a) } else { P.array.set(q.via, q.da); q.via = null }
  P.addUpdateRange(q.da, q.a - q.da); P.needsUpdate = true
}

const BIANCO = new THREE.Color(0xffffff)
const scura = (c, k) => c.clone().multiplyScalar(k)
/** La tinta che, moltiplicata per il disegno di colore `hex`, dà il colore `c`. */
const tara = (c, hex) => { const d = new THREE.Color(hex); return new THREE.Color(Math.min(2.4, c.r * 0.86 / d.r), Math.min(2.4, c.g * 0.86 / d.g), Math.min(2.4, c.b * 0.86 / d.b)) }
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
function falde(M, P, w, d, y, alzata, hex, sporto = 0.8, neve = 1, sf = sporto, legno = col(0x4a2f1c)) {
  const T = M.T, m = w / 2 + sporto, p = d / 2 + sf, pend = alzata / (w / 2), yg = y - pend * sporto, ym = y + alzata, s = 0.24
  const sotto = col(0x3a2416), coperto = +neve, bianco = col(0xeef3fb)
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
    this.mondo = STUBN.mondo = mondo; this.gruppo = new THREE.Group(); this.edifici = []
    this.celle = new Set(); this.muri = new Map(); this._p = {}
    this.zone = new Map()
    // i contorni veri di OpenStreetMap; CASE (a occhio) serve a dare tipo e colori, vedi strumenti/edifici.mjs
    const suolo = { p: [], c: [] }
    this.quartiere = new Quartiere(mondo, this.gruppo)
    for (const e of impronte(mondo)) {
      const { x, z } = e; this.casa(e)
      if (z > -700 || caso(z, x) < 0.72) continue
      for (let k = 0; k < 2; k++) this.chiazza(suolo, x + (caso(x, k) - 0.5) * 46, z + (caso(z, k + 3) - 0.5) * 46, 1.4 + caso(x, k) * 2.4, 1 + caso(z, k) * 1.8, caso(x, k + 7) * 6, caso(z, k) > 0.5 ? 0x878165 : 0x7b735f, caso(z, x) * 11 + k) // un pezzo di prato scoperto
    }
    this.chiesa(...mappa('e', 508, 355), 19 * Math.PI / 180)
    this.cappella(584, 1625, 0.3)
    for (const imp of mondo.impianti) for (const { capo, D, x, z } of imp.annessi) if (D.tipo === 'partenza') { // la biglietteria della cabinovia (le masse sono in stazioni.js)
      const v = capo === 'valle' ? -1 : 1, giro = Math.atan2(imp.ux * v, imp.uz * v), u = (D.w - 22) / 2
      this.quartiere.aggiungi({ x: x + u * Math.cos(giro), z: z - u * Math.sin(giro), y: mondo.altezza(x, z), w: 19, d: 20, giro }, 'biglietteria')
      const [vx, vz] = imp[capo]; this.quartiere.aggiungi({ x: vx, z: vz, y: mondo.altezza(vx, vz), w: 50, d: 40, giro }, 'tettoia') // davanti alla cabinovia (tettoia-valle.js)
    }
    this.fermata(265.2, -1376, -14 * Math.PI / 180); this.bandiere()
    this.strade()
    this.macchine = new Macchine(this.gruppo); for (const q of PARCHI) this.parcheggio(suolo, ...q); for (const [x, z, w, d, g] of PIAZZE) this.parcheggio(suolo, x, z, w, d, g, 0, true)
    this.sottoCasa()
    segnaStrade((x, z) => this.asfalto.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)))
    // si cuce tutto in poche maglie, una terna per quartiere
    const matF = inverno(new THREE.MeshStandardMaterial({ ...facciate(), vertexColors: true, roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.8 }))
    const matT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 })
    const matS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
    const vie = materialiStrade(); this.grumi = new Grumi(this.gruppo, vie.via); for (const [a, b] of this.cigli) this.grumi.passo(a, b); delete this.cigli
    const matR = new THREE.MeshStandardMaterial({ map: manto(), vertexColors: true, roughness: 0.8, envMapIntensity: 0.6 })
    for (const Z of this.zone.values()) for (const [M, mat, ombra] of [[Z.F, matF, true], [Z.T, matT, true], [Z.S, matS, false], [Z.R, matR, true]]) {
      if (!M.p.length) continue
      const o = M.maglia(mat); o.castShadow = ombra; o.receiveShadow = true; o.matrixAutoUpdate = false; this.gruppo.add(o)
    }
    for (const Z of this.zone.values()) { const L = []; for (const [M, mat, che] of [[Z.A, vie.via, 'asfalto'], [Z.W, vie.muro, STRATI.sasso]]) if (M.i.length) { if (che === 'asfalto') M.insu(); const o = M.maglia(mat); o.userData.strada = che; L.push(o); this.gruppo.add(o) } if (L.length) iscrivi(this.gruppo, L) } // l'asfalto e i muretti si spaccano: breccia.js
    this.zone = null; this.quartiere.chiudi()
    if (suolo.p.length) {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(suolo.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(suolo.c, 4)); g.computeVertexNormals()
      const o = new THREE.Mesh(g, granito(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })))
      o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = -1; this.gruppo.add(o)
    }
    mondo.scena.add(this.gruppo)
  }

  zona(x, z) { const k = Math.round(x / 450) * 1000 + Math.round(z / 450); let q = this.zone.get(k); if (!q) this.zone.set(k, (q = { F: new Mucchio(), T: new Mucchio(), S: new Mucchio(), R: new Mucchio(), A: new Tela(), W: new Tela() })); return q }
  suolo(x, z) { return this.mondo.altezza(x, z) }
  margine(x, z) { return this.mondo.piste.vicina(x, z, this._p).margine }
  /** Per chi va a piedi (a-piedi.js): su parcheggi e piazzali si sta sull'asfalto, non dentro. */
  sopraAsfalto(x, z) { return sopraAsfalto(x, z, (a, b) => Math.min(99, ...this.mondo.impianti.flatMap((i) => [i.valle, i.monte]).map((q) => Math.hypot(a - q[0], b - q[1])))) }

  /** Le case vicine si montano strada facendo. */
  aggiorna(x, z, tutto) { this.quartiere.aggiorna(x, z, tutto); this.macchine.aggiorna(x, z); this.grumi?.aggiorna(x, z); this.steccati?.aggiorna(x, z); if (!this.viottolo && this.mondo.matNeve) this.gruppo.add(this.viottolo = viottolo(this.mondo, VIOTTOLO, 2, (a, b) => this.suolo(a, b))) }
  /** A ogni fotogramma: il traffico. */
  passa(t, x, z) { this.gente ??= new GentePaese(this); (this.sentieri ??= new GenteSentieri(this)).passa(t, x, z); this.traffico.muovi(t, x, z, this.macchine, ADESSO.nome, this.gente.passa(t, x, z)); (this.conducenti ??= new Conducenti(this.mondo)).passo(this.traffico, this.macchine, x, z, t) }
  occupa(x, z, r) { for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) this.celle.add(i * 8192 + j) }
  /** Qui c'è una casa, una strada, un parcheggio o il villaggio dei Krampus: niente alberi. */
  occupato(x, z) { return nelVillaggio(x, z) || this.celle.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) }
  ingombra(x, z, w, d, giro) {
    const e = { x, z, c: Math.cos(giro), s: Math.sin(giro), w: w / 2, d: d / 2 }; this.edifici.push(e)
    const P = posa(x, z, giro); for (let u = -w / 2; u <= w / 2; u += 3) for (let v = -d / 2; v <= d / 2; v += 3) { const [a, , b] = P(u, 0, v); this.occupa(a, b, 4) }
    const r = Math.hypot(w, d) / 2 + 1
    for (let i = Math.floor((x - r) / 32); i <= Math.floor((x + r) / 32); i++) for (let j = Math.floor((z - r) / 32); j <= Math.floor((z + r) / 32); j++) { const k = i * 8192 + j; let q = this.muri.get(k); if (!q) this.muri.set(k, (q = [])); q.push(e) }
  }
  /** Contro un muro: il punto da cui allontanarsi (sull'asse lungo della casa). */
  urto(x, z) { return (this.mondo.aPiedi ? null : this.muro(x, z)) ?? this.macchine?.urto(x, z) ?? this.traffico?.urto(x, z) ?? null }
  muro(x, z) {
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

  /** Una casa: i corpi (vedi casa.js) in versione semplice, da lontano; da vicino la sostituisce quella montata pezzo per pezzo (quartiere.js). */
  casa(e) {
    const c = risolvi(e, (x, z) => this.suolo(x, z)), Z = this.zona(e.x, e.z), da = ['F', 'T', 'R'].map((k) => Z[k].p.length)
    for (const p of c.parti) { this.corpo(Z, c, p); const [cx, cz] = nelMondo(c, p.u, p.v); this.ingombra(cx, cz, p.w, p.d, c.giro + p.g) }
    const fette = ['F', 'T', 'R'].map((k, i) => ({ M: Z[k], da: da[i], a: Z[k].p.length }))
    c.nascondi = (si) => { for (const q of fette) spegni(q, si) }
    /** In (u, v) della casa c'è una strada, una pista o un altro muro. Serve al cortile, che si monta quando il paese è già tutto posato. */
    c.preso = (u, v) => { const [x, z] = nelMondo(c, u, v); return this.asfalto.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4)) || this.margine(x, z) > -3 || !!this.urto(x, z) }
    c.chiuso = (u, v) => { const [x, z] = nelMondo(c, u, v); return this.margine(x, z) > -3 || !!this.muro(x, z) } // come `preso`, ma sulla strada si può arrivare
    // la strada attorno, per i vialetti: [u, v, mezza larghezza] nel sistema della casa
    c.vie = []; const co = Math.cos(c.giro), se = Math.sin(c.giro); for (const { p, largo } of tracciati()) for (const [x, z] of p) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) < 42 && Math.abs(dz) < 42) c.vie.push([dx * co - dz * se, dx * se + dz * co, largo / 2]) }
    for (const [X, Z, w, d, g] of [...PIAZZE, ...PARCHI]) if (Math.hypot(X - c.x, Z - c.z) < 42 + (w + d) / 2) { const P = posa(X, Z, g * Math.PI / 180); for (let u = 2 - w / 2; u <= w / 2 - 2; u += 3) for (const v of [2 - d / 2, d / 2 - 2]) { const [x, , z] = P(u, 0, v), dx = x - c.x, dz = z - c.z; if (Math.abs(dx) < 42 && Math.abs(dz) < 42) c.vie.push([dx * co - dz * se, dx * se + dz * co, 2]) } } // anche un piazzale va bene
    this.quartiere.aggiungi(c); this.auto ??= []; this.auto.push(c)
  }

  /** Un corpo di fabbrica visto da lontano: muri col disegno dei piani, balconi, tetto, abbaini e camini. */
  corpo(Z, c, p) {
    const M = materiali(), { F, T } = Z, [cx, cz] = nelMondo(c, p.u, p.v), g0 = c.giro + p.g, u0 = p.colmo === 'u', a = u0 ? p.d : p.w, b = u0 ? p.w : p.d
    const P0 = posa(cx, cz, g0), P = posa(cx, cz, g0 + (u0 ? Math.PI / 2 : 0)), { y, basso } = c, h = y + p.n * p.hp, neve = p.neve ?? 1, legno = M[p.legnoScuro].c
    const lati = [[[-a / 2, b / 2], [a / 2, b / 2]], [[a / 2, b / 2], [a / 2, -b / 2]], [[a / 2, -b / 2], [-a / 2, -b / 2]], [[-a / 2, -b / 2], [-a / 2, b / 2]]]
    const vesti = (nome, finestre) => { // la riga del disegno e la tinta che la porta al colore giusto
      const m = M[nome], q = m.base.userData.tipo === 'legno' ? (m.vert || p.rustico ? (finestre && !p.rustico ? R.chiaro : R.assi) : m.c.r > 0.35 ? R.chiaro : R.legno) : m.base === M.pietra.base ? R.pietra : R.liscio
      return [q, q === R.liscio ? m.c : tara(m.c, q === R.chiaro ? 0xb98a58 : q === R.assi ? 0x6d5038 : q === R.legno ? 0x7a4f30 : 0x857f76)]
    }
    const righe = []; for (let k = 0; k < p.n; k++) {
      const { tipo, m } = piano(c, p, k), [q, t] = vesti(m, true), e = { arcate: R.arcate, vetrate: R.vetrata, garage: R.garage }[tipo]
      righe.push(p.rustico ? [q === R.liscio ? R.liscio : q, t] : e !== undefined ? [e, e === R.vetrata ? BIANCO : t] : q !== R.liscio ? [q, t] : [tipo === 'semi' || k === c.sotto ? R.terra : p.ante ? R.imposte : R.bianco, t])
    }
    for (const [i, [q, s]] of lati.entries()) {
      parete(F, P, q, s, Math.min(basso, y) - 0.8, y + 0.02, M[p.base].base === M.pietra.base ? R.pietra : R.liscio, col(M[p.base].c.getHex(), 0.9), M[p.base].c, 0.3 * i)
      righe.forEach(([r, t], k) => parete(F, P, q, s, y + k * p.hp, y + (k + 1) * p.hp, r, k ? t : scura(t, 0.85), k === p.n - 1 ? scura(t, 0.78) : t, (i % 2) * 0.25))
    }
    for (const [l, k, f, o] of balconiDi(c, p)) {
      const [L, sx, sz, sg] = LATI(p)[l], co = Math.cos(sg), se = Math.sin(sg), Q = (u, yy, v) => P0(sx + u * co + v * se, yy, sz - u * se + v * co), yb = y + k * p.hp, lu = Math.min(L - 0.3, L * f), m = o * L, B = p.sbalzo, v = B, ferro = p.ringhiera === 'ferro' || p.ringhiera === 'vetro'
      const x0 = m - lu / 2, x1 = m + lu / 2, v0 = 1 - (R.ringhiera + 1) / NR + 0.0012, v1 = 1 - R.ringhiera / NR - 0.0012, n = lu / 6.4, tono = ferro ? col(0x4a5058) : tara(M[p.ringhieraM].c, 0x8a5a36)
      scatola(T, Q, m, yb, B / 2, lu, 0.16, B, legno, true)
      F.quad(Q(x0, yb + 0.08, v), Q(x1, yb + 0.08, v), Q(x1, yb + 1.05, v), Q(x0, yb + 1.05, v), tono, tono, [0, v0], [n, v0], [n, v1], [0, v1])
      for (const s of [-1, 1]) scatola(T, Q, m + s * lu / 2, yb + 0.56, B / 2, 0.08, 0.98, B, ferro ? col(0x4a5058) : legno)
      scatola(T, Q, m, yb + 1.1, v, lu + 0.1, 0.08, 0.13, neve > 0.5 && !ferro ? col(0xeef3fb) : legno)
    }
    if (p.piatto) { const s = p.cornicione ?? 0.5; scatola(T, P, 0, h + 0.2, 0, a + 2 * s, 0.4, b + 2 * s, M[p.bordoM ?? 'antracite'].c); scatola(T, P, 0, h + 0.46, 0, a + 2 * s - 0.4, 0.18, b + 2 * s - 0.4, col(0xeef3fb)); if (p.pannelli) for (let v = -b / 2 + 2; v < b / 2 - 1; v += 2.6) scatola(T, P, 0, h + 0.9, v, a - 4, 0.5, 1.1, col(0x14203a)); return }
    const al = alzata(p), [tr, tt] = p.timpano ? vesti(p.timpano, al > 1.75) : p.legnoDa < p.n ? vesti(p.legno, true) : [R.liscio, M[p.muro].c], tetto = (M['scandole' + p.tetto] ?? M[p.tetto]).c.getHex()
    for (const l of [-1, 1]) {
      const v0 = 1 - (tr + 1) / NR, vm = 1 - tr / NR, n = Math.max(1, Math.round(a / 3.2)) / 4, e = scura(tt, 0.88)
      F.tri(P(-a / 2 * l, h, l * b / 2), P(a / 2 * l, h, l * b / 2), P(0, h + al, l * b / 2), e, e, e, [0, v0 + 0.001], [n, v0 + 0.001], [n / 2, vm - 0.001])
    }
    falde({ T, T2: Z.R }, P, a, b, h, al, tetto, p.sporto, neve > 0.95 ? 1 : neve * 0.92, p.sf, legno)
    if (p.abbaini) for (let k = 0; k < p.abbaini; k++) for (const l of p.abbainiLato ?? [-1, 1]) abbaino({ T, F, P }, P, a, h, al, l, (-0.5 + (k + 0.5) / p.abbaini) * b * 0.84, R.chiaro, tetto, neve)
    const n = p.camini ?? (p.primo ? Math.max(1, Math.min(3, Math.round(a * b / 260))) : 0)
    for (let k = 0; k < n; k++) { const u = (k % 2 ? 1 : -1) * a * (0.1 + 0.12 * caso(c.seme + p.u * 3, k)), v = (-0.5 + (k + 0.5) / n) * b * 0.72, yy = h + al * (1 - Math.abs(u) / (a / 2)); scatola(T, P, u, yy + 0.65, v, 0.72, 1.6, 0.72, col(k % 2 ? 0x9a948a : 0xe4dfd4)); scatola(T, P, u, yy + 1.6, v, 0.95, 0.2, 0.95, col(0xeef3fb)) }
  }

  /** La parrocchiale di Sant'Andrea da lontano (da vicino: chiesa.js): navata col tetto ripido, abside tonda, campanile bianco coi frontoni e la guglia rossa. */
  chiesa(x, z, giro) {
    const Z = this.zona(x, z), { F, T } = Z, da = [F.p.length, T.p.length], P = posa(x, z, giro), [basso, y] = this.appoggio(x, z, 24, 14, giro)
    const { x0, x1, l, h, al, r, cu, cv, lato, ht, punta, guglia } = PIANTA, muro = col(0xffffff), ardesia = col(0x565c64), rosso = col(0x8e3a28), bianco = col(0xf1ece0), chiaro = col(0xffffff, 0.86), m = lato / 2, ym = y + h + al
    for (const [p, q] of [[[x0, l / 2], [x1, l / 2]], [[x1, l / 2], [x1, -l / 2]], [[x1, -l / 2], [x0, -l / 2]], [[x0, -l / 2], [x0, l / 2]]]) { parete(F, P, p, q, basso - 0.8, y, R.pietra, chiaro); parete(F, P, p, q, y, y + h, R.chiesa, chiaro, muro) }
    for (const s of [-1, 1]) for (const [f0, f1, c] of [[0, 0.62, col(0xeef3fb)], [0.62, 1.06, ardesia]]) { const A = (f) => [ym - al * f + 0.15, s * f * l / 2], p = [P(x0 - 0.2, ...A(f1)), P(x1 + 0.35, ...A(f1)), P(x1 + 0.35, ...A(f0)), P(x0 - 0.2, ...A(f0))]; if (s < 0) p.reverse(); T.quad(...p, c) }
    for (const [u, s] of [[x1, 1], [x0, -1]]) T.tri(P(u, y + h, s * l / 2), P(u, y + h, -s * l / 2), P(u, ym, 0), bianco)
    for (let k = 0; k < 6; k++) {
      const A = Math.PI / 2 + k * Math.PI / 6, B = A + Math.PI / 6, a = [x0 + r * Math.cos(A), r * Math.sin(A)], b = [x0 + r * Math.cos(B), r * Math.sin(B)]
      parete(F, P, b, a, basso - 0.8, y, R.pietra, chiaro); parete(F, P, b, a, y, y + h - 0.9, R.chiesa, chiaro, muro, k * 0.25)
      T.tri(P(x0 + 1.09 * (a[0] - x0), y + h - 1.1, 1.09 * a[1]), P(x0, y + h + 3.2, 0), P(x0 + 1.09 * (b[0] - x0), y + h - 1.1, 1.09 * b[1]), ardesia)
    }
    scatola(T, P, x1 + 0.12, y + 1.5, 0, 0.2, 3, 2, col(0x5a3a22))
    const [tx, , tz] = P(cu, 0, cv), Q = posa(tx, tz, giro)
    scatola(T, Q, 0, (basso - 0.8 + y + ht) / 2, 0, lato, y + ht - basso + 0.8, lato, bianco)
    for (const yy of [y + 9.6, y + ht - 5.6, y + ht - 0.1]) scatola(T, Q, 0, yy, 0, lato + 0.2, 0.2, lato + 0.2, col(0xd8d0be), true)
    for (const [du, dv] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const buco = (s, yy, w2, hh) => scatola(T, Q, du * (m + 0.03) + dv * s, yy, dv * (m + 0.03) - du * s, du ? 0.05 : w2, hh, du ? w2 : 0.05, col(0x2a241c), true)
      buco(-0.68, y + ht - 3.2, 0.9, 2.8); buco(0.68, y + ht - 3.2, 0.9, 2.8); buco(0, y + 12.9, 0.55, 1.4)
      const e = m + 0.02, E = (s, yy, k = e) => Q(du * k + dv * s, yy, dv * k - du * s)
      T.tri(E(-m, y + ht), E(m, y + ht), E(0, y + ht + punta), bianco)
      T.quad(E(m + 0.2, y + ht - 0.3), E(m + 0.2, y + ht - 0.3, -0.2), E(0, y + ht + punta, 0), E(0, y + ht + punta), rosso); T.quad(E(0, y + ht + punta), E(0, y + ht + punta, 0), E(-m - 0.2, y + ht - 0.3, -0.2), E(-m - 0.2, y + ht - 0.3), rosso)
      for (let k = 0; k < 10; k++) { const A = k / 10 * 6.2832, B = (k + 1) / 10 * 6.2832, D = (a) => E(0.78 * Math.cos(a), y + ht + 0.95 + 0.78 * Math.sin(a), m + 0.05); T.tri(E(0, y + ht + 0.95, m + 0.05), D(A), D(B), col(0xf8f6ee)) }
    }
    for (let k = 0; k < 8; k++) {
      const A = (k - 0.5) / 8 * 6.2832, B = (k + 0.5) / 8 * 6.2832, rr = m * 1.02, yb = y + ht + 0.55, D = (a, f, yy) => Q(rr * f * Math.sin(a), yy, rr * f * Math.cos(a)), c = k % 2 ? rosso : col(0x9c4430)
      T.quad(D(A, 1, yb), D(B, 1, yb), D(B, 0.62, yb + guglia * 0.3), D(A, 0.62, yb + guglia * 0.3), c); T.tri(D(A, 0.62, yb + guglia * 0.3), D(B, 0.62, yb + guglia * 0.3), Q(0, yb + guglia, 0), c)
    }
    scatola(T, Q, 0, y + ht + guglia + 1.6, 0, 0.12, 2, 0.12, col(0xd9a825)); scatola(T, Q, 0, y + ht + guglia + 1.95, 0, 0.8, 0.12, 0.12, col(0xd9a825), true)
    // il camposanto col muretto e le croci (da vicino li rifà chiesa.js, con gli stessi posti)
    const qui = (a, b) => { const dx = a - x, dz = b - z, c = Math.cos(giro), s = Math.sin(giro); return [dx * c - dz * s, dx * s + dz * c] }, muretti = [], croci = []
    const giro2 = [[415, 392], [422, 432], [452, 447], [490, 442], [516, 408], [508, 386]].map((q) => mappa('e', ...q))
    for (let k = 0; k + 1 < giro2.length; k++) {
      const [ax, az] = giro2[k], [bx, bz] = giro2[k + 1], lu = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax), n = Math.ceil(lu / 3)
      // a tratti corti che seguono il terreno: intonaco, copertina scura e la neve sopra
      for (let i = 0; i < n; i++) {
        const l = lu / n, qx = (f) => ax + (bx - ax) * f, qz = (f) => az + (bz - az) * f, ya = this.suolo(qx(i / n), qz(i / n)), yb = this.suolo(qx((i + 1) / n), qz((i + 1) / n)), co = Math.cos(ang), se = Math.sin(ang), ox = qx(i / n), oz = qz(i / n); muretti.push([...qui(ox, oz), ya - y, yb - y, l, ang - giro, i === 0])
        const M = (u, y, v) => [ox + u * co + v * se, y + ya + (yb - ya) * u / l, oz - u * se + v * co]
        scatola(T, M, l / 2, 0.15, 0, l, 2.2, 0.42, col(0xe2dccd, 0.95)); scatola(T, M, l / 2, 1.32, 0, l, 0.14, 0.62, col(0x6a5648), true); scatola(T, M, l / 2, 1.48, 0, l, 0.18, 0.5, col(0xeef3fb), true)
      }
      this.occupa((ax + bx) / 2, (az + bz) / 2, lu / 2)
    }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const [a, b] = mappa('e', 434 + i * 12, 392 + j * 12), yy = this.suolo(a, b), M = posa(a, b, giro), c = col(caso(i, j) > 0.5 ? 0x2b2b2e : 0x8c877c)
      if (caso(i + 9, j) > 0.25) { croci.push([...qui(a, b), yy - y, caso(i, j) > 0.5]); scatola(T, M, 0, yy + 0.55, 0, 0.1, 1.1, 0.1, c); scatola(T, M, 0, yy + 0.82, 0, 0.55, 0.1, 0.1, c, true) }
    }
    const fette = [{ M: F, da: da[0], a: F.p.length }, { M: T, da: da[1], a: T.p.length }]
    this.quartiere.aggiungi({ x, z, y, w: 24, d: 18, giro, nascondi: (si) => { for (const q of fette) spegni(q, si) } }, 'chiesa', { giu: y - basso + 1.2, muretti, croci })
    this.ingombra(...(([a, , b]) => [a, b])(P((x0 - r + x1) / 2, 0, 0)), x1 - x0 + r, l, giro); this.ingombra(tx, tz, lato, lato, giro)
    const nome = this.mondo.scritta('Racines di Dentro'); nome.position.set(x, y + 49, z); nome.scale.set(24, 4.5, 1); this.gruppo.add(nome)
  }

  /** La fermata del bus vista da lontano (da vicino: fermata.js). */
  fermata(x, z, giro) {
    const Z = this.zona(x, z), { T } = Z, da = [T.p.length, Z.R.p.length], P = posa(x, z, giro), { w, d, muro: X, h } = FERMATA, y = this.suolo(...(([a, , b]) => [a, b])(P(0, 0, d / 2 + 0.4))) + 0.1, panna = col(0xf0eadc), a = -w / 2
    scatola(T, P, (a + X) / 2, y + h / 2 - 0.5, 0, X - a, h + 1, d, panna); scatola(T, P, (X + w / 2) / 2, y + h / 2 - 0.5, -d / 2 + 0.12, w / 2 - X, h + 1, 0.24, panna)
    scatola(T, P, (X + w / 2) / 2, y - 0.4, 0, w / 2 - X, 0.9, d, col(0xa9a8a4)); for (const v of [-d / 2 + 0.3, d / 2 - 0.14]) scatola(T, P, w / 2 - 0.12, y + h / 2, v, 0.2, h, 0.2, col(0x5a4030))
    for (const u of [-1.35, 0.1]) scatola(T, P, (a + X) / 2 + u, y + 1.05, d / 2, 0.95, 2.05, 0.06, col(0x7a5030))
    for (const q of tettoFermata(0.34)) T.quad(...q.map(([u, v, k]) => P(u, y + v, k)), col(0xeef3fb))
    scatola(T, P, 0, y + h + 0.2, 0, w + 1.9, 0.3, d + 1.9, col(0x4a3626))
    const fette = [{ M: T, da: da[0], a: T.p.length }]
    this.quartiere.aggiungi({ x, z, y, w: w + 2, d: d + 2, giro, nascondi: (si) => { for (const q of fette) spegni(q, si) } }, 'fermata')
    const [cx, , cz] = P((a + X) / 2, 0, 0), [mx, , mz] = P((X + w / 2) / 2, 0, -d / 2 + 0.2); this.ingombra(cx, cz, X - a, d, giro); this.ingombra(mx, mz, w / 2 - X, 0.6, giro)
  }
  /** Le otto bandiere sul bordo della terrazza, dove finisce la pista: il filo è quello vero, qualche metro più vicino alla stazione: nel gioco la pista finisce prima. */
  bandiere() {
    const quota = this.suolo(284, -1300), stoffe = []
    for (let k = 0; k < 8; k++) {
      let x = 285.5 + k * 2.4, z = -1308; for (let n = 0; n < 40 && this.suolo(x, z) < quota - 0.75 && this.margine(x, z + 0.8) < -1; n++) z += 0.4
      if (this.suolo(x, z) < quota - 2.2) continue
      const { T } = this.zona(x, z), y = this.suolo(x, z), P = posa(x, z, -0.42), ferro = col(0xb9bec4)
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, p = (t, h, r) => P(r * Math.sin(t), y + h, r * Math.cos(t)); T.quad(p(a, -0.6, 0.06), p(b, -0.6, 0.06), p(b, 8.3, 0.035), p(a, 8.3, 0.035), ferro) }
      scatola(T, P, 0, y + 8.36, 0, 0.12, 0.12, 0.12, col(0xd9a825)); scatola(T, P, 0.66, y + 8.06, 0, 1.3, 0.04, 0.04, ferro)
      stoffe.push({ p: P(0.07, y + 8.02, 0), w: 1.25, h: 3.5, d: NAZIONI[k], giro: P.giro ?? -0.42, braccio: true })
      this.occupa(x, z, 3); this.mondo.contatti?.aggiungi([[x, z, 0.09]])
    }
    if (stoffe.length) this.gruppo.add(drappi(stoffe))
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
    for (const [x, z, w, d, g] of PIAZZE) { const P = posa(x, z, g * Math.PI / 180); for (let u = -w / 2 + 1; u <= w / 2 - 1; u += 2) for (let v = -d / 2 + 1; v <= d / 2 - 1; v += 2) { const [a, , b] = P(u, 0, v); this.asfalto.add(Math.floor(a / 4) * 8192 + Math.floor(b / 4)) } }
    // dove i vialetti e i garage arrivano alla strada la neve spalata ai cigli si apre: chi abita lì ci passa
    const varchi = []; const lontana = (c) => c.vie.reduce((m, [a, b]) => Math.min(m, Math.hypot(a, b)), 99), battuti = []
    for (const c of this.auto) c.sosta = sosta(c)
    for (const c of [...this.auto].sort((a, b) => lontana(a) - lontana(b))) { // chi sta più in là si allaccia al vialetto del vicino, invece di spalarne uno accanto
      for (const [x, z] of battuti) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) < 42 && Math.abs(dz) < 42) { const co = Math.cos(c.giro), se = Math.sin(c.giro); c.vie.push([dx * co - dz * se, dx * se + dz * co, 0.3]) } }
      c.uscio = uscio(c); const V = c.uscio.via ?? []; for (let i = 1; i < V.length; i++) { const n = Math.ceil(Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1]) / 1.5); for (let k = 0; k < n; k++) battuti.push(nelMondo(c, V[i - 1][0] + (V[i][0] - V[i - 1][0]) * k / n, V[i - 1][1] + (V[i][1] - V[i - 1][1]) * k / n)) }
      for (const [P, r] of [[c.uscio.via, Math.max(2.1, c.uscio.largo / 2 + 1)], [c.sosta?.P, 2.6]]) if (P) varchi.push([...nelMondo(c, ...P.at(-1)), r]) }
    const passo = (x, z) => varchi.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)
    const piedi = [], paline = [], campate = [], vetta = (x, z, y) => { piedi.push([x, z, 0.06]); const { T } = this.zona(x, z), P = posa(x, z, 0); paline.push([x, y, z]); scatola(T, P, 0, y + 0.7, 0, 0.055, 1.4, 0.055, col(0xd9601f)); scatola(T, P, 0, y + 1.5, 0, 0.057, 0.2, 0.057, col(0x17181a), true) }
    const steccato = ([ax, az], [bx, bz]) => { // due stanghe e il paletto, come quelli dei prati di Racines
      const L = Math.hypot(bx - ax, bz - az), g = Math.atan2(-(bz - az), bx - ax), { T } = this.zona(ax, az)
      const ya = this.suolo(ax, az), yb = this.suolo(bx, bz), c = Math.cos(g), sn = Math.sin(g)
      piedi.push([ax, az, 0.07]); campate.push([ax, ya, az, bx, yb, bz]); scatola(T, posa(ax, az, g), 0, ya + 0.5, 0, 0.095, 1.05, 0.095, col(0x7a6a57)) // da vicino ci pensa steccati-paese.js
      for (const h of STANGHE) { const P = (u, y, v) => [ax + u * c + v * sn, y + h + ya + (yb - ya) * (u / L), az - u * sn + v * c]; scatola(T, P, L / 2, 0, LATO + 0.012, L, 0.05, 0.034, col(0x8a7760), true) }
    }
    this.scarpate = []; const vie = []
    const cigli = []; this.cigli = cigli
    strade(tracciati(), {
      grumo: (a, b) => cigli.push([a, b]),
      profilo: (v) => { if (vie.push(v) === 1) this.mondo.varco = rampa(v, v.largo / 2) }, pulito: (x, z) => [...PIAZZE, ...PARCHI].some(([a, b, w, d, g]) => { const r = g * Math.PI / 180, dx = x - a, dz = z - b; return Math.abs(dx * Math.cos(r) - dz * Math.sin(r)) < w / 2 + 2.4 && Math.abs(dx * Math.sin(r) + dz * Math.cos(r)) < d / 2 + 2.4 }),
      fianco: (id, x, s, z) => (id === 0 ? fianco(x, s) : Math.hypot(x - 243, z + 1346) < 10 ? 'aperto' : null), varco: passo, // il marciapiede e il varco del ponte sono sulla strada della valle
      passa: (...a) => this.mondo.passaStrada(...a), scarpata: (l) => this.scarpate.push(l),
      suolo: (x, z) => this.suolo(x, z), grezza: (x, z) => this.mondo.grezza(x, z), margine: (x, z) => this.margine(x, z),
      zona: (x, z) => this.zona(x, z), occupa: (x, z, r) => this.occupa(x, z, r), casa: (x, z) => !!this.urto(x, z), piazza: (x, z) => inPiazza(x, z, 0), palo: vetta, steccato,
    })
    this.mondo.varco.stendi(this.zona(245, -1366).A, (x, z) => this.suolo(x, z))
    this.vieStese = vie; this.parchi = PARCHI; this.spiazzi = [...PIAZZE, ...PARCHI] // per chi va a piedi: gente-paese.js
    this.traffico = new Traffico(vie, (x, z, y) => (inPiazza(x, z, 0) ? this.suolo(x, z) + 0.12 : y))
    // sparo, botto o panico lì vicino: chi guida scappa. Chi è bloccato da chi sta in mezzo suona, più piano se è lontano
    const T = this.traffico; vivo.su('sparo', (e) => T.spavento(e.x, e.z, 130)); vivo.su('botto', (e) => T.spavento(e.x, e.z, 170)); vivo.su('paura', (e) => T.spavento(e.x, e.z, Math.min(90, e.r ?? 60)))
    T.suona = (c) => { const s = this.mondo.festa?.audio, d = Math.hypot(c.x - T.px[0], c.z - T.px[1]), v = 0.1 / (1 + (d / 14) ** 2), k = 0.9 + 0.22 * (c.seme % 5) / 5; if (v > 0.004) for (const f of [392, 494]) s?.nota?.(f * k, c.bus ? 0.55 : 0.32, v); vivo.manda('clacson', { x: c.x, z: c.z }) }
    for (const { che, dato, ...c } of pezzi(vie[0], vie[0].largo / 2, (x, z) => this.suolo(x, z))) this.quartiere.aggiungi(c, che, dato)
    { // i lampioni delle altre vie, solo dove ci sono case; `muro` tiene mezzo metro dagli edifici
      const case_ = [...this.quartiere.isolati.values()].flatMap((q) => q.case.filter((c) => c.che === 'casa').map((c) => c.c))
      this.lampioni = lampioni(vie, case_, (x, z) => this.suolo(x, z), (x, z) => !this.muro(x, z) && !this.spiazzi.some(([a, b, w, d]) => Math.hypot(x - a, z - b) < Math.max(w, d) / 2 + 1))
      for (const { che, dato, ...c } of this.lampioni) { this.quartiere.aggiungi(c, che, dato); piedi.push([c.x, c.z, 0.09]) }
    }
    this.gruppo.add(segniATerra(vie[0], vie[0].largo / 2, (x, z) => this.suolo(x, z), { x: 262.2, verso: -1 }))
    this.steccati = new SteccatiPaese(this.gruppo, campate, paline)
    this.mondo.contatti?.aggiungi(piedi) // conca e ombra al piede di paline e steccati
  }
  /** Una chiazza senza neve (erba d'inverno, ghiaia, asfalto pulito), sfumata nel bianco intorno. */
  chiazza(B, x, z, rx, rz, giro, hex, seme, forma = 1) {
    if (Math.abs(this.suolo(x + rx, z) - this.suolo(x - rx, z)) > rx * 0.7 || Math.abs(this.suolo(x, z + rz) - this.suolo(x, z - rz)) > rz * 0.7) return // sui pendii ripidi la neve resta
    const P = posa(x, z, giro), spicchi = 22, anelli = [0, 0.35, 0.62, 0.82, 1], tinta = new THREE.Color(hex)
    const nodo = (a, i) => {
      const t = (a % spicchi) / spicchi * Math.PI * 2, mosso = 1 + 0.34 * (caso(a % spicchi, seme) - 0.5) + 0.16 * Math.sin(t * 3 + seme), r = anelli[i] * (i ? mosso : 1)
      const co = Math.cos(t), se = Math.sin(t), [px, , pz] = P(Math.sign(co) * Math.abs(co) ** forma * rx * r, 0, Math.sign(se) * Math.abs(se) ** forma * rz * r), k = 0.93 + 0.14 * caso(px * 0.7, pz * 0.7)
      return { p: [px, this.suolo(px, pz) + 0.09, pz], c: [tinta.r * k, tinta.g * k, tinta.b * k, i === 4 ? 0 : (i === 3 ? 0.34 : 0.72) * (0.55 + 0.6 * caso(a % spicchi + i * 7, seme + 3))] } // spruzzata di neve, mai un buco scuro
    }
    for (let a = 0; a < spicchi; a++) for (let i = 0; i + 1 < anelli.length; i++) {
      const q = [nodo(a, i), nodo(a, i + 1), nodo(a + 1, i + 1), nodo(a + 1, i)]
      if (this.margine(q[1].p[0], q[1].p[2]) > -3) continue
      for (const j of i ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]) { B.p.push(...q[j].p); B.c.push(...q[j].c) }
    }
  }
  /** Quanto si è lontani dal ciglio della strada più vicina (meno di zero: ci si è sopra) e a che quota sta lì l'asfalto. */
  sede(a, b) {
    if (!this.tratte) { this.tratte = new Map(); for (const v of this.vieStese ?? []) for (let k = 0; k < v.p.length - 1; k++) { if (!v.ok[k] && !v.ok[k + 1]) continue; const i0 = Math.floor(v.p[k][0] / 16) * 8192 + Math.floor(v.p[k][1] / 16); let c = this.tratte.get(i0); if (!c) this.tratte.set(i0, (c = [])); c.push([v, k]) } }
    let m = [99, 0]; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [v, k] of this.tratte.get((Math.floor(a / 16) + i) * 8192 + Math.floor(b / 16) + j) ?? []) { const [x, z] = v.p[k], X = v.p[k + 1][0] - x, Z = v.p[k + 1][1] - z, t = Math.max(0, Math.min(1, ((a - x) * X + (b - z) * Z) / (X * X + Z * Z || 1))), d = Math.hypot(a - x - X * t, b - z - Z * t) - v.largo / 2; if (d < m[0]) m = [d, v.y[k] + (v.y[k + 1] - v.y[k]) * t] }
    return m
  }
  /** Qui può stare un albero vero (`src/alberi-paese.js`)? A ridosso della strada sì, sull'asfalto, contro un muro, in un parcheggio o nell'acqua no. */
  perPiante(x, z, r = 2.4) {
    if (this.sede(x, z)[0] < r || VIOTTOLO.some(([a, b]) => Math.hypot(x - a, z - b) < 3.4 + r)) return false
    for (const e of this.edifici) { const dx = x - e.x, dz = z - e.z; if (Math.abs(dx * e.c - dz * e.s) < e.w + r + 0.8 && Math.abs(dx * e.s + dz * e.c) < e.d + r + 0.8) return false }
    for (const [a, b, w, d, g] of PARCHI) { const t = g * Math.PI / 180, dx = x - a, dz = z - b, c = Math.cos(t), s = Math.sin(t); if (Math.abs(dx * c - dz * s) < w / 2 + r && Math.abs(dx * s + dz * c) < d / 2 + r) return false }
    this.rii ??= (this.mondo.paesaggio?.D?.J?.torrenti ?? []).flatMap((q) => q.slice(1).map((b, i) => [q[i], b])).filter(([a]) => inPaese(a[0], a[1]))
    return this.rii.every(([[a, b, w], [c, d]]) => { const X = c - a, Z = d - b, t = Math.max(0, Math.min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1))); return Math.hypot(x - a - X * t, z - b - Z * t) > w * 0.45 + r * 0.5 })
  }
  /** Una macchina in (a, b) girata di G sta tutta fuori dalla strada, marciapiede compreso? */
  fuoriStrada(a, b, G, o = 1.5) { const P = posa(a, b, G); return [[-0.95, -2.35], [0.95, -2.35], [0.95, 2.35], [-0.95, 2.35], [0.95, 0], [-0.95, 0]].every(([u, l]) => { const [i, , j] = P(u, 0, l); return this.sede(i, j)[0] > o }) }
  /** Un parcheggio d'inverno: asfalto e neve pressata che sfumano nel prato, il mucchio dello spazzaneve attorno, le macchine sul pendio che c'è. */
  parcheggio(S, x, z, w, d, g, pieno, pulito = false) {
    const giro = g * Math.PI / 180, P = posa(x, z, giro), W = w + 3, D = d + 3, nu = Math.ceil(W / 1.25), nv = Math.ceil(D / 1.25), seme = x * 0.13 + z * 0.07, asf = new THREE.Color(pulito ? 0x9b9b9a : 0x85878a), neve = new THREE.Color(0xc4cad3)
    const onda = (u, v) => 0.5 + 0.25 * Math.sin(u * 0.9 + seme) * Math.sin(v * 1.3 + u * 0.21) + 0.25 * Math.sin(u * 0.37 - v * 0.6 + seme * 3)
    const capo = (a, b) => Math.min(99, ...this.mondo.impianti.flatMap((i) => [i.valle, i.monte]).map((q) => Math.hypot(a - q[0], b - q[1]))) // davanti alle stazioni degli impianti niente asfalto, mucchi e macchine
    const nodo = (i, j) => {
      const u = -W / 2 + W * i / nu, v = -D / 2 + D * j / nv, [a, , b] = P(u, 0, v), orlo = Math.min(W / 2 - Math.abs(u), D / 2 - Math.abs(v)) - 1.1 * onda(u * 1.7, v * 1.7), ripido = Math.max(Math.abs(this.suolo(a + 1.2, b) - this.suolo(a - 1.2, b)), Math.abs(this.suolo(a, b + 1.2) - this.suolo(a, b - 1.2))) / 2.4, al = Math.min(1, Math.max(0, orlo / (pulito ? 2.4 : 1.6))) * Math.min(1, Math.max(0, (0.42 - ripido) / 0.2)) * Math.min(1, Math.max(0, (capo(a, b) - 8 - 1.5 * onda(u * 1.3, v * 1.3)) / 2)) // sulla scarpata l'asfalto sfuma nella neve
      const t = Math.min(1, Math.max(0, 1.5 * onda(u, v) - (pulito ? 0.95 : 0.45) + 0.5 * (caso(i + j * 91, seme) - 0.5) + (Math.abs(Math.abs(v) - (d > 13 ? d / 2 - 2.6 : 0)) < 2.2 ? 0.28 : -0.12)))
      return { p: [a, this.suolo(a, b) + POSATO, b], c: [asf.r + (neve.r - asf.r) * t, asf.g + (neve.g - asf.g) * t, asf.b + (neve.b - asf.b) * t, al * 0.96] }
    }
    const N = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => nodo(i, j)))
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [N[j][i], N[j + 1][i], N[j + 1][i + 1], N[j][i + 1]]; if (this.margine(q[0].p[0], q[0].p[2]) > -4 || Math.max(...q.map((n) => n.p[1])) - Math.min(...q.map((n) => n.p[1])) > 1.4) continue; if (!(i % 4) && !(j % 4)) this.occupa(q[0].p[0], q[0].p[2], 5); for (const k of [0, 1, 2, 0, 2, 3]) { S.p.push(...q[k].p); S.c.push(...q[k].c) } }
    // il mucchio dello spazzaneve, dove non passa la strada
    const { A } = this.zona(x, z), strada = (a, b) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (this.asfalto.has((Math.floor(a / 4) + i) * 8192 + Math.floor(b / 4) + j)) return true; return false }, bianca = new THREE.Color(0xf1f5fc)
    for (const [ax, az, bx, bz] of [[-w / 2, -d / 2, w / 2, -d / 2], [w / 2, -d / 2, w / 2, d / 2], [w / 2, d / 2, -w / 2, d / 2], [-w / 2, d / 2, -w / 2, -d / 2]]) {
      const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.3), ux = (bx - ax) / L, uz = (bz - az) / L, no = Array.from({ length: n + 1 }, (_, k) => { const [a, , b] = P(ax + ux * k / n * L, 0, az + uz * k / n * L); return k === 0 || k === n || pulito || strada(a, b) || capo(a, b) < 13 || this.margine(a, b) > -5 || Math.abs(this.suolo(a + 1.5, b) - this.suolo(a - 1.5, b)) + Math.abs(this.suolo(a, b + 1.5) - this.suolo(a, b - 1.5)) > 1.3 }); let prima = null
      for (let k = 0; k <= n; k++) {
        const s = k / n * L, [ca, , cb] = P(ax + ux * s, 0, az + uz * s); const fuori = Math.min(...no.map((v, i) => (v ? Math.abs(i - k) : 99))); if (no[k] && k && k < n && no[k - 1] && no[k + 1]) { prima = null; continue } // alle bocche il mucchio cala fino a terra
        const alto = (0.28 + 0.75 * onda(s * 0.8, seme) * (0.6 + 0.6 * caso(k, seme))) * Math.min(1, fuori / 3)
        const ids = [[-0.35, -0.1], [0.15, 0.55], [0.6, 1], [1.15, 0.8], [1.8, 0.25], [2.6, -0.3]].map(([o, f], i) => { const [a, , b] = P(ax + ux * s + uz * o, 0, az + uz * s - ux * o); return A.punto(a, this.suolo(a, b) + (f > 0 ? alto * f - 0.12 * (1 - Math.min(1, fuori / 2)) : f), b, 0.785 + 0.03 * i, s / 6, bianca) })
        if (prima) for (let i = 0; i < 5; i++) A.faccia(prima[i], prima[i + 1], ids[i + 1], ids[i]); prima = ids
      }
    }
    const file = d > 13 ? [-d / 2 + 2.6, d / 2 - 2.6] : [0], posti = [], su = new THREE.Vector3(), av = new THREE.Vector3(), lato = new THREE.Vector3()
    for (const [f, v] of file.entries()) for (let u = -w / 2 + 1.6; u < w / 2 - 1.2; u += 2.75) {
      const s = caso(u * 3.1 + x, f * 7 + z); if (s > pieno) continue
      const versi = d > 13 ? Array.from({ length: 12 }, (_, k) => -Math.sign(v) * k * 0.6) : Array.from({ length: 13 }, (_, k) => (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5) // se la fila tocca la strada, la macchina arretra finché non è fuori; se non ci riesce, non c'è
      const dv = versi.find((q) => { if (Math.abs(v + q) > d / 2 - 2.2) return false; const [a, , b] = P(u, 0, v + q); return this.fuoriStrada(a, b, giro) && !posti.some((o) => Math.abs(o.u - u) < 2.5 && Math.abs(o.v - v - q) < 5.1) }); if (dv === undefined) continue
      const [a, , b] = P(u, 0, v + dv); if (this.margine(a, b) > -4 || capo(a, b) < 12) continue
      const G = giro + (caso(s * 91) > 0.5 ? Math.PI : 0) + (caso(s * 37) - 0.5) * 0.1, m = this.ferma(a, b, G, s); if (m) posti.push({ m, seme: s * 997, u, v: v + dv })
    }
    this.macchine.aggiungi(posti)
  }
  /** La matrice di una macchina ferma in (a, b) girata di G, sdraiata sul terreno; null su un pendio o contro un rifugio. */
  ferma(a, b, G, s, su_ = 0.1) {
    const Q = posa(a, b, G), h = (p, q) => { const [i, , j] = Q(p, 0, q); return this.suolo(i, j) }, ff = h(0, 1.4), rr = h(0, -1.4), dd = h(0.8, 0), ss = h(-0.8, 0), su = new THREE.Vector3(), av = new THREE.Vector3(), lato = new THREE.Vector3()
    if (Math.abs(ff - rr) > 0.5 || Math.abs(dd - ss) > 0.3 || this.mondo.M.rifugi.some((r) => Math.hypot(a - r.p[0], b - r.p[1]) < 15)) return null
    av.set(Math.sin(G) * 2.8, ff - rr, Math.cos(G) * 2.8).normalize(); lato.set(Math.cos(G) * 1.6, dd - ss, -Math.sin(G) * 1.6).normalize(); su.crossVectors(av, lato).normalize(); lato.crossVectors(su, av)
    return new THREE.Matrix4().makeBasis(lato, su, av).scale(new THREE.Vector3(1, 1, 1).multiplyScalar(0.94 + 0.06 * caso(s, 4))).setPosition(a, (ff + rr) / 2 + su_ + Math.max(0, ...[[-0.75, -1.35], [0.75, -1.35], [0.75, 1.35], [-0.75, 1.35]].map(([p, q]) => h(p, q) - (ff + rr) / 2 - (dd - ss) / 1.6 * p - (ff - rr) / 2.8 * q)) * 0.8, b) // si alza quanto basta perché nessuna ruota affondi
  }
  /** Dove ogni casa tiene la macchina (`sosta`, che serve anche ai solchi del vialetto) e le macchine davanti ai garage. */
  sottoCasa() {
    for (const c of this.auto) {
      const q = c.sosta; if (!q?.auto) continue; const via = () => { if (!c.parti[0].rimessa) c.sosta = null } // senza garage e senza macchina, niente solchi
      const [a, b] = nelMondo(c, q.u, q.v), G = c.giro + q.g, P = posa(a, b, G); if ([[-1.1, -2.2], [1.1, -2.2], [1.1, 2.4], [-1.1, 2.4], [0, 0]].some(([u, v]) => { const [i, , j] = P(u, 0, v); return this.margine(i, j) > -4 || this.asfalto.has(Math.floor(i / 4) * 8192 + Math.floor(j / 4)) || c.parti.some((p) => { const k = Math.cos(p.g), s = Math.sin(p.g), [U, V] = [(i - c.x) * Math.cos(c.giro) - (j - c.z) * Math.sin(c.giro) - p.u, (i - c.x) * Math.sin(c.giro) + (j - c.z) * Math.cos(c.giro) - p.v]; return Math.abs(U * k - V * s) < p.w / 2 + 0.2 && Math.abs(U * s + V * k) < p.d / 2 + 0.2 }) }) || this.urto(a, b)) { via(); continue }
      const m = this.ferma(a, b, G, c.seme * 0.13, 0.0); if (!m) { via(); continue }
      this.macchine.aggiungi([{ m, seme: c.seme }])
    }
    delete this.auto
  }
}
