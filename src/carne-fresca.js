// La carne del macellaio: il pacco in carta e spago, tre tagli crudi sul foglio aperto, il coltello da caccia a serramanico. Puliti: niente sangue che cola.
//   paccoCarne(grande)      false: selvaggina minuta, 16 × 10 × 6 cm · true: un pezzo di cervo, 22 × 14 × 8 cm. Origine al centro della base, nodo sopra.
//   taglioCarne(quale)      0 lombata di cervo · 1 due fette · 2 costolette. Origine al centro del foglio, in basso.
//   coltelloCaccia()        origine al centro del manico, lama verso +y, filo verso +z. o.apri(0…1): 0 chiuso, 1 aperto (nasce chiuso). Lungo 11,5 cm chiuso, 21 aperto.
// Tutti hanno o.livello(0 da vicino | 1 da lontano). Le geometrie sono condivise: per toglierli basta levarli dalla scena, senza dispose.
import * as THREE from 'three'
import { caso, nuvole, velo, tornio, pallina, pezzo, filo, materia, fondiMaterie, poni, ricco } from './scultura.js'

const PI = Math.PI, TAU = PI * 2, V = (p) => new THREE.Vector3(...p), lin = (h) => new THREE.Color(h).toArray(), sale = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, misto = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), pot = (x, e) => Math.sign(x) * Math.abs(x) ** e
let k = 1
const n = (x, min) => Math.max(min, Math.round(x * k))

