// Le forme dell'aereo di montagna, del pacco, del telo e di quello che c'è dentro: tutte scolpite qui, niente da scaricare.
// Un monomotore ad ala alta inventato per Racines: crema e ottanio con una fascia arancio, ruote con gli sci, portellone aperto a sinistra. +z è il muso, +y il cielo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { conCalma, pezzo } from './scolpito.js'
import { liscio, TELO } from './aereo-volo.js'

const { PI, sin, cos, abs, sign, max, min, hypot } = Math
const CREMA = '#efe6cf', OTTANIO = '#17606b', ARANCIO = '#e8762a', SCURO = '#22272d', LEGNO = '#b98a56', LEGNO2 = '#8c6238', CORDA = '#e6dcc2'
const scatola = (w, h, d, c, dove, giro = [0, 0, 0], luce = 0) => pezzo(new THREE.BoxGeometry(w, h, d), c, luce, 0, dove, giro), palla = (r, c, dove, s = [1, 1, 1], luce = 0) => pezzo(new THREE.SphereGeometry(r, 16, 11), c, luce, 0, dove, [0, 0, 0], s), tondo = (r0, r1, h, c, dove, giro = [0, 0, 0], n = 14) => pezzo(new THREE.CylinderGeometry(r1, r0, h, n), c, 0, 0, dove, giro)
/** Un'asta da a a b. */
const asta = (a, b, r, c, schiaccia = 1) => { const A = new THREE.Vector3(...a), v = new THREE.Vector3(...b).sub(A), l = v.length(), g = new THREE.CylinderGeometry(r, r, l, 8).scale(1, 1, schiaccia); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); return pezzo(g, c, 0, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]) }
/** Una pelle tesa fra anelli di punti: fusoliera, ali, piani di coda. */
function pelle(anelli, colore, tinta = null) {
  const n = anelli[0].length, P = [], I = []; for (const a of anelli) for (const p of a) P.push(...p)
  for (let j = 0; j + 1 < anelli.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, b, a + n, b, b + n, a + n) }
  for (const [j, giu] of [[0, 1], [anelli.length - 1, 0]]) { const m = anelli[j].reduce((s, p) => s.map((v, k) => v + p[k] / n), [0, 0, 0]), c = P.length / 3; P.push(...m); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(...(giu ? [c, b, a] : [c, a, b])) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I)
  let v = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]) } if (v < 0) for (let k = 0; k < I.length; k += 3) { const q = I[k]; I[k] = I[k + 1]; I[k + 1] = q } // le facce guardano sempre in fuori
  g.setIndex(I); g.computeVertexNormals(); const o = pezzo(g, colore, 0, 0); if (tinta) { const C = o.attributes.color, p = o.attributes.position, K = new THREE.Color(); for (let i = 0; i < p.count; i++) { const c = tinta(p.getX(i), p.getY(i), p.getZ(i)); if (c) { K.set(c); C.setXYZ(i, K.r, K.g, K.b) } } } return o
}
/** Taglia una maglia lungo f(x, y, z) = 0: i colori cambiano su un bordo netto, non da un punto all'altro. Torna triangoli sciolti { p, n }. */
const sciogli = (g) => { const q = g.index ? g.toNonIndexed() : g, T = [], P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i += 3) T.push([0, 1, 2].map((k) => [P.getX(i + k), P.getY(i + k), P.getZ(i + k), N.getX(i + k), N.getY(i + k), N.getZ(i + k)])); return T }
const taglia = (T, f, solo = false) => { const O = []; for (const t of T) { const d = t.map((v) => f(v[0], v[1], v[2])); if (d.every((v) => v >= -1e-7)) { O.push(t); continue } if (d.every((v) => v <= 1e-7)) { if (!solo) O.push(t); continue } for (const segno of solo ? [1] : [1, -1]) { const L = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, a = d[i] * segno, b = d[j] * segno; if (a >= 0) L.push(t[i]); if (a > 0 && b < 0 || a < 0 && b > 0) { const u = a / (a - b); L.push(t[i].map((v, k) => v + (t[j][k] - v) * u)) } } for (let i = 1; i + 1 < L.length; i++) O.push([L[0], L[i], L[i + 1]]) } } return O }
const ricuci = (T, colore, fuori = 0) => { const n = T.length * 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 2), K = new THREE.Color(); T.forEach((t, i) => { K.set(typeof colore === 'string' ? colore : colore(...[0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3))); t.forEach((v, j) => { const o = (i * 3 + j) * 3; for (let k = 0; k < 3; k++) { P[o + k] = v[k] + v[3 + k] * fuori; N[o + k] = v[3 + k] } C.set([K.r, K.g, K.b], o) }) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); const I = Uint16Array.from({ length: n }, (_, i) => i); g.setIndex(new THREE.BufferAttribute(I, 1)); return g }
/** Un pezzo di pelle dentro un poligono convesso visto di fianco ([z, y], in senso antiorario), da un lato solo. */
const finestra = (T, lato, V) => { let O = T.filter((t) => t.every((v) => v[0] * lato > 0.02)); const area = V.reduce((s, a, i) => { const b = V[(i + 1) % V.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0 ? 1 : -1; V.forEach((a, i) => { const b = V[(i + 1) % V.length], l = hypot(b[0] - a[0], b[1] - a[1]); O = taglia(O, (x, y, z) => area * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (z - a[0])) / l, true) }); return O }
const smussa = (z0, y0, z1, y1, r) => [[z0 + r, y0], [z1 - r, y0], [z1, y0 + r], [z1, y1 - r], [z1 - r, y1], [z0 + r, y1], [z0, y1 - r], [z0, y0 + r]]
const anello = (z, y, w, h, e = 0.72, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, c = cos(a), s = sin(a); return [w * sign(c) * abs(c) ** e, y + h * sign(s) * abs(s) ** e, z] })
/** Il profilo di un'ala: corda e spessore; dove sta lo dice `metti`. */
const PROFILO = [[1, 0], [0.75, 0.055], [0.45, 0.10], [0.2, 0.105], [0.06, 0.066], [0, 0], [0.06, -0.034], [0.25, -0.05], [0.6, -0.034], [0.85, -0.012]]
const ala = (staz, colore, tinta) => pelle(staz.map(({ x, y, z, corda, grosso = 1, ritta = false }) => PROFILO.map(([u, t]) => (ritta ? [t * corda * grosso + x, y, z - u * corda] : [x, y + t * corda * grosso, z - u * corda]))), colore, tinta)

export const APERTURA = 12.4
/** Le sezioni della fusoliera, infittite: la pelle è curva anche fra una e l'altra. */
const fusoliera = conCalma(() => {
  const S = [[3.36, -0.12, 0.36, 0.36, 1], [3.28, -0.115, 0.47, 0.47, 0.95], [3.05, -0.10, 0.575, 0.58, 0.85], [2.5, -0.06, 0.64, 0.66, 0.74], [1.9, -0.01, 0.675, 0.72, 0.72], [1.45, 0.10, 0.70, 0.86, 0.7], [1.0, 0.18, 0.71, 0.96, 0.7], [0.6, 0.20, 0.71, 0.98, 0.7], [-0.6, 0.20, 0.71, 0.98, 0.7], [-1.5, 0.19, 0.66, 0.86, 0.72], [-2.6, 0.21, 0.50, 0.64, 0.76], [-4.0, 0.29, 0.29, 0.40, 0.82], [-5.2, 0.37, 0.11, 0.20, 0.9]], A = [], n = 5
  for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k < n; k++) { const a = S[max(0, i - 1)], b = S[i], c = S[i + 1], d = S[min(S.length - 1, i + 2)], t = k / n, q = b.map((v, j) => { const h = c[0] - b[0], mb = (c[j] - a[j]) / ((c[0] - a[0]) || 1) * h, mc = (d[j] - b[j]) / ((d[0] - b[0]) || 1) * h; return j ? v * (2 * t ** 3 - 3 * t * t + 1) + mb * (t ** 3 - 2 * t * t + t) + c[j] * (3 * t * t - 2 * t ** 3) + mc * (t ** 3 - t * t) : v + h * t }); A.push(anello(...q, 40)) } A.push(anello(...S.at(-1), 40)); return sciogli(pelle(A, CREMA))
})
const PORTA = smussa(-0.92, -0.42, 0.42, 0.80, 0.07)
export const aereo = conCalma(() => {
  // pancia ottanio, una fascia arancio che sale verso la coda e un filo ottanio sopra
  const f = (z) => -0.20 - 0.055 * z + 0.012 * z * z, bordi = [[-0.13], [0.13], [0.19], [0.225]].map(([h]) => (x, y, z) => y - f(z) - h), P = []; let T = fusoliera(); for (const g of bordi) T = taglia(T, g)
  T = taglia(T, (x, y, z) => z - 2.98); P.push(ricuci(T, (x, y, z) => { const h = y - f(z); return z > 2.98 ? OTTANIO : h < -0.13 ? OTTANIO : h < 0.13 ? ARANCIO : h > 0.19 && h < 0.225 ? OTTANIO : CREMA }))
  P.push(ricuci(finestra(fusoliera(), 1, PORTA), '#12161b', 0.006)) // il portellone aperto: dentro è buio
  for (const [u, v, w, h] of [[-0.25, 0.83, 1.40, 0.045], [-0.25, -0.45, 1.40, 0.045], [-0.945, 0.19, 0.045, 1.30], [0.445, 0.19, 0.045, 1.30]]) P.push(ricuci(finestra(fusoliera(), 1, smussa(u - w / 2, v - h / 2, u + w / 2, v + h / 2, 0.012)), '#c9ced4', 0.014))
  const m = APERTURA / 2; P.push(ala([{ x: -m, y: 1.40, z: 0.80, corda: 1.0, grosso: 0.7 }, { x: -m + 0.35, y: 1.37, z: 1.0, corda: 1.42 }, { x: -2.6, y: 1.24, z: 1.12, corda: 1.72 }, { x: 0, y: 1.17, z: 1.12, corda: 1.72 }, { x: 2.6, y: 1.24, z: 1.12, corda: 1.72 }, { x: m - 0.35, y: 1.37, z: 1.0, corda: 1.42 }, { x: m, y: 1.40, z: 0.80, corda: 1.0, grosso: 0.7 }], CREMA, (x) => (abs(x) > m - 1.0 ? ARANCIO : null)))
  for (const l of [-1, 1]) { // alettoni e ipersostentatori appena abbassati, montanti, carrello con gli sci
    P.push(scatola(2.5, 0.035, 0.34, OTTANIO, [l * 4.35, 1.31, -0.52], [-0.10, 0, l * 0.035]), scatola(2.1, 0.035, 0.40, '#d9cfb6', [l * 1.75, 1.13, -0.70], [-0.34, 0, l * 0.03]))
    P.push(asta([l * 0.66, -0.42, 0.55], [l * 2.95, 1.22, 0.62], 0.045, OTTANIO, 2.2), asta([l * 0.66, -0.42, 0.15], [l * 2.95, 1.22, -0.22], 0.035, OTTANIO, 2))
    P.push(asta([l * 0.5, -0.62, 1.05], [l * 1.22, -1.32, 1.12], 0.055, SCURO, 1.7), asta([l * 0.5, -0.62, 0.55], [l * 1.22, -1.32, 1.02], 0.04, SCURO), tondo(0.27, 0.27, 0.18, '#15181c', [l * 1.30, -1.36, 1.10], [0, 0, PI / 2], 20), tondo(0.13, 0.13, 0.20, '#c9ced4', [l * 1.30, -1.36, 1.10], [0, 0, PI / 2]))
    P.push(scatola(0.30, 0.035, 1.55, ARANCIO, [l * 1.30, -1.66, 1.02]), scatola(0.30, 0.035, 0.42, ARANCIO, [l * 1.30, -1.58, 1.97], [-0.42, 0, 0]), asta([l * 1.30, -1.36, 1.10], [l * 1.30, -1.64, 1.10], 0.04, SCURO))
  }
  P.push(ala([{ x: -2.05, y: 0.52, z: -4.65, corda: 0.72 }, { x: 0, y: 0.50, z: -4.30, corda: 1.12 }, { x: 2.05, y: 0.52, z: -4.65, corda: 0.72 }], CREMA, (x) => (abs(x) > 1.6 ? ARANCIO : null)))
  P.push(ala([{ x: 0, y: 0.42, z: -3.55, corda: 1.75, grosso: 0.5, ritta: true }, { x: 0, y: 1.05, z: -4.25, corda: 1.18, grosso: 0.7, ritta: true }, { x: 0, y: 2.12, z: -4.72, corda: 0.78, grosso: 0.8, ritta: true }], OTTANIO, (x, y) => (y > 1.7 ? ARANCIO : null)))
  P.push(asta([0, 0.18, -4.6], [0, -0.28, -4.95], 0.035, SCURO), scatola(0.13, 0.03, 0.55, ARANCIO, [0, -0.32, -4.95])) // il ruotino di coda col suo sci
  P.push(palla(0.23, ARANCIO, [0, -0.12, 3.42], [1, 1, 1.35])); for (const l of [-1, 1]) P.push(tondo(0.05, 0.05, 0.42, '#5a5048', [l * 0.40, -0.62, 2.62], [1.15, 0, 0])) // ogiva e scarichi
  return mergeGeometries(P)
})
/** Vetri: un materiale suo, lucido, che prende il cielo. */
export const vetri = conCalma(() => { const V = '#1b2a33', P = [], F = fusoliera(); for (const l of [-1, 1]) { P.push(ricuci(finestra(F, l, [[1.02, 0.52], [1.36, 0.52], [1.70, 0.60], [1.36, 0.98], [1.02, 1.06]]), V, 0.012), ricuci(finestra(F, l, smussa(0.50, 0.42, 0.95, 0.98, 0.10)), V, 0.012), ricuci(finestra(F, l, smussa(-1.62, 0.44, -1.04, 0.86, 0.12)), V, 0.012)); if (l < 0) for (const z of [-0.90, -0.20]) P.push(ricuci(finestra(F, l, smussa(z, 0.42, z + 0.60, 0.94, 0.10)), V, 0.012)) }
  let T = F.filter((t) => t.every((v) => v[4] > 0.05)); for (const g of [(x, y, z) => z - 1.10, (x, y, z) => 1.74 - z, (x, y, z) => y - 0.60]) T = taglia(T, g, true); for (const l of [-1, 1]) P.push(ricuci(taglia(T, (x) => x * l - 0.025, true), V, 0.011)) // il parabrezza, in due con un montante in mezzo
  return mergeGeometries(P) })
