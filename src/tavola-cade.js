import { torsione } from './inerzia-caduta.js'
// Le cadute di chi va in tavola, coi piedi sempre legati: ci si siede, si finisce in ginocchio, si vola sopra la punta, di faccia con la tavola che
// passa sopra la schiena, piantati nella farina, o si ruzzola giù. Quale tocca lo decide caduta.js (c.modo); qui c'è solo la figura.
// E gli acciacchi di chi è già in piedi sulla tavola. Tutto per chi ha il petto a destra (F = +1), come in tavola-posa.js.
import { Quaternion, Vector3 } from 'three'
import { limita } from './corpo.js'
import { dado, giri, stileDi } from './caduta.js'

const dolce = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, tra = (a, b, k) => a + (b - a) * k
const mischia = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), piu = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unito = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
/** Un fotogramma: a bacino · su busto · fr petto · m mani [avanti, dietro] · g gomiti · c centro tavola · t assetto della tavola in gradi [beccheggio, giro, rollio] · te testa [su, verso le spalle] · gi ginocchia */
const K = (quando, o) => ({ quando, gi: [[1, 0.25, -0.35], [1, 0.25, 0.35]], ...o }), a = (k, quando, o) => ({ ...k, quando, ...o })
const GIU = [[0.5, -0.8, -0.28], [0.5, -0.8, 0.28]], INSU = [[0.5, 1, -0.4], [0.5, 1, 0.4]]

// ───────── Da dove si parte e come ci si rialza
const PUNTE = K(0, { a: [0.1, 0.78, 0], su: [0.55, 0.83, -0.05], fr: [0.83, -0.55, 0], m: [[0.62, 0.95, -0.3], [0.62, 0.9, 0.3]], g: [[0, -0.2, -1], [0, -0.2, 1]], c: [0, 0, 0], t: [0, 0, -18], te: [20, -20] })
const TALLONI = K(0, { a: [-0.2, 0.74, 0], su: [0.1, 0.99, 0], fr: [0.99, -0.1, -0.1], m: [[0.2, 1.3, -0.5], [0.15, 1.25, 0.5]], g: [[0, 0.2, -1], [0, 0.2, 1]], c: [0, 0, 0], t: [0, 0, 16], te: [-5, -20] })
const SU = K(3.0, { a: [-0.1, 0.62, 0.02], su: [0.5, 0.86, -0.05], fr: [0.9, -0.45, -0.2], m: [[0.28, 0.72, -0.42], [0.3, 0.7, 0.4]], g: [[-0.3, -0.5, -0.8], [-0.3, -0.5, 0.8]], c: [0, 0, 0], t: [0, 0, 0], te: [6, -35] })
const PANCIA = K(1.15, { a: [0.36, 0.17, 0], su: [0.98, 0.18, 0], fr: [0.18, -0.98, 0], m: [[0.9, 0.08, -0.46], [0.95, 0.08, 0.42]], g: [[-0.4, 0.5, -0.8], [-0.4, 0.5, 0.8]], c: [-0.36, 0.2, 0], t: [-4, 0, -98], te: [28, -8], gi: GIU })
const SUPINO = K(1.05, { a: [-0.42, 0.15, 0], su: [-0.9, 0.42, 0], fr: [0.42, 0.9, 0], m: [[-0.55, 0.1, -0.62], [-0.55, 0.1, 0.62]], g: [[-0.2, 0.3, -1], [-0.2, 0.3, 1]], c: [0.1, 0.24, 0], t: [-3, 0, 52], te: [-26, -8], gi: INSU })
const DALLE_GINOCCHIA = [
  K(1.85, { a: [0.02, 0.43, 0], su: [0.78, 0.62, 0], fr: [0.62, -0.78, 0], m: [[0.72, 0.09, -0.3], [0.72, 0.09, 0.3]], g: [[-0.4, 0.3, -0.9], [-0.4, 0.3, 0.9]], c: [-0.2, 0.03, 0], t: [0, 0, -66], te: [20, 0], gi: [[1, -0.35, -0.2], [1, -0.35, 0.2]] }),
  K(2.5, { a: [-0.12, 0.5, 0], su: [0.8, 0.6, 0], fr: [0.6, -0.8, 0], m: [[0.52, 0.1, -0.24], [0.52, 0.1, 0.24]], g: [[-0.2, 0.2, -1], [-0.2, 0.2, 1]], c: [-0.04, 0, 0], t: [0, 0, -26], te: [10, -10] }), SU,
]
const DA_SEDUTO = [
  K(1.85, { a: [-0.44, 0.15, 0], su: [0.12, 0.99, 0], fr: [0.99, -0.12, -0.1], m: [[0.0, 0.5, -0.34], [-0.62, 0.08, 0.34]], g: [[-0.2, -0.4, -0.9], [-0.5, 0.2, 0.8]], c: [0.1, 0.03, 0], t: [0, 0, 28], te: [4, -30], gi: [[0.4, 1, -0.4], [0.4, 1, 0.4]] }),
  K(2.45, { a: [-0.36, 0.3, 0.02], su: [0.5, 0.86, -0.08], fr: [0.86, -0.5, -0.15], m: [[0.34, 0.5, -0.4], [-0.5, 0.08, 0.36]], g: [[-0.2, -0.5, -0.8], [-0.7, 0.2, 0.6]], c: [0, 0, 0], t: [0, 0, 20], te: [6, -34], gi: [[0.7, 0.8, -0.35], [0.7, 0.8, 0.35]] }), SU,
]

