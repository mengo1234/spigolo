// I tetti e i piedi delle case dei Krampus: la neve che segue la falda e cola dalla gronda, lo zoccolo di sassi a secco che arriva al suolo su qualunque pendio,
// le assi consumate, i vetri sporchi, i ganci per le armi accanto alle porte. Le case stanno in krampus-capanne.js, krampus-case.js, krampus-altri.js e krampus-strane.js.
import * as THREE from 'three'
import { TAVOLE } from './disegni-misure.js'
import { PI, caso, box, metti, tronco, curvo, colora, ruggine, tornio, velo, nuvole, rumore } from './krampus-cose.js'
import { ghiaccioli } from './krampus-vita.js'
import { POSTI, versoLocale } from './krampus-posti.js'

const { sin, cos, abs, min, max, hypot, floor, ceil, round, sqrt } = Math, liscio = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, misto = (a, b, t) => a + (b - a) * t
const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], lungo = (a) => hypot(...a), unita = (a) => { const l = lungo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
/** Da che parte tira il vento del posto (verso +x del mondo), nelle coordinate della casa: di qua spazza, di là ammucchia. */
export const aria = (c) => [cos(c.giro), sin(c.giro)]

// ───────── La neve sui tetti
/** La neve di una falda. `P(s, t, su)`: il punto del tetto, `s` 0–1 lungo il colmo, `t` 0 al colmo e 1 alla gronda, `su` metri in fuori. Dal colmo spazzato si ingrossa, il vento la carica da un lato,
    alla gronda sporge, si piega e si vede da sotto. `libero`: in alto non c'è un'altra falda; `gronda` falso: finisce dove la pendenza la lascia andare, senza sporgere; `tondo`: gira tutto attorno.
    `nudi` [[s0, s1, t]]: lì è già scivolata via da `t` in giù. `fori` [{ x, z, r, tubo, giu }]: camini, tubi e gomme che la tengono bassa. `ghiaccio`: quanto sono lunghi i ghiaccioli. */
export function manto(C, K, P, { al = 0.33, seme = 1, libero = false, gronda = true, tondo = false, nudi = [], fori = [], vento = [0.7, 0.7], passo = 0.13, ghiaccio = 0.42 } = {}) {
  const lung = (f, n = 24) => { let l = 0, a = f(0); for (let k = 1; k <= n; k++) { const b = f(k / n); l += lungo(meno(b, a)); a = b } return l }, G = lung((t) => P(0.5, t, 0)), L = lung((s) => P(s, 0.7, 0), 48), N = (s, t) => unita(meno(P(s, t, 1), P(s, t, 0)))
  const giu = unita(meno(P(0.5, 1, 0), P(0.5, 0, 0))), lato = unita(meno(P(1, 0.5, 0), P(0, 0.5, 0))), lee = giu[0] * vento[0] + giu[2] * vento[1], carico = tondo ? 0 : lato[0] * vento[0] + lato[2] * vento[1]
  /** Quanto è già scivolato lì (0–1) e fin dove arriva la neve. */
  const via = (s) => { let w = 0, t = 1; for (const [a, b, q] of nudi) { const k = liscio(a * L - 0.16, a * L + 0.42, s * L + 0.34 * (nuvole(s * L * 2.1, seme, 1, 2) - 0.5)) * liscio(b * L + 0.16, b * L - 0.42, s * L + 0.34 * (nuvole(s * L * 1.8, seme + 4, 1, 2) - 0.5)); if (k > w) { w = k; t = q + 0.22 / G * (nuvole(s * L * 1.7 + seme, 3, 0, 3) - 0.5) } } return [w, misto(1, t, w)] }
  const alto = (s, t, fine, x) => {
    const p = P(s, t, 0), g = t * G, r = 0.066 + 0.030 * nuvole(p[0] * 0.9, p[2] * 0.9, 3, 2), v = tondo ? (p[0] * vento[0] + p[2] * vento[1]) / hypot(p[0], p[2]) * 0.30 : 0.30 * carico * (2 * s - 1) + 0.14 * lee
    let h = min(0.42, max(0.19, al * (0.56 + 0.88 * nuvole(p[0] * 0.50 + seme, p[2] * 0.50, seme * 2.3, 2)) * (1 + v))); h = misto(r, h, liscio(-0.06, min(1.15, 0.5 * G), g)); h *= 1 - 0.20 * liscio(0.55, 0, (fine - t) * G); h += 0.030 * liscio(0.1, 0.5, g) * (rumore(p[0] * 2.6 + p[2] * 1.1 + seme, p[2] * 2.6 - p[0] * 1.1, seme) - 0.5)
    for (const f of fori) h = misto(min(h, f.giu ?? 0.06), h, liscio(f.r ?? 0.10, (f.r ?? 0.10) + 0.48, hypot(p[0] - f.x, p[2] - f.z)))
    if (!tondo) { h = misto(min(h, 0.075 + 0.04 * rumore(g * 3 + seme, s > 0.5 ? 5 : 2)), h, liscio(0, 0.62, x)); h *= sqrt(max(0, 1 - (1 - min(1, x / 0.05)) ** 2)) } if (libero) h *= sqrt(max(0, 1 - (1 - min(1, g / 0.05)) ** 2)); return h
  }
  const nI = ceil((L - 0.4) / passo), X = tondo ? Array.from({ length: ceil(L / passo) + 1 }, (_, k, n = ceil(L / passo)) => k / n * L) : [0, 0.012, 0.03, 0.055, 0.11, ...Array.from({ length: nI + 1 }, (_, k) => 0.2 + k * (L - 0.4) / nI), L - 0.11, L - 0.055, L - 0.03, L - 0.012, L]
  const righe = ceil(G / passo) + 2, naso = 8, sotto = 4, nv = righe + naso + sotto, su_ = (g) => liscio(0, 0.35, g)
  const colonne = X.map((x0, i) => {
    const s0 = x0 / L, [w, fine] = via(s0), x = min(x0, L - x0), q0 = P(s0, 0.6, 0), sporge = gronda ? misto(0.105 + 0.12 * nuvole(q0[0] * 1.1 + seme, q0[2] * 1.1, 7, 2) - 0.12 * hypot(N(0.5, 1)[0], N(0.5, 1)[2]), 0.02, liscio(0.1, 0.5, w)) : 0.02, cala = gronda && w < 0.4 ? 0.05 + 0.13 * nuvole(q0[0] * 0.8, q0[2] * 0.8 + seme, 9, 2) : 0
    const S = (t) => tondo ? s0 : s0 + (s0 < 0.5 ? 1 : -1) * max(0, 1 - x / 0.7) * (0.015 + 0.085 * nuvole(t * G * 1.4 + seme, s0 < 0.5 ? 2 : 8, 0, 2)) / L, He = max(0.02, alto(S(fine), fine, fine, x)), rx = min(0.10, He * 0.55 + 0.01, sporge + 0.03), B = P(S(fine), fine, 0), n = N(S(fine), fine), d = unita(meno(B, P(S(fine), fine - 0.02, 0))), M = fine * G + sporge - rx, cade = (e) => cala * max(0, e / (sporge + 0.001)) ** 2, D = (e, h) => { const p = piu(piu(B, d, e), n, h); p[1] -= cade(e); return p }
    return { x: x0, s: s0, fine, sporge, L: Array.from({ length: nv + 1 }, (_, j) => {
      if (j <= righe) { const m = j / righe * M, g = m / G; if (m <= fine * G) { const s = S(g), h = alto(s, g, fine, x), p = P(s, g, 0), k = libero ? 1 : su_(m), a = unita([misto(0, N(s, g)[0], k), misto(1, N(s, g)[1], k), misto(0, N(s, g)[2], k)]); return piu(p, a, h - (libero && !j ? 0.02 : 0)) } return D(m - fine * G, He) }
      if (j <= righe + naso) { const a = PI / 2 - (j - righe) / naso * PI; return D(sporge - rx + rx * cos(a), He / 2 + He / 2 * sin(a)) } const k = (j - righe - naso) / sotto; return D(misto(sporge - rx, -0.04, k), -0.012 * k) }) }
  })
  const nu = X.length - 1, g = velo((u, v) => { const p = colonne[round(u * nu)].L[round(v * nv)]; return p }, nu, nv, false); if (tondo) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, q = unita([n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)]); n.setXYZ(a, ...q); n.setXYZ(b, ...q) } } C.metti(g, K.neve)
  if (ghiaccio && gronda) { let da = null; for (let i = 0; i <= nu; i++) { const c = colonne[i], ok = c.fine > 0.985 && min(c.x, L - c.x) > 0.12; if (ok) da ??= i; if (da !== null && (!ok || i === nu || c.x - colonne[da].x > 1.6)) { const a = colonne[da], b = colonne[i - (ok ? 0 : 1)], p = (q) => piu(q.L[righe + naso + 1], [0, 0.02, 0]); if (b.x - a.x > 0.3) ghiaccioli(C, K, p(a), p(b), round((b.x - a.x) * 9), seme + da * 1.7, ghiaccio); da = ok ? i : null } } }
  // la scossalina: una lamiera piegata attorno a ogni tubo che buca il tetto
  for (const f of fori) if (f.tubo) { let m = 1e9, s = 0, t = 0; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 40; j++) { const p = P(i / 60, j / 40, 0), q = hypot(p[0] - f.x, p[2] - f.z); if (q < m) { m = q; s = i / 60; t = j / 40 } } if (m > 0.2) continue; const y = P(s, t, 0)[1]; colora(C, () => metti(C, K.latta, tornio([[f.tubo + 0.15, -0.09], [f.tubo + 0.14, -0.02], [f.tubo + 0.05, 0.03], [f.tubo + 0.008, 0.13], [f.tubo + 0.002, 0.135]], { lati: 22, duro: true }), [f.x, y, f.z]), (a, b, c) => ruggine(a, b, c, 9)) }
  ;(C.manti ??= []).push({ P, M: C.M4.clone(), G, L, tondo, gronda, libero, fori, tratti: colonne.map((c) => [c.s, c.fine, c.sporge]) })
}

