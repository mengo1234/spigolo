// Un oggetto non entra mai in un altro. Le cose piccole (boccali, piatti, caschi, sci, posate) si toccano col guscio convesso della loro maglia vera, tutte insieme:
// fra loro, con quelle ancora in ordine sui tavoli, coi mobili caduti, coi triangoli fermi degli edifici, con la pedana e la neve.
// Il contatto si vede prima che succeda: di ogni coppia vicina si conosce la distanza, e in un passo nessuno può avvicinarsi più di quella.
//   involucro(T, quanti)      → { gusci: [{ P, r }], raggio }: la forma, da un elenco di triangoli rispetto al baricentro
//   forgia(T, come)           → la stessa forma a passi, un po' per fotogramma
//   vesti(c, forma, scala)    → il Corpo (urti-conti.js) prende quella forma
//   assesta(corpi, dt, amb)   → un passo di tutti. amb: { attorno(c), fermi, urtato(q, v, c) }
import { ConvexHull } from 'three/addons/math/ConvexHull.js'
import { Vector3 } from 'three'

const lungo = (v) => Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) // Math.hypot con lo spargimento costa dieci volte tanto
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), LATO = 0.5, PELLE = 0.0004, FACCIA = 0.0025, PASSO = 1 / 110
const VERSI = (n) => { const V = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; V[i * 3] = Math.cos(a) * r; V[i * 3 + 1] = y; V[i * 3 + 2] = Math.sin(a) * r } return V }
const TANTI = VERSI(320), POCHI = VERSI(46)

