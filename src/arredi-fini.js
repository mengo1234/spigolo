// Gli arredi di legno, ferro e luce delle terrazze, fatti per reggere da mezzo metro: botte a doghe, catasta di legna spaccata, lavagna a cavalletto,
// tavolino tondo con le poltroncine intrecciate, lanterna, festone, lucine, candela, tovaglia, griglia, palco. Le firme sono quelle di edile.js, che li
// rimanda a chi li usava; ingombri e nomi dei mobili non cambiano, quindi gli urti (mobili.js) li staccano come prima.
// Chi stacca i mobili lascia a terra ciò che sta tutto sotto i 27 mm e non guarda in giù: i piedini arrivano almeno a 30.
// Qui escono solo numeri: gira anche nel lavoratore. Il minuto (viti, trecce, fianchi dei ceppi) va in `minuti`: sparisce prima e non fa ombra.
import { caso, TAVOLE, STRATI, METRI, ritaglio } from './disegni-misure.js'

const PI = Math.PI, GIRO = 2 * PI, TESTA = { base: { userData: { tipo: 'testa', metri: METRI.testa, strato: STRATI.testa } } }
const tono = (m, k = 1, neve = m.neve) => ({ ...m, c: m.c.clone().multiplyScalar(k), neve, mosso: 0 }), tinta = (C, m, k = 1) => { const c = C.tinta(m); return [c[0] * k, c[1] * k, c[2] * k, c[3]] }
const mescola = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), unita = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l) }, piena = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] }
/** Un triangolo che si gira da solo dalla parte delle sue normali. */
function tre(C, F, col, a, b, c, na, nb, nc, ua, ub, uc) { const n = piena(a, b, c); if (n[0] * (na[0] + nb[0] + nc[0]) + n[1] * (na[1] + nb[1] + nc[1]) + n[2] * (na[2] + nb[2] + nc[2]) >= 0) C.tri(F, col, a, b, c, na, nb, nc, ua, ub, uc); else C.tri(F, col, a, c, b, na, nc, nb, ua, uc, ub) }
/** Come `tre`, ma ogni punto ha il suo colore e il triangolo sfuma. */
function treSfumato(C, F, a, b, c) { const n = piena(a[0], b[0], c[0]); let q = [a, b, c]; if (n[0] * (a[1][0] + b[1][0] + c[1][0]) + n[1] * (a[1][1] + b[1][1] + c[1][1]) + n[2] * (a[1][2] + b[1][2] + c[1][2]) < 0) q = [a, c, b]; const da = F.n; C.tri(F, a[3], q[0][0], q[1][0], q[2][0], q[0][1], q[1][1], q[2][1], q[0][2], q[1][2], q[2][2]); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) F.v[da + k * 13 + 8 + i] = q[k][3][i] }
/** Una superficie a griglia: P(i, j) = [punto, normale, disegno, colore?]. */
function telo(C, m, ni, nj, P, col = C.tinta(m)) {
  const F = C.foglio(m); let prima = Array.from({ length: ni + 1 }, (_, i) => P(i, 0))
  for (let j = 1; j <= nj; j++) { const L = Array.from({ length: ni + 1 }, (_, i) => P(i, j)); for (let i = 0; i < ni; i++) { const a = prima[i], b = prima[i + 1], c = L[i + 1], d = L[i], k = col; if (a[3]) { treSfumato(C, F, a, b, c); treSfumato(C, F, a, c, d); continue } tre(C, F, k, a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]); tre(C, F, k, a[0], c[0], d[0], a[1], c[1], d[1], a[2], c[2], d[2]) } prima = L }
}
/** Tornio: K = [raggio, altezza, colore?] dal basso; le normali seguono il profilo, e un punto ripetuto fa lo spigolo vivo. */
export function giro(C, m, K, N = 24, { x = 0, z = 0, fuori = 1, u = 1 } = {}) {
  const base = C.tinta(m)
  const n = K.map(([r, y], j) => { const a = K[j - 1], b = K[j + 1], p = a && Math.hypot(a[0] - r, a[1] - y) > 1e-5 ? a : null, q = b && Math.hypot(b[0] - r, b[1] - y) > 1e-5 ? b : null, A = p ?? K[j], B = q ?? K[j]; return unita([(B[1] - A[1]) * fuori, -(B[0] - A[0]) * fuori]) })
  for (let j = 0; j + 1 < K.length; j++) { if (Math.hypot(K[j][0] - K[j + 1][0], K[j][1] - K[j + 1][1]) < 1e-5) continue; const k = K[j][2] ?? 1, col = [base[0] * k, base[1] * k, base[2] * k, base[3]]
    telo(C, m, N, 1, (i, q) => { const [r, y] = K[j + q], a = i / N * GIRO, s = Math.sin(a), c = Math.cos(a), w = n[j + q]; return [[x + s * r, y, z + c * r], [s * w[0], w[1], c * w[0]], [i / N * u, y], col] }, col) }
}
/** Un tubo lungo una spezzata morbida. */
export function tubo(C, m, L, r, lati = 6, col = C.tinta(m), stringe = null) {
  const T = L.map((p, i) => unita(L[Math.min(L.length - 1, i + 1)].map((v, k) => v - L[Math.max(0, i - 1)][k]))); let X = unita(piena([0, 0, 0], Math.abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], T[0]))
  const A = T.map((t) => { const d = X[0] * t[0] + X[1] * t[1] + X[2] * t[2]; X = unita(X.map((v, k) => v - d * t[k])); return [X, piena([0, 0, 0], t, X)] })
  telo(C, m, lati, L.length - 1, (i, j) => { const a = i / lati * GIRO, [x, y] = A[j], n = x.map((v, k) => v * Math.cos(a) + y[k] * Math.sin(a)), q = r * (stringe?.(j / (L.length - 1), a) ?? 1); return [L[j].map((v, k) => v + n[k] * q), n, [i / lati * 0.1, j * 0.05]] }, col)
}
const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
/** La vena corre lungo `lungo`, un'asse sola del disegno: (metri lungo la fibra, 0–1 di traverso). */
const fibra = (seme) => { const u = caso(seme * 2.3) * 7, t = Math.floor(caso(seme * 5.1) * TAVOLE); return (l, v) => [u + l / METRI.legno, (t + 0.1 + 0.82 * v) / TAVOLE] }

// ───────── Botte
/** Ventidue doghe col ventre, sei cerchi di ferro ribattuti, il fondo di assi incassato sotto l'orlo e il cocchiume. */
export function botte(C, M, x, z, y = 0.57, m = M.vecchio) {
  const H = 0.88, N = 22, NH = 6, raggio = (h) => 0.298 + 0.073 * (1 - ((h - H / 2) / (H / 2)) ** 2), pend = (h) => -0.146 * ((h - H / 2) / (H / 2)) / (H / 2), seme = Math.abs(x * 3.1 + z * 7.7) % 50
  C.entro(x, y, z, caso(seme) * 6, () => C.in(2, () => {
    C.mobile('botte'); C.tocca(0, 0, 0.26, 0.26, { sfuma: 0.16 })
    const buio = [0.035, 0.024, 0.016, 0]
    telo(C, m, N, NH, (i, j) => { const h = 0.004 + j / NH * (H - 0.012), a = (i + 0.5) / N * GIRO, r = raggio(h) - 0.004; return [[Math.sin(a) * r, h, Math.cos(a) * r], [Math.sin(a), 0, Math.cos(a)], [0, 0]] }, buio) // il nero fra una doga e l'altra
    for (let k = 0; k < N; k++) {
      const a = (k + 0.5) / N * GIRO, w = GIRO / N * (0.5 - 0.013), s = seme + k * 1.7, V = fibra(s), c = tinta(C, { ...m, neve: 0 }, 0.82 + 0.4 * caso(s * 3.3)), alto = H - 0.004 * caso(s * 9)
      const P = (u, h, r) => [Math.sin(a + u * w) * r, h, Math.cos(a + u * w) * r]
      // tre colonne di punti: il filo della doga gira verso la fuga e prende la luce
      telo(C, m, 3, NH, (i, j) => { const h = 0.002 + j / NH * (alto - 0.002), u = [-1, -0.86, 0.86, 1][i], r = raggio(h) - (i % 3 ? 0 : 0.0022), g = a + u * w * (i % 3 ? 0.45 : 2.6), l = Math.hypot(1, pend(h)), t = h < 0.10 ? 0.55 + 4.5 * h : 1; return [P(u, h, r), [Math.sin(g) / l, -pend(h) / l, Math.cos(g) / l], V(h, (u + 1) / 2), [c[0] * t, c[1] * t, c[2] * t, 0]] }, c)
      const chiaro = [c[0] * 1.25, c[1] * 1.25, c[2] * 1.25, 0.25], r0 = raggio(alto) - 0.0022, r1 = r0 - 0.021, su = [0, 1, 0], den = [-Math.sin(a), 0, -Math.cos(a)]
      telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, alto, j ? r1 : r0), su, V(j * 0.02, i)], chiaro); telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, j ? alto : alto - 0.045, r1), den, V(j * 0.05, i)], [c[0] * 0.6, c[1] * 0.6, c[2] * 0.6, 0])
    }
    { // il fondo: sei assi tagliate a cerchio, incassate di tre dita
      const R = raggio(H) - 0.018, q = H - 0.038, n = 6, up = [0, 1, 0]
      for (let k = 0; k < n; k++) { const a = -R + 2 * R * k / n + 0.0012, b = -R + 2 * R * (k + 1) / n - 0.0012, V = fibra(seme + k * 7), c = tinta(C, { ...m, neve: 0.3 }, 0.95 + 0.4 * caso(seme + k)), D = (v) => Math.sqrt(Math.max(0.0004, R * R - v * v)); telo(C, m, 1, 4, (i, j) => { const v = a + (b - a) * j / 4; return [[(i * 2 - 1) * D(v), q, v], up, V(i ? D(v) : -D(v), j / 4)] }, c) }
      C.tondo([0, q - 0.006, 0], [0, q - 0.002, 0], R, { ...m, c: m.c.clone().setRGB(0.03, 0.02, 0.015), neve: 0 }, N)
    }
    const F = tono(M.ferro, 1.15, 0), filo = tono(M.zinco, 0.62, 0)
    for (const [h, l] of [[0.018, 0.038], [0.165, 0.034], [0.262, 0.034], [0.584, 0.034], [0.681, 0.034], [0.824, 0.038]]) {
      const r = (q) => raggio(q) / Math.cos(PI / N) * 0.996 + 0.0016; giro(C, F, [[r(h), h], [r(h) + 0.0032, h + 0.001], [r(h) + 0.0032, h + 0.001], [r(h + l) + 0.0032, h + l - 0.001], [r(h + l) + 0.0032, h + l - 0.001], [r(h + l), h + l]], N * 2)
      C.minuti(() => { const a = caso(seme + h * 9) * 1.2 - 0.6; C.entro(0, 0, 0, a, () => { const R = r(h + l / 2) + 0.0032; C.scatola(0.052, l * 0.96, 0.003, F, 0.012, h + l / 2, R + 0.0006); for (const u of [-0.004, 0.026]) C.tondo([u, h + l / 2, R + 0.001], [u, h + l / 2, R + 0.0052], 0.0062, filo, 8, 0.0042) }) }) // i capi sovrapposti, ribattuti
    }
    C.minuti(() => C.entro(0, 0, 0, 2.2, () => { const R = raggio(H / 2); C.tondo([0, H / 2, R - 0.01], [0, H / 2, R + 0.012], 0.027, tono(M.chiaro, 0.8, 0), 14, 0.023); C.tondo([0, H / 2, R - 0.004], [0, H / 2, R + 0.002], 0.034, F, 16) }))
  }))
}

