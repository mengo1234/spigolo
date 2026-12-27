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
/** Il taglio di testa del legno: poligono convesso di punti [x, y] sul piano z, col cuore degli anelli in `cuore`. */
function taglio(C, col, L, z, cuore, seme, scala = 1.5) {
  const F = C.foglio(TESTA), id = Math.floor(caso(seme) * 16), cu = (id % 4 + 0.5) / 4, cv = (Math.floor(id / 4) + 0.5) / 4, a = caso(seme * 3) * GIRO, s = Math.sin(a), c = Math.cos(a), U = ([x, y]) => { const u = (x - cuore[0]) * scala, v = (y - cuore[1]) * scala, l = Math.max(1, Math.hypot(u, v) / 0.115); return [cu + (u * c - v * s) / l, cv + (u * s + v * c) / l] }, n = [0, 0, 1]
  // il cuore più chiaro, il giro più scuro: è lì che il taglio prende l'umido
  const m = [0, 1].map((k) => L.reduce((s, p) => s + p[k], 0) / L.length), scuro = [col[0] * 0.66, col[1] * 0.62, col[2] * 0.58, 0], vivo = [col[0] * 1.12, col[1] * 1.1, col[2] * 1.06, 0]
  for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; treSfumato(C, F, [[m[0], m[1], z], n, U(m), vivo], [[a[0], a[1], z], n, U(a), scuro], [[b[0], b[1], z], n, U(b), scuro]) }
}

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
/** Gli angoli di un poligono smussati: un ceppo spaccato non ha spigoli da mattonella. */
const smussato = (L, t) => L.flatMap((p, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], q = (o) => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]), k = Math.min(0.4, t / d); return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k] }; return [q(a), q(b)] })
export function legnaia(C, M, x, z, w, h, giro0 = 0, y = 0.57) {
  C.entro(x, y, z, giro0, () => C.in(2, () => {
    const seme = Math.abs(x * 1.7 + z * 2.9) % 90, ombra = tono(M.scuro, 0.34, 0), legno = tono(M.vecchio, 1, 0), passo = w * h > 5 ? 0.15 : 0.125
    C.scatola(w, h, 0.18, legno, 0, h / 2 + 0.03, 0.11); C.quad(ombra, [-w / 2, 0.03, 0.215], [w / 2, 0.03, 0.215], [w / 2, h + 0.03, 0.215], [-w / 2, h + 0.03, 0.215]) // le assi dietro, e il buio fra i ceppi
    for (const q of [0.10, 0.32]) C.smussa([-w / 2 - 0.1, 0.02, q], [w / 2 + 0.1, 0.02, q], 0.08, 0.05, M.scuro, 0.006)
    const tinte = [0xe0c49a, 0xd2ae80, 0xc79a6c, 0xb9a78e, 0xd9b98c].map((q) => M.T('legno', q, { neve: 0 })), corteccia = tono(M.vecchio, 0.52, 0)
    for (const { p, L } of celle(w, h, passo, seme)) {
      const s = seme + p[0] * 13.7 + p[1] * 31.1, tondo = caso(s) > 0.86, X = (q) => [q[0] - w / 2, q[1] + 0.045], sporge = 0.372 + 0.052 * caso(s * 2.2) - (caso(s * 7) > 0.93 ? 0.09 : 0)
      let P, cuore; const r = Math.min(...L.map((a, i) => { const b = L[(i + 1) % L.length], n = piena([a[0], a[1], 0], [b[0], b[1], 0], [p[0], p[1], 0])[2]; return Math.abs(n) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) }))
      if (tondo && r > 0.028 && p[0] > r && p[0] < w - r) { P = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * GIRO, q = r * (1.06 + 0.05 * Math.sin(a * 2 + s) + 0.03 * Math.sin(a * 3 + s * 2)); return X([p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]) }); cuore = X([p[0] + r * 0.12, p[1]]) }
      else { P = smussato(L, 0.0045).map(X); cuore = X(L[Math.floor(caso(s * 4) * L.length)]) } // spaccato: il cuore degli anelli sta su uno spigolo
      const c = tinta(C, { ...tinte[Math.floor(caso(s * 5.3) * 5)], neve: 0 }, 0.70 + 0.42 * caso(s * 3.1)); taglio(C, c, P, sporge, cuore, s, tondo ? 1.6 : 1.15)
      C.minuti(() => { const V = fibra(s), n = P.length, cu = [0, 1].map((k) => P.reduce((o, v) => o + v[k], 0) / n), scura = tono(M.telaioScuro, 1.2, 0), scorza = tinta(C, corteccia, 0.8 + 0.5 * caso(s)), dentro = [c[0] * 0.78, c[1] * 0.74, c[2] * 0.7, 0], q = Math.floor(caso(s * 6) * n)
        for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], N = unita([b[1] - a[1], a[0] - b[0], 0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.002) continue; const col = tondo || (i + n - q) % n < 3 ? scorza : dentro, nl = tondo ? unita([a[0] - p[0] + w / 2, a[1] - p[1] - 0.045, 0]) : N, nr = tondo ? unita([b[0] - p[0] + w / 2, b[1] - p[1] - 0.045, 0]) : N; if (col === scorza) { const g = (v) => { const k = tondo ? 0.9 : 0.93; return [cu[0] + (v[0] - cu[0]) * k, cu[1] + (v[1] - cu[1]) * k, sporge + 0.0006] }; C.quad(scura, [a[0], a[1], sporge + 0.0006], [b[0], b[1], sporge + 0.0006], g(b), g(a)) } telo(C, M.scuro, 1, 1, (e, j) => { const v = e ? b : a; return [[v[0], v[1], j ? sporge : 0.22], e ? nr : nl, V(j * 0.15, e)] }, col) } })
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
/** Il ripiano laminato col bordo d'alluminio, la colonna e il piede di ghisa a tre razze. */
export function tondo(C, M) {
  const allu = tono(M.inox, 0.86, 0), ghisa = tono(M.ferroA, 1.15, 0)
  giro(C, { ...M.bianco, neve: 0.22 }, [[0.472, 0.7695], [0.36, 0.77], [0.001, 0.77]], 40); giro(C, allu, [[0.462, 0.735], [0.476, 0.737], [0.481, 0.742], [0.481, 0.764], [0.477, 0.769], [0.471, 0.7695]], 40); giro(C, tono(M.telaioScuro, 1, 0), [[0.001, 0.736], [0.464, 0.736]], 28)
  giro(C, ghisa, [[0.055, 0.05], [0.048, 0.075], [0.031, 0.10], [0.029, 0.14], [0.029, 0.66], [0.034, 0.69], [0.10, 0.722], [0.10, 0.735]], 18)
  for (const a of [0.4 + PI / 3, 2.5 + PI / 3, 4.6 + PI / 3]) { const s = Math.sin(a), c = Math.cos(a); tubo(C, ghisa, arco(5, (t) => { const r = 0.02 + 0.30 * t; return [s * r, 0.062 - 0.036 * t ** 1.6, c * r] }), 0.024, 8, undefined, (t) => 1 - 0.35 * t); giro(C, tono(M.nero ?? M.ferroA, 0.5, 0), [[0.026, 0.001], [0.026, 0.030], [0.018, 0.036], [0.001, 0.037]], 12, { x: s * 0.316, z: c * 0.316 }) }
}
/** Poltroncina da esterno: telaio di tubo, sedile e schienale intrecciati, un filo di neve sul bordo. Seduta a 47,5 cm, schienale verso +z. */
export function sedia(C, M, seme = 1) {
  const T = tono(M.ferroA, 1.6, 0), v = { ...M.vimini, neve: 0.12, mosso: 0.05 }, base = tinta(C, v, 1.15), larga = 0.215
  // schienale appena curvo: attorno a chi siede, inclinato indietro
  const S = (u, h) => { const t = (h - 0.50) / 0.44; return [u * larga * (1 - 0.06 * t * t), h, 0.185 + 0.06 * t - 0.03 * u * u] }, Q = (u, w) => [u * larga, 0.468 - 0.012 * (1 - u * u) * (1 - w * w) + 0.004 * w, w * 0.205 - 0.01]
  tubo(C, T, [...arco(3, (t) => [-larga - 0.004, 0.012 + 0.45 * t, 0.215 - 0.03 * t]), ...arco(5, (t) => { const q = S(-1, 0.50 + 0.40 * t); return [q[0] - 0.006, q[1], q[2]] }), ...arco(7, (t) => { const a = PI * (1 - t), u = Math.cos(a), q = S(u * 0.99, 0.905 + 0.035 * Math.sin(a)); return q }).slice(1, -1), ...arco(5, (t) => { const q = S(1, 0.90 - 0.40 * t); return [q[0] + 0.006, q[1], q[2]] }), ...arco(3, (t) => [larga + 0.004, 0.462 - 0.45 * t, 0.185 + 0.03 * t])], 0.0115, 7)
  tubo(C, T, [[-larga, 0.012, -0.225], [-larga, 0.30, -0.212], [-larga, 0.44, -0.208], [-larga + 0.02, 0.462, -0.212], [0, 0.464, -0.216], [larga - 0.02, 0.462, -0.212], [larga, 0.44, -0.208], [larga, 0.30, -0.212], [larga, 0.012, -0.225]], 0.0115, 7)
  for (const u of [-1, 1]) { tubo(C, T, [[u * larga, 0.458, -0.205], [u * larga, 0.46, 0.19]], 0.0095, 6); C.tondo([u * larga, 0, -0.226], [u * larga, 0.034, -0.2245], 0.016, tono(M.ferroA, 0.5, 0), 9); C.tondo([u * (larga + 0.004), 0, 0.216], [u * (larga + 0.004), 0.034, 0.2135], 0.016, tono(M.ferroA, 0.5, 0), 9) }
  // il fondo delle trecce, liscio e scuro: regge da lontano
  const buio = [base[0] * 0.5, base[1] * 0.5, base[2] * 0.5, 0], dN = (f, u, h, e) => { const a = f(u + 0.02, h), b = f(u - 0.02, h), c = f(u, h + 0.01), d = f(u, h - 0.01), n = unita(piena([0, 0, 0], a.map((q, k) => q - b[k]), c.map((q, k) => q - d[k]))); return n.map((q) => q * e) }
  for (const e of [-1, 1]) { telo(C, v, 6, 4, (i, j) => { const u = i / 3 - 1, h = 0.50 + 0.405 * j / 4, n = dN(S, u, h, e), p = S(u, h); return [p.map((q, k) => q + n[k] * 0.002), n, [0, 0]] }, buio); telo(C, v, 4, 4, (i, j) => { const u = i / 2 - 1, w = j / 2 - 1, p = Q(u, w); return [[p[0], p[1] + e * 0.002, p[2]], [0, e, 0], [0, 0]] }, [...buio.slice(0, 3), e > 0 ? 0.1 : 0]) }
  // le trecce vere: un filo su e uno giù
  C.minuti(() => {
    const treccia = (f, righe, colonne, da, passo, n0) => { for (let r = 0; r < righe; r++) { const t = da + passo * (r + 0.5), col = base.map((q, k) => (k < 3 ? q * (0.8 + 0.45 * caso(seme + r * 1.3)) : 0.1)); telo(C, v, colonne * 2, 2, (i, j) => { const u = i / colonne - 1, w = t + (j - 1) * passo * 0.45, n = n0(u, w), p = f(u * 0.985, w), su = 0.0052 + 0.0042 * Math.sin(i * PI / 2 + r * PI + 0.8) - (j === 1 ? 0 : 0.0028), g = (j - 1) * 0.7; const nn = unita(n.map((q, k) => q + (k === (f === S ? 1 : 2) ? g : 0))); return [p.map((q, k) => q + n[k] * su), nn, [i * 0.02, j * 0.01]] }, col) } }
    treccia(S, 15, 6, 0.502, 0.0268, (u, h) => dN(S, u, h, -1)); treccia(S, 15, 6, 0.502, 0.0268, (u, h) => dN(S, u, h, 1)); treccia(Q, 13, 6, -0.98, 0.1507, () => [0, 1, 0])
  })
}

// ───────── Luci
/** Il vetro opalino di una lanterna: chiaro dove sta la fiamma, bruno in alto e verso gli angoli. */
function vetri(C, M, x, y, z, r) {
  const Y = [-0.088, -0.05, -0.01, 0.045, 0.105], K = [0.42, 0.95, 1.5, 0.75, 0.2], base = C.tinta(M.luce)
  for (let l = 0; l < 4; l++) { const g = l * PI / 2, c = Math.cos(g), s = Math.sin(g), n = [s, 0, c]; telo(C, M.luce, 4, 4, (i, h) => { const u = (i / 2 - 1) * r, q = K[h] * [0.5, 1, 1.18, 1, 0.5][i]; return [[x + u * c + r * s, y + Y[h], z - u * s + r * c], n, [0, 0], [Math.min(1, base[0] * q), Math.min(1, base[1] * q * (q > 1 ? 1 : 0.88)), Math.min(1, base[2] * q * (q > 1 ? 1.1 : 0.7)), 0]] }) }
}
/** Lanterna da muro di ferro battuto: piastra, braccio a ricciolo, anello, tettuccio a due falde e fondo sagomato. Il muro è a z. */
export function lanterna(C, M, x, y, z) {
  C.lume?.(x, y, z + 0.30, 1.35, '#ffcb8c', { forza: 1.7 })
  C.in(1, () => {
    const F = tono(M.ferroA, 1.25, 0), filo = tono(M.ferroA, 2.1, 0), Z = z + 0.22, top = y + 0.30, col = C.tinta(F)
    C.smussa([x, y + 0.06, z + 0.006], [x, y + 0.34, z + 0.006], 0.05, 0.012, F, 0.004, [0, 0, 1]); for (const h of [0.09, 0.31]) C.tondo([x, y + h, z + 0.010], [x, y + h, z + 0.017], 0.007, filo, 8)
    tubo(C, F, [...arco(8, (t) => { const a = PI * 0.62 * t; return [x, y + 0.10 + 0.21 * Math.sin(a), z + 0.012 + 0.135 * (1 - Math.cos(a))] }), ...arco(5, (t) => { const a = -0.2 + 3.6 * t, r = 0.026 * (1 - 0.35 * t); return [x, top + 0.004 + r * Math.sin(a + 1.3) - 0.014, Z - 0.012 + r * Math.cos(a + 1.3)] })], 0.0072, 6, col)
    tubo(C, F, arco(8, (t) => { const a = t * GIRO; return [x + 0.014 * Math.cos(a), y + 0.262 + 0.014 * Math.sin(a), Z] }), 0.003, 5, col) // l'anello che la tiene
    vetri(C, M, x, y, Z, 0.056)
    for (const a of [-1, 1]) for (const b of [-1, 1]) C.asta([x + a * 0.061, y - 0.095, Z + b * 0.061], [x + a * 0.061, y + 0.115, Z + b * 0.061], 0.013, 0.013, F, [0, 0, 1])
    for (let l = 0; l < 4; l++) C.entro(x, y, Z, l * PI / 2, () => { C.asta([-0.057, 0.045, 0.0605], [0.057, 0.045, 0.0605], 0.005, 0.007, F, [0, 1, 0], true); C.asta([0, -0.09, 0.0605], [0, 0.11, 0.0605], 0.007, 0.005, F, [0, 0, 1], true) }) // le crociere sul vetro
    const quadro = (K, m) => { for (let l = 0; l < 4; l++) C.entro(x, y, Z, l * PI / 2, () => { for (let j = 0; j + 1 < K.length; j++) { const [r, h] = K[j], [R, H] = K[j + 1]; if (Math.abs(r) + Math.abs(R) < 1e-4) continue; C.quad(m, [-r, h, r], [r, h, r], [R, H, R], [-R, H, R]) } }) }
    quadro([[0.001, -0.122], [0.05, -0.120], [0.076, -0.108], [0.078, -0.098], [0.066, -0.092], [0.001, -0.092]], F); quadro([[0.055, 0.108], [0.094, 0.108], [0.097, 0.116], [0.078, 0.138], [0.046, 0.180], [0.034, 0.188], [0.034, 0.206], [0.042, 0.210], [0.040, 0.218], [0.018, 0.236], [0.008, 0.250]], F)
    C.tondo([x, y - 0.142, Z], [x, y - 0.118, Z], 0.006, F, 8, 0.012)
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
  const K = [[0.55, 0], [0.95, 0.7], [1, 1.25], [0.72, 1.9], [0.001, 2.2]], t = unita(v), X = unita(piena([0, 0, 0], Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), Y = piena([0, 0, 0], t, X), N = attacco ? 9 : 6, col = C.tinta(m), F = (i, j) => { const a = i / N * GIRO, n = X.map((q, k) => q * Math.cos(a) + Y[k] * Math.sin(a)), [q, h] = K[j], k = [1.05, 1.15, 1.1, 0.85, 0.7][j]; return [p.map((o, w) => o + n[w] * q * r + t[w] * h * r), unita(n.map((o, w) => o * (1 - j / 5) + t[w] * (j / 3 - 0.3))), [0, 0], [Math.min(1, col[0] * k), Math.min(1, col[1] * k), Math.min(1, col[2] * k), 0]] }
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
  const m = tono(vaso, 1, 0), N = 16, verde = { ...M.stampa, c: M.stampa.c.clone().setRGB(1.2, 1.3, 1.1), neve: 0 }, bianco = { ...verde, neve: 0.55 }, buio = tono(M.abete, 0.3, 0)
  C.tocca(0, 0, 0.2, 0.2, { sfuma: 0.12 }); for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * GIRO, w = GIRO / N * 0.485, V = fibra(seme + k), c = tinta(C, m, 0.8 + 0.4 * caso(seme + k * 1.7)), P = (u, y, r) => [Math.sin(a + u * w) * r, y, Math.cos(a + u * w) * r], n = [Math.sin(a), 0, Math.cos(a)]; telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, j ? 0.40 : 0, j ? 0.278 : 0.218), n, V(j * 0.4, i)], c); telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, 0.40, j ? 0.255 : 0.278), [0, 1, 0], V(j * 0.02, i)], c); telo(C, m, 1, 1, (i, j) => [P(i * 2 - 1, j ? 0.40 : 0.34, 0.255), n.map((q) => -q), V(j * 0.06, i)], c) }
  giro(C, buio, [[0.217, 0], [0.274, 0.392]], N); for (const [y, r] of [[0.075, 0.2325], [0.29, 0.2645]]) giro(C, tono(M.ferro, 1.15, 0), [[r, y], [r + 0.0045, y + 0.001], [r + 0.0045, y + 0.001], [r + 0.0095, y + 0.034], [r + 0.0095, y + 0.034], [r + 0.005, y + 0.035]], N * 2)
  giro(C, M.neve, [[0.25, 0.355], [0.21, 0.385], [0.12, 0.398], [0.001, 0.402]], 18)
  const base = 0.46, cima = 0.36 + h, giri = 17, R = (t) => h * (0.345 - 0.265 * t ** 0.95) // il raggio al palco t
  giro(C, buio, [[R(0) * 0.36, base - 0.03], [R(0.35) * 0.32, base + (cima - base) * 0.35], [R(0.8) * 0.2, base + (cima - base) * 0.8], [0.004, cima]], 9); C.tondo([0, 0.38, 0], [0, base, 0], 0.034, M.scuro, 9)
  for (let p = 0; p < giri; p++) { const t = p / (giri - 1), n = Math.round(10 - 4 * t), q = base + (cima - 0.1 - base) * t
    for (let k = 0; k < n; k++) { const s0 = seme + p * 7 + k * 3.3, a = (k + 0.5 * (p % 2)) / n * GIRO + 0.4 * (caso(s0) - 0.5), l = R(t) * (0.86 + 0.26 * caso(s0 * 2)), s = Math.sin(a), c = Math.cos(a), w = Math.max(0.06, l * 0.40), giu = l * (0.42 + 0.10 * t), tw = 0.4 * (caso(s0 * 3) - 0.5), P = (r, f, e) => [s * r + c * f, q + e + f * tw, c * r - s * f], r0 = l * 0.16, m1 = l * 0.6, ramo = k % 3 ? 'ramo' : 'ramo2', mat = caso(s0 * 5) > 0.78 ? bianco : verde
      C.ritaglia(mat, ramo, P(r0, -w, 0), P(m1, -w, -giu * 0.35 - w * 0.2), P(m1, w, -giu * 0.35 - w * 0.2), P(r0, w, 0), [0.05, 0.55, 0, 1]); C.ritaglia(mat, ramo, P(m1, -w, -giu * 0.35 - w * 0.2), P(l, -w * 0.9, -giu - w * 0.15 + 0.012), P(l, w * 0.9, -giu - w * 0.15 + 0.012), P(m1, w, -giu * 0.35 - w * 0.2), [0.55, 1, 0, 1])
      C.ritaglia(verde, 'ramo2', P(r0, 0, -w * 0.7), P(l * 0.94, 0, -giu - w * 0.75), P(l * 0.94, 0, -giu + w * 0.3), P(r0, 0, w * 0.55))
      if (!((k * 2 + p) % 5)) C.in(1, () => lampadina(C, tono(M.luce, 1, 0), M, P(l * 0.86, w * 0.1, -giu * 0.78 - w * 0.16 + 0.006), 0.0095, [s, 0.5, c], false)) } }
  for (let k = 0; k < 3; k++) { const a = k * PI / 3, c = Math.cos(a), s = Math.sin(a), l = h * 0.06, y0 = cima - 0.14; C.ritaglia(verde, 'ramo2', [-c * l, y0, -s * l], [-c * l * 0.4, cima + 0.05, -s * l * 0.4], [c * l * 0.4, cima + 0.05, s * l * 0.4], [c * l, y0, s * l]) }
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