// ───────── Le cadute, dalla più piccola
/** Seduti: la lamina dietro perde, ci si siede con una mano a terra e si striscia un po'. */
const SEDUTO = [TALLONI,
  K(0.3, { a: [-0.42, 0.36, 0.04], su: [-0.12, 0.99, 0.04], fr: [0.99, 0.12, -0.1], m: [[0.02, 0.86, -0.52], [-0.74, 0.16, 0.4]], g: [[-0.2, -0.2, -1], [-0.6, 0.3, 0.7]], c: [0.02, 0.02, 0], t: [0, 0, 26], te: [0, -26], gi: [[0.7, 0.8, -0.35], [0.7, 0.8, 0.35]] }),
  K(0.52, { a: [-0.5, 0.15, 0.03], su: [-0.34, 0.94, 0.06], fr: [0.94, 0.34, -0.12], m: [[-0.04, 0.78, -0.56], [-0.92, 0.08, 0.4]], g: [[-0.2, 0, -1], [-0.6, 0.4, 0.7]], c: [0.06, 0.08, 0], t: [2, 0, 40], te: [-8, -22], gi: INSU }),
  K(1.05, { a: [-0.46, 0.15, 0], su: [0.02, 0.99, 0], fr: [0.99, -0.02, -0.12], m: [[0.06, 0.4, -0.34], [-0.72, 0.08, 0.36]], g: [[-0.2, -0.4, -0.9], [-0.5, 0.2, 0.8]], c: [0.08, 0.03, 0], t: [0, 0, 28], te: [6, -24], gi: INSU }), ...DA_SEDUTO]
/** In ginocchio: la lamina davanti morde appena, si va giù sulle ginocchia e sulle mani. */
const GINOCCHIO = [PUNTE,
  K(0.3, { a: [-0.02, 0.6, 0], su: [0.66, 0.75, 0], fr: [0.75, -0.66, 0], m: [[0.76, 0.42, -0.32], [0.76, 0.36, 0.3]], g: [[-0.1, 0.2, -1], [-0.1, 0.2, 1]], c: [-0.12, 0.02, 0], t: [0, 0, -40], te: [24, -14], gi: [[1, -0.1, -0.3], [1, -0.1, 0.3]] }),
  K(0.52, { a: [0.04, 0.4, 0], su: [0.87, 0.49, 0], fr: [0.49, -0.87, 0], m: [[0.86, 0.08, -0.36], [0.84, 0.08, 0.3]], g: [[-0.3, 0.4, -0.9], [-0.3, 0.4, 0.9]], c: [-0.24, 0.05, 0], t: [0, 0, -72], te: [30, -8], gi: [[1, -0.35, -0.2], [1, -0.35, 0.2]] }),
  K(1.05, { a: [-0.06, 0.45, 0], su: [0.56, 0.83, 0], fr: [0.83, -0.56, 0], m: [[0.44, 0.34, -0.24], [0.72, 0.09, 0.28]], g: [[-0.3, -0.2, -0.9], [-0.4, 0.3, 0.9]], c: [-0.24, 0.03, 0], t: [0, 0, -68], te: [8, 0], gi: [[1, -0.35, -0.2], [1, -0.35, 0.2]] }), ...DALLE_GINOCCHIA]
