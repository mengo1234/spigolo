// Gli arredi davanti agli impianti fatti come quelli veri, un pezzo per volta: lamiere piegate con lo spigolo tondo, guarnizioni, cerniere, bulloni, ruote con gomma e cerchio.
// Ognuno si disegna attorno all'origine, con +z davanti e il piede a quota zero. I particolari sotto i tre centimetri stanno in C.in(1): lontano non si disegnano.
import * as THREE from 'three'
import { cuscino } from './edile.js'
import { pezzo, tornio, velo, filo, caso } from './scultura.js'

const PI = Math.PI
/** Il giro di un rettangolo dagli spigoli tondi: 7 punti per angolo. */
const N = 28, giro = (hx, hz, r, i) => { const k = Math.floor((i % N) / 7), a = (k + (i % 7) / 6) * PI / 2, s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k]; r = Math.min(r, hx * 0.98, hz * 0.98); return [s[0] * (hx - r) + Math.cos(a) * r, s[1] * (hz - r) + Math.sin(a) * r] }
/** Un guscio stampato: anelli [y, mezza larghezza, mezza profondità, raggio, spostamento z]. */
export const guscio = (S) => velo((u, v) => { const s = S[Math.round(v * (S.length - 1))], [x, z] = giro(s[1], s[2], s[3], Math.round(u * N)); return [x, s[0], z + (s[4] ?? 0)] }, N, S.length - 1)

function attrezzi(C) {
  const p = (w, h, d, r, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => C.metti(pezzo(w, h, d, r), m, x, y, z, rx, ry, rz)
  /** Vite a testa bombata, con l'asse verso `ry`/`rx`. */
  const vite = (m, x, y, z, r = 0.008, rx = PI / 2, ry = 0, rz = 0) => C.metti(tornio([[r, 0], [r, r * 0.35], [r * 0.72, r * 0.7], [r * 0.3, r * 0.8], [r * 0.28, r * 0.35], [0, r * 0.35]], { lati: 12, duro: true }), m, x, y, z, rx, ry, rz)
  /** Dado esagonale sulla sua rondella, col tirafondo che spunta. */
  const dado = (m, x, y, z, r = 0.017) => { C.metti(tornio([[0, 0], [r * 1.45, 0], [r * 1.45, 0.003], [0, 0.003]], { lati: 18, duro: true }), m, x, y, z); C.metti(new THREE.CylinderGeometry(r * 0.95, r, r * 0.95, 6), m, x, y + 0.003 + r * 0.47, z, 0, x * 9, 0); C.metti(new THREE.CylinderGeometry(r * 0.48, r * 0.5, r * 0.9, 10), m, x, y + 0.003 + r * 1.3, z) }
  const disco = (m, prof, x, y, z, rx = 0, ry = 0, rz = 0, lati = 28) => C.metti(tornio(prof, { lati, duro: true }), m, x, y, z, rx, ry, rz)
  return { p, vite, dado, disco }
}

/** Il cassonetto da 1100 litri: vasca stampata con le costole, bordo risvoltato, coperchio bombato sulle cerniere, perni di sollevamento, quattro ruote che girano. */
export function cassonetto(C, M, colore, seme = 0) {
  const { p, vite, disco } = attrezzi(C), T = (h, o) => M.T('tinta', h, { neve: 0, mosso: 0.02, ...o }), pl = T(colore), nero = T(0x141517), gomma = T(0x1b1c1e), zn = M.zinco, bianco = T(0xe9ebea)
  C.metti(guscio([[0.215, 0.001, 0.001, 0.001], [0.215, 0.44, 0.3, 0.06], [0.222, 0.475, 0.335, 0.075], [0.25, 0.492, 0.352, 0.08], [0.5, 0.52, 0.372, 0.085], [0.93, 0.572, 0.402, 0.09], [0.942, 0.588, 0.418, 0.095], [0.948, 0.612, 0.442, 0.1], [0.958, 0.62, 0.45, 0.1], [1.0, 0.62, 0.45, 0.1], [1.01, 0.612, 0.442, 0.1], [1.012, 0.58, 0.41, 0.09], [0.96, 0.57, 0.4, 0.09]]), pl)
  // le costole della vasca, inclinate come la parete
  const f = Math.atan(0.05 / 0.68), g = Math.atan(0.08 / 0.68)
  for (const l of [1, -1]) { for (const x of [-0.42, -0.25, 0.25, 0.42]) p(0.05, 0.62, 0.03, 0.012, pl, x, 0.585, l * 0.379, l * f); for (const z of [-0.22, 0, 0.22]) p(0.03, 0.62, 0.055, 0.012, pl, l * 0.532, 0.585, z, 0, 0, -l * g); p(0.98, 0.035, 0.03, 0.012, pl, 0, 0.27, l * 0.352) }
  // i perni laterali per l'autocarro, con la flangia imbullonata
  for (const l of [1, -1]) { disco(zn, [[0, 0], [0.062, 0], [0.062, 0.008], [0.03, 0.012], [0.022, 0.016], [0.022, 0.07], [0.03, 0.074], [0.03, 0.084], [0.026, 0.088], [0, 0.088]], l * 0.556, 0.84, 0, 0, 0, -l * PI / 2); C.in(1, () => { for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; vite(zn, l * 0.566, 0.84 + Math.sin(a) * 0.047, Math.cos(a) * 0.047, 0.008, 0, 0, -l * PI / 2) } }) }
  // il coperchio bombato in due scalini, col labbro davanti e le due maniglie incassate
  C.metti(guscio([[1.016, 0.6, 0.43, 0.1], [1.018, 0.634, 0.464, 0.11], [1.024, 0.64, 0.47, 0.112], [1.05, 0.64, 0.47, 0.112], [1.058, 0.632, 0.462, 0.11], [1.075, 0.56, 0.395, 0.1], [1.084, 0.545, 0.38, 0.1], [1.125, 0.5, 0.335, 0.1], [1.14, 0.44, 0.28, 0.1], [1.146, 0.2, 0.12, 0.08], [1.147, 0.001, 0.001, 0.001]]), pl)
  for (const x of [-0.3, 0, 0.3]) p(0.045, 0.02, 0.62, 0.009, pl, x, 1.143, 0)
  for (const x of [-0.33, 0.33]) { C.metti(filo([[x - 0.11, 1.036, 0.462], [x - 0.1, 1.036, 0.512], [x - 0.06, 1.036, 0.528], [x + 0.06, 1.036, 0.528], [x + 0.1, 1.036, 0.512], [x + 0.11, 1.036, 0.462]], 0.013, 10, 26), pl); p(0.3, 0.012, 0.09, 0.005, pl, x, 1.05, 0.44) }
  for (const x of [-0.4, 0.4]) { p(0.11, 0.05, 0.05, 0.012, pl, x, 1.02, -0.475); C.tondo([x - 0.085, 1.028, -0.492], [x + 0.085, 1.028, -0.492], 0.016, zn, 14); p(0.13, 0.02, 0.07, 0.008, pl, x, 1.056, -0.455) }
  // la barra di spinta davanti e dietro
  for (const l of [1, -1]) C.metti(filo([[-0.42, 0.93, l * 0.42], [-0.42, 0.915, l * 0.475], [-0.36, 0.91, l * 0.495], [0, 0.91, l * 0.497], [0.36, 0.91, l * 0.495], [0.42, 0.915, l * 0.475], [0.42, 0.93, l * 0.42]], 0.0125, 10, 40), zn)
  // etichetta con la cornice, tre frecce e catarifrangenti agli spigoli
  C.in(1, () => { C.entro(0, 0, 0, 0, () => { p(0.3, 0.21, 0.006, 0.003, bianco, 0, 0.64, 0.388, f); C.scritta(seme ? 'CARTA · PAPIER' : 'RESTI · RESTMÜLL', 0.27, 0, 0.7, 0.396, { colore: '#20262a', alto: 0.085 }); C.scritta(seme ? 'solo carta e cartone' : 'chiudere il coperchio', 0.25, 0, 0.645, 0.393, { colore: '#4a5358', alto: 0.05 }); for (let k = 0; k < 6; k++) p(0.018, 0.034, 0.003, 0.001, k % 2 ? T(0xc4281e) : bianco, -0.045 + k * 0.018, 0.585, 0.388, f, 0, -0.35) })
    for (const l of [1, -1]) for (const k of [1, -1]) p(0.045, 0.16, 0.004, 0.002, T(k > 0 ? 0xc23a22 : 0xe8e8e2), l * 0.475, 0.8, k * 0.401, k * f) })
  // le ruote: piastra, forcella piegata, gomma tornita, cerchio, freno a pedale su quelle davanti
  for (const [i, [x, z]] of [[-0.37, -0.23], [0.37, -0.23], [-0.37, 0.23], [0.37, 0.23]].entries()) C.entro(x, 0, z, (caso(seme * 7 + i) - 0.5) * 2.4, () => {
    p(0.11, 0.008, 0.095, 0.003, zn, 0, 0.213, 0); disco(zn, [[0, 0.186], [0.036, 0.186], [0.04, 0.192], [0.04, 0.202], [0.032, 0.209], [0, 0.209]], 0, 0, 0)
    for (const l of [1, -1]) { p(0.007, 0.115, 0.055, 0.003, zn, l * 0.034, 0.135, -0.012, 0.18); vite(zn, l * 0.0375, 0.095, -0.024, 0.013, 0, 0, -l * PI / 2) } p(0.074, 0.008, 0.062, 0.003, zn, 0, 0.187, 0)
    disco(gomma, [[0.058, -0.022], [0.086, -0.022], [0.093, -0.017], [0.095, -0.006], [0.095, 0.006], [0.093, 0.017], [0.086, 0.022], [0.058, 0.022]], 0, 0.095, -0.024, 0, 0, PI / 2, 36); disco(bianco, [[0, -0.02], [0.016, -0.02], [0.02, -0.012], [0.05, -0.01], [0.058, -0.02], [0.06, 0], [0.058, 0.02], [0.05, 0.01], [0.02, 0.012], [0.016, 0.02], [0, 0.02]], 0, 0.095, -0.024, 0, 0, PI / 2)
    C.tondo([-0.036, 0.095, -0.024], [0.036, 0.095, -0.024], 0.008, zn, 10); if (z > 0) C.in(1, () => { p(0.05, 0.008, 0.06, 0.003, T(0xb52a1c), 0, 0.165, 0.062, 0.5); p(0.02, 0.008, 0.06, 0.003, zn, 0, 0.178, 0.03, 0.2) })
  })
  C.entro(0, 0, 0, 0, () => cuscino(C, M, 1.02, 0.075, 0.68, 0, 1.135, 0)); C.in(1, () => p(0.1, 0.05, 0.02, 0.008, nero, 0, 1.0, 0.462))
}

