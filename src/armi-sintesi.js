// La fabbrica dei suoni di armi, vernice e granate: campioni calcolati uno per uno, niente registrazioni. Qui solo matematica, nessun AudioContext:
// ogni funzione riempie e restituisce Float32Array. Chi li suona, quando e da che distanza sta in armi-suoni.js. Prova: node prove/armi-suoni.mjs
const TAU = Math.PI * 2, caso = (a, b) => a + (b - a) * Math.random(), vario = (x, k = 0.06) => x * (1 + k * (2 * Math.random() - 1))
export const vuoto = (R, s) => new Float32Array(Math.ceil(R * s))

/** Rumore filtrato che scivola da f0 a f1 e si spegne: `tau` è il tempo in cui cala a un terzo. tipo: 'b' basso, 'p' banda, 'a' alto. forma(u) lo modella. */
export function soffio(y, R, { t = 0, tau = 0.05, f0 = 2000, f1 = f0, q = 0.7, tipo = 'b', vol = 1, sale = 0.0005, dura = tau * 6, forma = null }) {
  const da = Math.max(0, t * R | 0), n = Math.min(y.length - da, dura * R | 0), D = 1 / Math.max(0.5, q); let lo = 0, ba = 0, g = 0, e = 1; const cala = Math.exp(-1 / (tau * R)), salita = Math.max(1, sale * R), passo = 16
  for (let i = 0; i < n; i++) {
    if (i % passo === 0) g = 2 * Math.sin(Math.PI * Math.min(0.16, f0 * (f1 / f0) ** (i / n) / R)) // due giri per campione: il filtro resta stabile fino in alto
    const x = Math.random() * 2 - 1; let hi = 0; for (let k = 0; k < 2; k++) { lo += g * 0.5 * ba; hi = x - lo - D * ba; ba += g * 0.5 * hi }
    const s = tipo === 'b' ? lo : tipo === 'p' ? ba * D : hi, su = i < salita ? i / salita : 1, giu = n - i < 64 ? (n - i) / 64 : 1
    y[da + i] += s * vol * e * su * giu * (forma ? forma(i / n) : 1); e *= cala
  }
  return y
}
/** Un pezzo solido colpito: ogni modo [Hz, tempo in cui si spegne, forza] suona da solo. Ferro, legno, plastica e vetro differiscono solo qui. */
export function modi(y, R, L, { t = 0, vol = 1, k = 0.05, sale = 0.0002 } = {}) {
  const da = Math.max(0, t * R | 0)
  for (const [hz, tau, a] of L) { const w = TAU * Math.min(R * 0.45, vario(hz, k)) / R, n = Math.min(y.length - da, tau * 7 * R | 0), cala = Math.exp(-1 / (tau * R)), c = 2 * Math.cos(w) * cala, d = cala * cala, s = Math.max(1, sale * R); let y1 = 0, y2 = -Math.sin(w) / cala; const v = vol * vario(a, 0.3); for (let i = 0; i < n; i++) { const z = c * y1 - d * y2; y2 = y1; y1 = z; y[da + i] += z * v * (i < s ? i / s : 1) } }
  return y
}
/** Una nota che scivola e si spegne: il colpo nello stomaco, la bolla, la molla. */
export function scivola(y, R, { t = 0, f0, f1, tau, vol = 1, sale = 0.001, corsa = tau }) {
  const da = Math.max(0, t * R | 0), n = Math.min(y.length - da, tau * 7 * R | 0); let p = 0
  for (let i = 0; i < n; i++) { const s = i / R; p += TAU * (f1 + (f0 - f1) * Math.exp(-s / corsa)) / R; y[da + i] += Math.sin(p) * vol * Math.exp(-s / tau) * Math.min(1, s / sale) }
  return y
}
/** Una bolla di liquido che si chiude: nota che sale. Tante bolle insieme fanno il bagnato. */
const bolla = (y, R, t, hz, vol, tau = caso(0.006, 0.02)) => scivola(y, R, { t, f0: hz * 0.72, f1: hz * caso(1.15, 1.7), tau, vol, sale: 0.002, corsa: tau * 1.4 })
const piega = (y, k) => { const m = Math.tanh(k); for (let i = 0; i < y.length; i++) y[i] = Math.tanh(k * y[i]) / m; return y }
/** Porta il picco a p e toglie la continua, che farebbe solo saltare i coni. */
export function pari(y, p = 0.9) { let x1 = 0, h = 0, m = 0; for (let i = 0; i < y.length; i++) { const x = y[i]; h = x - x1 + 0.998 * h; x1 = x; y[i] = h; const a = Math.abs(h); if (a > m) m = a } const k = m ? p / m : 0, f = Math.min(400, y.length >> 3); for (let i = 0; i < y.length; i++) y[i] *= k * Math.min(1, (y.length - 1 - i) / f); return y }