// ───────── La forma
const estremo = (P, n, x, y, z) => { let m = -1e9, k = 0; for (let i = 0; i < n; i++) { const d = P[i * 3] * x + P[i * 3 + 1] * y + P[i * 3 + 2] * z; if (d > m) { m = d; k = i } } return k }
/** Ogni quante ricerche si può dire basta: con una maglia da trentamila vertici sessantaquattro in fila fermavano il gioco per decine di millesimi. */
const pausa = (n, al) => Math.max(1, Math.min(al, Math.floor(40000 / n)))
/** I vertici che contano: quelli che sporgono di più, finché quel che resta fuori è meno di un millimetro. r: quanto resta fuori. */
function* sfronda(P, quanti, N = 320) {
  const n = P.length / 3, U = N === 320 ? TANTI : POCHI, E = new Int32Array(N), h = new Float64Array(N), ora = new Float64Array(N).fill(-1e9), lista = [], ogni = pausa(n, 64)
  for (let i = 0; i < N; i++) { if (i % ogni === ogni - 1 && n > 500) yield; const x = U[i * 3], y = U[i * 3 + 1], z = U[i * 3 + 2], k = (E[i] = estremo(P, n, x, y, z)); h[i] = P[k * 3] * x + P[k * 3 + 1] * y + P[k * 3 + 2] * z }
  const prendi = (k) => { lista.push(k); for (let i = 0; i < N; i++) { const d = P[k * 3] * U[i * 3] + P[k * 3 + 1] * U[i * 3 + 1] + P[k * 3 + 2] * U[i * 3 + 2]; if (d > ora[i]) ora[i] = d } }
  let r = 0; prendi(E[0]); for (;;) { let m = 0, i0 = 0; for (let i = 0; i < N; i++) if (h[i] - ora[i] > m) { m = h[i] - ora[i]; i0 = i } r = m; if (m < 0.0008 || lista.length >= quanti) break; prendi(E[i0]) }
  const V = new Float64Array(lista.length * 3); lista.forEach((k, i) => { for (let j = 0; j < 3; j++) V[i * 3 + j] = P[k * 3 + j] }); return { P: V, r }
}
/** I vertici una volta sola: una maglia li ripete sei volte. */
function* unici(L) { const visti = new Set(), R = []; for (let i = 0; i < L.length; i += 3) { const k = (Math.round(L[i] * 4000) + 32768) * 4294967296 + (Math.round(L[i + 1] * 4000) + 32768) * 65536 + Math.round(L[i + 2] * 4000) + 32768; if (!visti.has(k)) { visti.add(k); R.push(L[i], L[i + 1], L[i + 2]) } if (i % 9000 === 8997) yield } return Float64Array.from(R) }
const facce = (V) => { try { return new ConvexHull().setFromPoints(Array.from({ length: V.length / 3 }, (_, i) => new Vector3(V[i * 3], V[i * 3 + 1], V[i * 3 + 2]))).faces } catch { return [] } }
function volume(V) { let v = 0; for (const f of facce(V)) { let e = f.edge.next; const a = f.edge.head().point; do { const b = e.head().point, c = e.next.head().point; v += a.dot(b.clone().cross(c)) / 6; e = e.next } while (e.next !== f.edge) } return Math.abs(v) }
/** Una punta sottile può sfuggire fra un verso e l'altro: si guarda oltre ogni faccia, e chi ne esce entra nel guscio. */
function* completa(P, S, quanti) {
  const n = P.length / 3, ogni = pausa(n, 48); let V = S.P, r = 0; for (let giro = 0; giro < 4; giro++) {
    const nuovi = new Map(), Q = facce(V); let passi = 0; r = 0; yield; for (const f of Q) { if (++passi % ogni === 0 && n > 500) yield; const N = f.normal, k = estremo(P, n, N.x, N.y, N.z), d = P[k * 3] * N.x + P[k * 3 + 1] * N.y + P[k * 3 + 2] * N.z - f.constant; if (d > r) r = d; if (d > 0.0008) nuovi.set(k, Math.max(d, nuovi.get(k) ?? 0)) }
    if (!nuovi.size || V.length / 3 >= quanti || giro === 3) break; const L = [...nuovi].sort((a, b) => b[1] - a[1]).slice(0, Math.min(quanti - V.length / 3, 14)), W = new Float64Array(V.length + L.length * 3); W.set(V); L.forEach(([k], i) => { for (let j = 0; j < 3; j++) W[V.length + i * 3 + j] = P[k * 3 + j] }); V = W
  } return { P: V, r: Math.min(r, 0.003) }
}
const radi = (L) => { const t = Math.max(1, Math.ceil(L.length / 3 / 900)); if (t === 1) return L; const R = []; for (let i = 0; i < L.length; i += t * 3) R.push(L[i], L[i + 1], L[i + 2]); return R } // per scegliere dove dividere basta un campione
/** I triangoli di qua e di là da un taglio. Si contano prima: con gli elenchi che crescono erano megabyte buttati a ogni fotogramma. */
function taglia(L, k, m) { const di = (i) => (L[i + k] + L[i + 3 + k] + L[i + 6 + k]) / 3 < m; let n = 0; for (let i = 0; i < L.length; i += 9) if (di(i)) n += 9; const X = new Float64Array(n), Y = new Float64Array(L.length - n); let x = 0, y = 0; for (let i = 0; i < L.length; i += 9) if (di(i)) for (let j = 0; j < 9; j++) X[x++] = L[i + j]; else for (let j = 0; j < 9; j++) Y[y++] = L[i + j]; return [X, Y] }
/** T: triangoli, nove numeri l'uno. Un oggetto cavo o fatto di due (scarponi, guanti, sci con l'attacco) si divide finché ci si guadagna. */
export function* forgia(T, { vertici = 84, parti = 4 } = {}) {
  const fatti = [], dividi = function* (L, posti) {
    const U = yield* unici(L), S = yield* completa(U, yield* sfronda(U, vertici >> 1), vertici); if (posti > 1 && L.length > 90) { const V = volume((yield* sfronda(S.P, 24, 46)).P); let meglio = null
      const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < L.length; i++) { const k = i % 3; a[k] = Math.min(a[k], L[i]); b[k] = Math.max(b[k], L[i]) }
      for (let k = 0; k < 3; k++) { if (b[k] - a[k] < 0.05) continue; for (const t of [0.5, 0.33, 0.67]) { const m = a[k] + (b[k] - a[k]) * t, [X, Y] = taglia(L, k, m); if (X.length < 36 || Y.length < 36) continue; yield; const v = volume((yield* sfronda(radi(X), 24, 46)).P) + volume((yield* sfronda(radi(Y), 24, 46)).P); if (!meglio || v < meglio.v) meglio = { v, X, Y } } }
      if (meglio && meglio.v < V * 0.74) { const n = posti >> 1; yield* dividi(meglio.X, n); yield* dividi(meglio.Y, posti - n); return } }
    fatti.push(S) }
  yield* dividi(T, parti); let raggio = 0.01; for (const g of fatti) for (let i = 0; i < g.P.length; i += 3) raggio = Math.max(raggio, Math.hypot(g.P[i], g.P[i + 1], g.P[i + 2]) + g.r); return { gusci: fatti, raggio }
}
/** Tutto insieme; `forgia` è la stessa cosa a passi di un paio di millesimi, per farla prima che serva. */
export function involucro(T, come) { const f = forgia(T, come); let q = f.next(); while (!q.done) q = f.next(); return q.value }
const guscioDi = (P, r) => ({ P, r, n: P.length / 3, W: new Float64Array(P.length), b: new Float64Array(6) })
export function vesti(c, F, scala = [1, 1, 1]) { c.gusci = F.gusci.map((g) => guscioDi(g.P.map((v, i) => v * scala[i % 3]), g.r * Math.max(...scala.map(Math.abs)))); c.raggio = F.raggio * Math.max(...scala.map(Math.abs)); c.visto = null; return c }
/** Un mobile caduto è fatto di assi, gambe e traverse: ogni pezzo staccato della maglia è un guscio suo, con i suoi assi. T: come in involucro. */
export function pezzi(T) { const g = pezziPiano(T); let q = g.next(); while (!q.done) q = g.next(); return q.value }
/** Lo stesso, un'asse per volta: mobili.js lo dà a `c.passi`, e un tavolo intero non ferma più il fotogramma. */
export function* pezziPiano(T) {
  const n = T.length / 3, capo = new Int32Array(n), nota = new Map(), su = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }
  for (let i = 0; i < n; i++) { const k = (Math.round(T[i * 3] * 1000) + 32768) * 4294967296 + (Math.round(T[i * 3 + 1] * 1000) + 32768) * 65536 + Math.round(T[i * 3 + 2] * 1000) + 32768; capo[i] = nota.get(k) ?? (nota.set(k, i), i) }
  for (let i = 0; i < n; i += 3) for (const j of [i + 1, i + 2]) { const a = su(i), b = su(j); if (a !== b) capo[b] = a }
  const L = new Map(); for (let i = 0; i < n; i += 3) { const k = su(i); let l = L.get(k); if (!l) L.set(k, (l = [])); for (let j = 0; j < 9; j++) l.push(T[i * 3 + j]) }
  yield; const R = []; for (const l of L.values()) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < l.length; i++) { const k = i % 3; if (l[i] < a[k]) a[k] = l[i]; if (l[i] > b[k]) b[k] = l[i] } if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 0.012) continue
    let m = 0, A = POSATI; for (let i = 0; i < l.length; i += 9) { const u = [l[i + 3] - l[i], l[i + 4] - l[i + 1], l[i + 5] - l[i + 2]], v = [l[i + 6] - l[i], l[i + 7] - l[i + 1], l[i + 8] - l[i + 2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = Math.hypot(...N); if (s <= m) continue; m = s; const w = [l[i + 6] - l[i + 3], l[i + 7] - l[i + 4], l[i + 8] - l[i + 5]], d = [u, v, w].sort((p, q) => Math.hypot(...p) - Math.hypot(...q))[1], e = Math.hypot(...d), x = N.map((q) => q / s), y = d.map((q) => q / e); A = [x, y, [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]] } // la faccia più grande e il suo lato lungo
    for (const g of (yield* forgia(l, { vertici: 28, parti: l.length > 700 ? 8 : 1 })).gusci) R.push({ ...g, A }); yield
  } return R
}
const aScatole = (c) => c.pezzi.map((s) => { const P = new Float64Array(24); for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = s.c[k] + (i & 1 ? 1 : -1) * s.m[0] * s.A[0][k] + (i & 2 ? 1 : -1) * s.m[1] * s.A[1][k] + (i & 4 ? 1 : -1) * s.m[2] * s.A[2][k]; return { P, r: 0, A: s.A } })
const pronte = (L) => L.map((g) => Object.assign(guscioDi(g.P, g.r), { A: g.A }))
/** La forma esatta di un mobile caduto costa: se ne prepara un poco per volta (turno: quanti passi per giro). Intanto valgono le scatole con cui tocca già il terreno. */
let turno = 0
const TURNO = 5, veri = (c) => { if (c.scatoloni) return c.scatoloni
  if (c.passi && c.pezzi) { c.forma ??= c.passi(); while (turno-- > 0) { const q = c.forma.next(); if (q.done) { c.forma = null; return (c.scatoloni = pronte(q.value)) } } return (c.grezzi ??= pronte(aScatole(c))) }
  return (c.scatoloni = pronte(c.veri?.() ?? aScatole(c))) }