/** Lamina delle punte: in avanti sulle mani, poi la pancia. */
const FACCIA = [PUNTE,
  K(0.28, { a: [0.36, 0.5, 0], su: [0.93, 0.3, 0], fr: [0.3, -0.95, 0], m: [[0.98, 0.16, -0.36], [1.0, 0.13, 0.34]], g: [[-0.1, 0.4, -0.9], [-0.1, 0.4, 0.9]], c: [-0.02, 0.05, 0], t: [0, 0, -52], te: [35, -10] }),
  K(0.6, { a: [0.42, 0.17, 0], su: [0.99, 0.1, 0.02], fr: [0.08, -1, 0], m: [[0.98, 0.08, -0.5], [1.12, 0.08, 0.32]], g: [[-0.3, 0.5, -0.9], [-0.3, 0.5, 0.9]], c: [-0.3, 0.42, 0], t: [8, 0, -118], te: [38, 14], gi: GIU }), PANCIA, ...DALLE_GINOCCHIA]
/** Lamina dei talloni: seduti di botto e poi sulla schiena, con la tavola per aria. */
const SCHIENA = [TALLONI,
  K(0.26, { a: [-0.4, 0.3, 0], su: [-0.35, 0.93, 0], fr: [0.93, 0.35, 0], m: [[-0.5, 0.35, -0.46], [-0.55, 0.3, 0.46]], g: [[-0.5, 0.4, -0.7], [-0.5, 0.4, 0.7]], c: [0.06, 0.06, 0], t: [0, 0, 44], te: [-20, 0] }),
  K(0.6, { a: [-0.42, 0.15, 0], su: [-0.96, 0.24, 0], fr: [0.24, 0.96, 0], m: [[-0.75, 0.16, -0.68], [-0.7, 0.14, 0.7]], g: [[0, 0.3, -1], [0, 0.3, 1]], c: [0.0, 0.62, 0.02], t: [6, 5, 84], te: [-34, 16], gi: INSU }), SUPINO, ...DA_SEDUTO]
/** Sul fianco: ci si siede verso la coda e si scivola su un'anca, la punta della tavola alzata. */
const FIANCO = [TALLONI,
  K(0.3, { a: [-0.16, 0.44, 0.26], su: [-0.16, 0.8, 0.58], fr: [0.96, 0.24, -0.06], m: [[0.12, 1.1, -0.22], [-0.24, 0.24, 0.86]], g: [[0, 0, -1], [-0.4, 0.3, 0.8]], c: [0.02, 0.04, -0.04], t: [14, 0, 14], te: [0, -10], gi: [[0.9, 0.5, -0.3], [0.9, 0.5, 0.2]] }),
  K(0.52, { a: [-0.2, 0.17, 0.36], su: [-0.22, 0.42, 0.88], fr: [0.9, 0.42, 0.02], m: [[0.3, 0.72, 0.1], [-0.2, 0.08, 1.16]], g: [[0.3, 0.5, -0.8], [-0.5, 0.4, 0.6]], c: [0.06, 0.24, -0.12], t: [24, 0, 22], te: [-6, 10], gi: [[0.8, 0.8, -0.2], [0.8, 0.7, 0.1]] }),
  K(1.05, { a: [-0.3, 0.16, 0.3], su: [-0.28, 0.66, 0.69], fr: [0.95, 0.28, 0.1], m: [[0.14, 0.42, -0.1], [-0.42, 0.08, 0.92]], g: [[0.2, -0.3, -0.9], [-0.6, 0.3, 0.6]], c: [0.08, 0.06, -0.06], t: [8, 0, 24], te: [4, -14], gi: INSU }), ...DA_SEDUTO]
/** Giù piatti da in alto: i piedi scappano avanti con la tavola, un istante distesi per aria, e la schiena batte tutta insieme. */
const SCHIENATA = [TALLONI,
  K(0.16, { a: [-0.3, 0.72, 0], su: [-0.72, 0.69, 0], fr: [0.69, 0.72, 0], m: [[-0.3, 1.36, -0.66], [-0.36, 1.3, 0.68]], g: [[0, 0.2, -1], [0, 0.2, 1]], c: [0.3, 0.6, 0], t: [4, 0, 62], te: [22, 0], gi: INSU }),
  K(0.33, { a: [-0.42, 0.16, 0], su: [-0.985, 0.17, 0], fr: [0.17, 0.985, 0], m: [[-0.8, 0.1, -0.76], [-0.76, 0.1, 0.78]], g: [[0, 0.3, -1], [0, 0.3, 1]], c: [0.22, 0.52, 0], t: [-6, 0, 78], te: [-38, 6], gi: INSU }),
  K(0.6, { a: [-0.42, 0.19, 0], su: [-0.93, 0.36, 0], fr: [0.36, 0.93, 0], m: [[-0.42, 0.62, -0.56], [-0.5, 0.5, 0.66]], g: [[0, 0.5, -0.9], [0, 0.5, 0.9]], c: [0.02, 0.68, 0.02], t: [8, 5, 98], te: [-12, -12], gi: INSU }), a(SUPINO, 1.2, { m: [[-0.3, 0.3, -0.3], [-0.7, 0.1, 0.66]] }), ...DA_SEDUTO]
