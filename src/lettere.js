// Le insegne scolpite: ogni lettera ha il suo spessore, lo smusso tondo sul filo e il suo legno o la sua vernice; quelle incise scendono
// nella tavola. Sono pezzi della casa come gli altri (edile.js): stessa maglia, ombra vera, neve sul bordo di sopra, nessun disegno in più.
// I contorni stanno in lettere-forme.js (strumenti/lettere.py). Le scritte minute restano dipinte (disegni.js).
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three'
import { FORME } from './lettere-forme.js'
import { nomeRifugio } from './insegne.js'
import { caso, TAVOLE, METRI } from './disegni-misure.js'

const LARGHE = { 'ENZIANHÜTTE': .17, 'MOUNTAIN CLUB': .085, tenne: .20, 'LODGES & CHALETS': .15 }
const legge = (t) => t.replace(/'/g, '’')
export const fonte = (o) => (o.stile === 'gotica' ? 'gotica' : o.serif ? 'serif' : 'dritta')
/** Quanto è lunga una riga alta un corpo, e se tutte le lettere ci sono. */
export function misura(testo, tipo, passo = 0) {
  const L = FORME[tipo].L; let x = 0
  for (const c of legge(testo)) { if (!L[c]) return 0; x += L[c][0] / 1000 + passo }
  return x - passo
}
// ───────── Una sagoma: i giri girano col pieno a sinistra
const giri = new Map()
function sagoma(tipo, c) {
  const k = tipo + c; let S = giri.get(k); if (S) return S
  const G = FORME[tipo].L[c].slice(1).map((q) => { const p = []; for (let i = q.length - 2; i >= 0; i -= 2) p.push([q[i] / 1000, q[i + 1] / 1000]); return p })
  giri.set(k, (S = G.map(contorno))); return S
}
/** Per ogni punto di un giro: la normale verso fuori da una parte e dall'altra (uguali se la curva è dolce) e di quanto rientra lo smusso. */
export function contorno(p) {
  const n = p.length, N = p.map((a, i) => { const b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l] })
  return p.map((a, i) => {
    const u = N[(i + n - 1) % n], v = N[i], d = u[0] * v[0] + u[1] * v[1]; let mx = u[0] + v[0], my = u[1] + v[1]; const l = Math.hypot(mx, my) || 1; mx /= l; my /= l
    const s = Math.min(1.8, 1 / Math.max(0.3, mx * u[0] + my * u[1])), dolce = d > 0.82
    return { a, i: [mx * s, my * s], prima: dolce ? [mx, my] : u, dopo: dolce ? [mx, my] : v }
  })
}
const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2 }
const dentro = (q, p) => { let si = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > q[1] !== p[j][1] > q[1] && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) si = !si; return si }
/** Le facce piane di una sagoma, coi buchi. `S` = giri da contorno(), `r` = rientro. Dà terne di punti. */
export function facce(S, r) {
  const P = S.map((g) => g.map((q) => [q.a[0] - q.i[0] * r, q.a[1] - q.i[1] * r])), pieni = [], buchi = []
  S.forEach((g, k) => (area(g.map((q) => q.a)) > 0 ? pieni : buchi).push(k))
  const fuori = []
  for (const k of pieni) {
    const miei = buchi.filter((b) => dentro(S[b][0].a, S[k].map((q) => q.a))), tutti = [k, ...miei].flatMap((i) => P[i])
    for (const t of ShapeUtils.triangulateShape(P[k].map((q) => new Vector2(...q)), miei.map((b) => P[b].map((q) => new Vector2(...q))))) fuori.push(t.map((i) => tutti[i]))
  }
  return fuori
}
const Z = [0, 0, 1]
/** Una sagoma con spessore: scala `f`, da (x, y), fra z0 e z1, smusso `b` in metri. `incisa`: la stessa, scavata: si vede il fondo e le pareti che guardano dentro. */
export function solido(C, m, S, f, x, y, z0, z1, b, { incisa = false, u = null, col = C.tinta(m) } = {}) {
  const F = C.foglio(m), s = m.base.userData.metri, uv = u ?? (([X, Y]) => [X / s, Y / s]), P = (q, r, z) => [x + (q.a[0] - q.i[0] * r) * f, y + (q.a[1] - q.i[1] * r) * f, z], r = b / f
  const T = (c, a, na, d, nd, e, ne) => C.tri(F, c, a, d, e, na, nd, ne, uv(a), uv(d), uv(e))
  for (const t of facce(S, r)) { const [a, d, e] = t.map(([X, Y]) => [x + X * f, y + Y * f, z1]); T(col, a, Z, d, Z, e, Z) }
  const buio = incisa ? [col[0] * 0.5, col[1] * 0.5, col[2] * 0.5, 0] : col, su = (n) => (incisa ? [-n[0] * 0.86, -n[1] * 0.86, 0.51] : [n[0], n[1], 0])
  for (const g of S) for (let i = 0; i < g.length; i++) {
    const p = g[i], q = g[(i + 1) % g.length], np = su(p.dopo), nq = su(q.prima)
    const A = P(p, 0, incisa ? z1 : z1 - b), B = P(q, 0, incisa ? z1 : z1 - b), D = P(q, r, z1), E = P(p, r, z1)
    T(buio, A, np, B, nq, D, Z); T(buio, A, np, D, Z, E, Z)
    if (incisa) continue
    const G = P(p, 0, z0), H = P(q, 0, z0); T(col, G, np, H, nq, B, nq); T(col, G, np, B, nq, A, np)
  }
}
/** Una riga centrata in (x, y), con le maiuscole alte `FORME.alto` del corpo `f`. */
export function riga(C, m, testo, tipo, f, x, y, z0, z1, b, { passo = 0, incisa = false } = {}) {
  const { L, alto } = FORME[tipo], y0 = y - alto / 2000 * f, tav = Math.floor(caso(C.n * 3.7) * TAVOLE), legno = m.base.userData.tipo === 'legno', s = m.base.userData.metri, h = f * 1.25
  let X = x - misura(testo, tipo, passo) * f / 2
  const u = legno ? ([a, d]) => [a / s, (tav + 0.12 + 0.76 * Math.min(1, Math.max(0, (d - y0 + f * 0.25) / h))) / TAVOLE] : null
  for (const c of legge(testo)) { if (L[c].length > 1) solido(C, m, sagoma(tipo, c), f, X, y0, z0, z1, b, { incisa, u }); X += (L[c][0] / 1000 + passo) * f }
}
/** La tavola con le teste sagomate, larga W e alta H, centrata: gli stessi tagli del disegno di prima. */
function tavola(W, H) {
  const p = [], B = (a, b, c, d, n) => { for (let k = 0; k < n; k++) { const t = k / n, u = 1 - t; p.push([0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i])) } }, Q = (a, b, c, n) => B(a, a.map((v, i) => v + (b[i] - v) * 2 / 3), c.map((v, i) => v + (b[i] - v) * 2 / 3), c, n)
  const a = H * 0.05, r = H * 0.24, x0 = -W / 2, x1 = W / 2, g = H / 2 - a
  const testa = (l) => { const e = l * W / 2, b = e - l * r, c = e - l * r * 0.55, v = [[b, -l * g], [c, -l * g], [c, -l * H * 0.26], [e, -l * H * 0.2], [e - l * 0.004, 0], [e, l * H * 0.2], [c, l * H * 0.26], [c, l * g], [b, l * g]]; Q(v[0], v[1], v[2], 5); Q(v[2], v[3], v[4], 5); Q(v[4], v[5], v[6], 5); Q(v[6], v[7], v[8], 5) }
  testa(1); B([x1 - r, g], [x1 - W * 0.3, g - a * 0.8], [x0 + W * 0.3, g + a * 0.6], [x0 + r, g], 8); testa(-1); B([x0 + r, -g], [x0 + W * 0.3, -g + a * 0.6], [x1 - W * 0.3, -g - a * 0.8], [x1 - r, -g], 8)
  return p
}
/** Due faretti a collo d'oca sopra l'insegna. */
function faretti(C, M, W, y) {
  C.lume?.(0, y + 0.12, 0.42, Math.max(0.8, W * 0.36), '#ffd9a6', { giu: 1, forza: 1.7 }) // i due fanno un chiarore solo
  for (const l of [-1, 1]) { const x = l * W * 0.27
    C.tondo([x, y + 0.05, -0.02], [x, y + 0.05, 0.012], 0.034, M.ferroA, 10); C.tondo([x, y + 0.05, 0], [x, y + 0.2, 0.09], 0.0085, M.ferroA, 6); C.tondo([x, y + 0.2, 0.09], [x, y + 0.23, 0.2], 0.0085, M.ferroA, 6); C.tondo([x, y + 0.23, 0.2], [x, y + 0.19, 0.27], 0.0085, M.ferroA, 6)
    C.tondo([x, y + 0.2, 0.265], [x, y + 0.11, 0.245], 0.024, M.ferroA, 12, 0.066); C.tondo([x, y + 0.125, 0.25], [x, y + 0.108, 0.246], 0.044, M.luce, 10) }
}
const marrone = (c) => c.r > c.b * 1.9 && c.r > c.g * 1.25 && c.r < 0.34 && c.g > c.b * 0.9
/** Una scritta di edile.js. Dà false se va dipinta: troppo piccola, corsiva o con segni che non ci sono. `spesso`, `materia` ('legno', 'metallo'…) e `faretti` si possono dire. */
export function scolpita(C, M, vero, w, x, y, z, o = {}) {
  const nome = nomeRifugio(vero), testo = nome === 'PANORAMA-HÜTTE' || nome === 'CHIOSCO-PANORAMA' ? nome.replace('-', ' - ') : nome, tipo = fonte(o), passo = LARGHE[testo] ?? 0, L = misura(testo, tipo, passo)
  if (!L || o.corsivo || o.abete || (o.sotto && !misura(o.sotto, tipo))) return false
  const H = w * (o.alto ?? 0.2), posto = testo === 'Kalcher-Alm' ? 0.6 : o.tavola ? 0.8 : 0.93, f = Math.min(w * posto / L, H * (o.sotto ? 0.62 : 1) * (o.tavola ? 0.78 : 0.94)); if (f < 0.062) return false
  const incisa = o.stile === 'incisa', c = M.T('tinta', o.colore ?? '#4a2d18').c, materia = o.materia ?? (marrone(c) && !incisa ? 'legno' : 'tinta'), m = M.T(materia, o.colore ?? '#4a2d18', { mosso: materia === 'legno' ? 0.07 : 0.015, neve: incisa ? 0 : 0.5 })
  if (materia === 'legno') m.c.multiplyScalar(2.3)
  C.entro(x, y, z, o.giro ?? 0, () => {
    if (o.fondo) {
      const p = o.tavola ? tavola(w, H) : [[-w / 2, -H / 2], [w / 2, -H / 2], [w / 2, H / 2], [-w / 2, H / 2]], S = [contorno(p)], l = M.T('legno', o.fondo, { mosso: 0.05, neve: 0.7 }); l.c.multiplyScalar(1.45); const tav = Math.floor(caso(C.n * 1.9) * TAVOLE), u = ([X, Y]) => [X / METRI.legno, (tav + 0.12 + 0.76 * (Y / H + 0.5)) / TAVOLE]
      solido(C, l, S, 1, 0, 0, -0.064, 0, 0.012, { u })
      C.in(1, () => { // il solco lungo il bordo e i due bulloni
        const a = H * 0.055, F = C.foglio(l), buio = C.tinta(l).map((v, i) => (i < 3 ? v * 0.34 : 0)), G = S[0], P = (q, r) => [q.a[0] - q.i[0] * r, q.a[1] - q.i[1] * r, 0.0012]
        for (let i = 0; i < G.length; i++) { const A = P(G[i], a), B = P(G[(i + 1) % G.length], a), D = P(G[(i + 1) % G.length], a + 0.009), E = P(G[i], a + 0.009), n = [-G[i].dopo[0] * 0.7, -G[i].dopo[1] * 0.7, 0.7]; C.tri(F, buio, A, B, D, n, n, Z, u(A), u(B), u(D)); C.tri(F, buio, A, D, E, n, Z, Z, u(A), u(D), u(E)) }
        for (const k of [-1, 1]) { C.tondo([k * (w / 2 - H * 0.27), 0, 0], [k * (w / 2 - H * 0.27), 0, 0.006], 0.021, M.ferroA, 12); C.tondo([k * (w / 2 - H * 0.27), 0, 0.006], [k * (w / 2 - H * 0.27), 0, 0.015], 0.0125, M.ferroA, 6) }
        if (o.faretti ?? (w >= 2.4 && testo !== 'Kalcher-Alm')) faretti(C, M, w, H / 2)
      })
    }
    const d = incisa ? 0.0016 : Math.min(0.075, Math.max(0.012, (o.spesso ?? (o.stile === 'rilievo' ? 0.14 : 0.09)) * f)), b = incisa ? f * 0.03 : Math.min(0.006, f * 0.016), Y = o.sotto ? H * (testo === 'Kalcher-Alm' ? 0.08 : 0.14) : 0 // là sopra passa la trave del portico
    riga(C, m, testo, tipo, f, 0, Y, -0.012, d, b, { passo, incisa }); if (o.sotto) riga(C, m, o.sotto, tipo, f * 0.46, 0, -H * 0.3, -0.012, d * 0.7, b * 0.6, { incisa })
  })
  return true
}