// ───────── carta e spago
const CARTA = lin('#c3a27c'), OMBRA = lin('#8d6c4b'), UNTA = lin('#9a7650')
/** Le grinze: creste sottili dove due rumori si incontrano. */
const grinza = (x, y, z) => { const a = nuvole(x * 26 + 3, y * 26, z * 26, 3), b = nuvole(x * 52, y * 52 + 5, z * 52, 2); return Math.max(0, 1 - Math.abs(a - 0.5) * 11) * 0.7 + Math.max(0, 1 - Math.abs(b - 0.5) * 9) * 0.3 }
const tintaCarta = (unto = () => 0, buio = () => 0) => (x, y, z) => { const g = grinza(x, y, z), f = nuvole(x * 420, y * 420, z * 420, 2), m = nuvole(x * 14, y * 14 + 2, z * 14, 3); return misto(misto(CARTA, UNTA, unto(x, y, z)), OMBRA, Math.min(1, buio(x, y, z) + 0.2 * (1 - g) * m)).map((c) => c * (0.82 + 0.16 * g + 0.16 * f + 0.12 * (m - 0.5))) }
/** Spago a due capi attorcigliati lungo dei punti; da lontano un filo solo. */
function spago(punti, r = 0.00105, chiuso = false) {
  const cv = new THREE.CatmullRomCurve3(punti.map(V), chiuso), L = cv.getLength(), col = (x, y, z) => lin('#b59a6c').map((c) => c * (0.55 + 0.75 * nuvole(x * 700, y * 700, z * 700, 2))); if (k < 0.7) return [materia(new THREE.TubeGeometry(cv, Math.max(6, Math.round(L / 0.014)), r * 1.35, 4, chiuso), '#9d865e', { ruvido: 0.95 })]
  const passi = Math.max(8, Math.round(L / 0.0012)), giri = Math.max(1, Math.round(L / 0.0068)), F = cv.computeFrenetFrames(passi, chiuso)
  return [0, PI].map((s) => { const P = []; for (let i = 0; i <= passi; i++) { const a = i / passi * giri * TAU + s; P.push(cv.getPointAt(i / passi).addScaledVector(F.normals[i], Math.cos(a) * r * 0.62).addScaledVector(F.binormals[i], Math.sin(a) * r * 0.62)) } return materia(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), passi, r * 0.72, 5), col, { ruvido: 0.95 }) })
}
function pacco(q) {
  const [hx, hy, hz] = q ? [0.108, 0.039, 0.068] : [0.078, 0.029, 0.048], L = [], s = q * 17
  /** Un punto della carta: x lungo il pacco, a l'angolo attorno, fuori quanto si stacca. */
  const pelle = (x, a, fuori = 0) => {
    const C = Math.cos(a), S = Math.sin(a), e = 0.36, u = Math.min(1, Math.abs(x) / hx), gonfia = 1 - 0.13 * u ** 3, cy = pot(S, e), cz = pot(C, e), p = [x, cy * hy * (cy > 0 ? 1.0 - 0.05 * cz * cz + 0.05 * (1 - u * u) : 1), cz * hz * gonfia]
    const b = nuvole(p[0] * 17 + s, p[1] * 17, p[2] * 17, 3) - 0.5, g = grinza(p[0] + s, p[1], p[2]), base = cy < -0.93 ? 0 : 1, stretto = Math.exp(-((x / 0.0065) ** 2)) * 0.0022 + Math.exp(-((p[2] / 0.0065) ** 2)) * 0.0018, d = fuori + base * (b * 0.007 + g * 0.0011 - stretto), l = Math.hypot(cy / hy * 0.05, cz / hz * 0.05) || 1
    return [p[0], Math.max(-hy, p[1] + cy / hy * 0.05 / l * d) + hy, p[2] + cz / hz * 0.05 / l * d]
  }
  const macchie = (x, y, z) => 0.75 * sale(0.6, 0.72, nuvole(x * 19 + s, y * 19, z * 19 + 4, 2)), sotto = (x, y, z) => 0.55 * (1 - sale(0, 0.012, y)) + 0.45 * Math.exp(-((x / 0.004) ** 2)) + 0.4 * Math.exp(-((z / 0.004) ** 2)) * (y > hy ? 1 : 0.6)
  const NV = n(q ? 130 : 100, 22), capi = 5
  L.push(materia(velo((u, v) => { const j = v * NV, a = -u * TAU, t = Math.min(1, Math.max(0, (j - capi) / (NV - 2 * capi))), f = j < capi ? j / capi : j > NV - capi ? (NV - j) / capi : 1, x = (t * 2 - 1) * hx, p = pelle(x, a), g = Math.sqrt(1 - (1 - f) ** 2); return [p[0] + Math.sign(x) * 0.004 * (f < 1 ? 1 - f * f : 0), hy + (p[1] - hy) * (f < 1 ? 0.0001 + 0.9999 * g : 1), p[2] * (f < 1 ? g : 1)] }, n(q ? 150 : 120, 28), NV), tintaCarta(macchie, sotto), { ruvido: 0.86 }))
  // il lembo sopra: un bordo strappato a mano che corre per il lungo, appena sollevato
  L.push(materia(velo((u, v) => { const x = (u - 0.5) * 2 * hx * 0.97, bordo = 0.95 + 0.09 * nuvole(x * 60 + s, 3, 1, 3), a = PI / 2 + (v - 0.22) * bordo * 0.8, p = pelle(x, a, 0.0007 + 0.0016 * v ** 4 * (0.4 + nuvole(x * 30, 7, s, 2))); return p }, n(110, 16), n(16, 3), false), tintaCarta(macchie, (x, y, z) => 0.8 * sotto(x, y, z)), { ruvido: 0.86, doppio: true }))
  // le testate: l'orecchia piegata a busta, una sopra l'altra
  for (const l of [-1, 1]) for (const [verso, alza] of [[-1, 0.0006], [1, 0.0014]]) L.push(materia(velo((u, v) => { const w = 1 - 0.62 * v ** 1.15, z = (u - 0.5) * 2 * hz * 0.83 * w, y = hy + verso * hy * (0.86 - 1.22 * v); return [l * (hx + 0.0042 + alza + 0.0009 * grinza(z, y, s + l) + 0.0011 * v ** 5 - 0.0045 * (1 - v) ** 6 - 0.0025 * (Math.abs(z) / hz) ** 4), y, z] }, n(44, 8), n(30, 5), false), tintaCarta(macchie, (x, y, z) => 0.18 + 0.4 * Math.exp(-((z / 0.004) ** 2))), { ruvido: 0.86, doppio: true }))
  // lo spago in croce: segue la carta e la stringe
  const giro = Array.from({ length: 40 }, (_, i) => pelle(0, i / 40 * TAU, 0.0011)), lungo = []; for (let i = 0; i <= 18; i++) lungo.push(pelle((i / 18 * 2 - 1) * hx * 0.97, PI / 2, 0.0024)); for (const y of [0.8, 0.5, 0.2]) lungo.push([hx + 0.0064, hy + (y * 2 - 1) * hy * 0.8, 0]); for (let i = 18; i >= 0; i--) { const p = pelle((i / 18 * 2 - 1) * hx * 0.94, -PI / 2, 0); lungo.push([p[0], 0.0007, 0]) } for (const y of [0.2, 0.5, 0.8]) lungo.push([-hx - 0.0064, hy + (y * 2 - 1) * hy * 0.8, 0])
  L.push(spago(giro, 0.00105, true), spago(lungo, 0.00105, true))
  // il nodo e il fiocco sopra
  const t = pelle(0, PI / 2, 0.003)[1], su = (P) => P.map(([x, y, z]) => [x, Math.max(t + y, pelle(x, PI / 2 - Math.min(1, Math.max(-1, z / hz)) * 0.5, 0.0012)[1] + y * 0.6), z]); L.push(spago([[-0.0034, t, 0.0026], [-0.001, t + 0.0028, 0.0034], [0.0028, t + 0.0026, 0.001], [0.0026, t + 0.0004, -0.0032], [-0.0012, t + 0.0024, -0.0036], [-0.0036, t + 0.0022, 0]], 0.0011, true), spago([[-0.0016, t + 0.0034, -0.0034], [0.0004, t + 0.0044, 0], [0.0012, t + 0.0032, 0.0036], [0.0002, t, 0.002]], 0.0011))
  for (const l of [-1, 1]) L.push(spago(su([[0, 0.003, 0], [l * 0.012, 0.0085, 0.007], [l * 0.027, 0.0065, 0.013], [l * 0.034, 0.003, 0.006], [l * 0.025, 0.0035, -0.001], [l * 0.011, 0.0055, -0.001], [0, 0.0025, 0]])), spago(su([[0, 0.0025, 0], [l * 0.008, 0.004, -0.01 * l], [l * 0.02, 0.0012, -0.019], [l * 0.027, 0.0008, -0.029 + 0.004 * l]])))
  return L
}