/** L'elica che gira: un disco con le due scie, più scuro alla radice. */
export function elica() {
  const c = document.createElement('canvas'), N = 128, r = N / 2; c.width = c.height = N; const x = c.getContext('2d')
  for (let k = 0; k < 2; k++) for (const [a, b, col] of [[0.10, 0.80, '30,34,40'], [0.80, 0.97, '232,118,42']]) { const s = x.createConicGradient(k * PI, r, r); s.addColorStop(0, `rgba(${col},.42)`); s.addColorStop(0.34, `rgba(${col},.05)`); s.addColorStop(0.5, `rgba(${col},0)`); s.addColorStop(1, `rgba(${col},0)`); x.strokeStyle = s; x.lineWidth = r * (b - a); x.beginPath(); x.arc(r, r, r * (a + b) / 2, 0, 7); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(1.22, 32), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.set(0, -0.12, 3.40); m.material.userData.insieme = [0.6, 0, -1]; return m
}

// ───────── La cassa
export const CASSA = [1.16, 0.86, 0.92]
function assi(w, h, d, y0) { const P = []; for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { const y = y0 + h * (i + 0.5) / 4, t = i % 2 ? LEGNO : '#c49763'; P.push(scatola(w, h / 4 - 0.014, 0.03, t, [0, y, l * (d / 2 - 0.015)]), scatola(0.03, h / 4 - 0.014, d - 0.06, t, [l * (w / 2 - 0.015), y, 0])) } for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(scatola(0.075, h + 0.02, 0.075, LEGNO2, [a * (w / 2 - 0.02), y0 + h / 2, b * (d / 2 - 0.02)]), scatola(0.09, 0.05, 0.09, '#8b949d', [a * (w / 2 - 0.02), y0 + 0.03, b * (d / 2 - 0.02)])); return P }
export const cassa = conCalma(() => { const [w, h, d] = CASSA, P = [...assi(w, h, d, 0.14), scatola(w - 0.05, 0.03, d - 0.05, LEGNO2, [0, 0.16, 0]), scatola(w + 0.06, 0.13, d + 0.06, '#cdb48a', [0, 0.065, 0])]; for (const x of [-0.32, 0.32]) { for (const l of [-1, 1]) P.push(scatola(0.055, h + 0.03, 0.012, ARANCIO, [x, 0.14 + h / 2, l * (d / 2 + 0.008)])); P.push(scatola(0.055, 0.012, d, ARANCIO, [x, 0.135, 0])) } P.push(scatola(0.34, 0.24, 0.01, OTTANIO, [0, 0.60, d / 2 + 0.006]), ...[[-0.05, 0.10], [0.07, 0.072]].map(([x, r]) => pezzo(new THREE.CylinderGeometry(r, r, 0.004, 3), CREMA, 0, 0, [x, 0.52 + r / 2, d / 2 + 0.013 + (x > 0) * 0.002], [-PI / 2, 0, 0])), pezzo(new THREE.CylinderGeometry(0.028, 0.028, 0.004, 18), ARANCIO, 0, 0, [0.10, 0.665, d / 2 + 0.013], [PI / 2, 0, 0])); return mergeGeometries(P) })
export const coperchio = conCalma(() => { const [w, , d] = CASSA, P = []; for (let i = 0; i < 5; i++) P.push(scatola(w, 0.035, d / 5 - 0.012, i % 2 ? LEGNO : '#c49763', [0, 0, d * ((i + 0.5) / 5 - 0.5)])); for (const x of [-0.32, 0.32]) P.push(scatola(0.055, 0.012, d + 0.03, ARANCIO, [x, 0.024, 0]), scatola(0.09, 0.03, d - 0.05, LEGNO2, [x, -0.03, 0])); for (const l of [-1, 1]) P.push(tondo(0.05, 0.05, 0.02, '#8b949d', [l * 0.32, 0.04, 0])); return mergeGeometries(P) })

// ───────── Il telo: 18 spicchi arancio e crema, cuciti per davvero a ogni fotogramma (posizioni scritte qui, normali di three)
const SPICCHI = 18, SU = 12, NODI = 5
export class Telo {
  constructor(materiale) {
    const P = new Float32Array(SPICCHI * 3 * (SU + 1) * 3), C = new Float32Array(P.length), D = new Float32Array(P.length / 3 * 2), I = [], K = [new THREE.Color(ARANCIO), new THREE.Color(CREMA)]
    for (let s = 0; s < SPICCHI; s++) for (let j = 0; j <= SU; j++) for (let k = 0; k < 3; k++) { const i = (s * (SU + 1) + j) * 3 + k, c = j >= SU - 1 ? K[1] : K[s % 2]; C.set([c.r, c.g, c.b], i * 3); D[i * 2] = 0.07; if (j < SU && j !== SU - 2 && k < 2) { const a = i, b = i + 1, e = i + 3, f = i + 4; I.push(a, e, b, b, e, f) } }
    this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('position', this.p); this.g.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3).setUsage(THREE.DynamicDrawUsage)); this.g.setIndex(I)
    this.m = new THREE.Mesh(this.g, materiale); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    this.f = new THREE.BufferGeometry(); this.fp = new THREE.BufferAttribute(new Float32Array(SPICCHI * 6 * NODI), 3).setUsage(THREE.DynamicDrawUsage); this.f.setAttribute('position', this.fp); this.funi = new THREE.LineSegments(this.f, new THREE.LineBasicMaterial({ color: CORDA })); this.funi.material.userData.insieme = [1, 0, 0]; this.funi.frustumCulled = false; this.fermo = false
  }
  /** a: quanto è gonfio (0–1,1). steso: quanto è già a terra. (vx, vz): verso cui il vento lo adagia. suolo(x, z): neve, nelle coordinate del telo. */
  aggiorna(a, steso, vx, vz, suolo, t) {
    if (this.fermo && steso >= 1) return; const P = this.p.array, q = max(0.02, min(1.12, a)), R = 0.35 + 3.75 * q ** 0.75, H = 5.2 - 2.55 * min(1, q), L = TELO.funi - (1 - min(1, q)) * 1.2, l = hypot(vx, vz) || 1, wx = vx / l, wz = vz / l
    for (let s = 0; s < SPICCHI; s++) for (let j = 0; j <= SU; j++) for (let k = 0; k < 3; k++) {
      const an = (s + k / 2) / SPICCHI * 2 * PI, v = j < SU - 1 ? j / (SU - 2) * 0.95 : j === SU ? 1 : 0.9501, f = 0.09 + v * 1.42, gonfia = k === 1 ? 1 + 0.055 * v * q : 1 - 0.03 * v, orlo = 1 + 0.02 * sin(t * 9 + an * 3) * v * q, r = R * sin(f) * gonfia * orlo, ca = cos(an), sa = sin(an), i = ((s * (SU + 1) + j) * 3 + k) * 3
      let x = r * ca, y = L + H * (cos(f) - cos(1.51)) + (k === 1 ? 0 : 0.16 * v * v) * q + (1 - min(1, q)) * 0.25 * sin(an * 5 + t * 14) * v, z = r * sa
      if (steso > 0) { // si affloscia: cede il lato sottovento, la calotta ricade e resta un lenzuolo ovale con le pieghe di traverso e una sacca d'aria che muore
        const u = liscio(0, 1, steso * 1.55 - 0.45 * (1 - v) - 0.10 * (1 + ca * wx + sa * wz) / 2), e = 3.75 * (0.06 + 0.94 * v) * (1 + 0.06 * sin(an * 3 + 1) + 0.035 * sin(an * 5)), lungo = (ca * wx + sa * wz) * e * 1.02, largo = (ca * wz - sa * wx) * e * 0.80, gx = wx * (6.1 + lungo) + wz * largo, gz = wz * (6.1 + lungo) - wx * largo
        const onda = 0.5 + 0.5 * sin(lungo * 2.7 + 1.5 * sin(largo * 1.1 + 0.6)), onda2 = 0.5 + 0.5 * sin(largo * 3.3 + 1.7 * sin(lungo * 0.7)), sacca = 0.55 * (1 - 0.45 * steso) * Math.exp(-((lungo - 0.7) ** 2 + (largo + 0.4) ** 2) * 0.55), piega = 0.035 + (0.30 * onda ** 2 + 0.17 * onda2 ** 3) * (1 - 0.80 * v ** 6) + sacca, aria = 0.9 * sin(PI * u) * (1 - v * 0.4)
        x += (gx - x) * u; z += (gz - z) * u; y += (suolo(x, z) + piega + aria - y) * u * u; if (u > 0.98) y = suolo(x, z) + piega
      }
      P[i] = x; P[i + 1] = y; P[i + 2] = z
    }
    this.p.needsUpdate = true; this.g.computeVertexNormals()
    const F = this.fp.array, b = 1.12 * (1 - steso) + 0.95 * steso, cade = liscio(0.15, 0.8, steso) // tese in volo; a terra si adagiano sulla neve, un po' storte
    for (let s = 0; s < SPICCHI; s++) { const i = (s * (SU + 1) + SU) * 9, x0 = 0.3 * sign(P[i] || 1) * (1 + steso), y0 = b, z0 = 0.2 * sign(P[i + 2] || 1) * (1 + steso), n = (k, o) => { const t = k / NODI, m = sin(PI * t) * cade; const x = P[i] + (x0 - P[i]) * t + m * 0.28 * sin(s * 2.4 + t * 5), z = P[i + 2] + (z0 - P[i + 2]) * t + m * 0.28 * cos(s * 1.7 + t * 4); let y = P[i + 1] + (y0 - P[i + 1]) * t; if (cade && k && k < NODI) y += (suolo(x, z) + 0.03 - y) * cade; F[o] = x; F[o + 1] = y; F[o + 2] = z }; for (let k = 0; k < NODI; k++) { const o = (s * NODI + k) * 6; n(k, o); n(k + 1, o + 3) } } this.fp.needsUpdate = true
    this.fermo = steso >= 1
  }
  togli() { this.g.dispose(); this.f.dispose(); this.funi.material.dispose(); this.m.removeFromParent(); this.funi.removeFromParent() }
}

