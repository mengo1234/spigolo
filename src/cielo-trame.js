// Le nuvole, disegnate da noi all'avvio in un'immagine che si ripete senza cuciture: R cumuli (batuffoli su batuffoli), G masse grandi,
// B fibre dei cirri, A sfilacciature. Due letture girate e ingrandite in modo diverso (src/luce.js) non tornano mai uguali.
import * as THREE from 'three'
import { nitida } from './aspetto.js'

const caso = (i, j, s) => { const n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
/** Rumore morbido a pendenze: senza i «quadretti» di quello a valori. */
function pendenze(P, s) {
  const g = new Float32Array(P * P * 2); for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) { const a = caso(i, j, s) * 6.2832; g[(j * P + i) * 2] = Math.cos(a); g[(j * P + i) * 2 + 1] = Math.sin(a) }
  return (u, v) => { const x = (u - Math.floor(u)) * P, y = (v - Math.floor(v)) * P, i = x | 0, j = y | 0, a = x - i, b = y - j, s1 = a * a * a * (a * (a * 6 - 15) + 10), t1 = b * b * b * (b * (b * 6 - 15) + 10)
    const G = (I, J, dx, dy) => { const k = ((J % P) * P + (I % P)) * 2; return g[k] * dx + g[k + 1] * dy }
    return 0.5 + 0.72 * ((G(i, j, a, b) * (1 - s1) + G(i + 1, j, a - 1, b) * s1) * (1 - t1) + (G(i, j + 1, a, b - 1) * (1 - s1) + G(i + 1, j + 1, a - 1, b - 1) * s1) * t1) }
}
/** Celle: 1 al centro di ogni batuffolo, 0 fra l'uno e l'altro. */
function celle(P, s) {
  const c = Array.from({ length: P * P }, (_, k) => [caso(k % P, (k / P) | 0, s), caso(k % P, (k / P) | 0, s + 5)])
  return (u, v) => { const x = (u - Math.floor(u)) * P, y = (v - Math.floor(v)) * P, i = x | 0, j = y | 0; let m = 9; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = c[((j + b + P) % P) * P + (i + a + P) % P], dx = i + a + q[0] - x, dy = j + b + q[1] - y; m = Math.min(m, dx * dx + dy * dy) } return 1 - Math.min(1, Math.sqrt(m)) }
}
const somma = (fai, P, s, giri, cala = 0.5) => { const R = Array.from({ length: giri }, (_, k) => fai(P << k, s + k * 17)); return (u, v) => { let t = 0, a = 1, n = 0; for (const r of R) { t += a * r(u, v); n += a; a *= cala } return t / n } }
let pronta = null
export function tramaCielo(L = 512) {
  if (pronta) return pronta
  const massa = somma(pendenze, 4, 3, 4), batuffoli = somma(celle, 9, 11, 3, 0.55), grandi = somma(pendenze, 3, 41, 5), sfila = somma(celle, 14, 71, 3, 0.6), sfila2 = somma(pendenze, 12, 91, 4), pie1 = somma(pendenze, 3, 131, 3), pie2 = somma(pendenze, 3, 151, 3), fibre = somma(pendenze, 4, 171, 2)
  const f = [0, 1, 2].map((k) => pendenze(8 << k, 201 + k)), d = new Float32Array(L * L * 4), min = [9, 9, 9, 9], max = [-9, -9, -9, -9]
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const u = i / L, v = j / L, a = (pie1(u, v) - 0.5) * 0.30, b = (pie2(u, v) - 0.5) * 0.30, k = (j * L + i) * 4
    // le fibre: lo stesso rumore letto stirato lungo un verso che curva piano
    const fu = u + a * 0.16, fv = v + b * 0.16, fibra = f[0](fu, fv * 2) * 0.42 + f[1](fu, fv * 3) * 0.33 + f[2](fu, fv * 3) * 0.25
    const q = [massa(u + a * 0.3, v + b * 0.3) * 0.62 + batuffoli(u + a * 0.2, v + b * 0.2) * 0.38, grandi(u + b * 0.3, v + a * 0.3) * 0.8 + batuffoli(v + 0.3, u + 0.1) * 0.2, fibra * 0.72 + fibre(u, v) * 0.28, sfila(u + a * 0.15, v + b * 0.15) * 0.62 + sfila2(u, v) * 0.38]
    for (let c = 0; c < 4; c++) { d[k + c] = q[c]; if (q[c] < min[c]) min[c] = q[c]; if (q[c] > max[c]) max[c] = q[c] }
  }
  const o = new Uint8Array(L * L * 4); for (let k = 0; k < o.length; k++) o[k] = 255 * (d[k] - min[k % 4]) / (max[k % 4] - min[k % 4])
  const t = new THREE.DataTexture(o, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; nitida(t); t.needsUpdate = true
  return (pronta = t)
}