/** Porta i vertici nel mondo. */
function posiziona(gusci, p, q) {
  const [x, y, z, w] = q, a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - w * z), c = 2 * (x * z + w * y), d = 2 * (x * y + w * z), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - w * x), g = 2 * (x * z - w * y), h = 2 * (y * z + w * x), i = 1 - 2 * (x * x + y * y)
  for (const G of gusci) { const { P, W, b: B, r } = G; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let k = 0; k < P.length; k += 3) { const u = P[k], v = P[k + 1], t = P[k + 2], X = p[0] + a * u + b * v + c * t, Y = p[1] + d * u + e * v + f * t, Z = p[2] + g * u + h * v + i * t; W[k] = X; W[k + 1] = Y; W[k + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z } B[0] = x0 - r; B[1] = y0 - r; B[2] = z0 - r; B[3] = x1 + r; B[4] = y1 + r; B[5] = z1 + r }
}
/** Un oggetto fermo, dalla sua matrice. */
export function fermo(F, m) { const e = m.elements, gusci = F.gusci.map((g) => { const G = guscioDi(new Float64Array(g.P.length), g.r); for (let k = 0; k < g.P.length; k += 3) { const x = g.P[k], y = g.P[k + 1], z = g.P[k + 2]; for (let j = 0; j < 3; j++) G.P[k + j] = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j] } return G }); posiziona(gusci, [0, 0, 0], [0, 0, 0, 1]); const l = Math.hypot(e[0], e[1], e[2]) || 1, A = [0, 4, 8].map((i) => [e[i] / l, e[i + 1] / l, e[i + 2] / l]); for (const g of gusci) g.assi = A; return { gusci, b: tutto(gusci) } }
const tutto = (L) => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const g of L) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], g.b[k]); b[k + 3] = Math.max(b[k + 3], g.b[k + 3]) } return b }
const lontane = (a, b, g) => a[0] > b[3] + g || b[0] > a[3] + g || a[1] > b[4] + g || b[1] > a[4] + g || a[2] > b[5] + g || b[2] > a[5] + g

// ───────── La distanza fra due forme convesse (GJK). Torna [distanza, verso da B ad A], o distanza −1 se si toccano già.
const SX = new Float64Array(12), VV = new Float64Array(3); let quantiS = 0
export { VV as verso }
const tieni = (...i) => { const c = i.map((k) => [SX[k * 3], SX[k * 3 + 1], SX[k * 3 + 2]]); c.forEach((p, k) => { SX[k * 3] = p[0]; SX[k * 3 + 1] = p[1]; SX[k * 3 + 2] = p[2] }); quantiS = i.length }
/** Il punto più vicino all'origine sul triangolo i j k: [x, y, z, quali vertici servono]. */
function sulTriangolo(i, j, k) {
  const ax = SX[i * 3], ay = SX[i * 3 + 1], az = SX[i * 3 + 2], bx = SX[j * 3], by = SX[j * 3 + 1], bz = SX[j * 3 + 2], cx = SX[k * 3], cy = SX[k * 3 + 1], cz = SX[k * 3 + 2], ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az
  const d1 = -(ux * ax + uy * ay + uz * az), d2 = -(vx * ax + vy * ay + vz * az); if (d1 <= 0 && d2 <= 0) return [ax, ay, az, [i]]; const d3 = -(ux * bx + uy * by + uz * bz), d4 = -(vx * bx + vy * by + vz * bz); if (d3 >= 0 && d4 <= d3) return [bx, by, bz, [j]]
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const t = d1 / (d1 - d3 || 1); return [ax + ux * t, ay + uy * t, az + uz * t, [i, j]] } const d5 = -(ux * cx + uy * cy + uz * cz), d6 = -(vx * cx + vy * cy + vz * cz); if (d6 >= 0 && d5 <= d6) return [cx, cy, cz, [k]]
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const t = d2 / (d2 - d6 || 1); return [ax + vx * t, ay + vy * t, az + vz * t, [i, k]] } const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const t = (d4 - d3) / (d4 - d3 + d5 - d6 || 1); return [bx + (cx - bx) * t, by + (cy - by) * t, bz + (cz - bz) * t, [j, k]] }
  const f = 1 / (va + vb + vc || 1), v = vb * f, w = vc * f; return [ax + ux * v + vx * w, ay + uy * v + vy * w, az + uz * v + vz * w, [i, j, k]]
}
const modulo = (p) => p[0] * p[0] + p[1] * p[1] + p[2] * p[2]
export function distanza(A, na, B, nb, da = null) {
  let vx = da ? da[0] : A[0] - B[0], vy = da ? da[1] : A[1] - B[1], vz = da ? da[2] : A[2] - B[2]; quantiS = 0; let vv = 1e18
  for (let giro = 0; giro < 28; giro++) {
    const a = estremo(A, na, -vx, -vy, -vz) * 3, b = estremo(B, nb, vx, vy, vz) * 3, wx = A[a] - B[b], wy = A[a + 1] - B[b + 1], wz = A[a + 2] - B[b + 2]
    if (giro) { const passo = vv - (vx * wx + vy * wy + vz * wz); if (passo <= 1e-7 * vv + 1e-13) break; let gia = false; for (let k = 0; k < quantiS && !gia; k++) gia = Math.abs(SX[k * 3] - wx) + Math.abs(SX[k * 3 + 1] - wy) + Math.abs(SX[k * 3 + 2] - wz) < 1e-12; if (gia) break }
    const s = quantiS++; SX[s * 3] = wx; SX[s * 3 + 1] = wy; SX[s * 3 + 2] = wz; let r
    if (quantiS === 1) r = [wx, wy, wz, [0]]
    else if (quantiS === 2) { const ux = SX[3] - SX[0], uy = SX[4] - SX[1], uz = SX[5] - SX[2], l = ux * ux + uy * uy + uz * uz, t = limita(-(ux * SX[0] + uy * SX[1] + uz * SX[2]) / (l || 1), 0, 1); r = [SX[0] + ux * t, SX[1] + uy * t, SX[2] + uz * t, t <= 0 ? [0] : t >= 1 ? [1] : [0, 1]] }
    else if (quantiS === 3) r = sulTriangolo(0, 1, 2)
    else { r = null; let dentro = true; for (const [i, j, k, o] of [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0]]) { const ux = SX[j * 3] - SX[i * 3], uy = SX[j * 3 + 1] - SX[i * 3 + 1], uz = SX[j * 3 + 2] - SX[i * 3 + 2], wx = SX[k * 3] - SX[i * 3], wy = SX[k * 3 + 1] - SX[i * 3 + 1], wz = SX[k * 3 + 2] - SX[i * 3 + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, d0 = -(SX[i * 3] * nx + SX[i * 3 + 1] * ny + SX[i * 3 + 2] * nz), d1 = (SX[o * 3] - SX[i * 3]) * nx + (SX[o * 3 + 1] - SX[i * 3 + 1]) * ny + (SX[o * 3 + 2] - SX[i * 3 + 2]) * nz; if (d0 * d1 > 0 && Math.abs(d1) > 1e-16) continue; dentro = false; const t = sulTriangolo(i, j, k); if (!r || modulo(t) < modulo(r)) r = t } if (dentro) return -1 }
    const m = modulo(r); if (m < 1e-13) return -1; if (m >= vv * (1 - 1e-12)) break; vx = r[0]; vy = r[1]; vz = r[2]; vv = m; tieni(...r[3])
  }
  const l = Math.sqrt(vv); VV[0] = vx / l; VV[1] = vy / l; VV[2] = vz / l; return l
}
/** Gli assi di un corpo nel mondo, per colonne. */
const assi = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)], [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)], [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)]]
/** Si toccano già: il verso in cui A esce da B col giro più corto. suo: un verso da non contraddire (la faccia di un muro). U, W: gli assi dei due; per sci e bastoncini incrociati il verso buono è lì. Torna quanto (in VV il verso). */
function esce(A, na, B, nb, prima, suo, U, W) {
  let m = 1e9, bx = 0, by = 1, bz = 0; const prova = (x, y, z, sconto = 1) => { if (suo && x * suo[0] + y * suo[1] + z * suo[2] < 0.02) return; const a = estremo(A, na, -x, -y, -z) * 3, b = estremo(B, nb, x, y, z) * 3, d = (B[b] - A[a]) * x + (B[b + 1] - A[a + 1]) * y + (B[b + 2] - A[a + 2]) * z; if (d * sconto < m) { m = d * sconto; bx = x; by = y; bz = z } }
  if (suo) prova(...suo); if (prima) prova(...prima, 0.8); for (let i = 0; i < 46; i++) prova(POCHI[i * 3], POCHI[i * 3 + 1], POCHI[i * 3 + 2]); prova(0, 1, 0, 0.9)
  for (const L of [U, W]) for (const a of L) { prova(a[0], a[1], a[2]); prova(-a[0], -a[1], -a[2]) }
  for (const a of U) for (const b of W) { let x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; const l = Math.hypot(x, y, z); if (l < 0.02) continue; x /= l; y /= l; z /= l; prova(x, y, z); prova(-x, -y, -z) }
  for (let k = 0.24; k > 0.007; k *= 0.5) { const x = bx, y = by, z = bz, [t, s] = base([x, y, z]); for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const X = x + t[0] * a + s[0] * b, Y = y + t[1] * a + s[1] * b, Z = z + t[2] * a + s[2] * b, l = Math.hypot(X, Y, Z); prova(X / l, Y / l, Z / l) } }
  VV[0] = bx; VV[1] = by; VV[2] = bz; const a = estremo(A, na, -bx, -by, -bz) * 3, b = estremo(B, nb, bx, by, bz) * 3; return (B[b] - A[a]) * bx + (B[b + 1] - A[a + 1]) * by + (B[b + 2] - A[a + 2]) * bz
}
const base = (n) => { const a = Math.abs(n[0]) < 0.6 ? [1, 0, 0] : [0, 1, 0], t = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], l = Math.hypot(...t); t[0] /= l; t[1] /= l; t[2] /= l; return [t, [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]] }

