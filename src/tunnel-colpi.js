// Il ghiaccio dei tunnel per chi spara e per chi guarda: dove batte un colpo, e che cosa da fuori non si può vedere.
const { abs, min, max, hypot } = Math, Q = {}
/** I triangoli a mazzetti di 48 vicini fra loro, ognuno con la sua scatola: un colpo ne guarda pochi. */
export function mazzetti(h) {
  if (h.userData.mazzi) return h.userData.mazzi; const P = h.attributes.position.array, I = h.index.array, n = Math.ceil(I.length / 144), D = new Float32Array(n * 6)
  for (let k = 0; k < n; k++) { let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9; for (let i = k * 144; i < min(I.length, k * 144 + 144); i++) { const q = I[i] * 3, x = P[q], y = P[q + 1], z = P[q + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z } D.set([a - 1e-3, b - 1e-3, c - 1e-3, d + 1e-3, e + 1e-3, f + 1e-3], k * 6) }
  return h.userData.mazzi = D
}
/** Quando la retta entra in una scatola di numeri, o -1. */
function entra(D, k, o, ix, iy, iz, t) {
  const a = (D[k] - o.x) * ix, b = (D[k + 3] - o.x) * ix, c = (D[k + 1] - o.y) * iy, d = (D[k + 4] - o.y) * iy, e = (D[k + 2] - o.z) * iz, f = (D[k + 5] - o.z) * iz
  const da = max(0, min(a, b), min(c, d), min(e, f)), fino = min(t, max(a, b), max(c, d), max(e, f)); return da <= fino ? da : -1
}
/** Il primo triangolo di una maglia sulla retta (o, v), entro t. Le facce contano da tutte e due le parti. */
function maglia(h, o, v, t, meglio) {
  const P = h.attributes.position.array, I = h.index.array, D0 = mazzetti(h), inv = (q) => 1 / (abs(q) < 1e-9 ? 1e-9 : q), ix = inv(v.x), iy = inv(v.y), iz = inv(v.z)
  for (let k = 0; k < D0.length / 6; k++) { if (entra(D0, k * 6, o, ix, iy, iz, meglio ? min(t, meglio.t) : t) < 0) continue; for (let i = k * 144, fine = min(I.length, i + 144); i < fine; i += 3) {
    const A = I[i] * 3, B = I[i + 1] * 3, C = I[i + 2] * 3, x0 = P[A], y0 = P[A + 1], z0 = P[A + 2], ax = P[B] - x0, ay = P[B + 1] - y0, az = P[B + 2] - z0, bx = P[C] - x0, by = P[C + 1] - y0, bz = P[C + 2] - z0
    const px = v.y * bz - v.z * by, py = v.z * bx - v.x * bz, pz = v.x * by - v.y * bx, D = ax * px + ay * py + az * pz; if (abs(D) < 1e-10) continue
    const sx = o.x - x0, sy = o.y - y0, sz = o.z - z0, u = (sx * px + sy * py + sz * pz) / D; if (u < 0 || u > 1) continue
    const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, w = (v.x * qx + v.y * qy + v.z * qz) / D; if (w < 0 || u + w > 1) continue
    const q = (bx * qx + by * qy + bz * qz) / D; if (q <= 0.02 || q >= t || meglio && q >= meglio.t) continue
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const m = hypot(nx, ny, nz) * (nx * v.x + ny * v.y + nz * v.z > 0 ? -1 : 1) || 1; meglio = { t: q, n: { x: nx / m, y: ny / m, z: nz / m } }
  } } return meglio
}
/** Che cosa ferma un colpo in un tunnel, contro le forme che si vedono: { t, n, x, y, z, neve } o null. neve: è la duna di fuori, o il fondo. */
export function colpito(lista, o, v, t) {
  let r = null
  for (const { G, S } of lista) {
    if (!S) continue; const [cx, cz] = G.centro, l2 = v.x * v.x + v.z * v.z || 1e-9, k = min(t, max(0, ((cx - o.x) * v.x + (cz - o.z) * v.z) / l2)); if (hypot(o.x + v.x * k - cx, o.z + v.z * k - cz) > G.raggio + 12) continue
    for (const m of S.g.userData.ghiaccio.children) r = maglia(m.geometry, o, v, r?.t ?? t, r)
    const f = maglia(S.g.userData.duna.geometry, o, v, r?.t ?? t, null); if (f) r = Object.assign(f, { neve: true })
    if (r && !r.x) { r.x = o.x + v.x * r.t; r.y = o.y + v.y * r.t; r.z = o.z + v.z * r.t; const q = G.dove(r.x, r.z, Q); if (q && r.n.y > 0.7 && r.y < G.fondo(q.s) + 0.7 && abs(q.l) < G.mezza(q.s)) r.neve = true }
  } return r
}
/** Si può vedere questo punto dentro il tunnel (largo r) dalla camera? Falso se è troppo piccolo da lì, o se in mezzo ci sono parete e duna. Nel dubbio si disegna. */
export function inVista(G, c, x, y, z, r = 0.5) {
  const lon = hypot(x - c.x, y - c.y, z - c.z); if (r / lon < 0.0025) return false
  const q = G.dove(x, z, Q); if (!q || q.s < G.da + 1 || q.s > G.a - 1 || abs(q.l) > G.mezza(q.s)) return true
  for (let i = 0; i < 14; i++) { const k = i / 14, w = G.dove(c.x + (x - c.x) * k, c.z + (z - c.z) * k, Q); if (!w || w.s < G.da + 2 || w.s > G.a - 2) continue; if (abs(w.l) > G.mezza(w.s) + 1.2 + r || c.y + (y - c.y) * k > G.fondo(w.s) + G.volta(w.s) + 1.8 + r) return false } return true
}
