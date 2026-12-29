// Il fianco aperto di un animale: lo strappo irregolare, il suo orlo con lo spessore vero (pelle, grasso, muscolo, lembi che pendono) appoggiato
// alla pelle di quella specie, e gli organi di carne.js messi più in dentro, in ombra e in parte coperti. Lo strappo è scritto una volta sola:
// lo stesso contorno taglia la pelle nello shader e dà la forma all'orlo.
import * as THREE from 'three'
import { forma } from './carne.js'

const ONDE = [[1, 0.10, 1], [2, 0.17, 2.3], [3, 0.12, 4.1], [5, 0.075, 1.7], [8, 0.05, 3.3], [13, 0.03, 5.9]] // quante volte nel giro, quanto, sfasamento
/** Quanto è lontano l'orlo nella direzione t (1 = il raggio della ferita). */
export const strappo = (t, seme) => { let l = 1; for (const [n, a, f] of ONDE) l += a * Math.sin(n * t + f * seme); return l }
export const STRAPPO_GLSL = `(1.${ONDE.map(([n, a, f]) => `+${a.toFixed(3)}*sin(${n.toFixed(1)}*t+${f.toFixed(1)}*b.w)`).join('')})`
const liscio = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }

const DENTRO = new Map()
/** Gli organi per gli animali: la forma di carne.js abbassata, più scura sotto l'orlo. Vuota finché non arriva. */
export function dentro(nome, piccolo) {
  const k = nome + piccolo; let g = DENTRO.get(k); if (g) return g; g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); DENTRO.set(k, g); const base = forma(nome)
  base.userData.pronta?.then(() => {
    if (!base.userData.piena) return DENTRO.delete(k); const P = base.attributes.position.array.slice(), K = base.attributes.tinta.array.slice(), stringe = piccolo ? 0.86 : 1.06, sotto = nome === 'ventre' ? 0.44 : 0.26
    for (let i = 0; i < P.length / 3; i++) { const r = Math.hypot(P[i * 3], P[i * 3 + 2]), y = P[i * 3 + 1]; P[i * 3] *= stringe; P[i * 3 + 2] *= stringe; P[i * 3 + 1] = y * 0.85 - sotto - 0.40 * liscio(0.70, 1.15, r); const buio = (1 - 0.72 * liscio(0.35, 1.0, r)) * (0.55 + 0.45 * liscio(-0.55, 0.05, y)); K[i * 4 + 3] = K[i * 4 + 3] * buio; for (let j = 0; j < 3; j++) K[i * 4 + j] *= 0.80 }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', base.attributes.normal); g.setAttribute('modo', base.attributes.modo); g.setAttribute('tinta', new THREE.BufferAttribute(K, 4, true)); g.setIndex(base.index); g.computeBoundingSphere()
  }); return g
}

/** Le quote della pelle vera attorno al centro c, nelle misure della ferita: solo il tronco, solo da quella parte. */
function pelle(F, c, X, su, Z, raggio) {
  const A = F.attributi, p = A.position.array, o = A.osso.array, w = A.peso.array, s = F.scala / 65535, [a, b, d] = F.da, L = []
  for (let i = 0; i < A.position.count; i++) {
    const x = p[i * 3] * s + a - c.x, y = p[i * 3 + 1] * s + b - c.y, z = p[i * 3 + 2] * s + d - c.z, n = (x * su.x + y * su.y) / raggio; if (n < -1.6 || n > 1) continue; const u = (x * X.x + y * X.y) / raggio, v = z / raggio; if (u * u + v * v > 4) continue
    let t = 0; for (let j = 0; j < 4; j++) if (o[i * 4 + j] < 3) t += w[i * 4 + j]; if (t > 128) L.push(u, n, v)
  }
  return (u, v) => { let S = 0, Q = 0; for (let i = 0; i < L.length; i += 3) { const q = (L[i] - u) ** 2 + (L[i + 2] - v) ** 2, k = 1 / (q * q + 1e-5); S += k; Q += k * L[i + 1] } return S ? Q / S : 0 }
}