/** La sbarra: armadio di lamiera col cappello, sportello con la serratura, mozzo imbullonato, braccio ovale a fasce rifrangenti con la gomma sotto. */
export function sbarra(C, M, { alza = 1.36, lungo = 3.9 } = {}) {
  const { p, vite, dado, disco } = attrezzi(C), T = (b, h) => M.T(b, h, { neve: 0, mosso: 0.015 }), gr = T('tinta', 0xc9ccce), scuro = T('tinta', 0x2a2d31), nero = T('tinta', 0x101113), giallo = T('tinta', 0xf0bd14), bianco = T('tinta', 0xf3f4f2), rosso = T('tinta', 0xc2201a), al = T('metallo', 0xc7cbce), zn = M.zinco, cem = M.T('intonaco', 0xa19e97, { neve: 0 })
  p(0.62, 0.12, 0.56, 0.018, cem, 0, 0.01, 0); p(0.44, 0.012, 0.4, 0.003, zn, 0, 0.077, 0); for (const x of [-0.19, 0.19]) for (const z of [-0.17, 0.17]) dado(zn, x, 0.083, z, 0.012)
  C.metti(guscio([[0.083, 0.17, 0.14, 0.028], [0.085, 0.182, 0.152, 0.03], [0.13, 0.182, 0.152, 0.03], [0.134, 0.176, 0.146, 0.028], [0.14, 0.176, 0.146, 0.028], [1.0, 0.17, 0.14, 0.028], [1.005, 0.16, 0.13, 0.026]]), gr)
  C.metti(guscio([[0.985, 0.165, 0.135, 0.025], [0.987, 0.196, 0.166, 0.034], [0.992, 0.2, 0.17, 0.036], [1.03, 0.2, 0.17, 0.036], [1.052, 0.186, 0.156, 0.045], [1.062, 0.15, 0.12, 0.05], [1.066, 0.001, 0.001, 0.001]]), scuro)
  // lo sportello sul davanti: fuga scura, foglio, cerniere, maniglia a chiave, feritoie piegate
  C.entro(0, 0, 0, 0, () => { p(0.288, 0.704, 0.006, 0.002, nero, 0, 0.55, 0.1415); p(0.276, 0.692, 0.012, 0.004, gr, 0, 0.55, 0.144)
    C.in(1, () => { for (const y of [0.29, 0.81]) { C.tondo([-0.146, y - 0.028, 0.15], [-0.146, y + 0.028, 0.15], 0.0075, zn, 10); p(0.03, 0.05, 0.004, 0.0015, zn, -0.13, y, 0.1515) } p(0.034, 0.12, 0.012, 0.005, scuro, 0.108, 0.56, 0.155); disco(zn, [[0, 0], [0.012, 0], [0.012, 0.006], [0.009, 0.009], [0, 0.009]], 0.108, 0.595, 0.16, PI / 2); p(0.003, 0.012, 0.003, 0.001, nero, 0.108, 0.595, 0.169)
      for (let k = 0; k < 7; k++) { p(0.15, 0.004, 0.008, 0.001, nero, -0.02, 0.27 + k * 0.018, 0.1505); p(0.156, 0.009, 0.011, 0.003, gr, -0.02, 0.277 + k * 0.018, 0.152, 0.55) }
      p(0.17, 0.12, 0.002, 0.001, bianco, -0.02, 0.745, 0.151); C.scritta('ATTENZIONE · ACHTUNG', 0.155, -0.02, 0.775, 0.1535, { colore: '#1a1a1a', alto: 0.036 }); C.scritta('sbarra automatica', 0.15, -0.02, 0.725, 0.1535, { colore: '#b3201a', alto: 0.036 }) }) })
  for (const [k, w] of [-0.13, -0.065, 0, 0.065, 0.13].entries()) C.in(1, () => p(0.05, 0.026, 0.002, 0.001, k % 2 ? bianco : rosso, w, 0.95, 0.1425, 0.007))
  // il mozzo dietro, con la flangia e sei bulloni, il lampeggiante sopra
  disco(scuro, [[0, 0], [0.1, 0], [0.104, 0.004], [0.104, 0.016], [0.1, 0.02], [0.07, 0.024], [0.06, 0.05], [0.06, 0.074], [0, 0.074]], 0, 0.86, -0.138, -PI / 2, 0, 0, 36); C.in(1, () => { for (let k = 0; k < 6; k++) { const a = k * PI / 3; vite(zn, Math.cos(a) * 0.085, 0.86 + Math.sin(a) * 0.085, -0.16, 0.009, -PI / 2) } })
  disco(scuro, [[0, 1.06], [0.045, 1.06], [0.045, 1.085], [0.04, 1.09], [0, 1.09]], 0, 0, 0); disco(M.T('lastra', 0xf0a21c, { neve: 0 }), [[0.036, 1.09], [0.038, 1.1], [0.036, 1.15], [0.026, 1.172], [0, 1.178]], 0, 0, 0)
  // il braccio: gira attorno al mozzo, dritto lungo −x quando è giù
  C.pila.push(C.M4.clone()); C.M4.multiply(new THREE.Matrix4().makeTranslation(0, 0.86, -0.236)).multiply(new THREE.Matrix4().makeRotationZ(-alza))
  const ovale = (x0, x1, m, k = 1) => C.metti(guscio([[x0, 0.001, 0.001, 0.001], [x0, 0.044 * k, 0.019 * k, 0.018], [x1, 0.044 * k, 0.019 * k, 0.018], [x1, 0.001, 0.001, 0.001]]), m, 0, 0, 0, 0, 0, PI / 2)
  p(0.42, 0.13, 0.05, 0.012, scuro, 0.02, 0, 0); C.in(1, () => { for (const x of [-0.15, -0.05, 0.05, 0.15]) for (const y of [-0.042, 0.042]) vite(zn, x, y, -0.026, 0.009, -PI / 2) })
  const n = 9, L = (lungo - 0.12) / n; for (let k = 0; k < n; k++) ovale(0.12 + k * L, 0.12 + (k + 1) * L, k % 2 ? bianco : giallo)
  p(lungo - 0.2, 0.014, 0.022, 0.006, nero, -lungo / 2 - 0.08, -0.049, 0); ovale(lungo - 0.004, lungo + 0.03, nero, 1.06); C.in(1, () => { for (const x of [0.7, 1.7, 2.7]) for (const l of [1, -1]) p(0.1, 0.05, 0.004, 0.001, rosso, -x, 0, l * 0.019) }); ovale(-0.5, -0.18, al, 0.8); p(0.16, 0.12, 0.07, 0.012, scuro, 0.45, 0, 0)
  C.M4 = C.pila.pop()
}

