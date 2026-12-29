// Le forme dell'aereo di montagna, del pacco, del telo e di quello che c'è dentro: tutte scolpite qui, niente da scaricare. Le sostanze (vernice, legno, tela, corda) sono quelle del gioco.
// Un monomotore ad ala alta inventato per Racines: crema e ottanio con una fascia arancio, ruote con gli sci, portellone aperto a sinistra e il pilota ai comandi. +z è il muso, +y il cielo.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { bastone, scolpisci, uovo } from './scolpito.js'
import { liscio, TELO } from './aereo-volo.js'
import { SOSTANZE, sostanza, TAGLIA, tipografia } from './sostanze.js'
import { anelloDi, asta, bandierina, cordone, cuci, di, fitto, forma, giro, GRANA, n as fino, palla, pezzo, scatola, tondo, vestita } from './aereo-materia.js'

const { PI, sin, cos, abs, sign, max, min, hypot, sqrt } = Math
const CREMA = '#efe6cf', OTTANIO = '#17606b', ARANCIO = '#e8762a', SCURO = '#22272d', LEGNO = '#c08f58', LEGNO2 = '#8c6238', CORDA = '#e6dcc2', GIUNTO = '#a39c89'
/** Una pelle tesa fra anelli di punti: fusoliera, ali, piani di coda. */
function pelle(anelli) {
  const n = anelli[0].length, P = [], I = []; for (const a of anelli) for (const p of a) P.push(...p)
  for (let j = 0; j + 1 < anelli.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n) }
  for (const [j, giu] of [[0, 1], [anelli.length - 1, 0]]) { const m = anelli[j].reduce((s, p) => s.map((v, k) => v + p[k] / n), [0, 0, 0]), c = P.length / 3; P.push(...m); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(...(giu ? [c, b, a] : [c, a, b])) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
  let v = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]) } if (v < 0) for (let k = 0; k < I.length; k += 3) { const q = I[k]; I[k] = I[k + 1]; I[k + 1] = q } // le facce guardano sempre in fuori
  g.setIndex(I); g.computeVertexNormals(); return g
}
/** Taglia una maglia lungo f(x, y, z) = 0: i colori cambiano su un bordo netto, non da un punto all'altro. Torna triangoli sciolti { p, n }. */
const sciogli = (g) => { const q = g.index ? g.toNonIndexed() : g, T = [], P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i += 3) T.push([0, 1, 2].map((k) => [P.getX(i + k), P.getY(i + k), P.getZ(i + k), N.getX(i + k), N.getY(i + k), N.getZ(i + k)])); return T }
const taglia = (T, f, solo = false) => { const O = []; for (const t of T) { const d = t.map((v) => f(v[0], v[1], v[2])); if (d.every((v) => v >= -1e-7)) { O.push(t); continue } if (d.every((v) => v <= 1e-7)) { if (!solo) O.push(t); continue } for (const segno of solo ? [1] : [1, -1]) { const L = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = d[i] * segno, b = d[j] * segno; if (a >= 0) L.push(t[i]); if (a > 0 && b < 0 || a < 0 && b > 0) { const u = a / (a - b); L.push(t[i].map((v, k) => v + (t[j][k] - v) * u)) } } for (let i = 1; i + 1 < L.length; i++) O.push([L[0], L[i], L[i + 1]]) } } return O }
const ricuci = (T, colore, fuori = 0) => { const n = T.length * 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 2), tinte = new Map(); T.forEach((t, i) => { const c = typeof colore === 'string' ? colore : colore((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3); let K = tinte.get(c); if (!K) tinte.set(c, (K = new THREE.Color(c))); t.forEach((v, j) => { const o = (i * 3 + j) * 3; for (let k = 0; k < 3; k++) { P[o + k] = v[k] + v[3 + k] * fuori; N[o + k] = v[3 + k] } C.set([K.r, K.g, K.b], o) }) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); return vestita(g) }
/** Dà spessore a una pelle ritagliata: una faccia fuori, una dentro e lo spigolo tutto attorno, arrotondato alla luce. */
const solido = (T, su, giu, colore) => {
  const O = [], S = new Map(), K = (v) => `${Math.round(v[0] * 1e4)},${Math.round(v[1] * 1e4)},${Math.round(v[2] * 1e4)}`, sposta = (v, d) => [v[0] + v[3] * d, v[1] + v[4] * d, v[2] + v[5] * d, v[3], v[4], v[5]], volta = (v) => [v[0], v[1], v[2], -v[3], -v[4], -v[5]]
  for (const t of T) { O.push(t.map((v) => sposta(v, su)), [t[0], t[2], t[1]].map((v) => volta(sposta(v, -giu)))); for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], q = K(a), r = K(b); if (q === r) continue; const k = q < r ? q + r : r + q; S.set(k, S.has(k) ? null : [a, b]) } }
  for (const l of S.values()) if (l) { const [a, b] = l, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [e[1] * a[5] - e[2] * a[4], e[2] * a[3] - e[0] * a[5], e[0] * a[4] - e[1] * a[3]], m = hypot(...w) || 1, f = (v, d, s) => { const p = sposta(v, d), N = [3, 4, 5].map((j, i) => w[i] / m + s * 0.8 * v[j]), h = hypot(...N) || 1; return [p[0], p[1], p[2], N[0] / h, N[1] / h, N[2] / h] }, A = f(a, su, 1), B = f(b, su, 1), C = f(b, -giu, -1), D = f(a, -giu, -1); O.push([A, D, C], [A, C, B]) }
  return ricuci(O, colore)
}
/** Una cinghia vera: un nastro con lo spessore che segue i punti [y, z], alla quota x. */
const cinghia = (x, V, largo, grosso, c) => pezzo(pelle(V.map(([y, z], i) => { const a = V[max(0, i - 1)], b = V[min(V.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, ny = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return [[-1, 0], [-0.97, 0.7], [-0.88, 1], [0, 1.12], [0.88, 1], [0.97, 0.7], [1, 0], [0, -0.05]].map(([u, h]) => [x + u * largo / 2, y - ny * h * grosso, z - nz * h * grosso]) })), c)
/** Divide una maglia in due: quello che sta dove tutte le f sono positive, e il resto. scelto dice quali triangoli guardare. */
const foro = (T, scelto, fs) => { let dentro = [], fuori = []; for (const t of T) (scelto(t) && !fs.some((f) => t.every((v) => f(v[0], v[1], v[2]) < 0)) ? dentro : fuori).push(t); for (const f of fs) { fuori = fuori.concat(taglia(dentro, (x, y, z) => -f(x, y, z), true)); dentro = taglia(dentro, f, true) } return [dentro, fuori] }
/** I lati di un poligono convesso visto di fianco ([z, y]) come distanze, allargate di `e`. */
const lati = (V, e = 0) => { const area = V.reduce((s, a, i) => { const b = V[(i + 1) % V.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1; return V.map((a, i) => { const b = V[(i + 1) % V.length], l = hypot(b[0] - a[0], b[1] - a[1]); return (x, y, z) => area * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (z - a[0])) / l + e }) }
const smussa = (z0, y0, z1, y1, r) => tonda([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], r)
/** Un poligono convesso con gli angoli tondi di raggio circa r. */
const tonda = (V, r) => V.flatMap((p, i) => { const a = V[(i + V.length - 1) % V.length], b = V[(i + 1) % V.length], verso = (q) => { const l = hypot(q[0] - p[0], q[1] - p[1]), k = min(r, l * 0.45) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] }, A = verso(a), B = verso(b), n = fino(5, 1); return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, u = 1 - t; return [0, 1].map((j) => u * u * A[j] + 2 * u * t * p[j] + t * t * B[j]) }) })
const anello = (z, y, w, h, e = 0.72, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, c = cos(a), s = sin(a); return [w * sign(c) * abs(c) ** e, y + h * sign(s) * abs(s) ** e, z] })
/** Il profilo di un'ala vera: naso tondo, dorso curvo, coda sottile. */
const profilo = () => { const n = fino(20, 7), q = (u) => 0.70 * (0.2969 * sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4), m = (u) => 0.10 * u * (1 - u), P = []; for (let i = 0; i <= n; i++) { const u = (1 + cos(i / n * PI)) / 2; P.push([u, m(u) + q(u) + 0.002]) } for (let i = 1; i <= n; i++) { const u = (1 - cos(i / n * PI)) / 2; P.push([u, m(u) - q(u) * 0.75]) } return P }
const ala = (staz, Q = profilo()) => pelle(staz.map(({ x, y, z, corda, grosso = 1, ritta = false }) => Q.map(([u, t]) => (ritta ? [(t - 0.10 * u * (1 - u)) * corda * grosso + x, y, z - u * corda] : [x, y + t * corda * grosso, z - u * corda]))))
/** Un'ala dipinta, coi colori netti e i giunti delle lamiere. k: lungo quale asse; colore(v); giunti: dove. */
const dipinta = (staz, k, colore, giunti = []) => { let T = sciogli(ala(staz)); for (const g of giunti) for (const e of [-0.005, 0.005]) T = taglia(T, (...p) => p[k] - g - e); return ricuci(T, (...p) => (giunti.some((g) => abs(p[k] - g) < 0.005) ? GIUNTO : colore(p[k]))) }

