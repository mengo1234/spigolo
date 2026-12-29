// La tela per il sarto: si toglie ogni piega scolpita, poi si ricuce con triangoli tutti uguali. E il ritorno: ogni punto fine agganciato alla tela.
const D3 = (P, a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2])
export const chiave = (a, b) => (a < b ? a * 2097152 + b : b * 2097152 + a)
export function lati(F) { const E = new Map(); F.forEach((f, i) => { for (let c = 0; c < 3; c++) { const k = chiave(f[c], f[(c + 1) % 3]), q = E.get(k); q ? q.push(i) : E.set(k, [i]) } }); return E }
export function vicini(n, F) { const V = Array.from({ length: n }, () => new Set()); for (const [a, b, c] of F) { V[a].add(b).add(c); V[b].add(a).add(c); V[c].add(a).add(b) } return V }
/** Toglie i triangoli che toccano un lato con più di due facce e le schegge staccate. */
export function pulisci(F, n) {
  for (let g = 0; g < 9; g++) { const E = lati(F), male = new Set(); for (const q of E.values()) if (q.length > 2) q.slice(2).forEach((i) => male.add(i)); if (!male.size) break; F = F.filter((_, i) => !male.has(i)) }
  const pa = Int32Array.from({ length: n }, (_, i) => i), r = (x) => { while (pa[x] !== x) x = pa[x] = pa[pa[x]]; return x }; for (const [a, b, c] of F) { pa[r(a)] = r(b); pa[r(b)] = r(c) } const q = new Map(); for (const f of F) q.set(r(f[0]), (q.get(r(f[0])) ?? 0) + 1); const top = [...q].sort((a, b) => b[1] - a[1])[0][0]; return F.filter((f) => r(f[0]) === top)
}
export function liscia(pos, F, giri, forza = () => 1) {
  const n = pos.length / 3, N = vicini(n, F), B = new Uint8Array(n); for (const [k, q] of lati(F)) if (q.length === 1) { B[Math.floor(k / 2097152)] = 1; B[k % 2097152] = 1 }
  const P = Float64Array.from(pos), f = Float64Array.from({ length: n }, (_, i) => forza(i))
  for (let g = 0; g < giri; g++) for (const u of [.6, -.61]) { const Q = Float64Array.from(P); for (let i = 0; i < n; i++) { const L = B[i] ? [...N[i]].filter((j) => B[j]) : N[i]; let x = 0, y = 0, z = 0, m = 0; for (const j of L) { x += Q[j * 3]; y += Q[j * 3 + 1]; z += Q[j * 3 + 2]; m++ } if (!m) continue; const k = u * f[i]; P[i * 3] += (x / m - Q[i * 3]) * k; P[i * 3 + 1] += (y / m - Q[i * 3 + 1]) * k; P[i * 3 + 2] += (z / m - Q[i * 3 + 2]) * k } }
  return P
}
const vicinoTri = (P, a, b, c, x, y, z) => { // punto più vicino su un triangolo: [distanza², u, v, w]
  const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], abx = P[b * 3] - ax, aby = P[b * 3 + 1] - ay, abz = P[b * 3 + 2] - az, acx = P[c * 3] - ax, acy = P[c * 3 + 1] - ay, acz = P[c * 3 + 2] - az, apx = x - ax, apy = y - ay, apz = z - az
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, bb = abx * abx + aby * aby + abz * abz, cc = acx * acx + acy * acy + acz * acz, bc = abx * acx + aby * acy + abz * acz, de = bb * cc - bc * bc
  let v = (cc * d1 - bc * d2) / de, w = (bb * d2 - bc * d1) / de
  if (!(v >= 0 && w >= 0 && v + w <= 1)) { const t = (n) => Math.min(1, Math.max(0, n)), L = [[t(d1 / bb), 0], [0, t(d2 / cc)]], s = t((bb - bc - d1 + d2) / (bb + cc - 2 * bc)); L.push([1 - s, s]); let m = 1e9; for (const [p, q] of L) { const e = (abx * p + acx * q - apx) ** 2 + (aby * p + acy * q - apy) ** 2 + (abz * p + acz * q - apz) ** 2; if (e < m) { m = e; v = p; w = q } } }
  return [(abx * v + acx * w - apx) ** 2 + (aby * v + acy * w - apy) ** 2 + (abz * v + acz * w - apz) ** 2, 1 - v - w, v, w]
}
/** Un cercatore: punto → { f, u, v, w, d } sul triangolo più vicino. ok(f): quali triangoli valgono. */
export function cercatore(P, F, cella = .02) {
  const G = new Map(), K = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512, q = (x) => Math.floor(x / cella)
  F.forEach((f, i) => { const m = [0, 1, 2].map((k) => q(Math.min(...f.map((v) => P[v * 3 + k])))), M = [0, 1, 2].map((k) => q(Math.max(...f.map((v) => P[v * 3 + k])))); for (let x = m[0]; x <= M[0]; x++) for (let y = m[1]; y <= M[1]; y++) for (let z = m[2]; z <= M[2]; z++) { const k = K(x, y, z), l = G.get(k); l ? l.push(i) : G.set(k, [i]) } })
  return (x, y, z, ok) => { let B = null, m = 1e9; const X = q(x), Y = q(y), Z = q(z); for (let r = 1; r <= 5; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (r > 1 && Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) < r) continue; for (const f of G.get(K(X + i, Y + j, Z + k)) ?? []) { if (ok && !ok(f)) continue; const t = vicinoTri(P, ...F[f], x, y, z); if (t[0] < m) { m = t[0]; B = { f, u: t[1], v: t[2], w: t[3], d: Math.sqrt(t[0]) } } } } if (B && B.d < r * cella) break } return B }
}
/** Triangoli tutti uguali: divide i lati lunghi, unisce i corti, gira le diagonali, riposa i punti sulla superficie di partenza. */
export function ricuci(pos, F, L, giri = 6) {
  const P = Array.from(pos), P0 = Float64Array.from(pos), cerca = cercatore(P0, F, .01); let T = F.map((f) => f.slice())
  for (let g = 0; g < giri; g++) {
    // dividi
    for (let r = 0; r < 4; r++) { const M = new Map(), m = (a, b) => { if (D3(P, a, b) < L * 4 / 3) return -1; const k = chiave(a, b); let q = M.get(k); if (q === undefined) { q = P.length / 3; for (let c = 0; c < 3; c++) P.push((P[a * 3 + c] + P[b * 3 + c]) / 2); M.set(k, q) } return q }, U = []
      for (const [a, b, c] of T) { const p = m(a, b), q = m(b, c), s = m(c, a), n = (p >= 0) + (q >= 0) + (s >= 0); if (!n) U.push([a, b, c]); else if (n === 3) U.push([a, p, s], [p, b, q], [s, q, c], [p, q, s]); else { const R = [a, p, b, q, c, s].filter((v) => v >= 0), da = p >= 0 ? 1 : R.indexOf(q >= 0 ? q : s); for (let k = 1; k < R.length - 1; k++) U.push([R[da], R[(da + k) % R.length], R[(da + k + 1) % R.length]]) } } T = U; if (!M.size) break }
    // unisci
    for (let r = 0; r < 8; r++) { const n = P.length / 3, prima = T.length, N = vicini(n, T), bordo = new Uint8Array(n), E = lati(T); for (const [k, q] of E) if (q.length === 1) { bordo[Math.floor(k / 2097152)] = 1; bordo[k % 2097152] = 1 }
      const capo = Int32Array.from({ length: n }, (_, i) => i), tocco = new Uint8Array(n), corti = [...E.entries()].map(([k, q]) => [D3(P, Math.floor(k / 2097152), k % 2097152), k, q.length]).filter((x) => x[0] < L * .8).sort((a, b) => a[0] - b[0])
      for (const [, k, nf] of corti) { let a = Math.floor(k / 2097152), b = k % 2097152; if (tocco[a] || tocco[b]) continue; if (bordo[a] && bordo[b] && nf !== 1) continue; if (bordo[b] && !bordo[a]) [a, b] = [b, a]; const com = [...N[a]].filter((x) => N[b].has(x)); if (com.length !== nf) continue; const p = [0, 1, 2].map((c) => bordo[a] && !bordo[b] ? P[a * 3 + c] : (P[a * 3 + c] + P[b * 3 + c]) / 2); if ([...N[a], ...N[b]].some((x) => Math.hypot(P[x * 3] - p[0], P[x * 3 + 1] - p[1], P[x * 3 + 2] - p[2]) > L * 1.4)) continue; capo[b] = a; for (let c = 0; c < 3; c++) P[a * 3 + c] = p[c]; for (const x of [a, b, ...N[a], ...N[b]]) tocco[x] = 1 }
      T = T.map((f) => f.map((x) => capo[x])).filter((f) => new Set(f).size === 3); if (T.length > prima * .995) break }
    // gira le diagonali
    { const n = P.length / 3, val = new Int16Array(n), E = lati(T), bordo = new Uint8Array(n); for (const [k, q] of E) { const a = Math.floor(k / 2097152), b = k % 2097152; val[a]++; val[b]++; if (q.length === 1) bordo[a] = bordo[b] = 1 } const fatto = new Uint8Array(T.length), ce = new Set(E.keys()), sc = (i, d) => Math.abs(val[i] + d - (bordo[i] ? 4 : 6))
      const no = (a, b, c) => { const u = [0, 1, 2].map((k) => P[b * 3 + k] - P[a * 3 + k]), t = [0, 1, 2].map((k) => P[c * 3 + k] - P[a * 3 + k]), m = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], l = Math.hypot(...m) || 1; return m.map((x) => x / l) }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
      for (const [k, q] of E) { if (q.length !== 2 || fatto[q[0]] || fatto[q[1]]) continue; let a = Math.floor(k / 2097152), b = k % 2097152; const f = T[q[0]]; if (f[(f.indexOf(a) + 1) % 3] !== b) [a, b] = [b, a]; const c = f.find((x) => x !== a && x !== b), d = T[q[1]].find((x) => x !== a && x !== b); if (c === d || ce.has(chiave(c, d))) continue; if (sc(a, -1) + sc(b, -1) + sc(c, 1) + sc(d, 1) >= sc(a, 0) + sc(b, 0) + sc(c, 0) + sc(d, 0)) continue; const n0 = no(a, b, c), n1 = no(c, d, b), n2 = no(d, c, a); if (dot(n0, n1) < .7 || dot(n0, n2) < .7 || dot(n1, n2) < .7) continue; T[q[0]] = [c, d, b]; T[q[1]] = [d, c, a]; fatto[q[0]] = fatto[q[1]] = 1; val[a]--; val[b]--; val[c]++; val[d]++; ce.delete(k); ce.add(chiave(c, d)) } }
    // riposa (non all'ultimo giro: si finisce unendo i lati corti)
    if (g < giri - 1) { const n = P.length / 3, N = vicini(n, T), bordo = new Uint8Array(n); for (const [k, q] of lati(T)) if (q.length === 1) { bordo[Math.floor(k / 2097152)] = 1; bordo[k % 2097152] = 1 } for (let r = 0; r < (g < giri - 2 ? 1 : 2); r++) { const Q = P.slice(); for (let i = 0; i < n; i++) { if (!N[i].size) continue; const V = bordo[i] ? [...N[i]].filter((j) => bordo[j]) : [...N[i]], c = [0, 0, 0]; for (const j of V) for (let k = 0; k < 3; k++) c[k] += Q[j * 3 + k] / V.length; const t = [0, 1, 2].map((k) => Q[i * 3 + k] + (c[k] - Q[i * 3 + k]) * .5), h = cerca(...t); if (!h) continue; const f = F[h.f]; for (let k = 0; k < 3; k++) P[i * 3 + k] = P0[f[0] * 3 + k] * h.u + P0[f[1] * 3 + k] * h.v + P0[f[2] * 3 + k] * h.w } } }
  }
  const id = new Map(), out = []; T = T.map((f) => f.map((v) => { let i = id.get(v); if (i === undefined) { id.set(v, i = out.length / 3); out.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]) } return i })); T = pulisci(T, out.length / 3); return { pos: out, F: T }
}