/** Il lettore dei biglietti: colonna piegata in avanti, tettino, schermo nella cornice, fessura illuminata, pulsante d'aiuto, griglia del citofono. */
export function lettore(C, M) {
  const { p, vite, dado, disco } = attrezzi(C), T = (b, h) => M.T(b, h, { neve: 0, mosso: 0.015 }), gr = T('tinta', 0xd3d6d7), scuro = T('tinta', 0x24272b), nero = T('tinta', 0x0d0e10), zn = M.zinco, cem = M.T('intonaco', 0xa19e97, { neve: 0 }), blu = T('tinta', 0x1d4c9a), verde = T('tinta', 0x2f9d52)
  p(0.42, 0.1, 0.4, 0.016, cem, 0, 0.01, 0); p(0.32, 0.01, 0.28, 0.003, zn, 0, 0.066, 0); for (const x of [-0.135, 0.135]) for (const z of [-0.115, 0.115]) dado(zn, x, 0.071, z, 0.01)
  C.metti(guscio([[0.07, 0.125, 0.088, 0.03], [0.11, 0.125, 0.088, 0.03], [0.114, 0.118, 0.082, 0.028], [0.8, 0.118, 0.082, 0.028], [0.86, 0.12, 0.088, 0.03, 0.006], [1.24, 0.12, 0.076, 0.03, -0.012], [1.25, 0.11, 0.066, 0.028, -0.012]]), gr)
  p(0.31, 0.022, 0.29, 0.009, scuro, 0, 1.268, 0.03, 0.14); p(0.012, 0.1, 0.2, 0.004, scuro, -0.127, 1.215, 0.02, 0.05); p(0.012, 0.1, 0.2, 0.004, scuro, 0.127, 1.215, 0.02, 0.05)
  C.entro(0, 0, 0, 0, () => { const z = (y) => 0.094 - (y - 0.86) * 0.079, inc = -0.079
    p(0.196, 0.35, 0.012, 0.006, scuro, 0, 1.04, z(1.04) + 0.002, inc); p(0.15, 0.1, 0.006, 0.003, nero, 0, 1.145, z(1.145) + 0.008, inc); p(0.132, 0.082, 0.003, 0.001, M.luce, 0, 1.145, z(1.145) + 0.011, inc)
    C.in(1, () => { C.scritta('BENVENUTI', 0.11, 0, 1.165, z(1.165) + 0.0145, { colore: '#17324e', alto: 0.014 }); C.scritta('premi il tasto', 0.1, 0, 1.138, z(1.138) + 0.0145, { colore: '#17324e', alto: 0.011 })
      disco(zn, [[0.022, 0], [0.03, 0], [0.03, 0.006], [0.026, 0.01], [0.022, 0.01]], -0.05, 1.035, z(1.035) + 0.008, PI / 2 + inc); disco(verde, [[0.021, 0], [0.021, 0.011], [0.017, 0.014], [0, 0.015]], -0.05, 1.035, z(1.035) + 0.008, PI / 2 + inc)
      p(0.085, 0.03, 0.012, 0.005, zn, 0.045, 1.045, z(1.045) + 0.01, inc); p(0.066, 0.005, 0.004, 0.001, nero, 0.045, 1.045, z(1.045) + 0.017, inc); p(0.07, 0.003, 0.003, 0.001, M.luce, 0.045, 1.058, z(1.058) + 0.0165, inc)
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) C.metti(new THREE.CylinderGeometry(0.0032, 0.0032, 0.002, 8), nero, a * 0.011, 0.93 + b * 0.011, z(0.93 + b * 0.011) + 0.0085, PI / 2 + inc)
      for (const x of [-0.085, 0.085]) for (const y of [0.88, 1.2]) vite(zn, x, y, z(y) + 0.008, 0.005, PI / 2 + inc)
      p(0.14, 0.14, 0.004, 0.002, blu, 0, 0.62, 0.083); C.scritta('P', 0.1, 0, 0.62, 0.0865, { colore: '#ffffff', alto: 0.1 }) }) })
}