const POSATI = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], latiDi = (T, n) => [n, ...[0, 3, 6].map((i) => { const j = (i + 3) % 9, v = [T[j] - T[i], T[j + 1] - T[i + 1], T[j + 2] - T[i + 2]], l = Math.hypot(...v) || 1; return v.map((x) => x / l) })]

// ───────── Dove si toccano: la faccia (o lo spigolo, o la punta) dell'uno tagliata con quella dell'altro
/** I punti di P più avanti lungo s·n, come poligono nel piano (t, u): [[a, b, h], …]. */
function facciata(P, n, N, s, t, u) {
  let m = -1e9; for (let i = 0; i < n; i++) { const h = s * (P[i * 3] * N[0] + P[i * 3 + 1] * N[1] + P[i * 3 + 2] * N[2]); if (h > m) m = h }
  const L = []; for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], h = x * N[0] + y * N[1] + z * N[2]; if (s * h > m - FACCIA) L.push([x * t[0] + y * t[1] + z * t[2], x * u[0] + y * u[1] + z * u[2], h]) }
  if (L.length > 2) { // l'inviluppo nel piano, in senso antiorario
    L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const giro = (l) => { const h = []; for (const p of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 1e-10) h.pop(); h.push(p) } h.pop(); return h }, H = giro(L).concat(giro([...L].reverse())); if (H.length > 2) return { L: H, m: s * m } ; L.length = 0; L.push(...H) }
  const e = 0.0003; if (L.length < 2) { const [a, b, h] = L[0]; return { L: [[a - e, b - e, h], [a + e, b - e, h], [a + e, b + e, h], [a - e, b + e, h]], m: s * m } }
  const [p, q] = L, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, x = dy / l * e, y = -dx / l * e; return { L: [[p[0] + x, p[1] + y, p[2]], [q[0] + x, q[1] + y, q[2]], [q[0] - x, q[1] - y, q[2]], [p[0] - x, p[1] - y, p[2]]], m: s * m }
}
/** L'altezza della facciata sopra un suo punto: è quasi piana, si va col piano dei suoi tre angoli più larghi. */
function piana(F) { const { L } = F; if (L.length < 3) return () => F.m; let a = L[0], b = a, c = a, m = 0; for (const p of L) { const d = (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2; if (d > m) { m = d; b = p } } m = 0; for (const p of L) { const d = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])); if (d > m) { m = d; c = p } } if (m < 2e-5) { const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1; return (x, y) => a[2] + (b[2] - a[2]) * limita(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l, 0, 1) } const D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return (x, y) => { const s = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / D, t = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / D; return a[2] + (b[2] - a[2]) * s + (c[2] - a[2]) * t } }
function ritaglia(S, T) { let L = S; for (let i = 0; i < T.length && L.length; i++) { const a = T[i], b = T[(i + 1) % T.length], dx = b[0] - a[0], dy = b[1] - a[1], f = (p) => dx * (p[1] - a[1]) - dy * (p[0] - a[0]), R = []; for (let k = 0; k < L.length; k++) { const p = L[k], q = L[(k + 1) % L.length], u = f(p), v = f(q); if (u >= -1e-9) R.push(p); if (u >= -1e-9 !== v >= -1e-9) { const t = u / (u - v); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } L = R } return L }
/** I punti del contatto lungo N (da B ad A): [[x, y, z, quanto distano], …], al massimo quattro. */
function punti(A, na, B, nb, N, r, fuori) {
  const [t, u] = base(N), a = facciata(A, na, N, -1, t, u), b = facciata(B, nb, N, 1, t, u), ha = piana(a), hb = piana(b), L = ritaglia(a.L, b.L), S = a.m - b.m
  let Q = L.map(([x, y]) => { const p = limita(ha(x, y), a.m, a.m + FACCIA), q = limita(hb(x, y), b.m - FACCIA, b.m); return [x, y, (p + q) / 2, p - q - r] }); if (!Q.length) { if (fuori) return []; const c = (P) => { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1] } return [x / P.length, y / P.length] }, p = c(a.L), q = c(b.L), g = a.L.length > b.L.length || largo(a.L) > largo(b.L) ? q : p; Q = [[...g, (a.m + b.m) / 2, S - r]] }
  return scelta(Q).map(([x, y, h, d]) => [t[0] * x + u[0] * y + N[0] * h, t[1] * x + u[1] * y + N[1] * h, t[2] * x + u[2] * y + N[2] * h, d])
}
const largo = (L) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of L) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]) } return b - a + d - c }
/** Quattro bastano: il più dentro, il più lontano da lui, e i due più larghi ai lati. Prima fra quelli che toccano già, così un fondo bombato non affonda dondolando sui bordi; poi due larghi per il resto. */
function scelta(Q) {
  if (Q.length < 5) return Q; let a = Q[0]; for (const q of Q) if (q[3] < a[3]) a = q; const vicini = Q.filter((q) => q[3] < a[3] + 0.003), R = quattro(vicini, a); if (vicini.length === Q.length) return R
  let b = null, m = 1e-4; for (const q of Q) { let d = 1e9; for (const k of R) d = Math.min(d, (q[0] - k[0]) ** 2 + (q[1] - k[1]) ** 2); if (d > m) { m = d; b = q } } if (!b) return R; R.push(b); let c = null; m = 1e-4
  for (const q of Q) { let d = 1e9; for (const k of R) d = Math.min(d, (q[0] - k[0]) ** 2 + (q[1] - k[1]) ** 2); if (d > m) { m = d; c = q } } if (c) R.push(c); return R
}
function quattro(Q, a) {
  const via = (f) => { let m = 1e-9, k = null; for (const q of Q) { const d = f(q); if (d > m) { m = d; k = q } } return k }, b = via((q) => (q[0] - a[0]) ** 2 + (q[1] - a[1]) ** 2); if (!b) return [a]
  const f = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); return [a, b, via(f), via((q) => -f(q))].filter(Boolean)
}

