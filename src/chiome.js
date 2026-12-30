// Le chiome da vicino (livello 0): prima poche guide pettinate, poi migliaia di ciocche sottili che ne seguono una, ognuna con la sua radice.
// Vicino alla radice stanno larghe come sulla testa, scendendo si stringono in ciocche: è quello che toglie l'aria da striscia di plastica.
// Chi è lontano usa ancora i nastri larghi di capelli.js. Qui il costo si vede solo a pochi metri.
import { raggio, normaleCranio, attaccatura } from './capelli.js'
import { perLivello } from './qualita.js'
const CX = 0, CY = 1.703, CZ = .012, PI = Math.PI
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 91.7 + j * 173.3 + 57.1) * 43758.5453; return v - Math.floor(v) }
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const angolo = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / PI
/** Quanto si è dentro l'attaccatura, 0 sul bordo e 1 a un centimetro e mezzo: sul bordo i capelli sono radi, corti e sottili. */
export const dentro = (p, stempio) => S(-.001, .015, p[1] - attaccatura(angolo(p), stempio))

/** Il cranio su cui si pettina è liscio, la testa vera alle tempie è fino a un centimetro più dentro: qui i capelli già fatti si posano sulla testa vera, se no tra loro e la pelle resta aria e si vede la tinta sotto. */
const TEMPIE = new Map()
export function posaSuTesta(P, testa, c, M) {
  if (!M) return; const A = 31, H = 22, Y0 = 1.585, DY = .01
  if (!TEMPIE.has(testa)) { const b = Array.from({ length: A * H }, () => []); for (const v of M.V) { if (v.fermo) continue; const u = [v.p[0] - CX, v.p[1] - CY, v.p[2] - CZ], l = Math.hypot(...u), j = Math.round((v.p[1] - Y0) / DY), i = Math.round(angolo(v.p) / 6); if (j < 0 || j >= H || i >= A) continue; for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) if (i + a >= 0 && i + a < A && j + d >= 0 && j + d < H) b[i + a + A * (j + d)].push(l - raggio(u.map((x) => x / l), c)) }
    let F = b.map((e) => { e.sort((x, y) => x - y); return e.length ? lim(e[e.length >> 1], -.013, .003) : 0 }); for (let g = 0; g < 2; g++) F = F.map((_, k) => { const i = k % A, j = (k - i) / A; let s = 0, n = 0; for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) if (i + a >= 0 && i + a < A && j + d >= 0 && j + d < H) { s += F[i + a + A * (j + d)]; n++ } return s / n }); TEMPIE.set(testa, F) }
  const F = TEMPIE.get(testa)
  for (let k = 0; k < P.length; k += 3) { const p = [P[k], P[k + 1], P[k + 2]]; if (p[1] < Y0 || p[1] > 1.80) continue; const u = [p[0] - CX, p[1] - CY, p[2] - CZ], l = Math.hypot(...u), via = l - raggio(u.map((x) => x / l), c), w = 1 - S(.008, .030, via); if (w <= 0) continue
    const x = Math.min(A - 1.001, angolo(p) / 6), y = lim((p[1] - Y0) / DY, 0, H - 1.001), i = x | 0, j = y | 0, f = x - i, g = y - j, z = (a, b) => F[a + A * b], e = (mis(mis(z(i, j), z(i + 1, j), f), mis(z(i, j + 1), z(i + 1, j + 1), f), g) + .0006) * w; for (let a = 0; a < 3; a++) P[k + a] += u[a] / l * e }
}

/** Una guida con la sua terna a ogni passo: lungo il capello, di traverso, in fuori. */
export function guida(pt, no) {
  const n = pt.length, T = [], B = [], F = []
  for (let k = 0; k < n; k++) { const a = pt[Math.max(0, k - 1)], b = pt[Math.min(n - 1, k + 1)], t = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), b0 = uni(cro(t, no[k])); T.push(t); B.push(b0); F.push(cro(b0, t)) }
  return { pt, no, T, B, F }
}
/** Ricampiona una curva a n punti equidistanti lungo l'arco. */
export function ricampiona(pt, no, n) {
  const L = [0]; for (let i = 1; i < pt.length; i++) L.push(L[i - 1] + Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1], pt[i][2] - pt[i - 1][2]))
  const P = [], M = []; let j = 0; for (let k = 0; k < n; k++) { const u = L[L.length - 1] * k / (n - 1); while (j < pt.length - 2 && u > L[j + 1]) j++; const t = lim((u - L[j]) / (L[j + 1] - L[j] || 1), 0, 1), v = 1 - t, a = pt[Math.max(0, j - 1)], b = pt[j], c = pt[j + 1], d = pt[Math.min(pt.length - 1, j + 2)]; P.push([0, 1, 2].map((e) => b[e] * v + c[e] * t + .5 * v * t * (v * (2 * b[e] - a[e] - c[e]) + t * (2 * c[e] - b[e] - d[e])))); M.push(uni([0, 1, 2].map((e) => no[j][e] * v + no[j + 1][e] * t))) }
  return [P, M]
}
/** Quanti peli fini da vicino, da 0 a 1: sul telefono meno e un poco più larghi, così la massa resta la stessa. */
export const FOLTO = { k: 1 }
perLivello(FOLTO, { leggera: { k: .30 }, media: { k: .40 } })
/** Chi recita (corpo-attore.js) sta sempre in primo piano e sono al massimo in due o tre: i suoi peli sono tutti, anche sul telefono. f: un passo solo, senza attese in mezzo. */
export function folto(f) { const k = FOLTO.k; FOLTO.k = Math.max(k, k < .4 ? .6 : 1); try { return f() } finally { FOLTO.k = k } }
/** Tiene la quota di peli del livello scelto. */
const resta = (i) => FOLTO.k >= 1 || caso(i, 77) < FOLTO.k
export const pienezza = () => Math.pow(FOLTO.k, -.55)