/** Una sedia da ufficio vera: razze, ruote, pistone, sedile imbottito, schienale curvo. */
function sedia(C, M) {
  const { p, disco } = attrezzi(C), T = (h) => M.T('tinta', h, { neve: 0, mosso: 0 }), nero = T(0x17181a), tela = T(0x2d3a4a)
  for (let k = 0; k < 5; k++) C.entro(0, 0, 0, k * PI * 0.4, () => { p(0.045, 0.028, 0.24, 0.01, nero, 0, 0.09, 0.13, 0.12); disco(nero, [[0, -0.018], [0.022, -0.018], [0.026, -0.01], [0.026, 0.01], [0.022, 0.018], [0, 0.018]], 0, 0.028, 0.24, 0, 0, PI / 2, 16) })
  C.tondo([0, 0.09, 0], [0, 0.3, 0], 0.028, nero, 14); C.tondo([0, 0.3, 0], [0, 0.44, 0], 0.016, M.inox, 12); p(0.2, 0.03, 0.2, 0.01, nero, 0, 0.445, 0)
  C.metti(guscio([[0.455, 0.001, 0.001, 0.001], [0.457, 0.2, 0.19, 0.08], [0.47, 0.225, 0.215, 0.09], [0.505, 0.228, 0.218, 0.095], [0.525, 0.21, 0.2, 0.09], [0.532, 0.12, 0.12, 0.08], [0.528, 0.001, 0.001, 0.001]]), tela)
  C.metti(velo((u, v) => { const a = u * PI * 2, b = v * PI, x = Math.cos(a) * Math.sin(b) ** 0.45, y = -Math.cos(b), k = (s) => Math.sign(s) * Math.abs(s) ** 0.7; return [k(x) * 0.2, 0.78 + k(y) * 0.23, -0.235 + Math.sin(a) * Math.sin(b) ** 0.45 * 0.03 + 0.5 * (k(x) * 0.2) ** 2 * 2] }, 28, 16), tela); p(0.05, 0.3, 0.014, 0.005, nero, 0, 0.6, -0.262, 0.05); p(0.05, 0.014, 0.16, 0.005, nero, 0, 0.455, -0.19)
}