export const APERTURA = 12.4
const SEZIONI = [[2.56, -0.08, 0.57, 0.57, 1], [2.42, -0.075, 0.60, 0.61, 0.97], [2.2, -0.05, 0.64, 0.665, 0.86], [1.9, -0.01, 0.675, 0.72, 0.75], [1.45, 0.10, 0.70, 0.86, 0.7], [1.0, 0.18, 0.71, 0.96, 0.7], [0.6, 0.20, 0.71, 0.98, 0.7], [-0.6, 0.20, 0.71, 0.98, 0.7], [-1.5, 0.19, 0.66, 0.86, 0.72], [-2.6, 0.21, 0.50, 0.64, 0.76], [-4.0, 0.29, 0.29, 0.40, 0.82], [-5.2, 0.37, 0.11, 0.20, 0.9]]
/** Centro, mezza larghezza, mezza altezza e squadratura della fusoliera a una quota z qualsiasi: la pelle è curva anche fra una sezione e l'altra. */
const misure = (z) => {
  const S = SEZIONI; let i = 0; while (i + 2 < S.length && S[i + 1][0] > z) i++; const a = S[max(0, i - 1)], b = S[i], c = S[i + 1], d = S[min(S.length - 1, i + 2)], h = c[0] - b[0], t = (z - b[0]) / h
  return [1, 2, 3, 4].map((j) => { const mb = (c[j] - a[j]) / ((c[0] - a[0]) || 1) * h, mc = (d[j] - b[j]) / ((d[0] - b[0]) || 1) * h; return b[j] * (2 * t ** 3 - 3 * t * t + 1) + mb * (t ** 3 - 2 * t * t + t) + c[j] * (3 * t * t - 2 * t ** 3) + mc * (t ** 3 - t * t) })
}
const sezione = (z, n) => anello(z, ...misure(z), n)
/** Il punto della pelle sul fianco l, alla quota z e all'altezza y, rialzato di su: ci si dipinge e ci si avvita sopra. */
const fianco = (l, z, y, su = 0.003) => { const [c, w, h, e] = misure(z), k = min(0.999, abs(y - c) / h); return [l * (w * (1 - k ** (2 / e)) ** (e / 2) + su), y, z] }
/** Una striscia di vernice da a a b ([z, y]), larga w, che segue la pelle. dove(l, z, y) dà il punto. */
const striscia = (l, a, b, w, c, dove = fianco) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]) || 1, q = max(1, fino(L / 0.05, 1)), u = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2], T = [], P = (t, k) => { const z = a[0] + (b[0] - a[0]) * t + u[0] * k, y = a[1] + (b[1] - a[1]) * t + u[1] * k; return [...dove(l, z, y), l, 0, 0] }
  for (let i = 0; i < q; i++) { const A = P(i / q, -1), B = P((i + 1) / q, -1), C = P((i + 1) / q, 1), D = P(i / q, 1); T.push([A, B, C], [A, C, D]) }
  for (const t of T) { const [A, B, C] = t; if (((B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1])) * l < 0) { t[1] = C; t[2] = B } } return ricuci(T, c)
}
/** Uno sportello: il filo scuro della fessura e le viti a quarto di giro negli angoli. */
const sportello = (l, z0, y0, z1, y1, c) => { const V = smussa(z0, y0, z1, y1, 0.03), O = V.map((a, i) => striscia(l, a, V[(i + 1) % V.length], 0.007, c)); for (const z of [z0 + 0.03, (z0 + z1) / 2, z1 - 0.03]) for (const y of [y0 + 0.03, y1 - 0.03]) O.push(palla(0.010, '#aab0b5', fianco(l, z, y, 0.001), [0.5, 1, 1], 10)); return O }
/** La targa inventata, a tratti di pennello: ogni segno sta in un riquadro 0–1 per 0–1. */
const SEGNI = { R: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.8, 0.52], [0.8, 0.52, 0, 0.52], [0.35, 0.52, 0.85, 0]], C: [[0.85, 1, 0, 1], [0, 1, 0, 0], [0, 0, 0.85, 0]], 2: [[0, 1, 0.8, 1], [0.8, 1, 0.8, 0.52], [0.8, 0.52, 0, 0.52], [0, 0.52, 0, 0], [0, 0, 0.85, 0]], 7: [[0, 1, 0.85, 1], [0.85, 1, 0.3, 0]] }
const targa = (l, testo, z0, y0, alta, c) => { const larga = alta * 0.62, passo = alta * 0.88, tutta = testo.length * passo; return [...testo].flatMap((t, i) => (SEGNI[t] ?? []).map(([a, b, d, e]) => { const Z = (u) => (l > 0 ? z0 - i * passo - u * larga : z0 - tutta + i * passo + u * larga), w = alta * 0.15, k = hypot((d - a) * larga, (e - b) * alta) || 1, x = (d - a) * larga / k * w / 2, h = (e - b) * alta / k * w / 2, s = l > 0 ? -1 : 1; return striscia(l, [Z(a) - s * x, y0 + b * alta - h], [Z(d) + s * x, y0 + e * alta + h], w, c) })) }
/** Il profilo dell'ala in un punto: x lungo l'apertura, u dal naso (0) alla coda (1), sopra o sotto. */
const grosso = (u) => 0.70 * (0.2969 * sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4)
const suAla = (x, u, sopra = 1, su = 0) => { const X = abs(x), a = X < 2.6 ? X / 2.6 : (X - 2.6) / 3.22, y0 = X < 2.6 ? 1.17 + 0.07 * a : 1.24 + 0.13 * a, co = X < 2.6 ? 1.62 : 1.62 - 0.28 * a, z0 = X < 2.6 ? 1.12 : 1.12 - 0.14 * a, m = 0.10 * u * (1 - u); return [x, y0 + (sopra > 0 ? m + grosso(u) : m - grosso(u) * 0.75) * co + sopra * su, z0 - u * co] }
const naso = (x) => { const X = abs(x); return X < 2.6 ? 1.12 : 1.12 - 0.14 * (X - 2.6) / 3.22 }
const DERIVA = [[0.42, -3.35, 1.80, 0.35], [0.72, -3.92, 1.26, 0.55], [1.05, -4.20, 1.00, 0.7], [2.00, -4.68, 0.56, 0.8], [2.12, -4.80, 0.38, 0.5]]
const suDeriva = (l, z, y) => { let i = 0; while (i + 2 < DERIVA.length && DERIVA[i + 1][0] < y) i++; const [a, b] = [DERIVA[i], DERIVA[i + 1]], t = (y - a[0]) / (b[0] - a[0]), [z0, co, g] = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * t), q = grosso(max(0, min(1, (z0 - z) / co))) * co * g; return [l > 0 ? q + 0.004 : -0.75 * q - 0.004, y, z] }
/** Un attacco: la forcella, la scarpetta che lo carena e il bullone passante. */
const attacco = (p, verso, r, c) => { di('vernice'); const v = hypot(...verso), b = p.map((q, i) => q + verso[i] / v * 0.17); const O = [asta(p, b, r * 1.28, c, 1.9, 16)]; di('zinco'); O.push(scatola(r * 1.2, r * 3, r * 3.4, '#8f979d', p, [0, 0, 0], 0.008), tondo(0.016, 0.016, r * 3.4, '#c4cace', p, [0, 0, PI / 2], 8)); return O }
/** Il motore stellare: carter, nove cilindri con le alette di raffreddamento, aste, coperchi e cavi delle candele. Sta dentro il cofano, e si vede. */
export const MOZZO = [0, -0.08, 3.36]
function* motore() {
  const P = [], [, y, ] = MOZZO, vicino = GRANA.k > 0.9, medio = GRANA.k > 0.4, G = '#868d92', Z = 2.98
  di('liscio'); P.push(pezzo(new THREE.CylinderGeometry(0.60, 0.60, 0.02, fino(40, 12)), '#1d2125', [0, y, 2.74], [PI / 2, 0, 0])) // la paratia scura dietro
  di('alluminio'); P.push(giro([[0.001, 0.36], [0.07, 0.355], [0.10, 0.335], [0.115, 0.27], [0.165, 0.22], [0.185, 0.17], [0.19, 0.10], [0.20, 0.095], [0.20, 0.075], [0.19, 0.07], [0.19, -0.16], [0.001, -0.16]].reverse(), '#a7adb1', [0, y, Z], [PI / 2, 0, 0], 40)); yield
  const alette = vicino ? 11 : medio ? 4 : 0, prof = [[0.001, 0.02], [0.058, 0.02]]; for (let i = 0; i < alette; i++) { const h = 0.03 + i * 0.021; prof.push([0.062, h], [0.094, h + 0.002], [0.094, h + 0.007], [0.062, h + 0.010]) } prof.push([0.066, 0.270], [0.090, 0.278], [0.092, 0.318], [0.070, 0.340], [0.001, 0.344])
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 2 * PI, u = [sin(a), cos(a)], pos = (rr, t, dz) => [u[0] * rr + u[1] * t, y + u[1] * rr - u[0] * t, Z + dz], gz = [0, 0, -a]
    di('zinco'); P.push(giro([...prof].reverse(), i % 2 ? G : '#7d8489', pos(0.17, 0, -0.02), gz, 20)) // il giro delle alette: ognuna è un disco vero
    if (vicino) { di('alluminio'); for (const t of [-0.045, 0.045]) { P.push(scatola(0.036, 0.034, 0.085, '#b9bfc3', pos(0.520, t, 0.025), gz, 0.01)); di('zinco'); P.push(asta(pos(0.19, t * 0.75, 0.095), pos(0.510, t, 0.075), 0.0075, '#d5dade', 1, 8)); di('alluminio') } }
    if (vicino) { di('gomma'); P.push(cordone([pos(0.20, 0.02, 0.15), pos(0.28, 0.098, 0.13), pos(0.41, 0.104, 0.10), pos(0.47, 0.060, 0.09)], 0.0055, i % 2 ? '#8c3b22' : '#23272c', 14, 7)); di('zinco'); P.push(tondo(0.010, 0.010, 0.02, '#d9c27a', pos(0.200, 0, 0.115), [PI / 2, 0, 0], 6)) } yield
  }
  if (vicino) { di('gomma'); P.push(anelloDi(0.205, 0.011, '#2a2e33', [0, y, Z + 0.155], [0, 0, 0], 48)); di('zinco'); for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * 2 * PI; P.push(tondo(0.009, 0.009, 0.014, '#c8cdd1', [0.175 * sin(a), y + 0.175 * cos(a), Z + 0.205], [PI / 2, 0, 0], 6)) } }
  yield
  // il cofano: lamiera con lo spessore, labbro lucido, cerchi di rinforzo, ganci, e dietro le alette che lasciano uscire l'aria calda
  const C = [[0.655, 2.50], [0.668, 2.62], [0.674, 2.78], [0.668, 2.95], [0.645, 3.08], [0.612, 3.16]], L = [[0.612, 3.16], [0.598, 3.192], [0.576, 3.212], [0.552, 3.216], [0.533, 3.202], [0.524, 3.176], [0.525, 3.14]], D = [[0.525, 3.14], [0.55, 3.02], [0.60, 2.90], [0.645, 2.78], [0.640, 2.50], [0.655, 2.50]], lathe = (V, c) => giro(V.map(([rr, z]) => [rr, z - Z]), c, [0, y, Z], [PI / 2, 0, 0], 72)
  const curva = (V, q) => new THREE.CatmullRomCurve3(V.map(([a, b]) => new THREE.Vector3(a, b, 0))).getPoints(fino(q, V.length)).map((v) => [v.x, v.y])
  di('vernice'); P.push(lathe(curva(C, 26), OTTANIO)); di('alluminio'); P.push(lathe(curva(L, 14), '#a9afb4')); di('liscio'); P.push(lathe(D, '#2c3237')); yield
  di('vernice'); for (const [rr, z, c] of [[0.6755, 2.76, '#0f4750'], [0.6655, 2.57, ARANCIO], [0.638, 3.105, CREMA]]) P.push(anelloDi(rr - 0.006, c === '#0f4750' ? 0.008 : 0.0105, c, [0, y, z], [0, 0, 0], 60))
  if (medio) for (let i = 0; i < 22; i++) { const a = (i + 0.5) / 22 * 2 * PI; if (abs(a - PI) < 0.42) continue; P.push(pezzo(new RoundedBoxGeometry(0.160, 0.010, 0.17, 1, 0.004), i % 2 ? '#1a6773' : '#165a65', [0, 0, 0], [0.16, 0, 0]).translate(0, 0.672, 2.435).rotateZ(-a).translate(0, y, 0)) }
  yield; if (vicino) { di('zinco'); for (const a of [-2.2, -0.75, 0.75, 2.2]) for (const z of [2.68, 2.90]) { const rr = z > 2.8 ? 0.676 : 0.677; P.push(scatola(0.05, 0.012, 0.030, '#bfc5c9', [rr * sin(a), y + rr * cos(a), z], [0, 0, -a], 0.005), tondo(0.008, 0.008, 0.014, '#8d959b', [(rr + 0.006) * sin(a + 0.03), y + (rr + 0.006) * cos(a + 0.03), z], [0, 0, -a], 8)) } }
  if (vicino) for (let i = 0; i < 64; i++) { const a = i / 64 * 2 * PI; for (const [rr, z] of [[0.671, 2.71], [0.673, 2.81]]) P.push(palla(0.0065, '#14535d', [rr * sin(a), y + rr * cos(a), z], [1, 1, 1], 6)) }
  yield; di('zinco'); P.push(cordone([[0.30, -0.44, 2.70], [0.31, -0.62, 2.52], [0.31, -0.76, 2.30], [0.31, -0.82, 2.05], [0.31, -0.84, 1.86]], 0.055, '#6b5546', 28, 18), giro([[0.046, 0.05], [0.050, -0.012], [0.060, -0.018], [0.062, 0], [0.058, 0.05]].reverse(), '#8a6f5c', [0.31, -0.841, 1.865], [PI / 2 + 0.1, 0, 0], 24), palla(0.050, '#060606', [0.31, -0.840, 1.875], [1, 1, 0.2], 20)); for (const z of [2.28, 2.0]) P.push(asta([0.31, -0.58, z], [0.31, -0.82, z], 0.012, '#8d959b', 1.6)) // lo scarico
  di('vernice'); P.push(pezzo(new THREE.SphereGeometry(1, fino(28, 8), fino(18, 6)), '#14535d', [-0.27, -0.70, 2.36], [0, 0, 0], [0.13, 0.10, 0.30])); di('gomma'); P.push(palla(1, '#0b0d0f', [-0.27, -0.715, 2.61], [0.095, 0.065, 0.06], 20)) // il radiatore dell'olio
  return P
}
/** Le tre pale, svergolate come quelle vere, col mozzo a passo variabile. Il centro è l'origine. */
export const pale = forma('pale', () => {
  const P = [], q = fino(26, 8), giriP = fino(14, 5)
  for (let k = 0; k < 3; k++) {
    const A = []; for (let i = 0; i <= q; i++) { const u = i / q, rr = 0.10 + 1.12 * u, co = u < 0.12 ? 0.075 + 0.35 * u : 0.165 * (1 - 0.35 * max(0, u - 0.45)) * sqrt(max(0.02, min(1, (1.004 - u) * 11))), sp = 0.075 * (1 - u) ** 2.2 + 0.013, an = 0.95 - 0.68 * u ** 0.7, ca = cos(an), sa = sin(an); A.push(Array.from({ length: giriP * 2 }, (_, j) => { const f = j / (giriP * 2) * 2 * PI, x = cos(f) * co / 2, z = sin(f) * sp / 2 * (1 - 0.45 * cos(f)); return [x * ca - z * sa, rr, x * sa + z * ca] })) }
    let T = sciogli(pelle(A)); for (const h of [1.05, 1.11, 1.15]) T = taglia(T, (x, y) => y - h); di('vernice'); P.push(ricuci(T, (x, y) => (y > 1.15 ? ARANCIO : y > 1.11 ? CREMA : y > 1.05 ? ARANCIO : '#2a2f35')).rotateZ(k * 2 * PI / 3)); di('alluminio'); P.push(asta([0, 0.05, 0], [0, 0.17, 0], 0.046, '#c3c9cd', 1, 18).rotateZ(k * 2 * PI / 3), anelloDi(0.047, 0.010, '#8d959b', [0, 0.15, 0], [PI / 2, 0, 0], 22).rotateZ(k * 2 * PI / 3))
  }
  di('alluminio'); P.push(giro([[0.001, 0.10], [0.075, 0.095], [0.10, 0.06], [0.10, -0.06], [0.08, -0.10], [0.001, -0.10]].reverse(), '#aab0b5', [0, 0, 0], [PI / 2, 0, 0], 30)); di('vernice'); P.push(giro([...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI / 2; return [max(0.001, 0.082 * sin(a)), 0.09 + 0.13 * cos(a)] }), [0.080, 0.07]].reverse(), ARANCIO, [0, 0, 0], [PI / 2, 0, 0], 30)); return cuci(P)
})
/** Quello che lasciano gli anni: velo di sporco, pancia grigia, fuliggine dietro lo scarico, vernice più chiara dove batte il sole. */
const vissuto = (g) => {
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array
  for (let i = 0, o = 0; i < P.length; i += 3, o += 4) { const x = P[i], y = P[i + 1], z = P[i + 2], m = 0.5 + 0.25 * sin(x * 3.1 + z * 2.3 + 1.7 * sin(z * 1.3)) + 0.25 * sin(y * 5.3 + z * 4.7 - x * 2.1); let k = 0.93 + 0.08 * m + 0.035 * max(0, N[i + 1]); if (N[i + 1] < 0.1 && y < -0.2 && y > -1.1) k *= 1 - 0.20 * (0.4 + 0.6 * m) * min(1, (-0.2 - y) * 2.4); const f = Math.exp(-(((x - 0.31) / 0.20) ** 2)) * (y < -0.3 && y > -1 ? 1 : 0) * liscio(2.0, 1.75, z) * liscio(-3.4, 1.2, z); k *= 1 - 0.62 * f * (0.7 + 0.3 * m); for (let j = 0; j < 3; j++) C[o + j] *= k } return g
}
const PORTA = () => smussa(-0.92, -0.42, 0.42, 0.80, 0.13), LAMIERE = [2.16, 1.86, 0.52, -1.02, -1.75, -2.7, -3.7]
/** La fusoliera divisa in pelle, vetri, guarnizioni e cornice della porta: i buchi sono buchi, e dentro si vede l'abitacolo. */
let _guscio = null, _k = 0
const guscio = () => { if (_k !== GRANA.k) { _guscio = apriGuscio(); _k = GRANA.k } return _guscio }
function apriGuscio() {
  const A = [], giri = fino(72, 26), tratti = fino(4, 1); for (let i = 0; i + 1 < SEZIONI.length; i++) for (let k = 0; k < tratti; k++) A.push(sezione(SEZIONI[i][0] + (SEZIONI[i + 1][0] - SEZIONI[i][0]) * k / tratti, giri)); A.push(sezione(-5.2, giri))
  let T = sciogli(pelle(A)); const v = [], gomma = [], lato = (l) => (t) => t.every((p) => p[0] * l > 0.02), e = 0.022
  const apri = (scelto, fs) => { const [largo, resto] = foro(T, scelto, fs(e)), [d, bordo] = foro(largo, () => true, fs(0)); T = resto; gomma.push(...bordo); v.push(...d) }
  for (const l of [-1, 1]) { apri((t) => t.every((p) => p[4] > 0.02 && p[2] > 0.7 && p[2] < 2.4), (e) => [(x, y, z) => z - 1.08 + e, (x, y, z) => 1.76 - z + e, (x, y) => y - 0.60 + e, (x) => x * l - 0.03 + e, (x) => 0.48 - x * l + e]) } // il parabrezza, in due con un montante in mezzo
  for (const l of [-1, 1]) {
    apri(lato(l), (e) => [...lati(tonda([[1.03, 0.50], [1.40, 0.50], [1.72, 0.58], [1.50, 0.86], [1.03, 1.02]], 0.05), e), (x) => x * l - 0.545 + e])
    apri(lato(l), (e) => lati(smussa(0.55, 0.42, 0.95, 0.98, 0.15), e)); apri(lato(l), (e) => lati(smussa(-1.62, 0.44, -1.10, 0.86, 0.19), e)); if (l < 0) for (const z of [-0.90, -0.18]) apri(lato(l), (e) => lati(smussa(z, 0.42, z + 0.60, 0.94, 0.17), e))
  }
  const [largo, resto] = foro(T, lato(1), lati(PORTA(), 0.045)), [, cornice] = foro(largo, () => true, lati(PORTA())); return { T: resto, v, gomma, cornice }
}
/** Chi sta ai comandi: giacca a vento, cuffia sulle orecchie, mani sulla barra. */
const pilota = () => {
  const G = '#b5452c', N = '#23272e', P = '#c98f6d', q = (c, r, colore) => uovo(c, r, { colore }), L = [q([0, 0.18, 0], [0.21, 0.30, 0.15], G), q([0, 0.40, 0], [0.24, 0.12, 0.13], G), bastone([0, 0.45, 0], [0, 0.58, 0.01], 0.065, 0.06, { colore: P }), q([0, 0.70, 0.03], [0.095, 0.125, 0.115], P), q([0, 0.770, -0.012], [0.122, 0.098, 0.128], N), q([0, 0.70, -0.06], [0.112, 0.11, 0.08], N), q([0, 0.725, 0.105], [0.088, 0.032, 0.036], '#101317'), q([0, 0.68, 0.145], [0.02, 0.028, 0.025], P)]
  for (const l of [-1, 1]) L.push(bastone([l * 0.23, 0.40, 0], [l * 0.27, 0.16, 0.12], 0.07, 0.058, { colore: G }), bastone([l * 0.27, 0.16, 0.12], [l * 0.13, 0.20, 0.38], 0.058, 0.045, { colore: G }), q([l * 0.12, 0.21, 0.42], [0.045, 0.045, 0.055], N), q([l * 0.112, 0.69, 0.01], [0.035, 0.055, 0.05], '#3f4650'))
  return scolpisci(L, { da: [-0.42, -0.2, -0.25], a: [0.42, 0.9, 0.55], passo: [fitto(0.024), fitto(0.024), fitto(0.024)], k: 0.022, ombra: 0.35 }).translate(0.29, 0.10, 0.84)
}
export const aereo = forma('aereo', function* () {
  // pancia ottanio, una fascia arancio che sale verso la coda e un filo ottanio sopra; le lamiere hanno i giunti e i ribattini
  const f = (z) => -0.20 - 0.055 * z + 0.012 * z * z, P = [], vicino = GRANA.k > 0.9, medio = GRANA.k > 0.4; const { T: intera, gomma, cornice } = guscio(); let T = intera; yield
  for (const h of [-0.13, 0.13, 0.19, 0.225]) { yield; T = taglia(T, (x, y, z) => y - f(z) - h); } if (medio) for (const g of LAMIERE) { yield; for (const e of [-0.004, 0.004]) T = taglia(T, (x, y, z) => z - g - e) } yield
  yield; di('vernice'); for (let k = 0; k < T.length; k += 2200) { P.push(ricuci(T.slice(k, k + 2200), (x, y, z) => { const h = y - f(z), c = h < -0.13 ? OTTANIO : h < 0.13 ? ARANCIO : h > 0.19 && h < 0.225 ? OTTANIO : CREMA; return LAMIERE.some((g) => abs(z - g) < 0.004) ? (c === CREMA ? GIUNTO : c === ARANCIO ? '#a04e1a' : '#0d3f47') : c })); yield }
  yield; di('gomma'); P.push(solido(gomma, 0.007, 0.014, '#191c20')); di('alluminio'); P.push(solido(cornice, 0.012, 0.055, '#c9ced4'))
  yield; if (vicino) for (const g of LAMIERE) for (const e of [-0.028, 0.028]) sezione(g + e, fino(52)).forEach(([x, y, z], i) => { if (i % fino(26)) P.push(palla(0.0075, y > f(z) + 0.23 ? '#d8d0bb' : y > f(z) + 0.13 ? CREMA : y > f(z) - 0.13 ? '#d06a26' : '#14535d', [x, y, z], [1, 1, 1], 6)) })
  // dentro: la fodera, il pavimento di lamiera, i sedili, il cruscotto, chi guida e un'altra cassa legata in fondo
  yield; di('liscio'); P.push(ricuci(taglia(taglia(intera, (x, y, z) => 1.95 - z, true), (x, y, z) => z + 1.72, true).map(([a, b, c]) => [a, c, b].map((v) => [v[0], v[1], v[2], -v[3], -v[4], -v[5]])), '#4b525b', 0.022))
  yield; di('zinco'); P.push(scatola(1.16, 0.03, 3.3, '#5d646b', [0, -0.50, 0.15])); di('tessuto'); P.push(pezzo(new THREE.CylinderGeometry(0.98, 0.98, 0.02, fino(48)), '#3d434b', [0, 0.19, -1.70], [PI / 2, 0, 0], [0.62, 1, 0.80]))
  yield; for (const l of [-1, 1]) P.push(scatola(0.44, 0.12, 0.44, '#3a2c25', [l * 0.29, -0.06, 0.80], [0.08, 0, 0], 0.05), scatola(0.44, 0.62, 0.10, '#3a2c25', [l * 0.29, 0.26, 0.57], [-0.14, 0, 0], 0.05))
  yield; di('liscio'); P.push(vestita(pilota()), scatola(1.10, 0.26, 0.14, '#23282e', [0, 0.34, 1.62], [-0.3, 0, 0], 0.03)); di('zinco'); for (let i = 0; i < 6; i++) P.push(tondo(0.05, 0.05, 0.015, '#dfe3e6', [-0.40 + i * 0.16, 0.37, 1.545], [PI / 2 - 0.3, 0, 0], 16))
  yield; di('gomma'); P.push(asta([0.29, 0.02, 1.40], [0.29, 0.30, 1.27], 0.014, '#15181c'), anelloDi(0.11, 0.013, '#15181c', [0.29, 0.31, 1.25], [0.4, 0, 0], 24)); di('legno'); P.push(scatola(0.62, 0.46, 0.56, LEGNO, [-0.22, -0.24, -1.16], [0, 0.06, 0])); di('corda'); P.push(asta([0.60, 0.92, 0.34], [0.60, 0.92, -0.84], 0.012, CORDA))
  const m = APERTURA / 2, giunti = [-5.2, -4.3, -3.4, -2.5, -1.6, -0.75, 0.75, 1.6, 2.5, 3.4, 4.3, 5.2], meta = [{ x: 6.27, y: 1.405, z: 0.60, corda: 0.42, grosso: 0.12 }, { x: 6.25, y: 1.404, z: 0.66, corda: 0.58, grosso: 0.30 }, { x: 6.2, y: 1.40, z: 0.72, corda: 0.76, grosso: 0.48 }, { x: 6.1, y: 1.39, z: 0.86, corda: 1.06, grosso: 0.8 }, { x: 5.82, y: 1.37, z: 0.98, corda: 1.34 }, { x: 2.6, y: 1.24, z: 1.12, corda: 1.62 }]
  yield; { const staz = [...meta.map((q) => ({ ...q, x: -q.x })), { x: 0, y: 1.17, z: 1.12, corda: 1.62 }, ...[...meta].reverse()]; let A = sciogli(ala(staz)); for (const g of giunti) for (const e of [-0.005, 0.005]) A = taglia(A, (x) => x - g - e); yield; A = taglia(taglia(A, (x, y, z) => z - naso(x) + 0.085), (x, y, z) => z - naso(x) + 0.093)
    const M = (t, k) => (t[0][k] + t[1][k] + t[2][k]) / 3, bordo = (t) => abs(M(t, 0)) > 0.75 && abs(M(t, 0)) < 5.2 && M(t, 2) > naso(M(t, 0)) - 0.093; yield
    di('vernice'); P.push(ricuci(A.filter((t) => !bordo(t)), (x) => (giunti.some((g) => abs(x - g) < 0.005) ? GIUNTO : abs(x) > m - 1.0 ? ARANCIO : CREMA))); di('gomma'); P.push(ricuci(A.filter(bordo), (x, y, z) => (z < naso(x) - 0.085 ? '#6b6f73' : '#24282d'), 0.003)) } // il naso dell'ala è di gomma: gonfiandosi rompe il ghiaccio
  if (medio) { yield; di('vernice'); P.push(pezzo(new THREE.SphereGeometry(1, fino(40), fino(24)), CREMA, [0, 1.10, 0.36], [0, 0, 0], [0.60, 0.17, 1.0])) // la carenatura fra ala e tetto
    di('zinco'); for (const l of [-1, 1]) { for (const x of [0.95, 1.75, 2.55, 3.35, 4.35, 5.35]) { const a = suAla(l * x, 0.90, -1); P.push(scatola(0.022, 0.075, 0.20, '#8f979d', [a[0], a[1] - 0.030, a[2] + 0.03], [-0.12, 0, 0], 0.006), tondo(0.010, 0.010, 0.05, '#c8cdd1', [a[0], a[1] - 0.045, a[2] - 0.05], [0, 0, PI / 2], 8)) } const t = suAla(l * 1.25, 0.34, 1); P.push(tondo(0.055, 0.055, 0.018, '#c8cdd1', [t[0], t[1] + 0.004, t[2]], [0, 0, 0], 24), scatola(0.06, 0.012, 0.012, '#8d959b', [t[0], t[1] + 0.016, t[2]])) }
    const p = suAla(-4.6, 0.12, -1); P.push(asta(p, [p[0], p[1] - 0.16, p[2] + 0.02], 0.012, '#c8cdd1', 1.8), asta([p[0], p[1] - 0.155, p[2] - 0.04], [p[0], p[1] - 0.155, p[2] + 0.34], 0.011, '#c8cdd1'))
    for (const l of [-1, 1]) { const a = suAla(l * 3.85, 0.10, -1); di('vernice'); P.push(pezzo(new THREE.SphereGeometry(1, fino(26), fino(18)), CREMA, [a[0], a[1] - 0.03, a[2] - 0.02], [0, 0, 0], [0.095, 0.085, 0.17])); di('alluminio'); P.push(giro([[0.001, -0.02], [0.055, -0.008], [0.072, 0.02], [0.080, 0.022], [0.082, 0.0]].reverse(), '#e6eaec', [a[0], a[1] - 0.035, a[2] + 0.105], [PI / 2, 0, 0], 26)); di('liscio'); P.push(palla(1, '#fff3cf', [a[0], a[1] - 0.035, a[2] + 0.115], [0.062, 0.062, 0.022], 20)) } } // fari d'atterraggio
  if (vicino) { yield; di('alluminio'); for (const l of [-1, 1]) for (let i = 0; i < 26; i++) { const x = l * (0.95 + i * 0.165), a = suAla(x, 0.13, 1); P.push(pezzo(new THREE.BoxGeometry(0.004, 0.020, 0.045), '#c9ced4', [a[0], a[1] + 0.008, a[2]], [0, (i % 2 ? 1 : -1) * 0.28, 0])) } } // le alucce che tengono attaccata l'aria
  if (GRANA.k > 0.9) { const Q = profilo(); for (const g of giunti) for (const e of [-0.026, 0.026]) for (let i = 2; i < Q.length - 2; i++) { const [u, t] = Q[i], x = abs(g + e), a = x < 2.6 ? x / 2.6 : (x - 2.6) / 3.22, y0 = x < 2.6 ? 1.17 + 0.07 * a : 1.24 + 0.13 * a, co = x < 2.6 ? 1.62 : 1.62 - 0.28 * a, z0 = x < 2.6 ? 1.12 : 1.12 - 0.14 * a; if (u > 0.03 && u < 0.95 && i % 2) P.push(palla(0.0065, x > m - 1 ? '#d06a26' : '#d8d0bb', [g + e, y0 + t * co, z0 - u * co], [1, 0.7, 1], 6)) } yield } // i ribattini dell'ala, in doppia fila
  for (const l of [-1, 1]) { // ipersostentatori appena abbassati, montanti a goccia, carrello con gli sci
    yield; di('vernice'); P.push(scatola(2.1, 0.035, 0.40, '#d9cfb6', [l * 1.75, 1.15, -0.62], [-0.34, 0, l * 0.03], 0.014)); if (vicino) for (let i = 0; i < 13; i++) { const x = l * (0.78 + i * 0.162), y = 1.15 + (x - l * 1.75) * l * 0.03 * l; for (const q of [1, -1]) P.push(asta([x, y + q * 0.018 + 0.061, -0.447], [x, y + q * 0.018 - 0.061, -0.793], 0.0085, '#cfc4a9', 1, 8)) } P.push(asta([l * 0.66, -0.42, 0.55], [l * 2.95, 1.20, 0.62], 0.042, OTTANIO, 2.3, 14), asta([l * 0.66, -0.42, 0.15], [l * 2.95, 1.20, -0.22], 0.033, OTTANIO, 2.1, 14), asta([l * 1.80, 0.38, 0.59], [l * 1.80, 1.16, 0.40], 0.018, OTTANIO, 1.8)); if (medio) { const g = (a, b) => b.map((q, i) => q - a[i]), A = [l * 0.66, -0.42, 0.55], B = [l * 2.95, 1.20, 0.62], C = [l * 0.66, -0.42, 0.15], D = [l * 2.95, 1.20, -0.22]; P.push(...attacco(A, g(A, B), 0.042, '#125059'), ...attacco(B, g(B, A), 0.042, '#125059'), ...attacco(C, g(C, D), 0.033, '#125059'), ...attacco(D, g(D, C), 0.033, '#125059')) }
    yield; P.push(asta([l * 0.5, -0.62, 1.05], [l * 1.22, -1.32, 1.12], 0.055, SCURO, 1.7, 14), asta([l * 0.5, -0.62, 0.55], [l * 1.22, -1.32, 1.02], 0.036, SCURO)); di('gomma'); P.push(pezzo(new THREE.TorusGeometry(0.19, 0.095, fino(22), fino(60)), '#17191c', [l * 1.30, -1.36, 1.10], [0, PI / 2, 0]))
    yield; di('alluminio'); P.push(giro([[0.001, 0.055], [0.05, 0.055], [0.06, 0.03], [0.12, 0.035], [0.135, 0.06], [0.135, -0.06], [0.001, -0.06]], '#c9ced4', [l * 1.30, -1.36, 1.10], [0, 0, -l * PI / 2]), asta([l * 0.62, -0.72, 1.02], [l * 1.16, -1.24, 1.09], 0.020, '#d5dade'))
    if (GRANA.k > 0.9) { di('gomma'); for (let i = 0; i < 40; i++) { const a = i * PI / 20; for (const q of [-1, 1]) P.push(pezzo(new THREE.BoxGeometry(0.052, 0.016, 0.026), '#15171a', [l * 1.30 + q * 0.032, -1.36 + 0.281 * cos(a + q * 0.04), 1.10 + 0.281 * sin(a + q * 0.04)], [a + q * 0.04, q * 0.25, 0])) } di('zinco'); for (let i = 0; i < 6; i++) { const a = i * PI / 3; P.push(tondo(0.011, 0.011, 0.02, '#8f979d', [l * 1.362, -1.36 + 0.085 * cos(a), 1.10 + 0.085 * sin(a)], [0, 0, PI / 2], 6)) } di('gomma'); P.push(cordone([[l * 0.56, -0.66, 1.0], [l * 0.80, -0.98, 0.98], [l * 1.05, -1.20, 1.0], [l * 1.20, -1.33, 1.03]], 0.008, '#17191c')) } // battistrada, bulloni, il tubo del freno
    yield; const S = []; const quanti = fino(48, 14); for (let i = 0; i <= quanti; i++) { const u = i / quanti, y = -1.650 + 4.4 * max(0, u - 0.74) ** 2, w = 0.15 * sqrt(max(0.02, min(1, (1 - u) * 9))) * min(1, 0.7 + u * 4); S.push(anello(0.24 + 1.95 * u, y, w, 0.017, 0.38, fino(24, 8)).map(([a, b, c]) => [l * 1.30 + a, b, c])) }
    yield; di('vernice', 0.25); P.push(ricuci(sciogli(pelle(S)), ARANCIO)); di('zinco'); for (const x of [1.20, 1.40]) P.push(asta([l * x, -1.36, 1.10], [l * x, -1.63, 1.10], 0.022, '#aab1b7')); if (medio) { P.push(...[1.255, 1.345].map((x) => scatola(0.012, 0.020, 1.5, '#cfd4d8', [l * x, -1.672, 0.98], [0, 0, 0], 0.004)), scatola(0.27, 0.014, 0.42, '#8f979d', [l * 1.30, -1.628, 1.10], [0, 0, 0], 0.005), tondo(0.030, 0.030, 0.30, '#c8cdd1', [l * 1.30, -1.36, 1.10], [0, 0, PI / 2], 18)); for (const x of [1.19, 1.41]) for (const z of [0.95, 1.25]) P.push(tondo(0.013, 0.013, 0.016, '#d7dbde', [l * x, -1.617, z], [0, 0, 0], 6)); if (vicino) { const a = [l * 1.17, -1.24, 1.89], b = [l * 1.03, -1.07, 1.72], M = []; for (let i = 0; i <= 66; i++) { const t = i / 66, w = i * 0.95; M.push([a[0] + (b[0] - a[0]) * t + 0.020 * cos(w), a[1] + (b[1] - a[1]) * t + 0.020 * sin(w), a[2] + (b[2] - a[2]) * t]) } P.push(cordone(M, 0.0045, '#d7dbde', 260, 6)) } } P.push(asta([l * 1.30, -1.38, 2.10], [l * 0.62, -0.60, 1.20], 0.007, '#8d959b'), asta([l * 1.30, -1.63, 0.36], [l * 0.62, -0.62, 0.50], 0.007, '#8d959b'))
  }
  yield; di('vernice'); P.push(dipinta([{ x: -2.05, y: 0.52, z: -4.68, corda: 0.42, grosso: 0.6 }, { x: -1.9, y: 0.52, z: -4.60, corda: 0.56 }, { x: 0, y: 0.50, z: -4.30, corda: 0.86 }, { x: 1.9, y: 0.52, z: -4.60, corda: 0.56 }, { x: 2.05, y: 0.52, z: -4.68, corda: 0.42, grosso: 0.6 }], 0, (x) => (abs(x) > 1.6 ? ARANCIO : CREMA), [-1.6, -1.05, 1.05, 1.6]))
  yield; P.push(dipinta([{ y: 0.42, z: -3.35, corda: 1.80, grosso: 0.35 }, { y: 0.72, z: -3.92, corda: 1.26, grosso: 0.55 }, { y: 1.05, z: -4.20, corda: 1.00, grosso: 0.7 }, { y: 2.00, z: -4.68, corda: 0.56, grosso: 0.8 }, { y: 2.12, z: -4.80, corda: 0.38, grosso: 0.5 }].map((s) => ({ ...s, x: 0, ritta: true })), 1, (y) => (y > 1.7 ? ARANCIO : OTTANIO), [1.32, 1.7]))
  yield; P.push(asta([0, 0.18, -4.6], [0, -0.28, -4.95], 0.03, SCURO), scatola(0.13, 0.025, 0.55, ARANCIO, [0, -0.32, -4.95], [-0.06, 0, 0])); di('corda'); P.push(asta([0, 1.62, 0.4], [0, 2.08, -4.80], 0.005, SCURO, 1, 5)); di('zinco'); P.push(asta([0, 1.25, 0.4], [0, 1.64, 0.36], 0.010, '#30353b')) // ruotino con lo sci, antenna
  yield; P.push(yield* motore())
  yield; if (medio) { di('vernice'); for (const l of [-1, 1]) { P.push(...targa(l, 'RC27', -1.98, 0.42, 0.25, OTTANIO), ...(vicino ? [...sportello(l, -2.52, 0.02, -2.12, 0.20, '#7d5a3a'), ...sportello(l, 1.92, -0.44, 2.12, -0.02, '#7a3d14')] : [])); yield }
    for (const l of [-1, 1]) { const q = (a, b, w, c) => striscia(l, a, b, w, c, suDeriva); P.push(q([-4.42, 1.36], [-4.62, 1.62], 0.045, CREMA), q([-4.62, 1.62], [-4.74, 1.46], 0.045, CREMA), q([-4.74, 1.46], [-4.82, 1.54], 0.045, CREMA), q([-4.82, 1.54], [-4.94, 1.36], 0.045, CREMA)) } // lo stemma: due cime
    di('zinco'); P.push(asta([0.62, -0.50, -0.10], [0.80, -0.78, -0.10], 0.014, '#8d959b'), asta([0.62, -0.50, -0.45], [0.80, -0.78, -0.45], 0.014, '#8d959b'), scatola(0.15, 0.016, 0.46, '#aab1b7', [0.80, -0.785, -0.275], [0, 0, 0], 0.006), cordone([fianco(1, 0.50, 0.12, 0), fianco(1, 0.50, 0.14, 0.05), fianco(1, 0.50, 0.42, 0.05), fianco(1, 0.50, 0.44, 0)], 0.010, '#d7dbde', 20, 10)) // predellino e maniglia
    for (const l of [-1, 1]) P.push(asta([l * 0.10, 0.02, -4.62], [l * 1.10, 0.49, -4.72], 0.013, '#c9ced4', 1.9)); di('liscio'); P.push(palla(1, '#e8402a', [0, 2.17, -4.98], [0.035, 0.05, 0.055], 18)) } // i puntoni della coda e il lampeggiante
  return vissuto(cuci(P))
}, 3)
/** Le superfici che muovono l'aereo: ognuna ruota attorno al suo cardine, che è l'origine. */
const foglia = (S, k, c) => { di('vernice'); const P = [dipinta(S, k, () => c)], a = S[0], b = S.at(-1), v = k ? 'y' : 'x', L = b[v] - a[v], q = GRANA.k > 0.4 ? Math.round(L / 0.125) : 0
  for (let i = 1; i < q; i++) { const w = a[v] + L * i / q, j = S.findIndex((e, h) => h && e[v] >= w), A = S[j - 1], B = S[j], t = (w - A[v]) / (B[v] - A[v]), co = A.corda + (B.corda - A.corda) * t, z = A.z, g = A.grosso; for (const l of [-1, 1]) { const Q = (u) => { const h = l > 0 ? grosso(u) : -0.75 * grosso(u); return k ? [h * co * g, w, z - u * co] : [w, (h + 0.10 * u * (1 - u)) * co * g, z - u * co] }; P.push(cordone([Q(0.10), Q(0.30), Q(0.62), Q(0.95)], 0.0065, c, 10, 6)) } } return vissuto(cuci(P)) } // la lamiera ondulata che le irrigidisce