// ───────── Le assi
/** Un'asse vecchia da A a B: larga `w`, spessa `h`, `su` dove guarda. Il filo non è dritto, le teste sono smangiate; `taglio` [a, b]: di quanto la testa pende da un bordo all'altro. */
export function tavola(C, m, A, B, w, h, su, seme = 1, { taglio = [0, 0], consumo = 0.012, passo = 0.45 } = {}) {
  const L = lungo(meno(B, A)), t = unita(meno(B, A)), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], X = unita(cr(su, t)), Y = cr(t, X), F = C.foglio(m), col = C.tinta(m), s = m.base.userData.metri ?? 1, u0 = caso(seme * 2.3) * 7, tav = floor(caso(seme * 5.1 + 0.3) * TAVOLE), v0 = (tav + 0.1) / TAVOLE, v1 = (tav + 0.92) / TAVOLE, hx = w / 2, hy = h / 2, c = 0.005
  const O = [[hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy], [hx - c, -hy]], dir = (i, j) => [X[0] * i + Y[0] * j, X[1] * i + Y[1] * j, X[2] * i + Y[2] * j], NF = [dir(1, 0), dir(0, 1), dir(-1, 0), dir(0, -1)], n = max(1, round(L / passo)), R = [0, ...Array.from({ length: n - 1 }, (_, k) => (k + 1) / n), 1]
  const Q = R.map((f, i) => O.map(([a, b], j) => { const capo = i === 0 ? 1 : i === R.length - 1 ? -1 : 0, e = capo ? capo * consumo * (0.2 + 1.8 * rumore(a * 38 + seme, seme * 3 + capo, b * 60)) + (a / hx) * taglio[capo > 0 ? 0 : 1] : 0, k = 1 - (capo ? 0.05 * caso(seme + j) : 0) + 0.020 - 0.032 * rumore(f * L * 2.6 + seme, a > 0 ? 3 : 7), q = dir(a * k, b); return [A[0] + t[0] * (f * L + e) + q[0], A[1] + t[1] * (f * L + e) + q[1], A[2] + t[2] * (f * L + e) + q[2]] }))
  for (let i = 0; i + 1 < R.length; i++) { const a = u0 + R[i] * L / s, b = u0 + R[i + 1] * L / s; for (let k = 0; k < 8; k++) { const j = (k + 1) % 8, l = k % 2, na = NF[k >> 1], nb = l ? NF[((k >> 1) + 1) % 4] : na, [va, vb] = l ? [v1, v1 + 0.004] : (k >> 1) % 2 ? [v0, v1] : [v0, v0 + h / s], p = Q[i][k], q = Q[i + 1][k], r = Q[i + 1][j], o = Q[i][j]; C.tri(F, col, p, r, q, na, nb, na, [a, va], [b, vb], [b, va]); C.tri(F, col, p, o, r, na, nb, nb, [a, va], [a, vb], [b, vb]) } }
  for (const e of [0, 1]) { const q = Q[e ? R.length - 1 : 0], N = e ? t : [-t[0], -t[1], -t[2]], uv = (k) => [(O[k][0] + hx) / s, v0 + (v1 - v0) * (O[k][1] / h + 0.5)]; for (let k = 1; k < 7; k++) { const [i, j] = e ? [k, k + 1] : [k + 1, k]; C.tri(F, col, q[0], q[i], q[j], N, N, N, uv(0), uv(i), uv(j)) } }
}