/** La garitta del parcheggio: telaio d'alluminio, vetri incassati nella guarnizione, pannelli grecati, porta con la maniglia, sportello scorrevole, gronda e pluviale; dentro si lavora. */
export function garitta(C, M) {
  const { p, vite, disco } = attrezzi(C), T = (b, h, o) => M.T(b, h, { neve: 0, mosso: 0.012, ...o }), te = T('metallo', 0xd9dddf), an = T('tinta', 0x3a4046), az = T('tinta', 0x6f9ab8), gomma = T('tinta', 0x121314), bianco = T('tinta', 0xf0f1ef), cem = M.T('intonaco', 0xa19e97, { neve: 0 }), pav = T('tinta', 0x4c4a48), nero = T('tinta', 0x15171a), zn = M.zinco
  const W = 1.6, D = 1.4, H = 2.34, S = 0.07, B = 0.95
  p(W + 0.24, 0.14, D + 0.24, 0.02, cem, 0, 0.01, 0); p(W - 0.02, 0.03, D - 0.02, 0.004, pav, 0, 0.092, 0)
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p(S, H - 0.08, S, 0.014, te, x * (W - S) / 2, 0.08 + (H - 0.08) / 2, z * (D - S) / 2); C.in(1, () => { p(0.12, 0.05, 0.12, 0.006, zn, x * (W - S) / 2, 0.1, z * (D - S) / 2) }) }
  for (const [w, d, g, tipo] of [[W, D, 0, 'sportello'], [W, D, PI, 'fisso'], [D, W, PI / 2, 'porta'], [D, W, -PI / 2, 'fisso']]) C.entro(0, 0, 0, g, () => {
    const z = d / 2 - S / 2, a = w / 2 - S, L = a * 2, corre = (y, h = 0.05, s = 0.055) => p(L + 0.004, h, s, 0.009, te, 0, y, z)
    /** Un vetro nella sua cornice con la guarnizione. */
    const vetro = (x0, x1, y0, y1, q = z) => { const m = (x0 + x1) / 2, n = (y0 + y1) / 2, lw = x1 - x0, lh = y1 - y0; for (const s of [1, -1]) { p(lw, 0.012, 0.024, 0.003, gomma, m, n + s * (lh / 2 - 0.006), q); p(0.012, lh, 0.024, 0.003, gomma, m + s * (lw / 2 - 0.006), n, q) } const e = 0.01; C.quad(M.lastra, [x0 + e, y0 + e, q + 0.003], [x1 - e, y0 + e, q + 0.003], [x1 - e, y1 - e, q + 0.003], [x0 + e, y1 - e, q + 0.003]) }
    /** Il pannello cieco: foglio con le greche e due viti per lato. */
    const pannello = (x0, x1, y0, y1) => { const m = (x0 + x1) / 2, n = (y0 + y1) / 2, lw = x1 - x0, lh = y1 - y0; p(lw, lh, 0.03, 0.004, az, m, n, z); const k = Math.max(3, Math.round((lw - 0.06) / 0.075)); for (let i = 0; i < k; i++) p(0.034, lh - 0.09, 0.014, 0.006, az, x0 + 0.05 + (i + 0.5) * (lw - 0.1) / k, n, z + 0.017); C.in(1, () => { for (const x of [x0 + 0.022, x1 - 0.022]) for (const y of [y0 + 0.025, y1 - 0.025]) vite(zn, x, y, z + 0.015, 0.006) }) }
    corre(0.115, 0.07); corre(H - 0.035, 0.07)
    if (tipo === 'porta') { // l'anta in due specchi, le cerniere, la maniglia lunga con la rosetta
      p(0.05, H - 0.2, 0.055, 0.009, te, a - 0.32, H / 2 + 0.04, z); pannello(a - 0.295, a, 0.15, B); p(0.3, 0.05, 0.055, 0.009, te, a - 0.15, B + 0.02, z); vetro(a - 0.295, a, B + 0.045, H - 0.07)
      const x0 = -a + 0.008, x1 = a - 0.35, q = z + 0.012; for (const x of [x0 + 0.03, x1 - 0.03]) p(0.06, H - 0.24, 0.045, 0.01, te, x, H / 2 + 0.035, q); for (const y of [0.2, B + 0.02, H - 0.105]) p(x1 - x0 - 0.1, 0.075, 0.043, 0.01, te, (x0 + x1) / 2, y, q)
      p(x1 - x0 - 0.12, B - 0.22, 0.028, 0.004, az, (x0 + x1) / 2, 0.6, q); vetro(x0 + 0.06, x1 - 0.06, B + 0.055, H - 0.14, q)
      C.metti(filo([[x1 - 0.03, 1.0, q + 0.02], [x1 - 0.03, 1.0, q + 0.065], [x1 - 0.03, 1.03, q + 0.075], [x1 - 0.03, 1.27, q + 0.075], [x1 - 0.03, 1.3, q + 0.065], [x1 - 0.03, 1.3, q + 0.02]], 0.0105, 12, 30), M.inox); C.in(1, () => { for (const y of [0.32, 1.15, H - 0.28]) { C.tondo([x0 - 0.004, y - 0.045, q + 0.026], [x0 - 0.004, y + 0.045, q + 0.026], 0.011, zn, 12) } disco(zn, [[0, 0], [0.017, 0], [0.017, 0.005], [0.01, 0.009], [0, 0.009]], x1 - 0.03, 0.93, q + 0.022, PI / 2); p(0.32, 0.11, 0.004, 0.002, bianco, (x0 + x1) / 2, 1.72, q + 0.008); C.scritta('Parcheggio · Parkplatz', 0.28, (x0 + x1) / 2, 1.745, q + 0.0115, { colore: '#1d4c9a', alto: 0.024 }); C.scritta('8 – 17', 0.16, (x0 + x1) / 2, 1.7, q + 0.0115, { colore: '#20262a', alto: 0.03 }) })
      return
    }
    pannello(-a, 0, 0.15, B); pannello(0, a, 0.15, B); p(0.045, B - 0.12, 0.05, 0.008, te, 0, 0.53, z); corre(B + 0.02)
    if (tipo === 'sportello') { // due lastre che scorrono sui binari, una tirata a metà, e la mensola d'acciaio per i soldi
      const Q = 1.86; corre(Q); vetro(-a, a, Q + 0.025, H - 0.07); p(L, 0.012, 0.05, 0.003, zn, 0, B + 0.05, z); const anta = (x0, x1, q) => { for (const x of [x0 + 0.014, x1 - 0.014]) p(0.028, Q - B - 0.07, 0.018, 0.004, te, x, (Q + B) / 2 + 0.008, q); for (const y of [B + 0.07, Q - 0.04]) p(x1 - x0 - 0.05, 0.028, 0.017, 0.004, te, (x0 + x1) / 2, y, q); vetro(x0 + 0.028, x1 - 0.028, B + 0.084, Q - 0.054, q) }
      anta(-a, 0.03, z - 0.012); anta(-0.3, a - 0.33, z + 0.012); p(0.9, 0.018, 0.24, 0.006, M.inox, 0, B + 0.03, z + 0.13); for (const x of [-0.35, 0.35]) { p(0.02, 0.12, 0.012, 0.003, zn, x, B - 0.04, z + 0.04); C.metti(filo([[x, B - 0.09, z + 0.045], [x, B - 0.04, z + 0.11], [x, B + 0.018, z + 0.21]], 0.007, 8, 14), zn) }
    } else { p(0.045, H - B - 0.1, 0.05, 0.008, te, 0, (H + B) / 2, z); vetro(-a, -0.022, B + 0.045, H - 0.07); vetro(0.022, a, B + 0.045, H - 0.07) }
  })
  // il tetto: soffitto, fascia piegata col gocciolatoio, gronda dietro e il pluviale che scende allo spigolo
  C.metti(guscio([[H - 0.012, W / 2 + 0.1, D / 2 + 0.1, 0.03], [H - 0.01, W / 2 + 0.2, D / 2 + 0.2, 0.05], [H - 0.004, W / 2 + 0.215, D / 2 + 0.215, 0.055], [H + 0.1, W / 2 + 0.215, D / 2 + 0.215, 0.055], [H + 0.106, W / 2 + 0.235, D / 2 + 0.235, 0.06], [H + 0.132, W / 2 + 0.235, D / 2 + 0.235, 0.06], [H + 0.138, W / 2 + 0.22, D / 2 + 0.22, 0.055], [H + 0.15, 0.001, 0.001, 0.001]]), an); C.quad(bianco, [-W / 2 - 0.1, H - 0.011, D / 2 + 0.1], [-W / 2 - 0.1, H - 0.011, -D / 2 - 0.1], [W / 2 + 0.1, H - 0.011, -D / 2 - 0.1], [W / 2 + 0.1, H - 0.011, D / 2 + 0.1])
  C.metti(filo([[-W / 2 - 0.12, H, -D / 2 - 0.13], [-W / 2 - 0.12, H - 0.08, -D / 2 - 0.13], [-W / 2 - 0.045, H - 0.17, -D / 2 - 0.045], [-W / 2 - 0.045, H - 0.3, -D / 2 - 0.045], [-W / 2 - 0.045, 0.3, -D / 2 - 0.045], [-W / 2 - 0.07, 0.2, -D / 2 - 0.1]], 0.025, 14, 60), zn); C.in(1, () => { for (const y of [0.6, 1.4, 2.0]) disco(zn, [[0.026, -0.012], [0.031, -0.012], [0.031, 0.012], [0.026, 0.012]], -W / 2 - 0.045, y, -D / 2 - 0.045) })
  cuscino(C, M, W + 0.36, 0.17, D + 0.36, 0, H + 0.13, 0)
  // dentro: il banco, lo schermo sul suo piede, tastiera, cassa, tazza, carte, lume, stufetta e la sedia
  C.in(1, () => {
    const z = D / 2 - 0.34, Y = 0.93; C.metti(pezzo(W - 0.18, 0.03, 0.44, 0.007), M.miele, 0, Y, z); p(0.03, 0.8, 0.4, 0.006, bianco, -W / 2 + 0.14, 0.52, z); p(0.36, 0.55, 0.38, 0.01, bianco, W / 2 - 0.32, 0.4, z); for (const y of [0.24, 0.42, 0.58]) { p(0.34, 0.012, 0.01, 0.003, nero, W / 2 - 0.32, y - 0.08, z - 0.19); p(0.1, 0.012, 0.016, 0.004, zn, W / 2 - 0.32, y, z - 0.197) }
    C.entro(-0.34, Y + 0.015, z - 0.02, PI - 0.25, () => { p(0.2, 0.012, 0.15, 0.005, nero, 0, 0.006, 0); p(0.035, 0.16, 0.018, 0.006, nero, 0, 0.09, -0.01); p(0.44, 0.27, 0.022, 0.008, nero, 0, 0.24, 0.015, -0.08); p(0.41, 0.235, 0.003, 0.001, M.luce, 0, 0.243, 0.027, -0.08) })
    C.entro(-0.34, Y + 0.016, z - 0.17, PI - 0.05, () => { p(0.34, 0.014, 0.12, 0.004, nero, 0, 0.007, 0); for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) p(0.018, 0.006, 0.02, 0.002, T('tinta', 0x2b2e33), -0.146 + k * 0.0225, 0.016, -0.036 + r * 0.024) })
    p(0.3, 0.09, 0.3, 0.008, T('tinta', 0xc6c8c8), 0.2, Y + 0.06, z - 0.01); p(0.28, 0.06, 0.004, 0.002, bianco, 0.2, Y + 0.055, z - 0.162); p(0.27, 0.012, 0.27, 0.005, nero, 0.2, Y + 0.109, z - 0.01); for (let k = 0; k < 9; k++) p(0.012, 0.045, 0.004, 0.0015, nero, 0.1 + k * 0.025, Y + 0.06, z + 0.141); p(0.09, 0.022, 0.09, 0.006, zn, 0.12, Y + 0.12, z + 0.03); C.metti(filo([[0.3, Y + 0.04, z + 0.14], [0.34, Y + 0.02, z + 0.2], [0.42, Y + 0.02, z + 0.21]], 0.004, 8, 20), nero); disco(zn, [[0, 0], [0.012, 0], [0.012, 0.006], [0, 0.006]], 0.3, Y + 0.055, z - 0.164, -PI / 2)
    C.entro(0.5, Y + 0.015, z - 0.08, 0.6, () => { C.metti(tornio([[0, 0], [0.036, 0], [0.04, 0.006], [0.041, 0.09], [0.038, 0.093], [0.036, 0.088], [0.035, 0.012], [0, 0.01]], { lati: 24, duro: true }), T('tinta', 0xb3241d)); C.metti(filo([[0.04, 0.075, 0], [0.066, 0.07, 0], [0.068, 0.035, 0], [0.04, 0.025, 0]], 0.0055, 8, 18), T('tinta', 0xb3241d)) })
    for (let k = 0; k < 4; k++) p(0.15, 0.002, 0.21, 0.0008, bianco, 0.52 + caso(k) * 0.02, Y + 0.018 + k * 0.0024, z + 0.13, 0, caso(k + 5) * 0.3); C.entro(0.02, 0.1, -0.14, 2.7, () => sedia(C, M))
    C.entro(-W / 2 + 0.2, 0.108, -D / 2 + 0.28, 0.7, () => { p(0.36, 0.34, 0.09, 0.02, bianco, 0, 0.2, 0); for (let k = 0; k < 9; k++) p(0.31, 0.008, 0.01, 0.003, nero, 0, 0.09 + k * 0.027, 0.046); for (const x of [-0.13, 0.13]) p(0.03, 0.03, 0.16, 0.008, nero, x, 0.016, 0) })
    // il giaccone appeso e il calendario sul montante
    p(0.05, 0.03, 0.02, 0.006, zn, 0.5, 1.95, -D / 2 + 0.08); giaccone(C, T, 0.5, 1.93, -D / 2 + 0.16)
    p(1.0, 0.022, 0.11, 0.008, bianco, 0, H - 0.03, 0.05); p(0.94, 0.006, 0.08, 0.002, M.luce, 0, H - 0.044, 0.05)
  }); C.lume(0, 2.0, 0.9, 2.2, '#ffe9cf', { forza: 0.7 })
}

