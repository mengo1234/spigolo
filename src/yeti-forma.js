// La forma dello yeti, senza grafica: gira anche in un lavoratore a parte (yeti.worker.js). Metri; il davanti è +z; adulto 2,9 m, il cucciolo ha le stesse misure e lo rimpicciolisce chi lo usa.
// Corpo, testa, mandibola, mani e piedi si scolpiscono a parte, ognuno con la finezza che gli serve; il pelo copre le giunte.
import * as THREE from 'three'
import { occhioNellaPelle } from './mammut-occhio.js'
import { F, fondiForme, scolpisciPiano, nuvole, caso } from './scultura.js'

const { sin, cos, abs, max, min, hypot, PI, exp } = Math, V = (...a) => new THREE.Vector3(...a), { osso, uovo } = F
const liscio = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, lim = (x, a, b) => min(b, max(a, x))
/** Le ossa: braccia (spalla, gomito, polso) sinistra 4–6 e destra 7–9, gambe 10–12 e 13–15. */
export const BACINO = 0, BUSTO = 1, TESTA = 2, MAND = 3, BR = [4, 7], AV = [5, 8], MANO = [6, 9], COS = [10, 13], GAM = [11, 14], PIEDE = [12, 15], CIGLIA = 16, PALP = 17

/** Misure e ossa di un'età: 0 cucciolo (testone, corna appena spuntate, gambe corte), 1 adulto. ossa: [padre, dove gira, dove finisce]. */
export function misureYeti(e) {
  const m = (b, a) => b + (a - b) * e, Y = (y) => m(y * 0.87 + max(0, y - 1.46) * 0.16, y), h = m(1.52, 1), N = [0, 2.26, 0.12], T = ([x, y, z]) => [x * h, Y(N[1]) + (y - N[1]) * h, N[2] + (z - N[2]) * h]
  const OCCHIO = [m(0.098, 0.091), m(2.528, 2.546), m(0.598, 0.634)]
  const spalla = (l) => [l * m(0.56, 0.74), Y(2.14), 0], gomito = (l) => [l * m(0.80, 1.08), m(1.51, 1.46), 0.01], polso = (l) => [l * m(0.92, 1.25), m(1.08, 0.82), 0.08], punta = (l) => [l * m(0.95, 1.29), m(0.76, 0.50), 0.12]
  const anca = (l) => [l * m(0.27, 0.32), Y(1.1), 0], ginocchio = (l) => [l * m(0.32, 0.37), Y(0.62), 0.05], caviglia = (l) => [l * m(0.34, 0.40), 0.16, 0]
  const ossa = [[-1, [0, Y(1.16), 0], [0, Y(1.4), 0]], [0, [0, Y(1.46), 0], [0, Y(2.2), -0.02]], [1, T([0, 2.32, 0.24]), T([0, 2.52, 0.42])], [2, T([0, 2.33, 0.44]), T([0, 2.24, 0.64])]]
  for (const l of [-1, 1]) ossa.push([1, spalla(l), gomito(l)], [ossa.length, gomito(l), polso(l)], [ossa.length + 1, polso(l), punta(l)])
  for (const l of [-1, 1]) ossa.push([0, anca(l), ginocchio(l)], [ossa.length, ginocchio(l), caviglia(l)], [ossa.length + 1, caviglia(l), [l * m(0.36, 0.42), 0.06, 0.3]])
  ossa.push([2, T([0, 2.60, 0.46]), T([0, 2.62, 0.66])], [2, T(OCCHIO), T([OCCHIO[0], OCCHIO[1], OCCHIO[2] + 0.05])])
  ossa[PALP][1][0] = ossa[PALP][2][0] = 0
  return { e, m, Y, T, h, O: OCCHIO, ossa, spalla, gomito, polso, anca, ginocchio, caviglia, occhio: (l) => T([l * OCCHIO[0], OCCHIO[1], OCCHIO[2]]), gamba: m(0.85, 1) }
}

