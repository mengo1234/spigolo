// Quanto una maglia è dentro un'altra: triangoli contro triangoli, non scatole. Lo usano sfuse-dentro.mjs e, nel gioco, sfuse.mjs.
const VERSI = Array.from({ length: 50 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 50, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r] }).concat([[0, 1, 0], [0, -1, 0]]), SCALINI = [0.001, 0.002, 0.003, 0.004, 0.006, 0.009, 0.013, 0.02, 0.03, 0.05, 0.08, 0.13]
export const scatolaDi = (T) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < T.length; i++) { const k = i % 3; if (T[i] < a[k]) a[k] = T[i]; if (T[i] > b[k]) b[k] = T[i] } return [...a, ...b] }
const soloIn = (T, B, g) => { const L = []; for (let i = 0; i < T.length; i += 9) { let via = false; for (let k = 0; k < 3 && !via; k++) via = Math.min(T[i + k], T[i + 3 + k], T[i + 6 + k]) > B[k + 3] + g || Math.max(T[i + k], T[i + 3 + k], T[i + 6 + k]) < B[k] - g; if (!via) for (let k = 0; k < 9; k++) L.push(T[i + k]) } return Float64Array.from(L) }
/** Il segmento buca il triangolo? */
function buca(T, o, ax, ay, az, bx, by, bz) {
  const e1x = T[o + 3] - T[o], e1y = T[o + 4] - T[o + 1], e1z = T[o + 5] - T[o + 2], e2x = T[o + 6] - T[o], e2y = T[o + 7] - T[o + 1], e2z = T[o + 8] - T[o + 2], dx = bx - ax, dy = by - ay, dz = bz - az, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz
  if (Math.abs(det) < 1e-14) return false; const f = 1 / det, sx = ax - T[o], sy = ay - T[o + 1], sz = az - T[o + 2], u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) return false; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) return false; const t = f * (e2x * qx + e2y * qy + e2z * qz); return t > 0 && t < 1
}
function siTagliano(A, B, d) {
  for (let i = 0; i < A.length; i += 9) { const a0 = Math.min(A[i], A[i + 3], A[i + 6]) + d[0], a1 = Math.max(A[i], A[i + 3], A[i + 6]) + d[0], b0 = Math.min(A[i + 1], A[i + 4], A[i + 7]) + d[1], b1 = Math.max(A[i + 1], A[i + 4], A[i + 7]) + d[1], c0 = Math.min(A[i + 2], A[i + 5], A[i + 8]) + d[2], c1 = Math.max(A[i + 2], A[i + 5], A[i + 8]) + d[2]
    for (let j = 0; j < B.length; j += 9) { if (Math.min(B[j], B[j + 3], B[j + 6]) > a1 || Math.max(B[j], B[j + 3], B[j + 6]) < a0 || Math.min(B[j + 1], B[j + 4], B[j + 7]) > b1 || Math.max(B[j + 1], B[j + 4], B[j + 7]) < b0 || Math.min(B[j + 2], B[j + 5], B[j + 8]) > c1 || Math.max(B[j + 2], B[j + 5], B[j + 8]) < c0) continue
      for (let k = 0; k < 3; k++) { const p = i + k * 3, q = i + (k + 1) % 3 * 3, r = j + k * 3, s = j + (k + 1) % 3 * 3; if (buca(B, j, A[p] + d[0], A[p + 1] + d[1], A[p + 2] + d[2], A[q] + d[0], A[q + 1] + d[1], A[q + 2] + d[2]) || buca(A, i, B[r] - d[0], B[r + 1] - d[1], B[r + 2] - d[2], B[s] - d[0], B[s + 1] - d[1], B[s + 2] - d[2])) return true } } }
  return false
}
/** Quanto A è dentro B, in metri. */
export function dentro(A, B, a = scatolaDi(A), b = scatolaDi(B)) {
  for (let k = 0; k < 3; k++) if (a[k] > b[k + 3] || b[k] > a[k + 3]) return 0; const P = soloIn(A, b, 0), Q = soloIn(B, a, 0); if (!P.length || !Q.length || !siTagliano(P, Q, [0, 0, 0])) return 0
  for (const g of SCALINI) { const P = soloIn(A, b, g), Q = soloIn(B, a, g); if (VERSI.some((v) => !siTagliano(P, Q, v.map((x) => x * g)))) return g } return 0.2
}
