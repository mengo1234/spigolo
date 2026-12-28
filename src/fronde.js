// Le chiome degli alberi che hai addosso: dagli stessi rami maestri dell'albero di mezzo (`palchi`, scritti da src/alberi.js mentre li disegna) partono rami minori di legno,
// e su questi i rametti veri di src/rametti.js, tre lame incrociate ciascuno, in ogni verso. La neve sta sopra a cuscini, sotto c'è ombra, fra un ramo e l'altro si vede dentro.
import { inFoto, riquadro, TAGLIE, VISTE } from './rametti.js'
import { STRETTI } from './rametti-stretti.js'

/** strette: ogni lama è ritagliata attorno agli aghi, così la scheda non passa sui punti vuoti della foto. */
export const LAME = { strette: false }

const caso = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n) }
const unita = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const RIQ = {}, foto = (specie, q, k) => RIQ[specie + q + k] ??= riquadro(specie, q, k)

/** Un rametto dal punto A nel verso V, lungo L: tre lame attorno al suo asse. gira: attorno a sé stesso. Le normali girano attorno alla chioma e al rametto: prende luce come una cosa tonda. */
export function lama(F, specie, A, V, L, luce, { quale = 0, gira = 0, trema = 1, largo = 1, viste = VISTE } = {}) {
  V = unita(V); let Z = croce(V, [0, 1, 0]); if (Math.hypot(...Z) < 0.05) Z = [1, 0, 0]; Z = unita(Z); let Y = croce(Z, V)
  if (gira) { const c = Math.cos(gira), s = Math.sin(gira), y = Y.map((v, i) => v * c + Z[i] * s); Z = Z.map((v, i) => v * c - Y[i] * s); Y = y }
  const R = Math.hypot(A[0], A[2]) || 1e-6, ox = A[0] / R, oz = A[2] / R, T = TAGLIE[specie], prima = F.fl
  for (let k = 0; k < viste; k++) {
    const a = k * Math.PI / viste, c = Math.cos(a), s = Math.sin(a), D = [0, 1, 2].map((i) => -Y[i] * s + Z[i] * c), Q = foto(specie, quale, viste < 3 && k ? 2 : k), m = T.mezza[viste < 3 && k ? 2 : k], v = []
    const S = LAME.strette && STRETTI[specie + quale + (viste < 3 && k ? 2 : k)], su = (x) => T.a * (x - T.da) / (T.a - T.da) // su: quanto si è avanti, in linea retta fra i due capi come faceva la lama intera
    for (const [j, lungo] of (S ? S.slice(0, 3) : [T.da, T.a]).entries()) for (const lato of [-1, 1]) {
      const l = S ? S[(lato < 0 ? 3 : 6) + j] / m : lato, avanti = su(lungo)
      const [u, w] = inFoto(Q, lungo, l * m), x = lungo * L, q = l * m * L * largo; F.fl = trema * avanti
      v.push(F.v(A[0] + V[0] * x + D[0] * q, A[1] + V[1] * x + D[1] * q, A[2] + V[2] * x + D[2] * q, [2, 0, 1, 1], u, w, ox * 0.62 + D[0] * l * 0.5 + V[0] * 0.3, 0.42 + D[1] * l * 0.55 + V[1] * 0.2, oz * 0.62 + D[2] * l * 0.5 + V[2] * 0.3, luce * (0.80 + 0.28 * avanti), 3.1 + 0.2 * D[1] * l))
    }
    F.quad(v[0], v[1], v[2], v[3]); if (S) F.quad(v[2], v[3], v[4], v[5])
  }
  F.fl = prima
}
/** Il verso di una linea P nel punto u. */
const verso = (P, u) => { const a = P(Math.max(0, u - 0.05)), b = P(Math.min(1, u + 0.05)); return unita([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) }
/** V girato attorno alla verticale di g, e abbassato di giu. */
const storta = (V, g, giu) => { const c = Math.cos(g), s = Math.sin(g); return [V[0] * c - V[2] * s, V[1] - giu, V[0] * s + V[2] * c] }

/** La chioma dell'abete. ell: quanto è lungo un rametto; legno(F, A, B, r, luce): un pezzetto di ramo. */
export function abete(F, palchi, legno, ell = 0.031, pieno = 1, neve = true) {
  for (const p of palchi) {
    if (!p) continue
    const { P, L, a, t, i } = p, z = i * 7 + F.seme * 3, fine = pieno === 1; F.palco(p) // fine: un albero grande, la neve in basso è ad altezza d'occhi
    F.arco(P, -0.02, 0.95, 0.0034 * (1.15 - t) * (ell / 0.031), 0.0007, t < 0.5 ? 5 : 2, t < 0.4 ? 5 : 3, 0.5, 0.75)
    const n = Math.max(2, Math.round((t > 0.82 ? 3 : t > 0.55 ? 6 : 9) * pieno)), buio = 0.62 + 0.30 * t // in basso, dentro la chioma, arriva meno luce
    for (let j = 0; j < n; j++) {
      const u = 0.17 + 0.76 * (j + 0.7 * caso(z, j)) / n, l = j % 2 ? -1 : 1, lung = L * (0.20 + 0.36 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7) * (0.8 + 0.4 * caso(j, z)), Q = P(u), g = a + l * (1.0 - 0.42 * u + 0.25 * caso(z + 3, j)), cade = 0.30 + 0.45 * caso(z + 5, j), c = Math.cos(g), s = Math.sin(g), sale = 0.10 * (caso(z + 8, j) - 0.4)
      const S = (v) => [Q[0] + c * lung * v, Q[1] - 0.002 + lung * (sale * v - cade * v * v), Q[2] + s * lung * v], m = Math.max(1, Math.round(lung / (ell * 0.52)))
      if (t < 0.62) legno(F, S(0), S(0.82), 0.0016 * (ell / 0.031) * (1.1 - 0.6 * t), 0.6)
      for (let k = 0; k < m; k++) { // lungo il ramo minore: uno a destra, uno a sinistra, uno che pende; in fondo la punta
        const v = m === 1 ? 0.12 : k === m - 1 ? Math.max(0.1, 1 - ell * 0.85 / lung) : 0.06 + 0.8 * k / m, q = caso(z + k, j + 31), D = verso(S, Math.min(1, v + 0.1)), ultimo = k === m - 1, gr = ultimo ? 0.25 * (q - 0.5) : (k % 2 ? 1 : -1) * (0.55 + 0.35 * q), pende = ultimo ? 0.10 : 0.12 + 0.55 * caso(z + k, j + 47)
        lama(F, 'abete', S(v), storta(D, gr, pende), ell * (0.85 + 0.4 * q), buio * (0.52 + 0.56 * u) * (0.80 + 0.28 * v), { quale: (j + k) & 1, gira: (q - 0.5) * 1.1 })
      }
      if (neve && t < 0.7 && caso(z + 11, j) < 0.78) F.cuscino((v) => { const X = S(v); X[1] += ell * 0.10; return X }, 0.10 + 0.2 * caso(z, j + 40), 0.72 + 0.24 * caso(z + 2, j), Math.min(ell * 0.62, lung * (0.26 + 0.16 * caso(z + 4, j))) * (0.8 + 0.4 * caso(z + 9, j)), Math.min(ell * 0.27, 0.0036 + lung * (0.07 + 0.05 * caso(z + 6, j))), z + j * 3.3, fine && t < 0.3 ? 5 : fine && t < 0.5 ? 4 : 3, fine && t < 0.3 ? 6 : fine && t < 0.5 ? 5 : 4, 0.10)
    }
    for (let k = 0, m = t < 0.6 ? 4 : 2; k < m; k++) { const u = 0.40 + 0.44 * (k + 0.5) / m, q = caso(z + 71, k); lama(F, 'abete', P(u), storta(verso(P, u), (k % 2 ? 1 : -1) * 0.35 * q, q < 0.5 ? 0.5 : -0.12), ell * (0.8 + 0.35 * q), buio * (0.55 + 0.5 * u), { quale: k & 1, gira: q }) } // sul ramo maestro
    { const u = Math.max(0.3, 1 - ell * 0.95 / L); lama(F, 'abete', P(u), verso(P, 1), ell * 1.15, buio * 1.12) }
    if (neve) F.cuscino((v) => { const X = P(v); X[1] += ell * 0.10; return X }, 0.10 + 0.14 * caso(z, 90), 0.62 + 0.34 * caso(z, 91), Math.min(ell * 0.95, L * (0.13 + 0.07 * caso(z, 92))), Math.min(ell * 0.42, 0.005 + L * 0.055), z + 0.5, fine && t < 0.3 ? 8 : fine && t < 0.6 ? 5 : 4, fine && t < 0.3 ? 7 : fine && t < 0.6 ? 5 : 4, 0.04)
    F.palco()
  }
}
/** Un ramo d'abete da più lontano: gli stessi rametti, pochi e grandi. mezzo: ancora meno. */
export function abeteMezzo(F, p, mezzo) {
  const { P, L, t, i } = p, posti = mezzo ? (t < 0.66 ? [[0.26, 1, 0.66], [0.48, -1, 0.60]] : []) : t < 0.5 ? [[0.20, 1, 0.50], [0.32, -1, 0.56], [0.46, 1, 0.54], [0.60, -1, 0.48]] : t < 0.86 ? [[0.30, 1, 0.56], [0.50, -1, 0.52]] : [], viste = mezzo ? 2 : 3, buio = 0.72 + 0.28 * t, o = { viste, trema: 0 }
  posti.forEach(([u, l, k], j) => { const q = caso(i * 7 + F.seme * 3, j); lama(F, 'abete', P(u), storta(verso(P, u), l * (0.62 + 0.30 * q), 0.08 + 0.34 * q), L * k * (0.95 + 0.25 * q), buio * (0.66 + 0.40 * u), { ...o, quale: j & 1, gira: (q - 0.5) * 0.9 }) })
  if (mezzo) lama(F, 'abete', P(0.30), verso(P, 0.62), L * 0.76, buio, { ...o, quale: i & 1 })
  else for (const [u, k] of t < 0.75 ? [[0.12, 0.46], [0.40, 0.44], [0.62, 0.40]] : [[0.15, 0.55], [0.55, 0.46]]) lama(F, 'abete', P(u), verso(P, Math.min(1, u + k * 0.5)), L * k, buio * (0.62 + 0.45 * u), { ...o, quale: (i + (u > 0.3)) & 1, gira: 0.2 })
}
/** Un ramo di larice da più lontano. */
export function lariceMezzo(F, p, mezzo) {
  const { P, L, a, t, i } = p, n = mezzo ? (t < 0.6 ? 3 : 2) : t < 0.6 ? 7 : 4, o = { viste: mezzo ? 2 : 3, trema: 0 }
  for (let j = 0; j < n; j++) { const u = 0.16 + 0.62 * (j + 0.4 * caso(i, j)) / n, q = caso(i * 5.3, j); lama(F, 'larice', P(u), storta(verso(P, u), (j % 2 ? 1 : -1) * (0.55 + 0.4 * q), 0.05 + 0.35 * q), L * (0.74 - 0.42 * u) * (mezzo ? 1.2 : 0.95), 1, { ...o, quale: j & 1, gira: q * 3 }) }
  lama(F, 'larice', P(0.45), verso(P, 0.8), L * 0.58, 1, { ...o, quale: i & 1 })
}
/** La cima di un abete: il getto dritto con la sua corona. */
export function cima(F, y0, y1, ell) { for (let k = 0; k < 7; k++) { const a = k * 2.4, y = y0 + (y1 - y0) * k / 9; lama(F, 'abete', [0, y, 0], [Math.cos(a), 0.45 + k * 0.14, Math.sin(a)], ell * (0.95 - 0.06 * k), 0.74, { quale: k & 1 }) } lama(F, 'abete', [0, y1 - ell * 0.5, 0], [0.05, 1, 0], ell * 0.8, 0.8, { largo: 0.5 }) }

/** Il cirmolo: dove l'albero di mezzo ha un mazzetto, qui ci sono sei o sette pennacchi di aghi lunghi, aperti come le dita, ognuno in fondo al suo rametto. */
export function cembro(F, palchi, legno) {
  for (const p of palchi) {
    if (!p) continue; const { P, i, t } = p, r = 0.0118 * (1.1 - 0.6 * t); F.palco(p); F.arco(P, 0, 1, r, 0.0022, i < 11 ? 7 : 4, i < 11 ? 7 : 4, 0.52, 0.72)
    p.mazzi.forEach(({ da, A, V, d, luce, l, cuscino }, j) => {
      if (l) legno(F, da, A, 0.0030, 0.62); const n = i < 14 ? 8 : 6, W = unita(V); let X = croce(W, [0, 1, 0]); if (Math.hypot(...X) < 0.05) X = [1, 0, 0]; X = unita(X); const Y = croce(X, W)
      for (let k = 0; k < n; k++) { const g = k * 2.39996 + j, w = k ? 0.55 + 0.95 * Math.sqrt(k / n) : 0, c = Math.cos(g) * w, s = Math.sin(g) * w, D = unita([0, 1, 2].map((q) => W[q] + X[q] * c + Y[q] * s)), B = [0, 1, 2].map((q) => A[q] + D[q] * d * 0.10); D[1] += 0.10; lama(F, 'cembro', B, D, d * (0.56 + 0.20 * caso(j * 7 + k, i)), luce * (0.62 + 0.42 * Math.max(0, D[1])), { quale: k & 1, gira: g }) }
      if (cuscino) F.cuscino((v) => { const X = cuscino(v); X[1] += d * 0.10; return X }, 0, 1, d * 0.42, d * 0.20, i * 7 + j * 3.1, 5, 6, 0.1)
    })
    F.palco()
  }
}
/** Lo stesso mazzetto visto da più lontano: pochi pennacchi grandi. */
export function ciuffo(F, A, V, d, luce, seme, n, viste) {
  const W = unita(V); let X = croce(W, [0, 1, 0]); if (Math.hypot(...X) < 0.05) X = [1, 0, 0]; X = unita(X); const Y = croce(X, W)
  for (let k = 0; k < n; k++) { const g = k * 6.2832 / n + seme * 1.7, w = 0.75, c = Math.cos(g) * w, s = Math.sin(g) * w, D = unita([0, 1, 2].map((q) => W[q] + X[q] * c + Y[q] * s)); lama(F, 'cembro', [0, 1, 2].map((q) => A[q] - D[q] * d * 0.05), D, d * (1.0 + 0.25 * caso(k, seme)) * (viste < 3 ? 1.2 : 1), luce * (0.66 + 0.40 * Math.max(0, D[1])), { quale: k & 1, gira: g, viste, trema: 0 }) }
}
/** Il larice spoglio: rami minori e rametti sottili a bottoni, che ricadono; la neve sta solo sul legno. */
export function larice(F, palchi, legno) {
  for (const p of palchi) {
    if (!p) continue; const { P, L, a, t, i } = p, z = i * 5.3; F.palco(p); F.arco(P, -0.02, 0.98, 0.0040 * (1 - 0.7 * t), 0.0006, t < 0.5 ? 6 : 3, t < 0.5 ? 5 : 3, 0.75, 0.95)
    const n = t > 0.75 ? 4 : t > 0.45 ? 6 : 8
    for (let j = 0; j < n; j++) {
      const u = 0.18 + 0.76 * (j + 0.6 * caso(z, j)) / n, l = j % 2 ? 1 : -1, lung = L * (0.62 - 0.40 * u) * (0.75 + 0.5 * caso(z + 2, j)), Q = P(u), g = a + l * (0.70 + 0.4 * caso(z + 4, j)), c = Math.cos(g), s = Math.sin(g), su = 0.25 * (caso(z + 6, j) - 0.4), S = (v) => [Q[0] + c * lung * v, Q[1] + lung * (su * v - 0.38 * v * v), Q[2] + s * lung * v], ell = 0.050, m = Math.max(1, Math.round(lung / (ell * 0.55)))
      legno(F, S(0), S(0.85), 0.0015 * (1.1 - 0.7 * t), 0.85)
      for (let k = 0; k < m; k++) { const v = m === 1 ? 0.1 : k === m - 1 ? Math.max(0.1, 1 - ell * 0.9 / lung) : 0.08 + 0.8 * k / m, q = caso(z + k, j + 13); lama(F, 'larice', S(v), storta(verso(S, v), k === m - 1 ? 0.2 * (q - 0.5) : (k % 2 ? 1 : -1) * (0.6 + 0.4 * q), 0.15 + 0.6 * q), ell * (0.8 + 0.5 * q), 0.95, { quale: (j + k) & 1, gira: q * 3 }) }
      if (caso(z + 9, j) < 0.35 && t < 0.7) F.cuscino((v) => { const X = S(v); X[1] += 0.0012; return X }, 0.05, 0.55, 0.0058, 0.0036, z + j, 4, 4, 0.1)
    }
    lama(F, 'larice', P(Math.max(0.3, 1 - 0.045 / L)), verso(P, 1), 0.055, 1); for (const u of [0.45, 0.7]) lama(F, 'larice', P(u), storta(verso(P, u), 0.3, 0.7), 0.05, 0.92, { quale: 1 })
    if (caso(i, 60) < 0.7) F.cuscino((v) => { const X = P(v); X[1] += 0.0020 * (1 - 0.6 * v); return X }, 0.04, 0.5 + 0.35 * caso(i, 9), 0.0105, 0.0062, z, 6, 5)
    F.palco()
  }
}