// ───────── Catasta
/** Il pezzo di piano più vicino a un punto che a tutti gli altri: così i ceppi spaccati s'incastrano davvero, ognuno con la sua forma. */
function celle(w, h, passo, seme) {
  const S = [], dy = passo * 0.86, nr = Math.max(1, Math.round(h / dy)), nc = Math.max(1, Math.round(w / passo))
  for (let j = 0; j < nr; j++) for (let i = 0; i <= nc; i++) { const s = seme + j * 57 + i * 3.7; S.push([(i + (j % 2) / 2 - 0.25 + 0.95 * (caso(s) - 0.5)) * w / nc, (j + 0.5 + 0.9 * (caso(s * 1.9) - 0.5)) * h / nr]) }
  return S.map((p, k) => {
    let L = [[0, 0], [w, 0], [w, h], [0, h]]
    for (let q = 0; q < S.length && L.length; q++) { const o = S[q], ax = o[0] - p[0], ay = o[1] - p[1], d = Math.hypot(ax, ay); if (q === k || d > passo * 2.6) continue; const nx = ax / d, ny = ay / d, lim = d / 2 - 0.0022 + (caso(q * 1.7 + seme) - caso(k * 1.7 + seme)) * d * -0.16, f = (v) => (v[0] - p[0]) * nx + (v[1] - p[1]) * ny - lim, N = []; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], fa = f(a), fb = f(b); if (fa <= 0) N.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); N.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } L = N }
    return { p, L }
  }).filter((q) => q.L.length > 2)
}
/** Un ceppo nella catasta: `L` è la testa, un poligono; `inclina` = di quanto il taglio non è a squadra. Testa tonda sul bordo, fianchi veri, scorza dalla parte `scorza(i)`. */
function ceppo(C, M, L, z, fondo, cuore, seme, scala, col, inclina, scorza, coperta) {
  const n = L.length, cx = [0, 1].map((k) => L.reduce((o, p) => o + p[k], 0) / n), N = unita([-inclina[0], -inclina[1], 1]), Z = (p, q = 0) => z + inclina[0] * (p[0] - cx[0]) + inclina[1] * (p[1] - cx[1]) + 0.0022 * Math.sin(p[0] * 190 + seme) * Math.sin(p[1] * 170 + seme * 2) - q, F = C.foglio(TESTA)
  const id = Math.floor(caso(seme) * 16), cu = (id % 4 + 0.5) / 4, cv = (Math.floor(id / 4) + 0.5) / 4, g = caso(seme * 3) * GIRO, s = Math.sin(g), c = Math.cos(g), U = ([x, y]) => { const u = (x - cuore[0]) * scala, v = (y - cuore[1]) * scala, l = Math.max(1, Math.hypot(u, v) / 0.115); return [cu + (u * c - v * s) / l, cv + (u * s + v * c) / l] }
  const stringi = (p, k) => [cx[0] + (p[0] - cx[0]) * k, cx[1] + (p[1] - cx[1]) * k], T = (p, k, q, t, m) => { const o = stringi(p, k); return [[o[0], o[1], Z(o, q)], m ?? N, U(o), [col[0] * t[0], col[1] * t[1], col[2] * t[2], 0]] }
  const chiaro = [1.06, 1.05, 1.03], orlo = [0.80, 0.77, 0.74], umido = [0.52, 0.48, 0.44], C0 = [[cx[0], cx[1], Z(cx)], N, U(cx), col.map((v, k) => v * (chiaro[k] ?? 0))], fuori = L.map((p) => unita([p[0] - cx[0], p[1] - cx[1], 0]))
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = L[i], b = L[j], na = unita(N.map((v, k) => v + fuori[i][k] * 0.9)), nb = unita(N.map((v, k) => v + fuori[j][k] * 0.9)), A = T(a, 0.9, 0, orlo), B = T(b, 0.9, 0, orlo), A1 = T(a, 1, 0.0045, umido, na), B1 = T(b, 1, 0.0045, umido, nb); treSfumato(C, F, C0, A, B); treSfumato(C, F, A, A1, B1); treSfumato(C, F, A, B1, B) }
  C.minuti(() => { const V = fibra(seme), dentro = [col[0] * 0.62, col[1] * 0.57, col[2] * 0.52, 0], buia = tinta(C, coperta, 0.75 + 0.5 * caso(seme))
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = L[i], b = L[j], S = scorza(i), t = S ? buia : dentro, nl = S ? fuori[i] : unita([b[1] - a[1], a[0] - b[0], 0]), nr = S ? fuori[j] : nl; telo(C, M.scuro, 1, 1, (e, q) => { const v = e ? b : a, k = q ? 1 : 0.42; return [[v[0], v[1], q ? Z(v, 0.0045) : fondo], e ? nr : nl, V(q * 0.15, (i + e) / n), [t[0] * k, t[1] * k, t[2] * k, 0]] }, t) } })
}
/** La cella con l'aria attorno: ogni lato è un po' storto, gli angoli della scorza sono tondi e quelli spaccati vivi. Restituisce i punti e, per ognuno, se lì c'è la scorza. */
function spaccato(L, s, r) {
  const n = L.length, c = [0, 1].map((k) => L.reduce((o, p) => o + p[k], 0) / n), q = Math.floor(caso(s * 6) * n), sc = (i) => (i + n - q) % n < (n > 4 ? 2 : 1), stretto = L.map((p, i) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]), k = 1 - Math.min(0.3, (0.0045 + 0.010 * caso(s * 3.7 + i)) / d); return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k] }), P = [], S = []
  for (let i = 0; i < n; i++) {
    const h = (i + n - 1) % n, j = (i + 1) % n, a = stretto[h], p = stretto[i], b = stretto[j], tondo = sc(i) || sc(h), t = tondo ? Math.min(0.03, r * 0.55) : 0.0035, verso = (o) => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1, k = Math.min(0.42, t / d); return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k] }, u = verso(a), v = verso(b), m = [0, 1].map((k) => (u[k] + v[k]) / 4 + p[k] / 2)
    P.push(u); S.push(sc(h) || sc(i)); if (tondo) { P.push(m); S.push(true) } P.push(v); S.push(sc(i))
    const L2 = Math.hypot(b[0] - p[0], b[1] - p[1]); if (L2 > 0.035) { const e = 0.35 + 0.3 * caso(s + i * 2.9), f = sc(i) ? 0.004 : -0.002 - 0.0055 * caso(s * 1.3 + i), nx = (b[1] - p[1]) / L2, ny = -(b[0] - p[0]) / L2; P.push([p[0] + (b[0] - p[0]) * e + nx * f, p[1] + (b[1] - p[1]) * e + ny * f]); S.push(sc(i)) }
  }
  return { P, S }
}
export function legnaia(C, M, x, z, w, h, giro0 = 0, y = 0.57) {
  C.entro(x, y, z, giro0, () => C.in(2, () => {
    const seme = Math.abs(x * 1.7 + z * 2.9) % 90, ombra = tono(M.scuro, 0.34, 0), legno = tono(M.vecchio, 1, 0), passo = w * h > 5 ? 0.15 : 0.125
    C.scatola(w, h, 0.18, legno, 0, h / 2 + 0.03, 0.11); C.quad(ombra, [-w / 2, 0.03, 0.215], [w / 2, 0.03, 0.215], [w / 2, h + 0.03, 0.215], [-w / 2, h + 0.03, 0.215]) // le assi dietro, e il buio fra i ceppi
    for (const q of [0.10, 0.32]) C.smussa([-w / 2 - 0.1, 0.02, q], [w / 2 + 0.1, 0.02, q], 0.08, 0.05, M.scuro, 0.006)
    const tinte = [0xcdb491, 0xbfa078, 0xb08d68, 0xa79b88, 0xc9ab80, 0x968c7e].map((q) => M.T('legno', q, { neve: 0 })), corteccia = tono(M.vecchio, 0.42, 0)
    for (const { p, L } of celle(w, h, passo, seme)) {
      const s = seme + p[0] * 13.7 + p[1] * 31.1, tondo = caso(s) > 0.8, X = (q) => [q[0] - w / 2, q[1] + 0.045], sporge = 0.352 + 0.066 * caso(s * 2.2) - (caso(s * 7) > 0.9 ? 0.07 : 0)
      const r = Math.min(...L.map((a, i) => { const b = L[(i + 1) % L.length], n = piena([a[0], a[1], 0], [b[0], b[1], 0], [p[0], p[1], 0])[2]; return Math.abs(n) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) }))
      const c = tinta(C, { ...tinte[Math.floor(caso(s * 5.3) * 6)], neve: 0 }, 0.62 + 0.44 * caso(s * 3.1)), inclina = [0.34 * (caso(s * 8.1) - 0.5), 0.26 * (caso(s * 9.7) - 0.5)]
      if (tondo && r > 0.028 && p[0] > r && p[0] < w - r) { const P = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * GIRO, q = r * (1.02 + 0.05 * Math.sin(a * 2 + s) + 0.03 * Math.sin(a * 3 + s * 2) + 0.012 * Math.sin(a * 7 + s)); return X([p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]) }); ceppo(C, M, P, sporge, 0.22, X([p[0] + r * 0.12, p[1]]), s, 1.6, c, inclina, () => true, corteccia); continue }
      const { P, S } = spaccato(L, s, r); ceppo(C, M, P.map(X), sporge, 0.22, X(L[Math.floor(caso(s * 4) * L.length)]), s, 1.15, c, inclina, (i) => S[i], corteccia) // spaccato: il cuore degli anelli sta su uno spigolo
    }
    for (const l of [-1, 1]) { for (const q of [0.06, 0.36]) C.smussa([l * (w / 2 + 0.05), 0, q], [l * (w / 2 + 0.05), h + 0.09, q], 0.08, 0.07, M.scuro, 0.008); C.asta([l * (w / 2 + 0.05), 0.12, 0.21], [l * (w / 2 + 0.05), h - 0.02, 0.21], 0.035, 0.05, M.scuro, [0, 0, 1]); C.smussa([l * (w / 2 + 0.05), h * 0.5, 0.03], [l * (w / 2 + 0.05), h * 0.5, 0.39], 0.03, 0.09, M.scuro, 0.005) }
    // il tettuccio: due assi inclinate che sporgono, la neve sopra
    C.smussa([-w / 2 - 0.15, h + 0.122, 0.12], [w / 2 + 0.15, h + 0.122, 0.12], 0.27, 0.026, { ...M.vecchio, neve: 0.2 }, 0.005); C.smussa([-w / 2 - 0.15, h + 0.105, 0.36], [w / 2 + 0.15, h + 0.105, 0.36], 0.24, 0.026, { ...M.vecchio, neve: 0.2 }, 0.005)
    coperchio(C, M, w + 0.24, 0.42, 0.10, h + 0.118, 0.21, seme)
  }))
}
/** La neve su un ripiano lungo: bordi tondi, gobbe basse, qualche tratto scivolato via. */
export function coperchio(C, M, w, d, alto, y, z, seme = 1) {
  const n = Math.max(6, Math.round(w / 0.16)), q = 6, S = (u) => 0.72 + 0.2 * Math.sin(u * 3.1 + seme) + 0.14 * Math.sin(u * 7.3 + seme * 2), P = (i, j) => { const u = i / n * 2 - 1, v = j / q * 2 - 1, X = w / 2 * (1 - 0.02 * (1 - Math.cos(v * PI))), f = S(u * w / 2), a = Math.max(0, 1 - Math.abs(u) ** 14) ** 0.5, b = Math.max(0, 1 - Math.abs(v) ** 5) ** 0.5; return [u * X, y + alto * f * a * b, z + v * d / 2 * (0.95 + 0.07 * Math.sin(u * w * 4 + seme))] }
  telo(C, M.neve, n, q, (i, j) => { const p = P(i, j), a = P(Math.min(n, i + 0.5), j), b = P(Math.max(0, i - 0.5), j), c = P(i, Math.min(q, j + 0.5)), e = P(i, Math.max(0, j - 0.5)), N = unita(piena([0, 0, 0], c.map((v, k) => v - e[k]), a.map((v, k) => v - b[k]))); return [p, N[1] < 0 ? N.map((v) => -v) : N, [p[0], p[2]]] })
}

