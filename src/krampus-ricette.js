// Le ricette dei suoni dei Krampus: campanacci, corno, armi di fortuna, botte, tamburo, urla dietro la maschera. Tutto calcolato, nessuna registrazione.
//   cuoci(nome, seme) → Float32Array a FS, picco attorno a 0,9. Si cuoce una volta e poi si tiene (krampus-suoni.js, krampus-suoni.worker.js).
export const FS = 32000
export const TAU = 2 * Math.PI, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const dado = (seme) => { let s = seme >>> 0; return () => { s = (s + 0x9e3779b9) >>> 0; let x = Math.imul(s ^ (s >>> 16), 0x21f0aaad); x = Math.imul(x ^ (x >>> 15), 0x735a2d97); return ((x ^ (x >>> 15)) >>> 0) / 4294967296 } }
export const tela = (s) => new Float32Array(Math.ceil(s * FS))

/** Un corpo che risuona: ogni modo è [altezza, forza, secondi]. `duro` 0…1: quanto è secco il colpo, cioè quanti acuti partono. */
export function corpo(y, da, modi, vol, duro = 1) {
  const n0 = Math.round(da * FS)
  for (const [f, k, s] of modi) {
    if (f > FS * 0.45) continue; const w = TAU * f / FS, r = Math.exp(-1 / (s * FS)), c = 2 * r * Math.cos(w), g = vol * k * Math.exp(-(1 - duro) * f / 1400), n = Math.min(y.length, n0 + Math.round(s * 7 * FS)); let a = Math.sin(w) * r, b = 0
    for (let i = n0; i < n; i++) { y[i] += g * b * Math.min(1, (i - n0) / 14); const x = c * b - r * r * a; a = b; b = i === n0 ? Math.sin(w) * r : x }
  }
}
/** Rumore in una fascia: basso, alto in hertz (numeri o funzioni del tempo), forza nel tempo. */
export function fascia(y, r, da, dura, basso, alto, vol) {
  const n0 = Math.round(da * FS), n = Math.min(y.length, n0 + Math.round(dura * FS)), B = typeof basso === 'function' ? basso : () => basso, A = typeof alto === 'function' ? alto : () => alto; let l1 = 0, l2 = 0, h = 0, a = 0, b = 0
  for (let i = n0; i < n; i++) { const t = (i - n0) / FS; if (!((i - n0) & 31)) { a = 1 - Math.exp(-TAU * A(t) / FS); b = 1 - Math.exp(-TAU * B(t) / FS) } l1 += a * (r() * 2 - 1 - l1); l2 += a * (l1 - l2); h += b * (l2 - h); y[i] += (l2 - h) * vol(t) }
}
export const cala = (tau, su = 0.001) => (t) => Math.min(1, t / su) * Math.exp(-t / tau)
/** Il tonfo: una nota che scende in fretta, come una pelle o un petto. */
export function tonfo(y, da, f0, f1, tau, vol, giu = 0.03) { let w = 0; const n0 = Math.round(da * FS), n = Math.min(y.length, n0 + Math.round(tau * 7 * FS)); for (let i = n0; i < n; i++) { const t = (i - n0) / FS; w += TAU * (f1 + (f0 - f1) * Math.exp(-t / giu)) / FS; y[i] += Math.sin(w) * Math.exp(-t / tau) * Math.min(1, t / 0.002) * vol } }
const granelli = (y, r, da, quanti, dura, basso, alto, vol, tau = 0.004) => { for (let k = 0; k < quanti; k++) { const v = vol * (0.3 + 0.7 * r()), q = cala(tau * (0.4 + r()), 0.0004); fascia(y, r, da + dura * r() ** 1.6, 0.03, basso, alto * (0.6 + 0.7 * r()), (t) => v * q(t)) } }
/** Porta il picco dove deve stare e chiude la coda. */
function chiudi(y, picco = 0.9) { let m = 1e-9, s = 0; for (const x of y) s += x; s /= y.length; const n = y.length, f = Math.min(n, Math.round(0.02 * FS)); for (let i = 0; i < n; i++) { y[i] = (y[i] - s) * (i < 24 ? i / 24 : 1) * (i > n - f ? (n - i) / f : 1); m = Math.max(m, Math.abs(y[i])) } for (let i = 0; i < n; i++) y[i] *= picco / m; return y }