const GIRI = 72
// dal bordo sotto la pelle fino al fondo: quanto del contorno, quanto sotto la pelle, quanto segue i lembi, colore, luce che ci arriva, bagnato
const FILE = [[1.34, 0.16, 0, [0.34, 0.05, 0.045], 0.25, 0.3], [1.08, 0.05, 0, [0.62, 0.36, 0.30], 0.6, 0.4], [1.0, 0.03, 0, [0.70, 0.42, 0.35], 0.85, 0.5], [0.965, 0.07, 0.1, [0.74, 0.50, 0.34], 0.85, 0.6], [0.93, 0.15, 0.55, [0.52, 0.13, 0.11], 0.75, 0.9], [0.90, 0.24, 1, [0.44, 0.06, 0.055], 0.55, 1], [0.97, 0.34, 0.55, [0.33, 0.03, 0.035], 0.30, 0.8], [1.10, 0.62, 0, [0.24, 0.02, 0.025], 0.14, 0.6], [1.02, 1.02, 0, [0.17, 0.01, 0.015], 0.08, 0.4], [0, 1.2, 0, [0.12, 0.008, 0.01], 0.05, 0.3]]
/** L'orlo: un anello strappato con lo spessore, i lembi che pendono dentro, un velo sopra gli organi e il fondo chiuso (da nessuna parte si vede fuori). Sposta c sulla pelle vera. */
export function orlo(F, c, X, su, Z, raggio, seme, piccolo) {
  { const q = pelle(F, c, X, su, Z, raggio)(0, 0); c.addScaledVector(su, q * raggio) } const alta = pelle(F, c, X, su, Z, raggio), P = [], T = [], M = [], I = [], sin = Math.sin
  const lembo = (t) => Math.max(0, 0.55 * sin(2 * t + seme) + 0.45 * sin(5 * t + 1.7 * seme) + 0.30 * sin(9 * t + 3.1 * seme)) ** 1.6 * (piccolo ? 0.62 : 0.46), metti = (x, y, z, col, luce, umido, molle) => { P.push(x, y, z); T.push(...col.map((v) => Math.round(255 * v)), Math.round(255 * luce)); M.push(Math.round(255 * umido), Math.round(255 * molle), 0, 0) }
  FILE.forEach(([r, giu, segue, col, luce, umido], k) => { for (let i = 0; i <= GIRI; i++) { const t = (i % GIRI) / GIRI * 6.283185307, l = lembo(t) * segue, R = Math.max(0, strappo(t, seme) * (r - l) * (1 + (k > 2 && k < 8 ? 0.035 * sin(23 * t + k * 2 + seme) : 0))), x = R * Math.cos(t), z = R * sin(t), bordo = k > 7 ? 0 : alta(x, z), macchia = 0.86 + 0.14 * sin(17 * t + 5 * k + seme); metti(x, bordo - giu - l * 0.42, z, col.map((v) => v * macchia), luce, umido, l * 0.5) } })
  for (let k = 0; k < FILE.length - 1; k++) for (let i = 0; i < GIRI; i++) { const a = k * (GIRI + 1) + i, b = a + GIRI + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  // il velo di grasso che copre una parte degli organi, col margine sfrangiato
  const N = 18, H = 7, da = P.length / 3, a0 = seme * 1.3, apre = piccolo ? 1.15 : 0.85; for (let j = 0; j <= H; j++) for (let i = 0; i <= N; i++) { const t = a0 + (i / N * 2 - 1) * apre * (1 - 0.25 * j / H), v = j / H, corta = 0.62 + 0.20 * sin(3.1 * i + seme) * v + 0.14 * sin(1.3 * i + 2 * seme) * v, R = strappo(t, seme) * (1.03 - v * corta), x = R * Math.cos(t), z = R * sin(t), piega = 0.045 * sin(i * 1.4 + j * 0.9 + seme); metti(x, alta(x, z) * (1 - v) - 0.27 - 0.13 * v + piega, z, [0.60 - 0.12 * v, 0.27 - 0.10 * v, 0.20 - 0.07 * v], 0.30 + 0.35 * v, 0.95, 0.12 * v) }
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const a = da + j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal.array; for (let k = 0; k < FILE.length; k++) for (let j = 0, a = k * (GIRI + 1) * 3, b = a + GIRI * 3; j < 3; j++) n[a + j] = n[b + j] = (n[a + j] + n[b + j]) / 2
  g.setAttribute('tinta', new THREE.Uint8BufferAttribute(T, 4, true)); g.setAttribute('modo', new THREE.Uint8BufferAttribute(M, 4, true)); return g
}