/** Lo scorpione: petto e faccia sul duro, e la tavola passa sopra la schiena prima di ricadere. */
const SCORPIONE = [PUNTE,
  K(0.2, { a: [0.34, 0.6, 0], su: [0.95, 0.12, 0], fr: [0.12, -0.99, 0], m: [[0.9, 0.62, -0.5], [0.96, 0.56, 0.5]], g: [[0, 0.3, -1], [0, 0.3, 1]], c: [-0.16, 0.2, 0], t: [0, 0, -74], te: [30, 0], gi: GIU }),
  K(0.34, { a: [0.42, 0.34, 0], su: [0.96, -0.27, 0], fr: [-0.27, -0.96, 0], m: [[0.94, 0.1, -0.56], [1.0, 0.1, 0.54]], g: [[-0.2, 0.5, -0.9], [-0.2, 0.5, 0.9]], c: [-0.26, 0.68, 0], t: [4, 0, -126], te: [42, 6], gi: [[-0.4, -0.8, -0.3], [-0.4, -0.8, 0.3]] }),
  K(0.6, { a: [0.4, 0.4, 0], su: [0.88, -0.47, 0], fr: [-0.47, -0.88, 0], m: [[0.82, 0.08, -0.66], [0.92, 0.08, 0.62]], g: [[-0.3, 0.6, -0.8], [-0.3, 0.6, 0.8]], c: [0.16, 1.02, 0.02], t: [-8, 6, -196], te: [46, 12], gi: [[-1, 0.5, -0.3], [-1, 0.5, 0.3]] }),
  K(0.95, { a: [0.4, 0.17, 0], su: [0.995, 0.04, 0], fr: [0.04, -0.995, 0], m: [[0.94, 0.08, -0.54], [0.72, 0.08, 0.36]], g: [[-0.4, 0.6, -0.8], [-0.4, 0.6, 0.8]], c: [-0.34, 0.26, 0], t: [6, 0, -108], te: [44, 24], gi: GIU }), a(PANCIA, 1.3, {}), ...DALLE_GINOCCHIA]
/** Piantati: nella farina la testa si ferma e il resto no; un attimo a gambe e tavola per aria, poi ci si rovescia. */
const PIANTATO = [PUNTE,
  K(0.22, { a: [0.34, 0.6, 0], su: [0.9, -0.1, 0], fr: [-0.1, -0.99, 0], m: [[0.86, 0.3, -0.42], [0.9, 0.26, 0.42]], g: [[0, 0.3, -1], [0, 0.3, 1]], c: [-0.18, 0.3, 0], t: [0, 0, -86], te: [10, 0], gi: GIU }),
  K(0.42, { a: [0.44, 0.62, 0], su: [0.56, -0.83, 0], fr: [-0.83, -0.56, 0], m: [[0.66, 0.08, -0.52], [0.72, 0.08, 0.5]], g: [[0.2, 0.5, -0.8], [0.2, 0.5, 0.8]], c: [0.02, 1.16, 0], t: [6, 0, -152], te: [-10, 0], gi: [[-0.6, -0.4, -0.3], [-0.6, -0.4, 0.3]] }),
  K(0.68, { a: [0.46, 0.6, 0.02], su: [0.48, -0.87, 0.02], fr: [-0.87, -0.48, 0], m: [[0.62, 0.08, -0.56], [0.8, 0.08, 0.5]], g: [[0.2, 0.5, -0.8], [0.2, 0.5, 0.8]], c: [0.12, 1.2, 0.03], t: [-8, 4, -164], te: [-6, 8], gi: [[-0.6, -0.4, -0.3], [-0.6, -0.4, 0.3]] }), a(PANCIA, 0.98, { t: [4, 0, -104] }), a(PANCIA, 1.25, {}), ...DALLE_GINOCCHIA]

