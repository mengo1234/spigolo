// Come si tiene ogni cosa. Per ciascuna: dove sta nella mano destra (origine nel pugno: y verso il pollice, −z verso le nocche, +x il dorso; il palmo
// guarda −x) e che forma ha per le dita. La fila di gradi la trova chiudi() di src/mani.js la prima volta che serve, e resta in tasca.
//   presa('bombardino', 'nuda')  → { P, posto: Matrix4 della cosa nella mano, inversa }      per la sinistra: specchia(posto)
import * as THREE from 'three'
import { chiudi, pronte } from './mani.js'

// ───────── Forme, nel sistema della cosa (metri)
const mn = Math.min, mx = Math.max, hy = Math.hypot
/** Solido tornito: profilo [[r, y], …] dal basso in alto. */
const tornito = (T) => (x, y, z) => { const r = hy(x, z); let R = T[0][0], i = 0; if (y >= T.at(-1)[1]) R = T.at(-1)[0]; else if (y > T[0][1]) { while (T[i + 1][1] < y) i++; R = T[i][0] + (T[i + 1][0] - T[i][0]) * (y - T[i][1]) / (T[i + 1][1] - T[i][1]) } const a = r - R, b = mx(T[0][1] - y, y - T.at(-1)[1]); return a > 0 && b > 0 ? hy(a, b) : mx(a, b) }
const asta = (a, b, r) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return (x, y, z) => { const t = mn(1, mx(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l)); return hy(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - r } }
const cassa = (c, h, r = 0.002) => (x, y, z) => { const p = Math.abs(x - c[0]) - h[0] + r, q = Math.abs(y - c[1]) - h[1] + r, s = Math.abs(z - c[2]) - h[2] + r; return hy(mx(p, 0), mx(q, 0), mx(s, 0)) + mn(0, mx(p, q, s)) - r }
const palla = (r) => (x, y, z) => hy(x, y, z) - r, uovo = (c, a, b, d) => (x, y, z) => { const p = (x - c[0]) / a, q = (y - c[1]) / b, s = (z - c[2]) / d, k = hy(p, q, s), g = hy(p / a, q / b, s / d) || 1; return k < 0.05 ? -mn(a, b, d) : k * (k - 1) / g }
const insieme = (...L) => (x, y, z) => { let m = 1; for (const f of L) m = mn(m, f(x, y, z)); return m }
/** Il manico di cibi.js: gli stessi cinque punti. */
const manico = (x0, y0, y1, s, g) => { const c = new THREE.CatmullRomCurve3([[x0 - 0.004, y0], [x0 + s * 0.7, y0 + (y1 - y0) * 0.02], [x0 + s, y0 + (y1 - y0) * 0.36], [x0 + s * 0.86, y0 + (y1 - y0) * 0.74], [x0 - 0.004, y1]].map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(14); return insieme(...c.slice(1).map((b, i) => asta(c[i].toArray(), b.toArray(), g))) }
const BOMBARDINO = [[0.027, 0.002], [0.0318, 0.012], [0.0335, 0.06], [0.0356, 0.1235]], TAZZA = [[0.029, 0.002], [0.0355, 0.011], [0.0372, 0.045], [0.0392, 0.0905]], TE = [[0.026, 0.001], [0.0305, 0.01], [0.032, 0.05], [0.0344, 0.102]], CIOCCOLATA = [[0.02, 0.0085], [0.024, 0.014], [0.034, 0.025], [0.0425, 0.044], [0.0465, 0.071]]
const CALICE = [[0.0215, 0.001], [0.0045, 0.006], [0.0035, 0.03], [0.0085, 0.0525], [0.017, 0.062], [0.0222, 0.079], [0.0212, 0.098], [0.02, 0.1165]]
const POSATA = asta([0, 0.003, -0.085], [0, 0, 0.045], 0.0036)

/** forma, posto [x, y, z] e giro [rx, ry, rz] (o assi: dove finiscono x, y, z) della cosa nella mano destra, e le voci di chiudi(). */
export const PRESE = {
  bastone: { forma: tornito([[0.0165, -0.077], [0.0138, -0.058], [0.0162, -0.042], [0.0143, -0.027], [0.017, -0.011], [0.0152, 0.004], [0.0176, 0.021], [0.0163, 0.041], [0.0186, 0.06], [0.0222, 0.074], [0.0213, 0.085]]), posto: [-0.0055, -0.006, 0] },
  grilletto: { forma: asta([0, -0.09, 0.012], [0, 0.03, -0.004], 0.0165), posto: [-0.0055, 0, 0], dita: [0, 1, 1, 1], riposo: [38, 34, 18] },
  guardia: { forma: asta([0, -0.09, 0.012], [0, 0.03, -0.004], 0.0165), posto: [-0.0055, 0, 0], dita: [0, 1, 1, 1], riposo: [6, 7, 5] }, // l'indice steso lungo il castello: fuori dal grilletto finché non si mira
  tira: { forma: asta([0, -0.09, 0.012], [0, 0.03, -0.004], 0.0165), posto: [-0.0055, 0, 0], dita: [0, 1, 1, 1], riposo: [46, 52, 28] },
  cartuccia: { forma: asta([0, -0.033, 0], [0, 0.033, 0], 0.0104), posto: [-0.012, 0.03, -0.014], dita: [1, 1, 0, 0], riposo: [70, 88, 46] }, // sporge oltre l'indice, col pollice dietro
  caricatore: { forma: asta([0, -0.06, 0], [0, 0.06, 0], 0.0165), posto: [-0.0075, 0, -0.004] },
  carrello: { forma: asta([0, -0.05, 0], [0, 0.05, 0], 0.0185), posto: [-0.0135, 0, -0.012] },
  pomello: { forma: asta([0, -0.02, 0], [0, 0.02, 0], 0.0105), posto: [-0.012, 0.022, -0.014], dita: [1, 1, 0, 0], riposo: [70, 88, 46] },
  bombardino: { forma: insieme(tornito(BOMBARDINO), manico(0.033, 0.022, 0.1, 0.037, 0.0054)), posto: [-0.068, -0.061, -0.004], dita: [1, 1, 1, 0], riposo: [78, 92, 50], gancio: true, pollice: [-0.02, 0.044, -0.022] },
  birra: { forma: insieme(tornito([[0.0365, 0], [0.0417, 0.004], [0.0412, 0.07], [0.0405, 0.14]]), manico(0.0385, 0.0215, 0.12, 0.036, 0.0063)), posto: [-0.0735, -0.061, -0.004], dita: [1, 1, 1, 0], riposo: [78, 92, 50], gancio: true, pollice: [-0.02, 0.044, -0.022] },
  brule: { forma: insieme(tornito(TAZZA), manico(0.037, 0.013, 0.082, 0.037, 0.0062)), posto: [-0.072, -0.036, -0.004], dita: [1, 1, 0, 0], riposo: [80, 94, 52], gancio: true, pollice: [-0.022, 0.05, -0.018] },
  te: { forma: insieme(tornito(TE), manico(0.0315, 0.018, 0.088, 0.036, 0.0046)), posto: [-0.066, -0.044, -0.004], dita: [1, 1, 0, 0], riposo: [80, 94, 52], gancio: true, pollice: [-0.02, 0.05, -0.02] },
  cioccolata: { forma: insieme(tornito(CIOCCOLATA), manico(0.041, 0.022, 0.063, 0.028, 0.0042)), posto: [-0.074, -0.024, -0.012], dita: [1, 0, 0, 0], riposo: [80, 94, 52] },
  grappa: { forma: tornito(CALICE), posto: [-0.047, -0.062, -0.046], dita: [1, 1, 0, 0], riposo: [62, 78, 40] },
  corpoTazza: { forma: tornito(TAZZA), posto: [-0.0275, -0.046, -0.022] },
  bicchiere: { forma: tornito(BOMBARDINO), posto: [-0.0225, -0.062, -0.02] },
  bottiglia: { forma: tornito([[0.039, 0], [0.039, 0.14], [0.036, 0.165], [0.017, 0.205], [0.0125, 0.23], [0.0125, 0.292]]), posto: [-0.027, -0.09, -0.02] },
  bricco: { forma: insieme(asta([0.106, 0.075, 0], [0.105, 0.14, 0], 0.0085), tornito([[0.062, 0.002], [0.07, 0.01], [0.068, 0.09], [0.05, 0.15], [0.05, 0.185]])), posto: [-0.1145, -0.112, -0.006], riposo: [78, 92, 50], gancio: true, pollice: [-0.022, 0.046, -0.018] },
  sughero: { forma: tornito([[0.0095, 0], [0.0108, 0.004], [0.0105, 0.02]]), posto: [-0.05, -0.01, -0.052], dita: [1, 1, 0, 0], riposo: [58, 72, 38] },
  collo: { forma: asta([0, 0, 0], [0, 0.09, 0], 0.0145), posto: [-0.004, -0.04, 0] },
  posata: { forma: POSATA, posto: [-0.034, 0.018, -0.03], giro: [0.32, -2.5, 0], dita: [1, 1, 0, 0], riposo: [58, 78, 42] },
  coltello: { forma: asta([0, 0, -0.06], [0, 0, 0.05], 0.0085), posto: [-0.002, 0.002, -0.004], giro: [-1.25, 0, 0] },
  panino: { forma: uovo([0, 0.036, 0], 0.066, 0.036, 0.0435), posto: [-0.066, 0.022, -0.012], assi: [[0, -1, 0], [0.78, 0, -0.625], [0.625, 0, 0.78]], riposo: [40, 40, 24] },
  speck: { forma: cassa([0, 0.006, 0], [0.044, 0.003, 0.017], 0.002), posto: [-0.073, 0.01, -0.011], assi: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], dita: [1, 1, 0, 0], riposo: [52, 66, 36] },
  barretta: { forma: cassa([0, 0.0095, 0.03], [0.02, 0.0085, 0.05], 0.005), posto: [-0.0085, 0.032, -0.026], assi: [[0, 0, -1], [1, 0, 0], [0, -1, 0]] },
  stecca: { forma: cassa([0, 0.0065, 0.02], [0.0305, 0.0065, 0.055], 0.003), posto: [-0.004, 0.034, -0.034], assi: [[0, 0, -1], [1, 0, 0], [0, -1, 0]] },
  thermos: { forma: tornito([[0.0372, 0], [0.0372, 0.023], [0.0355, 0.0245], [0.0354, 0.168], [0.0336, 0.182], [0.029, 0.194], [0.0205, 0.207], [0.0219, 0.213], [0.0184, 0.217], [0.0185, 0.244]]), posto: [-0.0265, -0.122, -0.024] },
  palla: { forma: palla(0.042), posto: [-0.033, 0.0, -0.028] },
  pallaNeve: { forma: palla(0.07), posto: [-0.061, 0.004, -0.042] },
  granata: { forma: uovo([0, 0, 0], 0.031, 0.045, 0.031), posto: [-0.022, 0, -0.022] },
  vassoio: { forma: cassa([0, 0, 0], [0.012, 0.3, 0.2], 0.004), posto: [0.0005 - 0.012, 0, -0.06], pollice: [-20, 18, -4, 4, 4] },
  sbarra: { forma: asta([0, -0.2, 0], [0, 0.2, 0], 0.021), posto: [-0.0095, 0, -0.004] },
  barra: { forma: asta([0, -0.2, 0], [0, 0.2, 0], 0.036), posto: [-0.0245, 0, -0.02] },
  bomba: { forma: palla(0.056), posto: [-0.048, 0.004, -0.036] },
  scatola: { forma: cassa([0, 0, 0], [0.05, 0.07, 0.05], 0.004), posto: [-0.0645, 0, -0.03] },
  spallaccio: { forma: cassa([0, 0, 0], [0.003, 0.09, 0.019], 0.003), posto: [0.004, 0, -0.01], pollice: [-0.012, 0.02, -0.03] },
  cerniera: { forma: cassa([0, 0, 0], [0.0022, 0.014, 0.005], 0.002), posto: [-0.05, 0.02, -0.008], assi: [[0, 0, 1], [-1, 0, 0], [0, -1, 0]], dita: [1, 0, 0, 0], riposo: [55, 72, 38] },
  gettone: { forma: cassa([0, 0.0012, 0], [0.0128, 0.0013, 0.0128], 0.001), posto: [-0.052, 0.02, -0.03], assi: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], dita: [1, 0, 0, 0], riposo: [52, 66, 36] },
  piano: { forma: (x, y, z) => y, posto: [-0.0145, 0, 0], assi: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], pollice: [-14, 14, 2, 8, 6] },
  telefono: { forma: cassa([0, 0, 0], [0.076, 0.037, 0.0055], 0.004), posto: [-0.022, 0.05, -0.015], assi: [[0, 0.866, -0.5], [0, -0.5, -0.866], [-1, 0, 0]], pollice: [-0.034, 0.06, -0.003] }, // di sbieco nel palmo, come lo si tiene davvero: x verso l'altoparlante, z il vetro
  canna: { forma: asta([0, -0.2, 0], [0, 0.2, 0], 0.025), posto: [-0.014, 0, -0.012], pollice: [-0.012, 0.03, -0.012] },
}
/** Prese che non toccano niente: mano sciolta, tesa, pugno, saluto, contro la neve. */
export const LIBERE = {
  sciolta: [22, 28, 16, 25, 32, 18, 28, 35, 20, 32, 38, 22, 2, 0, -1, -3, 16, 0, 6, 14, 14], tesa: [0, 4, 2, 0, 4, 2, 0, 4, 2, 0, 5, 3, 6, 1, -4, -10, -4, 8, 0, 2, 0], pugno: [74, 98, 52, 78, 100, 54, 80, 100, 54, 80, 98, 52, 0, 0, 0, 0, 52, -4, 14, 30, 34], saluto: [2, 8, 5, 0, 6, 4, 4, 10, 6, 8, 14, 8, 8, 2, -5, -13, -8, 12, 0, 4, 2],
  piatto: [26, 20, 12, 24, 22, 14, 26, 24, 14, 30, 26, 16, 3, 0, -3, -7, 22, 10, 2, 16, 18], straccio: [30, 38, 20, 32, 40, 22, 34, 42, 22, 38, 44, 24, 4, 1, -2, -5, 18, 6, 4, 18, 18],
  neve: [-14, 10, 4, -16, 8, 4, -14, 10, 4, -12, 12, 5, 7, 1, -5, -12, -2, 14, 2, 8, 4], brinda: [35, 45, 25, 40, 50, 28, 45, 55, 30, 50, 58, 32, 0, 0, 0, 0, 25, 0, 8, 18, 16],
}
const trovate = new Map(), E = new THREE.Euler(), UNO = new THREE.Vector3(1, 1, 1)
export function presa(nome, tipo = 'nuda') {
  const chiave = nome + tipo; let r = trovate.get(chiave); if (r) return r; if (!pronte()) return null
  if (LIBERE[nome]) r = { P: Float32Array.from(LIBERE[nome]) }; else { const C = PRESE[nome], fuori = tipo === 'guanto' ? 0.0042 : 0, posto = new THREE.Matrix4().compose(new THREE.Vector3(C.posto[0] - fuori, C.posto[1], C.posto[2] - fuori * 0.3), C.assi ? new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(...C.assi.map((a) => new THREE.Vector3(...a)))) : new THREE.Quaternion().setFromEuler(E.set(...(C.giro ?? [0, 0, 0]))), UNO), inversa = posto.clone().invert(), e = inversa.elements, f = C.forma; r = { posto, inversa, P: null }; r.campo = (x, y, z) => f(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); r.P = chiudi(r.campo, { ...C, tipo }) }
  trovate.set(chiave, r); return r
}
/** Lo stesso posto nella mano sinistra (la cosa resta dritta: si specchia dove sta, non com'è fatta). */
export const specchia = (M, o = new THREE.Matrix4()) => { o.copy(M); const e = o.elements; e[4] *= -1; e[8] *= -1; e[1] *= -1; e[2] *= -1; e[12] *= -1; return o }
