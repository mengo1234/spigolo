// I pezzi dei piloni, guardando quelli veri di Racines: ruote coi fori passanti, traversa di lamiera saldata, passerelle di grigliato,
// fusto zincato con le colature, materasso di telo cucito e stretto dalle cinghie, neve al piede scavata dal vento.
import * as THREE from 'three'
import { smussata, tornito, asta, griglia, colorati, fine } from './veicoli.js'
import { piattina, bulloni, neveSopra, dolce } from './pezzi-seggiola.js'

const PI = Math.PI, ZINCO = 0x98a2aa, CHIARO = 0xb9c1c8, FERRO = 0x5d646b, NERO = 0x15181c, GIALLO = 0xc9a21a
const V2 = ([x, y]) => new THREE.Vector2(x, y), T = new THREE.Color(), sorte = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
/** Rumore dolce fra 0 e 1 su due coordinate; `giro` > 0 lo chiude ad anello nella prima. */
export function nube(u, v, giro = 0) { const i = Math.floor(u), j = Math.floor(v), f = dolce(u - i, 0, 1), g = dolce(v - j, 0, 1), s = (a, b) => sorte(giro ? ((a % giro) + giro) % giro : a, b); return (s(i, j) * (1 - f) + s(i + 1, j) * f) * (1 - g) + (s(i, j + 1) * (1 - f) + s(i + 1, j + 1) * f) * g }
const tinta = (a, b, k) => T.set(a).lerp(new THREE.Color(b), k).getHex()

/** Una ruota della rulliera: disco stampato coi fori passanti, due flange avvitate, fascia di gomma con la gola, mozzo col cuscinetto e l'ingrassatore. `R` è il raggio dove posa la fune. */
export function ruotaFune(x, y, z, fuori, R) {
  const F = fine(), giro = (p, k) => new THREE.LatheGeometry(p.map(V2), k ?? (F ? 28 : 14)).rotateZ(PI / 2), LEGA = 0x8a939b, p = []
  // la gomma: gola lucida dove corre la fune, spalle opache
  p.push([giro([[R - 0.03, -0.034], [R + 0.004, -0.036], [R + 0.002, -0.020], [R - 0.004, 0], [R + 0.002, 0.020], [R + 0.004, 0.036], [R - 0.03, 0.034]]), NERO, x, y, z])
  for (const s of [-1, 1]) { const D = [[R - 0.066, 0.012], [R - 0.060, 0.034], [R - 0.046, 0.044], [R - 0.012, 0.046], [R + 0.010, 0.052], [R + 0.015, 0.048], [R + 0.013, 0.039], [R - 0.012, 0.034]].map(([a, b]) => [a, s * b]); p.push([giro(s > 0 ? D : D.reverse()), LEGA, x, y, z]) }
  // il disco: due razze di lamiera coi fori veri (da lontano pieno)
  if (F) { const forma = new THREE.Shape().absarc(0, 0, R - 0.055, 0, 2 * PI, false); for (let k = 0; k < 5; k++) { const a = k * PI * 0.4 + 0.2; forma.holes.push(new THREE.Path().absarc(Math.cos(a) * 0.103, Math.sin(a) * 0.103, 0.031, 0, 2 * PI, true)) } p.push([new THREE.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 7 }).translate(0, 0, -0.006).rotateY(PI / 2), 0x79828a, x, y, z])
    for (let k = 0; k < 6; k++) { const a = k * PI / 3; p.push([tornito(0.0085, 0.0085, 0.012, 6), CHIARO, x + fuori * 0.049, y + Math.cos(a) * (R - 0.029), z + Math.sin(a) * (R - 0.029), 0, 0, PI / 2]) }
  } else p.push([giro([[0.02, -0.01], [R - 0.05, -0.01], [R - 0.05, 0.01], [0.02, 0.01]]), 0x79828a, x, y, z])
  const M = [[0.0, 0.056], [0.024, 0.056], [0.027, 0.051], [0.047, 0.051], [0.052, 0.045], [0.054, 0.012], [0.066, 0.006]]; p.push([giro([...M.map(([a, b]) => [a, -b]), ...[...M].reverse()], F ? 16 : 8), FERRO, x, y, z], [tornito(0.009, 0.007, 0.03, 6), GIALLO, x + fuori * 0.066, y, z, 0, 0, -fuori * PI / 2])
  return colorati(p)
}