/**
 * Veste la testa. guide: da guida(); radici: [[p, i], …]; o: { largo (mezza larghezza), passi, stretta (quanto si chiude la ciocca in punta), alto (spessore della massa), mosso, volano (quota di capelli che scappano), stempio, separa(p) (la ciocca non attraversa: riga), ossa, molle, cala(p, i) (quanto è lungo rispetto alla guida) }
 */
export function* vesti(N, c, guide, radici, o) {
  const passi = o.passi, K = passi - 1, nasce = o.lunghi ? .05 : .18, da = o.lunghi ? .17 : 0; let fatti = 0 // i lunghi sono già pieni dopo un centimetro, non dopo un quinto della lunghezza
  if (o.fasci) guide.forEach((q, n) => q.id = n + 1) // a fasci: ogni ciocca grossa ha la sua tinta, la sua lunghezza e sta un po' più su o più giù delle vicine
  const piu = pienezza(); for (const [p, i] of radici) {
    if (++fatti % 50 === 0) yield; if (!resta(i)) continue
    const sp = o.separa?.(p); let g = null, m = 1e9; for (const q of guide) { if (sp !== undefined && q.sp !== undefined && q.sp !== sp) continue; const r = q.pt[0], d = (r[0] - p[0]) ** 2 + (r[1] - p[1]) ** 2 + (r[2] - p[2]) ** 2; if (d < m) { m = d; g = q } } if (!g) continue
    const r = g.pt[0], d0 = [p[0] - r[0], p[1] - r[1], p[2] - r[2]], u = pun(d0, g.T[0]), v = pun(d0, g.B[0]), w = pun(d0, g.F[0]), den = dentro(p, o.stempio ?? .08), via = caso(i, 1) < (o.volano ?? .05), str = via ? 1.15 + .5 * caso(i, 2) : mis(o.stretta, 1, .55 * caso(i, 3)), fg = g.id ? caso(g.id, 61) : 0, h = (o.alto ?? .004) * Math.pow(caso(i, 4), 1.5) * (via ? 1.7 : 1) * mis(.4, 1, den) + .0055 * fg * fg * den, L = (g.id ? mis(.78, 1.04, caso(g.id, 62)) : 1) * (o.cala ? o.cala(p, i) : mis(.80, 1.02, caso(i, 5))) * mis(o.bordo ?? .75, 1, den), fa = caso(i, 6) * 6.28, on = (o.mosso ?? .0012) * (via ? 2.2 : 1), n = g.pt.length - 1, pt = [], no = []
    for (let k = 0; k <= K; k++) {
      const t = k / K, x = t * L * n, j = Math.min(n - 1, Math.floor(x)), f = x - j, e = 1 - f, z = (A, a) => A[j][a] * e + A[j + 1][a] * f, s = mis(1, str, S(0, .6, t)), su = S(0, .22, t), av = u * (1 - S(0, .5, t)), la = v * s + on * S(.05, .5, t) * Math.sin(fa + t * (5 + 4 * caso(i, 7))), al = w * s * (1 - su) + h * su + on * .6 * t * Math.cos(fa + t * 6)
      let q = [0, 1, 2].map((a) => z(g.pt, a) + g.T[j][a] * av + z(g.B, a) * la + z(g.F, a) * al), nn = uni([0, 1, 2].map((a) => z(g.no, a)))
      if (q[1] > 1.672) { const a = [q[0] - CX, q[1] - CY, q[2] - CZ], l = Math.hypot(...a), uu = [a[0] / l, a[1] / l, a[2] / l], ra = raggio(uu, c) + (k ? (.0010 + .0030 * S(1.735, 1.775, q[1])) * S(0, o.lunghi ? .05 : .3, t) + h * .5 * su : -.0004); if (l < ra || !k) { q = [CX + uu[0] * ra, CY + uu[1] * ra, CZ + uu[2] * ra] } if (q[1] > 1.70) { const m0 = normaleCranio(q, c); nn = uni([0, 1, 2].map((a) => nn[a] * .4 + m0[a] * .6)) } }
      pt.push(q); no.push(nn)
    }
    const w0 = piu * o.largo * (.7 + .6 * caso(i, 8)) * mis(.45, 1, den) * (via ? .45 : 1)
    for (let g = 0; g < 5; g++) for (let j = 1; j < pt.length - 1; j++) { // un capello non fa gomiti: dove la piega passa i 35 gradi si distende
      const A = pt[j - 1], B = pt[j], C = pt[j + 1], u = [0, 1, 2].map((e) => B[e] - A[e]), v = [0, 1, 2].map((e) => C[e] - B[e]), q = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1)
      if (q < .82) for (let e = 0; e < 3; e++) B[e] += .25 * (A[e] + C[e] - 2 * B[e]) }
    N.ciocca(pt, no, (t) => w0 * mis(.55, 1, S(0, nasce, t)) * (1 - .72 * t * t * t), { tinta: via ? 0 : g.id && caso(i, 13) < .75 ? (caso(g.id, 63) < .22 ? 3 : caso(g.id, 63) > .62 ? 2 : 0) : caso(i, 9) < .16 ? 3 : caso(i, 10) < .24 ? 2 : 0, seme: Math.floor(caso(i, 11) * 31.9), molle: o.ferma?.(p) ? 0 : o.molle ?? 1, storta: (caso(i, 12) - .5) * (o.storta ?? .5), ossa: o.ossa ?? null, da })
  }
}

