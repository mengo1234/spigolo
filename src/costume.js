// Il due pezzi delle bagnine, per chi è vicino: stoffa vera appoggiata sul corpo, non un disegno sulla pelle.
// Si ritaglia dalla maglia del corpo dove `bordo` < 0, si infittisce, si tende (la stoffa passa dritta sopra gli avvallamenti, non ci entra) e prende spessore, orlo e spalline.
// I punti di stoffa hanno t = 1: pelle-nuda.js li colora come tessuto; sulla pelle sotto, a questo livello, il disegno resta un dito più dentro e non si vede.
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], piu = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
export const LARGO = .05   // in u: quanto si è lontani dall'orlo, fino a cinque centimetri
const FASCIA = 1.226
/** Sotto zero è stoffa: metri dall'orlo più vicino. Le spalline sono a parte. */
export function bordo([x0, y, z]) {
  const x = Math.abs(x0); if (y > .95 && x - Math.max(0, y - 1.4) * .5 > .20) return 1
  let zf = S(-.030, .030, z); const die = Math.max(FASCIA - y, y - 1.262), dav = Math.max(1.202 + .026 * S(.115, .150, x) - y, y - (1.342 - .030 * S(.055, .0, x) - .42 * Math.max(0, x - .110)))
  const sopra = z > 0 ? mis(die, dav, zf * 2 - 1) : die; zf = S(-.075, .075, z)
  return Math.min(sopra, Math.max(y - .968 + .010 * S(.12, .0, x), mis(.791, .799, zf) + mis(.62, .72, zf) * Math.max(0, x - .030) - y))
}
/** V, T: la pelle vicina già finita. campo(p): quanto p è fuori dalla pelle. ossa(p): [indici, pesi]. Restituisce i punti e i triangoli della stoffa. */
export function* cuciCostume(V, T, campo, ossa) {
  // il pezzo di pelle che serve, con un punto a metà di ogni lato
  const W = [], F = [], gia = new Map(), nuovo = (p, n) => { W.push({ p, n, s: bordo(p) }); return W.length - 1 }, di = (i) => { if (!gia.has(i)) gia.set(i, nuovo(V[i].p, V[i].n)); return gia.get(i) }, met = new Map()
  const mezzo = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (!met.has(k)) { const n = uni(piu(W[a].n, W[b].n, 1)), p = W[a].p.map((x, i) => (x + W[b].p[i]) / 2); met.set(k, nuovo(piu(p, n, -campo(p)), n)) } return met.get(k) }
  const X = V.map((q) => bordo(q.p)); for (let k = 0; k < T.length; k += 3) { if (Math.min(X[T[k]], X[T[k + 1]], X[T[k + 2]]) > .006) continue; const [a, b, c] = [di(T[k]), di(T[k + 1]), di(T[k + 2])], x = mezzo(a, b), y = mezzo(b, c), z = mezzo(c, a); F.push(a, x, z, x, b, y, z, y, c, x, y, z); if (k % 450 === 0) yield }
  // il taglio netto sull'orlo
  const R = [], tag = new Map(), taglia = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (!tag.has(k)) { const t = W[a].s / (W[a].s - W[b].s), i = nuovo(W[a].p.map((x, e) => x + (W[b].p[e] - x) * t), uni(W[a].n.map((x, e) => x + (W[b].n[e] - x) * t))); W[i].s = 0; tag.set(k, i) } return tag.get(k) }
  for (let k = 0; k < F.length; k += 3) { const P = []; for (let e = 0; e < 3; e++) { const a = F[k + e], b = F[k + (e + 1) % 3]; if (W[a].s <= 0) P.push(a); if (W[a].s < 0 !== W[b].s < 0 && W[a].s !== 0 && W[b].s !== 0) P.push(taglia(a, b)) } for (let e = 2; e < P.length; e++) R.push(P[0], P[e - 1], P[e]); if (k % 6000 === 0) yield } yield
  // chi sta accanto a chi; l'orlo è dove un lato ha un solo triangolo
  const lati = new Map(); for (let k = 0; k < R.length; k++) { const a = R[k], b = R[k - k % 3 + (k + 1) % 3], w = a < b ? a + ',' + b : b + ',' + a; lati.set(w, lati.has(w) ? null : [a, b, R[k - k % 3 + (k + 2) % 3]]); if (k % 9000 === 0) yield }
  const orlo = [...lati.values()].filter((e) => e && Math.abs(W[e[0]].s) < .002 && Math.abs(W[e[1]].s) < .002), sul = new Set(orlo.flatMap((e) => [e[0], e[1]])), vic = new Map(), lega = (a, b) => { if (!vic.has(a)) vic.set(a, new Set()); vic.get(a).add(b) }
  for (const [w] of lati) { const [a, b] = w.split(',').map(Number); if (!sul.has(a)) lega(a, b); if (!sul.has(b)) lega(b, a) } for (const [a, b] of orlo) { lega(a, b); lega(b, a) }
  // si tende: ogni punto va verso la media dei vicini, ma la pelle lo tiene fuori
  const fuori = (q, d) => { const f = campo(q.p); if (f < d) q.p = piu(q.p, q.n, d - f) }
  const verso = (p) => { const e = .0015; return uni([0, 1, 2].map((k) => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return campo(a) - campo(b) })) }, posa = (q, d) => { for (let g = 0; g < 3; g++) q.p = piu(q.p, verso(q.p), d - campo(q.p)) }  // l'orlo aderisce sempre, anche nelle pieghe del corpo
  for (let g = 0; g < 40; g++) { const P = new Map(); for (const [i, v] of vic) { const m = [0, 0, 0]; for (const j of v) for (let e = 0; e < 3; e++) m[e] += W[j].p[e] / v.size; P.set(i, m) } let c = 0; for (const [i, m] of P) { if (++c % 1200 === 0) yield; const q = W[i], k = sul.has(i) ? .5 : .55; q.p = q.p.map((x, e) => x + (m[e] - x) * k); if (sul.has(i)) { if (g % 5 === 4) posa(q, .0010) } else if (g % 4 === 1) fuori(q, .0017) } yield }
  yield; let conta = 0; for (const i of vic.keys()) { if (++conta % 1200 === 0) yield; fuori(W[i], sul.has(i) ? .0010 : .0017); if (sul.has(i)) posa(W[i], .0010) }
  yield; const A = W.map(() => [0, 0, 0]); for (let k = 0; k < R.length; k += 3) { const [a, b, c] = [R[k], R[k + 1], R[k + 2]], f = croce(meno(W[b].p, W[a].p), meno(W[c].p, W[a].p)), s = dot(f, W[a].n) < 0 ? -1 : 1; for (const i of [a, b, c]) A[i] = piu(A[i], f, s) } W.forEach((q, i) => { if (Math.hypot(...A[i]) > 0) q.n = sul.has(i) ? verso(q.p) : uni(A[i]) })
  yield
  // l'orlo si arrotola e rientra verso la pelle: lì si vede lo spessore
  const via = new Map(); for (const [a, b, c] of orlo) { const d = meno(W[b].p, W[a].p), l = Math.hypot(...d); if (l < 1e-6) continue; let o = uni(croce(d, W[a].n)); if (dot(o, meno(W[c].p, W[a].p)) > 0) o = o.map((x) => -x); for (const i of [a, b]) via.set(i, piu(via.get(i) ?? [0, 0, 0], o, l)) }
  // la distanza vera dall'orlo teso, per cuciture e bordino
  const CE = .01, cas = new Map(); for (const e of orlo) { const m = W[e[0]].p.map((x, i) => Math.floor((x + W[e[1]].p[i]) / 2 / CE)).join(); cas.has(m) ? cas.get(m).push(e) : cas.set(m, [e]) }
  for (const i of vic.keys()) { const q = W[i]; if (sul.has(i)) { q.s = 0; continue } if (q.s < -.022) continue; const c = q.p.map((x) => Math.floor(x / CE)); let m = .026; for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) for (const [a, b] of cas.get([c[0] + x, c[1] + y, c[2] + z].join()) ?? []) { const d = meno(W[b].p, W[a].p), r = meno(q.p, W[a].p), t = Math.min(1, Math.max(0, dot(r, d) / (dot(d, d) || 1))); m = Math.min(m, Math.hypot(...piu(r, d, -t))) } q.s = -m } yield
  const giri = new Map(), anello = (i) => { if (!giri.has(i)) { const q = W[i], o = uni(via.get(i) ?? [0, 1, 0]), r = [i]; for (const [u, n, k] of [[.0007, .0001, .8], [.0008, -.0008, 1.6], [-.0002, -.0030, 3]]) { W.push({ p: piu(piu(q.p, o, u), q.n, n), n: uni(piu(q.n, o, k)), s: 0 }); r.push(W.length - 1) } giri.set(i, r) } return giri.get(i) }
  for (const [a, b] of orlo) { const x = anello(a), y = anello(b); for (let k = 0; k < 3; k++) R.push(y[k], x[k], x[k + 1], y[k], x[k + 1], y[k + 1]) } yield
  // le spalline: una fettuccia sola dal bordo della coppa, sopra la spalla, fino alla fascia dietro
  const M = 44, L = .0062; for (const s of [1, -1]) { const c = []; for (let k = 0; k <= M; k++) { const a = mis(-.62, 4.30, k / M), o = [s * (.100 + .021 * S(-.7, .95, Math.sin(a))), 1.400, -.004], v = [0, Math.sin(a), Math.cos(a)]; let t = .02; for (let i = 0; i < 40 && t < .3; i++) { const f = campo(piu(o, v, t)); if (f > -.0002) break; t += Math.max(.0008, -f * .8) } c.push(piu(o, v, t)) }
    for (let g = 0; g < 4; g++) for (let k = 1; k < M; k++) c[k] = c[k].map((x, e) => x + .5 * ((c[k - 1][e] + c[k + 1][e]) / 2 - x)); const da = W.length
    for (let k = 0; k <= M; k++) { const e = .002, g = uni([campo([c[k][0] + e, c[k][1], c[k][2]]) - campo([c[k][0] - e, c[k][1], c[k][2]]), campo([c[k][0], c[k][1] + e, c[k][2]]) - campo([c[k][0], c[k][1] - e, c[k][2]]), campo([c[k][0], c[k][1], c[k][2] + e]) - campo([c[k][0], c[k][1], c[k][2] - e])]), t = uni(meno(c[Math.min(M, k + 1)], c[Math.max(0, k - 1)])), l = uni(croce(t, g)), alto = mis(.15, 1, S(0, 4, Math.min(k, M - k)))
      for (const [x, h, n] of [[-1, -.0010, -3], [-1.02, .0009, -.7], [-.80, .0021, -.12], [0, .0022, 0], [.80, .0021, .12], [1.02, .0009, .7], [1, -.0010, 3]]) { let p = piu(c[k], l, x * L); p = piu(p, g, (h > 0 ? h * alto : h) - campo(p)); W.push({ p, n: uni(piu(g, l, n)), s: -(1 - Math.min(1, Math.abs(x))) * L }) } }
    for (let k = 0; k < M; k++) for (let j = 0; j < 6; j++) { const a = da + k * 7 + j; R.push(a, a + 7, a + 1, a + 1, a + 7, a + 8) } yield }
  let fatti = 0; for (const q of W) { if (++fatti % 900 === 0) yield; [q.o, q.w] = ossa(q.p); q.u = Math.min(1, Math.max(0, -q.s / LARGO)); q.v = Math.min(1, Math.max(0, q.p[1] / 1.28 * .5)); q.t = 1; q.c = 0 }
  for (let k = 0; k < R.length; k += 3) { const [a, b, c] = [W[R[k]], W[R[k + 1]], W[R[k + 2]]]; if (dot(croce(meno(b.p, a.p), meno(c.p, a.p)), piu(piu(a.n, b.n, 1), c.n, 1)) < 0) [R[k + 1], R[k + 2]] = [R[k + 2], R[k + 1]] }
  return { V: W, T: R }
}