/** La traversa: una trave a cassone rastremata, con le ali saldate che sporgono, le nervature, i coperchi in testa e l'attacco bullonato sul fusto. `m` mezza lunghezza. */
export function traversa(m) {
  const giu = (x) => -0.80 - 0.30 * (1 - Math.min(1, Math.abs(x) / m)) ** 0.9, X = fine() ? [-1, -0.8, -0.6, -0.4, -0.2, -0.1, 0, 0.1, 0.2, 0.4, 0.6, 0.8, 1].map((k) => k * m) : [-m, 0, m], p = []
  p.push([new THREE.ExtrudeGeometry(new THREE.Shape([[-m, -0.66], ...X.map((x) => [x, giu(x) + 0.008]), [m, -0.66]].map(V2)), { depth: 0.29, bevelEnabled: false }).translate(0, 0, -0.145), ZINCO])
  p.push([piattina([[-m - 0.03, -0.656], [m + 0.03, -0.656]], 0.37, 0.018), ZINCO], [piattina(X.map((x) => [x, giu(x)]), 0.37, 0.018), ZINCO])
  if (fine()) for (const s of [-1, 1]) { for (const k of [0.36, 0.62, 0.86]) for (const e of [-1, 1]) { const x = s * m * k, h = -0.665 - giu(x); p.push([smussata(0.014, h - 0.012, 0.034, 0.003), ZINCO, x, (giu(x) - 0.665) / 2, e * 0.161]) } p.push([smussata(0.016, 0.17, 0.33, 0.004), CHIARO, s * (m + 0.004), -0.727, 0], ...bulloni([-0.12, 0.12].map((z) => [s * (m + 0.013), -0.727, z]), 'x', s, 0.014, 0.014)) }
  // l'attacco: due piastre coi bulloni in fila e i fazzoletti che scendono sul fusto
  for (const e of [-1, 1]) { p.push([smussata(0.78, 0.36, 0.022, 0.005), ZINCO, 0, -0.875, e * 0.158]); p.push(...bulloni([-0.32, -0.16, 0, 0.16, 0.32].flatMap((a) => [[a, -0.75, e * 0.169], [a, -1.0, e * 0.169]]), 'z', e, 0.017, 0.018)) }
  for (const s of [-1, 1]) p.push([new THREE.ExtrudeGeometry(new THREE.Shape([[0.24, -1.08], [0.56, giu(0.56) - 0.005], [0.24, -1.42]].map(V2)), { depth: 0.022, bevelEnabled: false }).translate(0, 0, -0.011).rotateY(s > 0 ? 0 : PI), ZINCO])
  p.push([neveSopra([[-m * 0.95, -0.645], [-0.45, -0.645]], 0.02, 0.27, 0.13, 3), null], [neveSopra([[0.5, -0.645], [m * 0.9, -0.645]], -0.02, 0.25, 0.10, 8), null]); return p
}

/** Un piano di grigliato: piatti di taglio e tondini ritorti, telaio ai bordi. Centro (x, y, z), largo `w` (x), lungo `l` (z). Da lontano, tavolette. */
export function grigliato(x, y, z, w, l) {
  const p = [], G = 0x7b848b; for (const s of [-1, 1]) p.push([smussata(0.012, 0.075, l, 0.003), ZINCO, x + s * w / 2, y - 0.02, z], [smussata(w, 0.05, 0.012, 0.003), ZINCO, x, y - 0.01, z + s * l / 2])
  if (!fine()) { for (let k = -l / 2 + 0.1; k < l / 2; k += 0.2) p.push([new THREE.BoxGeometry(w, 0.025, 0.085), G, x, y, z + k]); return p }
  const n = Math.round(l / 0.055), m = Math.max(2, Math.round(w / 0.1)); for (let i = 1; i < n; i++) p.push([new THREE.BoxGeometry(w, 0.03, 0.007), G, x, y, z - l / 2 + l * i / n]); for (let i = 1; i < m; i++) p.push([new THREE.BoxGeometry(0.01, 0.01, l), G, x - w / 2 + w * i / m, y + 0.013, z]); return p
}
/** La passerella lungo la rulliera: grigliato, battipiede, montanti con la piastrina e i bulloni, corrimano. `s` è il lato, `gomiti` arriva da fuori. */
export function passerella(s, gomiti) {
  const xc = s * 1.62, xi = xc - s * 0.3, xo = xc + s * 0.3, p = grigliato(xc, -0.6, 0, 0.6, 4.5)
  p.push([smussata(0.006, 0.11, 4.46, 0.002), ZINCO, xi, -0.53, 0]); for (const e of [-2.2, -1.1, 0, 1.1, 2.2]) p.push([asta([xi, -0.64, e], [xi, 0.5, e], 0.021, 10), ZINCO], [smussata(0.012, 0.11, 0.075, 0.003), CHIARO, xi - s * 0.026, -0.625, e], ...bulloni([[xi - s * 0.032, -0.595, e], [xi - s * 0.032, -0.655, e]], 'x', -s, 0.008, 0.009))
  for (const y of [-0.05, 0.5]) p.push([asta([xi, y, -2.2], [xi, y, 2.2], y > 0 ? 0.024 : 0.017, 10), ZINCO]); for (const e of [-1, 1]) p.push([gomiti([[xi, 0.5, e * 2.2], [xo, 0.5, e * 2.2], [xo, -0.6, e * 2.2]], 0.024, 0.12, 10), ZINCO], [asta([xi, -0.05, e * 2.2], [xo, -0.05, e * 2.2], 0.017, 8), ZINCO])
  for (const e of [-0.9, 0.9]) p.push([asta([xc, -0.66, e], [s * 1.1, -0.95, e * 0.12], 0.028, 8), ZINCO], [smussata(0.62, 0.06, 0.05, 0.006), ZINCO, xc, -0.665, e])
  // la neve resta a chiazze sul grigliato, soprattutto contro il battipiede
  const strisce = (z0, z1, dx, w, h, k) => { const g = neveSopra([[z0, -0.585], [z1, -0.585]], 0, w, h, k); g.rotateY(-PI / 2); return [g, null, xc + dx] }
  p.push(strisce(-2.05, -0.3, -s * 0.19, 0.2, 0.085, 5 + s), strisce(0.35, 1.9, -s * 0.16, 0.26, 0.06, 11 + s)); return p
}

