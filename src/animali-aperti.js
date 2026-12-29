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
  const k = nome + piccolo; let g = DENTRO.get(k); if (g) return g; g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); DENTRO.set(k, g); const base = forma(nome), fa = () => {
    if (!base.userData.piena) return DENTRO.delete(k); const P = base.attributes.position.array.slice(), K = base.attributes.tinta.array.slice(), stringe = piccolo ? 0.86 : 1.06, sotto = nome === 'ventre' ? 0.44 : 0.26
    for (let i = 0; i < P.length / 3; i++) { const r = Math.hypot(P[i * 3], P[i * 3 + 2]), y = P[i * 3 + 1]; P[i * 3] *= stringe; P[i * 3 + 2] *= stringe; P[i * 3 + 1] = y * 0.85 - sotto - 0.40 * liscio(0.70, 1.15, r); const buio = (1 - 0.72 * liscio(0.35, 1.0, r)) * (0.55 + 0.45 * liscio(-0.55, 0.05, y)); K[i * 4 + 3] = K[i * 4 + 3] * buio; for (let j = 0; j < 3; j++) K[i * 4 + j] *= 0.80 }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', base.attributes.normal); g.setAttribute('modo', base.attributes.modo); g.setAttribute('tinta', new THREE.BufferAttribute(K, 4, true)); g.setIndex(base.index); g.computeBoundingSphere()
  }; if (base.userData.piena) fa(); else base.userData.pronta?.then(fa); return g
}

/** La pelle vera attorno al centro c, nelle misure della ferita: solo il tronco, solo da quella parte. Torna una funzione che riempie E con la quota e i pesi delle quattro ossa (`.ossa`) che lì contano di più. */
function pelle(F, c, X, su, Z, raggio) {
  const A = F.attributi, p = A.position.array, o = A.osso.array, w = A.peso.array, s = F.scala / 65535, [a, b, d] = F.da, L = [], conta = new Float32Array(64)
  for (let i = 0; i < A.position.count; i++) {
    const x = p[i * 3] * s + a - c.x, y = p[i * 3 + 1] * s + b - c.y, z = p[i * 3 + 2] * s + d - c.z, n = (x * su.x + y * su.y) / raggio; if (n < -1.6 || n > 1) continue; const u = (x * X.x + y * X.y) / raggio, v = z / raggio; if (u * u + v * v > 4) continue
    let t = 0; for (let j = 0; j < 4; j++) if (o[i * 4 + j] < 3) t += w[i * 4 + j]; if (t > 128) { L.push(u, n, v, i); for (let j = 0; j < 4; j++) conta[o[i * 4 + j]] += w[i * 4 + j] }
  }
  const ossa = [...conta.keys()].sort((x, y) => conta[y] - conta[x]).slice(0, 4), G = new Float32Array(L.length); for (let i = 0; i < L.length; i += 4) for (let j = 0; j < 4; j++) { const k = ossa.indexOf(o[L[i + 3] * 4 + j]); if (k >= 0) G[i + k] += w[L[i + 3] * 4 + j] / 255 }
  const E = new Float32Array(5), f = (u, v) => {
    E.fill(0); let S = 0; for (let i = 0; i < L.length; i += 4) { const x = L[i] - u, y = L[i + 2] - v, q = x * x + y * y, k = 1 / (q * q + 1e-5); S += k; E[0] += k * L[i + 1]; E[1] += k * G[i]; E[2] += k * G[i + 1]; E[3] += k * G[i + 2]; E[4] += k * G[i + 3] }
    if (S) E[0] /= S; const p = E[1] + E[2] + E[3] + E[4]; if (p > 0) for (let j = 1; j < 5; j++) E[j] /= p; else E[1] = 1; return E
  }; f.ossa = ossa; return f
}