// ───────── Lavagna a cavalletto
export function lavagna(C, M, x, z, y = 0.57, giro0 = 0) {
  C.entro(x, y, z, giro0, () => C.in(2, () => {
    C.mobile('lavagna'); const Z = (h) => 0.272 - h * 0.2, inc = Math.atan(0.2), k = Math.cos(inc), W = 0.33, legno = { ...M.scuro, neve: 0.15 }
    for (const s of [-1, 1]) C.entro(0, 0, 0, s > 0 ? 0 : PI, () => {
      const P = (u, h, o = 0) => [u, h + o * Math.sin(inc), Z(h) + o * k], su = [0, Math.sin(inc), k]
      for (const u of [-1, 1]) C.smussa(P(u * W, 0.004), P(u * W, 1.15), 0.044, 0.032, legno, 0.005, su)
      for (const [h, a] of [[1.105, 0.07], [0.165, 0.055]]) C.smussa(P(-W + 0.022, h), P(W - 0.022, h), 0.026, a, legno, 0.004, unita([0, 1, -0.2]))
      const f = (o, m, giu) => { const q = [P(-W + 0.02, 0.19, o), P(W - 0.02, 0.19, o), P(W - 0.02, 1.075, o), P(-W + 0.02, 1.075, o)]; C.quad(m, ...(giu ? q.reverse() : q)) }; f(0.002, tono(M.telaioScuro, 0.6, 0)); f(-0.010, tono(M.rovere, 0.7, 0), true) // il compensato dietro: di spalle non si legge più niente a rovescio
      C.ritaglia(M.stampaA, s > 0 ? 'menu' : 'menu2', P(-W + 0.022, 0.192, 0.0035), P(W - 0.022, 0.192, 0.0035), P(W - 0.022, 1.071, 0.0035), P(-W + 0.022, 1.071, 0.0035), [0.055, 0.945, 0.05, 0.95])
      C.minuti(() => {
        C.smussa(P(-0.2, 0.198, 0.032), P(0.2, 0.198, 0.032), 0.05, 0.011, legno, 0.003, unita([0, 1, -0.2])) // la mensolina coi gessi
        for (const [u, r, c] of [[-0.09, 0.3, 0xf4f1e6], [0.03, -0.5, 0xf4f1e6], [0.12, 0.2, 0xe8c95a]]) { const [a, b, q] = P(u, 0.208, 0.034); C.tondo([a - 0.022 * Math.cos(r), b + 0.001, q - 0.012 * Math.sin(r)], [a + 0.022 * Math.cos(r), b + 0.001, q + 0.012 * Math.sin(r)], 0.0048, M.T('tinta', c, { neve: 0 }), 7) }
        for (const u of [-1, 1]) for (const h of [0.165, 1.105]) { const a = P(u * W, h, 0.015), b = P(u * W, h, 0.0185); C.tondo(a, b, 0.006, tono(M.zinco, 0.6, 0), 8) }
      })
    })
    for (const u of [-0.2, 0.2]) { C.scatola(0.06, 0.012, 0.11, M.ferroA, u, 1.152, 0); C.tondo([u - 0.03, 1.158, 0], [u + 0.03, 1.158, 0], 0.007, M.ferroA, 8) } // le cerniere
    C.minuti(() => { for (const u of [-1, 1]) tubo(C, tono(M.zinco, 0.7, 0), arco(8, (t) => [u * (W - 0.03), 0.46 - 0.05 * Math.sin(t * PI), Z(0.46) * (1 - 2 * t)]), 0.0028, 5) }) // la catenella che non lo fa aprire
  }))
}

// ───────── Tavolino tondo e poltroncine
/** Il ripiano a doghe di larice smussate e avvitate, chiuso dal cerchio d'alluminio; la colonna e il piede di ghisa a tre razze. */
export function tondo(C, M) {
  const allu = tono(M.inox, 0.86, 0), ghisa = tono(M.ferroA, 1.15, 0), R = 0.4655, D = 8, m = { ...M.vecchio, neve: 0.2 }, posto = C.M4.elements, seme = Math.abs(posto[12] * 3.7 + posto[14] * 1.9) % 60
  for (let k = 0; k < D; k++) { // ogni doga ha la sua vena, il suo tono e i fili smussati; in testa segue il cerchio
    const w = 2 * R / D, x0 = -R + w * (k + 0.5), V = fibra(seme + k * 3.1), c = tinta(C, m, 1.05 + 0.35 * caso(seme + k * 2.3)), U = [-1, -0.95, -0.45, 0, 0.45, 0.95, 1], h = 0.7698 - 0.0005 * caso(seme + k * 4.7)
    telo(C, m, U.length - 1, 1, (i, j) => { const u = U[i], filo = Math.abs(u) > 0.99, x = x0 + u * (w / 2 - 0.0016), z = (j * 2 - 1) * Math.sqrt(Math.max(0.0009, R * R - x * x)), n = unita([Math.abs(u) > 0.9 ? Math.sign(u) * (filo ? 1.4 : 0.35) : 0, 1, 0]), t = filo ? 0.62 : 1; return [[x, h - (filo ? 0.0026 : 0), z], n, V(z, (u + 1) / 2), [c[0] * t, c[1] * t, c[2] * t, filo ? 0 : c[3]]] }, c)
    C.minuti(() => { for (const z of [-0.2, 0.2]) for (const u of [-0.27, 0.27]) { const x = x0 + u * w; if (x * x + z * z < 0.19) { C.tondo([x, h - 0.001, z], [x, h + 0.0004, z], 0.0046, tono(M.zinco, 0.5, 0), 8); C.tondo([x, h, z], [x, h + 0.0006, z], 0.0018, tono(M.buio, 1, 0), 6) } } })
  }
  giro(C, { ...m, c: m.c.clone().setRGB(0.03, 0.022, 0.016), neve: 0 }, [[R, 0.7635], [0.001, 0.7635]], 28) // il buio nelle fughe
  giro(C, allu, [[0.462, 0.735], [0.476, 0.737], [0.481, 0.742], [0.481, 0.764], [0.4785, 0.7695], [0.473, 0.7718], [0.463, 0.7714], [0.4595, 0.7702], [0.4595, 0.764]], 48); giro(C, tono(M.telaioScuro, 1, 0), [[0.001, 0.736], [0.464, 0.736]], 28)
  giro(C, ghisa, [[0.055, 0.05], [0.048, 0.075], [0.031, 0.10], [0.029, 0.14], [0.029, 0.66], [0.034, 0.69], [0.10, 0.722], [0.10, 0.735]], 18)
  for (const a of [0.4 + PI / 3, 2.5 + PI / 3, 4.6 + PI / 3]) { const s = Math.sin(a), c = Math.cos(a); tubo(C, ghisa, arco(5, (t) => { const r = 0.02 + 0.30 * t; return [s * r, 0.062 - 0.036 * t ** 1.6, c * r] }), 0.024, 8, undefined, (t) => 1 - 0.35 * t); giro(C, tono(M.nero ?? M.ferroA, 0.5, 0), [[0.026, 0.001], [0.026, 0.030], [0.018, 0.036], [0.001, 0.037]], 12, { x: s * 0.316, z: c * 0.316 }) }
}
/** Poltroncina da esterno: telaio di tubo, sedile e schienale intrecciati, un filo di neve sul bordo. Seduta a 47,5 cm, schienale verso +z. */
export function sedia(C, M, seme = 1) {
  const T = tono(M.ferroA, 1.6, 0), v = { ...M.vimini, neve: 0.12, mosso: 0.05 }, base = tinta(C, v, 1.15), larga = 0.215
  // schienale appena curvo: attorno a chi siede, inclinato indietro
  const S = (u, h) => { const t = (h - 0.50) / 0.44; return [u * larga * (1 - 0.06 * t * t), h, 0.185 + 0.06 * t - 0.03 * u * u] }, Q = (u, w) => [u * larga, 0.468 - 0.012 * (1 - u * u) * (1 - w * w) + 0.004 * w, w * 0.205 - 0.01]
  tubo(C, T, [...arco(3, (t) => [-larga - 0.004, 0.012 + 0.45 * t, 0.215 - 0.03 * t]), ...arco(5, (t) => { const q = S(-1, 0.50 + 0.40 * t); return [q[0] - 0.006, q[1], q[2]] }), ...arco(7, (t) => { const a = PI * (1 - t), u = Math.cos(a), q = S(u * 0.99, 0.905 + 0.035 * Math.sin(a)); return q }).slice(1, -1), ...arco(5, (t) => { const q = S(1, 0.90 - 0.40 * t); return [q[0] + 0.006, q[1], q[2]] }), ...arco(3, (t) => [larga + 0.004, 0.462 - 0.45 * t, 0.185 + 0.03 * t])], 0.0115, 10)
  tubo(C, T, [[-larga, 0.012, -0.225], [-larga, 0.30, -0.212], [-larga, 0.44, -0.208], [-larga + 0.02, 0.462, -0.212], [0, 0.464, -0.216], [larga - 0.02, 0.462, -0.212], [larga, 0.44, -0.208], [larga, 0.30, -0.212], [larga, 0.012, -0.225]], 0.0115, 10)
  for (const u of [-1, 1]) { tubo(C, T, [[u * larga, 0.458, -0.205], [u * larga, 0.46, 0.19]], 0.0095, 6); C.tondo([u * larga, 0, -0.226], [u * larga, 0.034, -0.2245], 0.016, tono(M.ferroA, 0.5, 0), 9); C.tondo([u * (larga + 0.004), 0, 0.216], [u * (larga + 0.004), 0.034, 0.2135], 0.016, tono(M.ferroA, 0.5, 0), 9) }
  // il fondo delle trecce, liscio e scuro: regge da lontano
  const buio = [base[0] * 0.5, base[1] * 0.5, base[2] * 0.5, 0], dN = (f, u, h, e) => { const a = f(u + 0.02, h), b = f(u - 0.02, h), c = f(u, h + 0.01), d = f(u, h - 0.01), n = unita(piena([0, 0, 0], a.map((q, k) => q - b[k]), c.map((q, k) => q - d[k]))); return n.map((q) => q * e) }
  for (const e of [-1, 1]) { telo(C, v, 6, 4, (i, j) => { const u = i / 3 - 1, h = 0.50 + 0.405 * j / 4, n = dN(S, u, h, e), p = S(u, h); return [p.map((q, k) => q + n[k] * 0.002), n, [0, 0]] }, buio); telo(C, v, 4, 4, (i, j) => { const u = i / 2 - 1, w = j / 2 - 1, p = Q(u, w); return [[p[0], p[1] + e * 0.002, p[2]], [0, e, 0], [0, 0]] }, [...buio.slice(0, 3), e > 0 ? 0.1 : 0]) }
  // l'intreccio vero: i montanti in piedi e i fili che passano davanti a uno e dietro all'altro; quello che sta dietro non si disegna
  C.minuti(() => {
    const NC = 9, intreccia = (f, righe, da, a, n0, cresce) => { const passo = (a - da) / righe
      for (let k = 0; k < NC; k++) { const u = ((k + 0.5) / NC * 2 - 1) * 0.94; telo(C, v, 2, 5, (i, j) => { const h = da + (a - da) * j / 5, U = u + (i - 1) * 0.026, n = n0(U, h), p = f(U, h), g = (i - 1) * 0.8; return [p.map((q, z) => q + n[z] * (i === 1 ? 0.0056 : 0.0026)), unita(n.map((q, z) => q + (z ? 0 : g))), [j * 0.05, i * 0.01]] }, base.map((q, z) => (z < 3 ? q * 0.72 : 0))) }
      for (let r = 0; r < righe; r++) for (let k = r % 2; k < NC; k += 2) { // un nodo: gonfio in mezzo, coi capi che s'infilano dietro i montanti vicini
        const t = da + passo * (r + 0.5), uc = ((k + 0.5) / NC * 2 - 1) * 0.94, tn = (0.78 + 0.42 * caso(seme + r * 1.3)) * (0.88 + 0.24 * caso(seme * 3 + r * 5.1 + k * 2.7)), sale = 0.05 * passo * (caso(seme + r * 7 + k) - 0.5)
        telo(C, v, 4, 2, (i, j) => { const q = i / 2 - 1, U = Math.max(-0.985, Math.min(0.985, uc + q * 1.32 * 0.94 / NC)), w = t + sale * q + (j - 1) * passo * 0.49 * (1 - 0.22 * q * q), n = n0(U, w), p = f(U, w), al = Math.cos(q * PI / 2), su = 0.0022 + 0.0082 * al - (j === 1 ? 0 : 0.0034), luce = tn * (0.55 + 0.5 * al) * (j === 1 ? 1.08 : 0.80); return [p.map((z, y) => z + n[y] * su), unita(n.map((z, y) => z + (y === cresce ? (j - 1) * 0.85 : 0) + (y === 0 ? q * 0.42 : 0))), [U * 0.1, j * 0.012], [base[0] * luce, base[1] * luce, base[2] * luce, 0.08]] }) } }
    intreccia(S, 15, 0.502, 0.905, (u, h) => dN(S, u, h, -1), 1); intreccia(S, 15, 0.502, 0.905, (u, h) => dN(S, u, h, 1), 1); intreccia(Q, 14, -0.98, 0.98, () => [0, 1, 0], 2)
    const chiusa = (t) => (t < 0.001 || t > 0.999 ? 0.1 : 1), capi = [0, 0.012, 0.34, 0.66, 0.988, 1]
    for (const l of [-1, 1]) { tubo(C, v, arco(6, (t) => S(l * 0.985, 0.50 + 0.41 * t)), 0.0085, 6, base); tubo(C, v, capi.map((t) => { const p = Q(l * 0.985, t * 1.96 - 0.98); return [p[0], p[1] + 0.002, p[2]] }), 0.0085, 6, base, chiusa) } // il bordo arrotolato attorno al telaio
    tubo(C, v, capi.map((t) => { return [(t * 2 - 1) * (larga - 0.022), 0.4635, -0.2155] }), 0.0148, 8, base, chiusa)
  })
}