export const alettone = forma('alettone', () => foglia([-1.25, 0, 1.25].map((x) => ({ x, y: 0, z: 0.05, corda: 0.37, grosso: 0.7 })), 0, OTTANIO))
export const equilibratore = forma('equilibratore', () => foglia([[-1.85, 0.24], [0, 0.36], [1.85, 0.24]].map(([x, corda]) => ({ x, y: 0, z: 0.04, corda, grosso: 0.7 })), 0, OTTANIO))
export const timone = forma('timone', () => foglia([[-0.70, 0.46], [0.10, 0.42], [0.92, 0.28]].map(([y, corda]) => ({ x: 0, y, z: 0.05, corda, grosso: 0.5, ritta: true })), 1, ARANCIO))
/** Vetri: un materiale suo, che prende il cielo e lascia vedere dentro. */
export const vetri = forma('vetri', () => { di('vetro'); return cuci([ricuci(guscio().v, '#ffffff', 0.002)]) })
/** L'alone tondo di una lampada: pieno in mezzo, niente ai bordi. */
export function alone() { const c = document.createElement('canvas'), N = 64; c.width = c.height = N; const x = c.getContext('2d'), s = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(0.12, 'rgba(255,255,255,.85)'); s.addColorStop(0.35, 'rgba(255,255,255,.22)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, N, N); return new THREE.CanvasTexture(c) }
/** L'elica: le pale vere quando gira piano, il disco con le scie quando corre. */
export function elica() {
  const c = document.createElement('canvas'), N = 128, r = N / 2; c.width = c.height = N; const x = c.getContext('2d')
  for (let k = 0; k < 3; k++) for (const [a, b, col] of [[0.10, 0.84, '30,34,40'], [0.84, 0.97, '232,118,42']]) { const s = x.createConicGradient(k * 2 * PI / 3, r, r); s.addColorStop(0, `rgba(${col},.42)`); s.addColorStop(0.24, `rgba(${col},.05)`); s.addColorStop(0.33, `rgba(${col},0)`); s.addColorStop(1, `rgba(${col},0)`); x.strokeStyle = s; x.lineWidth = r * (b - a); x.beginPath(); x.arc(r, r, r * (a + b) / 2, 0, 7); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(1.22, 32), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.material.userData.insieme = [0.6, 0, -1]; const g = new THREE.Group(); g.position.set(...MOZZO); g.add(m); g.userData.disco = m; return g
}

// ───────── La cassa
export const CASSA = [1.16, 0.86, 0.92]
const chiodo = (x, y, z, gx = 0, gy = 0) => pezzo(new THREE.SphereGeometry(0.0095, fino(12), fino(6, 3)), '#8f959a', [x, y, z], [gx, 0, gy], [1, 0.42, 1])
export const cassa = forma('cassa', function* () {
  const [w, h, d] = CASSA, P = [], y0 = 0.14, C = [LEGNO, '#b38250', '#cb9c66', '#a97a49']
  for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { // assi una diversa dall'altra, inchiodate
    const y = y0 + h * (i + 0.5) / 4, s = 0.003 * sin(i * 5 + l); di('legno'); P.push(scatola(w - 0.02, h / 4 - 0.012, 0.026, C[(i * 3 + l + 4) % 4], [s, y, l * (d / 2 - 0.018 + s)], [0, 0, s]), scatola(0.026, h / 4 - 0.012, d - 0.06, C[(i + l + 2) % 4], [l * (w / 2 - 0.018 + s), y, 0], [s, 0, 0]))
    di('zinco'); for (const a of [-1, 1]) for (const b of [-0.045, 0.045]) P.push(chiodo(a * (w / 2 - 0.02), y + b, l * (d / 2 + 0.019), PI / 2), chiodo(l * (w / 2 + 0.019), y + b, a * (d / 2 - 0.02), 0, PI / 2))
  }
  yield; for (const a of [-1, 1]) for (const b of [-1, 1]) { di('legno', 0.35); P.push(scatola(0.075, h + 0.02, 0.075, LEGNO2, [a * (w / 2 - 0.02), y0 + h / 2, b * (d / 2 - 0.02)], [0, 0, 0], 0.01)); di('zinco'); P.push(scatola(0.09, 0.07, 0.09, '#9aa2a8', [a * (w / 2 - 0.02), y0 + 0.035, b * (d / 2 - 0.02)], [0, 0, 0], 0.006), anelloDi(0.032, 0.007, '#aab1b7', [a * (w / 2 + 0.03), y0 + h - 0.06, b * (d / 2 + 0.03)], [0, a * b * PI / 4, 0], 16)) }
  di('legno'); P.push(scatola(w - 0.06, 0.02, d - 0.06, LEGNO2, [0, 0.16, 0])); for (const x of [-0.42, 0, 0.42]) P.push(scatola(0.12, 0.09, d + 0.04, '#a88659', [x, 0.05, 0], [0, 0, 0], 0.01)); for (let i = 0; i < 5; i++) P.push(scatola(w + 0.05, 0.022, 0.155, '#c4a273', [0, 0.115, (i - 2) * 0.195])) // il bancale
  for (const x of [-0.32, 0.32]) { // cinghie di tela con la fibbia
    di('tessuto', 0.15); const V = [], D = d / 2 + 0.004, R = 0.035, su = y0 + h + 0.01, giu = 0.118; for (let i = 0; i <= 10; i++) V.push([su + (giu + R - su) * i / 10 , D + 0.002 * sin(i * 2)]); for (let i = 1; i <= 6; i++) { const a = i * PI / 12; V.push([giu + R - R * sin(a), D - R + R * cos(a)]) } const U = V.map(([y, z]) => [y, -z]).reverse(); P.push(cinghia(x, [...V, ...U], 0.052, 0.006, ARANCIO), cinghia(x + 0.004, [[0.50, D + 0.012], [0.46, D + 0.024], [0.41, D + 0.030], [0.36, D + 0.022], [0.31, D + 0.020], [0.275, D + 0.034]], 0.048, 0.004, '#c9601f')) // gira sotto il fondo, e il capo avanzato pende dalla fibbia
    di('zinco'); const q = d / 2 + 0.018; for (const l of [-1, 1]) P.push(asta([x - 0.038, 0.52 + l * 0.034, q], [x + 0.038, 0.52 + l * 0.034, q], 0.006, '#b9c0c5'), asta([x + l * 0.038, 0.486, q], [x + l * 0.038, 0.554, q], 0.006, '#b9c0c5'), ...[-1, 1].map((e) => palla(0.0062, '#b9c0c5', [x + l * 0.038, 0.52 + e * 0.034, q], [1, 1, 1], 12))); P.push(asta([x - 0.036, 0.522, q + 0.003], [x + 0.036, 0.522, q + 0.003], 0.0045, '#dfe3e6'), scatola(0.058, 0.050, 0.006, '#a7afb5', [x, 0.558, q + 0.012], [-0.35, 0, 0], 0.003))
  }
  di('corda'); for (const l of [-1, 1]) { const x = l * (w / 2 + 0.022); P.push(cordone([[x - l * 0.02, 0.80, -0.17], [x + l * 0.012, 0.80, -0.165], [x + l * 0.030, 0.70, -0.12], [x + l * 0.036, 0.665, 0], [x + l * 0.030, 0.70, 0.12], [x + l * 0.012, 0.80, 0.165], [x - l * 0.02, 0.80, 0.17]], 0.013, CORDA, 40, 12)); for (const z of [-0.17, 0.17]) P.push(palla(0.024, CORDA, [x + l * 0.004, 0.80, z], [0.8, 1, 1])) } // le maniglie di corda, annodate
  di('vernice'); P.push(scatola(0.36, 0.25, 0.010, OTTANIO, [0, 0.62, d / 2 + 0.002], [0, 0, 0.012], 0.004), ...[[-0.05, 0.10], [0.07, 0.072]].map(([x, r]) => pezzo(new THREE.CylinderGeometry(r, r, 0.004, 3), CREMA, [x, 0.54 + r / 2, d / 2 + 0.008 + (x > 0) * 0.002], [-PI / 2, 0, 0])), pezzo(new THREE.CylinderGeometry(0.028, 0.028, 0.004, 24), ARANCIO, [0.10, 0.685, d / 2 + 0.008], [PI / 2, 0, 0]))
  di('zinco'); for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(chiodo(a * 0.165, 0.62 + b * 0.11, d / 2 + 0.008, PI / 2))
  return cuci(P)
}, 2)
export const coperchio = forma('coperchio', () => {
  const [w, , d] = CASSA, P = [], C = [LEGNO, '#cb9c66', '#b38250']; for (let i = 0; i < 5; i++) { di('legno', 0.42); const z = d * ((i + 0.5) / 5 - 0.5); P.push(scatola(w + 0.01 * sin(i * 3), 0.028, d / 5 - 0.010, C[i % 3], [0.004 * sin(i * 7), 0, z], [0, 0, 0.004 * sin(i)])); di('zinco'); for (const x of [-0.42, 0.42]) P.push(chiodo(x, 0.015, z)) }
  di('legno'); for (const x of [-0.42, 0.42]) P.push(scatola(0.09, 0.03, d - 0.08, LEGNO2, [x, -0.03, 0])); di('tessuto', 0.2); for (const x of [-0.32, 0.32]) { const V = [], D = d / 2 + 0.006; for (let i = 0; i <= 5; i++) V.push([-0.05 + 0.055 * i / 5, D]); for (let i = 1; i <= 5; i++) { const a = i * PI / 10; V.push([0.005 + 0.014 * sin(a), D - 0.014 + 0.014 * cos(a)]) } for (let i = 1; i < 5; i++) V.push([0.019 + 0.002 * sin(i * 2), D - 0.014 - (D - 0.014) * i / 5]); P.push(cinghia(x, [...V, ...V.map(([y, z]) => [y, -z]).reverse()].map(([y, z]) => [y, -z]).reverse(), 0.052, 0.006, ARANCIO)) } return cuci(P)
})

// ───────── Il telo: 18 spicchi arancio e crema, cuciti per davvero a ogni fotogramma; la tela è quella dei teloni di pista: in controluce si accende, e i lembi sbattono da soli col vento
const SPICCHI = 18, SU = 17, FA = 6, NODI = 14, FACCE = 5, RIGHE = SU + 2, VERT = SPICCHI * RIGHE * FA
const GIRO5 = Array.from({ length: FACCE }, (_, q) => [cos(q * 2 * PI / FACCE), sin(q * 2 * PI / FACCE)])
const viva = (n) => new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)
const vestiViva = (g, n, C, G, W) => { const b = tipografia().bianco, U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = (b.u0 + b.u1) / 2; U[i * 2 + 1] = (b.v0 + b.v1) / 2 } g.setAttribute('normal', viva(n)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setAttribute('grana', new THREE.BufferAttribute(G, 4)); g.setAttribute('vento', new THREE.BufferAttribute(W, 4)) }
export class Telo {
  constructor() {
    const K = [new THREE.Color(ARANCIO), new THREE.Color(CREMA)], C = new Float32Array(VERT * 4), G = new Float32Array(VERT * 4), W = new Float32Array(VERT * 4), I = [], tg = TAGLIA[SOSTANZE.tessuto]; this.U = []
    for (let s = 0; s < SPICCHI; s++) for (let j = 0; j < RIGHE; j++) for (let k = 0; k < FA; k++) {
      const i = (s * RIGHE + j) * FA + k, u = k / (FA - 1), v = j < SU - 1 ? j / (SU - 2) * 0.95 : j >= SU ? 1 : 0.9501, c = j >= SU - 1 ? K[1] : K[s % 2], e = k % (FA - 1) ? 1 : 0.86, an = (s + u) / SPICCHI * 2 * PI, f = 0.09 + v * 1.42, a = 0.10 * v ** 3 // la cucitura è doppia, quindi più scura
      C.set([c.r * e, c.g * e, c.b * e, 0], i * 4); G.set([(u - 0.5) * 1.45 * sin(f) / tg + s * 0.37, v * 5.9 / tg, SOSTANZE.tessuto, 0], i * 4); W.set([a * cos(an), a * 0.5, a * sin(an), (s * 0.13) % 1], i * 4)
      this.U.push([an, v, f, sin(PI * u), s, j > SU ? 1 : 0]); if (j <= SU && j !== SU - 2 && k < FA - 1) I.push(i, i + FA, i + 1, i + 1, i + FA, i + FA + 1)
    }
    const g = this.g = new THREE.BufferGeometry(); this.p = viva(VERT); g.setAttribute('position', this.p); vestiViva(g, VERT, C, G, W); g.setIndex(I); this.m = new THREE.Mesh(g, sostanza()); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    // le funi sono tubi veri
    const n = SPICCHI * (NODI + 1) * FACCE, f = this.f = new THREE.BufferGeometry(), c = new THREE.Color(CORDA), FC = new Float32Array(n * 4), FG = new Float32Array(n * 4), J = []
    for (let i = 0; i < n; i++) { FC.set([c.r, c.g, c.b, 0], i * 4); FG.set([i % FACCE / FACCE, Math.floor(i / FACCE) * 14, SOSTANZE.corda, 0], i * 4) } for (let s = 0; s < SPICCHI; s++) for (let k = 0; k < NODI; k++) for (let q = 0; q < FACCE; q++) { const a = (s * (NODI + 1) + k) * FACCE + q, b = (s * (NODI + 1) + k) * FACCE + (q + 1) % FACCE; J.push(a, b, a + FACCE, b, b + FACCE, a + FACCE) }
    this.fp = viva(n); f.setAttribute('position', this.fp); vestiViva(f, n, FC, FG, new Float32Array(n * 4)); f.setIndex(J); this.funi = new THREE.Mesh(f, sostanza()); this.funi.castShadow = true; this.funi.frustumCulled = false; this.nodi = new Float32Array(SPICCHI * (NODI + 1) * 3); this.fermo = false; this.r = 0
  }
  /** a: quanto è gonfio (0–1,1). steso: quanto è già a terra. (vx, vz): verso cui il vento lo adagia. suolo(x, z): neve, nelle coordinate del telo. giro: quello della cassa, per gli anelli delle funi. D: quanto è lontano chi guarda. */
  aggiorna(a, steso, vx, vz, suolo, t, giro = 0, D = 20) {
    if (this.fermo && steso >= 1) { this.tubi(D); return }
    const A = this.fissi ?? this.prepara(); if (steso > 0) { suolo = this.rilievo(suolo, vx, vz); if (!A.l1) this.piega(vx, vz) }
    const P = this.p.array, q = max(0.02, min(1.12, a)), respiro = 1 + 0.022 * sin(t * 2.3) * q, R = (0.35 + 3.75 * q ** 0.75) * respiro, H = (5.2 - 2.55 * min(1, q)) * (2 - respiro), L = TELO.funi - (1 - min(1, q)) * 1.2, l = hypot(vx, vz) || 1, wx = vx / l, wz = vz / l
    const ang = liscio(0, 0.62, steso) * PI / 2, piatto = liscio(0.30, 1, steso), sa = sin(ang), co = cos(ang), basso = cos(1.51), s9 = sin(t * 9) * 0.02 * q, c9 = cos(t * 9) * 0.02 * q, molle = (1 - min(1, q)) * 0.25, s14 = sin(t * 14) * molle, c14 = cos(t * 14) * molle, vuota = 1 - 0.35 * steso
    const { ca, sn, sf, cf, v, go, or, c3, s3, c5, s5, l1, w1, h1, h2, cw, kw } = A
    for (let i = 0, o = 0; i < VERT; i++, o += 3) {
      const V = v[i], r = R * sf[i] * (1 - 0.012 * or[i]) * (1 - 0.03 * V + 0.085 * V * q * go[i]) * (1 + (s9 * c3[i] + c9 * s3[i]) * V), y0 = L + H * (cf[i] - basso) + 0.17 * V * V * (1 - go[i]) * q + 0.075 * or[i] + (s14 * c5[i] + c14 * s5[i]) * V; let x, y, z
      if (steso > 0) { // cede sottovento: la calotta si rovescia attorno alla cassa, il lato di sopra ricade su quello di sotto e resta un lenzuolo pieghettato con una sacca d'aria che muore
        const c = r * cw[i]; let lungo = y0 * sa + c * co, alto = y0 * co - c * sa, largo = r * kw[i]
        if (piatto > 0) { lungo += (l1[i] - lungo) * piatto; largo += (w1[i] - largo) * piatto; x = wx * lungo + wz * largo; z = wz * lungo - wx * largo; const base = suolo(x, z); y = max(base + 0.045 - 0.015 * cw[i], alto + (base + h1[i] + h2[i] * vuota - alto) * piatto) }
        else { x = wx * lungo + wz * largo; z = wz * lungo - wx * largo; y = max(alto, suolo(x, z) + 0.05) }
      } else { x = r * ca[i]; y = y0; z = r * sn[i] }
      P[o] = x; P[o + 1] = y; P[o + 2] = z
    }
    this.p.needsUpdate = true; this.luce()
    const F = this.nodi, cade = liscio(0.15, 0.8, steso), cg = cos(giro), sg = sin(giro) // tese in volo; a terra si adagiano sulla neve, un po' storte
    for (let s = 0; s < SPICCHI; s++) {
      const i = (s * RIGHE + SU) * FA * 3, px = P[i], py = P[i + 1], pz = P[i + 2], bx = 0.60 * sign(px * cg - pz * sg || 1), bz = 0.48 * sign(px * sg + pz * cg || 1), x0 = bx * cg + bz * sg, z0 = -bx * sg + bz * cg
      for (let k = 0; k <= NODI; k++) { const u = k / NODI, m = sin(PI * u) * cade * min(1, hypot(px - x0, pz - z0) / 7), x = px + (x0 - px) * u + m * 0.36 * sin(s * 2.4 + u * 5), z = pz + (z0 - pz) * u + m * 0.36 * cos(s * 1.7 + u * 4.4), o = (s * (NODI + 1) + k) * 3; let y = py + (0.94 - py) * u; if (cade && k && k < NODI) { const g = suolo(x, z) + 0.012; y = max(g, y + (g - y) * cade * min(1, (NODI - k) * 0.42) * min(1, k * 0.6)) } F[o] = x; F[o + 1] = y; F[o + 2] = z }
    }
    this.r = 0; this.tubi(D); this.fermo = steso >= 1
  }
  /** Quello che non cambia da un fotogramma all'altro: seni e coseni di ogni punto. */
  prepara() { const A = this.fissi = {}, N = ['ca', 'sn', 'sf', 'cf', 'v', 'go', 'or', 'c3', 's3', 'c5', 's5']; for (const k of N) A[k] = new Float32Array(VERT); this.U.forEach(([an, v, f, gobba, , orlo], i) => { [cos(an), sin(an), sin(f), cos(f), v, gobba, orlo, cos(3 * an), sin(3 * an), cos(5 * an), sin(5 * an)].forEach((x, k) => { A[N[k]][i] = x }) }); return A }
  /** Dove finirà ogni punto e quanto sta alto nelle pieghe: si decide una volta, quando tocca terra, col vento di quel momento. */
  piega(vx, vz) {
    const A = this.fissi, l = hypot(vx, vz) || 1, wx = vx / l, wz = vz / l; for (const k of ['l1', 'w1', 'h1', 'h2', 'cw', 'kw']) A[k] = new Float32Array(VERT)
    this.U.forEach(([an, v, , gobba, s], i) => {
      const c = cos(an) * wx + sin(an) * wz, lato = cos(an) * wz - sin(an) * wx, su = 0.5 - 0.5 * c, w = 2.75 * sin(min(1.5, v * 1.62 + 0.03)) ** 0.55 * min(1, 0.25 + 6 * v) * (1 + 0.10 * sin(an * 4 + 1) * v), L1 = 5.7 + (1 - v ** 1.75) * 3.5 + (0.30 * sin(an * 3 + 0.4) + 0.16 * sin(an * 7 + 2)) * min(1, v * 3) * (1 - v) - 0.5 * lato * lato * (1 - v) + 0.06 * sin(lato * 4 + 1) * (1 - v) + (0.55 * sin(an * 2 + 0.7) + 0.28 * sin(an * 5) + 0.16 * (1 - gobba)) * v * v, W1 = lato * w + 0.35 * sin(L1 * 0.8) - 0.1
      const piega = (0.15 * gobba + 0.10 * (0.5 + 0.5 * sin(W1 * 4.1 + 1.3 * sin(L1 * 0.9 + s))) ** 2 + 0.07 * (0.5 + 0.5 * sin(L1 * 3.1 + 2 * sin(W1 * 1.3)))) * (0.62 + 0.38 * v), orlo = sqrt(max(0, 1 - lato * lato * 0.9))
      A.l1[i] = L1; A.w1[i] = W1; A.cw[i] = c; A.kw[i] = lato; A.h1[i] = 0.03 + su * (0.06 + piega) * orlo; A.h2[i] = su * 0.62 * Math.exp(-((L1 - 8.0) ** 2 * 0.55 + (W1 - 0.3) ** 2 * 0.8)) * orlo
    })
  }
  /** Le normali di una griglia si sanno dai vicini: un quarto del costo di farle triangolo per triangolo. */
  luce() {
    const P = this.p.array, N = this.g.attributes.normal, n = N.array
    for (let s = 0, i = 0; s < SPICCHI; s++) for (let j = 0; j < RIGHE; j++) { const su = j ? -FA * 3 : 0, giu = j < RIGHE - 1 ? FA * 3 : 0; for (let k = 0; k < FA; k++, i++) {
      const o = i * 3, a = o + (k ? -3 : 0), b = o + (k < FA - 1 ? 3 : 0), c = o + su, d = o + giu, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const m = 1 / (sqrt(x * x + y * y + z * z) || 1); n[o] = x * m; n[o + 1] = y * m; n[o + 2] = z * m } }
    N.needsUpdate = true
  }
  /** La neve sotto il telo si legge una volta sola, a maglie di sessanta centimetri: a terra i punti sono milletrecento e il rilievo vero costa. */
  rilievo(suolo, vx, vz) {
    const N = 40, K = 0.6; if (!this.neve) { const l = hypot(vx, vz) || 1; this.cx = vx / l * 5 - N * K / 2; this.cz = vz / l * 5 - N * K / 2; this.neve = new Float32Array((N + 1) ** 2); for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++) this.neve[k++] = suolo(this.cx + i * K, this.cz + j * K); this.zero = suolo(0, 0) }
    const H = this.neve, { cx, cz } = this, su = suolo(0, 0) - this.zero; return (x, z) => { const u = max(0, min(N - 0.001, (x - cx) / K)), v = max(0, min(N - 0.001, (z - cz) / K)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (N + 1) + i; return su + (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + N + 1] * (1 - a) + H[k + N + 2] * a) * b }
  }
  /** Le funi: sottili da vicino, mai più sottili di mezzo punto da lontano. */
  tubi(D) {
    const r = max(0.007, D * 0.00045); if (this.r && abs(r / this.r - 1) < 0.2) return; this.r = r; const F = this.nodi, P = this.fp.array, N = this.f.attributes.normal.array, M = NODI + 1
    for (let s = 0; s < SPICCHI; s++) for (let k = 0; k < M; k++) {
      const i = (s * M + k) * 3, a = (s * M + max(0, k - 1)) * 3, b = (s * M + min(NODI, k + 1)) * 3; let tx = F[b] - F[a], ty = F[b + 1] - F[a + 1], tz = F[b + 2] - F[a + 2]; const l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l
      const piano = abs(ty) < 0.9; let ux = piano ? -tz : 0, uy = piano ? 0 : tz, uz = piano ? tx : -ty; const m = hypot(ux, uy, uz) || 1; ux /= m; uy /= m; uz /= m; const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux
      for (let q = 0; q < FACCE; q++) { const c = GIRO5[q][0], e = GIRO5[q][1], o = (i / 3 * FACCE + q) * 3, nx = ux * c + vx * e, ny = uy * c + vy * e, nz = uz * c + vz * e; P[o] = F[i] + nx * r; P[o + 1] = F[i + 1] + ny * r; P[o + 2] = F[i + 2] + nz * r; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz }
    }
    this.fp.needsUpdate = this.f.attributes.normal.needsUpdate = true
  }
  togli() { this.g.dispose(); this.f.dispose(); this.m.removeFromParent(); this.funi.removeFromParent() }
}

// ───────── Quello che c'è dentro
/** Bandierine su un filo che pende fra due punti. */
const bandierine = (a, b, n, giu, C) => { const P = [], q = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? giu * 4 * t * (1 - t) : 0)), gira = Math.atan2(b[0] - a[0], b[2] - a[2]) - PI / 2; di('corda'); for (let i = 0; i < n * 2; i++) P.push(asta(q(i / n / 2), q((i + 1) / n / 2), 0.005, CORDA, 1, 6)); di('tessuto'); for (let i = 0; i < n; i++) P.push(bandierina(0.13, 0.105, C[i % C.length], q((i + 0.5) / n), gira, true)); return P }
/** Trucioli di legno: il letto su cui poggiano le cose. */
const trucioli = (y) => { di('legno'); const P = [scatola(1.02, 0.02, 0.78, '#cfae7a', [0, y - 0.03, 0])]; for (let i = 0; i < 90; i++) { const x = 0.42 * sin(i * 12.9), z = 0.30 * sin(i * 7.3 + 1), r = 0.016 + 0.010 * sin(i * 4.1), giri = 1.1 + 0.8 * sin(i * 2.7), m = 11, A = []; for (let k = 0; k <= m; k++) { const a = k / m * giri * 2 * PI, q = r * (1 - 0.35 * k / m), s = k * 0.0035; A.push([[s - 0.008, 0], [s + 0.008, 0], [s + 0.008, 0.0012], [s - 0.008, 0.0012]].map(([u, h]) => [u, (q + h) * sin(a), (q + h) * cos(a)])) } P.push(pezzo(pelle(A), i % 3 ? '#e2c88c' : '#cba863', [x, y + 0.004 + 0.012 * sin(i * 3), z], [i * 1.3, i * 2.4, 0.4 * sin(i)])) } return P }
/** Una pelle che si può increspare: p(u, v) dà il punto (u attorno, v dal basso in alto), tinta(u, v) il colore. Le normali vengono dalla forma vera, increspature comprese; fine: quante volte più minuta è la trama. */
const crespa = (p, nu, nv, tinta, fine = 1) => {
  nu = fino(nu, 10); nv = fino(nv, 6); const K = new Float32Array((nu + 1) * (nv + 1) * 3), N = new Float32Array(K.length), C = new Float32Array(K.length), I = [], c = new THREE.Color(), o = p(0, 0).map((v, i) => (v + p(0.5, 1)[i]) / 2), e = 0.004, D = (a, b) => a.map((v, i) => v - b[i])
  for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i += 3) { const u = k / nu, v = j / nv, w = min(1 - 2 * e, max(2 * e, v)), q = p(u, v), a = D(p(u + e, w), p(u - e, w)), b = D(p(u, w + e), p(u, w - e)), m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...m) || 1; K.set(q, i); N.set(m.map((x) => x / l), i); C.set(c.set(tinta(u, v)).toArray(), i) }
  let verso = 0; for (let i = 0; i < K.length; i += 3) verso += N[i] * (K[i] - o[0]) + N[i + 1] * (K[i + 1] - o[1]) + N[i + 2] * (K[i + 2] - o[2]); if (verso < 0) for (let i = 0; i < N.length; i++) N[i] *= -1
  for (let j = 0; j < nv; j++) for (let k = 0; k < nu; k++) { const a = j * (nu + 1) + k, b = a + 1, d = a + nu + 1, f = d + 1; if (verso < 0) I.push(a, d, b, b, d, f); else I.push(a, b, d, b, f, d) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(K, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.BufferAttribute(new Float32Array(K.length / 3 * 2), 2)); g.setIndex(I)
  const r = vestita(g), G = r.attributes.grana.array; for (let i = 0; i < G.length; i += 4) { G[i] *= fine; G[i + 1] *= fine } return r
}
const misto = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), min(1, max(0, k))).getHexString()
/** Una lanterna di carta: tante pieghe tenute da cerchietti di filo, la carta spiegazzata e un po' scolorita, i due cerchi di cartone e il manico. Una su tre è ancora mezza chiusa. */
const lanterna = ([x, y, z], colore, i) => {
  const E = new THREE.Euler(0.2 * sin(i * 3), i * 1.3, 0.25 * cos(i * 2)), v3 = new THREE.Vector3(), metti = (a, b, c) => v3.set(a, b, c).applyEuler(E).toArray().map((q, k) => q + [x, y, z][k]), chiusa = i % 3 === 1, alta = chiusa ? 0.115 : 0.20, giri = chiusa ? 7 : 9, R = 0.105, P = []
  const profilo = (v) => max(0.040, R * max(0, sin(v * PI)) ** (chiusa ? 0.42 : 0.55)), sacca = (v) => abs(sin(v * giri * PI)) ** 0.7
  const carta = (u, v) => { const a = u * 2 * PI, s = sacca(v), r = profilo(v) * (0.925 + 0.085 * s) + s * 0.0016 * (sin(a * 17 + 9 * v * giri + i) + sin(a * 29 - 5 * v * giri)); return metti(r * sin(a), (v - 0.5) * alta + 0.0012 * sin(a * 5 + i), r * cos(a)) }
  const tinta = (u, v) => misto(misto(colore, '#fff3da', 0.10 + 0.13 * sacca(v) + 0.05 * sin(u * 40 + v * 23 + i) + 0.04 * sin(u * 97 + v * 61)), '#3a1d14', 0.30 * (1 - sacca(v)) ** 2)
  di('tessuto'); P.push(crespa(carta, 28, giri * 4, tinta, 0.6))
  di('legno'); for (const l of [-1, 1]) P.push(pezzo(new THREE.TorusGeometry(0.041, 0.0042, 5, 20).rotateX(PI / 2).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(E)), '#c79a5e', metti(0, l * alta / 2, 0)), pezzo(new THREE.CylinderGeometry(0.039, 0.039, 0.003, 18).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(E)), '#e6d3a6', metti(0, l * (alta / 2 - 0.002), 0)))
  di('zinco'); P.push(cordone([[-0.040, 0, 0], [-0.034, 0.020, 0.006], [0, 0.034 - 0.01 * (i % 2), 0.014], [0.034, 0.020, 0.006], [0.040, 0, 0]].map(([a, b, c]) => metti(a, alta / 2 + b, c)), 0.0013, '#b9bec2', 12, 4))
  return P
}
/** Un orsetto di stoffa: due metà cucite con lo spago, l'imbottitura che fa le gobbe, una toppa sulla schiena, muso ricamato e zampe sul bordo. */
const peluche = ([X, Y, Z]) => {
  const LANA = '#a87443', SCURA = '#7d5230', CHIARA = '#e3c795', FILO = '#efe0bd', P = [], esp = Math.exp
  // un lobo: palla schiacciata con la cucitura nel mezzo (piano x = 0), che tira la stoffa in tante piegoline
  const lobo = (c, r, gonfio, cuce = 1) => (u, v, fuori = 0) => { const a = u * 2 * PI, b = (v - 0.5) * PI, x = cos(b) * sin(a), y = sin(b), z = cos(b) * cos(a), t = abs(x), lungo = Math.atan2(y, z), k = 1 + 0.022 * sin(5 * x + 3 * y + gonfio) + 0.018 * sin(7 * z - 4 * y + gonfio * 2) - cuce * (0.055 * esp(-((t / 0.075) ** 2)) + 0.016 * esp(-((t / 0.26) ** 2)) * (1 + sin(lungo * 26))) + 0.004 * sin(23 * x + 17 * y) * sin(19 * z + 5) + fuori; return [c[0] + x * r[0] * k, c[1] + y * r[1] * k, c[2] + z * r[2] * k] }
  const lana = (c0) => (u, v) => { const x = abs(cos((v - 0.5) * PI) * sin(u * 2 * PI)); return misto(misto(c0, '#f3dcae', 0.10 + 0.09 * sin(u * 151 + v * 87) * sin(v * 131)), '#3b2413', 0.42 * esp(-((x / 0.09) ** 2))) }
  const punti = (f, da, a, n0) => { for (let i = 0; i < n0; i++) { const l = da + (a - da) * i / (n0 - 1), q = (d, su) => { const y = sin(l), z = cos(l), b = Math.asin(max(-1, min(1, y * cos(d)))), g = Math.atan2(sin(d), z * cos(d)); return f(g / 2 / PI, b / PI + 0.5, su) }; P.push(cordone([q(-0.10, -0.01), q(-0.05, 0.022), q(0.05, 0.022), q(0.10, -0.01)], 0.0017, FILO, 4, 4)) } }
  di('tessuto'); const corpo = lobo([X, Y, Z], [0.205, 0.13, 0.155], 1), capo = lobo([X, Y + 0.135, Z + 0.035], [0.132, 0.108, 0.115], 4), muso = lobo([X, Y + 0.108, Z + 0.135], [0.062, 0.046, 0.045], 2, 0.6)
  P.push(crespa(corpo, 50, 26, lana(LANA), 2.6), crespa(capo, 50, 26, lana(LANA), 2.6), crespa(muso, 28, 16, lana(CHIARA), 2.6))
  for (const l of [-1, 1]) P.push(crespa(lobo([X + l * 0.100, Y + 0.222, Z + 0.025], [0.040, 0.042, 0.020], l, 0), 20, 12, lana(SCURA), 2.6), crespa(lobo([X + l * 0.098, Y + 0.220, Z + 0.038], [0.025, 0.027, 0.012], l, 0), 14, 8, () => CHIARA, 2.6), crespa(lobo([X + l * 0.115, Y + 0.126, Z + 0.158], [0.044, 0.034, 0.050], 3 + l, 0.5), 22, 13, lana(LANA), 2.6))
  // la toppa: un ritaglio d'altra stoffa seguendo la schiena, infilato sotto agli orli e cucito tutto attorno
  const dove = (u, v) => [0.54 + 0.10 * u, 0.60 + 0.19 * v], toppa = (u, v) => { const [a, b] = dove(u, v), o = min(u, 1 - u, v, 1 - v); return corpo(a, b, o < 0.02 ? 0 : 0.028) }
  P.push(crespa(toppa, 12, 12, (u, v) => ((Math.floor(u * 6) + Math.floor(v * 6)) % 2 ? '#2f7f7a' : '#3b948d'), 2.6)); for (let i = 0; i < 24; i++) { const t = (i % 6 + 0.5) / 6, L = i / 6 | 0, q = (d, su) => { const [a, b] = dove(...[[t, d], [t, 1 - d], [d, t], [1 - d, t]][L]); return corpo(a, b, su) }; P.push(cordone([q(-0.09, 0), q(0, 0.045), q(0.12, 0.030)], 0.0016, FILO, 3, 4)) }
  di('corda'); punti(corpo, 0.75, PI * 0.98, 17); punti(capo, 0.55, PI * 0.92, 15)
  P.push(cordone([[X, Y + 0.108, Z + 0.181], [X, Y + 0.092, Z + 0.179], [X - 0.012, Y + 0.082, Z + 0.174], [X - 0.024, Y + 0.084, Z + 0.166]], 0.0022, SCURO, 10, 5), cordone([[X, Y + 0.092, Z + 0.179], [X + 0.012, Y + 0.082, Z + 0.174], [X + 0.024, Y + 0.084, Z + 0.166]], 0.0022, SCURO, 8, 5))
  di('tessuto'); P.push(palla(0.017, SCURO, [X, Y + 0.122, Z + 0.176], [1.2, 0.8, 0.6], 16)); di('gomma'); for (const l of [-1, 1]) P.push(palla(0.0125, SCURO, [X + l * 0.050, Y + 0.158, Z + 0.133], [1, 1, 0.7], 16)) // il naso ricamato e gli occhi a bottone
  return P
}
/** festa: lampade di carta, un altoparlante a tromba, bandierine sul bordo e la marmotta da gonfiare, ancora piegata. */
export const dentroFesta = forma('dentroFesta', function* () {
  const Q = ['#e0502c', '#f0b92f', '#2f8f86', '#d9417a'], P = trucioli(0.80)
  di('vernice'); P.push(scatola(0.22, 0.20, 0.20, OTTANIO, [-0.34, 0.92, 0.12], [0, 0, 0], 0.02), giro([[0.03, 0], [0.045, 0.10], [0.07, 0.20], [0.12, 0.30], [0.20, 0.38], [0.205, 0.385], [0.19, 0.375], [0.06, 0.20], [0.001, 0.12]], ARANCIO, [-0.34, 1.02, 0.12], [0.95, 0, 0.25], 36)); di('zinco'); P.push(tondo(0.018, 0.018, 0.02, '#c9ced4', [-0.30, 0.95, 0.225], [PI / 2, 0, 0]))
  for (let i = 0; i < 6; i++) { yield; P.push(lanterna([0.03 + 0.19 * (i % 3) - (i > 2) * 0.05, 0.93 + 0.02 * (i % 2), i > 2 ? 0.02 : -0.24], Q[i % 4], i)) }
  yield; P.push(peluche([0.30, 0.90, 0.27])) // sbircia dal bordo
  return cuci([P, bandierine([-0.58, 1.02, 0.475], [0.58, 1.02, 0.475], 8, 0.09, Q), bandierine([0.60, 1.02, 0.46], [0.60, 1.02, -0.46], 6, 0.08, Q)])
})
/** precisione: paletti e bandierine per segnare il centro, avanzati nella cassa, e la corda arrotolata. */
export const dentroPrecisione = forma('dentroPrecisione', () => {
  const P = trucioli(0.72); for (let i = 0; i < 5; i++) { const x = -0.36 + i * 0.15, z = -0.12 + 0.1 * (i % 3), b = [x + 0.10 - 0.05 * i, 1.55 + 0.05 * (i % 2), z - 0.10]; di('legno'); P.push(asta([x, 0.70, z], b, 0.014, i % 2 ? CREMA : '#c9a06a')); di('tessuto'); P.push(bandierina(0.30, 0.19, i % 2 ? ARANCIO : OTTANIO, [b[0], b[1] - 0.10, b[2]], 0.3 * i)) }
  di('corda'); for (let i = 0; i < 5; i++) P.push(anelloDi(0.15 - 0.006 * i, 0.012, CORDA, [0.32, 0.75 + 0.021 * i, 0.18], [PI / 2 + 0.05 * sin(i * 2), 0.05 * cos(i * 3), 0], 28)); return cuci(P)
})
/** Un paletto con la bandierina, attorno al bersaglio. */
export const paletto = forma('paletto', () => { di('legno', 0.2); const P = [asta([0, -0.2, 0], [0, 1.35, 0], 0.017, '#d8b47e', 1, 12)]; di('tessuto'); P.push(bandierina(0.42, 0.26, ARANCIO, [0.012, 1.18, 0])); di('vernice', 0.4); P.push(palla(0.028, OTTANIO, [0, 1.36, 0])); return cuci(P) })
/** indizio: una carta e una freccia di legno su un bastone. */
export const dentroIndizio = forma('dentroIndizio', () => {
  di('legno', 0.35); const P = [asta([0, -0.35, 0], [0, 1.78, 0], 0.036, LEGNO2, 1, 16)], s = new THREE.Shape([[-0.12, -0.075], [0.36, -0.075], [0.50, 0], [0.36, 0.075], [-0.12, 0.075], [-0.08, 0]].map((v) => new THREE.Vector2(...v)))
  P.push(pezzo(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), LEGNO, [0, 1.14, 0.034], [0, 0, 0.05]), scatola(0.56, 0.42, 0.018, '#9c7040', [0, 1.50, 0.043], [0.05, 0, 0.04]))
  const g = new THREE.PlaneGeometry(0.50, 0.36, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.25, y = p.getY(i) / 0.18; p.setZ(i, 0.004 + 0.035 * max(0, x * -y - 0.35) ** 1.5 + 0.002 * sin(x * 4 + y * 3)) } g.computeVertexNormals(); di('liscio'); P.push(pezzo(g, '#f3e7c8', [0, 1.50, 0.054], [0.05, 0, 0.04])) // la carta, con un angolo che si alza
  for (let i = 0; i < 4; i++) P.push(scatola(0.32 - 0.07 * (i % 2), 0.013, 0.004, OTTANIO, [-0.03, 1.60 - i * 0.055, 0.066 - 0.0028 * (i - 2)], [0.05, 0, 0.04], 0.001)); P.push(anelloDi(0.045, 0.008, ARANCIO, [0.12, 1.41, 0.058], [0.05, 0, 0], 24))
  di('zinco'); for (const [x, y] of [[-0.22, 1.655], [0.23, 1.672], [-0.21, 1.335]]) P.push(palla(0.012, '#d8402f', [x, y, 0.066], [1, 1, 0.6], 12)); P.push(chiodo(0, 1.16, 0.066, PI / 2), chiodo(0, 1.11, 0.066, PI / 2)); return cuci(P)
})
/** comica: una scatola dentro l'altra, e in fondo un campanaccio. */
export const scatolina = (i) => {
  const k = [0.74, 0.58, 0.43, 0.30, 0.18][i], C = ['#d8402f', '#f0b92f', '#2f8f86', '#d9417a', '#3f6fb5'][i], t = 0.006 + k * 0.006, P = []; di('liscio', 0.1); P.push(scatola(k, t, k, C, [0, t / 2, 0], [0, 0, 0], 0.003))
  for (const l of [-1, 1]) P.push(scatola(k, k * 0.8, t, C, [0, k * 0.4, l * (k / 2 - t / 2)], [0, 0, 0], 0.003), scatola(t, k * 0.8, k - 2 * t, C, [l * (k / 2 - t / 2), k * 0.4, 0], [0, 0, 0], 0.003), scatola(k * 0.985, t * 0.8, k * 0.49, C, [0, k * 0.8 + k * 0.115, l * k * 0.71], [l * -0.5, 0, 0], 0.003), scatola(t * 0.8, k * 0.38, k * 0.94, C, [l * k * 0.565, k * 0.8 - k * 0.175, 0], [0, 0, l * 0.35], 0.003))
  di('tessuto'); for (const l of [-1, 1]) P.push(scatola(k * 0.13, k * 0.8, 0.003, CREMA, [0, k * 0.4, l * (k / 2 + 0.001)], [0, 0, 0], 0.001)); return cuci(P)
}
export const campanaccio = forma('campanaccio', () => {
  di('zinco'); const P = [giro([[0.001, 0.24], [0.045, 0.238], [0.066, 0.225], [0.080, 0.19], [0.092, 0.12], [0.108, 0.05], [0.138, 0.004], [0.140, -0.004], [0.128, 0], [0.09, 0.08], [0.06, 0.20], [0.001, 0.22]], '#d6a437', [0, 0, 0], [0, 0, 0], 40, [1, 1, 0.75]), palla(0.028, '#4b4f54', [0, 0.0, 0]), asta([0, 0.2, 0], [0, 0, 0], 0.006, '#4b4f54')]
  di('gomma'); P.push(anelloDi(0.055, 0.013, '#7a3b22', [0, 0.27, 0])); return cuci(P)
})