// ───────── I ruzzoloni: la posa resta «in piedi», a palla o larga, e il giro lo fa ruzzolaTavola
const PALLA = { a: [-0.16, 0.42, 0], su: [0.52, 0.85, -0.05], fr: [0.85, -0.52, 0], m: [[0.26, 0.4, -0.34], [0.24, 0.36, 0.34]], g: [[-0.1, -0.3, -0.9], [-0.1, -0.3, 0.9]], c: [0, 0, 0], t: [0, 0, 0], te: [-26, -10] }
const LARGO = { a: [-0.06, 0.66, 0], su: [0.18, 0.97, 0.1], fr: [0.97, -0.18, 0], m: [[0.1, 1.42, -0.72], [0.0, 1.2, 0.76]], g: [[-0.2, 0, -1], [-0.2, 0, 1]], c: [0, 0, 0], t: [0, 0, 0], te: [6, -10] }
const STESO = { a: [0.36, 0.17, 0], su: [0.99, 0.06, 0], fr: [0.06, -0.99, 0], m: [[1.0, 0.2, -0.42], [1.2, 0.14, 0.2]], g: [[-0.1, 0.4, -0.9], [0.2, 0.4, 0.8]], c: [-0.4, 0.2, 0], t: [0, 0, -92], te: [12, 0], gi: GIU }
const OLTRE = K(0, { a: [0.02, 0.74, -0.14], su: [0.3, 0.84, -0.44], fr: [0.92, -0.36, 0], m: [[0.26, 1.02, -0.8], [-0.12, 1.24, 0.3]], g: [[0, 0.2, -1], [-0.2, 0.3, 0.9]], c: [0, 0, 0], t: [-8, 0, -4], te: [14, -40] })
/** da, a: quando si gira; fine: come si resta. La testa va dentro, le mani si stringono, e a metà giro ci si riapre. */
const ruzzola = (da, fino, giace, corpo, altro, coda) => [OLTRE, a(K(0, corpo), da + 0.2, {}), a(K(0, corpo), tra(da, fino, 0.55), altro), a(K(0, corpo), fino - 0.12, {}), a(coda === DA_SEDUTO ? SUPINO : PANCIA, Math.max(giace, fino + 0.16), {}), ...coda]
const RUZZOLI = {
  spalla: ruzzola(0.34, 1.02, 1.3, PALLA, { m: [[0.3, 0.66, -0.5], [0.1, 0.4, 0.36]], a: [-0.12, 0.5, 0] }, DA_SEDUTO),
  capriola: ruzzola(0.2, 0.98, 1.3, PALLA, { a: [-0.14, 0.46, 0] }, DA_SEDUTO),
  volo: ruzzola(0.12, 1.35, 1.52, LARGO, PALLA, DA_SEDUTO),
  stella: ruzzola(0.2, 1.42, 1.58, LARGO, { a: [-0.12, 0.56, 0.02], su: [0.4, 0.9, -0.1], fr: [0.9, -0.4, 0], m: [[0.34, 1.0, -0.6], [-0.2, 1.34, 0.5]], te: [-14, 14] }, DALLE_GINOCCHIA),
}
const lungo = (da, fino, giace) => [PUNTE, a(FACCIA[1], 0.3, {}), a(K(0, STESO), da + 0.1, {}), a(K(0, STESO), tra(da, fino, 0.5), { m: [[0.76, 0.42, -0.5], [1.1, 0.12, 0.4]], a: [0.32, 0.18, 0], c: [-0.34, 0.24, 0], te: [24, 14] }), a(K(0, STESO), fino - 0.06, {}), a(PANCIA, Math.max(giace, fino + 0.1), {}), ...DALLE_GINOCCHIA]
RUZZOLI.tronco = lungo(0.44, 1.5, 1.6); RUZZOLI.rotola = lungo(0.45, 1.5, 1.6)

/** Ogni modo di caduta.js, con la tavola: [se cadi dalle punte, se cadi dai talloni]. */
const TUTTE = { anca: [GINOCCHIO, SEDUTO], seduta: [GINOCCHIO, SEDUTO], inciampo: [GINOCCHIO, GINOCCHIO], fianco: [FACCIA, FIANCO], scivola: [FACCIA, FIANCO], trottola: [SCHIENA, SCHIENA], tuffo: [FACCIA, FACCIA], faccia: [PIANTATO, PIANTATO], scorpione: [SCORPIONE, SCORPIONE], schienata: [SCHIENATA, SCHIENATA], schiaffo: [SCHIENATA, SCHIENATA], botta: [FACCIA, FACCIA], rimbalzo: [SCHIENA, SCHIENA] }
export const FIGURE = { ...Object.fromEntries(Object.entries(RUZZOLI).map(([n, k]) => [n, [k, k]])), ...TUTTE }