// ───────── I colpi
/** onda: millesimi dello schiaffo d'aria · crepa: colpo più veloce del suono · gas, corpo: quanto e per quanto · petto [Hz, tau, forza] · piega: quanto satura · ferro: il pezzo che torna indietro da solo, [dopo quanti s, forza] */
export const ARMI_SUONO = {
  pompa: { onda: 1.5, crepa: 0, gas: 0.85, gasT: 0.016, corpo: 1.15, corpoT: 0.062, da: 3000, a: 190, petto: [52, 0.095, 1.25], piega: 2.6, coda: 1, dura: 0.62, forza: 1.1 },
  doppietta: { onda: 1.7, crepa: 0, gas: 0.8, gasT: 0.018, corpo: 1.2, corpoT: 0.075, da: 2600, a: 160, petto: [47, 0.11, 1.35], piega: 2.8, coda: 1.05, dura: 0.7, forza: 1.12 },
  caccia: { onda: 1.05, crepa: 1, gas: 1, gasT: 0.012, corpo: 1, corpoT: 0.07, da: 4200, a: 210, petto: [58, 0.09, 1], piega: 2.4, coda: 1.15, dura: 0.65, forza: 1.08 },
  // il cecchino: palla grossa e velocissima, schiocco davanti a tutto e tanto petto. `eco`: la valle risponde una seconda volta
  cecchino: { onda: 1.35, crepa: 1.7, gas: 1.15, gasT: 0.011, corpo: 1.25, corpoT: 0.105, da: 4400, a: 130, petto: [43, 0.14, 1.45], piega: 2.9, coda: 1.5, eco: 1, dura: 1, forza: 1.2 },
  biathlon: { onda: 0.42, crepa: 0.25, gas: 0.7, gasT: 0.006, corpo: 0.5, corpoT: 0.022, da: 5200, a: 600, petto: [130, 0.026, 0.35], piega: 1.5, coda: 0.42, dura: 0.3, forza: 0.62 },
  pistola: { onda: 0.7, crepa: 0.3, gas: 1, gasT: 0.009, corpo: 0.85, corpoT: 0.036, da: 4600, a: 330, petto: [88, 0.05, 0.7], piega: 2.1, ferro: [0.034, 0.12], coda: 0.68, dura: 0.42, forza: 0.92 },
  mitraglietta: { onda: 0.55, crepa: 0.15, gas: 0.95, gasT: 0.007, corpo: 0.8, corpoT: 0.024, da: 4300, a: 420, petto: [104, 0.032, 0.65], piega: 2.2, ferro: [0.026, 0.2], coda: 0.5, dura: 0.26, forza: 0.78 },
  revolver: { onda: 0.95, crepa: 0.7, gas: 1.1, gasT: 0.012, corpo: 1, corpoT: 0.05, da: 4000, a: 240, petto: [70, 0.07, 0.95], piega: 2.6, coda: 0.9, dura: 0.5, forza: 1.02 },
  silenziato: { onda: 0.3, crepa: 0, gas: 0.28, gasT: 0.03, corpo: 0.6, corpoT: 0.03, da: 1500, a: 260, petto: [120, 0.03, 0.5], piega: 1.1, ferro: [0.02, 0.3], coda: 0.1, dura: 0.3, forza: 0.34 },
  razzo: { onda: 1.2, crepa: 0, gas: 0.5, gasT: 0.05, corpo: 1, corpoT: 0.07, da: 1500, a: 220, petto: [82, 0.07, 1], piega: 1.6, coda: 0.5, dura: 0.8, forza: 0.8 },
  botto: { onda: 3.4, crepa: 0.3, gas: 0.7, gasT: 0.03, corpo: 1.5, corpoT: 0.2, da: 2600, a: 70, petto: [33, 0.24, 1.7], piega: 3.2, coda: 1.5, dura: 1.5, forza: 1.25 },
}
/** Un colpo intero, appena fuori dalla canna. Ogni chiamata ne fa uno diverso: cambiano carica, gas, tempi del ferro e riflesso del suolo. */
export function colpo(R, id) {
  const W = ARMI_SUONO[id] ?? ARMI_SUONO.caccia, y = vuoto(R, W.dura), T = vario(W.onda, 0.12) / 1000, t0 = 0.0015, v = (x, k = 0.14) => vario(x, k)
  // lo schiaffo: l'aria sale di colpo, scende sotto zero e torna. Il suolo lo rimanda pochi millesimi dopo, più sordo: è il riflesso che dà la stazza
  const suolo = caso(0.0024, 0.0052), sordo = Math.exp(-TAU * 2600 / R); let z = 0
  for (let i = 0, n = Math.min(y.length, (t0 + suolo + 9 * T) * R | 0); i < n; i++) { const s = i / R - t0, F = (s) => s < 0 ? 0 : (1 - s / T) * Math.exp(-1.25 * s / T); z = z * sordo + F(s - suolo) * (1 - sordo); y[i] += 1.25 * F(s) + 0.8 * z }
  if (W.crepa) { const n = 0.00028 * R; for (let i = 0; i < n * 2; i++) y[i] += W.crepa * v(0.9) * (1 - i / n) } // la palla rompe il muro del suono: una N sottile davanti a tutto
  soffio(y, R, { t: t0, tau: v(W.gasT), f0: 9000, f1: 3200, tipo: 'a', q: 0.6, vol: v(W.gas) * 1.7 })
  soffio(y, R, { t: t0, tau: v(W.gasT) * 2.4, f0: v(2900), f1: 1300, tipo: 'p', q: 0.7, vol: v(W.gas) * 1.9 })
  soffio(y, R, { t: t0 + 0.001, tau: v(W.corpoT) * 0.62, f0: v(W.da) * 1.25, f1: W.a, vol: v(W.corpo) * 1.4, dura: W.dura * 0.95 })
  scivola(y, R, { t: t0, f0: W.petto[0] * v(3.1), f1: W.petto[0], tau: v(W.petto[1]) * (id === 'botto' ? 0.8 : 0.42), vol: v(W.petto[2], 0.1) * 0.72, corsa: 0.018 })
  piega(y, 1 + 0.62 * (W.piega - 1)); if (W.ferro) scatto(y, R, W.ferro[0] * v(1, 0.12), W.ferro[1])
  if (id === 'razzo') soffio(y, R, { t: 0.05, tau: 0.3, f0: 1400, f1: 3800, tipo: 'p', q: 1.4, vol: 0.4, sale: 0.05, dura: 0.7 })
  return pari(y, 0.95)
}
// ───────── Il ferro, la plastica, la stoffa
const FERRO = [[2350, 0.012, 0.5], [3720, 0.01, 0.6], [5480, 0.007, 0.5], [7900, 0.004, 0.35]], PESANTE = [[310, 0.02, 0.8], [760, 0.022, 0.7], [1580, 0.017, 0.7], [2870, 0.012, 0.5], [4650, 0.007, 0.35]]
const CAVO = [[420, 0.018, 0.8], [980, 0.014, 0.6], [1900, 0.008, 0.3]], PLASTICA = [[880, 0.008, 0.7], [1730, 0.006, 0.6], [3100, 0.004, 0.4]]
function scatto(y, R, t, vol, L = FERRO) { soffio(y, R, { t, tau: 0.0016, f0: 5200, tipo: 'p', q: 0.8, vol: vol * 1.4 }); return modi(y, R, L, { t, vol, k: 0.07 }) }
const striscia = (y, R, t, dura, vol, f0 = 2200, f1 = 3400) => soffio(y, R, { t, tau: 9, dura, f0: vario(f0, 0.1), f1: vario(f1, 0.1), tipo: 'p', q: 1.7, vol, sale: 0.012, forma: ((a, b) => (u) => (0.55 + 0.45 * Math.sin(a * u + b) * Math.sin(2.7 * a * u)) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.5)(caso(20, 34), caso(0, 6)) })
const stoffa = (y, R, t, dura, vol) => { for (let k = 0; k < 3; k++) soffio(y, R, { t: t + dura * k * 0.27 * caso(0.8, 1.2), tau: 9, dura: dura * caso(0.3, 0.5), f0: caso(700, 1300), f1: caso(1500, 2600), tipo: 'p', q: 0.6, vol: vol * caso(0.5, 1), sale: 0.03, forma: (u) => Math.sin(Math.PI * u) }); return y }
/** I gesti della ricarica: `s` è quanto dura il momento scritto in ricarica-armi.js, e il tocco cade dove cade la mano. */
export const GESTI = {
  // il caricatore: scatto del fermo, il ferro che scorre fuori; poi dentro, e il fondo che batte
  stacca_caricatore: (y, R, s) => { scatto(y, R, 0.004, 0.5); striscia(y, R, 0.02, s * 0.7, 0.35, 2600, 1800); modi(y, R, CAVO, { t: s * 0.72, vol: 0.3 }) },
  infila_caricatore: (y, R, s) => { scatto(y, R, s * 0.12, 0.22, CAVO); striscia(y, R, s * 0.15, s * 0.5, 0.4, 1700, 2900); scatto(y, R, s * 0.7, 0.9, PESANTE); scatto(y, R, s * 0.7 + 0.018, 0.55) },
  stacca_serbatoio: (y, R, s) => { scatto(y, R, 0.004, 0.45, PLASTICA); soffio(y, R, { t: 0.01, tau: 0.07, f0: 6500, f1: 2800, tipo: 'p', q: 0.8, vol: 0.8 }); modi(y, R, [[210, 0.05, 0.8], [560, 0.03, 0.5]], { t: s * 0.6, vol: 0.5 }); for (let k = 0; k < 5; k++) bolla(y, R, s * caso(0.3, 0.9), caso(260, 620), 0.25, 0.03) },
  infila_serbatoio: (y, R, s) => { scatto(y, R, s * 0.15, 0.3, PLASTICA); striscia(y, R, s * 0.2, s * 0.4, 0.25, 900, 1500); modi(y, R, [[180, 0.045, 1], [470, 0.03, 0.7], [1150, 0.012, 0.5]], { t: s * 0.66, vol: 1 }); scatto(y, R, s * 0.7, 0.5, PLASTICA); soffio(y, R, { t: s * 0.74, tau: 0.05, f0: 3200, f1: 5200, tipo: 'p', q: 1.1, vol: 0.4 }); for (let k = 0; k < 7; k++) bolla(y, R, s * caso(0.68, 1), caso(220, 560), 0.22, 0.035) },
  // una cartuccia alla volta: plastica contro ferro, la molla che cede, il dente che la prende
  infila_munizione: (y, R, s) => { scatto(y, R, s * 0.08, 0.35, PLASTICA); striscia(y, R, s * 0.12, s * 0.5, 0.3, 1300, 2300); scivola(y, R, { t: s * 0.3, f0: 640, f1: 980, tau: 0.03, vol: 0.12, corsa: 0.05 }); scatto(y, R, s * 0.64, 0.75); modi(y, R, CAVO, { t: s * 0.64, vol: 0.5 }) },
  infila_canne: (y, R, s) => { for (const u of [0.2, 0.58]) { modi(y, R, [[260, 0.03, 0.9], [690, 0.02, 0.7], [1500, 0.01, 0.4]], { t: s * vario(u, 0.08), vol: 0.7, k: 0.08 }); scatto(y, R, s * u + 0.012, 0.2, PLASTICA) } },
  infila_neve: (y, R, s) => { for (let k = 0; k < 14; k++) soffio(y, R, { t: s * caso(0.1, 0.8), tau: 0.01, f0: caso(900, 2600), tipo: 'p', q: 1.4, vol: caso(0.3, 0.9) }) },
  butta_caricatore: (y, R, s) => { stoffa(y, R, 0, s, 0.4); modi(y, R, CAVO, { t: 0.01, vol: 0.25 }) },
  butta_munizione: (y, R, s) => { for (const t of [0.01, 0.045]) modi(y, R, [[520, 0.02, 0.8], [1240, 0.012, 0.6]], { t: vario(t, 0.3), vol: 0.6 }); stoffa(y, R, 0.02, s, 0.2) },
  prende: (y, R, s) => { stoffa(y, R, 0, s, 0.55); for (let k = 0; k < 4; k++) scatto(y, R, s * caso(0.25, 0.85), caso(0.05, 0.14), k % 2 ? PLASTICA : FERRO) },
  torna: (y, R, s) => { stoffa(y, R, 0, s, 0.35); scatto(y, R, s * 0.6, 0.16, CAVO) },
  // la pompa: indietro, colpo di fondo, avanti, chiusura. Due corse di peso diverso, è il suono che tutti riconoscono
  arma_pompa: (y, R, s) => { const m = vario(0.44, 0.06); striscia(y, R, 0.004, s * (m - 0.1), 0.75, 1500, 2600); scatto(y, R, s * (m - 0.09), 0.95, PESANTE); soffio(y, R, { t: s * (m - 0.09), tau: 0.012, f0: 1500, f1: 700, vol: 1 }); striscia(y, R, s * (m + 0.06), s * 0.26, 0.6, 2500, 1700); scatto(y, R, s * 0.84, 1.15, PESANTE); scatto(y, R, s * 0.84 + 0.007, 0.6); soffio(y, R, { t: s * 0.84, tau: 0.009, f0: 1900, f1: 600, vol: 1.2 }) },
  arma_otturatore: (y, R, s) => { striscia(y, R, 0.004, s * 0.4, 0.5, 2100, 3300); scatto(y, R, s * 0.42, 0.55, PESANTE); scatto(y, R, s * 0.7, 0.95, PESANTE); scatto(y, R, s * 0.7 + 0.005, 0.7) },
  // l'otturatore a mano, quattro tempi: leva su, indietro fino al fondo e il bossolo fuori, avanti con la cartuccia che entra, leva giù
  arma_leva: (y, R, s) => {
    scatto(y, R, 0.006, 0.7, CAVO); scatto(y, R, 0.012, 0.35); striscia(y, R, s * 0.16, s * 0.2, 0.6, 1700, 2900); scatto(y, R, s * 0.37, 1, PESANTE); soffio(y, R, { t: s * 0.37, tau: 0.011, f0: 1400, f1: 600, vol: 0.8 }); modi(y, R, [[4150, 0.05, 0.5], [6720, 0.035, 0.4]], { t: s * 0.41, vol: 0.32 })
    striscia(y, R, s * 0.52, s * 0.24, 0.65, 2700, 1500); scatto(y, R, s * 0.66, 0.35, PLASTICA); scatto(y, R, s * 0.77, 0.8, PESANTE); scatto(y, R, s * 0.9, 1.1, PESANTE); scatto(y, R, s * 0.9 + 0.006, 0.6)
  },
  // il bipiede: due gambe a molla che si aprono e scattano, poi i piedini che si piantano
  apre_bipiede: (y, R, s) => { for (const u of [0.05, 0.42]) { scatto(y, R, s * u, 0.35, PLASTICA); scivola(y, R, { t: s * u + 0.008, f0: 720, f1: 1050, tau: 0.035, vol: 0.13, corsa: 0.05 }); striscia(y, R, s * u + 0.01, s * 0.2, 0.25, 1500, 2300); scatto(y, R, s * (u + 0.24), 0.8) ; modi(y, R, CAVO, { t: s * (u + 0.24), vol: 0.5 }) } },
  posa_bipiede: (y, R, s) => { for (const u of [0.04, 0.16]) { modi(y, R, [[170, 0.035, 0.9], [420, 0.022, 0.6]], { t: s * vario(u, 0.2), vol: 0.7 }); for (let k = 0; k < 9; k++) soffio(y, R, { t: s * u + caso(0.002, 0.07), tau: 0.005, f0: caso(1300, 3400), tipo: 'p', q: 1.4, vol: 0.4 }) } scatto(y, R, s * 0.3, 0.2) },
  chiude_bipiede: (y, R, s) => { for (const u of [0.05, 0.4]) { striscia(y, R, s * u, s * 0.22, 0.25, 2300, 1400); scatto(y, R, s * (u + 0.26), 0.7, CAVO); scatto(y, R, s * (u + 0.26) + 0.007, 0.35, PLASTICA) } },
  apre_otturatore: (y, R, s) => { scatto(y, R, 0.004, 0.45); modi(y, R, CAVO, { t: s * 0.2, vol: 0.4 }); striscia(y, R, s * 0.28, s * 0.5, 0.5, 1900, 3000); scatto(y, R, s * 0.82, 0.7, PESANTE) },
  chiude_otturatore: (y, R, s) => { striscia(y, R, 0.004, s * 0.45, 0.5, 3000, 1800); scatto(y, R, s * 0.5, 0.75, PESANTE); scatto(y, R, s * 0.76, 0.6); modi(y, R, CAVO, { t: s * 0.77, vol: 0.4 }) },
  apre_canne: (y, R, s) => { scatto(y, R, 0.006, 0.55); striscia(y, R, 0.03, s * 0.5, 0.25, 900, 700); modi(y, R, [[190, 0.05, 0.9], [540, 0.035, 0.7], [1320, 0.02, 0.5]], { t: s * 0.74, vol: 0.8 }) },
  chiude_canne: (y, R, s) => { stoffa(y, R, 0, s * 0.5, 0.2); scatto(y, R, s * 0.6, 1.2, PESANTE); modi(y, R, [[170, 0.04, 1], [430, 0.03, 0.8]], { t: s * 0.6, vol: 0.8 }); scatto(y, R, s * 0.6 + 0.01, 0.6) },
  apre_tamburo: (y, R, s) => { scatto(y, R, 0.004, 0.4, PLASTICA); modi(y, R, CAVO, { t: s * 0.6, vol: 0.7 }) },
  chiude_tamburo: (y, R, s) => { scatto(y, R, s * 0.55, 0.8, CAVO); scatto(y, R, s * 0.55 + 0.012, 0.5, PLASTICA) },
  vuoto: (y, R) => { scatto(y, R, 0.002, 0.8); modi(y, R, CAVO, { t: 0.003, vol: 0.35 }) },
}
/** Quale gesto per questo momento di quest'arma. */
export function gesto(id, nome, pezzo) {
  const P = pezzo === 'munizione' ? (id === 'doppietta' && nome === 'infila' ? 'canne' : id === 'neve' ? 'neve' : 'munizione') : pezzo ?? { pompa: nome === 'arma' ? 'pompa' : 'munizione', cecchino: nome === 'arma' ? 'leva' : 'caricatore', caccia: /infila/.test(nome) ? 'munizione' : 'otturatore', doppietta: nome === 'butta' ? 'munizione' : 'canne', neve: nome === 'infila' ? 'neve' : 'tamburo', vernice: 'serbatoio' }[id] ?? (nome === 'arma' ? 'otturatore' : 'caricatore')
  return [`${nome}_${P}`, nome, nome === 'butta' ? 'butta_caricatore' : null].find((k) => k && GESTI[k]) ?? null
}
/** Che cosa cade e su che cosa. Sulla neve l'ottone quasi non si sente: un buchetto; sull'asfalto canta e rimbalza. */
export function caduta(R, che, dove) {
  const L = { bossolo: [[4150, 0.05, 0.7], [6720, 0.04, 0.8], [9300, 0.02, 0.4]], cartuccia: [[1250, 0.012, 0.8], [2380, 0.009, 0.7], [5200, 0.014, 0.3]], caricatore: [[540, 0.03, 0.9], [1360, 0.028, 0.8], [2900, 0.02, 0.6], [5100, 0.012, 0.3]], serbatoio: [[190, 0.05, 1], [430, 0.04, 0.8], [1080, 0.018, 0.4]], granata: [[820, 0.03, 0.8], [1940, 0.03, 0.8], [3650, 0.02, 0.5]] }[che] ?? FERRO, grosso = che === 'bossolo' || che === 'cartuccia' ? 0 : 1, y = vuoto(R, 0.9)
  if (dove === 'neve') { soffio(y, R, { t: 0.002, tau: grosso ? 0.035 : 0.012, f0: grosso ? 900 : 2100, f1: grosso ? 260 : 900, vol: 1 }); for (let k = 0; k < (grosso ? 12 : 4); k++) soffio(y, R, { t: caso(0.004, grosso ? 0.09 : 0.03), tau: 0.004, f0: caso(1800, 4200), tipo: 'p', q: 1.6, vol: 0.35 }); if (grosso) modi(y, R, L.map(([f, t, a]) => [f, t * 0.35, a]), { t: 0.002, vol: 0.18 }); return pari(y, grosso ? 0.5 : 0.18) }
  let t = 0.002, v = 1, passo = grosso ? caso(0.13, 0.2) : caso(0.09, 0.16); const legno = dove === 'legno'
  for (let k = 0; k < (grosso ? 3 : 6) && t < 0.8; k++) { modi(y, R, L, { t, vol: v, k: 0.05 }); if (legno) modi(y, R, [[230, 0.022, 0.9], [510, 0.016, 0.6]], { t, vol: v * (grosso ? 1.1 : 0.45) }); else soffio(y, R, { t, tau: 0.004, f0: 3800, tipo: 'p', vol: v * 0.7 }); t += passo; passo *= caso(0.52, 0.72); v *= caso(0.42, 0.62) }
  return pari(y, grosso ? 0.75 : 0.4)
}