// ───────── I vetri
/** Una lastra vecchia e sporca, a due facce: `P(u, v)` il punto, `n(u)` dove guarda. Condensa in basso e agli angoli, righe di gocce, polvere; il lume di dentro la scalda. */
export function vetroSporco(C, K, P, n, seme = 1, nu = 5, nv = 6, tinta = [1, 0.86, 0.60]) {
  const F = C.foglio(K.vetroVecchio ??= K.M.T('lastra', 0xffffff, { neve: 0.35, mosso: 0 })), G = [], T = []
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, orlo = min(u, 1 - u, v, 1 - v), ang = hypot(min(u, 1 - u), min(v, 1 - v)), goccia = liscio(0.60, 0.74, rumore(u * 11 + seme, v * 0.8, seme)), fumo = max(liscio(0.62, 0.02, v + 0.3 * (nuvole(u * 3 + seme, v * 3, seme, 2) - 0.5)), liscio(0.36, 0.04, ang), 0.6 * liscio(0.12, 0, orlo)) * (1 - 0.6 * goccia), sudicio = nuvole(u * 3 + seme, v * 3, seme, 3), l = 0.40 + 0.42 * fumo - 0.22 * max(0, sudicio - 0.5)
    G.push(P(u, v)); T.push([l * misto(tinta[0], 0.95, 0.55 * fumo), l * misto(tinta[1], 0.98, 0.55 * fumo), l * misto(tinta[2], 1, 0.55 * fumo), min(0.74, 0.30 + 0.30 * fumo + 0.22 * max(0, sudicio - 0.42)), n(u).map((x, k) => x + 0.05 * (nuvole(u * 3 + k * 5, v * 3, seme, 2) - 0.5))]) }
  const tre = (I, l) => { C.tri(F, [1, 1, 1, 0.35], ...I.map((i) => piu(G[i], n(0.5), l * 0.002)), ...I.map((i) => T[i][4].map((x) => x * l)), [0, 0], [0, 0], [0, 0]); I.forEach((i, k) => { const o = F.n - 39 + k * 13 + 8; for (let q = 0; q < 4; q++) F.v[o + q] = T[i][q] }) }
  const [a, b, c] = [G[0], G[1], G[nu + 1]], e1 = meno(b, a), e2 = meno(c, a), dr = (e1[1] * e2[2] - e1[2] * e2[1]) * n(0)[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * n(0)[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * n(0)[2] > 0
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i, q = p + 1, r = p + nu + 1, s = r + 1; for (const t of [[p, q, s], [p, s, r]]) { tre(dr ? t : [t[0], t[2], t[1]], 1); tre(dr ? [t[0], t[2], t[1]] : t, -1) } }
}
/** Una finestra nel suo buco, nelle coordinate della parete (x lungo il muro, +z fuori): telaio, crociera, quattro vetri, due cardini e un chiavistello, il davanzale che sgocciola con la neve sopra. */
export function finestra(C, K, a, b, q, r, seme = 1) {
  const x0 = a + 0.045, x1 = b - 0.045, y0 = q + 0.025, y1 = r - 0.005, z = 0.046, m = K.dipinte[floor(caso(seme * 3.7) * 4)], R = (A, B, w) => C.smussa(A, B, w, 0.036, m, 0.004, [0, 0, 1])
  colora(C, () => { for (const x of [x0 + 0.025, x1 - 0.025]) R([x, y0, z], [x, y1, z], 0.05); for (const y of [y0 + 0.025, y1 - 0.025]) R([x0 + 0.05, y, z], [x1 - 0.05, y, z], 0.05); R([(x0 + x1) / 2, y0 + 0.05, z], [(x0 + x1) / 2, y1 - 0.05, z], 0.026); R([x0 + 0.05, misto(y0, y1, 0.54), z], [x1 - 0.05, misto(y0, y1, 0.54), z], 0.024) }, (x, y) => { const k = liscio(0.52, 0.6, nuvole(x * 7 + seme, y * 6, seme, 3)); return [misto(0.8, 1.15, k), misto(0.8, 0.98, k), misto(0.8, 0.82, k)] })
  vetroSporco(C, K, (u, v) => [misto(x0 + 0.04, x1 - 0.04, u), misto(y0 + 0.04, y1 - 0.04, v), z - 0.006], () => [0, 0, 1], seme, 8, 8)
  tavola(C, K.assi[4], [a - 0.13, q - 0.008, 0.118], [b + 0.13, q - 0.014, 0.118], 0.15, 0.036, [0, 1, 0], seme, { consumo: 0.02 }); C.smussa([a - 0.10, q - 0.075, 0.088], [b + 0.10, q - 0.075, 0.088], 0.03, 0.09, K.scorza, 0.006)
  C.metti(velo((u, v) => { const x = misto(a - 0.09, b + 0.07, u), k = sin(PI * v) ** 0.55 * (min(1, min(u, 1 - u) * 7)) ** 0.5; return [x, q + 0.007 + k * (0.018 + 0.055 * nuvole(x * 4 + seme, seme, 0, 2)), 0.075 + 0.105 * v + 0.014 * rumore(x * 7, seme)] }, 16, 6, false), K.neve)
  C.in(1, () => { for (const y of [y0 + 0.13, y1 - 0.13]) { C.smussa([x0 - 0.05, y, z + 0.022], [x0 + 0.075, y, z + 0.022], 0.006, 0.024, K.ferro, 0.002, [0, 1, 0]); C.tondo([x0 - 0.008, y - 0.03, z + 0.026], [x0 - 0.008, y + 0.03, z + 0.026], 0.008, K.ferro, 8) } C.smussa([x1 - 0.06, misto(y0, y1, 0.5), z + 0.024], [x1 + 0.035, misto(y0, y1, 0.5) + 0.004, z + 0.024], 0.010, 0.014, K.ferro, 0.002, [0, 1, 0]) })
}

