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
const anello = (z, y, w, h, e = 0.72, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, c = cos(a), s = sin(a); return [w * sign(c) * abs(c) ** e, y + h * sign(s) * abs(s) ** e, z] })
/** Il profilo di un'ala: corda e spessore; dove sta lo dice `metti`. */
const PROFILO = [[1, 0], [0.75, 0.055], [0.45, 0.10], [0.2, 0.105], [0.06, 0.066], [0, 0], [0.06, -0.034], [0.25, -0.05], [0.6, -0.034], [0.85, -0.012]]
const ala = (staz, colore, tinta) => pelle(staz.map(({ x, y, z, corda, grosso = 1, ritta = false }) => PROFILO.map(([u, t]) => (ritta ? [t * corda * grosso + x, y, z - u * corda] : [x, y + t * corda * grosso, z - u * corda]))), colore, tinta)

export const APERTURA = 12.4
export const aereo = conCalma(() => {
  const fascia = (x, y, z) => (y < -0.32 ? OTTANIO : abs(y + 0.18 - 0.05 * z * 0.2) < 0.15 ? ARANCIO : null), P = []
  P.push(pelle([anello(3.35, -0.12, 0.42, 0.42, 0.95), anello(3.15, -0.10, 0.56, 0.56, 0.85), anello(2.5, -0.06, 0.64, 0.66), anello(1.75, 0, 0.68, 0.74), anello(1.25, 0.12, 0.70, 0.90), anello(0.7, 0.20, 0.71, 0.98), anello(-0.6, 0.20, 0.71, 0.98), anello(-1.5, 0.18, 0.66, 0.86), anello(-2.6, 0.20, 0.50, 0.62), anello(-4.0, 0.28, 0.29, 0.38), anello(-5.2, 0.36, 0.12, 0.22, 0.9)], CREMA, fascia))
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
  P.push(scatola(0.03, 1.08, 1.30, '#15181c', [0.705, 0.10, -0.25])) // il portellone aperto: dentro è buio
  return mergeGeometries(P)
})
/** Vetri: un materiale suo, lucido, che prende il cielo. */
export const vetri = conCalma(() => { const V = '#1b2a33', P = [pelle([anello(1.80, 0.52, 0.52, 0.18, 0.8), anello(1.34, 0.74, 0.63, 0.32, 0.75), anello(1.02, 0.84, 0.66, 0.33, 0.75)], V)]; for (const l of [-1, 1]) for (const [z, w] of [[0.62, 0.62], [-0.30, 0.66], [-1.06, 0.50]]) if (l < 0 || z !== -0.30) P.push(scatola(0.02, 0.42, w, V, [l * 0.702 * (z < -1 ? 0.97 : 1), 0.60, z])); return mergeGeometries(P) })
/** L'elica che gira: un disco con le due scie, più scuro alla radice. */
export function elica() {
  const c = document.createElement('canvas'), N = 128, r = N / 2; c.width = c.height = N; const x = c.getContext('2d')
  for (let k = 0; k < 2; k++) for (const [a, b, col] of [[0.10, 0.80, '30,34,40'], [0.80, 0.97, '232,118,42']]) { const s = x.createConicGradient(k * PI, r, r); s.addColorStop(0, `rgba(${col},.42)`); s.addColorStop(0.34, `rgba(${col},.05)`); s.addColorStop(0.5, `rgba(${col},0)`); s.addColorStop(1, `rgba(${col},0)`); x.strokeStyle = s; x.lineWidth = r * (b - a); x.beginPath(); x.arc(r, r, r * (a + b) / 2, 0, 7); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CircleGeometry(1.22, 32), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.set(0, -0.12, 3.40); m.material.userData.insieme = [0.6, 0, -1]; return m
}

// ───────── La cassa
export const CASSA = [1.16, 0.86, 0.92]
function assi(w, h, d, y0) { const P = []; for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { const y = y0 + h * (i + 0.5) / 4, t = i % 2 ? LEGNO : '#c49763'; P.push(scatola(w, h / 4 - 0.014, 0.03, t, [0, y, l * (d / 2 - 0.015)]), scatola(0.03, h / 4 - 0.014, d - 0.06, t, [l * (w / 2 - 0.015), y, 0])) } for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(scatola(0.075, h + 0.02, 0.075, LEGNO2, [a * (w / 2 - 0.02), y0 + h / 2, b * (d / 2 - 0.02)]), scatola(0.09, 0.05, 0.09, '#8b949d', [a * (w / 2 - 0.02), y0 + 0.03, b * (d / 2 - 0.02)])); return P }
export const cassa = conCalma(() => { const [w, h, d] = CASSA, P = [...assi(w, h, d, 0.14), scatola(w - 0.05, 0.03, d - 0.05, LEGNO2, [0, 0.16, 0]), scatola(w + 0.06, 0.13, d + 0.06, '#cdb48a', [0, 0.065, 0])]; for (const x of [-0.32, 0.32]) { for (const l of [-1, 1]) P.push(scatola(0.055, h + 0.03, 0.012, ARANCIO, [x, 0.14 + h / 2, l * (d / 2 + 0.008)])); P.push(scatola(0.055, 0.012, d, ARANCIO, [x, 0.135, 0])) } P.push(scatola(0.34, 0.24, 0.01, OTTANIO, [0, 0.60, d / 2 + 0.006]), scatola(0.24, 0.035, 0.012, CREMA, [0, 0.60, d / 2 + 0.008], [0, 0, 0.5]), scatola(0.24, 0.035, 0.012, CREMA, [0, 0.60, d / 2 + 0.008], [0, 0, -0.5])); return mergeGeometries(P) })
export const coperchio = conCalma(() => { const [w, , d] = CASSA, P = []; for (let i = 0; i < 5; i++) P.push(scatola(w, 0.035, d / 5 - 0.012, i % 2 ? LEGNO : '#c49763', [0, 0, d * ((i + 0.5) / 5 - 0.5)])); for (const x of [-0.32, 0.32]) P.push(scatola(0.055, 0.012, d + 0.03, ARANCIO, [x, 0.024, 0]), scatola(0.09, 0.03, d - 0.05, LEGNO2, [x, -0.03, 0])); for (const l of [-1, 1]) P.push(tondo(0.05, 0.05, 0.02, '#8b949d', [l * 0.32, 0.04, 0])); return mergeGeometries(P) })

// ───────── Il telo: 18 spicchi arancio e crema, cuciti per davvero a ogni fotogramma (posizioni scritte qui, normali di three)
const SPICCHI = 18, SU = 9
export class Telo {
  constructor(materiale) {
    const P = new Float32Array(SPICCHI * 3 * (SU + 1) * 3), C = new Float32Array(P.length), D = new Float32Array(P.length / 3 * 2), I = [], K = [new THREE.Color(ARANCIO), new THREE.Color(CREMA)]
    for (let s = 0; s < SPICCHI; s++) for (let j = 0; j <= SU; j++) for (let k = 0; k < 3; k++) { const i = (s * (SU + 1) + j) * 3 + k, c = j === SU ? K[1] : K[s % 2]; C.set([c.r, c.g, c.b], i * 3); D[i * 2] = 0.07; if (j < SU && k < 2) { const a = i, b = i + 1, e = i + 3, f = i + 4; I.push(a, e, b, b, e, f) } }
    this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('position', this.p); this.g.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.g.setAttribute('dati', new THREE.BufferAttribute(D, 2)); this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3).setUsage(THREE.DynamicDrawUsage)); this.g.setIndex(I)
    this.m = new THREE.Mesh(this.g, materiale); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    this.f = new THREE.BufferGeometry(); this.fp = new THREE.BufferAttribute(new Float32Array(SPICCHI * 6), 3).setUsage(THREE.DynamicDrawUsage); this.f.setAttribute('position', this.fp); this.funi = new THREE.LineSegments(this.f, new THREE.LineBasicMaterial({ color: CORDA })); this.funi.material.userData.insieme = [1, 0, 0]; this.funi.frustumCulled = false; this.fermo = false
  }
  /** a: quanto è gonfio (0–1,1). steso: quanto è già a terra. (vx, vz): verso cui il vento lo adagia. suolo(x, z): neve, nelle coordinate del telo. */
  aggiorna(a, steso, vx, vz, suolo, t) {
    if (this.fermo && steso >= 1) return; const P = this.p.array, q = max(0.02, min(1.12, a)), R = 0.35 + 3.75 * q ** 0.75, H = 5.2 - 2.55 * min(1, q), L = TELO.funi - (1 - min(1, q)) * 1.2, l = hypot(vx, vz) || 1, wx = vx / l, wz = vz / l
    for (let s = 0; s < SPICCHI; s++) for (let j = 0; j <= SU; j++) for (let k = 0; k < 3; k++) {
      const an = (s + k / 2) / SPICCHI * 2 * PI, v = j / SU, f = 0.09 + v * 1.42, gonfia = k === 1 ? 1 + 0.055 * v * q : 1 - 0.03 * v, orlo = 1 + 0.02 * sin(t * 9 + an * 3) * v * q, r = R * sin(f) * gonfia * orlo, ca = cos(an), sa = sin(an), i = ((s * (SU + 1) + j) * 3 + k) * 3
      let x = r * ca, y = L + H * (cos(f) - cos(1.51)) + (k === 1 ? 0 : 0.16 * v * v) * q + (1 - min(1, q)) * 0.25 * sin(an * 5 + t * 14) * v, z = r * sa
      if (steso > 0) { // si affloscia: prima cede il lato sottovento, poi la cima ricade di lato; le pieghe restano
        const u = liscio(0, 1, steso * 1.55 - 0.55 * (1 - v) - 0.10 * (1 + ca * wx + sa * wz) / 2), giu = u * u, e = 3.7 * (0.25 + 0.75 * v) * (1 + 0.10 * sin(an * 7)), gx = wx * (4.4 + 0.5 * steso) + ca * e * (1 - 0.30 * abs(ca * wx + sa * wz)), gz = wz * (4.4 + 0.5 * steso) + sa * e * (1 - 0.30 * abs(ca * wx + sa * wz)), piega = 0.05 + 0.13 * (0.5 + 0.5 * sin(an * 9 + v * 6)) * (0.35 + 0.65 * sin(v * PI)) + (k === 1 ? 0.05 : 0), aria = 0.9 * sin(PI * u) * (1 - v * 0.4)
        x += (gx - x) * u; z += (gz - z) * u; y += (suolo(x, z) + piega + aria - y) * giu; if (u > 0.98) y = suolo(x, z) + piega
      }
      P[i] = x; P[i + 1] = y; P[i + 2] = z
    }
    this.p.needsUpdate = true; this.g.computeVertexNormals()
    const F = this.fp.array, b = 1.12 * (1 - steso) + 0.95 * steso; for (let s = 0; s < SPICCHI; s++) { const i = ((s * (SU + 1) + SU) * 3) * 3; F[s * 6] = P[i]; F[s * 6 + 1] = P[i + 1]; F[s * 6 + 2] = P[i + 2]; F[s * 6 + 3] = 0.3 * sign(P[i] || 1) * (1 - steso * 0.3); F[s * 6 + 4] = b; F[s * 6 + 5] = 0.2 * sign(P[i + 2] || 1) } this.fp.needsUpdate = true
    this.fermo = steso >= 1
  }
  togli() { this.g.dispose(); this.f.dispose(); this.funi.material.dispose(); this.m.removeFromParent(); this.funi.removeFromParent() }
}