// ───────── La vernice
export const VERNICE = {
  /** Il tonfo d'aria nel tubo: lo stantuffo spinge, il tubo risponde con le sue armoniche dispari, la palla esce con uno schiocco molle. */
  tubo(R) { const y = vuoto(R, 0.34), f = vario(168, 0.05); scatto(y, R, 0.001, 0.2, PLASTICA); scivola(y, R, { t: 0.003, f0: f * 1.9, f1: f * 0.62, tau: 0.042, vol: 1.1, corsa: 0.018 }); modi(y, R, [[f, 0.034, 0.7], [f * 3, 0.019, 0.5], [f * 5, 0.011, 0.35], [f * 7, 0.007, 0.2]], { t: 0.004, vol: 0.9, k: 0.02, sale: 0.0015 }); soffio(y, R, { t: 0.004, tau: 0.03, f0: vario(1900), f1: 480, tipo: 'p', q: 0.7, vol: 1.3 }); soffio(y, R, { t: 0.012, tau: 0.05, f0: 5200, f1: 2100, tipo: 'p', q: 0.6, vol: 0.3 }); bolla(y, R, 0.014, caso(300, 480), 0.4, 0.02); bolla(y, R, 0.026, caso(500, 900), 0.22); return pari(piega(y, 1.5), 0.9) },
  /** Il getto che dura: un giro di `s` secondi che si richiude, denso, con le bolle che scoppiano nella gola del tubo. */
  getto(R, s = 2.4) {
    const x = 0.25, y = vuoto(R, s + x), f = [caso(3, 5), caso(7, 11), caso(0, 6)]; soffio(y, R, { tau: 99, dura: s + x, f0: 620, vol: 0.75, tipo: 'p', q: 0.8, sale: 0 }); soffio(y, R, { tau: 99, dura: s + x, f0: 2300, vol: 0.4, tipo: 'p', q: 0.6, sale: 0, forma: (u) => 0.7 + 0.3 * Math.sin(TAU * f[0] * u + f[2]) * Math.sin(TAU * f[1] * u) }); soffio(y, R, { tau: 99, dura: s + x, f0: 190, vol: 0.6, sale: 0 })
    for (let k = 0; k < s * 75; k++) bolla(y, R, caso(0, s + x - 0.08), 260 * 2 ** caso(0, 2.6), caso(0.06, 0.34), caso(0.005, 0.022)); return anello(y, R, s, x)
  },
  /** La spiaccicata: lo schiaffo bagnato è lo stesso, quello che c'è sotto no. */
  spiaccica(R, dove = 'neve') {
    const y = vuoto(R, 0.75), neve = dove === 'neve', vetro = dove === 'vetro', legno = dove === 'legno', b = neve ? 0.5 : 1
    soffio(y, R, { t: 0.001, tau: neve ? 0.024 : 0.014, f0: neve ? 1300 : vetro ? 5200 : 3000, f1: neve ? 260 : 700, vol: 1.7 }); scivola(y, R, { t: 0.001, f0: neve ? 190 : 260, f1: neve ? 75 : 120, tau: neve ? 0.035 : 0.022, vol: neve ? 0.9 : 0.6 })
    if (vetro) modi(y, R, [[1240, 0.06, 0.4], [2180, 0.05, 0.5], [3890, 0.035, 0.4], [6100, 0.02, 0.3]], { t: 0.001, vol: 0.55 }); if (legno) modi(y, R, [[176, 0.035, 1], [395, 0.026, 0.8], [870, 0.012, 0.5]], { t: 0.001, vol: 0.9 })
    if (dove === 'giacca') { soffio(y, R, { t: 0.004, tau: 0.03, f0: 850, f1: 420, tipo: 'p', q: 0.9, vol: 1.1 }); stoffa(y, R, 0.03, 0.16, 0.35) } if (neve) for (let k = 0; k < 16; k++) soffio(y, R, { t: caso(0.01, 0.16) * Math.random() ** 0.6, tau: 0.005, f0: caso(1500, 3600), tipo: 'p', q: 1.6, vol: 0.4 })
    soffio(y, R, { t: 0.012, tau: 0.045, f0: vetro ? 3800 : 2000, f1: 900, tipo: 'p', q: 0.9, vol: 0.55 * b, sale: 0.008 }) // la vernice che si allarga
    for (let k = 0; k < 26; k++) bolla(y, R, 0.008 + 0.3 * Math.random() ** 2.2, (neve ? 260 : 420) * 2 ** caso(0, 2.3), caso(0.05, 0.36) * b); for (let k = 0; k < (neve ? 2 : 6); k++) { const t = caso(0.15, 0.6); soffio(y, R, { t, tau: 0.003, f0: caso(1500, 3500), tipo: 'p', vol: 0.18 }); bolla(y, R, t, caso(700, 1900), 0.12) } // gli schizzi che ricadono
    return pari(piega(y, 1.3), neve ? 0.72 : 0.9)
  },
  /** Le colature: gocce lente e pesanti, sempre più rade. */
  cola(R) { const y = vuoto(R, 2.6); let t = 0.1; while (t < 2.4) { const f = 340 * 2 ** caso(0, 1.7), v = caso(0.4, 1) * (1 - t / 3.4); bolla(y, R, t, f, v, caso(0.012, 0.03)); bolla(y, R, t + 0.02, f * 1.6, v * 0.4); soffio(y, R, { t, tau: 0.004, f0: 1600, tipo: 'p', vol: v * 0.5 }); t += caso(0.1, 0.3) * (1 + t) } return pari(y, 0.5) },
}
/** Chiude un giro: la testa si sfuma sulla coda, a potenza costante, così non si sente la giunta. */
function anello(y, R, s, x) { const n = s * R | 0, m = x * R | 0, o = y.slice(0, n); for (let i = 0; i < m; i++) { const u = i / m * Math.PI / 2; o[i] = y[i] * Math.sin(u) + (y[n + i] ?? 0) * Math.cos(u) } let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < n; i++) o[i] *= 0.8 / p; return o }