function corpo(K) {
  const { m, Y } = K, g = m(0.72, 1), L = [
    uovo([0, Y(1.17), -0.03], [0.50 * g, 0.36, 0.40]), uovo([0, Y(1.46), m(0.10, 0.08)], [m(0.52, 0.57), m(0.44, 0.42), m(0.49, 0.46)]), uovo([0, Y(1.92), 0.02], [0.74 * g, 0.46, 0.49]), uovo([0, Y(2.24), -0.16], [0.54 * g, 0.31, 0.37]),
    osso([0, Y(2.18), 0.02], [0, Y(2.42), 0.22], 0.31, 0.24)]
  for (const l of [-1, 1]) {
    const s = K.spalla(l), a = K.gomito(l), p = K.polso(l), n = K.anca(l), q = K.ginocchio(l), c = K.caviglia(l), tra = (u, v, t, dx = 0, dz = 0) => [u[0] + (v[0] - u[0]) * t + dx, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t + dz]
    L.push(uovo([l * 0.28 * g, Y(1.98), 0.33], [0.29 * g, 0.20, 0.17]), uovo([l * 0.45 * g, Y(1.78), -0.22], [0.27 * g, 0.42, 0.24]), uovo([l * 0.21, Y(1.08), -0.26], [0.25, 0.24, 0.21]), // petto, dorso, glutei
      uovo([s[0] + l * 0.05, s[1] - 0.05, 0], [m(0.24, 0.29), m(0.25, 0.30), m(0.26, 0.31)]), osso(tra(s, a, 0.12), a, m(0.20, 0.235), m(0.15, 0.165)), uovo(tra(s, a, 0.55, 0, 0.07), [0.15, m(0.18, 0.24), 0.17]), uovo(tra(s, a, 0.55, 0, -0.08), [0.14, m(0.18, 0.25), 0.16]), // spalla, bicipite, tricipite
      uovo(tra(a, p, 0.30, l * 0.02, 0.01), [m(0.155, 0.185), m(0.21, 0.28), m(0.16, 0.19)]), osso(a, p, m(0.14, 0.155), 0.108), // avambraccio
      osso(tra(n, q, 0.05), q, m(0.24, 0.285), m(0.165, 0.185)), uovo(tra(n, q, 0.45, 0, 0.08), [0.22, m(0.23, 0.29), 0.21]), uovo([q[0], q[1] - 0.01, q[2] + 0.05], [0.15, 0.13, 0.14]), osso(q, [c[0], c[1] - 0.02, c[2]], 0.165, 0.128), uovo(tra(q, c, 0.35, 0, -0.08), [0.165, m(0.16, 0.21), 0.16])) // coscia, rotula, polpaccio
  }
  const f = fondiForme(L, 0.10); return (x, y, z) => f(x, y, z) + 0.016 * (nuvole(x * 4, y * 4, z * 4, 2) - 0.5)
}
function testa(K) {
  const { m, O } = K, L = [uovo([0, 2.55, 0.32], [0.285, m(0.30, 0.285), 0.29]), uovo([0, m(2.76, 2.80), 0.23], [m(0.16, 0.115), m(0.08, 0.125), 0.18]), uovo([0, 2.47, 0.515], [0.215, 0.21, 0.145]), uovo([0, 2.38, 0.24], [0.25, 0.20, 0.24]),
    osso([0, 2.585, m(0.640, 0.668)], [0, m(2.500, 2.498), m(0.690, 0.768)], m(0.026, 0.032), m(0.030, 0.044)), uovo([0, m(2.470, 2.476), m(0.700, 0.808)], [m(0.038, 0.062), m(0.026, 0.036), m(0.030, 0.036)]), uovo([0, m(2.402, 2.398), m(0.622, 0.690)], [m(0.112, 0.146), m(0.066, 0.092), m(0.108, 0.150)]), uovo([0, 2.47, m(0.52, 0.60)], [m(0.10, 0.125), 0.10, m(0.10, 0.12)])]
  for (const l of [-1, 1]) L.push(osso([l * 0.024, m(2.606, 2.590), m(0.622, 0.706)], [l * 0.120, m(2.618, 2.618), m(0.600, 0.676)], m(0.024, 0.047), m(0.024, 0.050)), osso([l * 0.120, m(2.618, 2.618), m(0.600, 0.676)], [l * 0.196, m(2.590, 2.580), m(0.525, 0.565)], m(0.024, 0.050), m(0.022, 0.040)), uovo([l * m(0.150, 0.158), m(2.440, 2.474), m(0.575, 0.605)], [m(0.074, 0.060), m(0.062, 0.040), m(0.070, 0.066)]), // arcata, zigomo
    uovo([l * m(0.040, 0.046), m(2.472, 2.472), m(0.704, 0.800)], [m(0.018, 0.034), m(0.016, 0.027), m(0.022, 0.034)]), osso([l * m(0.128, 0.140), m(2.352, 2.336), 0.618], [l * m(0.064, 0.080), m(2.336, 2.330), m(0.706, 0.776)], 0.016, m(0.017, 0.024)), osso([l * m(0.064, 0.080), m(2.336, 2.330), m(0.706, 0.776)], [0, 2.342, m(0.726, 0.818)], m(0.017, 0.024), m(0.017, 0.023)), // narici, labbro
    uovo([l * m(0.300, 0.288), 2.545, 0.29], [0.026, m(0.095, 0.070), m(0.066, 0.050)]), uovo([l * 0.215, m(2.410, 2.400), 0.38], [0.090, m(0.12, 0.15), 0.14])) // orecchio, guancia
  const via = []; for (const l of [-1, 1]) via.push(uovo([l * O[0], O[1], O[2] + 0.014], [m(0.042, 0.041), m(0.036, 0.031), m(0.050, 0.046)]), uovo([l * m(0.022, 0.034), m(2.460, 2.462), m(0.728, 0.842)], [m(0.011, 0.019), m(0.008, 0.012), 0.022]), osso([l * m(0.074, 0.080), 2.476, m(0.690, 0.756)], [l * m(0.150, 0.166), 2.345, 0.640], 0.006, m(0.004, 0.007)), osso([l * m(0.050, 0.046), O[1] - m(0.045, 0.036), O[2] + 0.030], [l * m(0.110, 0.120), O[1] - m(0.052, 0.050), O[2] + 0.006], m(0.003, 0.006), 0.003), uovo([l * m(0.318, 0.302), 2.54, 0.305], [0.014, m(0.066, 0.046), m(0.044, 0.032)]))
  const f = fondiForme(L, 0.045, via, 0.022); return (x, y, z) => { const v = liscio(0.50, 0.60, z), r = e1(K) * v * (0.0045 * liscio(2.62, 2.65, y) * liscio(2.74, 2.69, y) * sin(y * 125 + 5 * abs(x)) + 0.0015 * liscio(0.10, 0.02, abs(abs(x) - 0.19)) * liscio(2.60, 2.50, y) * sin(y * 120 + x * x * 500) + 0.0034 * liscio(0.05, 0.02, abs(x)) * liscio(2.55, 2.58, y) * sin(x * 150) + 0.0024 * liscio(2.40, 2.44, y) * liscio(2.56, 2.52, y) * liscio(0.025, 0.05, abs(x)) * liscio(0.13, 0.09, abs(x)) * sin((y + abs(x) * 0.7) * 190)); return f(x, y, z) + r + 0.005 * (nuvole(x * 16, y * 16, z * 16, 2) - 0.5) }
}
const e1 = (K) => 0.25 + 0.75 * K.e // le rughe: il cucciolo quasi non ne ha
function mandibola(K) {
  const { m } = K, z = m(-0.026, 0), L = [uovo([0, m(2.262, 2.235), 0.560 + z], [m(0.108, 0.148), 0.052, m(0.142, 0.182)]), uovo([0, m(2.236, 2.186), m(0.560, 0.605) + z], [m(0.088, 0.120), m(0.046, 0.070), m(0.110, 0.125)]), uovo([0, m(2.265, 2.225), 0.42], [m(0.135, 0.165), m(0.070, 0.080), 0.15])]
  for (const l of [-1, 1]) L.push(osso([l * m(0.108, 0.134), m(2.318, 2.286), 0.600 + z], [l * m(0.056, 0.074), m(2.304, 2.276), m(0.705, 0.748) + z], 0.015, m(0.016, 0.022)), osso([l * m(0.056, 0.074), m(2.304, 2.276), m(0.705, 0.748) + z], [0, m(2.303, 2.276), m(0.728, 0.782) + z], m(0.016, 0.022), m(0.017, 0.023)))
  const f = fondiForme(L, 0.030, [uovo([0, m(2.336, 2.306), 0.58 + z], [0.098, 0.034, m(0.112, 0.150)])], 0.015); return (x, y, z1) => f(x, y, z1) + 0.004 * (nuvole(x * 18, y * 18, z1 * 18, 2) - 0.5)
}
/** Le dita di una mano: base, nocca, falange, punta. Leggermente chiuse, ognuna diversa. */
export function dita(K, l) {
  const p = K.polso(l), s = K.m(0.86, 1), D = []; for (let i = 0; i < 4; i++) { const k = i - 1.5, lungo = [0.90, 1.04, 1, 0.82][i] * s, at = (dx, dy, dz) => [p[0] + l * dx * s, p[1] + dy * lungo, p[2] + dz * s]; D.push([at(0.022, -0.165, 0.028 + k * 0.056), at(0.034, -0.250, 0.034 + k * 0.070), at(0.012, -0.335, 0.040 + k * 0.074), at(-0.030, -0.400, 0.046 + k * 0.076)]) }
  const at = (dx, dy, dz) => [p[0] + l * dx * s, p[1] + dy * s, p[2] + dz * s]; D.push([at(-0.015, -0.085, 0.090), at(-0.045, -0.150, 0.150), at(-0.078, -0.215, 0.180), at(-0.108, -0.265, 0.186)]); return D
}
function mano(K, l) {
  const p = K.polso(l), s = K.m(0.86, 1), L = [osso([p[0], p[1] + 0.05, p[2]], [p[0] + l * 0.01, p[1] - 0.08 * s, p[2] + 0.02], 0.098 * s, 0.086 * s), uovo([p[0] + l * 0.012, p[1] - 0.125 * s, p[2] + 0.032], [0.066 * s, 0.098 * s, 0.125 * s]), uovo([p[0] - l * 0.030, p[1] - 0.120 * s, p[2] + 0.095 * s], [0.046 * s, 0.075 * s, 0.050 * s])]
  for (const [i, d] of dita(K, l).entries()) { const r = (i === 4 ? 0.046 : 0.041) * s; L.push(osso(d[0], d[1], r * 1.04, r), osso(d[1], d[2], r, r * 0.92), osso(d[2], d[3], r * 0.92, r * 0.80), uovo(d[1], [r * 1.14, r * 1.10, r * 1.10]), uovo(d[2], [r * 1.04, r, r])) }
  const f = fondiForme(L, 0.020); return (x, y, z) => f(x, y, z) + 0.0022 * sin((y - p[1]) * 190) * liscio(-0.17, -0.22, y - p[1]) + 0.004 * (nuvole(x * 22, y * 22, z * 22, 2) - 0.5)
}
export function ditaPiede(K, l) { const c = K.caviglia(l)[0] + l * 0.02, s = K.m(0.90, 1); return [-1.5, -0.5, 0.5, 1.5].map((k) => { const alluce = k * l < -1, r = (alluce ? 0.058 : 0.046) * s; return { c: [c + k * 0.078 * s, r * 0.98, 0.335 * s - 0.030 * k * l * s - (alluce ? 0.01 : 0)], r } }) }
function piede(K, l) {
  const c = K.caviglia(l), x0 = c[0] + l * 0.02, s = K.m(0.90, 1), L = [osso([c[0], 0.30, c[2]], [x0, 0.11, 0.01], 0.125, 0.115 * s), uovo([x0, 0.075, -0.045], [0.112 * s, 0.078, 0.115]), uovo([x0, 0.088, 0.13], [0.150 * s, 0.082, 0.215 * s]), uovo([x0, 0.13, 0.08], [0.105 * s, 0.085, 0.14])]
  for (const d of ditaPiede(K, l)) L.push(osso([d.c[0] * 0.94 + x0 * 0.06, d.r, 0.22 * s], d.c, d.r * 0.95, d.r), uovo(d.c, [d.r * 1.03, d.r * 0.95, d.r * 1.25]))
  const f = fondiForme(L, 0.028); return (x, y, z) => max(f(x, y, z) + 0.004 * (nuvole(x * 20, y * 20, z * 20, 2) - 0.5), 0.006 - y)
}