/** La pelle del fusto: lamiera zincata a virole, fiore di zinco a macchie, colature sotto le flange, orlo umido in basso. `r(y)` è il raggio. */
export function pelleFusto(r, H, flange) {
  const ni = fine() ? 32 : 14, nj = fine() ? 60 : 12
  return griglia(ni, nj, (i, j) => { const a = -i / ni * 2 * PI, y = H * j / nj, u = i / ni * 16, virola = sorte(Math.floor(y / 2.95), 4) * 0.10, fiore = nube(u, y * 1.9, 16) * 0.16 + nube(u * 2, y * 6.1, 32) * 0.10
    let cola = 0; for (const f of flange) { const d = f - y; if (d > 0 && d < 1.9) cola = Math.max(cola, dolce(nube(u * 2, f, 32), 0.52, 0.85) * (1 - d / 1.9)) } const sale = 0.35 * (1 - dolce(y, 2.3, 3.6)), k = Math.min(1, virola + fiore + sale)
    return [Math.cos(a) * r(y), y, Math.sin(a) * r(y), tinta(tinta(0xa7b0b7, 0x7a848c, k), 0x8a6a4c, cola * 0.55)] })
}

/** Il materasso: sei pannelli di telo imbottito cuciti a doppio filo, strozzati da cinghie con la fibbia a cricchetto, chiusi dietro da un laccio negli occhielli; stinto in alto, sporco e graffiato in basso. */
export function materassoPilone(colore) {
  const CINGHIE = [0.78, 1.32, 1.88], F = fine(), ni = F ? 78 : 36, nj = F ? 56 : 18, raggio = (a, y, v) => { const spicchio = Math.abs(Math.sin(a * 3)), cinta = Math.min(...CINGHIE.map((c) => Math.abs(y - c))), f = Math.min(v, 1 - v), piega = 0.010 * (nube(a / (2 * PI) * 13, y * 3.4, 13) - 0.5) + 0.012 * Math.exp(-((cinta / 0.09) ** 2)) * Math.sin(a * 21 + y * 5)
    return (0.553 + 0.047 * (1 - v) + 0.045 * spicchio ** 0.4 * Math.min(1, cinta / 0.17) ** 0.55 + piega * Math.min(1, spicchio * 3)) * (1 - 0.15 * Math.max(0, 1 - f / 0.055) ** 2) }
  const telo = griglia(ni, nj, (i, j) => { const a = -i / ni * 2 * PI, v = j / nj, y = 0.36 + v * 1.98, R1 = raggio(a, y, v), sp = Math.abs(Math.sin(a * 3)), u = i / ni * 18
    const cucito = sp < 0.10 ? 0.9 : 0, sporco = (1 - dolce(v, 0.02, 0.5)) * (0.15 + 0.6 * dolce(nube(u * 2, y * 5, 36), 0.3, 0.8)) + 0.5 * dolce(nube(u, y * 9, 18), 0.78, 0.95), stinto = dolce(v, 0.5, 1) * 0.16 + dolce(nube(u * 2, y * 2.3, 36), 0.62, 0.9) * 0.18, orlo = v < 0.035 || v > 0.965 ? 0.45 : 0
    return [Math.cos(a) * R1, y, Math.sin(a) * R1, tinta(tinta(tinta(colore, 0xf0d9c8, stinto), 0x4b3a30, sporco), 0x2a1512, Math.max(cucito, orlo) * 0.7)] }), p = [[telo, null]]
  for (const c of CINGHIE) { const n = F ? 48 : 20, B = [[-0.027, 0.012], [-0.023, 0.020], [0.023, 0.020], [0.027, 0.012]]; p.push([griglia(n, 3, (i, j) => { const a = -i / n * 2 * PI, R1 = raggio(a, c, (c - 0.36) / 1.98) + B[j][1]; return [Math.cos(a) * R1, c + B[j][0], Math.sin(a) * R1, i % 2 ? 0x1b1c1f : 0x232428] }), null])
    const b = 1.28, R1 = raggio(-b, c, (c - 0.36) / 1.98) + 0.034, q = (g, t, r, dy = 0) => [g, t, Math.cos(b) * r, c + dy, Math.sin(b) * r, 0, PI / 2 - b]; p.push(q(smussata(0.10, 0.066, 0.016, 0.004), CHIARO, R1 - 0.012), q(smussata(0.07, 0.05, 0.034, 0.008), FERRO, R1 + 0.002), q(tornito(0.013, 0.013, 0.085, 10).rotateZ(PI / 2), CHIARO, R1 + 0.012), q(smussata(0.036, 0.16, 0.005, 0.001), 0x1b1c1f, R1 - 0.006, -0.10)) }
  if (F) { const P = []; for (let k = 0; k < 13; k++) { const y = 0.46 + k * 0.148, s = k % 2 ? 1 : -1, a = -PI / 2 + s * 0.075, R1 = raggio(a, y, (y - 0.36) / 1.98) + 0.004; P.push([Math.cos(a) * R1, y, Math.sin(a) * R1]); for (const e of [-1, 1]) { const b = -PI / 2 + e * 0.075, R2 = raggio(b, y, (y - 0.36) / 1.98) + 0.002; p.push([new THREE.TorusGeometry(0.014, 0.005, 6, 12), CHIARO, Math.cos(b) * R2, y, Math.sin(b) * R2, 0, PI / 2 - b]) } } for (let k = 0; k < 12; k++) p.push([asta(P[k], P[k + 1], 0.0055, 6), 0xe8e4d8]) }
  return colorati(p)
}