// ───────── I campanacci. Ferro battuto: basso, storto, corto. Bronzo fuso: più chiaro e più lungo, con la terza minore delle campane.
const BRONZO = [[0.5, 0.35, 1], [1, 1, 0.9], [1.19, 0.55, 0.7], [1.5, 0.3, 0.45], [2, 0.75, 0.5], [2.67, 0.3, 0.28], [3.01, 0.26, 0.22], [4.17, 0.18, 0.13]]
const FERRO = [[1, 1, 1], [1.41, 0.7, 0.8], [2.08, 0.62, 0.55], [2.63, 0.5, 0.42], [3.37, 0.42, 0.3], [4.4, 0.3, 0.2], [5.71, 0.22, 0.12]]
export const CAMPANE = { ferro: { f: 268, s: 0.34, modi: FERRO }, ferroPiccola: { f: 455, s: 0.24, modi: FERRO }, bronzo: { f: 610, s: 0.85, modi: BRONZO }, bronzoPiccola: { f: 965, s: 0.6, modi: BRONZO } }
export function campana(y, r, da, quale, vol, duro, alt = 1) { const C = CAMPANE[quale]; corpo(y, da, C.modi.flatMap(([m, k, s]) => { const f = C.f * alt * m * (1 + 0.008 * (r() - 0.5)); return [[f, k * (0.75 + 0.5 * r()), C.s * s], [f * (1.004 + 0.004 * r()), k * 0.35, C.s * s * 0.8]] }), vol, duro); fascia(y, r, da, 0.03, 900, 6500, ((v) => (t) => v * Math.exp(-t / 0.004))(vol * 0.8 * duro)) }

// ───────── Gli attrezzi
export const LEGNO = (f, s) => [[f, 1, s], [f * 2.31, 0.55, s * 0.6], [f * 3.9, 0.35, s * 0.4], [f * 5.6, 0.2, s * 0.25]]
const LAMIERA = [[410, 0.8, 0.16], [668, 1, 0.2], [1130, 0.8, 0.17], [1790, 0.6, 0.13], [2540, 0.5, 0.1], [3720, 0.35, 0.07], [5200, 0.2, 0.04]]
const imbottito = (y, r, da, f, vol) => { tonfo(y, da, 165 * f, 62 * f, 0.055, 0.9 * vol); fascia(y, r, da, 0.12, 120, 1100, ((v) => (t) => v * Math.min(1, t / 0.001) * Math.exp(-t / 0.022))(5.5 * vol)); fascia(y, r, da + 0.008, 0.16, 500, 3200, ((v) => (t) => v * Math.min(1, t / 0.01) * Math.exp(-t / 0.045))(0.7 * vol)) }
const anelli = (y, r, da, quanti, dura, vol) => { for (let k = 0; k < quanti; k++) { const f = 2100 * (0.7 + 0.9 * r()), t = da + dura * (k + r()) / quanti; corpo(y, t, [[f, 1, 0.018], [f * 1.47, 0.8, 0.014], [f * 2.09, 0.5, 0.009]], vol * (0.25 + 0.75 * r())); fascia(y, r, t, 0.012, 1500, 7000, ((v) => (q) => v * Math.exp(-q / 0.002))(vol * 0.8)) } }
/** L'aria tagliata: comincia piano, il massimo a `colmo`, poi giù. */
const fende = (y, r, dura, colmo, da, a, vol) => fascia(y, r, 0, dura, (t) => da * (0.5 + liscio(0, colmo, t)), (t) => a * (0.35 + 0.65 * liscio(0, colmo, t)) * (1 - 0.45 * liscio(colmo, dura, t)), (t) => vol * (t < colmo ? (t / colmo) ** 2.2 : Math.exp(-(t - colmo) / ((dura - colmo) * 0.28))))