// ───────── la carne
const ROSSO = lin('#5c1418'), SCURO = lin('#360a0f'), VIVO = lin('#842529'), GRASSO = lin('#d9c6a4'), PELLICINA = lin('#b79a94'), OSSO = lin('#d8c9a8')
/** Il taglio: fibre fitte viste di testa, vene sottili di grasso, il bordo un po' più scuro. f: [quanto grasso, seme]. */
const taglio = (vene, s) => (x, y, z) => { const a = nuvole(x * 210 + s, y * 210, z * 210, 2), b = nuvole(x * 48 + s, y * 48, z * 48, 3), v = nuvole(x * 33 + s * 3, y * 33 + 4, z * 33, 3), riga = Math.max(0, 1 - Math.abs(v - 0.5) * 34) * sale(0.42, 0.6, b); return misto(misto(misto(SCURO, ROSSO, sale(0.25, 0.6, b)), VIVO, 0.65 * sale(0.42, 0.78, a)), GRASSO, vene * riga).map((c) => c * (0.78 + 0.44 * a)) }
/** Fuori: le fibre corrono per il lungo (asse x), con la pellicina argentea a chiazze. */
const fibra = (argento, s) => (x, y, z) => { const a = nuvole(x * 16 + s, y * 230, z * 230, 2), b = nuvole(x * 22, y * 44 + s, z * 44, 3), p = argento * sale(0.52, 0.68, nuvole(x * 11 + s, y * 30, z * 30, 3)); return misto(misto(misto(SCURO, ROSSO, sale(0.2, 0.6, b)), VIVO, 0.55 * sale(0.45, 0.75, a)), PELLICINA, p * (0.45 + 0.4 * a)).map((c) => c * (0.75 + 0.5 * a)) }
const UMIDA = { ruvido: 0.36 }
const ROSA = lin('#c98a7c'), PELLE = lin('#c9a883')
/** Una fetta posata: contorno r(a), alta h, col giro di grasso dove dice `grasso(a)` da 0 a 1. */
function fetta(r, h, grasso, s, nu = 120, nv = 70) {
  const c = taglio(0.8, s); return materia(velo((u, v) => { const a = -u * TAU, w = v * 2 - 1, R = r(a), e = 0.24, l = Math.min(1, (1 - Math.abs(w)) * 1.35), g = l >= 1 ? 1 : 1 - (1 - l) ** 2.6, y = Math.abs(w) < 0.26 ? w / 0.26 * h / 2 * 0.86 : Math.sign(w) * h / 2 * (0.86 + 0.14 * sale(0.26, 0.26 + e, Math.abs(w))), b = (nuvole(Math.cos(a) * R * g * 40 + s, w * 2, Math.sin(a) * R * g * 40, 3) - 0.5) * 0.0032; return [Math.cos(a) * R * g, h / 2 + y + (w > 0 ? b * (0.4 + g) : 0), Math.sin(a) * R * g] }, n(nu, 20), n(nv, 12)),
    (x, y, z) => { const a = Math.atan2(z, x), q = Math.hypot(x, z) / r(a), f = grasso(a), m = nuvole(x * 90, y * 90 + s, z * 90, 3), onda = nuvole(Math.cos(a) * 3 + s, Math.sin(a) * 3, 2, 3), largo = f * (0.05 + 0.13 * onda), dentro = sale(1 - largo - 0.025, 1 - largo + 0.01, q + (m - 0.5) * 0.045) * (f > 0.05 ? 1 : 0)
      // il grasso di lato non è una fascia dipinta: è a strati, rosato verso la carne, con la pellicina asciutta sopra e qualche venatura che scende
      const alto = Math.min(1, Math.max(0, y / h)), vena = Math.max(0, 1 - Math.abs(nuvole(a * 9 + s, y * 130, 1, 3) - 0.5) * 9), strato = nuvole(a * 4 + s, y * 420, 3, 2), rosa = Math.min(1, 0.22 + 0.5 * vena + 0.45 * sale(0.25, 0, alto) + 0.4 * (1 - dentro))
      const gr = misto(misto(GRASSO, ROSA, rosa), PELLE, 0.35 * sale(0.985, 1.0, q) * sale(0.45, 0.7, strato)).map((e) => e * (0.62 + 0.34 * m + 0.3 * strato)); return misto(c(x, y, z), gr, dentro * (1 - 0.18 * vena)) }, UMIDA)
}
/** Il foglio del pacco steso: pieghe della scatola ancora segnate, angoli che si rialzano, alone d'unto sotto la carne. */
function foglio(w, d, unto, s) {
  const piega = (x) => Math.max(0, 1 - Math.abs(x) / 0.004); return materia(velo((u, v) => { let x = (u - 0.5) * w, z = (v - 0.5) * d; const ex = Math.abs(u - 0.5) * 2, ez = Math.abs(v - 0.5) * 2, lon = Math.hypot(x / unto[0], z / unto[1]), via = sale(0.95, 1.6, lon), y = 0.0009 + via * (0.0032 * nuvole(x * 24 + s, 1, z * 24, 3) + 0.0014 * grinza(x + s, 0, z)) + 0.02 * (ex * ez) ** 5 * (0.4 + 1.1 * caso(s + (u > 0.5) * 2 + (v > 0.5))) + 0.0022 * via * (piega(Math.abs(x) - w * 0.31) + piega(Math.abs(z) - d * 0.3)); x += 0.0022 * (nuvole(z * 45, s, 2, 3) - 0.5) * ex ** 8; z += 0.0022 * (nuvole(x * 45, s, 5, 3) - 0.5) * ez ** 8; return [x, y, z] }, n(130, 14), n(104, 12), false),
    tintaCarta((x, y, z) => { const l = Math.hypot(x / unto[0], z / unto[1]) + 0.22 * (nuvole(x * 30 + s, 2, z * 30, 3) - 0.5); return 0.85 * (1 - sale(0.98, 1.16, l)) }, (x, y, z) => { const l = Math.hypot(x / unto[0], z / unto[1]); return 0.55 * (1 - sale(0.72, 1.02, l)) + 0.3 * (piega(Math.abs(x) - w * 0.31) + piega(Math.abs(z) - d * 0.3)) }), { ruvido: 0.84, doppio: true })
}
/** Un osso o un pezzo tondo lungo dei punti, coi capi chiusi. */
function asta(punti, r, colore, o, lati = 14, giri = 24) { lati = n(lati, 6); giri = n(giri, 5); const c = new THREE.CatmullRomCurve3(punti.map(V)), F = c.computeFrenetFrames(giri), nv = giri + 4; return materia(velo((u, v) => { const j = Math.round(v * nv), i = Math.min(giri, Math.max(0, j - 2)), f = j === 0 || j === nv ? 0 : j === 1 || j === nv - 1 ? 0.8 : 1, a = -u * TAU, q = r(i / giri, a) * f, p = c.getPointAt(i / giri); return p.addScaledVector(F.normals[i], Math.cos(a) * q).addScaledVector(F.binormals[i], Math.sin(a) * q).toArray() }, lati, nv), colore, o) }
const TAGLI = [
  () => { // la lombata: un pezzo solo, tagliato netto a un capo, dall'altro si assottiglia
    const s = 3, X = [-0.088, 0.092], NV = n(150, 24), capo = 9, testa = taglio(0.7, s), fuori = fibra(0.9, s), sez = (t, a) => { const g = 1 - 0.42 * sale(0.62, 1, t) - 0.05 * sale(0.2, 0, t), C = Math.cos(a), S = Math.sin(a), y = S * 0.029 * g * (S < 0 ? 0.62 : 1), z = C * 0.041 * g + 0.004 * Math.sin(t * 5); return [y + (nuvole(t * 5, C * 2 + s, S * 2, 3) - 0.5) * 0.009 + 0.0016 * Math.sin(a * 3 + t * 4), z] }
    return [foglio(0.33, 0.25, [0.105, 0.056], s), materia(velo((u, v) => { const j = v * NV, a = -u * TAU, f = j < capo ? j / capo : j > NV - 7 ? (NV - j) / 7 : 1, t = Math.min(1, Math.max(0, (j - capo) / (NV - capo - 7))), [y, z] = sez(t, a), g = j < capo ? Math.min(1, f * 1.04) : Math.sqrt(1 - (1 - f) ** 2), x = X[0] + (X[1] - X[0]) * t + (j > NV - 7 ? 0.012 * (1 - g * g) ** 0.5 : j < capo ? -0.0022 * Math.sqrt(1 - f ** 4) + 0.001 * (nuvole(y * 90 * f, z * 90 * f, 1, 2) - 0.5) : 0); return [x, Math.max(0.0016, 0.0185 + y * g), z * g] }, n(130, 22), NV), (x, y, z) => { const d = sale(X[0] + 0.0015, X[0] - 0.0004, x); return misto(fuori(x, y, z), testa(x, y, z), d) }, UMIDA)]
  },
  () => { // due fette spesse, una mezza sopra l'altra, col bordo di grasso
    const s = 11, r = (q) => (a) => 0.051 * (1 + 0.17 * Math.cos(a * 2 + q) + 0.07 * Math.cos(a * 3 + 1.3 * q) - 0.13 * Math.exp(-(((a - 2.2) / 0.3) ** 2))), g = (a) => sale(-0.15, 0.45, Math.sin(a + 0.7)), A = fetta(r(0.3), 0.021, g, s), B = fetta(r(0.8), 0.02, g, s + 5)
    return [foglio(0.32, 0.25, [0.108, 0.074], s), poni(A, [-0.037, 0.0014, 0.004], [0, 0.3, 0]), poni(B, [0.036, 0.0095, -0.006], [0, -0.55, 0.205])]
  },
  () => { // quattro costolette a ventaglio, l'osso pulito che sporge
    const s = 23, L = [foglio(0.33, 0.27, [0.112, 0.088], s)]; for (let i = 0; i < 4; i++) { const q = i * 1.7, r = (a) => 0.0295 * (1 + 0.12 * Math.cos(a * 2 + q) + 0.06 * Math.cos(a * 3 + q) + 0.2 * Math.exp(-((Math.atan2(Math.sin(a - PI), Math.cos(a - PI)) / 0.5) ** 2))), giro = 0.34 * (1.5 - i), dove = [-0.066 + i * 0.041, 0.0016 + i * 0.0014, 0.034 - 0.006 * (i % 2)]
      const pz = [poni(fetta(r, 0.0165, (a) => 0.9 * sale(0.1, 0.7, Math.cos(a - 2.1)), s + i * 3, 96, 56), [0, 0, 0], [0, PI / 2 + 0.0, 0]), asta([[0, 0.0075, 0.016], [0.002, 0.0085, -0.02], [0.004, 0.0095, -0.05], [0.0095, 0.0085, -0.082 - 0.005 * caso(i)]], (t, a) => (0.0052 + 0.0011 * sale(0.75, 1, t) + 0.0004 * Math.sin(t * 23 + i)) * (1 - 0.28 * Math.sin(a) ** 2), (x, y, z) => { const m = nuvole(x * 150, y * 150 + i, z * 60, 3); return misto(OSSO, lin('#8a4a40'), 0.75 * sale(-0.045, -0.02, z + (m - 0.5) * 0.02) + 0.5 * sale(0.6, 0.75, m) * sale(-0.08, -0.05, z)).map((c) => c * (0.74 + 0.4 * m)) }, { ruvido: 0.5 }, 16, 40)]; for (const g of pz) L.push(poni(g, dove, [0, giro, 0.035])) } return L
  },
]

