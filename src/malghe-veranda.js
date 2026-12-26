// Veranda della Saxnerhütte. Il lato alto è contro la testata della malga,
// quello basso ha una gronda lungo il fianco. Origine al centro del basamento.
import { LatheGeometry, Vector2 } from 'three'
import { boccale, cuscino } from './edile.js'

const quota = x => 3.12 - 0.073 * x

// I vetri della fabbrica sono a faccia singola. Guardando dalla terrazza
// si deve vedere anche la superficie interna del tetto e del lato opposto.
function vetro(C, M, a, b, c, d) {
  const colore = C.tinta(M.lastra)
  C.quad(M.lastra, a, b, c, d, null, colore)
  C.quad(M.lastra, d, c, b, a, null, colore)
}

// L'archivolto ha un intradosso vero, spesso 8 cm. Sopra l'architrave
// orizzontale, i sopraluce triangolari seguono la pendenza della copertura.
function archi(C, M, a, b, n, tetto, lato) {
  const h = 2.81, passo = (b - a) / n
  C.scatola(b - a, 0.098, 0.105, M.bianco, (a + b) / 2, 0.647, 0)
  C.scatola(b - a, 0.09, 0.1, M.bianco, (a + b) / 2, h, 0)
  for (let k = 0; k <= n; k++) {
    const x = a + k * passo
    if (!lato || (k && k < n)) {
      C.asta([x, 0.6, 0], [x, tetto(x), 0], 0.075, 0.088, M.bianco)
      C.in(1, () => C.scatola(0.081, 0.068, 0.096, M.zinco, x, 0.73, 0))
    }
    if (!k) continue
    const l = x - passo + 0.036, r = x - 0.036
    vetro(C, M, [l, 0.68, 0], [r, 0.68, 0], [r, tetto(r), 0], [l, tetto(l), 0])
    const col = C.tinta(M.bianco)
    const punto = (t, z) => [l + (r - l) * t, 2.749 - 0.123 * (2 * t - 1) ** 2, z]
    for (let j = 0; j < 5; j++) {
      const A = punto(j / 5, 0.04), B = punto((j + 1) / 5, 0.04)
      const D = [A[0], A[1], -0.04], E = [B[0], B[1], -0.04]
      C.quad(M.bianco, A, B, [B[0], h, 0.04], [A[0], h, 0.04], null, col)
      C.quad(M.bianco, E, D, [D[0], h, -0.04], [E[0], h, -0.04], null, col)
      C.quad(M.bianco, A, D, E, B, null, col)
    }
  }
}

// Sulla testata sporge una parabola chiara. Il profilo torna sul retro
// dopo il labbro di lamiera, inclinandosi di circa 20 gradi verso il cielo.
function parabola(C, M) {
  C.scatola(0.081, 0.422, 0.108, M.ferroA, -2.819, 4.08, -3.008)
  C.asta([-2.81, 4.13, -3.008], [-2.42, 4.13, -3.008], 0.046, 0.044, M.zinco)
  C.asta([-2.81, 3.918, -3.008], [-2.523, 4.121, -3.008], 0.025, 0.031, M.zinco)
  C.entro(-2.427, 4.163, -3.008, -0.29, () => {
    const profilo = [[0.033, -0.022], [0.21, 0.002], [0.348, 0.049], [0.35, 0.071], [0.21, 0.019], [0.033, -0.007]]
    C.metti(new LatheGeometry(profilo.map(([r, y]) => new Vector2(r, y)), 20), M.bianco, 0, 0, 0, 0, 0, -1.255)
    C.tondo([-0.069, -0.022, 0], [0.012, 0.004, 0], 0.058, M.zinco, 8)
    C.asta([0.157, -0.283, 0], [0.373, -0.038, 0], 0.021, 0.022, M.ferroA)
    C.tondo([0.388, -0.046, 0], [0.32, -0.023, 0], 0.032, M.ferroA, 8, 0.043)
  })
}

