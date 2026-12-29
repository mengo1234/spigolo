// Il guscio unico che tiene insieme i sedili di una panca: schienale, seduta e fianchi in un pezzo solo, da parete a parete.
// Lo usano la cabina intera e quella in deposito (veicoli.js, cabine-deposito.js); le seggiole hanno il loro, senza fianchi.
// Coordinate del veicolo: x di lato, y in alto, z in fondo alla panca. Tutto finisce nelle maglie che ci sono già: colori sui vertici, nessun materiale nuovo.
import * as THREE from 'three'
import { asta, fine, giro, griglia, smussata, tornito } from './veicoli.js'
import { bulloni } from './pezzi-seggiola.js'

export const GUSCIO = 0x8d969e, LISO = 0xc6ccd1, BLU = 0x2b5290, SCURA = 0x1b2430, FILO = 0x0f1f3c, INCAVO = 0x5b646c
const VITE = 0xb4bcc3, NERVO = 0x7c858d, PI = Math.PI
/** Il giro del guscio visto di fianco: [distanza dal centro della cabina, quota, quanto si alza il fianco, colore]. Da 0 a SPORGE è la faccia verso chi siede, il resto il retro. */
export const GIRO = [
  [0.468, -3.250, 0.000, GUSCIO], [0.456, -3.232, 0.010, LISO], [0.466, -3.212, 0.024, LISO], [0.500, -3.160, 0.036, INCAVO], [0.560, -3.132, 0.050, INCAVO], [0.680, -3.136, 0.062, INCAVO],
  [0.790, -3.140, 0.072, INCAVO], [0.848, -3.112, 0.074, INCAVO], [0.876, -3.045, 0.070, INCAVO], [0.882, -2.960, 0.064, INCAVO], [0.889, -2.870, 0.057, INCAVO], [0.897, -2.770, 0.049, INCAVO],
  [0.908, -2.670, 0.040, INCAVO], [0.919, -2.590, 0.029, GUSCIO], [0.931, -2.540, 0.016, GUSCIO], [0.944, -2.514, 0.006, LISO], [0.960, -2.505, 0.000, LISO], [0.974, -2.514, 0, LISO], [0.980, -2.540, 0, GUSCIO],
  [0.980, -2.700, 0, GUSCIO], [0.968, -2.880, 0, GUSCIO], [0.938, -3.050, 0, GUSCIO], [0.880, -3.200, 0, GUSCIO], [0.800, -3.258, 0, GUSCIO], [0.560, -3.264, 0, GUSCIO], [0.490, -3.262, 0, GUSCIO], [0.468, -3.250, 0, GUSCIO],
]
const SPORGE = 16, MEZZA = 0.803 // fin qui stanno le quattro imbottiture
/** Fin dove arriva il guscio di lato a una quota e a una profondità: la parete con i suoi spigoli tondi, meno il rivestimento. */
export function parete(y, d) {
  const [xa, , za] = giro(y, 2, -0.058), [xb] = giro(y, 1, -0.058) // dove comincia e dove finisce lo spigolo
  const r = Math.max(0.01, xb - xa), t = Math.max(0, d - (za - r)); return Math.min(0.925, xa + Math.sqrt(Math.max(0, r * r - t * t)))
}
const verso = (j) => { const a = GIRO[Math.max(0, j - 1)], b = GIRO[Math.min(SPORGE, j + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [-y / l, x / l] }
// il fianco: esce tondo dalla seduta, fa il labbro e scende verso la parete. [quanto è avanti fra imbottiture e parete, quanto è alto]
const FIANCO = [[0, 0], [0.05, 0.16], [0.11, 0.5], [0.2, 0.84], [0.34, 1], [0.55, 1], [0.78, 0.86], [0.94, 0.5], [1, 0.1], [1, 0]]
/** Il guscio della panca dal lato `v` (−1 o 1). `poco`: la forma da media distanza. */
export function guscioPanca(v, poco = false) {
  const J = poco ? [1, 3, 5, 7, 10, 13, 15, 16, 18, 20, 22, 23, 26] : GIRO.map((_, j) => j), F = poco ? [[0, 0], [0.2, 0.84], [0.62, 1], [1, 0]] : FIANCO
  const lato = [...F.map(([u, h]) => [u, h]), [2, 0]], righe = [...lato.map((q) => [-1, ...q]).reverse(), ...(poco ? [] : [[0, 0, 0]]), ...lato.map((q) => [1, ...q])]
  const g = griglia(righe.length - 1, J.length - 1, (i, k) => {
    const [s, u, h] = righe[v < 0 ? i : righe.length - 1 - i], j = J[k], [d, y, alto, colore] = GIRO[j]; if (!s) return [0, y, v * d, colore]
    const X = parete(y, d), testa = u === 2, x = s * (MEZZA + (X - MEZZA) * Math.min(1, u))
    if (testa) return [x, d < 0.86 ? Math.max(y, -3.2) : y, v * (d < 0.86 ? d : Math.min(d, 0.935)), GUSCIO] // la testata chiude il fianco contro la parete
    const [nd, ny] = j <= SPORGE ? verso(j) : [0, 0], q = alto * h
    return [x, y + ny * q, v * (d + nd * q), u > 0.15 && j > 1 && j < SPORGE ? (u > 0.3 && u < 0.6 ? LISO : GUSCIO) : colore]
  })
  return [g, null]
}

/** Un'imbottitura incassata nel guscio: i bordi si infilano sotto il filo del guscio, così fra un posto e l'altro resta un canale e mai una fessura. */
const SED = [[0.500, -3.205], [0.462, -3.195], [0.446, -3.165], [0.446, -3.130], [0.462, -3.103], [0.500, -3.090], [0.580, -3.088], [0.680, -3.098], [0.775, -3.104], [0.828, -3.092], [0.853, -3.045], [0.862, -2.960], [0.869, -2.870], [0.877, -2.770], [0.888, -2.670], [0.900, -2.590], [0.920, -2.548], [0.946, -2.538], [0.964, -2.560]]
const FU = [-1, -0.975, -0.93, -0.84, -0.72, -0.66, -0.62, -0.3, 0, 0.3, 0.62, 0.66, 0.72, 0.84, 0.93, 0.975, 1]
export function imbottitura(x0, v, poco = false) {
  const J = poco ? [1, 3, 5, 8, 10, 13, 15, 17] : SED.map((_, j) => j), U = poco ? [-1, -0.9, 0, 0.9, 1] : FU
  const dietro = (j) => { const a = SED[Math.max(0, j - 1)], b = SED[Math.min(SED.length - 1, j + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [y / l, -x / l] } // dentro il guscio
  return [griglia(U.length - 1, J.length - 1, (i, k) => {
    const u = U[v < 0 ? i : U.length - 1 - i], a = Math.abs(u), j = J[k], [d, y] = SED[j], su = Math.min(1, Math.max(0, (j - 8) / 3)), dentro = j > 4 && j < 16
    const giu = a >= 1 ? 0.034 : a > 0.96 ? 0.013 : a > 0.92 ? 0.004 : 0, [nd, ny] = dietro(j)
    const g = !dentro ? 0 : a > 0.64 && a < 0.96 ? 0.014 * Math.sin((a - 0.64) / 0.32 * PI) : a <= 0.64 ? 0.011 * (1 - (a / 0.64) ** 4) * (j === 13 ? 0.25 : 1) - (j === 7 || j === 8 ? 0.007 * (1 - a) : 0) : 0
    const cucito = a > 0.6 && a < 0.67 || dentro && a < 0.6 && j === 13
    return [x0 + u * 0.197, y + ny * giu + g * (1 - su), v * (d + nd * giu - g * su), poco ? (a > 0.95 || j < 4 || j > 15 ? SCURA : BLU) : cucito ? FILO : a > 0.67 || j < 4 || j > 15 ? SCURA : BLU]
  }), null]
}

/** Il punto del retro a una quota. */
const retro = (y) => { for (let j = 18; j < 22; j++) { const a = GIRO[j], b = GIRO[j + 1]; if (y <= a[1] && y >= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) } return 0.98 }
/** Quello che si vede da fuori: nervature stampate, viti e le staffe che tengono il guscio alla parete. Poi i segni dell'uso. */
export function dietroGuscio(v, poco = false) {
  const P = []
  const costa = (x, w, s) => { const ys = [-2.550, -2.70, -2.88, -3.03], n = [[-0.5, 0], [-0.32, 1], [0.32, 1], [0.5, 0]]; P.push([griglia(3, 3, (i, j) => { const [a, h] = n[v < 0 ? 3 - i : i]; return [x + a * w, ys[j], v * (retro(ys[j]) - 0.003 + h * s * (j === 3 ? 0.35 : 1)), h ? GUSCIO : NERVO] }), null]) }
  for (const x of poco ? [-0.4, 0, 0.4] : [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) costa(x, 0.036, 0.011)
  if (poco) return P
  // due fasce orizzontali fra le coste, le viti nei loro pozzetti e le quattro staffe d'alluminio avvitate sotto il vetro
  for (const y of [-2.62, -2.955]) P.push([smussata(1.42, 0.020, 0.012, 0.003), NERVO, 0, y, v * (retro(y) + 0.001)])
  for (const x of [-0.7, -0.3, 0.3, 0.7]) for (const y of [-2.585, -2.79]) P.push([tornito(0.013, 0.013, 0.004, 14), INCAVO, x, y, v * (retro(y) + 0.001), PI / 2], [tornito(0.0075, 0.0085, 0.006, 6), VITE, x, y, v * (retro(y) + 0.004), PI / 2])
  for (const x of [-0.5, 0.5]) P.push([smussata(0.085, 0.10, 0.008, 0.003), VITE, x, -3.0, v * (retro(-3.0) + 0.006), v * 0.17], [smussata(0.085, 0.010, 0.05, 0.003), VITE, x, -3.052, v * 0.935], ...bulloni([[x - 0.024, -2.985, v * (retro(-2.985) + 0.011)], [x + 0.024, -2.985, v * (retro(-2.985) + 0.011)]], 'z', v, 0.008, 0.008))
  // graffi leggeri: scie sottili come un capello allargato, chiare, sul retro e sul labbro davanti
  const G = [[-0.71, -2.68, 0.09, 0.5], [-0.52, -2.83, 0.06, -0.3], [-0.31, -2.72, 0.11, 0.16], [-0.08, -2.88, 0.07, 0.8], [0.12, -2.67, 0.08, -0.6], [0.29, -2.86, 0.12, 0.1], [0.53, -2.74, 0.06, 1.0], [0.68, -2.90, 0.08, -0.2]]
  for (const [x, y, l, a] of G) P.push([griglia(1, 1, (i, j) => { const t = (v < 0 ? 1 - i : i) - 0.5, X = x + Math.cos(a) * t * l - Math.sin(a) * (j - 0.5) * 0.0016, Y = y + Math.sin(a) * t * l + Math.cos(a) * (0.5 - j) * 0.0016; return [X, Y, v * (retro(Y) + 0.0012), 0xa3abb2] }), null])
  return P
}

/** In basso, dove arrivano gli scarponi: striscie di gomma sul pannello, neve che si scioglie sotto la panca e contro lo zoccolo. */
export function segniScarponi(v) {
  const P = [], z = v * 0.7815
  for (const [x, y, l, a] of [[-0.66, -3.42, 0.07, 0.3], [-0.60, -3.45, 0.05, -0.2], [-0.24, -3.40, 0.06, 0.1], [-0.17, -3.46, 0.09, 0.45], [0.21, -3.44, 0.07, -0.4], [0.58, -3.41, 0.05, 0.2], [0.66, -3.47, 0.08, 0.05]]) if (Math.abs(x) > 0.32 || y > -3.36)
    P.push([griglia(4, 2, (i, j) => { const t = (v < 0 ? i : 4 - i) / 4 - 0.5, s = 0.0045 * (1 - 4 * t * t) * (j - 1); return [x + Math.cos(a) * t * l - Math.sin(a) * s, y + Math.sin(a) * t * l + Math.cos(a) * s + 0.006 * (1 - 4 * t * t), z, 0x3d4349] }), null])
  for (const [x, d, r, h, k] of [[-0.63, 0.70, 0.050, 0.012, 1], [-0.47, 0.60, 0.030, 0.007, 2], [-0.14, 0.66, 0.036, 0.008, 3], [0.18, 0.72, 0.045, 0.011, 4], [0.50, 0.63, 0.034, 0.008, 5]])
    P.push([griglia(12, 3, (i, j) => { const a = -i / 12 * 2 * PI, q = j / 3, R = r * q * (1 + 0.22 * Math.sin(a * 3 + k) + 0.13 * Math.sin(a * 5 + k * 2)); return [x + Math.cos(a) * R, -3.549 + h * (1 - q * q) ** 0.6, v * d + Math.sin(a) * R * 0.8, q > 0.9 ? 0x9fb0bf : 0xe4ebf1] }), null])
  return P
}

/** La panca intera di un lato, pronta per `colorati`. */
export const pancaIntera = (v) => [guscioPanca(v), ...[0, 1, 2, 3].map((k) => imbottitura(-0.6 + k * 0.4, v)), ...dietroGuscio(v), ...segniScarponi(v)]
export const pancaMedia = (v) => [guscioPanca(v, true), ...[0, 1, 2, 3].map((k) => imbottitura(-0.6 + k * 0.4, v, true)), ...dietroGuscio(v, true)]

/** Da lontano i vetri sono pieni e scuri: del retro del guscio resta la striscia chiara fra la scritta sul vetro e il corrimano, com'è da vicino. */
export const RETRO_LONTANO = 0x77828a, RETRO_BASSO = -2.62, RETRO_ALTO = -2.505

/** Il guscio dietro i sedili di una seggiola larga `L`: una vasca sola da un fianco all'altro, dove i posti stanno incassati. */
const VASCA = [[0.160, -3.012], [0.140, -2.998], [-0.150, -2.962], [-0.235, -2.905], [-0.262, -2.800], [-0.284, -2.600], [-0.300, -2.440], [-0.312, -2.372], [-0.330, -2.345], [-0.356, -2.336], [-0.384, -2.348], [-0.398, -2.384], [-0.402, -2.480], [-0.400, -2.640], [-0.378, -2.800], [-0.340, -2.920], [-0.262, -3.010], [-0.120, -3.034], [0.140, -3.026], [0.160, -3.012]]
export function vascaSeggiola(L, base) {
  const c = new THREE.Color(base).lerp(new THREE.Color(0x6b747c), 0.45), orlo = c.clone().lerp(new THREE.Color(LISO), 0.4).getHex(), scuro = c.clone().multiplyScalar(0.7).getHex()
  const M = L / 2, X = [-M, -M + 0.004, -M + 0.02, 0, M - 0.02, M - 0.004, M]
  const P = [[griglia(X.length - 1, VASCA.length - 1, (i, j) => { const [z, y] = VASCA[j], k = [1, 0.5, 0][Math.min(i, X.length - 1 - i)] ?? 0, zc = j < 3 || j > 16 ? z : -0.335, yc = j < 3 || j > 16 ? -3.012 : Math.max(-2.99, Math.min(-2.37, y)); return [X[i], y + (yc - y) * k, z + (zc - z) * k, j > 6 && j < 12 ? orlo : j < 7 ? scuro : c.getHex()] }), null]]
  if (fine()) { const n = Math.max(2, Math.round(L / 0.5)); for (let k = 0; k <= n; k++) { const x = (k / n - 0.5) * (L - 0.16); P.push([asta([x, -2.43, -0.400], [x, -2.79, -0.380], 0.009, 6), scuro]) } } // le nervature del retro
  return P
}