// ───────── Maniglie e pelli
/** La maniglia di una porta: piastra di ferro bombata con le viti, la toppa e la leva d'ottone, più lucida dove la mano la stringe. `y` è il perno, `z` il legno, `lato` da che parte va la leva. */
export function maniglia(C, M, x, y, z, lato = 1) {
  C.entro(x, y, z, 0, () => {
    const F = tono(M.ferroA, 0.9, 0), O = tono(M.ottone, 0.62, 0), cF = C.tinta(F), cO = C.tinta(O), vite = tono(M.zinco, 0.6, 0), N = C.raccolto ? 5 : 9, W = 0.021
    const orlo = []; for (const s of [1, -1]) for (let k = 0; k <= N; k++) { const a = k / N * PI, u = Math.cos(a) * s, v = Math.sin(a) * s; orlo.push([u * W * (1 + 0.10 * Math.abs(v)), s * 0.096 + v * 0.021 - 0.026]) } // tonda in cima e in fondo
    const n = orlo.length, giri = [[1, 0], [1, 0.0045], [0.90, 0.0075], [0.45, 0.0088], [0, 0.009]]
    telo(C, F, n, giri.length - 1, (i, j) => { const [k, h] = giri[j], q = orlo[i % n], cy = Math.max(-0.122, Math.min(0.07, q[1])), p = [q[0] * k, cy + (q[1] - cy) * k, h], w = unita([q[0], q[1] - cy, j < 2 ? 0.004 : j < 3 ? 0.024 : 0.16]), t = j < 2 ? 0.8 : j < 3 ? 1.5 : 1; return [p, w, [0, 0], [cF[0] * t, cF[1] * t, cF[2] * t, 0]] }, cF)
    C.minuti(() => { for (const h of [0.079, -0.131]) { C.tondo([0, h, 0.007], [0, h, 0.0108], 0.0052, vite, 10, 0.0042); C.asta([-0.0036, h, 0.0109], [0.0036, h, 0.0109], 0.0011, 0.0006, tono(M.buio, 1, 0), [0, 0, 1], true) }
      C.tondo([0, -0.078, 0.006], [0, -0.078, 0.0118], 0.0105, O, 16, 0.0088); C.tondo([0, -0.076, 0.0115], [0, -0.076, 0.0121], 0.0032, tono(M.buio, 1, 0), 10); C.asta([0, -0.0765, 0.0119], [0, -0.0845, 0.0119], 0.0026, 0.0005, tono(M.buio, 1, 0), [0, 0, 1], true) })
    C.tondo([0, 0, 0.006], [0, 0, 0.0135], 0.0185, O, 20, 0.0160); C.tondo([0, 0, 0.0135], [0, 0, 0.0185], 0.0125, O, 16, 0.0100)
    // il collo esce, gira largo e la leva finisce ripiegata verso la porta: non impiglia maniche e zaini
    const L = [[0, 0, 0.014], [0, 0, 0.034], [0.002, 0.0005, 0.046], [0.009, 0.001, 0.0545], [0.022, 0.0015, 0.0575], [0.045, 0.001, 0.058], [0.070, -0.0015, 0.0575], [0.095, -0.003, 0.0565], [0.114, -0.002, 0.052], [0.124, 0.000, 0.043], [0.1262, 0.0008, 0.034]].map(([a, b, c]) => [a * lato, b, c])
    const T = C.raccolto ? 7 : 11, G = L.map((p, i) => unita(L[Math.min(L.length - 1, i + 1)].map((v, k) => v - L[Math.max(0, i - 1)][k]))), su = [0, 1, 0]
    telo(C, O, T, L.length, (i, j) => { const e = Math.min(j, L.length - 1), t = j / (L.length - 1), capo = j === L.length, a = i / T * GIRO, X = unita(piena([0, 0, 0], su, G[e])), Y = piena([0, 0, 0], G[e], X), presa = Math.sin(PI * Math.min(1, Math.max(0, (t - 0.32) / 0.6))), rx = 0.0068 + 0.0008 * presa, ry = 0.0074 + 0.0030 * presa, ca = Math.cos(a), sa = Math.sin(a), k = capo ? 0.02 : 1, m = capo ? G[e] : unita(X.map((v, q) => v * ca / rx + Y[q] * sa / ry)), l = 0.78 + 0.75 * presa; return [L[e].map((v, q) => v + (X[q] * ca * rx + Y[q] * sa * ry) * k + (capo ? G[e][q] * 0.003 : 0)), m, [0, 0], [cO[0] * l, cO[1] * l, cO[2] * l * 0.94, 0]] }, cO)
  })
}
/** Una pelle di pecora buttata sulla panca: gira sul bordo, è folta in mezzo, rada e a ciocche verso l'orlo. */
export function pelle(C, M, x, y, z, giro0 = 0) {
  C.entro(x, y, z, giro0, () => C.in(2, () => {
    const seme = x * 7.7 + z * 3.1 + 5, m = { ...tono(M.pelo, 1, 0), base: M.B.tessuto ?? M.pelo.base }, b = C.tinta(m), q = 0.88 + 0.22 * caso(seme), caldo = 0.92 + 0.12 * caso(seme * 2), base = [b[0] * q, b[1] * q * (0.97 + 0.03 * caldo), b[2] * q * caldo], r = 0.026, su = 0.385, gomito = r * PI / 2, tutto = su + gomito + 0.155, NU = C.raccolto ? 15 : 52, NV = C.raccolto ? 17 : 64
    const letto = (s) => { if (s < su) return [0.002, -0.187 + s, 1, 0]; if (s < su + gomito) { const a = (s - su) / r; return [0.002 - r + r * Math.cos(a), 0.198 + r * Math.sin(a), Math.cos(a), Math.sin(a)] } return [0.002 - r - (s - su - gomito), 0.198 + r, 0, 1] }
    const largo = (v) => (0.175 + 0.085 * Math.sin(PI * Math.min(1, v * 1.12 + 0.08)) ** 0.7) * (1 + 0.07 * Math.sin(v * 17 + seme) + 0.05 * Math.sin(v * 31 + seme * 2)) * (v > 0.86 ? 1 - 0.40 * ((v - 0.86) / 0.14) ** 2 : 1), fine = (u) => tutto - 0.035 * (0.5 + 0.5 * Math.sin(u * 7 + seme)) - 0.03 * u * u
    // ogni ricciolo è una bozza tonda in un posto suo, grande e alta a caso, con la sua spirale: niente file
    const sorte = new Map(), sorti = (i, j) => { const k = i * 4096 + j; let n = sorte.get(k); if (!n) { n = [0]; for (let e = 1; e < 7; e++) n.push(caso(i * 3.17 + j * 57.3 + seme * 1.9 + e * 11.3)); sorte.set(k, n) } return n } // i sei numeri di un ricciolo servono a decine di punti: si tirano una volta sola
    const ricci = (a, c) => { const q = C.raccolto ? 0.040 : 0.027, x = a / q + 40, y = c / q + 40, i0 = Math.floor(x), j0 = Math.floor(y); let m = 0; for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const n = sorti(i, j), dx = x - i - 0.1 - 0.8 * n[1], dy = y - j - 0.1 - 0.8 * n[2], r = 0.62 + 0.38 * n[3], d = Math.hypot(dx, dy) / r; if (d < 1) m = Math.max(m, (0.45 + 0.55 * n[4]) * Math.sqrt(1 - d * d) * (0.88 + 0.12 * Math.cos(Math.atan2(dy, dx) * (n[5] > 0.5 ? 1 : -1) + d * 7 + n[6] * 6))) } return 0.08 + 0.92 * m }
    const folto = (u, v) => { const o = Math.max(0, 1 - Math.abs(u) ** 5) * Math.min(1, v * 9 + 0.05) * Math.min(1, (1 - v) * 7 + 0.05); return Math.sqrt(o) }
    const P = (u, v) => { u = Math.max(-1, Math.min(1, u)); v = Math.max(0, Math.min(1, v)); const X = u * largo(v), s = v * fine(u), [h, zz, ny, nz] = letto(s), t = 0.0015 + folto(u, v) * (0.012 + (C.raccolto ? 0.021 : 0.024) * ricci(X, s)); return [X, h + ny * t, zz + nz * t] }
    const N = (u, v) => { const e = C.raccolto ? 0.03 : 0.012, A = P(u + e, v), B = P(u - e, v), D = P(u, v + e), E = P(u, v - e), n = unita(piena([0, 0, 0], D.map((w, k) => w - E[k]), A.map((w, k) => w - B[k]))), g = letto(v * fine(u)); return n[1] * g[2] + n[2] * g[3] < 0 ? n.map((w) => -w) : n }
    const tinge = (u, v, k) => { const g = ricci(u * largo(v), v * fine(u)), t = (0.36 + 0.86 * g) * (0.72 + 0.28 * folto(u, v)) * k; return [base[0] * t, base[1] * t * (0.95 + 0.05 * g), base[2] * t * (0.86 + 0.14 * g), 0] }
    telo(C, m, NU, NV, (i, j) => { const u = i / NU * 2 - 1, v = j / NV; return [P(u, v), N(u, v), [0, 0], tinge(u, v, 1)] }, base)
    // le ciocche: solo lungo l'orlo. Ognuna è un ricciolo pieno, gonfio nel mezzo e tondo in cima, che esce dal bordo e si arrotola in giù: niente punte
    if (!C.raccolto) C.minuti(() => { const F = C.foglio(m), NI = 24, NJ = 24; for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
      const c = (n) => caso(seme * 1.7 + i * 3.1 + j * 41.7 + n * 17.3), u = Math.max(-0.96, Math.min(0.96, ((i + 0.5 + 0.5 * (j & 1) - 0.25 + 0.7 * (c(1) - 0.5)) / NI) * 2 - 1)), v = Math.max(0.03, Math.min(0.965, (j + 0.5 + 0.7 * (c(2) - 0.5)) / NJ)), orla = Math.abs(u) > 0.84 || v > 0.92; if (!orla) continue; const p = P(u, v), n = N(u, v), o = letto(v * fine(u)), giu = [0, -o[3], o[2]], orlo = Math.max(0, Math.abs(u) - 0.72) / 0.28, dietro = v < 0.09 ? -1 : 1
      const g = (c(3) - 0.5) * 1.9, d = unita([Math.sin(g) + Math.sign(u) * orlo * 1.6, giu[1] * dietro * Math.cos(g * 0.6), giu[2] * dietro * Math.cos(g * 0.6)]), w = unita(piena([0, 0, 0], n, d)), r = 0.0075 + 0.0045 * c(4), h = 0.0070 + 0.0040 * c(5), storta = (c(6) - 0.5) * 0.012, volta = 2.5 + 0.9 * c(7), k = 0.86 + 0.34 * c(9)
      const anello = (t) => { const a = -0.35 + t * volta, cx = 0.004 + r * Math.sin(a), cy = r * (Math.cos(a) - 0.92), largo = h * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55) ** 2)) * (0.72 + 0.28 * Math.min(1, t * 3)), T = tinge(u, v, k * (0.74 + 0.36 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.8)))), nn = n.map((q, e) => q * Math.cos(a) + d[e] * Math.sin(a))
        return [-1, 0, 1].map((l) => { const alza = l ? 0 : 0.0034 * largo / h; return [p.map((q, e) => q + d[e] * cx + n[e] * cy + w[e] * (l * largo + storta * t) + nn[e] * alza), unita(nn.map((q, e) => q + w[e] * l * 0.85)), [0.01 + l * 0.01, t * 0.024], l ? T.map((q, e) => (e < 3 ? q * 0.80 : q)) : T] }) }
      let prima = anello(0); for (const t of [0.3, 0.62, 0.86, 1]) { const ora = anello(t); for (const l of [0, 1]) if (t < 1) { treSfumato(C, F, prima[l], prima[l + 1], ora[l + 1]); treSfumato(C, F, prima[l], ora[l + 1], ora[l]) } else treSfumato(C, F, prima[l], prima[l + 1], ora[1]); prima = ora } } })
  }))
}