/**
 * Barba e baffi da vicino: poche guide pettinate (da peli, in capelli.js) e tanti fili, ognuno con la sua radice sulla pelle, che scendendo si raccolgono nella ciocca della guida.
 * o: { stretta (quanto si chiudono in punta), mosso (m), largo (mezza larghezza), passi, corto (lunghezza minima rispetto alla guida), molle }
 */
export function* vestiViso(N, guide, radici, o) {
  let fatti = 0; const CE = .008, cas = new Map(), ch = (x, y, z) => x + 64 * (y + 512 * z), cel = (p) => [Math.floor(p[0] / CE) + 24, Math.floor(p[1] / CE), Math.floor(p[2] / CE) + 8]
  for (const g of guide) { const k = ch(...cel(g.pt[0])); cas.has(k) ? cas.get(k).push(g) : cas.set(k, [g]) }
  const piu = pienezza(); for (const { p, n, ossa, i } of radici) {
    if (++fatti % 120 === 0) yield; if (!resta(i)) continue
    const [a, b, c] = cel(p); let g = null, m = 1e9; for (let r = 1; r < 4 && !g; r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) for (const q of cas.get(ch(a + x, b + y, c + z)) ?? []) { const w = q.pt[0]; if (w[0] * p[0] < 0 && Math.abs(p[0]) > .003) continue; const d = (w[0] - p[0]) ** 2 + (w[1] - p[1]) ** 2 + (w[2] - p[2]) ** 2; if (d < m) { m = d; g = q } } if (!g) continue
    const r0 = g.pt[0], d0 = [p[0] - r0[0], p[1] - r0[1], p[2] - r0[2]], via = caso(i, 1) < .07, str = via ? 1.2 : mis(o.stretta, .95, .5 * caso(i, 3) ** 2), L = mis(o.corto ?? .62, 1.04, Math.sqrt(caso(i, 5))), on = o.mosso * (via ? 1.8 : 1), fa = caso(i, 6) * 6.28, fb = caso(i, 7) * 6.28, j1 = g.pt.length - 1, K = o.passi - 1, pt = [], no = []
    for (let k = 0; k <= K; k++) { const t = k / K, x = t * L * j1, j = Math.min(j1 - 1, x | 0), f = x - j, s = mis(1, str, S(.05, .85, t)), z = on * t, q = [0, 1, 2].map((e) => g.pt[j][e] * (1 - f) + g.pt[j + 1][e] * f + d0[e] * s); q[0] += z * Math.sin(fa + t * 4); q[1] += z * .5 * Math.sin(fb + t * 3); q[2] += z * Math.cos(fa * 1.7 + t * 4); pt.push(k ? q : [0, 1, 2].map((e) => p[e] - n[e] * .0003)); no.push(uni([0, 1, 2].map((e) => n[e] + .5 * d0[e] / .004 * t + .35 * (e === 0 ? Math.sin(fa) : e === 2 ? Math.cos(fa) : 0) * t))) }
    const w = piu * o.largo * mis(.7, 1.3, caso(i, 8)) * (via ? .6 : 1); N.ciocca(pt, no, (t) => w * mis(.7, 1, S(0, .2, t)) * (1 - .78 * t * t), { tinta: caso(i, 9) < .17 ? 3 : caso(i, 10) < .28 ? 2 : 0, seme: caso(i, 11) * 31.9 | 0, molle: g.molle, storta: (caso(i, 12) - .5) * 1.2, ossa: () => ossa, tonda: .5, da: .06 })
  }
}
