// La pelle vera di una testa, o la lana di un berretto, vista dal centro della testa: quanto è lontana in ogni direzione.
// Coordinate di src/caschi.js: origine al centro della testa, il viso guarda −z, metri. Serve a far poggiare le mascherine su chi le porta.
import { TESTE, NA, NY, Y0, DY } from './pelle-teste.js'
const PI2 = Math.PI * 2, lim = (x, a, b) => Math.min(b, Math.max(a, x)), crude = new Map()
/** La pelle della testa 'tu' o 'maestro' a riposo attorno agli occhi: (angolo, quota) → metri. */
export function pelleTesta(nome = 'tu') {
  let f = crude.get(nome); if (f) return f; const b = Uint8Array.from(atob(TESTE[nome]), (c) => c.charCodeAt(0)), q = new Uint16Array(b.buffer)
  f = (a, y) => { const u = lim(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 90 / Math.PI, 0, NA - 1.001), v = lim((y - Y0) / DY, 0, NY - 1.001), i = u | 0, j = v | 0, p = u - i, w = v - j, k = i * NY + j; return ((q[k] * (1 - w) + q[k + 1] * w) * (1 - p) + (q[k + NY] * (1 - w) + q[k + NY + 1] * w) * p) / 4e5 }
  crude.set(nome, f); return f
}
/** Da punti e triangoli a una tavola di raggi. modo 'giro': raggio orizzontale per (angolo, quota y); 'palla': raggio dal centro per (angolo, radianti dalla cima).
 *  punti: Float32Array xyz; indici: triangoli; [v0, v1]: la fascia che interessa. Dove non c'è niente resta 0. */
export function pelle(punti, indici, { modo = 'giro', na = 240, nv = 110, v0 = -0.13, v1 = 0.09 } = {}) {
  const R = new Float32Array((na + 1) * (nv + 1)), n = indici.length, palla = modo === 'palla', da = PI2 / na, dv = (v1 - v0) / nv
  const angolo = (i) => Math.atan2(punti[i * 3], -punti[i * 3 + 2]), quota = (i) => palla ? Math.atan2(Math.hypot(punti[i * 3], punti[i * 3 + 2]), punti[i * 3 + 1]) : punti[i * 3 + 1]
  for (let t = 0; t < n; t += 3) {
    const a = indici[t], b = indici[t + 1], c = indici[t + 2], qa = quota(a), qb = quota(b), qc = quota(c), lo = Math.min(qa, qb, qc) - dv, hi = Math.max(qa, qb, qc) + dv; if (hi < v0 || lo > v1) continue
    let ga = angolo(a), gb = angolo(b), gc = angolo(c); for (; gb - ga > Math.PI;) gb -= PI2; for (; ga - gb > Math.PI;) gb += PI2; for (; gc - ga > Math.PI;) gc -= PI2; for (; ga - gc > Math.PI;) gc += PI2
    let g0 = Math.min(ga, gb, gc), g1 = Math.max(ga, gb, gc); if (palla && lo < 0.12) { g0 = -Math.PI; g1 = Math.PI }
    const ax = punti[a * 3], ay = punti[a * 3 + 1], az = punti[a * 3 + 2], ex = punti[b * 3] - ax, ey = punti[b * 3 + 1] - ay, ez = punti[b * 3 + 2] - az, fx = punti[c * 3] - ax, fy = punti[c * 3 + 1] - ay, fz = punti[c * 3 + 2] - az
    const j0 = Math.max(0, Math.ceil((lo - v0) / dv)), j1 = Math.min(nv, Math.floor((hi - v0) / dv)), i0 = Math.floor(g0 / da), i1 = Math.ceil(g1 / da)
    for (let i = i0; i <= i1; i++) {
      const g = i * da, sg = Math.sin(g), cg = -Math.cos(g), k = ((i % na) + na) % na
      for (let j = j0; j <= j1; j++) {
        const v = v0 + j * dv, dx = palla ? sg * Math.sin(v) : sg, dy = palla ? Math.cos(v) : 0, dz = palla ? cg * Math.sin(v) : cg, oy = palla ? 0 : v
        const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-14) continue
        const sx = -ax, sy = oy - ay, sz = -az, u = (sx * px + sy * py + sz * pz) / det; if (u < -1e-4 || u > 1.0001) continue
        const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, w = (dx * qx + dy * qy + dz * qz) / det; if (w < -1e-4 || u + w > 1.0001) continue
        const r = (fx * qx + fy * qy + fz * qz) / det, o = k * (nv + 1) + j; if (r > R[o]) R[o] = r
      }
    }
  }
  R.copyWithin(na * (nv + 1), 0, nv + 1)
  const leggi = (a, v) => { const x = ((a / PI2 % 1) + 1) % 1 * na, y = Math.min(nv, Math.max(0, (v - v0) / dv)), i = Math.min(na - 1, Math.floor(x)), j = Math.min(nv - 1, Math.floor(y)), p = x - i, q = y - j, k = i * (nv + 1) + j, h = k + nv + 1; return (R[k] * (1 - q) + R[k + 1] * q) * (1 - p) + (R[h] * (1 - q) + R[h + 1] * q) * p }
  return Object.assign(leggi, { R, na, nv, v0, v1, dv })
}