// ───────── Quello che c'è dentro
/** festa: lampade di carta, un altoparlante a tromba e la marmotta da gonfiare, ancora piegata. */
export const dentroFesta = conCalma(() => { const P = [tondo(0.05, 0.19, 0.30, ARANCIO, [-0.30, 0.86, 0.12], [0.9, 0.4, 0], 20), scatola(0.20, 0.20, 0.20, OTTANIO, [-0.33, 0.72, -0.05])]; const Q = ['#e0502c', '#f0b92f', '#2f8f86', '#d9417a']; for (let i = 0; i < 7; i++) P.push(pezzo(new THREE.SphereGeometry(0.105, 14, 9), Q[i % 4], 0.45, 0, [0.02 + 0.19 * (i % 3) + 0.05 * (i > 3), 0.84 + 0.13 * Math.floor(i / 3), -0.24 + 0.2 * ((i * 2) % 3)], [0, 0, 0], [1, 0.8, 1])); P.push(palla(0.26, '#9a6a3c', [0.28, 0.70, 0.12], [1.1, 0.55, 0.9]), palla(0.07, '#f4efe4', [0.44, 0.80, 0.30], [1, 0.8, 0.7]), palla(0.035, SCURO, [0.36, 0.86, 0.33])); return mergeGeometries(P) })
/** indizio: una carta arrotolata e una freccia di legno su un bastone. */
export const dentroIndizio = conCalma(() => mergeGeometries([asta([0, 0, 0], [0, 1.75, 0], 0.035, LEGNO2), scatola(0.50, 0.36, 0.02, '#f3e7c8', [0, 1.50, 0.04], [0.05, 0, 0.04]), ...[0, 1, 2, 3].map((i) => scatola(0.36 - 0.07 * (i % 2), 0.016, 0.006, OTTANIO, [0, 1.60 - i * 0.055, 0.054], [0.05, 0, 0.04])), palla(0.03, '#d8402f', [0, 1.66, 0.05]), pezzo(new THREE.TorusGeometry(0.05, 0.012, 6, 16), ARANCIO, 0.2, 0, [0.12, 1.40, 0.056])]))
/** comica: una scatola dentro l'altra, e in fondo un campanaccio. */
export const scatolina = (i) => { const k = [0.74, 0.58, 0.43, 0.30, 0.18][i], C = ['#d8402f', '#f0b92f', '#2f8f86', '#d9417a', '#3f6fb5'][i]; return mergeGeometries([scatola(k, 0.02, k, C, [0, 0.01, 0]), ...[-1, 1].flatMap((l) => [scatola(k, k * 0.8, 0.016, C, [0, k * 0.4, l * k / 2]), scatola(0.016, k * 0.8, k, C, [l * k / 2, k * 0.4, 0]), scatola(k * 0.14, k * 0.8, 0.02, CREMA, [0, k * 0.4, l * (k / 2 + 0.002)]), scatola(k, 0.014, k * 0.5, C, [0, k * 0.8 + k * 0.12, l * k * 0.72], [l * -0.5, 0, 0])])]) }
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