/** Un tondo o una sagoma stesi sulla neve: una griglia che segue il terreno. disegna(x) su una tela quadrata. */
export class Steso {
  constructor(lato, n, disegna, { opaco = 1, misura = 256 } = {}) {
    const c = document.createElement('canvas'); c.width = c.height = misura; disegna(c.getContext('2d'), misura); const t = this.t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.n = n; this.lato = lato
    this.g = new THREE.PlaneGeometry(1, 1, n, n).rotateX(-PI / 2); this.g.attributes.position.setUsage(THREE.DynamicDrawUsage); this.mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: opaco, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }); this.mat.userData.insieme = [0.6, 0, -1]
    this.m = new THREE.Mesh(this.g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 2
  }
  metti(x, z, giro, quota, su = 0.05, lungo = 1) { const P = this.g.attributes.position, N = this.n, L = this.lato, c = cos(giro), s = sin(giro), y0 = quota(x, z); this.m.position.set(x, y0, z); for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) { const a = (i / N - 0.5) * L, b = (j / N - 0.5) * L * lungo, u = a * c + b * s, v = -a * s + b * c; P.setXYZ(k, u, quota(x + u, z + v) - y0 + su, v) } P.needsUpdate = true }
  togli() { this.g.dispose(); this.t.dispose(); this.mat.dispose(); this.m.removeFromParent() }
}
/** L'ombra vista dall'alto: la stessa pianta dell'aereo, coi bordi morbidi. Il muso guarda il basso della tela (+z). */
export function sagoma(x, N) {
  const k = N / 16; x.translate(N / 2, N / 2); x.filter = `blur(${N / 90}px)`; x.fillStyle = '#1d2f4d'
  const f = (P) => { x.beginPath(); P.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * k, b * k)); x.closePath(); x.fill() }
  f([[-6.2, 0.8], [-5.8, 1.0], [0, 1.12], [5.8, 1.0], [6.2, 0.8], [6.2, -0.2], [5.8, -0.42], [0, -0.6], [-5.8, -0.42], [-6.2, -0.2]]); f([[-0.45, 3.5], [0.45, 3.5], [0.7, 1.7], [0.7, -1.2], [0.14, -5.4], [-0.14, -5.4], [-0.7, -1.2], [-0.7, 1.7]]); f([[-2.05, -4.65], [0, -4.3], [2.05, -4.65], [2.05, -5.35], [-2.05, -5.35]])
}
export function bersaglio(x, N) { const c = N / 2; for (const [r, col] of [[0.98, 'rgba(23,96,107,.86)'], [0.80, 'rgba(239,230,207,.92)'], [0.60, 'rgba(232,118,42,.90)'], [0.40, 'rgba(239,230,207,.95)'], [0.20, 'rgba(200,44,40,.95)']]) { x.fillStyle = col; x.beginPath(); x.arc(c, c, c * r, 0, 7); x.fill() } x.strokeStyle = 'rgba(239,230,207,.9)'; x.lineWidth = N / 90; for (let i = 0; i < 8; i++) { const a = i * PI / 4; x.beginPath(); x.moveTo(c + cos(a) * c * 0.84, c + sin(a) * c * 0.84); x.lineTo(c + cos(a) * c * 0.95, c + sin(a) * c * 0.95); x.stroke() } }