// ───────── La gola: una voce rozza dietro il legno. tappe: [secondi, altezza, F1, F2, forza]
export function gola(r, tappe, { ruvida = 0.25, aria = 0.15, legno = 1, spinta = 0.96 } = {}) {
  const dura = tappe.at(-1)[0] + 0.06, n = Math.ceil(dura * FS), o = new Float32Array(n); let ph = 0, vaga = 0, j = 0, tel = 1, lp = 0, pr = 0; const st = [[0, 0], [0, 0], [0, 0]], q = [0, 0, 0, 0]
  for (let i = 0; i < n; i++) {
    const t = i / FS; if (!(i & 31)) { while (j < tappe.length - 2 && t > tappe[j + 1][0]) j++; const A = tappe[j], B = tappe[j + 1], u = liscio(A[0], B[0], t); for (let k = 0; k < 4; k++) q[k] = A[k + 1] + (B[k + 1] - A[k + 1]) * u; vaga = vaga * 0.97 + (r() - 0.5) * 0.012 }
    ph += q[0] * (1 + vaga) / FS; if (ph >= 1) { ph -= 1; tel = 1 - ruvida * r() } const g = ph < 0.62 ? Math.sin(Math.PI * ph / 0.62) ** 2 * (1 - liscio(0.52, 0.58, ph)) : 0, cr = g * tel + aria * 0.35 * (r() - 0.5) * (0.4 + g), x = (cr - spinta * pr) * q[3]; let s = 0; pr = cr
    for (const [k, f, Q, v] of [[0, q[1], 7, 1], [1, q[2], 9, 0.62], [2, 2650, 8, 0.28]]) { const w = TAU * f / FS, R = Math.exp(-w / (2 * Q)), S = st[k], z = x * (1 - R) + 2 * R * Math.cos(w) * S[0] - R * R * S[1]; S[1] = S[0]; S[0] = z; s += z * v }
    lp += (1 - Math.exp(-TAU * (legno ? 2300 : 6000) / FS)) * (s - lp); o[i] = lp + s * 0.25
  }
  if (legno) { const e = Math.round(0.0021 * FS), y = Float32Array.from(o); for (let i = e; i < n; i++) o[i] += 0.42 * y[i - e] } return o // la cavità della maschera: un'eco vicinissima che la fa sembrare una scatola
}
export const mischia = (y, x, da, vol) => { const n0 = Math.round(da * FS); let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < x.length && n0 + i < y.length; i++) y[n0 + i] += x[i] / m * vol }