// ───────── Luci
// Quando un colore dello strato «luce» arriva a 1 in partita compare una macchia verdastra dal bordo netto: qui si resta sotto 0,9.
/** Il vetro opalino di una lanterna: chiaro dove sta la fiamma, bruno in alto e verso gli angoli. */
function vetri(C, M, x, y, z, r) {
  const base = C.tinta(M.luce), NU = C.raccolto ? 4 : 8, NV = C.raccolto ? 7 : 12, y0 = -0.092, y1 = 0.108, morbido = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
  for (let l = 0; l < 4; l++) { const g = l * PI / 2, c = Math.cos(g), s = Math.sin(g), n = [s, 0, c]
    telo(C, M.luce, NU, NV, (i, j) => { const u = i / NU * 2 - 1, h = y0 + (y1 - y0) * j / NV, e = u * 0.056, fiamma = Math.exp(-(e * e * 2600 + (h + 0.006) ** 2 * (h > -0.006 ? 420 : 1500))), alone = Math.exp(-(e * e * 420 + (h + 0.004) ** 2 * 190)), cera = morbido(0.021, 0.013, Math.abs(e)) * morbido(-0.018, -0.030, h), onda = 1 + 0.05 * Math.sin(e * 210 + h * 90 + l * 2) * Math.sin(h * 170 + l), fumo = 1 - 0.55 * morbido(0.045, 0.108, h), angolo = 1 - 0.38 * u ** 6
      const q = (0.18 + 0.52 * alone) * onda * fumo * angolo * (1 - 0.34 * cera), f = fiamma * 0.13; return [[x + u * r * c + r * s, y + h, z - u * r * s + r * c], n, [0, 0], [Math.min(0.74, base[0] * q + f), Math.min(0.74, base[1] * q * (0.62 + 0.38 * alone) + f * 1.5), Math.min(0.74, base[2] * q * (0.30 + 0.62 * alone) + f * 1.3), 0]] }) }
}
/** Lanterna da muro di ferro battuto: piastra, braccio a ricciolo, anello, tettuccio a due falde e fondo sagomato. Il muro è a z. */
export function lanterna(C, M, x, y, z) {
  C.lume?.(x, y, z + 0.30, 1.35, '#ffcb8c', { forza: 1.7 })
  C.in(1, () => {
    const F = tono(M.ferroA, 1.25, 0), filo = tono(M.ferroA, 2.1, 0), Z = z + 0.22, top = y + 0.30, col = C.tinta(F), filoC = C.tinta(filo)
    C.smussa([x, y + 0.06, z + 0.006], [x, y + 0.34, z + 0.006], 0.05, 0.012, F, 0.004, [0, 0, 1]); for (const h of [0.09, 0.31]) C.tondo([x, y + h, z + 0.010], [x, y + h, z + 0.017], 0.007, filo, 8)
    tubo(C, F, [...arco(8, (t) => { const a = PI * 0.62 * t; return [x, y + 0.10 + 0.21 * Math.sin(a), z + 0.012 + 0.135 * (1 - Math.cos(a))] }), ...arco(5, (t) => { const a = -0.2 + 3.6 * t, r = 0.026 * (1 - 0.35 * t); return [x, top + 0.004 + r * Math.sin(a + 1.3) - 0.014, Z - 0.012 + r * Math.cos(a + 1.3)] })], 0.0072, 10, col)
    tubo(C, F, arco(8, (t) => { const a = t * GIRO; return [x + 0.014 * Math.cos(a), y + 0.262 + 0.014 * Math.sin(a), Z] }), 0.003, 7, col) // l'anello che la tiene
    vetri(C, M, x, y, Z, 0.056)
    for (const a of [-1, 1]) for (const b of [-1, 1]) C.asta([x + a * 0.061, y - 0.095, Z + b * 0.061], [x + a * 0.061, y + 0.115, Z + b * 0.061], 0.013, 0.013, F, [0, 0, 1])
    for (let l = 0; l < 4; l++) C.entro(x, y, Z, l * PI / 2, () => { C.asta([-0.057, 0.045, 0.0605], [0.057, 0.045, 0.0605], 0.005, 0.007, F, [0, 1, 0], true); C.asta([0, -0.09, 0.0605], [0, 0.11, 0.0605], 0.007, 0.005, F, [0, 0, 1], true) }) // le crociere sul vetro
    const quadro = (K, m) => { for (let l = 0; l < 4; l++) C.entro(x, y, Z, l * PI / 2, () => { for (let j = 0; j + 1 < K.length; j++) { const [r, h] = K[j], [R, H] = K[j + 1]; if (Math.abs(r) + Math.abs(R) < 1e-4) continue; C.quad(m, [-r, h, r], [r, h, r], [R, H, R], [-R, H, R]) } }) }
    quadro([[0.001, -0.122], [0.05, -0.120], [0.076, -0.108], [0.078, -0.098], [0.066, -0.092], [0.001, -0.092]], F); quadro([[0.055, 0.108], [0.094, 0.108], [0.097, 0.116], [0.078, 0.138], [0.046, 0.180], [0.034, 0.188], [0.034, 0.206], [0.042, 0.210], [0.040, 0.218], [0.018, 0.236], [0.008, 0.250]], F)
    C.tondo([x, y - 0.142, Z], [x, y - 0.118, Z], 0.006, F, 8, 0.012)
    if (!C.raccolto) C.minuti(() => C.entro(x, y, Z, 0, () => { // le nervature del tettuccio, il filo arrotolato della gronda, i ribattini e la cerniera dello sportello
      for (const a of [-1, 1]) for (const b of [-1, 1]) { tubo(C, F, [[a * 0.0975, 0.116, b * 0.0975], [a * 0.079, 0.139, b * 0.079], [a * 0.047, 0.181, b * 0.047], [a * 0.035, 0.189, b * 0.035]], 0.0034, 6, filoC); C.tondo([a * 0.061, 0.099, b * 0.066], [a * 0.061, 0.099, b * 0.0705], 0.0042, filo, 8, 0.0026); C.tondo([a * 0.061, -0.083, b * 0.066], [a * 0.061, -0.083, b * 0.0705], 0.0042, filo, 8, 0.0026) }
      for (let l = 0; l < 4; l++) C.entro(0, 0, 0, l * PI / 2, () => tubo(C, F, [[-0.097, 0.111, 0.097], [0, 0.111, 0.0975], [0.097, 0.111, 0.097]], 0.0036, 6, filoC))
      for (const h of [-0.055, 0.07]) C.tondo([-0.069, h - 0.011, 0.060], [-0.069, h + 0.011, 0.060], 0.0042, filo, 8); tubo(C, filo, arco(6, (t) => [0.057 + 0.004 * Math.cos(t * PI), 0.004 + 0.022 * t, 0.068 + 0.008 * Math.sin(t * PI)]), 0.0022, 6)
    }))
  })
}
/** Festone d'abete vero: rametti attorno a un cavo che pende, lampadine in mezzo, un fiocco ai capi. `n` campate fra a e b. */
export function festone(C, M, a, b, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.7))) {
  C.in(1, () => {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), d = [(b[0] - a[0]) / L, 0, (b[2] - a[2]) / L], lato = [d[2], 0, -d[0]], verde = { ...M.stampa, c: M.stampa.c.clone().setRGB(1.25, 1.35, 1.15), neve: 0 }, passi = Math.max(8, Math.round(L / n / 0.085)), luce = [M.luce, tono(M.luce, 1), { ...M.luce, c: M.luce.c.clone().setRGB(1, 0.42, 0.2) }]
    for (let k = 0; k < n; k++) {
      const P = (t) => { const q = (k + t) / n; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - 0.06 - 0.21 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * q] }
      tubo(C, tono(M.abete, 0.5, 0), arco(10, P), 0.012, 5)
      for (let i = 0; i < passi; i++) for (let w = 0; w < 7; w++) { // tutti nello stesso verso, coricati uno sull'altro come le code d'abete legate al filo
        const s = a[0] * 3 + k * 41 + i * 5.3 + w * 1.7, t = (i + caso(s)) / passi, p = P(t), g = w / 7 * GIRO + i * 0.9 + 0.5 * caso(s * 3), r = 0.135 + 0.05 * caso(s * 7), n0 = lato.map((v, j) => v * Math.cos(g) + (j === 1 ? Math.sin(g) : 0)), v = unita(n0.map((q, j) => q * (0.42 + 0.3 * caso(s * 2)) + d[j] * 0.85)), T = unita(piena([0, 0, 0], d, n0)), l = 0.034 + 0.012 * caso(s * 5)
        const Q = (e, o) => p.map((q, j) => q + n0[j] * 0.012 + v[j] * e * r + T[j] * o * l), m = caso(s * 11) > 0.88 ? { ...verde, neve: 0.5 } : verde; C.ritaglia(m, w % 3 ? 'ramo' : 'ramo2', Q(0, -1), Q(1, -1), Q(1, 1), Q(0, 1), [0.05, 1, 0.08, 0.92]); C.ritaglia(m, 'ramo', Q(0, 1), Q(1, 1), Q(1, -1), Q(0, -1), [0.05, 1, 0.08, 0.92])
      }
      for (let i = 0, m = Math.round(passi * 0.55); i < m; i++) { const s = k * 17 + i * 3.1, p = P((i + 0.5) / m), g = caso(s) * GIRO, o = lato.map((v, j) => v * Math.cos(g) + (j === 1 ? Math.sin(g) * 0.9 - 0.2 : 0)); lampadina(C, luce[i % 5 === 2 ? 2 : 0], M, p.map((q, j) => q + o[j] * 0.078), 0.013, o, false) }
    }
    for (const q of [a, b]) C.entro(q[0], q[1] - 0.06, q[2], Math.atan2(lato[0], lato[2]), () => fiocco(C, M))
  })
}
function fiocco(C, M) {
  const m = tono(M.vermiglio, 1, 0), col = C.tinta(m); for (const e of [-1, 1]) for (const s of [-1, 1]) { telo(C, m, 8, 1, (i, j) => { const a = i / 8 * PI, x = s * 0.075 * Math.sin(a), y = 0.035 * Math.sin(a * 2) * (i < 4 ? 1 : 1) + 0.008, n = unita([0.2 * s, 0.2, e]); return [[x, y, 0.075 + (j - 0.5) * 0.034 + 0.014 * Math.sin(a) + e * 0.0005], [s * Math.cos(a) * e, e * 0.7, 0.4 * e], [0, 0]] }, col); telo(C, m, 1, 4, (i, j) => { const t = j / 4; return [[s * (0.012 + 0.045 * t) + (i - 0.5) * 0.032, -0.012 - 0.135 * t - (j === 4 ? 0.014 * (i ^ (s > 0 ? 1 : 0)) : 0), 0.078 + 0.012 * Math.sin(t * 5) + e * 0.0005], [0, 0.1, e], [0, 0]] }, [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85, 0]) }
  C.scatola(0.026, 0.03, 0.024, m, 0, 0.002, 0.08)
}
/** Una lampadina a goccia: `v` = da che parte guarda la punta. */
function lampadina(C, m, M, p, r, v = [0, -1, 0], attacco = true) {
  const K = [[0.55, 0], [0.95, 0.7], [1, 1.25], [0.72, 1.9], [0.001, 2.2]], t = unita(v), X = unita(piena([0, 0, 0], Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), Y = piena([0, 0, 0], t, X), N = attacco ? 9 : 6, col = C.tinta(m), F = (i, j) => { const a = i / N * GIRO, n = X.map((q, k) => q * Math.cos(a) + Y[k] * Math.sin(a)), [q, h] = K[j], k = [1.05, 1.15, 1.1, 0.85, 0.7][j]; return [p.map((o, w) => o + n[w] * q * r + t[w] * h * r), unita(n.map((o, w) => o * (1 - j / 5) + t[w] * (j / 3 - 0.3))), [0, 0], [Math.min(0.9, col[0] * k), Math.min(0.9, col[1] * k), Math.min(0.9, col[2] * k), 0]] }
  telo(C, m, N, attacco ? 4 : 3, attacco ? F : (i, j) => F(i, [0, 1, 3, 4][j]))
  if (attacco) C.tondo(p.map((q, k) => q - t[k] * r * 1.15), p.map((q, k) => q + t[k] * r * 0.12), r * 0.46, tono(M.ferroA, 0.7, 0), 9, r * 0.54)
}
/** Un filo di lucine fra due punti, che pende di `pancia`. */
export function lucine(C, M, a, b, n = 12, pancia = 0.35) {
  C.in(1, () => { const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - pancia * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], nero = tono(M.ferroA, 0.6, 0); tubo(C, nero, arco(Math.max(10, n * 2), P), 0.0055, 4)
    for (let k = 0; k < n; k++) { const p = P((k + 0.5) / n); C.tondo([p[0], p[1] + 0.004, p[2]], [p[0], p[1] - 0.022, p[2]], 0.006, nero, 5); lampadina(C, tono(M.luce, 0.9 + 0.2 * caso(k * 3 + a[0]), 0), M, [p[0], p[1] - 0.046, p[2]], 0.029) } })
}
/** La bugia sul tavolo: piattino smaltato col manico, candela mezza consumata che cola, stoppino e fiamma. Il piano è a y. */
export function candela(C, M, x, y, z, seme = 1) {
  C.entro(x, y, z, caso(seme) * 6, () => {
    const s = tono(M.T('tinta', 0x1d5a3c, { neve: 0 }), 1), cera = M.T('tinta', 0xf6ecd2, { neve: 0 }), h = 0.055 + 0.05 * caso(seme * 3)
    giro(C, s, [[0.001, 0.0005], [0.044, 0.001], [0.058, 0.010], [0.066, 0.019], [0.0675, 0.0205], [0.0665, 0.0215], [0.063, 0.0205], [0.054, 0.012], [0.040, 0.0052], [0.020, 0.0048], [0.0185, 0.008], [0.0175, 0.030], [0.0185, 0.032], [0.0165, 0.033]], 26); giro(C, tono(M.bianco, 0.95, 0), [[0.0672, 0.0199], [0.068, 0.0208], [0.0670, 0.0219], [0.0655, 0.0215]], 26) // il filo bianco dello smalto
    tubo(C, s, arco(9, (t) => { const a = -2.2 + 4.4 * t; return [0, 0.021 + 0.017 * Math.sin(a), 0.071 + 0.015 * Math.cos(a)] }), 0.0036, 6)
    giro(C, cera, [[0.0125, 0.02], [0.0125, h - 0.004], [0.0118, h + 0.002], [0.0095, h + 0.001], [0.005, h - 0.003], [0.001, h - 0.003]], 16); for (let k = 0; k < 4; k++) { const a = caso(seme + k * 3) * GIRO, l = 0.012 + 0.03 * caso(seme * 2 + k); tubo(C, cera, arco(4, (t) => [Math.sin(a) * (0.0118 + 0.0014 * t), h - l * t, Math.cos(a) * (0.0118 + 0.0014 * t)]), 0.0026, 6, undefined, (t) => 0.6 + 0.6 * t) }
    C.tondo([0, h - 0.003, 0], [0.001, h + 0.007, 0], 0.0009, tono(M.ferroA, 0.4, 0), 5); giro(C, { ...M.luce, c: M.luce.c.clone().setRGB(1, 0.62, 0.22) }, [[0.0012, h + 0.004], [0.0042, h + 0.010], [0.0044, h + 0.014], [0.0026, h + 0.022], [0.0002, h + 0.031]], 9)
  })
}
/** Tovaglia corta di traverso al tavolo lungo L: tessuto sottile, orlo, testate che cadono a pieghe. Il piano è a y; rossa = a quadretti. */
export function tovaglia(C, M, L, larga, y, rossa, seme = 1) {
  const m = { ...(rossa ? M.stampaA : { ...M.bianco, base: M.B.tessuto }), neve: 0, mosso: 0 }, giu = 0.17, X = L / 2 + 0.006, q = 0.128, bianco = C.tinta(m)
  if (rossa) { const F = C.foglio(m), nx = Math.round((2 * X + 2 * giu) / q), nz = Math.max(1, Math.round(larga / q)), S = X + giu, D = (s) => { const o = Math.abs(s) - X; return o <= 0 ? [s, y, 0] : [Math.sign(s) * (X + 0.004 * Math.min(1, o * 40)), y - o, o] }
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { let s0 = -S + 2 * S * i / nx, s1 = -S + 2 * S * (i + 1) / nx, z0 = -larga / 2 + larga * k / nz, z1 = z0 + larga / nz; const pezzi = [-X, X].filter((v) => v > s0 + 1e-4 && v < s1 - 1e-4), T = [s0, ...pezzi, s1]
      for (let j = 0; j + 1 < T.length; j++) for (const e of [1, -1]) { if (e < 0 && Math.abs((T[j] + T[j + 1]) / 2) < X) continue; const N = (s) => (Math.abs((T[j] + T[j + 1]) / 2) > X ? [Math.sign(s) * e, 0, 0] : [0, 1, 0]), P = (s, z) => { const [a, b, o] = D(s); return [a + Math.sign(s) * o * 0.16 * Math.max(0, Math.sin(z * 21 + seme)) - (e < 0 ? 0.0008 * Math.sign(s) : 0), b, z] }, U = ritaglio('quadretti', (T[j] - s0) / (s1 - s0), (T[j + 1] - s0) / (s1 - s0), 0, 1); tre(C, F, bianco, P(T[j], z1), P(T[j + 1], z1), P(T[j + 1], z0), N(s0), N(s1), N(s1), U[0], U[1], U[2]); tre(C, F, bianco, P(T[j], z1), P(T[j + 1], z0), P(T[j], z0), N(s0), N(s1), N(s0), U[0], U[2], U[3]) } }
    return }
  const lino = [bianco, bianco.map((v, i) => (i < 3 ? v * [0.55, 0.62, 0.72][i] : 0))], nz = 14
  const Z = (k) => [-0.5, -0.465, -0.43, -0.415, -0.38, -0.2, -0.1, 0, 0.1, 0.2, 0.38, 0.415, 0.43, 0.465, 0.5][k] * larga, banda = (k) => (k === 1 || k === 3 || k === 10 || k === 12 ? lino[1] : lino[0]) // due righe tessute per parte
  for (let k = 0; k < nz; k++) { telo(C, m, 6, 1, (i, j) => [[-X + 2 * X * i / 6, y, Z(k + j)], [0, 1, 0], [-X + 2 * X * i / 6, Z(k + j)]], banda(k)); for (const l of [-1, 1]) for (const e of [1, -1]) telo(C, m, 1, 5, (j, i) => { const o = giu * i / 5, z = Z(k + j), f = 0.16 * o * Math.max(0, Math.sin(z * 21 + seme + l)) + 0.004 * Math.min(1, o * 60), d = 0.16 * o * 21 * Math.cos(z * 21 + seme + l) * (Math.sin(z * 21 + seme + l) > 0 ? 1 : 0); return [[l * (X + f) - (e < 0 ? l * 0.0008 : 0), y - o, z * (1 - 0.03 * o / giu)], unita([l * e, i ? 0.05 : 0.5 * (e > 0 ? 1 : 0), -d * e * 0.8]), [o + X, z]] }, banda(k)) }
}