/** Il fotogramma di questo istante. Scrive in c quello che serve a ruzzolaTavola. */
export function cadutaTavola(c, F) {
  c.F ??= F; c.punte ??= ['urto', 'busto', 'avanti'].includes(c.causa) ? true : c.causa === 'controlamina' || c.causa === 'interno' ? c.lato * F > 0 : (c.v0 * 10 | 0) % 2 === 0
  const chiavi = (FIGURE[c.modo] ?? [FACCIA, SCHIENA])[c.punte ? 0 : 1], t = c.t, S = c.modo ? stileDi(c) : null, D = c.seme === undefined ? () => 0.5 : (i) => dado(c, i), gira = !!RUZZOLI[c.modo] && giriTavola(c) > 0; let i = 0; while (i < chiavi.length - 2 && t > chiavi[i + 1].quando) i++
  const f = sfumaF(chiavi, i, t), forza = limita(((c.v0 ?? 8) - 3) / 9, 0.35, 1.1), giu = chiavi !== SEDUTO && chiavi !== GINOCCHIO
  // mai due uguali: mani, busto, testa e tavola si spostano di quanto dice il seme, e tornano al loro posto per rialzarsi
  const v = dolce(0.05, 0.35, t) * (1 - dolce(1.5, 1.9, t)), q = (n) => (D(20 + n) * 2 - 1) * v
  for (const j of [0, 1]) { f.m[j] = [f.m[j][0] + 0.17 * q(j * 3), f.m[j][1] + 0.07 * q(j * 3 + 1), f.m[j][2] + 0.17 * q(j * 3 + 2)]; f.gi[j][1] += 0.3 * q(8 + j) } f.su[2] += 0.2 * q(10); f.te[0] += 12 * q(11); f.te[1] += 20 * q(12); f.t[0] += 9 * q(13); f.t[1] += 12 * q(14); f.c[1] += giu ? 0.07 * Math.max(0, q(15)) : 0
  // gli arti sbattono, ognuno per conto suo, e si fermano per ultimi
  const B = c.B?.forza ?? forza * 0.5, w = (c.vero ?? t) * 6.283, A = limita(B * 1.7, 0.15, 1) * dolce(0.14, 0.34, t) * (gira ? 1 - dolce(1.2, 1.6, t) : Math.exp(-Math.max(0, t - 0.35) * 2.6)); for (const j of [0, 1]) for (let n = 0; n < 3; n++) f.m[j][n] += 0.2 * A * Math.sin(w * (1.3 + 0.9 * D(50 + j * 3 + n)) + 6.283 * D(60 + j * 3 + n))
  f.c[1] += 0.1 * A * Math.abs(Math.sin(w * 1.4 + 6 * D(70))) * giu; f.t[0] += 13 * A * Math.sin(w * 1.1 + 6 * D(71)); f.te[0] -= 12 * A * Math.sin(w * 2.3)
  if (c.giace > 0.05) f.a[1] += 0.012 * Math.sin((c.vero ?? 0) * 5.2) * dolce(1, 1.2, t) * (1 - dolce(1.8, 2, t)) // giù, col fiatone
  posa(f)
  // scivolando la tavola si mette di traverso, chi più chi meno, col corpo a monte; chi ruzzola lo fa solo alla fine. Per ripartire si torna a guardare la discesa
  const lato = c.punte || chiavi.at(-3) === DALLE_GINOCCHIA[0] ? -1 : 1, inizio = gira ? (S.a ?? 1.2) - 0.1 : 0.15
  const traverso = lato * (82 - 26 * D(16)) * dolce(inizio, inizio + 1, t)
  const spazio = c.percorso !== undefined ? limita(c.percorso / 4, 0, 1) : c.urto ? .28 + .72 * Math.min(1, Math.abs(c.urto.vt) / 10) : 1
  f.gira = limita(traverso * spazio + torsione(c, S) * 180 / Math.PI, -95, 95) * (1 - dolce(2.1, 3.36, t))
  return f
}
/** Fra due fotogrammi, con le tangenti continue: niente fermate a ogni posa. */
function sfumaF(L, i, t) {
  const A = L[i], B = L[i + 1], P = L[i - 1], N = L[i + 2], h = B.quando - A.quando, u = limita((t - A.quando) / h, 0, 1), u2 = u * u, u3 = u2 * u, x = -2 * u3 + 3 * u2, m = u3 - 2 * u2 + u, n = u3 - u2, ta = P ? h / (B.quando - P.quando) : 0, tb = N ? h / (N.quando - A.quando) : 0
  const uno = (a, b, p, q) => a.map((v, k) => { const d = b[k] - v, s = Math.abs(d) * 1.5, lim = (z) => limita(z, -s, s); return v + d * x + m * lim(p ? (b[k] - p[k]) * ta : 0) + n * lim(q ? (q[k] - v) * tb : 0) }), o = {}
  for (const c of ['a', 'su', 'fr', 'c', 't', 'te']) o[c] = uno(A[c], B[c], P?.[c], N?.[c]); for (const c of ['m', 'g', 'gi']) o[c] = [0, 1].map((j) => uno(A[c][j], B[c][j], P?.[c][j], N?.[c][j])); return o
}
/** Niente corpo sotto la neve. */
function posa(f) {
  const su = f.su = unito(f.su), sotto = Math.min(f.a[1] - 0.14, f.a[1] + su[1] * 0.47 - 0.12, f.a[1] + su[1] * 0.78 - 0.07); if (sotto < 0) f.a[1] -= sotto; for (const m of f.m) m[1] = Math.max(m[1], 0.07)
}