// ───────── Il piede della casa
/** Il contorno di una casa: { L, a(d) → [x, z, nx, nz] } a `d` metri, in senso antiorario visto dall'alto, con gli spigoli appena tondi. */
export function contorno(w, d, r = 0.09) {
  const a = w / 2 - r, b = d / 2 - r, q = PI / 2 * r, lati = [[2 * b, a, b, 1, 0, 0, -1], [2 * a, a, -b, 0, -1, -1, 0], [2 * b, -a, -b, -1, 0, 0, 1], [2 * a, -a, b, 0, 1, 1, 0]], L = 4 * (a + b) + 4 * q
  return { L, a: (s) => { s = ((s % L) + L) % L; for (const [l, x, z, nx, nz, tx, tz] of lati) { if (s < l) return [x + nx * r + tx * s, z + nz * r + tz * s, nx, nz]; s -= l; if (s < q) { const g = s / r, c = cos(g), e = sin(g), mx = nx * c + tx * e, mz = nz * c + tz * e; return [x + tx * l + mx * r, z + tz * l + mz * r, mx, mz] } s -= q } return [a + r, b, 1, 0] } }
}
export const cerchio = (R) => ({ L: 2 * PI * R, a: (s) => { const g = s / R; return [R * cos(g), -R * sin(g), cos(g), -sin(g)] } })
/** Un muro a secco lungo un contorno, da `alto` fin sotto la neve: sassi tutti diversi, giunti fondi e scuri, largo in basso. Dietro, assi che chiudono il vuoto. */
export function murata(C, K, O, suolo, seme = 1, { alto = -0.10, scarpa = 0.10, fuori = 0.012, dietro = true } = {}) {
  const { L, a } = O, passo = 0.045, nu = round(L / passo), nk = round(L / 0.33), lk = L / nk, hr = 0.165, piede = (x, z, nx, nz) => min(suolo(x, z), suolo(x + nx * 0.2, z + nz * 0.2)) - 0.16, H = []; let Hm = 0.14; for (let i = 0; i <= nu; i++) { const [x, z, nx, nz] = a(i % nu / nu * L); H.push(max(0.14, alto - piede(x, z, nx, nz))); Hm = max(Hm, H[i]) }
  const pietra = (d, y) => { const r = floor(y / hr); let f = 9, g = 9, id = 0; for (let j = r - 1; j <= r + 1; j++) { const o = 0.5 * (j & 1) + 0.3 * caso(j * 3.1 + seme), k0 = floor(d / lk - o); for (let k = k0 - 1; k <= k0 + 1; k++) { const q = ((k % nk) + nk) % nk, n = j * 57.3 + q * 7.7 + seme, cx = (k + o + 0.5 + 0.42 * (caso(n) - 0.5)) * lk, cy = (j + 0.5 + 0.30 * (caso(n + 3) - 0.5)) * hr, e = hypot((d - cx) / 0.185, (y - cy) / 0.098) * (0.86 + 0.28 * caso(n + 5)); if (e < f) { g = f; f = e; id = n } else if (e < g) g = e } } return [liscio(0.0, 0.42, g - f), id] }
  const nv = max(4, round(Hm / passo)), U = Array.from({ length: nu + 1 }, (_, i) => a(i % nu / nu * L))
  colora(C, () => C.metti(velo((u, v) => { const i = round(u * nu), [x, z, nx, nz] = U[i], y = alto - H[i] * v, d = i % nu / nu * L, [k, id] = pietra(d, y), o = fuori + scarpa * (alto - y) + 0.058 * k - 0.058 + 0.040 * (caso(id + 9) - 0.5) * k + 0.007 * nuvole(d * 9, y * 9, seme, 2); return [x + nx * o, y, z + nz * o] }, nu, nv), K.sasso), (() => { const p = {}; return (x, y, z, ny, i) => { // il colore si rilegge dalla stessa posizione lungo il giro
    const j = vicino(U, x, z, p), [k, id] = pietra(j % nu / nu * L, y), n = nuvole(x * 6, y * 6, z * 6, 2), l = (0.16 + 0.84 * k) * (0.60 + 0.52 * caso(id + 2)) * (0.72 + 0.5 * n), q = 0.10 * (caso(id + 4) - 0.5), v = liscio(0.62, 0.8, nuvole(x * 3 + seme, y * 3, z * 3, 2)) * 0.18; return [l * (1 + q), l * (1 + v * 0.5), l * (1 - q - v)] } })())
  if (dietro) for (let d = 0, k = 0; d < L; d += 0.27, k++) { const [x, z, nx, nz] = a(d + 0.13), g = -0.13, y = piede(x, z, nx, nz); C.smussa([x + nx * g, alto + 0.03, z + nz * g], [x + nx * g, min(alto - 0.1, y + 0.05), z + nz * g], 0.30, 0.022 + 0.014 * (k % 2), K.assi[k % 6], 0.004, [nx, 0, nz]) }
}
const vicino = (U, x, z, p) => { const n = U.length; let b = p.i ?? 0, m = 1e9; const prova = (i) => { const q = U[i], e = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (e < m) { m = e; b = i } }; if (p.i !== undefined) { for (let i = p.i - 4; i <= p.i + 4; i++) prova((i + n) % n); if (m < 0.03 && b !== (p.i - 4 + n) % n && b !== (p.i + 4) % n) { p.i = b; return b } } m = 1e9; for (let i = 0; i < n; i++) prova(i); p.i = b; return b }
/** Uno zoccolo di tronchi coricati, incastrati agli angoli, con le assi dietro: `w, d` la casa. */
export function tronchi(C, K, w, d, suolo, seme = 1, { alto = -0.12 } = {}) {
  const fondo = (x0, z0, x1, z1) => { let q = 9; for (let k = 0; k <= 12; k++) q = min(q, suolo(misto(x0, x1, k / 12), misto(z0, z1, k / 12))); return q }
  for (const [n, [x0, z0, x1, z1, nx, nz]] of [[-w / 2, d / 2, w / 2, d / 2, 0, 1], [w / 2, -d / 2, -w / 2, -d / 2, 0, -1], [w / 2, d / 2, w / 2, -d / 2, 1, 0], [-w / 2, -d / 2, -w / 2, d / 2, -1, 0]].entries()) {
    const q = fondo(x0, z0, x1, z1) - 0.12, tx = Math.sign(x1 - x0), tz = Math.sign(z1 - z0), L = hypot(x1 - x0, z1 - z0); let y = alto - 0.09 - (n > 1 ? 0.095 : 0)
    for (let k = 0; y + 0.10 > q; k++) { const e = 0.13 + 0.10 * caso(k * 3 + n + seme), f = 0.13 + 0.10 * caso(k * 5 + n + seme), r = 0.098 + 0.014 * caso(k + n * 7 + seme), o = -0.045 + 0.02 * caso(k * 7 + n); tronco(C, k % 3 ? K.tronco : K.scorza, [x0 - tx * e + nx * o, y, z0 - tz * e + nz * o], [x1 + tx * f + nx * o, y + 0.012 * (caso(k) - 0.5), z1 + tz * f + nz * o], r, r * 0.93, seme + n * 11 + k * 3); y -= 0.19 }
    if (n > 1) tronco(C, K.scorza, [x0, alto - 0.055, z0], [x1, alto - 0.055, z1], 0.062, 0.058, seme + n) // il primo, sottile, chiude sotto le assi
    const m = round(L / 0.24); for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, x = misto(x0, x1, t) - nx * 0.15, z = misto(z0, z1, t) - nz * 0.15; C.smussa([x, alto + 0.05, z], [x, min(alto - 0.05, suolo(x, z) - 0.10), z], L / m + 0.03, 0.022 + 0.014 * (k % 2), K.assi[(k * 5 + n) % 6], 0.004, [nx, 0, nz]) }
  }
}
/** La neve che si appoggia al piede della casa, larga una spanna: non ingombra i vicoli. `porte` [[x, mezza larghezza]]: davanti si spala. */
export function rincalzo(C, K, O, d, suolo, seme = 1, { alto = 0.24, porte = [[0, 0.8]], largo = 0.30, fuori = 0.03 } = {}) {
  const { L, a } = O, nu = round(L / 0.13), nv = 8; C.metti(velo((u, v) => { const s = round(u * nu) % nu / nu * L, [x, z, nx, nz] = a(s); let h = alto * (0.25 + 1.5 * max(0, nuvole(x * 0.9 + seme, z * 0.9, seme, 2) - 0.12)), l = largo * (0.55 + 0.6 * nuvole(x * 1.3, z * 1.3 + seme, 4, 2)); if (nz > 0.5) for (const [p, m] of porte) h *= liscio(m, m + 0.35, abs(x - p)); const o = v === 0 ? 0 : fuori + v * l, X = x + nx * o, Z = z + nz * o, y = suolo(X, Z); return [X, y + (h + 0.03) * (1 - v) ** 1.7 * (0.85 + 0.3 * rumore(X * 5, Z * 5)) - 0.03 - 0.06 * v ** 6, Z] }, nu, nv, false), K.neve)
}
/** Il piede di una casa quadrata: sassi o tronchi fino al suolo, e la neve addossata. */
export function piede(C, K, c, suolo, seme, { tipo = 'sassi', porte = [[c.porta ?? 0, 0.8]], alto } = {}) {
  const O = contorno(c.w + 0.05, c.d + 0.05); if (tipo === 'sassi') murata(C, K, O, suolo, seme, { alto: alto ?? -0.10 }); else tronchi(C, K, c.w, c.d, suolo, seme); rincalzo(C, K, contorno(c.w + 0.10, c.d + 0.10), c.d, suolo, seme, { porte, fuori: tipo === 'sassi' ? 0.03 : 0.0 })
}