// ───────── Abete nel mastello
/** Dodici palchi di rami larghi che si coprono l'un l'altro, il cuore scuro che nasconde il fusto, neve sulle punte, lampadine e una stella di legno. */
export function abetino(C, M, h, vaso, seme) {
  const m = tono(vaso, 1, 0), N = 16, verde = { ...M.stampa, c: M.stampa.c.clone().setRGB(1.2, 1.3, 1.1), neve: 0 }, buio = tono(M.abete, 0.3, 0)
  C.tocca(0, 0, 0.2, 0.2, { sfuma: 0.12 }); for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * GIRO, w = GIRO / N * 0.485, V = fibra(seme + k), c = tinta(C, m, 0.8 + 0.4 * caso(seme + k * 1.7)), P = (u, y, r) => [Math.sin(a + u * w) * r, y, Math.cos(a + u * w) * r], n = [Math.sin(a), 0, Math.cos(a)]; telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, j ? 0.40 : 0, j ? 0.278 : 0.218), n, V(j * 0.4, i)], c); telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, 0.40, j ? 0.255 : 0.278), [0, 1, 0], V(j * 0.02, i)], c); telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, j ? 0.40 : 0.34, 0.255), n.map((q) => -q), V(j * 0.06, i)], c) }
  giro(C, buio, [[0.217, 0], [0.274, 0.392]], N); for (const [y, r] of [[0.075, 0.2325], [0.29, 0.2645]]) giro(C, tono(M.ferro, 1.15, 0), [[r, y], [r + 0.0045, y + 0.001], [r + 0.0045, y + 0.001], [r + 0.0095, y + 0.034], [r + 0.0095, y + 0.034], [r + 0.005, y + 0.035]], N * 2)
  giro(C, M.neve, [[0.25, 0.355], [0.21, 0.385], [0.12, 0.398], [0.001, 0.402]], 18)
  const base = 0.46, cima = 0.36 + h, giri = 17, R = (t) => h * (0.345 - 0.265 * t ** 0.95) // il raggio al palco t
  giro(C, buio, [[R(0) * 0.36, base - 0.03], [R(0.35) * 0.32, base + (cima - base) * 0.35], [R(0.8) * 0.2, base + (cima - base) * 0.8], [0.004, cima]], 9); C.tondo([0, 0.38, 0], [0, base, 0], 0.034, M.scuro, 9)
  const ombra = { ...verde, c: verde.c.clone().multiplyScalar(0.42) }, verdi = [0x2c5a34, 0x24503a, 0x376537, 0x1d432e].map((q) => C.tinta({ ...M.abete, c: M.abete.c.clone().set(q), mosso: 0, neve: 0 })), punta = C.tinta({ ...M.abete, c: M.abete.c.clone().set(0x6f9450), mosso: 0, neve: 0 }), rametto = tono(M.scuro, 0.62, 0), Fa = () => C.foglio(M.abete)
  /** Un rametto da A a B con gli aghi di qua, di là e di sopra: ogni ago è un triangolo sottile, chiaro in punta. */
  const rado = C.raccolto ? 2.6 : 1.35, spesso = 0.0021 * (C.raccolto ? 1.7 : 1.25) // nel paese gli arredi non spariscono mai: meno aghi, più larghi
  const aghi = (A, B, su, lungo, passo, s0, tono_) => { const d = B.map((v, i) => v - A[i]), L = Math.hypot(...d) || 1, T = d.map((v) => v / L), X = unita(piena([0, 0, 0], T, su)), Y = piena([0, 0, 0], X, T), n = Math.max(C.raccolto ? 2 : 3, Math.round(L / passo / rado)), F = Fa(), base = verdi[Math.floor(caso(s0) * 4)].map((v) => v * tono_), cima = punta.map((v, i) => (v * 0.45 + base[i] * 0.7)) 
    for (let i = 0; i < n; i++) { const t = (i + 0.4 * caso(s0 + i)) / n, l = lungo * (0.75 + 0.45 * caso(s0 * 3 + i * 1.7)) * (1 - 0.45 * t * t), lato = i % 3, a = lato === 2 ? PI / 2 + 0.9 * (caso(s0 + i * 7) - 0.5) : (lato ? PI : 0) + (lato ? -1 : 1) * (0.05 + 0.5 * caso(s0 + i * 5)), o = X.map((v, k) => v * Math.cos(a) + Y[k] * Math.sin(a)), p = A.map((v, k) => v + d[k] * t), q = p.map((v, k) => v + (T[k] * 0.62 + o[k] * 0.78) * l), w = unita(piena([0, 0, 0], T, o)).map((v) => v * spesso), nn = unita(Y.map((v, k) => v + o[k] * 0.35))
      const g = T.map((v) => v * spesso); for (const e of [1, -1]) C.tri(F, base, ...(e > 0 ? [p.map((v, k) => v - g[k] - w[k]), p.map((v, k) => v + g[k] + w[k]), q] : [p.map((v, k) => v + g[k] + w[k]), p.map((v, k) => v - g[k] - w[k]), q]), nn, nn, nn, [0, 0], [0, 0], [0, 0]); for (const e of [2, 1]) { const da = F.n - e * 39 + 26 + 8; F.v[da] = cima[0]; F.v[da + 1] = cima[1]; F.v[da + 2] = cima[2] } } }
  for (let p = 0; p < giri; p++) { const t = p / (giri - 1), n = Math.round(10 - 4 * t), q = base + (cima - 0.1 - base) * t
    for (let k = 0; k < n; k++) { const s0 = seme + p * 7 + k * 3.3, a = (k + 0.5 * (p % 2)) / n * GIRO + 0.4 * (caso(s0) - 0.5), l = R(t) * (0.86 + 0.26 * caso(s0 * 2)), s = Math.sin(a), c = Math.cos(a), w = Math.max(0.05, l * 0.34), giu = l * (0.42 + 0.10 * t), tw = 0.4 * (caso(s0 * 3) - 0.5), P = (r, f, e) => [s * r + c * f, q + e + f * tw, c * r - s * f], r0 = l * 0.16, m1 = l * 0.6, ramo = k % 3 ? 'ramo' : 'ramo2'
      // il fondo del ramo: i ritagli di prima, più stretti e scuri, che da lontano fanno la massa e da vicino l'ombra fra gli aghi
      C.ritaglia(ombra, ramo, P(r0, -w, -0.008), P(m1, -w, -giu * 0.35 - w * 0.2 - 0.008), P(m1, w, -giu * 0.35 - w * 0.2 - 0.008), P(r0, w, -0.008), [0.05, 0.55, 0, 1]); C.ritaglia(ombra, ramo, P(m1, -w, -giu * 0.35 - w * 0.2 - 0.008), P(l * 0.95, -w * 0.9, -giu - w * 0.15), P(l * 0.95, w * 0.9, -giu - w * 0.15), P(m1, w, -giu * 0.35 - w * 0.2 - 0.008), [0.55, 1, 0, 1])
      C.ritaglia(ombra, 'ramo2', P(r0, 0, -w * 0.7), P(l * 0.92, 0, -giu - w * 0.7), P(l * 0.92, 0, -giu + w * 0.25), P(r0, 0, w * 0.5))
      const H = (r) => { const v = r / l; return -giu * (v < 0.6 ? 0.35 * v / 0.6 : 0.35 + 0.65 * ((v - 0.6) / 0.4) ** 1.25) + 0.10 * l * Math.max(0, v - 0.75) }, asse = [0.2, 0.42, 0.64, 0.84, 1.03].map((v) => P(l * v, 0, H(l * v))), luce = 0.72 + 0.5 * caso(s0 * 4.3) + 0.15 * t
      C.minuti(() => { if (!C.raccolto) tubo(C, rametto, asse, 0.0030, 4, undefined, (v) => 1.25 - 0.85 * v)
        for (let i = 0; i < 4; i++) aghi(asse[i], asse[i + 1], [0, 1, 0], 0.034, 0.0150, s0 + i * 11, luce * (0.8 + 0.1 * i))
        for (let i = 0; i < (C.raccolto ? 3 : 5); i++) { const v = 0.34 + (C.raccolto ? 0.22 : 0.125) * i, e = i % 2 ? 1 : -1, lung = w * (1.12 - 0.62 * v) * (0.85 + 0.4 * caso(s0 + i * 13)), A = P(l * v, 0, H(l * v)), B = P(l * v + lung * 0.72, e * lung, H(l * v) - lung * (0.32 + 0.2 * caso(s0 + i))); aghi(A, B, [0, 1, 0], 0.031, 0.0165, s0 + i * 17 + 3, luce) } })
      if (caso(s0 * 5) > 0.60) for (let u = 0, q0 = caso(s0 * 6) > 0.45 ? 3 : 2; u < q0; u++) { const gi = C.raccolto ? 7 : 9, an = C.raccolto ? 2 : 3 // la neve sta sul ramo a mucchietti, ognuno diverso, coi bordi mangiati
        const e = (g) => caso(s0 * 2.3 + u * 19.1 + g * 7.7), r1 = l * (0.40 + 0.20 * u + 0.09 * e(1)), f1 = w * 0.42 * (e(2) - 0.5), la = l * (0.085 + 0.05 * e(3)), lb = w * (0.17 + 0.15 * e(4)), al = 0.013 + 0.013 * e(5), G = (i, j) => { const a = i / gi * GIRO, d = Math.min(1, j / an), o = d * (1 + 0.20 * Math.sin(a * 2 + s0) + 0.15 * Math.sin(a * 3 + u * 2 + s0 * 2) + 0.10 * Math.sin(a * 5 + s0 * 3)), r = r1 + Math.cos(a) * la * o, f = f1 + Math.sin(a) * lb * o; return P(r, f, H(r) - Math.abs(f) * 0.32 + al * (Math.sqrt(Math.max(0, 1 - d * d)) - 0.10) + (d < 1 ? 0.003 * Math.sin(r * 210 + f * 170 + s0) : 0) + 0.003) }
        telo(C, M.neve, gi, an, (i, j) => { const m = G(i, j), A = G(i + 0.5, Math.max(0.4, j)), B = G(i - 0.5, Math.max(0.4, j)), D = G(i, Math.min(an, j + 0.4)), E = G(i, Math.max(0, j - 0.4)), N = j ? unita(piena([0, 0, 0], A.map((v, z) => v - B[z]), D.map((v, z) => v - E[z]))) : [0, 1, 0]; return [m, N[1] < 0 ? N.map((v) => -v) : N, [m[0], m[2]]] }) }
      if (!((k * 2 + p) % 5)) C.in(1, () => lampadina(C, tono(M.luce, 1, 0), M, P(l * 0.97, w * 0.1, H(l * 0.97) - 0.004), 0.0082, [s * 0.4, -1, c * 0.4], !C.raccolto)) } }
  for (let k = 0; k < 3; k++) { const a = k * PI / 3, c = Math.cos(a), s = Math.sin(a), l = h * 0.06, y0 = cima - 0.14; C.ritaglia(ombra, 'ramo2', [-c * l, y0, -s * l], [-c * l * 0.4, cima + 0.02, -s * l * 0.4], [c * l * 0.4, cima + 0.02, s * l * 0.4], [c * l, y0, s * l]) }
  C.minuti(() => { aghi([0, cima - 0.16, 0], [0.004, cima + 0.06, 0.002], [1, 0, 0], 0.022, 0.0035, seme + 5, 1); for (let k = 0; k < 9; k++) { const a = k * 2.4, y = cima - 0.15 + k * 0.014; aghi([0, y, 0], [Math.sin(a) * h * 0.055, y + 0.015, Math.cos(a) * h * 0.055], [0, 1, 0], 0.02, 0.009, seme + k * 9, 1) } })
}

