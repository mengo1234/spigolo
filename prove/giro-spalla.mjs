// giraSpalla() di src/spalla-gente.js rifatta in JS per le prove senza browser: stessi conti, un punto alla volta.
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l) }
const giri = (M, v) => [0, 1, 2].map((r) => M[r * 4] * v[0] + M[r * 4 + 1] * v[1] + M[r * 4 + 2] * v[2]), R = (Q, r) => [Q[r * 4], Q[r * 4 + 1], Q[r * 4 + 2]]
/** p e N a riposo, m = le ossa mescolate (3x4), b = l'osso del braccio, w = quanto lo segue, g e go = caselle della spalla e del gomito. Torna { t, nn } o niente. */
export function giraSpalla(p, N, m, b, w, g, go) {
  if (w < .006 || p[1] < 1.1) return null
  const as = uni([go[0] - g[0], go[1] - g[1], go[2] - g[2]]), q = [p[0] - g[0], p[1] - g[1], p[2] - g[2]], L = dot(q, as), up = uni([-as[0] * as[1], 1 - as[1] * as[1], -as[2] * as[1]]), qp = q.map((v, k) => v - as[k] * L), quota = dot(qp, up), sopra = S(-.01, .05, quota), piatto = .40 * quota * S(.02, .06, quota) * S(.1, .95, g[3]) * S(-.125, -.04, -L) * S(-.05, .02, L)
  if (w > .994) { const u = giri(b, up); return { t: [0, 1, 2].map((r) => m[r * 4] * p[0] + m[r * 4 + 1] * p[1] + m[r * 4 + 2] * p[2] + m[r * 4 + 3] - piatto * u[r]), nn: giri(m, N) } }
  const A = Array.from(m, (v, c) => (v - w * b[c]) / (1 - w)), k2 = b[0] ** 2 + b[1] ** 2 + b[2] ** 2, h = [dot(R(b, 2), R(A, 1)) - dot(R(b, 1), R(A, 2)), dot(R(b, 0), R(A, 2)) - dot(R(b, 2), R(A, 0)), dot(R(b, 1), R(A, 0)) - dot(R(b, 0), R(A, 1))].map((v) => v / k2), sn = Math.hypot(...h); if (sn < .02) return null
  const H = h.map((v) => v / sn), an = Math.atan2(sn * .5, .5 * ((dot(R(b, 0), R(A, 0)) + dot(R(b, 1), R(A, 1)) + dot(R(b, 2), R(A, 2))) / k2 - 1)), gi = (v, u) => { const e = dot(H, v), co = Math.cos(an * u), si = Math.sin(an * u); return [0, 1, 2].map((k) => v[k] * co + (H[(k + 1) % 3] * v[(k + 2) % 3] - H[(k + 2) % 3] * v[(k + 1) % 3]) * si + H[k] * e * (1 - co)) }
  const fuo = .5 * (L + Math.sqrt(L * L + .0008)), su = sopra * S(.45, 1.9, an), qq = qp.map((v, k) => v - up[k] * piatto), X = giri(A, as), d = gi(giri(A, qq), w + (S(.05, .85, w) - w) * su), u = gi(X, S(0, .8, w)), v = gi(X, S(.5, 1, w)), pc = [0, 1, 2].map((r) => m[r * 4] * g[0] + m[r * 4 + 1] * g[1] + m[r * 4 + 2] * g[2] + m[r * 4 + 3])
  return { t: [0, 1, 2].map((k) => pc[k] + d[k] + fuo * u[k] + (L - fuo) * v[k] + (k === 1 ? .09 * su * w * (1 - w) : 0)), nn: gi(giri(A, N), w + (S(0, .6, w) - w) * (1 - S(-.06, .02, qq[1]))) }
}