/** La neve al piede: il vento la scava da una parte e la ammucchia dall'altra; attorno al telo resta un solco in ombra, l'orlo muore a lingue sulla neve battuta. */
export function nevePiede() {
  const n = 64, Q = [0.5, 0.60, 0.68, 0.78, 0.92, 1.1, 1.32, 1.6, 1.95, 2.35, 2.8], H = [0.24, 0.25, 0.33, 0.37, 0.35, 0.30, 0.225, 0.145, 0.07, 0.0, -0.3], pos = [], col = [], idx = []
  Q.forEach((q, i) => { for (let k = 0; k <= n; k++) { const a = k % n / n * 2 * PI, u = k % n / n, vento = 0.5 + 0.5 * Math.cos(a - 0.9), g = nube(u * 9, i * 0.55, 9) - 0.5, f = nube(u * 26, i * 1.3, 26) - 0.5, m = 1 + (i > 1 ? (0.24 * (vento - 0.5) + 0.30 * g) * Math.min(1, (i - 1) / 5) : 0), h = H[i] * (i === 10 ? 1 : 0.45 + 0.75 * vento + 0.45 * g) + 0.035 * f * (i > 1 && i < 9 ? 1 : 0), c = i < 2 ? 0.62 : i === 2 ? 0.84 : 0.97 + 0.03 * f
    pos.push(Math.cos(a) * q * m, h, Math.sin(a) * q * m); col.push(0.86 * c, 0.9 * c, 0.955 * c + 0.03 * (1 - c)) } })
  for (let i = 0; i + 1 < Q.length; i++) for (let k = 0; k < n; k++) { const q = i * (n + 1) + k, w = q + n + 1; idx.push(q, q + 1, w, w, q + 1, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals()
  const N = g.attributes.normal; for (let i = 0; i < Q.length; i++) { const a = i * (n + 1), b = a + n, m = [0, 1, 2].map((c) => (N.array[a * 3 + c] + N.array[b * 3 + c]) / 2); for (const k of [a, b]) N.setXYZ(k, ...m) } return g
}