// ───────── Le granate
export const GRANATE = {
  spoletta(R) { const y = vuoto(R, 0.5); striscia(y, R, 0.004, 0.09, 0.6, 3000, 4800); scatto(y, R, 0.1, 0.9); modi(y, R, [[3260, 0.09, 0.5], [5140, 0.07, 0.4]], { t: 0.1, vol: 0.5 }); scatto(y, R, 0.16, 0.25); return pari(y, 0.6) },
  /** La leva che salta via girando: il suono va e viene coi giri. */
  leva(R) { const y = vuoto(R, 0.8); scatto(y, R, 0.002, 1, PESANTE); scivola(y, R, { t: 0.002, f0: 900, f1: 1500, tau: 0.03, vol: 0.4 }); const z = vuoto(R, 0.8), w = TAU * caso(17, 23) / R; modi(z, R, [[2480, 0.16, 0.7], [4310, 0.13, 0.6], [6650, 0.08, 0.3]], { t: 0.004 }); for (let i = 0; i < z.length; i++) y[i] += z[i] * (0.5 + 0.5 * Math.cos(w * i)) * 0.8; return pari(y, 0.65) },
  /** Fumogena: la capsula, poi il gas che spinge da un foro stretto e borbotta. Giro continuo. */
  fumo(R, s = 2.6) { const x = 0.3, y = vuoto(R, s + x), a = caso(5, 8), b = caso(11, 17); soffio(y, R, { tau: 99, dura: s + x, f0: 3400, tipo: 'p', q: 0.9, vol: 0.8, sale: 0, forma: (u) => 0.75 + 0.25 * Math.sin(TAU * a * u) * Math.sin(TAU * b * u) }); soffio(y, R, { tau: 99, dura: s + x, f0: 480, tipo: 'p', q: 0.7, vol: 0.7, sale: 0, forma: (u) => 0.6 + 0.4 * Math.sin(TAU * b * 2 * u) }); soffio(y, R, { tau: 99, dura: s + x, f0: 7200, tipo: 'a', vol: 0.12, sale: 0 }); return anello(y, R, s, x) },
  /** Il fuoco che resta: soffio basso che respira e legna che schiocca. Giro continuo. */
  fuoco(R, s = 3.2) { const x = 0.3, y = vuoto(R, s + x), a = caso(4, 6), b = caso(9, 13); soffio(y, R, { tau: 99, dura: s + x, f0: 260, vol: 1.5, sale: 0, forma: (u) => 0.65 + 0.35 * Math.sin(TAU * a * u) * Math.sin(TAU * b * u) }); soffio(y, R, { tau: 99, dura: s + x, f0: 900, tipo: 'p', vol: 0.3, sale: 0 }); for (let k = 0; k < s * 13; k++) { const t = caso(0, s + x - 0.05), v = Math.random() ** 3; soffio(y, R, { t, tau: caso(0.001, 0.005), f0: caso(1400, 5200), tipo: 'p', q: 1.2, vol: 0.3 + 1.6 * v }) } return anello(y, R, s, x) },
  /** L'incendiaria: il vetro no, il liquido sì. Il tonfo di quando prende tutto insieme. */
  vampata(R) { const y = vuoto(R, 1.5); soffio(y, R, { t: 0.001, tau: 0.02, f0: 3500, f1: 800, vol: 1 }); soffio(y, R, { t: 0.03, tau: 0.34, f0: 260, f1: 900, vol: 2, sale: 0.11, dura: 1.4 }); soffio(y, R, { t: 0.05, tau: 0.25, f0: 700, f1: 2600, tipo: 'p', vol: 0.7, sale: 0.13, dura: 1.2 }); scivola(y, R, { t: 0.03, f0: 38, f1: 62, tau: 0.17, vol: 1.1, sale: 0.05 }); return pari(piega(y, 1.6), 0.9) },
  /** Accecante: tutta schiocco, niente petto. Dura un ventesimo del botto. */
  lampo(R) { const y = vuoto(R, 0.5), T = 0.0009; for (let i = 0; i < 0.008 * R; i++) { const s = i / R; y[i] += 1.6 * (1 - s / T) * Math.exp(-1.2 * s / T) } soffio(y, R, { t: 0.0004, tau: 0.02, f0: 9500, f1: 3600, tipo: 'a', vol: 1.3 }); soffio(y, R, { t: 0.0006, tau: 0.045, f0: 3400, f1: 700, tipo: 'p', q: 0.6, vol: 1.2 }); scivola(y, R, { t: 0.0006, f0: 300, f1: 110, tau: 0.04, vol: 0.6 }); return pari(piega(y, 3), 0.95) },
  /** Appiccicosa: lo schiaffo, poi la colla che tira fili e si stacca a strappi. */
  colla(R) { const y = vuoto(R, 0.7); soffio(y, R, { t: 0.001, tau: 0.018, f0: 1900, f1: 500, vol: 1.5 }); scivola(y, R, { t: 0.001, f0: 230, f1: 95, tau: 0.03, vol: 0.8 }); modi(y, R, CAVO, { t: 0.002, vol: 0.4 }); let t = 0.06; while (t < 0.55) { bolla(y, R, t, caso(420, 1100), caso(0.15, 0.4) * (1 - t), caso(0.004, 0.012)); soffio(y, R, { t, tau: 0.004, f0: caso(900, 2300), tipo: 'p', q: 2, vol: 0.4 * (1 - t) }); t += caso(0.008, 0.03) * (1 + 2 * t) } return pari(y, 0.8) },
  /** Il timer della colla e della mina: due colpetti elettronici, sempre uguali apposta. */
  conta(R) { const y = vuoto(R, 0.12); modi(y, R, [[2093, 0.022, 0.8], [4186, 0.012, 0.25]], { t: 0.002, k: 0 }); return pari(y, 0.4) },
}