// ───────── il coltello a serramanico: guancette di corno, collarini d'ottone, molla sul dorso
const MANICO = 0.0575, PERNO = [0, 0.05, 0.0035]
function coltello() {
  const L = [], curva = (y) => -0.0032 * (y / 0.05) ** 2, mezza = (y) => 0.0112 - 0.0012 * Math.cos(y * 95) + 0.0018 * sale(-0.03, -0.055, y), ottone = (x, y, z) => lin('#a8823f').map((c) => c * (0.62 + 0.6 * nuvole(x * 160, y * 160, z * 160, 3))), acciaio = (x, y, z) => lin('#a5a9ac').map((c) => c * (0.72 + 0.4 * nuvole(x * 500, y * 40, z * 500, 2)))
  const corno = (x, y, z) => { const s = nuvole(x * 260, y * 46, z * 260 + 3, 3), m = nuvole(x * 40, y * 34 + 2, z * 60, 3); return misto(misto(lin('#3b2819'), lin('#b8976a'), sale(0.34, 0.6, s)), lin('#dac49a'), 0.55 * sale(0.55, 0.75, m) * sale(0.0045, 0.0075, Math.abs(x))) }
  /** Mezza guancia da y0 a y1, piatta verso la lama e bombata fuori. */
  const guancia = (l, y0, y1, grosso, col, o, rug = 0) => { const nv = n(60, 10); return materia(velo((u, v) => { const j = v * nv, f = j < 3 ? Math.sqrt(1 - (1 - j / 3) ** 2) : j > nv - 3 ? Math.sqrt(1 - (1 - (nv - j) / 3) ** 2) : 1, y = y0 + (y1 - y0) * v, a = -u * TAU * l, C = Math.cos(a), S = Math.sin(a), fondo = 1 - 0.45 * sale(MANICO - 0.006, MANICO, Math.abs(y)), solco = rug * (0.0016 * Math.max(0, nuvole(C * 5 + l, y * 46, S * 9, 3) - 0.44) * 4 - 0.0005), x = 0.0017 + (C > 0 ? C ** 0.62 * (grosso - solco) * fondo : 0) * f; return [l * x, y, curva(y) + pot(S, 0.86) * (mezza(y) - 0.4 * solco) * fondo * (0.6 + 0.4 * f)] }, n(44, 12), nv), col, o) }
  for (const l of [-1, 1]) { L.push(guancia(l, -0.045, 0.0385, 0.0062, corno, { ruvido: 0.42 }, 1), guancia(l, 0.0375, MANICO, 0.0056, ottone, { metallo: 1, ruvido: 0.32 }), guancia(l, -MANICO, -0.044, 0.0056, ottone, { metallo: 1, ruvido: 0.32 })); for (const y of [-0.03, 0.022]) L.push(poni(materia(pallina(0.0017, n(12, 6), n(8, 4)), ottone, { metallo: 1, ruvido: 0.3 }), [l * 0.0072, y, curva(y)], [0, 0, 0], [0.5, 1, 1])); L.push(poni(materia(tornio([[0.0032, 0], [0.003, 0.0006], [0.0004, 0.0009]], { lati: n(20, 8), giri: 4 }), acciaio, { metallo: 1, ruvido: 0.3 }), [l * 0.0069, PERNO[1], PERNO[2] - 0.001], [0, 0, -l * PI / 2])) }
  // la molla: chiude il dorso fra le due guance
  L.push(materia(velo((u, v) => { const y = -0.055 + 0.108 * v, a = -u * TAU, c = curva(y) - mezza(y) * 0.86; return [pot(Math.cos(a), 0.5) * 0.0018, y, c + pot(Math.sin(a), 0.5) * 0.0017] }, 12, n(30, 6)), acciaio, { metallo: 1, ruvido: 0.36 }))
  // la lama, col filo verso +z: dorso dritto che scende alla punta, sguscio basso, tacca per l'unghia. Coordinate dal perno
  const LU = 0.1025, dorso = (y) => -0.0088 + 0.0095 * sale(0.066, LU, y) ** 1.5, tagl = (y) => (y < 0.012 ? 0.0052 : 0.0052 + 0.0036 * sale(0.012, 0.02, y)) - 0.0081 * sale(0.058, LU, y) ** 1.8, lama = materia(velo((u, v) => { const y = -0.0055 + (LU + 0.0055) * v ** 0.92, a = u * 2, l = a < 1 ? 1 : -1, w = a < 1 ? a : 2 - a, d = dorso(y), e = tagl(y), z = d + (e - d) * w, punta = 1 - 0.75 * sale(0.075, LU, y), t = 0.00135 * punta * (y < 0.011 ? 1 : 1 - sale(0.42, 1, w) ** 1.1 * 0.97) - 0.00022 * Math.exp(-(((w - 0.25) / 0.05) ** 2) - ((y - 0.055) / 0.012) ** 4); return [l * -t * (w < 0.02 ? 0.35 : 1), y, z] }, n(56, 14), n(96, 14)), (x, y, z) => { const f = nuvole(x * 40, y * 28, z * 900, 2), d = tagl(y) - z; return lin(d < 0.0011 && y > 0.014 ? '#d5d9dc' : '#a3a8ad').map((c) => c * (0.78 + 0.32 * f)) }, { metallo: 1, ruvido: 0.24, doppio: true })
  return { corpo: L, lama: [lama] }
}