const FARE = {
  ferro(r) { const y = tela(1.5); campana(y, r, 0, 'ferro', 1, 0.75); return y }, ferroPiccola(r) { const y = tela(1.1); campana(y, r, 0, 'ferroPiccola', 1, 0.8); return y }, bronzo(r) { const y = tela(2.6); campana(y, r, 0, 'bronzo', 1, 0.8); return y }, bronzoPiccola(r) { const y = tela(1.9); campana(y, r, 0, 'bronzoPiccola', 1, 0.85); return y },
  /** Ploff batte il suo campanaccio col pugno di ferro: colpi pesanti, sempre più fitti. */
  martello(r) { const y = tela(5.2); let t = 0.25, k = 0; while (t < 4) { campana(y, r, t, 'ferro', 0.7 + 0.3 * r(), 1, 0.86); tonfo(y, t, 190, 96, 0.05, 0.5); t += Math.max(0.24, 0.52 - 0.035 * k++) * (0.95 + 0.1 * r()) } return y },
  /** Il corno di bue: fiato che attacca, la nota che sale e tiene, la seconda più alta e più lunga. Quattro secondi. */
  corno(r) {
    const y = tela(4.7), note = [[0.35, 1.35, 1], [1.62, 3.95, 1.5]]; let ph = 0
    for (const [a, b, m] of note) { let vaga = 0; const n0 = a * FS | 0, n = b * FS | 0; for (let i = n0; i < n; i++) { const t = (i - n0) / FS, L = b - a; if (!(i & 63)) vaga = vaga * 0.95 + (r() - 0.5) * 0.004; const f = 146 * m * (0.93 + 0.07 * liscio(0, 0.16, t) - 0.05 * liscio(L - 0.2, L, t)) * (1 + vaga + 0.007 * Math.sin(TAU * 4.6 * t) * liscio(0.5, 1.1, t)); ph += TAU * f / FS; const e = liscio(0, 0.11, t) * liscio(0, 0.13, L - t) * (0.72 + 0.28 * liscio(0, L * 0.7, t)), chiaro = 0.35 + 0.65 * e; let s = 0; for (let h = 1; h < 15; h++) s += Math.sin(ph * h + h * h * 0.3) * (h === 2 || h === 3 ? 1.15 : 1) * chiaro ** (h * 0.45) / h ** 0.95; y[i] += s * e } }
    for (const [a, b] of note) fascia(y, r, a - 0.12, b - a + 0.2, 500, 2600, (t) => 0.5 * liscio(0, 0.1, t) * Math.exp(-Math.max(0, t - 0.15) * 3) + 0.12 * liscio(0, 0.1, t) * liscio(0, 0.1, b - a + 0.2 - t)); return y
  },
  /** Lo squillo che si spezza: la nota salta, gracchia e muore nel fiato. */
  cornoRotto(r) { const y = tela(0.75); let ph = 0, f = 219; for (let i = 0; i < 0.42 * FS; i++) { const t = i / FS; if (!(i % 700)) f = [219, 292, 171, 365, 146][r() * 5 | 0] * (0.9 + 0.2 * r()); ph += TAU * f * (1 - 0.7 * t) / FS; let s = 0; for (let h = 1; h < 12; h++) s += Math.sin(ph * h + h) / h; y[i] = s * Math.exp(-t / 0.16) * (0.55 + 0.45 * Math.sin(TAU * 31 * t)) } fascia(y, r, 0.03, 0.6, 400, (t) => 3200 - 2600 * liscio(0, 0.6, t), (t) => 1.6 * Math.exp(-t / 0.15)); return y },

  // chi carica: la fine di questi suoni è l'istante del colpo
  parteMazza(r) { const y = tela(0.5); fende(y, r, 0.5, 0.36, 90, 900, 2.4); campana(y, r, 0.05, 'ferroPiccola', 0.12, 0.4); return y }, parteVerghe(r) { const y = tela(0.34); for (let k = 0; k < 5; k++) { const x = tela(0.34); fende(x, r, 0.34, 0.2 + 0.02 * k, 900 + 260 * k, 5200, 1); mischia(y, x, 0, 0.3) } return y },
  parteForcone(r) { const y = tela(0.44); fende(y, r, 0.44, 0.3, 160, 1500, 2); corpo(y, 0.02, LEGNO(210, 0.03), 0.12); return y }, parteCatena(r) { const y = tela(0.6); anelli(y, r, 0, 22, 0.42, 0.35); fende(y, r, 0.6, 0.42, 250, 2200, 1.2); return y },
  partePala(r) { const y = tela(0.42); fende(y, r, 0.42, 0.28, 220, 2400, 2); corpo(y, 0.03, LAMIERA, 0.05); return y }, parteSlittino(r) { const y = tela(0.4); fende(y, r, 0.4, 0.27, 110, 1100, 2.2); corpo(y, 0.03, LEGNO(300, 0.02), 0.2); corpo(y, 0.09, LEGNO(340, 0.02), 0.14); return y },
  parteFionda(r) { const y = tela(0.95); for (let k = 0; k < 9; k++) fascia(y, r, 0.02 + 0.075 * k, 0.03, 500, 2600 + 160 * k, cala(0.006)); fascia(y, r, 0, 0.75, 300, (t) => 900 + 900 * t, (t) => 0.25 * t); return y },
  parteMani(r) { const y = tela(0.3); fende(y, r, 0.3, 0.19, 140, 1000, 2); return y }, parteFucile(r) { const y = tela(1.2); for (const [t, f, k] of [[0.05, 1500, 0.8], [0.13, 900, 1], [0.95, 2100, 0.35]]) { corpo(y, t, [[f, 1, 0.012], [f * 1.7, 0.8, 0.01], [f * 2.9, 0.5, 0.006]], k); corpo(y, t, LEGNO(260, 0.015), 0.4 * k) } return y },

  // chi arriva
  mazza(r) { const y = tela(1.3); imbottito(y, r, 0, 0.82, 1); campana(y, r, 0.004, 'ferro', 0.62, 0.9, 1.1); return y }, verghe(r) { const y = tela(0.5); for (let k = 0; k < 7; k++) { const t = 0.012 * k * r(); fascia(y, r, t, 0.05, 1400, 7600, cala(0.007, 0.0004)); corpo(y, t, [[1500 + 1300 * r(), 0.25, 0.006]], 1) } granelli(y, r, 0.02, 16, 0.22, 1800, 6500, 0.5, 0.003); imbottito(y, r, 0.004, 1.6, 0.09); return y },
  forcone(r) { const y = tela(0.55); corpo(y, 0, LEGNO(178, 0.045), 0.8); imbottito(y, r, 0.002, 0.95, 0.75); return y }, catena(r) { const y = tela(0.8); imbottito(y, r, 0, 1.1, 0.55); anelli(y, r, 0, 26, 0.34, 0.75); return y },
  pala(r) { const y = tela(1.1); corpo(y, 0, LAMIERA.map(([f, k, s]) => [f * (0.96 + 0.08 * r()), k, s]), 0.75); imbottito(y, r, 0.002, 1, 0.6); return y }, slittino(r) { const y = tela(0.6); corpo(y, 0, LEGNO(265, 0.05), 0.9); corpo(y, 0.014, LEGNO(335, 0.035), 0.5); imbottito(y, r, 0.002, 0.9, 0.6); return y },
  mani(r) { const y = tela(0.4); imbottito(y, r, 0, 1.12, 1); return y },
  /** Il colpo che finisce nella neve: sordo, con le zolle che ricadono. */
  neve(r) { const y = tela(0.7); tonfo(y, 0, 120, 55, 0.06, 0.55); fascia(y, r, 0, 0.25, 200, 1700, cala(0.05, 0.003)); granelli(y, r, 0.05, 30, 0.45, 500, 3600, 1.2, 0.006); return y },
  tiro(r) { const y = tela(0.3); corpo(y, 0, [[330, 1, 0.02], [505, 0.7, 0.03], [890, 0.4, 0.012]], 0.8); fascia(y, r, 0, 0.05, 800, 6000, cala(0.004, 0.0003)); fascia(y, r, 0.01, 0.26, (t) => 1700 - 2600 * t, (t) => 4200 - 6500 * t, cala(0.07, 0.01)); return y },
  /** La palla di ghiaccio che si spacca: vetro grosso e schegge. */
  ghiaccio(r) { const y = tela(0.75); fascia(y, r, 0, 0.06, 600, 7000, cala(0.007, 0.0003)); corpo(y, 0, [[1240, 0.8, 0.02], [2130, 0.8, 0.022], [3380, 0.6, 0.018], [4900, 0.4, 0.012]], 0.8); tonfo(y, 0, 210, 110, 0.03, 0.5); for (let k = 0; k < 24; k++) { const f = 2600 + 4800 * r(); corpo(y, 0.02 + 0.4 * r() ** 1.7, [[f, 1, 0.012 + 0.02 * r()], [f * 1.63, 0.5, 0.008]], 0.05 + 0.2 * r()) } return y },
  /** Il vecchio fucile a polvere nera: un botto largo e rotondo, poi la valle. Più lento e più basso di quelli moderni. */
  fucile(r) { const y = tela(3); fascia(y, r, 0, 0.12, 150, 7000, cala(0.012, 0.0003)); tonfo(y, 0.001, 150, 38, 0.16, 1.1, 0.05); fascia(y, r, 0.004, 0.7, 40, (t) => 2600 * Math.exp(-t * 6) + 220, ((q) => (t) => 4.2 * q(t))(cala(0.12, 0.003))); for (const [t, k] of [[0.24, 0.5], [0.46, 0.34], [0.83, 0.26], [1.3, 0.16]]) fascia(y, r, t * (0.92 + 0.16 * r()), 1.4, 60, 620, ((v, q) => (x) => v * q(x))(2.4 * k, cala(0.28, 0.05))); return y },
  /** Lo slittino usato da scudo: assi piene e pattini che vibrano. */
  para(r) { const y = tela(0.75); corpo(y, 0, LEGNO(232, 0.07), 1); corpo(y, 0.006, LEGNO(318, 0.05), 0.6); corpo(y, 0, [[1420, 0.5, 0.09], [2270, 0.35, 0.07], [3530, 0.2, 0.04]], 0.45); fascia(y, r, 0, 0.04, 600, 5000, cala(0.004, 0.0003)); return y },

  // il corpo
  spintone(r) { const y = tela(0.35); imbottito(y, r, 0, 1.2, 0.8); fascia(y, r, 0, 0.3, 700, 3800, cala(0.07, 0.03)); return y }, testata(r) { const y = tela(0.45); corpo(y, 0, LEGNO(310, 0.035), 1); corpo(y, 0.003, LEGNO(415, 0.028), 0.6); tonfo(y, 0, 170, 90, 0.035, 0.5); return y },
  tonfoGrosso(r) { const y = tela(1.1); imbottito(y, r, 0, 0.7, 1); imbottito(y, r, 0.13, 0.85, 0.5); campana(y, r, 0.05, 'ferroPiccola', 0.16, 0.5); granelli(y, r, 0.1, 26, 0.6, 400, 3000, 1, 0.007); return y }, morso(r) { const y = tela(0.3); corpo(y, 0, LEGNO(720, 0.014), 1); corpo(y, 0.007, LEGNO(910, 0.01), 0.5); return y },
  passo(r) { const y = tela(0.42); tonfo(y, 0, 92, 48, 0.05, 0.6); for (let k = 0; k < 22; k++) fascia(y, r, 0.012 + 0.2 * (k + r()) / 22, 0.02, 500, 2600 + 1700 * r(), ((v, q) => (t) => v * q(t))(0.4 + 0.8 * r(), cala(0.004, 0.0006))); return y },
  russa(r) { const y = tela(2.3); fascia(y, r, 0, 1.1, 90, (t) => 420 + 520 * liscio(0, 0.9, t), (t) => 2.2 * liscio(0, 0.5, t) * liscio(0, 0.2, 1.1 - t) * (0.3 + 0.7 * (Math.sin(TAU * 27 * t) > 0 ? 1 : 0.1))); fascia(y, r, 1.25, 0.95, 250, 900, (t) => 0.8 * liscio(0, 0.12, t) * Math.exp(-t / 0.35)); return y },
  rutto(r) { const y = tela(1); mischia(y, gola(r, [[0, 74, 420, 900, 0], [0.08, 88, 560, 980, 1], [0.45, 70, 480, 860, 0.9], [0.8, 58, 380, 760, 0]], { ruvida: 0.75, aria: 0.3, spinta: 0.8 }), 0, 1); return y },
  sforzo(r) { const k = 0.85 + 0.35 * r(), y = tela(0.5); mischia(y, gola(r, [[0, 120 * k, 520, 1000, 0], [0.04, 150 * k, 640, 1080, 1], [0.2, 118 * k, 520, 940, 0.6], [0.34, 95 * k, 430, 860, 0]], { ruvida: 0.5, aria: 0.5 }), 0, 1); return y }, dolore(r) { const k = 0.85 + 0.4 * r(), y = tela(0.7); mischia(y, gola(r, [[0, 190 * k, 500, 1000, 0], [0.03, 235 * k, 760, 1250, 1], [0.22, 175 * k, 640, 1080, 0.7], [0.55, 110 * k, 480, 900, 0]], { ruvida: 0.4, aria: 0.35 }), 0, 1); return y },
  /** Chi arriva di corsa, tutti insieme: «Oooh-HEI!», voci di altezze diverse che non attaccano mai nello stesso istante. */
  urla(r) { const y = tela(2.1); for (let i = 0; i < 5; i++) { const k = [0.74, 0.88, 1, 1.32, 1.55][i] * (0.96 + 0.08 * r()), a = 0.16 * r(), l = 0.9 + 0.2 * r(); mischia(y, gola(r, [[0, 150 * k, 460, 860, 0], [0.09, 185 * k, 540, 940, 0.7], [0.55 * l, 215 * k, 600, 980, 0.8], [0.68 * l, 285 * k, 740, 1750, 1], [1.15 * l, 265 * k, 680, 1850, 0.9], [1.55 * l, 170 * k, 480, 1700, 0]], { ruvida: 0.45, aria: 0.3 }), a, 0.6 + 0.4 * r()) } return y },

  /** Il ghiaccio del tunnel che si assesta: uno schiocco lontano che scivola giù, poi due o tre crepitii. */
  crepa(r) { const y = tela(1.6), k = 0.8 + 0.5 * r(); let w = 0; for (let i = 0; i < 0.9 * FS; i++) { const t = i / FS; w += TAU * k * (260 + 2300 * Math.exp(-t / 0.028)) / FS; y[i] += Math.sin(w) * Math.exp(-t / 0.11) * 0.8 } for (let g = 0; g < 3; g++) { const t = 0.1 + 1.1 * r(); granelli(y, r, t, 9, 0.12, 900, 6200, 0.9 * (1 - 0.25 * g), 0.003); corpo(y, t, [[(700 + 900 * r()) * k, 0.4, 0.05]], 0.5) } return y },

  // Burga e gli altri mestieri
  tamburo(r) { const y = tela(1.2); tonfo(y, 0, 128, 67, 0.2, 1, 0.045); corpo(y, 0, [[107, 0.5, 0.16], [154, 0.35, 0.1], [201, 0.2, 0.07]], 1); fascia(y, r, 0, 0.08, 300, 2400, cala(0.012, 0.0006)); return y }, bordo(r) { const y = tela(0.3); corpo(y, 0, LEGNO(520, 0.02), 1); fascia(y, r, 0, 0.03, 900, 5000, cala(0.003, 0.0003)); return y }, manate(r) { const y = tela(0.3); tonfo(y, 0, 205, 120, 0.035, 0.6); fascia(y, r, 0, 0.09, 500, 3600, ((q) => (t) => 2.2 * q(t))(cala(0.012, 0.0006))); return y },
  svita(r) { const y = tela(1.5); for (let g = 0; g < 3; g++) for (let k = 0; k < 8; k++) { const t = 0.05 + 0.48 * g + 0.035 * k * (0.9 + 0.2 * r()); corpo(y, t, [[2400, 1, 0.006], [3900, 0.6, 0.005], [5600, 0.3, 0.003]], 0.4 + 0.5 * r()) } return y },
  asse(r) { const y = tela(0.9); for (const [t, k] of [[0, 1], [0.13, 0.45], [0.21, 0.22]]) { corpo(y, t, LEGNO(182 + 30 * r(), 0.06), k); fascia(y, r, t, 0.1, 200, 2200, ((q) => (x) => k * q(x))(cala(0.02))) } return y }, pennello(r) { const y = tela(1.1); for (let k = 0; k < 3; k++) fascia(y, r, 0.34 * k, 0.32, 1200, 5200, (t) => liscio(0, 0.08, t) * liscio(0, 0.14, 0.32 - t) * (0.6 + 0.4 * r())); return y },
}
export const NOMI = Object.keys(FARE)
/** Quante versioni di ognuno: quello che si sente spesso ne ha di più. */
export const versioni = (nome) => /^(corno|martello|cornoRotto|svita|pennello|russa)$/.test(nome) ? 1 : /^(passo|mani|neve|ferro|ferroPiccola|bronzo|bronzoPiccola|sforzo|dolore)$/.test(nome) ? 4 : 2
export function cuoci(nome, seme = 0) { return chiudi(FARE[nome](dado(NOMI.indexOf(nome) * 7919 + seme * 104729 + 11))) }