export function verandaSaxner(C, M) {
  const l = -2.55, r = 2.55, d = 2.95
  C.scatola(5.3, 0.6, 6.1, M.pietraChiara, 0, 0.3, 0)
  C.entro(0, 0, d, 0, () => archi(C, M, l, r, 6, quota, false))
  C.entro(r, 0, 0, Math.PI / 2, () => archi(C, M, -d, d, 8, () => quota(r), true))
  // La porzione verso monte era vuota. Chiudiamo il serramento sullo
  // zoccolo esistente, conservando i quattro appoggi posteriori.
  for (const x of [l, -0.85, 0.85, r]) C.asta([x, 0.6, -d], [x, quota(x), -d], 0.09, 0.1, M.bianco)
  C.scatola(5.1, 0.1, 0.1, M.bianco, 0, 0.65, -d)
  vetro(C, M, [r, 0.68, -d], [l, 0.68, -d], [l, quota(l), -d], [r, quota(r), -d])
  // L'intercapedine fra basamento e malga è di 25 cm. Le scossaline fanno
  // battuta sulla parete a x = -2.90, all'interno dello sporto di legno.
  C.scatola(0.32, 0.6, 6.07, M.pietraChiara, -2.77, 0.29, 0)
  for (const z of [-d, d]) C.scatola(0.36, 2.71, 0.09, M.bianco, -2.74, 1.945, z)
  // Dodici campi di vetro. Il pressore e la guarnizione sporgono sopra
  // ciascuna costola. Solo i profili portanti restano visibili da lontano.
  const A = -2.905, B = 2.636, P = (x, z) => [x, quota(x) + 0.046, z]
  for (const x of [-2.84, -0.85, 0.85, r]) C.asta([x, quota(x) - 0.115, -3], [x, quota(x) - 0.115, 3], 0.076, 0.114, M.bianco)
  for (let k = 0; k <= 12; k++) {
    const z = d * (k / 6 - 1), w = k === 0 || k === 12 ? 0.118 : 0.054
    C.asta([A, quota(A), z], [B, quota(B), z], w, 0.115, M.bianco)
    C.in(1, () => {
      C.asta([A, quota(A) + 0.05, z], [B, quota(B) + 0.05, z], w + 0.021, 0.014, M.ferroA)
      C.asta([A, quota(A) + 0.066, z], [B, quota(B) + 0.066, z], w + 0.006, 0.022, M.bianco)
    })
    if (k) vetro(C, M, P(A, z), P(B, z), P(B, z - d / 6), P(A, z - d / 6))
  }
  C.asta([2.646, quota(B), -3.04], [2.646, quota(B), 3.04], 0.111, 0.159, M.bianco)
  C.in(1, () => {
    parabola(C, M)
    C.asta([2.65, quota(B) + 0.081, -3.03], [2.65, quota(B) + 0.081, 3.03], 0.078, 0.009, M.zinco)
    // La neve resta sul bordo e non oscura più i tavoli.
    for (const [z, lunghezza, h] of [[-2.2, 1.62, 0.092], [-0.62, 0.84, 0.059], [0.64, 0.95, 0.041], [2.51, 0.81, 0.073]])
      cuscino(C, M, 0.18, h, lunghezza, 2.65, quota(B) + 0.081, z)
    C.tondo([2.66, 0.53, -2.95], [2.66, quota(B) - 0.06, -2.95], 0.045, M.bianco, 8)
    for (const y of [0.83, 2.19]) C.scatola(0.105, 0.028, 0.105, M.zinco, 2.65, y, -2.95)
  })
}

// Chiosco sulla terrazza. Il servizio mantiene la posizione e la profondità
// del banco originario. Il piano della mescita è a 1.545 m.
export function bancoSaxner(C, M) {
  C.smussa([-1.45, 1.5, 1.7], [1.45, 1.5, 1.7], 0.5, 0.09, M.mieleP, 0.014)
  C.scatola(2.713, 0.044, 0.317, M.inox, 0, 1.55, 1.306)
  for (const s of [-1, 1]) {
    const x = s * 1.69
    C.smussa([x, 0.574, 1.548], [x, 2.861, 1.548], 0.157, 0.149, M.vecchio, 0.011)
    C.smussa([x, 2.181, 1.579], [x, 2.794, 2.24], 0.096, 0.101, M.legno)
    C.smussa([x, 2.797, 1.562], [x, 2.797, 2.543], 0.129, 0.136, M.vecchio)
    C.asta([s * 1.256, 1.091, 1.515], [s * 1.256, 1.463, 1.841], 0.077, 0.089, M.vecchio)
  }
  C.in(2, () => {
    // Colonna a due vie. Il vassoio sotto i beccucci lascia passare la luce
    // fra le bacchette della griglia. Il vetro non tocca la griglia.
    C.entro(-0.608, 1.545, 1.566, 0, () => {
      C.tondo([0, 0, 0], [0, 0.036, 0], 0.071, M.ferroA, 10, 0.061)
      C.tondo([0, 0.036, 0], [0, 0.375, 0], 0.047, M.inox, 10, 0.041)
      C.tondo([-0.176, 0.364, 0], [0.176, 0.364, 0], 0.041, M.ottone, 10)
      C.scatola(0.351, 0.009, 0.168, M.ferroA, 0, 0.004, 0.145)
      for (let k = -4; k <= 4; k++) C.scatola(0.022, 0.005, 0.156, M.inox, k * 0.037, 0.011, 0.145)
      for (const s of [-1, 1]) {
        const x = s * 0.108
        C.tondo([x, 0.364, 0.031], [x, 0.364, 0.143], 0.026, M.inox, 7)
        C.tondo([x, 0.364, 0.133], [x, 0.292, 0.161], 0.016, M.inox, 7, 0.009)
        C.tondo([x, 0.373, 0.111], [x, 0.425, 0.104], 0.009, M.ferroA, 6)
        C.tondo([x, 0.421, 0.104], [x, 0.511, 0.092], 0.015, s < 0 ? M.miele : M.rossiccio, 7, 0.021)
      }
    })
    // Stessi bicchieri lavorati e stessa schiuma dei tavoli di Claude.
    boccale(C, M, -0.897, 1.545, 1.747, -0.35, 0.93)
    boccale(C, M, -0.306, 1.545, 1.71, 0.23, 0.95)
    boccale(C, M, 0.311, 1.545, 1.796, 0.07, 0.92)
    boccale(C, M, 0.911, 1.545, 1.74, -0.35, 0.83)
  })
}