const vocale = (y, R, t, dura, L, vol, sale) => { for (const [f0, f1, q, a] of L) soffio(y, R, { t, tau: 9, dura, f0: vario(f0), f1: vario(f1), tipo: 'p', q, vol: vol * a, sale: 0.02, forma: (u) => Math.min(1, u / sale) * Math.cos(Math.PI / 2 * Math.max(0, (u - sale) / (1 - sale))) ** 1.4 }) }
/** Quello che del cecchino non è lo sparo: la palla che passa, dove arriva, e chi sta dietro il mirino. */
export const CECCHINO = {
  /** La palla più veloce del suono che ti passa accanto: una frustata secca, poi l'aria che si richiude. */
  frusta(R) { const y = vuoto(R, 0.42), T = 0.0009 * caso(0.85, 1.2), n = 2 * T * R; for (let i = 0; i < n; i++) y[60 + i | 0] += 1.5 * (1 - i / n * 2); soffio(y, R, { t: 60 / R, tau: 0.004, f0: 7800, tipo: 'a', q: 0.6, vol: 1.6 }); soffio(y, R, { t: 0.004, tau: 0.05, f0: 5200, f1: 1100, tipo: 'p', q: 1.6, vol: 0.8, sale: 0.003 }); soffio(y, R, { t: 0.02, tau: 0.09, f0: 2100, f1: 500, tipo: 'p', q: 1, vol: 0.35, sale: 0.02 }); return pari(piega(y, 1.6), 0.92) },
  /** Dove la palla arriva. */
  segno(R, dove) {
    const y = vuoto(R, 0.7), t = 0.002; if (dove === 'neve') { soffio(y, R, { t, tau: 0.03, f0: 1300, f1: 240, vol: 1.7 }); scivola(y, R, { t, f0: 150, f1: 60, tau: 0.045, vol: 0.7 }); for (let k = 0; k < 30; k++) soffio(y, R, { t: 0.03 + 0.4 * Math.random() ** 1.6, tau: 0.004, f0: caso(1200, 4200), tipo: 'p', q: 1.3, vol: caso(0.1, 0.35) }) }
    else if (dove === 'legno') { modi(y, R, [[185, 0.05, 1], [410, 0.035, 0.8], [960, 0.018, 0.5]], { t, vol: 1.1 }); soffio(y, R, { t, tau: 0.007, f0: 3600, tipo: 'p', q: 0.7, vol: 1.8 }); for (let k = 0; k < 9; k++) scatto(y, R, 0.02 + 0.2 * Math.random(), caso(0.04, 0.16), PLASTICA) }
    else if (dove === 'ferro') { modi(y, R, [[610, 0.16, 0.8], [1370, 0.12, 0.8], [2480, 0.08, 0.6], [4120, 0.05, 0.5]], { t, vol: 0.9 }); soffio(y, R, { t, tau: 0.004, f0: 5200, tipo: 'p', vol: 2 }) }
    else { soffio(y, R, { t, tau: 0.006, f0: 4300, tipo: 'p', q: 0.6, vol: 2.2 }); modi(y, R, [[1150, 0.014, 0.8], [2700, 0.009, 0.6]], { t, vol: 0.9 }); scivola(y, R, { t: 0.012, f0: caso(3300, 4200), f1: caso(1100, 1700), tau: 0.13, vol: 0.28, corsa: 0.16 }); for (let k = 0; k < 12; k++) scatto(y, R, 0.05 + 0.45 * Math.random(), caso(0.03, 0.12), PLASTICA) } // il sasso rimanda la palla di sbieco: fischia via
    return pari(y, 0.85)
  },
  inspira(R) { const y = vuoto(R, 0.95); vocale(y, R, 0.01, 0.85, [[900, 1500, 2.2, 0.7], [2300, 3100, 2.4, 0.5], [5200, 6000, 1.2, 0.22]], 1, 0.62); return pari(y, 0.4) },
  espira(R) { const y = vuoto(R, 1.25); vocale(y, R, 0.01, 1.15, [[620, 430, 1.8, 1], [1500, 1100, 2, 0.45], [3600, 2600, 1.1, 0.16]], 1, 0.14); return pari(y, 0.42) },
  /** Il cuore sentito da dentro: due colpi sordi, senza acuti. */
  battito(R) { const y = vuoto(R, 0.42); for (const [t, v] of [[0.004, 1], [caso(0.15, 0.18), 0.62]]) { scivola(y, R, { t, f0: 78, f1: 46, tau: 0.05, vol: v, sale: 0.012 }); soffio(y, R, { t, tau: 0.03, f0: 170, f1: 80, vol: v * 0.5, sale: 0.01 }) } return pari(y, 0.6) },
}