// ───────── Quello che c'è dentro
const tromba = (dove, giro) => pezzo(new THREE.LatheGeometry([[0.03, 0], [0.045, 0.10], [0.07, 0.20], [0.12, 0.30], [0.20, 0.38], [0.205, 0.385], [0.19, 0.375], [0.06, 0.20], [0.001, 0.12]].map((v) => new THREE.Vector2(...v)), 26), ARANCIO, 0, 0, dove, giro)
/** Bandierine su un filo che pende fra due punti. */
const bandierine = (a, b, n, giu, C) => { const P = [], q = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? giu * 4 * t * (1 - t) : 0)), giro = Math.atan2(b[0] - a[0], b[2] - a[2]) - PI / 2; for (let i = 0; i < n * 2; i++) P.push(asta(q(i / n / 2), q((i + 1) / n / 2), 0.006, CORDA)); for (let i = 0; i < n; i++) { const [x, y, z] = q((i + 0.5) / n); P.push(pezzo(new THREE.ConeGeometry(0.055, 0.12, 3), C[i % C.length], 0, 0, [x, y - 0.062, z], [PI, giro, 0], [1, 1, 0.12])) } return P }
/** festa: lampade di carta, un altoparlante a tromba, bandierine sul bordo e la marmotta da gonfiare, ancora piegata. */
export const dentroFesta = conCalma(() => { const Q = ['#e0502c', '#f0b92f', '#2f8f86', '#d9417a'], P = [scatola(0.22, 0.20, 0.20, OTTANIO, [-0.34, 0.92, 0.12]), tromba([-0.34, 1.02, 0.12], [0.95, 0, 0.25]), scatola(1.02, 0.02, 0.78, '#cfae7a', [0, 0.80, 0])]
  for (let i = 0; i < 6; i++) { const x = 0.03 + 0.19 * (i % 3) - (i > 2) * 0.05, y = 0.93 + 0.02 * (i % 2), z = i > 2 ? 0.02 : -0.24; P.push(pezzo(new THREE.LatheGeometry(Array.from({ length: 13 }, (_, k) => new THREE.Vector2(max(0.03, 0.105 * sin(k / 12 * PI) ** 0.6) * (k % 2 ? 1 : 0.94), (k / 12 - 0.5) * 0.20)), 18), Q[i % 4], 0.3, 0, [x, y, z], [0.2 * sin(i * 3), 0, 0.25 * cos(i * 2)]), tondo(0.034, 0.034, 0.02, SCURO, [x, y + 0.10, z])) }
  P.push(palla(0.20, '#a3713f', [0.30, 0.90, 0.27], [1.25, 0.55, 0.75]), palla(0.12, '#a3713f', [0.30, 1.01, 0.30], [1.2, 0.8, 1]), palla(0.075, '#e9cfa0', [0.30, 0.99, 0.40], [1.2, 0.75, 0.7]), palla(0.024, SCURO, [0.30, 1.02, 0.45])); for (const l of [-1, 1]) P.push(palla(0.017, SCURO, [0.30 + l * 0.06, 1.06, 0.40]), palla(0.032, '#6d4626', [0.30 + l * 0.115, 1.09, 0.28])) // la marmotta sgonfia sbircia dal bordo
  return mergeGeometries([...P, ...bandierine([-0.58, 1.02, 0.475], [0.58, 1.02, 0.475], 8, 0.09, Q), ...bandierine([0.60, 1.02, 0.46], [0.60, 1.02, -0.46], 6, 0.08, Q)]) })
