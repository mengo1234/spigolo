/** Il punto del triangolo a b c (posizioni in P) più vicino a p (Ericson): o il punto, w i tre pesi. */
export function vicino(p, P, a, b, c, o, w = [0, 0, 0]) {
  const bx = P[b] - P[a], by = P[b + 1] - P[a + 1], bz = P[b + 2] - P[a + 2], cx = P[c] - P[a], cy = P[c + 1] - P[a + 1], cz = P[c + 2] - P[a + 2], ax = p[0] - P[a], ay = p[1] - P[a + 1], az = p[2] - P[a + 2]
  const metti = (v, u) => { w[0] = 1 - v - u; w[1] = v; w[2] = u; o[0] = P[a] + bx * v + cx * u; o[1] = P[a + 1] + by * v + cy * u; o[2] = P[a + 2] + bz * v + cz * u }
  const d1 = bx * ax + by * ay + bz * az, d2 = cx * ax + cy * ay + cz * az; if (d1 <= 0 && d2 <= 0) return metti(0, 0)
  const ex = p[0] - P[b], ey = p[1] - P[b + 1], ez = p[2] - P[b + 2], d3 = bx * ex + by * ey + bz * ez, d4 = cx * ex + cy * ey + cz * ez; if (d3 >= 0 && d4 <= d3) return metti(1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return metti(d1 / (d1 - d3), 0)
  const fx = p[0] - P[c], fy = p[1] - P[c + 1], fz = p[2] - P[c + 2], d5 = bx * fx + by * fy + bz * fz, d6 = cx * fx + cy * fy + cz * fz; if (d6 >= 0 && d5 <= d6) return metti(0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return metti(0, d2 / (d2 - d6))
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const u = (d4 - d3) / (d4 - d3 + d5 - d6); return metti(1 - u, u) } const q = 1 / (va + vb + vc); metti(vb * q, vc * q)
}