// ───────── Il fungo che scalda
/** Mobiletto d'acciaio con lo sportello, asta, bruciatore con la rete arroventata, cappello bombato. Alto 2,2 metri, largo 86 centimetri. */
export function stufa(C, M) {
  const I = tono(M.inox, 0.8, 0), nero = tono(M.ferroA, 1.1, 0), scuro = tono(M.ferroA, 0.45, 0), N = 36
  C.tocca(0, 0, 0.24, 0.24, { sfuma: 0.14 })
  giro(C, nero, [[0.262, 0], [0.268, 0.006], [0.268, 0.036], [0.262, 0.042], [0.236, 0.044]], N); giro(C, I, [[0.236, 0.044], [0.236, 0.735], [0.236, 0.735], [0.231, 0.752], [0.218, 0.764], [0.198, 0.770], [0.198, 0.770], [0.12, 0.786], [0.052, 0.812], [0.040, 0.84]], N)
  const F = (a, y, r = 0.2375) => [Math.sin(a) * r, y, Math.cos(a) * r] // lo sportello: segue il tondo del mobiletto, col suo taglio attorno
  const pezzo = (m, a0, a1, y0, y1, r) => telo(C, m, 8, 1, (i, j) => { const a = a0 + (a1 - a0) * i / 8; return [F(a, j ? y1 : y0, r), [Math.sin(a), 0, Math.cos(a)], [a * 0.2, j]] }); pezzo(scuro, -0.62, 0.62, 0.075, 0.705, 0.2366); pezzo(tono(M.inox, 0.86, 0), -0.603, 0.603, 0.079, 0.701, 0.2385)
  C.minuti(() => { for (let k = 0; k < 6; k++) pezzo(scuro, -0.26, 0.26, 0.13 + k * 0.024, 0.140 + k * 0.024, 0.2392); tubo(C, nero, [F(0.44, 0.42, 0.236), F(0.44, 0.425, 0.262), F(0.44, 0.45, 0.268), F(0.44, 0.50, 0.268), F(0.44, 0.525, 0.262), F(0.44, 0.53, 0.236)], 0.006, 7); for (const y of [0.16, 0.62]) C.tondo(F(-0.625, y - 0.03, 0.241), F(-0.625, y + 0.03, 0.241), 0.006, nero, 8) })
  giro(C, I, [[0.0285, 0.83], [0.0285, 1.84]], 16); for (const y of [0.835, 1.32, 1.80]) giro(C, nero, [[0.0285, y], [0.037, y + 0.004], [0.037, y + 0.030], [0.0285, y + 0.034]], 16)
  giro(C, I, [[0.030, 1.822], [0.062, 1.832], [0.090, 1.852], [0.100, 1.876], [0.101, 1.930], [0.101, 1.930], [0.088, 1.938], [0.070, 1.938]], 28)
  C.tondo([0, 1.892, 0.098], [0, 1.892, 0.128], 0.019, nero, 14, 0.0165); C.scatola(0.004, 0.028, 0.004, tono(M.vermiglio, 1, 0), 0, 1.892, 0.129)
  // la rete che scotta: arancio vivo in basso, più spenta in cima, e fuori la gabbia
  const f = { ...M.brace, c: M.brace.c.clone().setRGB(0.40, 0.055, 0.010) }; giro(C, f, [[0.073, 1.938, 1.35], [0.079, 1.975, 1.6], [0.085, 2.02, 1.15], [0.091, 2.065, 0.7], [0.097, 2.112, 0.35]], 28)
  C.in(1, () => { for (let k = 0; k < 20; k++) { const a = k / 20 * GIRO, s = Math.sin(a), c = Math.cos(a); tubo(C, scuro, [[s * 0.083, 1.934, c * 0.083], [s * 0.109, 2.116, c * 0.109]], 0.0021, 4) } for (const [y, r] of [[1.952, 0.0855], [1.985, 0.090], [2.018, 0.0948], [2.051, 0.0995], [2.084, 0.104], [2.112, 0.108]]) tubo(C, scuro, arco(28, (t) => [Math.sin(t * GIRO) * r, y, Math.cos(t * GIRO) * r]), 0.0021, 4) })
  giro(C, nero, [[0.112, 2.110], [0.113, 2.122], [0.06, 2.146], [0.02, 2.158]], 28)
  giro(C, tono(M.inox, 0.6, 0), [[0.02, 2.160], [0.20, 2.146], [0.33, 2.116], [0.405, 2.080], [0.418, 2.070]].reverse(), 48, { fuori: -1 }); giro(C, I, [[0.418, 2.070], [0.4245, 2.071], [0.427, 2.077], [0.4245, 2.083], [0.417, 2.085], [0.417, 2.085], [0.34, 2.124], [0.21, 2.163], [0.09, 2.183], [0.001, 2.188]], 48)
  telo(C, M.neve, 30, 5, (i, j) => { const a = i / 30 * GIRO, L = 0.30 + 0.028 * Math.sin(a * 2 + 1) + 0.016 * Math.sin(a * 5), q = [1, 0.985, 0.92, 0.7, 0.35, 0.03][j], r = L * q, sotto = 2.188 - 0.36 * r * r - 0.10 * r, y = sotto + [-0.002, 0.012, 0.024, 0.032, 0.036, 0.037][j], n = unita([Math.sin(a) * [1, 1, 0.7, 0.35, 0.2, 0][j], [0.1, 0.5, 1, 1, 1, 1][j], Math.cos(a) * [1, 1, 0.7, 0.35, 0.2, 0][j]]); return [[Math.sin(a) * r, y, Math.cos(a) * r], n, [r, a]] }) // la neve posata sul cappello
  C.tondo([0, 2.183, 0], [0, 2.238, 0], 0.012, nero, 12, 0.008)
  for (const l of [-1, 1]) { const a = PI + l * 0.42, P = F(a, 0.05, 0.262), o = [Math.cos(a), 0, -Math.sin(a)]; C.tondo(P.map((q, k) => q - o[k] * 0.014), P.map((q, k) => q + o[k] * 0.014), 0.05, scuro, 18); C.tondo(P.map((q, k) => q - o[k] * 0.0155), P.map((q, k) => q + o[k] * 0.0155), 0.024, tono(M.zinco, 0.7, 0), 12) }
}