/** precisione: paletti e bandierine per segnare il centro, avanzati nella cassa. */
export const dentroPrecisione = conCalma(() => { const P = [scatola(1.02, 0.02, 0.78, '#cfae7a', [0, 0.72, 0])]; for (let i = 0; i < 5; i++) { const x = -0.36 + i * 0.15, z = -0.12 + 0.1 * (i % 3), a = [x, 0.70, z], b = [x + 0.10 - 0.05 * i, 1.55 + 0.05 * (i % 2), z - 0.10]; P.push(asta(a, b, 0.014, i % 2 ? CREMA : ARANCIO), pezzo(new THREE.ConeGeometry(0.10, 0.26, 3), i % 2 ? ARANCIO : OTTANIO, 0, 0, [b[0] + 0.14, b[1] - 0.10, b[2]], [0, 0, -PI / 2], [1, 1, 0.08])) } P.push(pezzo(new THREE.TorusGeometry(0.15, 0.022, 8, 26), CORDA, 0, 0, [0.32, 0.76, 0.18], [PI / 2, 0, 0]), pezzo(new THREE.TorusGeometry(0.13, 0.022, 8, 26), CORDA, 0, 0, [0.33, 0.80, 0.17], [PI / 2, 0.1, 0])); return mergeGeometries(P) })
/** Un paletto con la bandierina, attorno al bersaglio. */
export const paletto = conCalma(() => mergeGeometries([asta([0, -0.2, 0], [0, 1.35, 0], 0.017, CREMA), pezzo(new THREE.ConeGeometry(0.13, 0.36, 3), ARANCIO, 0.03, 0, [0.19, 1.20, 0], [0, 0, -PI / 2], [1, 1, 0.07]), palla(0.03, OTTANIO, [0, 1.36, 0])]))
/** indizio: una carta arrotolata e una freccia di legno su un bastone. */
export const dentroIndizio = conCalma(() => mergeGeometries([asta([0, -0.35, 0], [0, 1.75, 0], 0.035, LEGNO2), scatola(0.52, 0.13, 0.025, LEGNO, [0.16, 1.16, 0.045]), pezzo(new THREE.CylinderGeometry(0.115, 0.115, 0.025, 3), LEGNO, 0, 0, [0.47, 1.16, 0.045], [PI / 2, PI / 2, 0]), scatola(0.50, 0.36, 0.02, '#f3e7c8', [0, 1.50, 0.04], [0.05, 0, 0.04]), ...[0, 1, 2, 3].map((i) => scatola(0.36 - 0.07 * (i % 2), 0.016, 0.006, OTTANIO, [0, 1.60 - i * 0.055, 0.054], [0.05, 0, 0.04])), palla(0.03, '#d8402f', [0, 1.66, 0.05]), pezzo(new THREE.TorusGeometry(0.05, 0.012, 6, 16), ARANCIO, 0.2, 0, [0.12, 1.40, 0.056])]))
/** comica: una scatola dentro l'altra, e in fondo un campanaccio. */
export const scatolina = (i) => { const k = [0.74, 0.58, 0.43, 0.30, 0.18][i], C = ['#d8402f', '#f0b92f', '#2f8f86', '#d9417a', '#3f6fb5'][i]; return mergeGeometries([scatola(k, 0.02, k, C, [0, 0.01, 0]), ...[-1, 1].flatMap((l) => [scatola(k, k * 0.8, 0.016, C, [0, k * 0.4, l * k / 2]), scatola(0.016, k * 0.8, k, C, [l * k / 2, k * 0.4, 0]), scatola(k * 0.14, k * 0.8, 0.004, CREMA, [0, k * 0.4, l * (k / 2 + 0.011)]), scatola(k, 0.014, k * 0.5, C, [0, k * 0.8 + k * 0.12, l * k * 0.72], [l * -0.5, 0, 0])])]) }
export const campanaccio = conCalma(() => mergeGeometries([pezzo(new THREE.LatheGeometry([[0.001, 0.24], [0.06, 0.235], [0.085, 0.19], [0.10, 0.08], [0.135, 0], [0.12, 0]].map((v) => new THREE.Vector2(...v)), 24), '#d6a437', 0.06, 0, [0, 0, 0], [0, 0, 0], [1, 1, 0.75]), palla(0.03, SCURO, [0, 0.0, 0]), pezzo(new THREE.TorusGeometry(0.055, 0.014, 6, 16), '#7a3b22', 0, 0, [0, 0.27, 0])]))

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