/** Un piumino da lavoro appeso al gancio: trapunte gonfie con le grinze, collo, cerniera, due maniche e la banda che riflette. */
function giaccone(C, T, x, y, z) {
  const blu = T('tinta', 0x1f3f6b), trapunta = (v, n) => Math.abs(Math.sin(v * n * PI)) ** 0.55, grinza = (a, v) => Math.sin(a * 11 + 9 * Math.sin(v * 17)) * 0.0022 + Math.sin(a * 23 + v * 31) * 0.0011
  C.metti(velo((u, v) => { const a = u * PI * 2, r = 0.062 + 0.085 * v ** 0.5 - 0.012 * v * v, g = r + 0.017 * trapunta(v, 9) + grinza(a, v) + 0.008 * Math.sin(a * 3 + v * 2) * v; return [x + Math.cos(a) * g * 1.32, y - v * 0.70, z + Math.sin(a) * g * 0.6] }, 72, 100), blu)
  for (const l of [-1, 1]) C.metti(velo((u, v) => { const a = u * PI * 2, r = 0.052 - 0.012 * v + 0.011 * trapunta(v, 8) + grinza(a, v) - (v > 0.94 ? 0.014 : 0); return [x + l * (0.13 + 0.07 * Math.sqrt(v) + 0.012 * Math.sin(v * 4)) + Math.cos(a) * r, y - 0.07 - v * 0.60, z + 0.02 + Math.sin(a) * r] }, 32, 80), blu)
  C.metti(velo((u, v) => { const a = u * PI * 2; return [x + Math.cos(a) * (0.072 + 0.012 * v), y + 0.045 - v * 0.075, z + Math.sin(a) * (0.045 + 0.01 * v)] }, 32, 5), T('tinta', 0x16243c)); C.metti(pezzo(0.012, 0.62, 0.006, 0.002), T('tinta', 0x15171a), x, y - 0.36, z + 0.104, -0.05)
  C.metti(velo((u, v) => { const a = u * PI * 2, r = 0.157 + grinza(a, 0.62); return [x + Math.cos(a) * r * 1.325, y - 0.43 - v * 0.05, z + Math.sin(a) * r * 0.612] }, 72, 1), T('tinta', 0xc9ced0))
}
/** Il lampione a braccio: piastra coi tirafondi, sportello, collare, braccio curvo d'un pezzo, armatura a led con le alette. */
export function lampione(C, M) {
  const { p, vite, dado, disco } = attrezzi(C), zn = M.zinco, T = (b, h) => M.T(b, h, { neve: 0, mosso: 0 }), an = T('tinta', 0x2c3035), cem = M.T('intonaco', 0xa19e97, { neve: 0 })
  p(0.52, 0.12, 0.52, 0.02, cem, 0, -0.03, 0); p(0.34, 0.018, 0.34, 0.005, zn, 0, 0.039, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) dado(zn, x * 0.128, 0.048, z * 0.128, 0.014)
  for (let k = 0; k < 4; k++) C.entro(0, 0, 0, k * PI / 2, () => C.metti(new THREE.ExtrudeGeometry(new THREE.Shape([[0.07, 0], [0.145, 0], [0.145, 0.015], [0.085, 0.13], [0.07, 0.13]].map((q) => new THREE.Vector2(...q))), { depth: 0.008, bevelEnabled: false }), zn, 0, 0.048, -0.004))
  disco(zn, [[0.088, 0.04], [0.088, 0.95], [0.092, 0.955], [0.092, 0.985], [0.086, 0.995], [0.064, 1.04], [0.06, 1.06], [0.05, 4.4], [0.046, 5.36]], 0, 0, 0, 0, 0, 0, 32)
  C.in(1, () => { p(0.092, 0.292, 0.01, 0.004, T('tinta', 0x15171a), 0, 0.55, 0.0835); p(0.084, 0.284, 0.012, 0.005, zn, 0, 0.55, 0.0855); for (const y of [0.435, 0.665]) vite(zn, 0, y, 0.0915, 0.009); p(0.05, 0.03, 0.003, 0.001, T('tinta', 0xe8c42a), 0, 0.78, 0.0885); C.scritta('14', 0.05, 0, 1.62, 0.062, { colore: '#23282c', alto: 0.05 }) })
  const G = Array.from({ length: 11 }, (_, k) => { const t = k / 10 * PI / 2; return [0, 5.34 + 0.78 * Math.sin(t), -1.25 * (1 - Math.cos(t))] }); C.metti(filo(G, 0.03, 16, 44), zn); disco(zn, [[0.046, 5.3], [0.054, 5.302], [0.054, 5.4], [0.036, 5.42]], 0, 0, 0)
  // l'armatura: guscio affusolato, alette sopra, vetro piano coi led sotto
  C.entro(0, 6.12, -1.25, 0, () => { C.metti(guscio([[-0.02, 0.03, 0.03, 0.028], [0.06, 0.045, 0.034, 0.03], [0.1, 0.08, 0.038, 0.034], [0.18, 0.125, 0.042, 0.038], [0.56, 0.13, 0.042, 0.038], [0.66, 0.11, 0.034, 0.032], [0.7, 0.05, 0.016, 0.014], [0.705, 0.001, 0.001, 0.001]]), an, 0, 0, 0, -PI / 2 - 0.03)
    C.in(1, () => { for (let k = -4; k <= 4; k++) p(0.008, 0.028, 0.3, 0.003, an, k * 0.024, 0.055, -0.36, 0.03) }); p(0.19, 0.008, 0.34, 0.003, M.T('lastra', 0xdde6ec, { neve: 0 }), 0, -0.036, -0.38, 0.03); for (let a = -1; a <= 1; a++) for (let b = 0; b < 5; b++) C.metti(new THREE.CylinderGeometry(0.017, 0.022, 0.008, 12), M.luce, a * 0.055, -0.042 + b * 0.002, -0.25 - b * 0.065, 0.03) })
  C.lume(0, 5.6, -1.6, 4.5, '#ffe2b4', { giu: 1, forza: 1.1 })
}