/** Il taglio: una giacca non entra nel solco della schiena e scende dalle ascelle all'orlo senza strozzarsi. */
export function taglio(pos, braccio) {
  const NY = 40, NT = 72, Y0 = .83, Y1 = 1.45, R = Array.from({ length: NY }, () => new Float64Array(NT)), n = pos.length / 3, q = (i) => { const x = pos[i * 3], z = pos[i * 3 + 2] - .005; return [(pos[i * 3 + 1] - Y0) / (Y1 - Y0) * (NY - 1), (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * NT, Math.hypot(x, z)] }
  for (let i = 0; i < n; i++) { if (braccio(i) > .3) continue; const [y, t, r] = q(i); for (const a of [Math.floor(y), Math.ceil(y)]) if (a >= 0 && a < NY) for (const b of [Math.floor(t), Math.ceil(t)]) R[a][b % NT] = Math.max(R[a][b % NT], r) }
  for (const f of R) for (let g = 0; g < 4; g++) for (let t = 0; t < NT; t++) if (!f[t]) f[t] = (f[(t + 1) % NT] + f[(t + NT - 1) % NT]) / 2
  const C = R.map((f) => { const p = [...f].map((r, t) => [Math.sin(t / NT * 2 * Math.PI) * r, Math.cos(t / NT * 2 * Math.PI) * r]), o = Float64Array.from(f); for (let a = 0; a < NT; a++) for (let d = 2; d < NT / 3; d++) { const b = (a + d) % NT, [ax, az] = p[a], ex = p[b][0] - ax, ez = p[b][1] - az; for (let k = 1; k < d; k++) { const t = (a + k) % NT, s = Math.sin(t / NT * 2 * Math.PI), c = Math.cos(t / NT * 2 * Math.PI), r = (ax * ez - az * ex) / (s * ez - c * ex); if (r > o[t] && r < o[t] + .05) o[t] = r } } return o })
  const riga = (y) => Math.round((y - Y0) / (Y1 - Y0) * (NY - 1)), a = riga(.89), b = riga(1.24); for (let y = a; y < b; y++) for (let t = 0; t < NT; t++) C[y][t] = Math.max(C[y][t], .25 * C[y][t] + .75 * (C[a][t] + (C[b][t] - C[a][t]) * (y - a) / (b - a)))
  const out = Float64Array.from(pos); for (let i = 0; i < n; i++) { const [y, t, r] = q(i), w = (1 - Math.min(1, braccio(i) / .3)) * Math.min(1, Math.max(0, (1.40 - pos[i * 3 + 1]) / .08)); if (w <= 0 || y < 0 || y > NY - 1 || r < .05) continue; const y0 = Math.min(NY - 2, Math.floor(y)), fy = y - y0, t0 = Math.floor(t), ft = t - t0, l = (f) => f[t0 % NT] * (1 - ft) + f[(t0 + 1) % NT] * ft, m = l(C[y0]) * (1 - fy) + l(C[y0 + 1]) * fy, k = 1 + (Math.max(1, m / r) - 1) * w; out[i * 3] *= k; out[i * 3 + 2] = .005 + (out[i * 3 + 2] - .005) * k }
  return out
}
/** Taglia con le forbici: resta la stoffa dove f(x,y,z) ≥ 0. */
export function forbici(pos, F, f) {
  const P = Array.from(pos), h = []; for (let i = 0; i < P.length / 3; i++) h.push(f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); const M = new Map(), T = [], m = (a, b) => { const k = chiave(a, b); let q = M.get(k); if (q === undefined) { const t = h[a] / (h[a] - h[b]); q = P.length / 3; for (let c = 0; c < 3; c++) P.push(P[a * 3 + c] + (P[b * 3 + c] - P[a * 3 + c]) * t); h.push(0); M.set(k, q) } return q }
  for (const t of F) { const d = t.map((v) => h[v] >= 0), n = d.filter(Boolean).length; if (n === 3) T.push(t); else if (n) { const R = []; for (let c = 0; c < 3; c++) { const a = t[c], b = t[(c + 1) % 3]; if (h[a] >= 0) R.push(a); if (h[a] >= 0 !== h[b] >= 0) R.push(m(a, b)) } for (let k = 1; k + 1 < R.length; k++) if (new Set([R[0], R[k], R[k + 1]]).size === 3) T.push([R[0], R[k], R[k + 1]]) } }
  return { pos: P, F: T }
}