// ───────── mettere insieme
const fatte = new Map(); let MAT = null
const materiale = () => (MAT ??= ricco())
/** Le geometrie, da vicino (fine 1) o da lontano (0,3). */
export function formeCarne(nome, v = 0, fine = 1) { const c = `${nome}${v}/${fine}`; let r = fatte.get(c); if (r) return r; k = fine; const L = nome === 'pacco' ? pacco(v) : nome === 'taglio' ? TAGLI[v]() : coltello(); k = 1; r = {}; for (const [q, l] of Object.entries(Array.isArray(L) ? { corpo: L } : L)) r[q] = fondiMaterie(l); fatte.set(c, r); return r }
/** Costruisce tutto a passi, prima che serva: for (const _ of preparaCarne()) … un passo per fotogramma. */
export function* preparaCarne() { for (const [nome, N] of [['pacco', 2], ['taglio', 3], ['coltello', 1]]) for (let v = 0; v < N; v++) for (const f of [0.3, 1]) { formeCarne(nome, v, f); yield } }
function metti(nome, v) {
  const o = new THREE.Group(), F = [formeCarne(nome, v, 1), formeCarne(nome, v, 0.3)], M = {}; o.name = nome === 'coltello' ? 'coltello-caccia' : `${nome}-carne`
  for (const q in F[0]) { const m = (M[q] = new THREE.Mesh(F[0][q], materiale())); m.castShadow = m.receiveShadow = true; m.name = o.name; m.userData.condivisa = true; o.add(m) }
  o.livello = (l) => { for (const q in M) M[q].geometry = F[l ? 1 : 0][q] }; return [o, M]
}
export const paccoCarne = (grande = false) => metti('pacco', grande ? 1 : 0)[0]
export const taglioCarne = (quale = 0) => metti('taglio', quale % TAGLI.length)[0]
export function coltelloCaccia() { const [o, M] = metti('coltello', 0); M.lama.position.set(...PERNO); o.apri = (a = 1) => { M.lama.rotation.x = PI * (1 - Math.min(1, Math.max(0, a))) }; o.apri(0); return o }