/** Il cordolo dell'aiuola: blocchi di porfido spaccato, uno diverso dall'altro, con le fughe strette. */
export function cordolo(C, M, w, d) {
  const gira = [[-w / 2, d / 2, 0, w], [w / 2, -d / 2, PI, w], [w / 2, d / 2, PI / 2, d], [-w / 2, -d / 2, -PI / 2, d]]
  let s = 3; for (const [x, z, g, L] of gira) C.entro(x, 0, z, g, () => { const n = Math.round(L / 0.42), T = Array.from({ length: n }, () => 0.8 + caso(++s) * 0.45), k = L / T.reduce((a, b) => a + b); let u = 0
    for (const t of T) { const l = t * k, h = 0.34 + (caso(++s) - 0.5) * 0.03, q = 0.17 + caso(++s) * 0.025, m = M.T('conci', [0xa39b92, 0x978a80, 0xada69c, 0x8e8782][Math.floor(caso(s * 3.1) * 4)], { neve: 0.12 })
      // la faccia a spacco: un reticolo mosso e gli spigoli rosicati
      const seme = s * 1.7, F = velo((a, b) => { const A = Math.round(a * 28), [e, f] = giro(l / 2 - 0.004, q / 2, 0.022, A), y = [0, 0, 0.12, 0.5, 0.86, 1, 1][Math.round(b * 6)], chiude = b > 0.99 || b < 0.01 ? 0.02 : 1, r = (caso(Math.round((e + 9) * 21) * 3.1 + Math.round(b * 6) * 7.7 + seme) - 0.5) * 0.014 * (A % 28 ? 1 : 0); return [e * chiude, y * h - 0.05 + (b > 0.8 ? (caso(A % 28 + seme) - 0.5) * 0.008 : 0), (f + r) * chiude] }, 28, 6)
      C.metti(F, m, u + l / 2, 0, -q / 2 + (caso(++s) - 0.5) * 0.012); u += l } })
  cuscino(C, M, w - 0.32, 0.18, d - 0.32, 0, 0.19, 0)
}

