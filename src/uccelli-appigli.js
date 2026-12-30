// Dove si posa un uccello su un albero: i rami veri del bosco (geometry.userData.palchi, src/alberi.js), portati nel mondo con gli stessi conti
// dello shader, e la cima. E quanto è larga la chioma, così nessuno ci vola dentro.
import { profilo } from './bosco-specie.js'
import { nudo, potato } from './boschetto.js'
const TASS = 160, G2 = Math.PI * 2, LARGA = [0.205, 0.152, 0.262, 0.20, 0.27, 0.36], CIMA = [0.968, 0.968, 0.968, 0.955, 0.935], RAGGIO = [0.0030, 0.0030, 0.0030, 0.0038, 0.0118]
const fr = (n) => (n - Math.floor(n)) * G2

/** Gli alberi grandi entro r metri: { x, y, z, h, giro, tipo, n } (n: quanto è spoglio in basso). Solo i tasselli già seminati: non fa aspettare nessuno. */
export function alberiVicini(M, x, z, r, fuori = []) {
  const B = M.boschi; fuori.length = 0; if (!B?.foreste) return fuori
  for (let j = Math.max(0, Math.floor((z - r - M.min[1]) / TASS)); j <= Math.min(M.nz - 1, Math.floor((z + r - M.min[1]) / TASS)); j++) for (let i = Math.max(0, Math.floor((x - r - M.min[0]) / TASS)); i <= Math.min(M.nx - 1, Math.floor((x + r - M.min[0]) / TASS)); i++) {
    const f = B.foreste.get(j * 100 + i), P = B.piante.get(j * 100 + i); if (!f || !P) continue
    for (let k = 0, t = 0; k < f.length; k += 5, t += 4) if (Math.abs(f[k] - x) < r && Math.abs(f[k + 2] - z) < r && Math.hypot(f[k] - x, f[k + 2] - z) < r) fuori.push({ x: f[k], y: f[k + 1], z: f[k + 2], h: f[k + 3], giro: f[k + 4], tipo: P.tipi[t], n: nudo(P.tipi[t + 2]) })
  }
  return fuori
}
/** Da un punto dello stampo (1 = tutto l'albero) al mondo: la sagoma è quella di quest'albero. */
function porta(M, A, p, su) {
  const a = A.a ??= [fr(Math.sin(A.x * 0.129898 + A.z * 0.78233) * 437.585), fr(Math.sin(A.x * 0.39346 + A.z * 0.11135) * 437.585), fr(Math.sin(A.x * 0.73156 + A.z * 0.52235) * 437.585)], largo = A.largo ??= A.h * M.boschi.stazza(A.tipo, A.x, A.z), y = p[1]
  const m = A.h > 5 ? 1 + profilo(y, a[0]) + 0.07 * Math.sin(y * 13 + a[1]) : 1, w = A.h > 5 ? 0.045 * y * y : 0, px = p[0] * m + Math.cos(a[1]) * w, pz = p[2] * m + Math.sin(a[1]) * w, py = y + (A.h > 5 ? y * 0.055 * Math.sin(y * 6 + a[2]) : 0), c = Math.cos(A.giro), s = Math.sin(A.giro)
  su[0] = A.x + (px * c + pz * s) * largo; su[1] = A.y + py * A.h; su[2] = A.z + (-px * s + pz * c) * largo; return su
}
/** La cima: lì sta il corvo, a guardare. */
export function cima(M, A) { if (A.tipo > 4) return null; const p = porta(M, A, [0, CIMA[A.tipo], 0], [0, 0, 0]); return { x: p[0], y: p[1], z: p[2], verso: 0, raggio: 0.012 * A.h / 20, cima: true, A } }
/** Un ramo scelto con `r()` fra da e a metri da terra: il punto d'appoggio, il verso del ramo, quanto è grosso lì. */
export function ramo(M, A, r, da = 2, a = 14, u0 = 0.55, u1 = 0.9) {
  const P = M.boschi.modelli?.[A.tipo]?.geometry.userData.palchi; if (!P?.length || A.tipo > 4) return null
  for (let k = 0; k < 14; k++) {
    const q = P[Math.floor(r() * P.length)]; if (!q?.P || q.y * A.h < da || q.y * A.h > a || potato(q.y * A.h, q.a, A.n)) continue
    const u = u0 + (u1 - u0) * r(), g = porta(M, A, q.P(u), [0, 0, 0]), v = porta(M, A, q.P(u - 0.06), [0, 0, 0]), dx = g[0] - v[0], dz = g[2] - v[2], pende = (g[1] - v[1]) / (Math.hypot(dx, dz) || 1); if (Math.abs(pende) > 0.75) continue // troppo ripido per starci
    const raggio = RAGGIO[A.tipo] * (1.15 - 0.7 * (q.t ?? 0.4)) * (1 - 0.84 * u) * A.h, neve = A.tipo === 3 ? 0 : (0.0055 + q.L * 0.068) * 0.42 * A.h // gli aghi e la neve pressata sotto le dita
    return { x: g[0], y: g[1] + raggio + neve, z: g[2], verso: Math.atan2(dx, dz), raggio: Math.max(0.002, raggio), A }
  }
  return null
}
const FUSTO = [0.017, 0.017, 0.017, 0.0155, 0.03]
/** Sulla corteccia, a t dell'altezza e dalla parte `lato` (radianti nel mondo): il punto vero del fusto; `verso` guarda il legno. */
export function tronco(M, A, t, lato) {
  if (A.tipo > 4) return null; const a = lato - A.giro, r = FUSTO[A.tipo] * (t < 0.485 ? 1.02 - 0.47 * (t - 0.045) / 0.44 : 0.55 * Math.max(0, 1 - (t - 0.485) / 0.485)), p = porta(M, A, [Math.sin(a) * r, t, Math.cos(a) * r], [0, 0, 0]), c = porta(M, A, [0, t, 0], [0, 0, 0])
  return { x: p[0], y: p[1], z: p[2], verso: Math.atan2(c[0] - p[0], c[2] - p[2]), raggio: Math.hypot(c[0] - p[0], c[2] - p[2]), tronco: true, t, lato, A }
}
/** Quanto si entra nella chioma in (x, y, z): 0 fuori, 1 sul tronco. */
export function dentro(M, A, x, y, z) { const t = (y - A.y) / A.h; if (t < 0.02 || t > 1.02) return 0; const largo = A.largo ??= A.h * M.boschi.stazza(A.tipo, A.x, A.z), d = Math.hypot(x - A.x, z - A.z), R = Math.max(0.25, LARGA[A.tipo] * Math.pow(Math.max(0, 1 - t), 0.8) * largo * (t < 0.12 ? 0.3 : 1)); return d < R ? 1 - d / R : 0 }