// ───────── Fuori dal cantiere delle case: una geometria sola, per le stazioni (stazioni.js)
/** Raccoglie i triangoli come fa il cantiere. */
function raccolta() { const p = [], n = []; return { p, n, foglio: () => null, tinta: () => null, tri(_, __, a, b, c, na, nb, nc) { p.push(...a, ...b, ...c); n.push(...na, ...nb, ...nc) }, geometria() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.type = 'PlaneGeometry'; return g } } }
const NUDO = { base: { userData: { metri: 1 } } }
/** Le lettere scatolate di una riga, centrate in (x, y): `f` corpo, `d` spessore. null se manca un segno. */
export function lettere3D(testo, tipo, f, x, y, d, b = Math.min(0.006, f * 0.016), passo = 0) {
  if (!misura(testo, tipo)) return null
  const R = raccolta(), { L, alto } = FORME[tipo]; let X = x - misura(testo, tipo, passo) * f / 2
  for (const c of legge(testo)) { if (L[c].length > 1) solido(R, NUDO, sagoma(tipo, c), f, X, y - alto / 2000 * f, 0, d, b); X += (L[c][0] / 1000 + passo) * f }
  return R.geometria()
}
/** Una sagoma qualsiasi (giri di punti [x, y], pieni antiorari) con lo stesso smusso delle lettere. */
export function sagoma3D(giri, f, x, y, d, b = 0.005) { const R = raccolta(); solido(R, NUDO, giri.map((g) => contorno(area(g) < 0 ? [...g].reverse() : g)), f, x, y, 0, d, b); return R.geometria() }