/** La pedana intera, per chi ci sta a cavallo. */
function bordo(k) { const e = k.inv, l = e[0] * e[0] + e[8] * e[8], P = new Float64Array(24), [ox, oz] = [-(e[0] * e[12] + e[2] * e[14]) / l, -(e[8] * e[12] + e[10] * e[14]) / l]; for (let i = 0; i < 8; i++) { const u = (i & 1 ? 1 : -1) * k.w / 2, v = (i & 4 ? 1 : -1) * k.d / 2; P[i * 3] = ox + (e[0] * u + e[2] * v) / l; P[i * 3 + 1] = k.y - (i & 2 ? 0 : 2); P[i * 3 + 2] = oz + (e[8] * u + e[10] * v) / l } const g = guscioDi(P, 0), s = Math.sqrt(l); posiziona([g], [0, 0, 0], [0, 0, 0, 1]); g.assi = [[e[0] / s, 0, e[8] / s], [0, 1, 0], [e[2] / s, 0, e[10] / s]]; return g }

// ───────── I triangoli fermi attorno a un oggetto, una volta per fotogramma
function vicini(c, zuppe, g) {
  const L = [], b = c.b; for (const z of zuppe) {
    if (!z.pronta) z.avanti(); const { S, visti } = z, giro = ++z.giro, x0 = b[0] - g, x1 = b[3] + g, y0 = b[1] - g, y1 = b[4] + g, z0 = b[2] - g, z1 = b[5] + g
    for (let i = Math.floor(x0 / LATO); i <= Math.floor(x1 / LATO); i++) for (let j = Math.floor(z0 / LATO); j <= Math.floor(z1 / LATO); j++) { const C = z.facce(i, j); if (!C) continue; for (const k of C) { if (visti[k] === giro) continue; visti[k] = giro; const o = k * 6; if (S[o] > x1 || S[o + 3] < x0 || S[o + 1] > y1 || S[o + 4] < y0 || S[o + 2] > z1 || S[o + 5] < z0 || !z.vivo(k)) continue; let m = z.pronti.get(k); if (!m) { const p = k * 13; z.pronti.set(k, (m = { T: Float64Array.from(z.T.subarray(p, p + 9)), n: [z.T[p + 9], z.T[p + 10], z.T[p + 11]], b: S.subarray(o, o + 6), prima: null })) } L.push(m) } }
  } return L
}

// ───────── Un passo
const suo = (c) => { c.assi = assi(c.q); const [a, b, d] = c.I, [x, y, z, w] = c.q, R = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], i = [1 / a, 1 / b, 1 / d], K = (c.K ??= new Float64Array(9)); for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) K[r * 3 + s] = R[r * 3] * i[0] * R[s * 3] + R[r * 3 + 1] * i[1] * R[s * 3 + 1] + R[r * 3 + 2] * i[2] * R[s * 3 + 2] }
/** L'inverso della massa che si sente in un punto r lungo n; in E il giro che prende. */
function sente(c, rx, ry, rz, n, E) { const K = c.K, a = ry * n[2] - rz * n[1], b = rz * n[0] - rx * n[2], d = rx * n[1] - ry * n[0], x = (E[0] = K[0] * a + K[1] * b + K[2] * d), y = (E[1] = K[3] * a + K[4] * b + K[5] * d), z = (E[2] = K[6] * a + K[7] * b + K[8] * d); return 1 / c.massa + a * x + b * y + d * z }
const gira = (q, x, y, z) => { const [a, b, c, d] = q; q[0] = a + 0.5 * (x * d + y * c - z * b); q[1] = b + 0.5 * (y * d + z * a - x * c); q[2] = c + 0.5 * (z * d + x * b - y * a); q[3] = d - 0.5 * (x * a + y * b + z * c); const l = Math.hypot(q[0], q[1], q[2], q[3]); q[0] /= l; q[1] /= l; q[2] /= l; q[3] /= l }
/** Un punto del corpo l nel mondo (in O), e viceversa. */
const porta = (c, l, O) => { const [a, b, d, w] = c.q, x = l[0], y = l[1], z = l[2], i = 2 * (b * z - d * y), j = 2 * (d * x - a * z), k = 2 * (a * y - b * x); O[0] = c.p[0] + x + w * i + b * k - d * j; O[1] = c.p[1] + y + w * j + d * i - a * k; O[2] = c.p[2] + z + w * k + a * j - b * i; return O }
const torna = (c, x, y, z, O) => { const q = c.q, a = -q[0], b = -q[1], d = -q[2], w = q[3], i = 2 * (b * z - d * y), j = 2 * (d * x - a * z), k = 2 * (a * y - b * x); O[0] = x + w * i + b * k - d * j; O[1] = y + w * j + d * i - a * k; O[2] = z + w * k + a * j - b * i }
const PA = [0, 0, 0], PB = [0, 0, 0]