const giriTavola = (c) => { const S = stileDi(c), lungo = c.modo === 'tronco' || c.modo === 'rotola'; return S.da === undefined ? 0 : lungo ? (c.rotoli ?? (c.v0 > 6 ? 1 : 0)) : c.capriole ?? (c.v0 > 7 || c.B?.vn > 5 ? S.capriole ?? 0 : 0) }
const Q = new Quaternion(), Q2 = new Quaternion(), P0 = new Vector3(), W = new Vector3(), ASSE = new Vector3(), Z = new Vector3(0, 0, 1)
/**
 * Con la tavola ruzzola la figura intera, già posata (g: il gruppo dello sciatore, P: la Posa di tavola-posa.js). Non gira per aria: quello che sta più in basso
 * tocca la neve, prima la spalla, poi la schiena, poi la lamina; e chi rotola lungo disteso alza le gambe quando la tavola passa di taglio.
 */
export function ruzzolaTavola(g, c, P) {
  if (!c?.B || !c.modo || !P?.C?.a) return; const S = stileDi(c), n = giriTavola(c), u = !n ? 0 : limita((c.t - S.da) / (S.a - S.da), 0, 1), lungo = c.modo === 'tronco' || c.modo === 'rotola', gira = u > 0 && u < 1, dt = limita(c.vero - (c.quandoT ?? c.vero), 0, 0.1); c.quandoT = c.vero
  if (!gira && !(c.h > 0) && !(Math.abs(c.scartoT ?? 0) > 0.003)) return
  const C = P.C, T = P.T, V = (v) => new Vector3(v[0], v[1], v[2]), bacino = V(C.a), su = V(C.su).normalize(), petto = bacino.clone().addScaledVector(su, 0.47), testa = bacino.clone().addScaledVector(su, 0.78), punti = [[bacino, 0.14], [petto, 0.13], [testa, 0.12]], tavola = []
  for (const x of [-T.larga, T.larga]) for (const z of [-T.F.avanti, T.F.dietro]) tavola.push(new Vector3(x, 0, z).applyQuaternion(P.o.q).add(P.o.centro))
  P0.copy(bacino).lerp(petto, lungo ? 0.2 : 0.35); if (lungo) P0.y = bacino.y
  Q.identity(); if (gira) { const sb = (dado(c, 48) - 0.5) * (lungo ? 0.25 : 0.7) * Math.sin(Math.PI * u); Q.setFromAxisAngle(ASSE.set(1, 0.3 * sb, sb).normalize(), -Math.PI * 2 * n * giri(c, S)) }
  const basso = (L, r) => { let m = 9; for (const q of L) { const [v, s] = r ? [q, r === 1 ? 0 : r] : q; m = Math.min(m, W.copy(v).sub(P0).applyQuaternion(Q).y - s) } return m }
  let alto = -basso(punti)
  if (lungo) { // le gambe salgono da sole: il corpo si inclina attorno alla spalla finché la tavola passa
    const manca = gira ? limita(-(basso(tavola, 1) + alto + 0.1), 0, 0.75) : 0; c.tiltT = (c.tiltT ?? 0) + (Math.asin(limita(manca / 0.95, 0, 0.8)) - (c.tiltT ?? 0)) * (1 - Math.exp(-dt * 14)); const verso = Math.sign(tavola[0].x - petto.x) || -1
    if (c.tiltT > 0.002) { Q2.setFromAxisAngle(Z, verso * c.tiltT); W.copy(petto).sub(P0).applyQuaternion(Q); const giu = W.clone().sub(W.clone().applyQuaternion(Q2)); Q.premultiply(Q2); alto = Math.max(alto + giu.y, -basso(punti)) }
  } else alto = Math.max(alto, -basso(tavola, 1))
  // l'altezza cambia svelta ma senza scatti, e quello che resta si spegne dopo l'ultimo giro
  const vuole = gira ? alto - P0.y : 0; c.scartoT = (c.scartoT ?? 0) + (vuole - (c.scartoT ?? 0)) * (1 - Math.exp(-dt * 15)); if (gira) c.scartoT = Math.max(c.scartoT, vuole, -basso(tavola, 1) - P0.y)
  g.updateMatrixWorld(); const base = g.quaternion.clone(), sposta = P0.clone().sub(P0.clone().applyQuaternion(Q)); sposta.y += c.scartoT
  g.position.add(sposta.applyQuaternion(base)); g.quaternion.multiply(Q); g.position.y += c.h ?? 0; g.updateMatrixWorld(true)
}