// ───────── Le code: che cosa rimanda il posto. Due canali, a frequenza bassa: in fondo alla valle gli acuti non arrivano più
export const CODE = {
  /** I versanti uno dopo l'altro: ogni ritorno è più tardo, più scuro, più largo, da un'altra parte. In fondo il rotolio. */
  conca: { dura: 4.4, fai(y, z, R) { let t = caso(0.26, 0.42), lato = Math.random() < 0.5 ? -1 : 1; for (let i = 0; t < 3.1; i++) { const u = t / 3.4, v = 1.35 * (1 - u) ** 1.7 * caso(0.6, 1.15), p = lato * caso(0.35, 0.95); ritorno(y, z, R, t, v, p, { f0: 2300 * (1 - u) ** 1.7 + 300, f1: 190, tau: 0.09 + 0.3 * u, sale: 0.006 + 0.09 * u }); if (i < 3) ritorno(y, z, R, t + caso(0.03, 0.09), v * 0.5, p * 0.4, { f0: 1100, f1: 240, tau: 0.13, sale: 0.02 }); lato = -lato; t += caso(0.17, 0.46) * (1 + 0.5 * u) } ritorno(y, z, R, 0.12, 0.75, 0, { f0: 330, f1: 85, tau: 1, sale: 0.35, dura: 4.1 }) } },
  /** In cresta non c'è niente davanti: il colpo se ne va, e la valle risponde una volta sola, da lontano. */
  cresta: { dura: 3.6, fai(y, z, R) { ritorno(y, z, R, 0.02, 0.5, 0, { f0: 700, f1: 90, tau: 0.4, sale: 0.05, dura: 2.6 }); const l = Math.random() < 0.5 ? -1 : 1; ritorno(y, z, R, caso(1.1, 1.5), 0.55, l * 0.7, { f0: 620, f1: 160, tau: 0.34, sale: 0.09 }); ritorno(y, z, R, caso(1.9, 2.3), 0.28, -l * 0.6, { f0: 420, f1: 130, tau: 0.4, sale: 0.14 }) } },
  /** I tronchi: cento riflessi minuscoli e ravvicinati, poi le chiome cariche di neve si bevono tutto. */
  bosco: { dura: 1.2, fai(y, z, R) { for (let k = 0; k < 46; k++) { const u = Math.random() ** 1.5, t = 0.018 + 0.34 * u; ritorno(y, z, R, t, 0.75 * (1 - u) ** 2 * caso(0.4, 1), caso(-1, 1), { f0: 1900 - 1200 * u, f1: 380, tau: 0.012 + 0.02 * u, sale: 0.002 }) } ritorno(y, z, R, 0.02, 0.5, 0, { f0: 800, f1: 150, tau: 0.15, sale: 0.01 }) } },
  /** Le facciate: schiaffi secchi e chiari che rimbalzano da una parte all'altra della strada. */
  paese: { dura: 2, fai(y, z, R) { const l = Math.random() < 0.5 ? -1 : 1; let t = caso(0.03, 0.05); for (let i = 0; i < 9; i++) { ritorno(y, z, R, t, 1.15 * 0.72 ** i, (i % 2 ? l : -l) * caso(0.5, 0.95), { f0: 4200 * 0.84 ** i, f1: 600, tau: 0.02 + 0.006 * i, sale: 0.0015 }); t += caso(0.035, 0.085) } ritorno(y, z, R, 0.04, 0.55, 0, { f0: 1700, f1: 220, tau: 0.3, sale: 0.02 }) } },
  /** Al chiuso la stanza si riempie subito, è chiara e fitta, e finisce presto. */
  dentro: { dura: 1.1, fai(y, z, R) { for (let k = 0; k < 14; k++) ritorno(y, z, R, 0.003 + 0.05 * Math.random(), caso(0.35, 0.8), caso(-1, 1), { f0: 4600, f1: 1400, tau: 0.008, sale: 0.0008 }); for (const p of [-0.8, 0.8]) ritorno(y, z, R, 0.006, 0.85, p, { f0: 4200, f1: 420, tau: 0.15, sale: 0.004 }) } },
}
function ritorno(y, z, R, t, vol, pan, o) { const b = vuoto(R, Math.min(o.dura ?? o.tau * 6 + o.sale, y.length / R - t)); if (b.length < 8) return; soffio(b, R, { ...o, vol: vol * 1.5, dura: b.length / R }); const a = (pan + 1) * Math.PI / 4, l = Math.cos(a), r = Math.sin(a), da = t * R | 0, rit = Math.abs(pan) * 0.0006 * R | 0, L = pan > 0 ? rit : 0, D = pan > 0 ? 0 : rit; for (let i = 0; i < b.length; i++) { if (da + i + L < y.length) y[da + i + L] += b[i] * l; if (da + i + D < z.length) z[da + i + D] += b[i] * r } }
export function coda(R, posto) { const C = CODE[posto] ?? CODE.conca, y = vuoto(R, C.dura), z = vuoto(R, C.dura); C.fai(y, z, R); let p = 0; for (let i = 0; i < y.length; i++) p = Math.max(p, Math.abs(y[i]), Math.abs(z[i])); const k = 0.8 / p; for (let i = 0; i < y.length; i++) { const f = Math.min(1, (y.length - i) / 800); y[i] *= k * f; z[i] *= k * f } return [y, z] }