// ───────── Griglia
/** Il braciere da griglia: catino smaltato col bordo, brace sotto, graticola di tondini, ripiano di legno con pinza e senape, i würstel che si rosolano. */
export function braceria(C, M) {
  const smalto = tono(M.nero ?? M.ferroA, 1.5, 0), acc = tono(M.inox, 0.78, 0), ferro = tono(M.ferroA, 1.3, 0), S = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]
  giro(C, smalto, [[0.001, 0.585], [0.13, 0.588], [0.24, 0.622], [0.33, 0.69], [0.392, 0.775], [0.416, 0.842], [0.418, 0.862], [0.426, 0.868], [0.436, 0.868], [0.441, 0.873], [0.438, 0.879], [0.424, 0.880]], 60); giro(C, tono(M.ferroA, 0.55, 0), [[0.424, 0.880], [0.408, 0.872], [0.400, 0.82], [0.33, 0.79], [0.001, 0.785]], 60)
  { // la brace: pezzi rotti, neri fuori e accesi nelle crepe, coperti qua e là di cenere
    const L = M.T('luce', 0xffffff, { neve: 0 }), S1 = [[0.30, 0.035, 0.002], [0.46, 0.085, 0.006], [0.16, 0.012, 0.001]], cenere = [[0.003, 0.0026, 0.0025], [0.022, 0.020, 0.019], [0.012, 0.0035, 0.002]]
    giro(C, { ...L, c: L.c.clone().setRGB(0.05, 0.004, 0.001) }, [[0.34, 0.7935], [0.001, 0.7865]].reverse().map(([r, y]) => [r, y]), 24); for (let k = 0; k < 74; k++) { const a = k * 2.399, r = 0.325 * Math.sqrt((k + 0.5) / 74), d = 0.027 + 0.014 * caso(k * 3), h = 0.797 + 0.022 * caso(k * 5), o = S(a, r, 0), vivo = S1[k % 3], sopra = cenere[Math.floor(caso(k * 1.7) * 2.99)]
      telo(C, L, 7, 3, (i, j) => { const g = i / 7 * GIRO + k, e = d * [1.02, 1, 0.68, 0.02][j] * (0.72 + 0.5 * caso(i % 7 + k * 7)) * (1 + 0.3 * Math.cos(g * 2 + k)), y = h + [-0.016, 0.001, 0.0145, 0.0175][j] + 0.004 * caso(i % 7 + k * 3 + j) * (j < 3), q = [1, 0.62, 0.12, 0][j] * (0.6 + 0.8 * caso(i % 7 * 3 + k)); return [[o[0] + Math.sin(g) * e, y, o[2] + Math.cos(g) * e], unita([Math.sin(g), 0.3 + j, Math.cos(g)]), [0, 0], [...sopra.map((v, z) => Math.min(1, v * (1 - Math.min(1, q)) + vivo[z] * q)), 0]] }) }
  }
  const R = 0.402, giu = 0.8815; tubo(C, acc, arco(40, (t) => S(t * GIRO, R, giu)), 0.0045, 6); for (const q of [-0.17, 0.17]) { const l = Math.sqrt(R * R - q * q); tubo(C, acc, [[q, giu - 0.006, -l], [q, giu - 0.006, l]], 0.004, 5) }
  for (let k = -12; k <= 12; k++) { const q = k * 0.0315, l = Math.sqrt(Math.max(0, R * R - q * q)); if (l > 0.03) tubo(C, acc, [[-l, giu, q], [0, giu, q], [l, giu, q]], 0.0031, 5) }
  for (const a of [0.5, 0.5 + GIRO / 3, 0.5 + 2 * GIRO / 3]) { tubo(C, ferro, [S(a, 0.30, 0.67), S(a, 0.345, 0.36), S(a, 0.395, 0.012)], 0.0145, 8); C.tondo(S(a, 0.397, 0), S(a, 0.396, 0.03), 0.021, tono(M.ferroA, 0.5, 0), 10, 0.018); tubo(C, ferro, [S(a, 0.372, 0.17), S(a + GIRO / 6, 0.19, 0.17), S(a + GIRO / 3, 0.372, 0.17)], 0.007, 6) }
  giro(C, tono(M.lamiera, 1.1, 0), [[0.001, 0.182], [0.185, 0.180], [0.205, 0.196], [0.208, 0.196], [0.19, 0.176], [0.001, 0.176]].reverse(), 24) // il piatto che raccoglie la cenere
  for (const l of [-1, 1]) { for (const u of [-0.075, 0.075]) C.tondo([l * 0.425, 0.846, u], [l * 0.478, 0.846, u], 0.005, acc, 7); C.tondo([l * 0.478, 0.846, -0.088], [l * 0.478, 0.846, 0.088], 0.0135, tono(M.scuro, 1.1, 0), 12) }
  // i würstel: curvi, legati ai capi, più scuri sopra e con le righe della graticola
  const bruni = [0x8a3a1c, 0x74301a, 0x9c4a24, 0xb8683a], F = []
  for (let k = 0; k < 11; k++) { const chiaro = k % 4 === 3, m = M.T('tinta', bruni[k % 4], { neve: 0, mosso: 0.1 }), c = C.tinta(m), g = (k * 7 % 5 - 2) * 0.10 + PI / 2, x = -0.21 + (k % 4) * 0.148 + (k > 7 ? 0.07 : 0), z = -0.19 + Math.floor(k / 4) * 0.175, r = chiaro ? 0.0165 : 0.0148, l = chiaro ? 0.066 : 0.078, pie = 0.010 * (k % 2 ? 1 : -1), y = giu + 0.0031 + r
    const n = 30, L = arco(n, (t) => { const u = (t * 2 - 1) * l; return [x + u * Math.sin(g) + pie * (1 - (u / l) ** 2) * Math.cos(g), y, z + u * Math.cos(g) - pie * (1 - (u / l) ** 2) * Math.sin(g)] })
    const prof = (t) => { const e = Math.min(t, 1 - t) * 2; return e < 0.02 ? 0.24 : Math.min(1, 0.42 + 2.6 * Math.sqrt(Math.max(0, e - 0.02))) }
    const T = unita([Math.sin(g), 0, Math.cos(g)]), X = [T[2], 0, -T[0]]; telo(C, m, 10, n, (i, j) => { const a = i / 10 * GIRO, t = j / n, w = [X[0] * Math.cos(a), Math.sin(a), X[2] * Math.cos(a)], q = prof(t) * r, f = ((t * 2 * l + 0.012 * Math.cos(a)) / 0.031 + 5) % 1, riga = Math.sin(a) > 0 ? 1 - 0.62 * Math.max(0, 1 - Math.abs(f - 0.5) * 7) : 1, su = (0.88 + 0.2 * caso(k * 5 + j)) * (Math.sin(a) < -0.3 ? 0.6 : 1) * riga; return [L[j].map((v, o) => v + w[o] * q), w, [0, 0], [c[0] * su, c[1] * su, c[2] * su, 0]] }, c) }
  // il ripiano di lato: tagliere, pinza, il barattolo della senape
  C.entro(0, 0, 0, -0.35, () => { for (let k = 0; k < 3; k++) C.smussa([0.50 + k * 0.077, 0.838, -0.15], [0.50 + k * 0.077, 0.838, 0.15], 0.073, 0.018, { ...M.mieleP, neve: 0 }, 0.004); for (const u of [-0.10, 0.10]) tubo(C, ferro, [[0.36, 0.74, u], [0.50, 0.822, u], [0.68, 0.825, u]], 0.007, 6)
    giro(C, M.T('tinta', 0xd9a514, { neve: 0 }), [[0.022, 0.848], [0.026, 0.852], [0.026, 0.93], [0.023, 0.945], [0.010, 0.952], [0.008, 0.968], [0.003, 0.985], [0.001, 0.985]], 16, { x: 0.63, z: -0.085 })
    giro(C, tono(M.ceramica, 0.95, 0), [[0.001, 0.848], [0.034, 0.849], [0.043, 0.876], [0.045, 0.878], [0.042, 0.879], [0.034, 0.862], [0.001, 0.862]], 18, { x: 0.55, z: 0.095 })
    for (const e of [-1, 1]) tubo(C, acc, [[0.60 + e * 0.004, 0.852, -0.02], [0.60 + e * 0.016, 0.853, 0.06], [0.59 + e * 0.013, 0.853, 0.14], [0.585 + e * 0.004, 0.853, 0.21]], 0.0035, 6) })
}

// ───────── Palco
/** Il palco: tavolato vero su una fascia di assi, il bordo con l'angolare avvitato e le lampadine, due gradini. Sta fra x = ±w/2 e z = z0…z0+d, alto y. */
export const tavolato = (C, ...o) => C.senza(() => palco(C, ...o))
function palco(C, M, w, d, y, z0, gradino) {
  const file = Math.round(d / 0.135), p = d / file, sotto = tono(M.scuro, 0.28, 0), assi = [M.mieleP, M.lariceP, M.mieleP, M.legnoP]
  C.scatola(w - 0.03, 0.02, d - 0.03, sotto, 0, y - 0.045, z0 + d / 2)
  for (let k = 0; k < file; k++) { const z = z0 + (k + 0.5) * p, L = [-w / 2]; for (let q = -w / 2 + 1.1 + 1.6 * caso(k * 3.7); q < w / 2 - 0.7; q += 1.9 + 1.1 * caso(k + q)) L.push(q); L.push(w / 2); for (let i = 0; i + 1 < L.length; i++) { const m = assi[Math.floor(caso(k * 5 + i * 3) * 4)], usura = 1 - 0.28 * Math.exp(-(((z - z0 - d * 0.6) / 0.6) ** 2)) * caso(k + i); C.smussa([L[i] + 0.0015, y - 0.017, z], [L[i + 1] - 0.0015, y - 0.017, z], p - 0.004, 0.034, { ...tono(m, (0.74 + 0.3 * caso(k * 7 + i)) * usura), neve: 0.05 }, 0.003, [0, 1, 0], true); C.minuti(() => { for (const u of [L[i] + 0.05, L[i + 1] - 0.05]) for (const v of [-0.035, 0.035]) C.tondo([u, y - 0.001, z + v], [u, y + 0.0006, z + v], 0.0045, tono(M.zinco, 0.5, 0), 7) }) } }
  const fascia = (n, da, a, giro0, X, Z) => C.entro(X, 0, Z, giro0, () => { const l = (a - da) / n; C.quad(sotto, [da, 0, -0.012], [a, 0, -0.012], [a, y - 0.034, -0.012], [da, y - 0.034, -0.012]); for (let k = 0; k < n; k++) C.smussa([da + (k + 0.5) * l, 0.004, 0], [da + (k + 0.5) * l, y - 0.036, 0], l - 0.006, 0.02, tono(k % 3 ? M.vecchio : M.scuro, 0.8 + 0.4 * caso(k * 3.3 + X), 0.1), 0.004, [0, 0, 1], true) })
  fascia(Math.round(w / 0.17), -w / 2, w / 2, 0, 0, z0 + d - 0.012); for (const l of [-1, 1]) fascia(Math.round(d / 0.17), -d / 2, d / 2, l * PI / 2, l * (w / 2 - 0.012), z0 + d / 2)
  C.asta([-w / 2, y - 0.02, z0 + d + 0.006], [w / 2, y - 0.02, z0 + d + 0.006], 0.012, 0.046, tono(M.ferroA, 1.4, 0)); C.asta([-w / 2, y + 0.0015, z0 + d - 0.012], [w / 2, y + 0.0015, z0 + d - 0.012], 0.044, 0.003, tono(M.ferroA, 1.4, 0))
  C.in(1, () => { for (let k = 0, n = Math.round(w / 0.36); k < n; k++) { const x = -w / 2 + (k + 0.5) * w / n; if (Math.abs(x - gradino) < 0.62) continue; lampadina(C, tono(M.luce, 0.9 + 0.2 * caso(k), 0), M, [x, y - 0.075, z0 + d + 0.028], 0.017, [0, -0.35, 1]) } })
  // un gradino massiccio, sotto il quale non si guarda attraverso (la fila che balla passa a trenta centimetri da qui)
  C.entro(gradino, 0, z0 + d + 0.012, 0, () => { const h = y / 2; for (let k = 0; k < 2; k++) C.smussa([-0.55, h - 0.02, 0.075 + k * 0.15], [0.55, h - 0.02, 0.075 + k * 0.15], 0.146, 0.04, { ...tono(M.mieleP, 0.8 + 0.2 * caso(k * 9)), neve: 0.12 }, 0.005); C.quad(sotto, [-0.5, 0, 0.255], [0.5, 0, 0.255], [0.5, h - 0.04, 0.255], [-0.5, h - 0.04, 0.255]); for (let k = 0; k < 6; k++) C.smussa([-0.44 + k * 0.176, 0.004, 0.262], [-0.44 + k * 0.176, h - 0.042, 0.262], 0.17, 0.016, tono(M.vecchio, 0.8 + 0.4 * caso(k * 3.3), 0.1), 0.003, [0, 0, 1], true); for (const l of [-1, 1]) C.scatola(0.04, h - 0.04, 0.26, tono(M.scuro, 1, 0.1), l * 0.515, (h - 0.04) / 2, 0.135) })
}