const GIRI = 72
// dal bordo sotto la pelle fino al fondo: quanto del contorno, quanto sotto la pelle, quanto segue i lembi, colore, luce che ci arriva, bagnato
const FILE = [[1.34, 0.16, 0, [0.34, 0.05, 0.045], 0.25, 0.3], [1.08, 0.05, 0, [0.62, 0.36, 0.30], 0.6, 0.4], [1.0, 0.03, 0, [0.70, 0.42, 0.35], 0.85, 0.5], [0.965, 0.07, 0.1, [0.74, 0.50, 0.34], 0.85, 0.6], [0.93, 0.15, 0.55, [0.52, 0.13, 0.11], 0.75, 0.9], [0.90, 0.24, 1, [0.44, 0.06, 0.055], 0.55, 1], [0.97, 0.34, 0.55, [0.33, 0.03, 0.035], 0.30, 0.8], [1.10, 0.62, 0, [0.24, 0.02, 0.025], 0.14, 0.6], [1.02, 1.02, 0, [0.17, 0.01, 0.015], 0.08, 0.4], [0, 1.2, 0, [0.12, 0.008, 0.01], 0.05, 0.3]]
/** L'orlo: un anello strappato con lo spessore, i lembi che pendono dentro, un velo sopra gli organi e il fondo chiuso (da nessuna parte si vede fuori). Sposta c sulla pelle vera. */
export function orlo(F, c, X, su, Z, raggio, seme, piccolo) {
  { const q = pelle(F, c, X, su, Z, raggio)(0, 0)[0]; c.addScaledVector(su, q * raggio) } const alta = pelle(F, c, X, su, Z, raggio), P = [], T = [], M = [], I = [], sin = Math.sin
  const lembo = (t) => Math.max(0, 0.55 * sin(2 * t + seme) + 0.45 * sin(5 * t + 1.7 * seme) + 0.30 * sin(9 * t + 3.1 * seme)) ** 1.6 * (piccolo ? 0.62 : 0.46), W = [], metti = (x, y, z, col, luce, umido, molle, e) => { P.push(x, y, z); W.push(e[1], e[2], e[3], e[4]); T.push(...col.map((v) => Math.round(255 * v)), Math.round(255 * luce)); M.push(Math.round(255 * umido), Math.round(255 * molle), 0, 0) }
  FILE.forEach(([r, giu, segue, col, luce, umido], k) => { for (let i = 0; i <= GIRI; i++) { const t = (i % GIRI) / GIRI * 6.283185307, l = lembo(t) * segue, R = Math.max(0, strappo(t, seme) * (r - l) * (1 + (k > 2 && k < 8 ? 0.035 * sin(23 * t + k * 2 + seme) : 0))), x = R * Math.cos(t), z = R * sin(t), e = alta(x, z), bordo = k > 7 ? 0 : e[0], macchia = 0.86 + 0.14 * sin(17 * t + 5 * k + seme); metti(x, bordo - giu - l * 0.42, z, col.map((v) => v * macchia), luce, umido, l * 0.5, e) } })
  for (let k = 0; k < FILE.length - 1; k++) for (let i = 0; i < GIRI; i++) { const a = k * (GIRI + 1) + i, b = a + GIRI + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  // il velo di grasso che copre una parte degli organi, col margine sfrangiato
  const N = 18, H = 7, da = P.length / 3, a0 = seme * 1.3, apre = piccolo ? 1.15 : 0.85; for (let j = 0; j <= H; j++) for (let i = 0; i <= N; i++) { const t = a0 + (i / N * 2 - 1) * apre * (1 - 0.25 * j / H), v = j / H, corta = 0.62 + 0.20 * sin(3.1 * i + seme) * v + 0.14 * sin(1.3 * i + 2 * seme) * v, R = strappo(t, seme) * (1.03 - v * corta), x = R * Math.cos(t), z = R * sin(t), piega = 0.045 * sin(i * 1.4 + j * 0.9 + seme), e = alta(x, z); metti(x, e[0] * (1 - v) - 0.27 - 0.13 * v + piega, z, [0.60 - 0.12 * v, 0.27 - 0.10 * v, 0.20 - 0.07 * v], 0.30 + 0.35 * v, 0.95, 0.12 * v, e) }
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const a = da + j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal.array; for (let k = 0; k < FILE.length; k++) for (let j = 0, a = k * (GIRI + 1) * 3, b = a + GIRI * 3; j < 3; j++) n[a + j] = n[b + j] = (n[a + j] + n[b + j]) / 2
  g.setAttribute('tinta', new THREE.Uint8BufferAttribute(T, 4, true)); g.setAttribute('modo', new THREE.Uint8BufferAttribute(M, 4, true))
  g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage); g.userData.segue = { P: Float32Array.from(P), N: g.attributes.normal.array.slice(), W: Float32Array.from(W), ossa: alta.ossa, centro: Array.from(alta(0, 0)).slice(1), prima: new Float32Array(48) }; return g
}