// ───────── I ganci per le armi
/** Accanto alla porta, uno per chi ci abita: un'assicella con due corna di legno e ferro, vuota. I posti sono POSTI.armi. `z`: la faccia del muro se non è quella solita. */
export function ganciArmi(C, K, c, z = null) {
  for (const [k, p] of POSTI.armi.filter((q) => q.capanna === c.id).entries()) { const [x] = versoLocale(c, p.x, p.z), Z = z ?? c.d / 2 + 0.082, y = p.alto; tavola(C, K.assi[(k * 2 + 4) % 6], [x - 0.135, y, Z + 0.014], [x + 0.135, y + 0.004, Z + 0.014], 0.095, 0.028, [0, 0, 1], k * 7 + x * 3, { consumo: 0.014 })
    for (const l of [-1, 1]) { metti(C, k % 2 ? K.scorza : K.corno, curvo((t) => [x + l * (0.082 + 0.012 * t), y - 0.008 + 0.055 * t * t, Z + 0.02 + 0.125 * t], (t) => 0.0135 * (1 - 0.45 * t), 9, 9)); C.in(1, () => { metti(C, K.ferro, tornio([[0.021, 0], [0.021, 0.005], [0.012, 0.008]], { lati: 12, duro: true }), [x + l * 0.082, y - 0.008, Z + 0.027], [PI / 2, 0, 0]); box(C, K.ferro, 0.009, 0.009, 0.005, 0.002, [x + l * 0.118, y + 0.028, Z + 0.029]) }) } }
}