const fatte = new Map(), BIANCO = '#f0f1ee', OMBRA = '#b9bdc3', PELLE = '#746864', SCURA = '#35302f'
/** Il modello di un'età: pelle, ciocche, parti dure (occhi, palpebre, denti, corna, unghie, ghiaccio). */
export function* scolpisciYeti(e = 1) {
  if (fatte.has(e)) return fatte.get(e)
  const K = misureYeti(e), { m, ossa, T, O: OCCHIO } = K, fine = m(1.30, 1), figli = ossa.map((_, i) => ossa.flatMap((b, k) => (b[0] === i ? [k] : [])))
  const seg = (b, x, y, z) => { const [, a, c] = ossa[b], ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], t = lim(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) }, SPESSO = [0.42, 0.50 * m(0.85, 1), 0.28]
  const pesiCorpo = (x, y, z) => { // l'osso più vicino, e solo i suoi parenti: un braccio non tira mai il fianco
    const l = x < 0 ? 0 : 1, C = [BACINO, BUSTO, BR[l], AV[l], COS[l], GAM[l], TESTA].map((b) => [b, seg(b, x, y, z) - (b < 2 ? SPESSO[b] : b === TESTA ? 0.20 : b === BR[l] || b === COS[l] ? 0.24 : 0.17)]), primo = C.reduce((a, b) => (b[1] < a[1] ? b : a)), b0 = primo[0], buoni = C.filter(([b]) => b === b0 || ossa[b0][0] === b || figli[b0].includes(b))
    const S = buoni.map(([b, d]) => [b, exp(-(d - primo[1]) / 0.075)]).sort((a, b) => b[1] - a[1]).slice(0, 4), t = S.reduce((a, q) => a + q[1], 0); return S.map(([b, w]) => [b, w / t]) }
  const uno = (b) => () => [[b, 1]], pezzi = []
  const pezzo = function* (nome, f, da, a, passo, pesi, dopo) { const g = yield* scolpisciPiano(f, da, a, passo); pezzi.push({ nome, g, pesi, dopo }) }
  /** Tutti i pezzi, scolpiti a questa finezza e cuciti in una maglia sola. Con rada: solo dove c'è pelo. */
  const maglia = function* (k, rada) {
  pezzi.length = 0; const largo = m(1.18, 1.52), q = 0.034 * fine * k; yield* pezzo('corpo', corpo(K), [-largo, 0.02, -0.72], [largo, K.Y(2.44) + 0.32, 0.78], q, pesiCorpo)
  yield* pezzo('testa', testa(K), [-0.40, 2.10, -0.06], [0.40, 3.02, 0.88], 0.0150 * m(1.12, 1) * k, (x, y, z) => { const w = liscio(2.575, 2.605, y) * liscio(2.72, 2.66, y) * liscio(0.52, 0.58, z); return w > 0.01 ? [[CIGLIA, w], [TESTA, 1 - w]] : [[TESTA, 1]] }, T)
  yield* pezzo('mandibola', mandibola(K), [-0.26, 2.02, 0.20], [0.26, 2.36, 0.84], 0.0140 * m(1.12, 1) * k, uno(MAND), T)
  for (const [i, l] of [-1, 1].entries()) {
    const p = K.polso(l), c = K.caviglia(l); yield* pezzo('mano', mano(K, l), [p[0] - 0.24, p[1] - 0.50, p[2] - 0.22], [p[0] + 0.24, p[1] + 0.18, p[2] + 0.30], 0.0160 * m(1.15, 1) * k, (x, y) => { const w = liscio(p[1] + 0.10, p[1] - 0.02, y); return w > 0.99 ? [[MANO[i], 1]] : [[MANO[i], w], [AV[i], 1 - w]] })
    yield* pezzo('piede', piede(K, l), [c[0] - 0.30, -0.03, -0.24], [c[0] + 0.30, 0.46, 0.56], 0.0200 * m(1.15, 1) * k, (x, y) => { const w = liscio(0.26, 0.14, y); return w > 0.99 ? [[PIEDE[i], 1]] : [[PIEDE[i], w], [GAM[i], 1 - w]] })
  }
  const n = pezzi.reduce((s, z) => s + z.g.attributes.position.count, 0), P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), pelo = new Float32Array(n * 4), verso = new Float32Array(n * 3), col = new Float32Array(n * 3), I = [], parte = new Uint8Array(n), c = new THREE.Color(), bianco = new THREE.Color(BIANCO), ombra = new THREE.Color(OMBRA), pelle = new THREE.Color(m(1, 0) > 0.5 ? '#93827c' : PELLE), scura = new THREE.Color(SCURA)
  let o = 0
  for (const { nome, g, pesi, dopo } of pezzi) {
    const A = g.attributes.position, B = g.attributes.normal; for (const i of g.index.array) I.push(i + o)
    for (let i = 0; i < A.count; i++) {
      const x = A.getX(i), y = A.getY(i), z = A.getZ(i), nx = B.getX(i), ny = B.getY(i), nz = B.getZ(i), j = i + o, W = pesi(x, y, z); P.set(dopo ? dopo([x, y, z]) : [x, y, z], j * 3); Nn.set([nx, ny, nz], j * 3); W.forEach(([b, w], k) => { si[j * 4 + k] = b; sw[j * 4 + k] = w })
      let l = 1, buio = 0, vx = 0, vy = -1, vz = -0.22 // quanto è lungo il pelo, quanto è scura la pelle, da che parte cade
      if (nome === 'corpo') { l = 0.62 + 0.24 * liscio(0.2, -0.3, z) + 0.14 * liscio(K.Y(1.8), K.Y(2.2), y); const braccio = W[0][0] === AV[0] || W[0][0] === AV[1], stinco = W[0][0] === GAM[0] || W[0][0] === GAM[1]; if (braccio) l = 0.98; if (stinco) l = 0.90; buio = 0.25 * liscio(0.1, 0.5, z) * liscio(K.Y(2.0), K.Y(1.5), y) }
      else if (nome === 'testa') { const viso = hypot(x / m(0.186, 0.176 + 0.02 * liscio(2.46, 2.54, y)), (y - m(2.466, 2.452)) / m(0.186, 0.192)) + 0.09 * (nuvole(x * 13, y * 13, z * 13, 2) - 0.5), nudo = liscio(1.06, 0.90, viso) * liscio(0.46, 0.55, z), orecchio = abs(x) > 0.285 && nx * x > 0 && z > 0.27 ? 0.7 : 0; l = (0.42 + 0.58 * liscio(2.58, 2.44, y) * liscio(0.12, 0.22, abs(x)) + 0.20 * liscio(2.66, 2.80, y)) * (1 - max(nudo, orecchio)); if (z > 0.40) { vx = x * 2.2; vy = y > 2.62 ? 0.55 : -1; vz = -0.75 } else vz = -0.6; buio = nudo * (0.85 * liscio(0.080, 0.045, hypot(x, (y - 2.474) * 1.6)) * liscio(m(0.66, 0.75), m(0.70, 0.80), z) + 0.75 * liscio(0.026, 0.012, abs(y - 2.330)) + m(0.30, 0.60) * liscio(0.075, 0.038, hypot(abs(x) - OCCHIO[0], y - OCCHIO[1]))) ; const sotto = liscio(-0.25, -0.60, ny) * liscio(0.42, 0.48, z) * liscio(m(0.128, 0.150), m(0.112, 0.134), abs(x)) * liscio(2.40, 2.375, y); l *= 1 - sotto; buio = max(buio, 0.95 * sotto) }
      else if (nome === 'mandibola') { const labbro = liscio(m(2.255, 2.225), m(2.290, 2.262), y) * liscio(0.52, 0.60, z); l = (0.62 + 0.38 * liscio(0.48, 0.60, z)) * (1 - labbro) * (y > m(2.33, 2.30) ? 0 : 1); vz = 0.12; buio = 0.75 * liscio(2.262, 2.280, y) }
      else if (nome === 'mano') { const p = K.polso(x < 0 ? -1 : 1), giu = p[1] - y, fuori = nx * (x < 0 ? -1 : 1); l = 0.85 * liscio(0.17, 0.05, giu) * (0.35 + 0.65 * liscio(-0.5, 0.3, fuori)); if (giu > 0.03 && fuori < -0.35) l *= 0.15; buio = 0.35 * liscio(0.30, 0.40, giu) }
      else { l = 0.80 * liscio(0.075, 0.15, y) * liscio(0.30, 0.16, z); vz = 0.25; buio = 0.35 * liscio(0.05, 0.02, y) }
      if (l < 0.035) l = 0; const d = vx * nx + vy * ny + vz * nz; vx -= d * nx; vy -= d * ny; vz -= d * nz; const s = hypot(vx, vy, vz) || 1; verso.set([vx / s, vy / s, vz / s], j * 3); pelo.set([l, 0, 0, 0], j * 4); parte[j] = ['corpo', 'testa', 'mandibola', 'mano', 'piede'].indexOf(nome)
      const sporco = nuvole(x * 3.1, y * 3.1, z * 3.1, 3), nudo = lim(1 - l * 6, 0, 1); c.copy(bianco).lerp(ombra, lim(0.9 * (sporco - 0.42) + 0.30 * liscio(0.9, 0.2, y) + 0.4 * buio, 0, 0.85)); if (nudo > 0) { const k = pelle.clone().lerp(scura, lim(buio, 0, 1)); k.multiplyScalar(0.84 + 0.40 * nuvole(x * 24, y * 24, z * 24, 3)); c.lerp(k, nudo) } col.set([c.r, c.g, c.b], j * 3); if (i % 600 === 0) yield
    } o += A.count; g.dispose()
  }
  const G = new THREE.BufferGeometry(); for (const [k, a, w] of [['position', P, 3], ['normal', Nn, 3], ['skinIndex', si, 4], ['skinWeight', sw, 4], ['pelo', pelo, 4], ['verso', verso, 3], ['color', col, 3]]) G.setAttribute(k, new THREE.BufferAttribute(a, w)); if (rada) { let w = 0; for (let t = 0; t < I.length; t += 3) if (pelo[I[t] * 4] + pelo[I[t + 1] * 4] + pelo[I[t + 2] * 4] > 0.03) { I[w++] = I[t]; I[w++] = I[t + 1]; I[w++] = I[t + 2] } I.length = w } G.setIndex(I); yield; return { G, P, Nn, si, sw, pelo, verso, col, parte, I } }
  const { G, P, Nn, si, sw, pelo, verso, col, parte, I } = yield* maglia(1), rada = (yield* maglia(1.7, true)).G
  // ── le ciocche: barba, basette, cresta, mantello sulle spalle, frange lungo braccia e polpacci
  const nt = I.length / 3, S = new Float32Array(nt), a3 = V(), b3 = V(), c3 = V(), peso = (j) => { const l = pelo[j * 4], y = P[j * 3 + 1], z = P[j * 3 + 2], b = si[j * 4]; if (l < 0.25) return 0; const t = parte[j]; return l * (t === 2 ? 5 : t === 1 ? 2.6 : t > 2 ? 1.6 : b === AV[0] || b === AV[1] ? 2.4 : b === GAM[0] || b === GAM[1] ? 1.7 : z < -0.1 || y > K.Y(2.05) ? 1.5 : 0.8) }
  let tot = 0; for (let t = 0; t < nt; t++) { const [i, j, k] = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]; a3.fromArray(P, i * 3); b3.fromArray(P, j * 3).sub(a3); c3.fromArray(P, k * 3).sub(a3); tot += b3.cross(c3).length() * peso(i); S[t] = tot } yield
  const quante = m(3200, 7000), p = [], nr = [], uv = [], ci = [], cw = [], cc = [], ix = []; let t = 0
  for (let k = 0; k < quante; k++) {
    const cerca = (k + caso(k)) / quante * tot; while (t < nt - 1 && S[t] < cerca) t++; const a = I[t * 3 + (k % 3)], b = I[t * 3 + ((k + 1) % 3)], u = 0.6 * caso(k + 0.3), [x, y, z] = [0, 1, 2].map((i) => P[a * 3 + i] + (P[b * 3 + i] - P[a * 3 + i]) * u), [nx, ny, nz] = Nn.subarray(a * 3, a * 3 + 3), [vx, vy, vz] = verso.subarray(a * 3, a * 3 + 3), q1 = parte[a]
    const lungo = (q1 === 2 ? 0.20 : q1 === 1 ? 0.13 : q1 > 2 ? 0.10 : 0.17 + 0.05 * (si[a * 4] === AV[0] || si[a * 4] === AV[1] ? 1 : 0)) * m(0.72, 1) * (0.65 + 0.7 * caso(k + 0.7)) * min(1, pelo[a * 4] * 1.4), w = (0.016 + 0.014 * caso(k + 0.9)) * (q1 && q1 < 3 ? 0.7 : 1), sb = (caso(k + 0.1) - 0.5) * 0.7, o1 = p.length / 3, tinta = 0.80 + 0.40 * caso(k + 0.5); let lx = vy * nz - vz * ny, ly = vz * nx - vx * nz, lz = vx * ny - vy * nx
    for (let j = 0; j < 5; j++) { const v = j / 4, s = lungo * v, al = s * (0.62 - 0.52 * v), cx = x + vx * s + nx * al + lx * sb * s, cy = y + vy * s + ny * al + ly * sb * s - 0.38 * s * v, cz = z + vz * s + nz * al + lz * sb * s, r = w * (1 - 0.6 * v); for (const h of [-1, 1]) { p.push(cx + lx * r * h - nx * 0.006, cy + ly * r * h - ny * 0.006, cz + lz * r * h - nz * 0.006); nr.push(nx + lx * h * 0.35, ny + ly * h * 0.35, nz + lz * h * 0.35); uv.push((k % 4 + 0.5 + h * 0.48) / 4, v); for (let i = 0; i < 4; i++) { ci.push(si[a * 4 + i]); cw.push(sw[a * 4 + i]) } cc.push(...[0, 1, 2].map((i) => col[a * 3 + i] * tinta)) } if (j < 4) { const q2 = o1 + j * 2; ix.push(q2, q2 + 1, q2 + 2, q2 + 1, q2 + 3, q2 + 2) } } if (k % 300 === 0) yield
  }
  const H = new THREE.BufferGeometry(); for (const [k, A, w] of [['position', p, 3], ['normal', nr, 3], ['uv', uv, 2], ['skinWeight', cw, 4], ['color', cc, 3]]) H.setAttribute(k, new THREE.Float32BufferAttribute(A, w)); H.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ci, 4)); H.setIndex(ix)
  // ── le parti dure. ruvido sotto 0,1 è l'occhio: bagnato, e di notte si accende
  const D = { p: [], n: [], c: [], r: [], i: [], w: [], x: [] }, add = (g, b, colore, ruvido, su, pesa) => { const o2 = D.p.length / 3, A = g.attributes.position, B = g.attributes.normal, B2 = g.attributes.color, k = new THREE.Color(); for (let i = 0; i < A.count; i++) { const v = [A.getX(i), A.getY(i), A.getZ(i)]; if (B2) k.fromBufferAttribute(B2, i); else if (typeof colore === 'function') colore(k, ...v); else k.set(colore); D.p.push(...(su ? T(v) : v)); D.n.push(B.getX(i), B.getY(i), B.getZ(i)); D.c.push(k.r, k.g, k.b); D.r.push(ruvido); const q = pesa ? pesa(i) : 0; D.i.push(b, q ? MAND : 0, 0, 0); D.w.push(1 - q, q, 0, 0) } for (const i of g.index.array) D.x.push(i + o2); g.dispose() }
  const palla = (r, dove, s = [1, 1, 1], nu = 24, nv = 16, ...resto) => new THREE.SphereGeometry(r, nu, nv, ...resto).scale(...s).translate(...dove)
  /** Un corno, un dente, un'unghia: un tubo che si assottiglia lungo una curva. */
  const tubo = (punti, raggio, nu, nv, tinta, b, ruvido, su) => { const C = new THREE.CatmullRomCurve3(punti.map((v) => V(...v))), Fr = C.computeFrenetFrames(nu), pp = [], nn = [], xx = [], g = new THREE.BufferGeometry(), U = []; for (let i = 0; i <= nu; i++) { const u = i / nu, s = C.getPointAt(u), r = max(0.0004, raggio(u)); for (let j = 0; j <= nv; j++) { const a = j / nv * 2 * PI, d = Fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(Fr.binormals[i], sin(a)); pp.push(s.x + d.x * r, s.y + d.y * r, s.z + d.z * r); nn.push(d.x, d.y, d.z); U.push(u); if (i < nu && j < nv) { const A = i * (nv + 1) + j, B = A + nv + 1; xx.push(A, A + 1, B, A + 1, B + 1, B) } } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setIndex(xx); g.computeVertexNormals(); { const M = g.attributes.normal; for (let i = 0; i <= nu; i++) { const A = i * (nv + 1), B = A + nv; M.setXYZ(B, M.getX(A), M.getY(A), M.getZ(A)) } } let i = 0; add(g, b, (k, x, y, z) => tinta(k, U[i++], x, y, z), ruvido, su) }
  const quote = [], osseo = (chiaro, scuro) => (k, u, x, y, z) => k.set(scuro).lerp(new THREE.Color(chiaro), lim(0.15 + u * 0.9 + 0.5 * (nuvole(x * 60, y * 60, z * 60, 2) - 0.5), 0, 1)), R = m(0.037, 0.034)
  for (const [i, l] of [-1, 1].entries()) {
    const [ex, ey, ez] = [l * OCCHIO[0], OCCHIO[1], OCCHIO[2] - m(0.012, 0)], asse = V(l * 0.20, 0.0, 1).normalize(), iride = m(0.72, 0.880), pupilla = m(0.868, 0.976), apre = (f) => 1 / hypot(cos(f) / m(1.02, 0.95), sin(f) / (sin(f) > 0 ? m(0.50, 0.42) : m(0.56, 0.54))), Q = occhioNellaPelle(P, Nn, col, V(...T([ex, ey, ez])), asse, R * K.h, { apre, fermo: true, scuro: e ? '#191314' : '#2c2323' })
    add(new THREE.SphereGeometry(R, 40, 44).rotateX(PI / 2).rotateY(l * 0.20).translate(ex, ey, ez), TESTA, (k, x, y, z) => { const w = V(x - ex, y - ey, z - ez).normalize(), a = w.dot(asse), an = Math.atan2(w.y, w.x), raggi = 0.75 + 0.25 * sin(an * 23) * sin(an * 7 + 1); if (a > pupilla) k.set('#02060c'); else if (a > iride) k.set('#0d2c44').lerp(new THREE.Color(e ? '#5aa9c4' : '#3f86a8'), liscio(0.05, 0.85, (a - iride) / (pupilla - iride)) * raggi).multiplyScalar((0.20 + 0.80 * liscio(iride, iride + 0.05, a)) * m(0.30, 0.55) * (0.55 + 0.75 * liscio(0.35, -0.45, w.y))); else k.set('#2a2523') }, 0.05, true)
    quote.push(+Q.quota.toFixed(2)); add(Q.palpebra, TESTA, null, 0.62); add(Q.bordo, TESTA, '#3b2a2b', 0.13); add(palla(R * 1.02, [0, 0, 0], [1, 1, 1], 28, 12, 0, 2 * PI, 0, PI / 2).rotateX(m(0.13, 0.22)).rotateZ(l * m(0.05, 0.30)).translate(ex, ey, ez), PALP, e ? SCURA : '#5e524e', 0.5, true);
    const dente = (b, x, y, z, su, lungo, r) => tubo([[l * x, y - su * 0.02, z - 0.006], [l * x, y + su * lungo * 0.5, z + 0.006], [l * (x - 0.004), y + su * lungo, z - 0.004]], (u) => r * (1 - u ** 1.6) ** 0.8, 8, 9, osseo('#f4ecd8', '#b99f6e'), b, 0.28, true), zz = m(-0.03, 0)
    dente(MAND, m(0.062, 0.096), m(2.306, 2.286), m(0.690, 0.722) + zz, 1, m(0.026, 0.082), m(0.009, 0.0185)); if (e) for (const [x, z, a] of [[0.121, 0.672, 0.030], [0.066, 0.752, 0.026], [0.040, 0.764, 0.024], [0.0135, 0.770, 0.024]]) dente(MAND, x, 2.284, z + zz, 1, a, 0.0140)
    if (e) dente(TESTA, 0.074, 2.332, 0.768 + zz, -1, 0.066, 0.0165); if (e) for (const [x, z, a] of [[0.112, 0.720, 0.030], [0.044, 0.790, 0.026], [0.0150, 0.798, 0.026]]) dente(TESTA, x, 2.330, z + zz, -1, a, 0.0145)
    { // le corna: arrotolate all'indietro e ad anelli; al cucciolo spuntano appena
      const C = [[l * 0.105, 2.70, 0.30], [l * 0.18, 2.755, 0.27]]; for (let k = 1; k <= 18; k++) { const u = k / 18 * m(0.12, 1), a = 0.1 + u * 4.65, r = 0.205 - 0.070 * u; C.push([l * (0.225 + 0.28 * u ** 0.7), 2.675 + r * cos(a) - 0.02 * u, 0.235 - r * 1.12 * sin(a)]) }
      const nu = m(14, 150), r0 = m(0.034, 0.078); tubo(C, (u) => r0 * (1 - u ** m(2.5, 1.15)) ** 0.72 * (1 + (e ? 0.10 * max(0, sin(u * 100)) ** 0.7 + 0.02 * sin(u * 370) : 0)) + 0.002, Math.round(nu), 16, (k, u, x, y, z) => k.set('#4a4038').lerp(new THREE.Color('#a8977d'), lim(0.12 + 0.75 * u + 0.8 * (nuvole(x * 26, y * 26, z * 26, 3) - 0.5) - 0.25 * max(0, -sin(u * 100)), 0, 1)), TESTA, 0.42, true) }
    for (const [j, d] of dita(K, l).entries()) { const f = d[3], g = d[2], v = V(f[0] - g[0], f[1] - g[1], f[2] - g[2]).normalize(), s = m(0.55, 1); tubo([f.map((q3, i3) => q3 + v.getComponent(i3) * 0.004 + (i3 === 0 ? l * 0.010 : 0)), f.map((q3, i3) => q3 + v.getComponent(i3) * 0.042 * s + (i3 === 0 ? l * 0.006 : 0)), [f[0] + v.x * 0.080 * s - l * 0.016 * s, f[1] + v.y * 0.080 * s, f[2] + v.z * 0.080 * s]], (u) => (j === 4 ? 0.024 : 0.021) * m(0.8, 1) * (1 - u ** 1.7) ** 0.75, 9, 10, osseo('#39404f', '#161b27'), MANO[i], 0.30) }
    for (const d of ditaPiede(K, l)) { const s = m(0.6, 1); tubo([[d.c[0], d.c[1] + 0.012, d.c[2] + d.r * 0.85], [d.c[0], d.c[1] + 0.014, d.c[2] + d.r * 0.9 + 0.045 * s], [d.c[0], d.c[1] - 0.012, d.c[2] + d.r * 0.9 + 0.080 * s]], (u) => d.r * 0.46 * (1 - u ** 1.7) ** 0.75, 8, 10, osseo('#39404f', '#161b27'), PIEDE[i], 0.30) }
    yield
  }
  { // le guance e il fondo della bocca: una tasca che va dal labbro di sopra a quello di sotto e si tende quando la bocca si apre
    const NA = 28, NK = 8, xc = m(0.116, 0.140), zc = m(0.632, 0.668), zb = m(0.440, 0.420), ys = m(2.362, 2.338), yg = m(2.304, 2.268)
    for (const verso of [1, -1]) { const pp = [], xx = []; for (let k = 0; k <= NK; k++) for (let i = 0; i <= NA; i++) { const a = (i / NA * 2 - 1) * PI / 2, f = abs(sin(a)), v = k / NK, dentro = 1 - 0.13 * sin(v * PI) * f; pp.push(Math.sign(sin(a)) * xc * f ** 0.6 * dentro, ys + (yg - ys) * v, zb + (zc - zb) * f ** 3 - 0.035 * sin(v * PI) * f ** 6) }
      for (let k = 0; k < NK; k++) for (let i = 0; i < NA; i++) { const a = k * (NA + 1) + i, b = a + NA + 1; verso > 0 ? xx.push(a, b, a + 1, a + 1, b, b + 1) : xx.push(a, a + 1, b, a + 1, b + 1, b) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setIndex(xx); g.computeVertexNormals(); add(g, TESTA, (c, x, y, z) => c.set('#1c070a').lerp(new THREE.Color(verso > 0 ? '#5a2329' : e ? SCURA : '#5e524e'), liscio(zb + 0.02, zc - 0.03, z)), verso > 0 ? 0.35 : 0.6, true, (i) => liscio(0, 1, ((i / (NA + 1)) | 0) / NK)) } }
  add(palla(1, [0, m(2.326, 2.300), m(0.550, 0.560)], [m(0.080, 0.120), m(0.034, 0.056), m(0.090, 0.150)], 20, 14), TESTA, '#3d0d14', 0.35, true); add(palla(1, [0, m(2.288, 2.256), m(0.480, 0.500)], [m(0.075, 0.116), m(0.050, 0.104), m(0.080, 0.130)], 20, 14), TESTA, '#2a0a10', 0.6, true); add(palla(1, [0, m(2.310, 2.288), m(0.595, 0.625)], [m(0.045, 0.066), m(0.012, 0.019), m(0.070, 0.125)], 20, 12), MAND, '#b0505c', 0.32, true) // la gola e la lingua
  if (e) for (let i = 0; i < 26; i++) { // ghiaccio cresciuto nel pelo del dorso, a punte
    const a = (i % 13 - 6) / 6 + 0.05 * caso(i), fila = i > 12 ? 1 : 0, h = (0.13 + 0.20 * caso(i + 0.3)) * (1 - 0.4 * abs(a)), x = a * 0.60, y = 2.44 - 0.22 * a * a - 0.17 * fila + 0.05 * caso(i + 0.1), z = -0.36 - 0.10 * fila - 0.05 * caso(i + 0.2) + 0.10 * a * a, g = new THREE.CylinderGeometry(0.004, 0.030 + 0.012 * caso(i + 0.7), h, 6, 1).toNonIndexed(); g.setIndex([...Array(g.attributes.position.count).keys()]); g.translate(0, h / 2, 0); g.rotateX(-0.75 - 0.5 * caso(i + 0.4)); g.rotateZ(-a * 0.8); g.translate(x, y, z); g.computeVertexNormals(); add(g, BUSTO, i % 3 ? '#a9dcf2' : '#d8f1fb', 0.12) }
  const duro = new THREE.BufferGeometry(), W1 = new Float32Array(D.w); for (const [k, A, w] of [['position', D.p, 3], ['normal', D.n, 3], ['color', D.c, 3], ['ruvido', D.r, 1]]) duro.setAttribute(k, new THREE.Float32BufferAttribute(A, w)); duro.setAttribute('skinWeight', new THREE.BufferAttribute(W1, 4)); duro.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(D.i, 4)); duro.setIndex(D.x)
  const forme = { e, K, pelle: G, rada, ciocche: H, duro }; fatte.set(e, forme); return forme
}