/** Il cavalletto pubblicitario: due cornici a scatto con gli angolari, manifesto dietro il foglio, cerniera, catenella, piedini di gomma. */
export function cavalletto(C, M, righe) {
  const { p, vite, disco } = attrezzi(C), T = (b, h) => M.T(b, h, { neve: 0, mosso: 0.01 }), al = T('metallo', 0xc9cdd0), blu = T('tinta', 0x163e86), giallo = T('tinta', 0xf2bd1d), gomma = T('tinta', 0x141517), W = 0.64, H = 1.02, A = 0.25
  for (const l of [0, PI]) C.entro(0, 0, 0, l, () => { C.pila.push(C.M4.clone()); C.M4.multiply(new THREE.Matrix4().makeTranslation(0, 1.06, 0.018)).multiply(new THREE.Matrix4().makeRotationX(-A))
    // da qui y = 0 è la cerniera e si scende lungo l'anta
    p(W - 0.04, H - 0.04, 0.008, 0.002, blu, 0, -H / 2, 0.004); for (const x of [-1, 1]) { p(0.034, H - 0.062, 0.02, 0.007, al, x * (W / 2 - 0.017), -H / 2, 0.01); p(0.03, 0.06, 0.018, 0.006, al, x * (W / 2 - 0.017), -H - 0.025, 0.006); p(0.036, 0.022, 0.03, 0.007, gomma, x * (W / 2 - 0.017), -H - 0.056, 0.006) }
    for (const y of [0, -H]) p(W - 0.062, 0.034, 0.02, 0.007, al, 0, y + (y ? 0.017 : -0.017), 0.01); C.in(1, () => { for (const x of [-1, 1]) for (const y of [-0.017, -H + 0.017]) { p(0.046, 0.046, 0.024, 0.009, al, x * (W / 2 - 0.02), y, 0.01); vite(M.zinco, x * (W / 2 - 0.02), y, 0.022, 0.006) } })
    p(W - 0.08, 0.2, 0.002, 0.0008, giallo, 0, -0.145, 0.0095); C.in(1, () => { for (const [t, w, y, a, c, solo] of righe) if (!solo || !l) C.scritta(t, w, 0, y, 0.0125, { colore: c, alto: a }) }); C.M4 = C.pila.pop() })
  C.in(1, () => { for (const x of [-0.22, 0.22]) C.tondo([x - 0.045, 1.062, 0], [x + 0.045, 1.062, 0], 0.011, M.zinco, 12); for (const x of [-0.29, 0.29]) for (let k = 0; k < 12; k++) { const t = (k + 0.5) / 12, z = -0.15 + t * 0.3, y = 0.5 - 0.035 * Math.sin(t * PI); C.metti(new THREE.TorusGeometry(0.0095, 0.0022, 6, 12), M.zinco, x, y, z, k % 2 ? 0 : PI / 2, PI / 2) } })
}

/** Il tombino di ghisa: telaio, coperchio coi rilievi a griglia, due fori per il gancio. */
export function tombino(C, M) {
  const { p, disco } = attrezzi(C), g = M.T('metallo', 0x4b4a48, { neve: 0 }), r = M.T('metallo', 0x65625f, { neve: 0 }), nero = M.T('tinta', 0x0c0c0c, { neve: 0 })
  disco(g, [[0.4, -0.03], [0.4, 0.002], [0.396, 0.006], [0.355, 0.006], [0.352, 0.002], [0.352, -0.01]], 0, 0, 0, 0, 0, 0, 56); disco(g, [[0, 0.001], [0.33, 0.001], [0.332, 0.007], [0.346, 0.007], [0.348, 0.003], [0.348, -0.012]], 0, 0, 0, 0, 0, 0, 56); disco(nero, [[0.346, -0.03], [0.346, -0.008], [0.354, -0.008], [0.354, -0.03]], 0, 0, 0, 0, 0, 0, 56)
  for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const x = a * 0.055, z = b * 0.055; if (Math.hypot(x, z) < 0.3 && Math.hypot(Math.abs(x) - 0.22, z) > 0.04) p((a + b) % 2 ? 0.044 : 0.016, 0.008, (a + b) % 2 ? 0.016 : 0.044, 0.003, r, x, 0.003, z) }
  for (const x of [-0.22, 0.22]) { disco(g, [[0.018, 0.001], [0.02, 0.007], [0.03, 0.007], [0.032, 0.001]], x, 0, 0); disco(nero, [[0, -0.02], [0.018, -0.02], [0.018, 0.0016], [0, 0.0016]], x, 0, 0) }
}