const SCORTA = []; let usati = 0 // i contatti si riusano: migliaia al secondo, il telefono si fermerebbe a buttarli
/** Un contatto da risolvere. a: chi si muove; b: l'altro (null: fermo; se `duro` si sposta ma non sente niente: un mobile, chi dorme). */
function contatto(a, b, mosso, N, P, attrito, molla, duro) {
  const [x, y, z, d] = P, [t, u] = base(N), k = (SCORTA[usati++] ??= { ra: [0, 0, 0], rr: [0, 0, 0], la: [0, 0, 0], lb: [0, 0, 0], D: [0, 1, 2].map(() => ({ n: null, m: 0, Ea: [0, 0, 0], Eb: [0, 0, 0], j: 0 })) }), ra = k.ra, rb = b ? k.rr : null
  k.a = a; k.b = b; k.mosso = mosso; k.N = N; k.d = d; k.rb = rb; k.attrito = attrito; k.molla = molla; k.duro = duro; k.jn = 0; ra[0] = x - a.p[0]; ra[1] = y - a.p[1]; ra[2] = z - a.p[2]; if (b) { rb[0] = x - b.p[0]; rb[1] = y - b.p[1]; rb[2] = z - b.p[2] }
  k.D[0].n = N; k.D[1].n = t; k.D[2].n = u; for (const D of k.D) { D.j = 0; D.m = sente(a, ra[0], ra[1], ra[2], D.n, D.Ea); if (mosso) D.m += sente(b, rb[0], rb[1], rb[2], D.n, D.Eb) }
  const meta = d / 2, lb = k.lb; torna(a, ra[0] + N[0] * meta, ra[1] + N[1] * meta, ra[2] + N[2] * meta, k.la); if (b) torna(b, rb[0] - N[0] * meta, rb[1] - N[1] * meta, rb[2] - N[2] * meta, lb); else { lb[0] = x - N[0] * meta; lb[1] = y - N[1] * meta; lb[2] = z - N[2] * meta }
  k.vn = -relativa(k, N); k.botta = Math.max(0, k.vn); return k
}
function relativa({ a, b, ra, rb }, n) { let s = (a.v[0] + a.w[1] * ra[2] - a.w[2] * ra[1]) * n[0] + (a.v[1] + a.w[2] * ra[0] - a.w[0] * ra[2]) * n[1] + (a.v[2] + a.w[0] * ra[1] - a.w[1] * ra[0]) * n[2]; if (b) s -= (b.v[0] + b.w[1] * rb[2] - b.w[2] * rb[1]) * n[0] + (b.v[1] + b.w[2] * rb[0] - b.w[0] * rb[2]) * n[1] + (b.v[2] + b.w[0] * rb[1] - b.w[1] * rb[0]) * n[2]; return s }
function spinge(k, D, j) { const { a, b } = k, { n, Ea, Eb } = D, i = j / a.massa; a.v[0] += n[0] * i; a.v[1] += n[1] * i; a.v[2] += n[2] * i; a.w[0] += Ea[0] * j; a.w[1] += Ea[1] * j; a.w[2] += Ea[2] * j; if (k.mosso) { const h = j / b.massa; b.v[0] -= n[0] * h; b.v[1] -= n[1] * h; b.v[2] -= n[2] * h; b.w[0] -= Eb[0] * j; b.w[1] -= Eb[1] * j; b.w[2] -= Eb[2] * j } }