const B = [0, 1, 2, 3].map(() => new THREE.Matrix4()), INV = new THREE.Matrix4(), OSSO = new THREE.Matrix4(), diOsso = (M, i, o) => { const a = i * 12; return o.set(M[a], M[a + 1], M[a + 2], M[a + 3], M[a + 4], M[a + 5], M[a + 6], M[a + 7], M[a + 8], M[a + 9], M[a + 10], M[a + 11], 0, 0, 0, 1) }
/** L'orlo si piega con la pelle: M sono le ossa scritte da corpo.scrivi, riposo il posto della ferita nel corpo fermo. Lascia in `m` dove sta il centro. */
export function piega(g, M, riposo, m) {
  const { P, N, W, ossa, centro, prima } = g.userData.segue, e = m.elements; e.fill(0); for (let j = 0; j < 4; j++) { const o = diOsso(M, ossa[j], OSSO).elements; for (let i = 0; i < 16; i++) e[i] += o[i] * centro[j] } e[15] = 1; m.multiply(riposo)
  INV.copy(m).invert(); let mosso = 0; for (let j = 0; j < 4; j++) { diOsso(M, ossa[j], B[j]).premultiply(INV).multiply(riposo); const o = B[j].elements; for (let c = 0, i = 0; c < 4; c++) for (let r = 0; r < 3; r++, i++) { const q = o[c * 4 + r]; mosso = Math.max(mosso, Math.abs(q - prima[j * 12 + i])) } }
  if (mosso < 0.002) return; for (let j = 0; j < 4; j++) for (let c = 0, i = 0; c < 4; c++) for (let r = 0; r < 3; r++, i++) prima[j * 12 + i] = B[j].elements[c * 4 + r]
  const p = g.attributes.position.array, n = g.attributes.normal.array, q = prima; for (let i = 0, k = 0; i < P.length; i += 3, k += 4) {
    const x = P[i], y = P[i + 1], z = P[i + 2], a = N[i], b = N[i + 1], c = N[i + 2]; let X = 0, Y = 0, Z = 0, A = 0, D = 0, C = 0
    for (let j = 0; j < 4; j++) { const w = W[k + j]; if (w < 0.004) continue; const o = j * 12; X += w * (q[o] * x + q[o + 3] * y + q[o + 6] * z + q[o + 9]); Y += w * (q[o + 1] * x + q[o + 4] * y + q[o + 7] * z + q[o + 10]); Z += w * (q[o + 2] * x + q[o + 5] * y + q[o + 8] * z + q[o + 11]); A += w * (q[o] * a + q[o + 3] * b + q[o + 6] * c); D += w * (q[o + 1] * a + q[o + 4] * b + q[o + 7] * c); C += w * (q[o + 2] * a + q[o + 5] * b + q[o + 8] * c) }
    p[i] = X; p[i + 1] = Y; p[i + 2] = Z; n[i] = A; n[i + 1] = D; n[i + 2] = C
  } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
}