/** Gli acciacchi di chi è in piedi sulla tavola (d.male, src/male.js): il peso scappa dalla gamba che fa male, il braccio sta al petto, la mano sul fianco. */
export function acciacchi(f, d, F) {
  const M = d.male, k = M?.k ?? 0; if (k < 0.01 || f.w > 0) return f
  // le braccia mosse da te restano tue; quelle della stanchezza cedono a chi si regge (f.regge, letto da tavola-posa.js)
  const S = (x) => dolce(0.12, 0.7, x) * k, v = d.v ?? 0, lento = 1 - 0.4 * dolce(7, 16, v), e = Math.sin(M.fase * 2.4), quale = (sin) => (sin === F > 0 ? 0 : 1), petto = (x, y, z) => piu(piu(piu(f.a, f.su, 0.44 + y), unito(f.fr), x), [0, 0, 1], z), porta = (j, dove, gomito, q) => { if (f.sole) return; f.m[j] = mischia(f.m[j], dove, q); f.g[j] = mischia(f.g[j], gomito, q); (f.regge ??= [0, 0])[j] = Math.max(f.regge[j], q) }
  const gs = S(M.gambaS), gd = S(M.gambaD), g = Math.max(gs, gd) * lento, bs = S(M.braccioS), bd = S(M.braccioD), b = Math.max(bs, bd), h = S(M.busto) * (1 - b)
  if (g > 0.01) { const j = quale(gs > gd), l = j ? 1 : -1, cede = Math.max(0, e) * (0.4 + 0.6 * dolce(1, 6, v)); f.a = [f.a[0], f.a[1] - g * (0.05 + 0.045 * cede), f.a[2] - l * g * (0.1 + 0.02 * cede)]; f.su = unito([f.su[0] + 0.24 * g, f.su[1], f.su[2] - l * 0.1 * g]); const ginocchio = [f.c[0] + 0.34, 0.6 * f.a[1], l * 0.24]; porta(j, ginocchio, [0.1, 0.2, l], g * (1 - dolce(4, 10, v)) * (1 - b)) }
  if (b > 0.01) { const j = quale(bs > bd), l = j ? 1 : -1; porta(j, petto(0.23, -0.16 + 0.01 * e, -l * 0.06), [-0.1, -0.9, l * 0.5], 0.95 * b); porta(1 - j, petto(0.27, -0.2 + 0.01 * e, l * 0.1), [0.1, -0.8, -l * 0.6], dolce(0.35, 0.8, b) * (1 - dolce(4, 11, v))); f.su = unito([f.su[0] + 0.1 * b, f.su[1], f.su[2] + l * 0.08 * b]) }
  if (h > 0.01) { const j = M.lato < 0 === F > 0 ? 0 : 1, l = j ? 1 : -1; f.su = unito([f.su[0] + 0.2 * h, f.su[1], f.su[2] + l * 0.13 * h]); porta(j, piu(piu(f.a, f.su, 0.14), [0.14, 0, l * 0.13]), [-0.5, 0, l], h * lento) }
  return f
}