/** corpi: tutte le cose piccole, anche chi dorme. amb: attorno(c) → come in appoggi.js; fermi: [{ gusci, b, q }] le cose in ordine; urtato(q, v, c): una di quelle è stata colpita. */
export function assesta(corpi, dt, amb) {
  turno = TURNO;  const vivi = corpi.filter((c) => !c.dorme); if (!vivi.length) return; for (const c of corpi) { c.vivo = !c.dorme; if (c.dorme) c.corre = 0 } vivi.forEach((c, i) => { c.ordine = i }); dt = Math.min(dt, 0.05); const n = Math.max(1, Math.ceil(dt / (vivi.length < 16 && vivi.some((c) => lungo(c.v) + lungo(c.w) * c.raggio > 1.5) ? PASSO : PASSO * 2) - 0.01)), H = dt / n
  for (const c of corpi) if (!c.dorme || c.visto !== c.p[0] + c.p[1] * 7 + c.p[2] * 13) { posiziona(c.gusci, c.p, c.q); c.b = tutto(c.gusci); c.visto = c.p[0] + c.p[1] * 7 + c.p[2] * 13; c.assi = null }
  // chi può toccare chi, in tutto il fotogramma
  const coppie = [], grossi = new Set(); for (const [i, c] of vivi.entries()) {
    const A = amb.attorno(c), { p, v, mezzi } = c, g = (c.corre = (lungo(v) + 9.81 * dt) * dt + Math.min(0.3, lungo(c.w) * c.raggio * dt)) + 0.012, e = 0.35, H0 = A.altezza, h = H0(p[0], p[2]), gx = (H0(p[0] + e, p[2]) - H0(p[0] - e, p[2])) / (2 * e), gz = (H0(p[0], p[2] + e) - H0(p[0], p[2] - e)) / (2 * e), l = Math.hypot(gx, 1, gz)
    const soffice = limita(A.neve?.(p[0], p[2]) ?? 0, 0, 1), [M0, M1, M2] = [...mezzi].sort((a, b) => b - a), peso = c.massa * 9.81 / (4 * M0 * M1), posato = Math.min(0.75 * (M1 + M2), limita(peso / 45000, 0.004, 0.03) * (1 - soffice) + limita(peso / 4200, 0.03, 0.26) * soffice); c.scavo = c.scavo === undefined ? 0 : c.scavo + (posato - c.scavo) * Math.min(1, dt * (0.6 + 0.5 * Math.hypot(v[0], v[2])))
    c.rotto = A.rotto; c.terra = { h, gx, gz, x: p[0], z: p[2], N: [-gx / l, 1 / l, -gz / l], soffice, posato }; c.piani = A.piani.filter((q) => { const t = q.inv, x = t[0] * p[0] + t[4] * p[1] + t[8] * p[2] + t[12], z = t[2] * p[0] + t[6] * p[1] + t[10] * p[2] + t[14]; return Math.abs(x) < q.w / 2 + c.raggio + g && Math.abs(z) < q.d / 2 + c.raggio + g && p[1] > q.y - 0.06 && !A.rotto?.(p[0], q.y, p[2]) })
    c.muri = vicini(c, A.zuppe, g); c.botta = 0; c.suDuro = false; c.fondo = 0; suo(c)
    for (const B of A.corpi) if (B !== c && B.pezzi && Math.hypot(B.p[0] - p[0], B.p[1] - p[1], B.p[2] - p[2]) < B.raggio + c.raggio + g + lungo(B.v) * dt) { coppie.push({ a: c, b: B, gb: veri(B), duro: true, memo: new Map() }); grossi.add(B) }
    for (const q of amb.fermi ?? []) if (!lontane(c.b, q.b, g)) coppie.push({ a: c, b: null, gb: q.gusci, q, memo: new Map() })
    for (let j = 0; j < corpi.length; j++) { const o = corpi[j]; if (o === c || o.vivo && o.ordine < i) continue; if (!lontane(c.b, o.b, g + (o.corre ?? 0) + lungo(o.v) * dt)) coppie.push({ a: c, b: o, gb: o.gusci, piccolo: true, memo: new Map() }) }
  }
  for (const B of grossi) { const L = B.scatoloni ?? B.grezzi; posiziona(L, B.p, B.q); for (const g of L) g.assi = g.A.map((a) => B.gira(...a)) }
  for (let passo = 0; passo < n; passo++) {
    for (const c of vivi) { const f = Math.exp(-H * c.aria), { v, w } = c; v[1] -= 9.81 * H; for (let i = 0; i < 3; i++) { v[i] *= f; w[i] *= Math.exp(-H * 0.25) } const W = lungo(w); if (W > 28) for (let i = 0; i < 3; i++) w[i] *= 28 / W; if (passo) { posiziona(c.gusci, c.p, c.q); c.b = tutto(c.gusci); suo(c) } c.arriva = (lungo(v) + lungo(w) * c.raggio) * H * 1.15 + 0.002; c.tocca = 0; c.sullaNeve = 0; c.entrato = 0; c.murato = 0 }
    usati = 0; const C = [], metti = (k) => { if (k.d > 0.004 + 0.6 * k.a.arriva + 2 * Math.max(0, k.vn) * H) { usati--; return } C.push(k); // troppo lontano per arrivarci in questo passo
      if (k.d < 0.003) k.a.tocca++; if (k.duro && -k.d > k.a.entrato) k.a.entrato = -k.d; if (k.duro && !k.b && -k.d > k.a.murato) k.a.murato = -k.d }
    for (const c of vivi) { // la pedana, la neve, i triangoli fermi
      const { terra: t, arriva } = c, G = [], N = t.N
      for (const g of c.gusci) { const { W, r } = g; let sopra = 0; G.su = null; for (let i = 0; i < W.length; i += 3) { const x = W[i], y = W[i + 1], z = W[i + 2]; let su = false; for (const k of c.piani) { const e = k.inv; if (Math.abs(e[0] * x + e[4] * y + e[8] * z + e[12]) > k.w / 2 || Math.abs(e[2] * x + e[6] * y + e[10] * z + e[14]) > k.d / 2 || c.rotto?.(x, k.y, z)) continue; su = true; sopra++; const d = y - k.y - r; if (d < arriva) (G.su ??= []).push([x, z, y - r - d / 2, d]) } if (su) continue; const d = (y - (t.h - c.scavo / N[1] + t.gx * (x - t.x) + t.gz * (z - t.z))) * N[1] - r; if (d < arriva) (G.neve ??= []).push([x, z, y - r - d / 2, d]) }
        if (G.su) for (const [x, z, y, d] of scelta(G.su)) metti(contatto(c, null, false, [0, 1, 0], [x, y, z, d], c.m.attrito, c.m.molla, true)) // ogni pezzo coi suoi punti: due bastoncini poggiano tutti e due
        if (sopra * 3 !== W.length) for (const k of c.piani) { if (c.rotto?.(c.p[0], k.y, c.p[2])) continue; const o = (k.guscio ??= bordo(k)); if (lontane(g.b, o.b, arriva)) continue; let d = distanza(W, g.n, o.W, o.n); if (d < 0) d = -esce(W, g.n, o.W, o.n, null, null, c.assi, o.assi); if (d - r < arriva && VV[1] < 0.999) { const N = [VV[0], VV[1], VV[2]]; for (const p of punti(W, g.n, o.W, o.n, N, r, false)) metti(contatto(c, null, false, N, p, c.m.attrito, c.m.molla, true)) } } } // a cavallo del bordo della pedana
      if (G.neve) for (const [x, z, y, d] of scelta(G.neve)) { if (d < 0.003) c.sullaNeve++; if (d < -0.003) c.scavo = Math.min(t.posato + 0.05, c.scavo - d * H * 5);  metti(contatto(c, null, false, N, [x, y, z, d], c.m.attrito + 0.15, 0, false)) }
      const F = []; for (const m of c.muri) { if (lontane(c.b, m.b, arriva)) continue; const [nx, ny, nz] = m.n, T = m.T, q = T[0] * nx + T[1] * ny + T[2] * nz
        for (const g of c.gusci) { const e = g.b, su = ((e[0] + e[3]) * nx + (e[1] + e[4]) * ny + (e[2] + e[5]) * nz) / 2 - q, largo = ((e[3] - e[0]) * Math.abs(nx) + (e[4] - e[1]) * Math.abs(ny) + (e[5] - e[2]) * Math.abs(nz)) / 2; if (su - largo > arriva || su + largo < 0 || lontane(e, m.b, arriva)) continue; const { W, r } = g; let s = 1e9, u = -1e9; for (let i = 0; i < W.length; i += 3) { const h = W[i] * nx + W[i + 1] * ny + W[i + 2] * nz - q; if (h < s) s = h; if (h > u) u = h } if (s - r > arriva || u < 0.0005) continue
          // tutto davanti alla faccia: conta lei, e scivolando da un'asse all'altra non si inciampa. Se la scavalca, conta lo spigolo
          if (s > -0.003) { const L = punti(W, g.n, T, 3, m.n, r, true); if (L.length) F.push({ N: m.n, q, L }); continue }
          let d = distanza(W, g.n, T, 3, m.prima); if (d > 0 && VV[0] * nx + VV[1] * ny + VV[2] * nz < -0.35) continue; if (d < 0) d = -esce(W, g.n, T, 3, m.prima, m.n, c.assi, m.assi ??= latiDi(T, m.n)); const V = (m.prima = [VV[0], VV[1], VV[2]]); if (d - r < arriva) F.push({ N: V, q: V[0] * T[0] + V[1] * T[1] + V[2] * T[2], L: punti(W, g.n, T, 3, V, r, false), spigolo: true }) } }
      // un tavolo è fatto di cento triangoli, ma tocca in quattro punti
      while (F.length) { const f = F.pop(), L = [...f.L]; for (let i = F.length - 1; i >= 0; i--) { const o = F[i]; if (o.N[0] * f.N[0] + o.N[1] * f.N[1] + o.N[2] * f.N[2] > 0.996 && Math.abs((o.L[0][0] - L[0][0]) * f.N[0] + (o.L[0][1] - L[0][1]) * f.N[1] + (o.L[0][2] - L[0][2]) * f.N[2]) < 0.004) { L.push(...o.L); F.splice(i, 1) } } const [t, u] = L.length > 4 ? base(f.N) : []; const S = t ? scelta(L.map((p) => [p[0] * t[0] + p[1] * t[1] + p[2] * t[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2], p, p[3]])).map((p) => p[2]) : L; for (const p of S) metti(contatto(c, null, false, f.N, p, c.m.attrito, c.m.molla, true)) }
    }
    for (const K of coppie) { const { a, b, gb, memo, piccolo, q } = K, arriva = a.arriva + (piccolo && b.vivo ? b.arriva : b ? (lungo(b.v) + lungo(b.w) * b.raggio) * H : 0); if (piccolo && lontane(a.b, b.b, arriva)) continue
      for (const [i, g] of a.gusci.entries()) for (const [j, o] of gb.entries()) { if (lontane(g.b, o.b, arriva)) continue; const chi = i * 512 + j, r = g.r + o.r, da = memo.get(chi); let d = distanza(g.W, g.n, o.W, o.n, da); if (d < 0) d = -esce(g.W, g.n, o.W, o.n, da, null, a.assi ?? (a.assi = assi(a.q)), o.assi ?? b?.assi ?? (b ? assi(b.q) : POSATI)); const N = [VV[0], VV[1], VV[2]]; memo.set(chi, N); if (d - r > arriva) continue
        const mosso = !!piccolo && b.vivo; for (const p of punti(g.W, g.n, o.W, o.n, N, r, false)) { const k = contatto(a, b, mosso, N, p, Math.sqrt(a.m.attrito * (b?.m?.attrito ?? 0.4)), Math.min(a.m.molla, b?.m?.molla ?? 0.2), true)
          if (piccolo && !b.vivo && b.dorme && k.d < k.vn * H + 0.001 && k.vn > 0.35) { b.dorme = false; b.quieto = 0 } if (q && k.d < k.vn * H + 0.001 && k.vn > 0.9 && !K.detto) { K.detto = true; amb.urtato?.(q.q, [-N[0] * k.vn, -N[1] * k.vn, -N[2] * k.vn], a) } metti(k); if (mosso && k.d < 0.003) b.tocca++ } } }
    // le velocità
    for (let giro = 0; giro < 9; giro++) for (const k of C) {
      const [n0, t, u] = k.D; for (const D of [t, u]) { const m = k.attrito * k.jn, j = limita(D.j - relativa(k, D.n) / D.m, -m, m), s = j - D.j; if (s) { D.j = j; spinge(k, D, s) } }
      const j = Math.max(0, k.jn - (relativa(k, n0.n) + Math.max(0, k.d - PELLE) / H) / n0.m), s = j - k.jn; if (s) { k.jn = j; spinge(k, n0, s) }
    }
    for (const k of C) if (k.jn > 0) { if (k.duro && k.vn > 0.5) { k.a.suDuro = true; if (k.mosso) k.b.suDuro = true } k.a.botta = Math.max(k.a.botta, k.vn); if (k.mosso) k.b.botta = Math.max(k.b.botta, k.vn); if (k.molla && k.vn > 0.5) { const D = k.D[0], j = Math.max(-k.jn, -(relativa(k, D.n) - k.molla * k.vn) / D.m); k.jn += j; spinge(k, D, j) } if (!k.duro && k.vn > 0.8) { const c = k.a, q = c.terra; c.scavo = Math.min(q.posato + 0.03 + 0.22 * q.soffice, Math.max(c.scavo, q.posato + k.vn * (0.004 + 0.028 * q.soffice) * Math.min(1.6, 0.6 + c.massa / 25))) } }
    for (const c of vivi) { const { p, v, w } = c; for (let i = 0; i < 3; i++) p[i] += v[i] * H; gira(c.q, w[0] * H, w[1] * H, w[2] * H)
      c.veglia = lungo(v) + lungo(w) * 0.3 > 1.6 || !c.tocca ? 0 : (c.veglia ?? 0) + H; if (c.tocca) { const stanca = Math.min(12, Math.max(0, c.veglia - 0.6) * 4), neve = c.sullaNeve, vv = lungo(v), scava = c.scavo * 22, f = Math.exp(-H * (stanca + (neve ? 1.4 + 0.9 * scava : 1.6))), z = vv > 1e-4 ? Math.max(0, 1 - (neve ? (0.9 + 0.22 * vv) * (1 + scava) : 0.3) * H / vv) : 0; for (let i = 0; i < 3; i++) { w[i] *= f; v[i] *= z * Math.exp(-H * stanca) } } }
    // chi si è avvicinato troppo (girando, o perché era già dentro) si scosta, senza prendere velocità
    for (let giro = 0; giro < 6; giro++) for (const k of C) {
      const { a, b, N } = k, P = porta(a, k.la, PA), Q = b ? porta(b, k.lb, PB) : k.lb, d = (P[0] - Q[0]) * N[0] + (P[1] - Q[1]) * N[1] + (P[2] - Q[2]) * N[2]; if (giro === 5) { if (k.duro) { a.fondo = Math.max(a.fondo, -d); if (k.mosso) b.fondo = Math.max(b.fondo, -d); else if (b?.pezzi && d < -0.001) { const s = Math.min(0.02, -d); for (let x = 0; x < 3; x++) b.p[x] -= N[x] * s; const u = b.v[0] * N[0] + b.v[1] * N[1] + b.v[2] * N[2]; if (u > 0) for (let x = 0; x < 3; x++) b.v[x] -= N[x] * u; posiziona(b.scatoloni ?? b.grezzi, b.p, b.q) } } } // stretto fra il mobile e la terra: è il mobile che si alza
      if (d >= PELLE * 0.5) continue
      const { m, Ea, Eb } = k.D[0], j = Math.min(0.012, (PELLE * 0.5 - d) * 0.55) / m, i = j / a.massa; for (let x = 0; x < 3; x++) a.p[x] += N[x] * i; gira(a.q, Ea[0] * j, Ea[1] * j, Ea[2] * j); if (k.mosso) { const h = j / b.massa; for (let x = 0; x < 3; x++) b.p[x] -= N[x] * h; gira(b.q, -Eb[0] * j, -Eb[1] * j, -Eb[2] * j) }
    }
  }
  // spinto a forza dentro un muro o un tavolo: torna all'ultimo posto dove ci stava
  for (const c of vivi) { c.pausa = Math.max(0, (c.pausa ?? 0) - dt); if (c.entrato < 0.003) c.libero = [...c.p, ...c.q]; else if (c.murato > 0.014 && c.libero && !c.pausa) { c.pausa = 0.4; const s = c.libero; for (let i = 0; i < 3; i++) { c.p[i] = s[i]; c.v[i] *= 0.2; c.w[i] *= 0.2 } for (let i = 0; i < 4; i++) c.q[i] = s[3 + i] }
    if (c.veglia > 4 && c.fondo > 0.008) { c.v[1] += 1.4; c.w[0] += Math.random() - 0.5; c.w[2] += Math.random() - 0.5; c.veglia = 1 } } // incastrato fra due cose e non ne esce: un saltello
  // si addormenta chi non si è spostato: conta dov'è, non il tremolio delle velocità
  for (const c of vivi) {
    const { p, q, segno: s } = c, stanco = c.veglia > 10 ? 9 : c.veglia > 5 ? 3 : 1; c.aTerra = c.tocca > 0
    if (!s || !c.tocca || Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]) > 0.0025 * stanco || 1 - Math.abs(q[0] * s[3] + q[1] * s[4] + q[2] * s[5] + q[3] * s[6]) > 0.00006 * stanco * stanco) { c.segno = [...p, ...q]; c.quieto = 0; continue }
    c.quieto += dt; if (c.quieto > 0.35 && (c.fondo < 0.0015 && c.entrato < 0.002 || c.quieto > 3)) { c.dorme = true; c.v.fill(0); c.w.fill(0) }
  }
}
