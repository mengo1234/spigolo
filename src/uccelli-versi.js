// I versi di otto uccelli delle Alpi, calcolati campione per campione: gola che vibra, becco che batte, ali che frullano. Nessuna registrazione, nessuna copia.
import { soffio, modi, vuoto, pari } from './armi-sintesi.js'
const TAU = Math.PI * 2, caso = (a, b) => a + (b - a) * Math.random(), vario = (x, k = 0.06) => x * (1 + k * (2 * Math.random() - 1))
export const R_VERSO = 32000
/** Una gola: nota `f(u)` con armoniche pesate da `bocca(hz)`; `rauco` la sporca, `batte` [Hz, quanto] la spezza in colpetti. */
function gola(y, R, { t = 0, dura, f, armoniche = 1, bocca = () => 1, vol = 1, rauco = 0, batte = null, sale = 0.12, cala = 0.3 }) {
  const da = t * R | 0, n = Math.min(y.length - da, dura * R | 0); let p = 0, storto = 0, b = Math.random()
  const pesi = new Float32Array(armoniche + 1)
  for (let i = 0; i < n; i++) {
    const u = i / n, hz = f(u); storto += (Math.random() * 2 - 1 - storto) * 0.02; p += TAU * hz * (1 + rauco * storto * 4) / R
    if (i % 64 === 0) for (let k = 1; k <= armoniche; k++) pesi[k] = hz * k < R * 0.45 ? bocca(hz * k) / Math.sqrt(k) : 0
    let s = 0; for (let k = 1; k <= armoniche; k++) if (pesi[k]) s += pesi[k] * Math.sin(p * k + k * k * 0.7)
    if (batte) { b += batte[0] * (1 + 0.4 * storto) / R; s *= 1 - batte[1] + batte[1] * Math.max(0, Math.sin(TAU * b)) ** 1.5 }
    const e = Math.min(1, u / sale) * Math.min(1, (1 - u) / cala); y[da + i] += s * vol * e * e * (3 - 2 * e) * (1 + rauco * 1.4 * (Math.random() - 0.5))
  }
}
const colle = (...L) => (hz) => L.reduce((a, [c, l, v]) => a + v * Math.exp(-(((hz - c) / l) ** 2)), 0.02)
const ali = (y, R, t, n, passo, vol, hz = 900) => { for (let i = 0; i < n; i++) { soffio(y, R, { t, tau: 0.016, f0: vario(hz, 0.15), f1: hz * 0.4, tipo: 'p', q: 0.7, vol: vol * vario(1, 0.25) * (1 - 0.6 * i / n), sale: 0.006 }); t += passo * vario(1 + 0.5 * i / n, 0.06) } }
const fila = (n, passo, fai) => { let t = 0.01; for (let i = 0; i < n; i++) { fai(t, i, i / Math.max(1, n - 1)); t += passo * vario(1, 0.05) } }

/** specie → tipo → [quanto dura, come si fa]. */
export const VERSI = {
  corvoImperiale: { // profondo e nasale, dal petto; l'allarme è secco e in fila
    richiamo: [1.7, (y, R) => { const f0 = vario(230, 0.08); fila(2 + (Math.random() < 0.4), 0.5, (t) => gola(y, R, { t, dura: vario(0.33, 0.1), f: (u) => f0 * (1 + 0.16 * Math.sin(Math.PI * u) - 0.1 * u), armoniche: 16, bocca: colle([1050, 380, 1], [2100, 500, 0.35]), rauco: 0.5, batte: [72, 0.6], sale: 0.1 })) }],
    allarme: [1.6, (y, R) => { const f0 = vario(270, 0.06); fila(5, 0.24, (t) => gola(y, R, { t, dura: 0.15, f: (u) => f0 * (1.12 - 0.22 * u), armoniche: 14, bocca: colle([1250, 450, 1], [2500, 600, 0.4]), rauco: 0.7, batte: [84, 0.5], sale: 0.06 })) }],
    involo: [1.5, (y, R) => ali(y, R, 0.02, 6, 0.2, 0.8, 620)],
  },
  gipeto: { // un fischio sottile che scende, poi più niente
    richiamo: [1.6, (y, R) => { const f0 = vario(3050, 0.05); gola(y, R, { t: 0.02, dura: 0.75, f: (u) => f0 * (1 + 0.07 * Math.sin(Math.PI * Math.min(1, u * 3)) - 0.24 * u) * (1 + 0.006 * Math.sin(u * 60)), armoniche: 2, bocca: (h) => (h > 4500 ? 0.12 : 1), rauco: 0.05, sale: 0.15, cala: 0.5 }); if (Math.random() < 0.5) gola(y, R, { t: 0.95, dura: 0.5, f: (u) => f0 * 0.95 * (1 - 0.2 * u), vol: 0.6, rauco: 0.05, sale: 0.2, cala: 0.5 }) }],
    allarme: [1.3, (y, R) => fila(4, 0.27, (t) => gola(y, R, { t, dura: 0.19, f: (u) => 3300 * (1 - 0.18 * u), armoniche: 2, bocca: (h) => (h > 4500 ? 0.15 : 1), rauco: 0.08 }))],
    involo: [1.9, (y, R) => ali(y, R, 0.02, 4, 0.42, 1, 380)],
  },
  perniceBianca: { // legno che gratta e rallenta; quando parte, prima il frullo
    richiamo: [1.4, (y, R) => { let t = 0.01, p = 0.034; for (let i = 0; i < 20; i++) { gola(y, R, { t, dura: 0.022, f: (u) => vario(1050, 0.03) * (1 - 0.2 * u), armoniche: 4, bocca: colle([1100, 500, 1], [2700, 700, 0.5]), vol: 0.5 + 0.5 * Math.sin(Math.PI * i / 19), rauco: 0.6 }); t += p; p *= 1.055 } }],
    allarme: [0.9, (y, R) => fila(3, 0.22, (t) => gola(y, R, { t, dura: 0.14, f: (u) => 980 * (1.1 - 0.25 * u), armoniche: 6, bocca: colle([1100, 500, 1], [2700, 700, 0.5]), rauco: 0.6, batte: [38, 0.95] }))],
    involo: [2, (y, R) => { ali(y, R, 0.01, 20, 0.052, 0.75, 1150); let t = 0.16, p = 0.03; for (let i = 0; i < 24; i++) { gola(y, R, { t, dura: 0.02, f: () => 1120, armoniche: 4, bocca: colle([1150, 500, 1], [2800, 700, 0.5]), vol: 0.75 * (1 - i / 30), rauco: 0.6 }); t += p; p *= 1.05 } }],
  },
  cinciaCiuffo: { // due punture sottili e il trillo che gorgoglia
    richiamo: [0.9, (y, R) => { fila(2, 0.085, (t) => gola(y, R, { t, dura: 0.05, f: (u) => 7600 * (1 - 0.06 * u), vol: 0.45 })); const n = 8 + 4 * Math.random() | 0; for (let i = 0; i < n; i++) gola(y, R, { t: 0.22 + i * 0.043, dura: 0.034, f: (u) => vario(5200, 0.02) * (1 - 0.36 * u), vol: 0.75 + 0.25 * Math.sin(Math.PI * i / n), sale: 0.15 }) }],
    allarme: [0.9, (y, R) => fila(5, 0.11, (t) => gola(y, R, { t, dura: 0.055, f: (u) => 7900 * (1 - 0.1 * u), vol: 0.8 }))],
    involo: [0.6, (y, R) => ali(y, R, 0.01, 9, 0.034, 0.35, 2600)],
  },
  galloForcello: { // il soffio dell'arena, e il rugolio che ribolle lontano
    richiamo: [3.4, (y, R) => { const f0 = vario(430, 0.04); let t = 0.02; for (let g = 0; g < 3; g++) for (const [k, d, v] of [[1, 0.13, 0.7], [1.22, 0.1, 1], [1.05, 0.1, 0.8], [1.3, 0.12, 1], [0.92, 0.2, 0.75], [1.1, 0.12, 0.7]]) { gola(y, R, { t, dura: d * 1.15, f: (u) => f0 * k * (1 + 0.09 * Math.sin(Math.PI * u)), armoniche: 3, bocca: colle([480, 260, 1], [1000, 300, 0.2]), vol: v, batte: [24, 0.55], sale: 0.2 }); t += d * 1.28 } }],
    allarme: [1.2, (y, R) => { soffio(y, R, { t: 0.01, tau: 0.05, f0: 2600, f1: 3800, tipo: 'p', q: 1.1, vol: 0.9, sale: 0.02 }); soffio(y, R, { t: 0.2, tau: 9, dura: 0.75, f0: 3300, f1: 1900, tipo: 'p', q: 1.2, vol: 0.9, sale: 0.05, forma: (u) => (1 - u) ** 1.2 }) }],
    involo: [1.6, (y, R) => ali(y, R, 0.01, 15, 0.075, 1, 700)],
  },
  picchioNero: { // in volo una fila di «cri»; sul tronco il rullo più lungo e pesante di tutti
    richiamo: [2, (y, R) => fila(9, 0.19, (t) => gola(y, R, { t, dura: 0.115, f: (u) => 1950 * (1 + 0.12 * Math.sin(Math.PI * u)), armoniche: 3, bocca: colle([2100, 700, 1], [4100, 700, 0.3]), rauco: 0.25, batte: [46, 0.85] }))],
    allarme: [1.1, (y, R) => { const f0 = vario(2350, 0.04); gola(y, R, { t: 0.02, dura: 0.85, f: (u) => f0 * (1 + 0.1 * Math.sin(Math.PI * Math.min(1, u * 2.2)) - 0.16 * u), armoniche: 3, bocca: colle([2300, 700, 1], [4600, 700, 0.35]), rauco: 0.12, sale: 0.1, cala: 0.35 }) }],
    tamburo: [2.7, (y, R) => { const secco = vario(1, 0.12), n = 32 + 10 * Math.random() | 0; let t = 0.01; for (let i = 0; i < n; i++) { const v = Math.min(1, 0.55 + i / 8) * (1 - 0.5 * i / n); modi(y, R, [[410 * secco, 0.02, 1], [760 * secco, 0.014, 0.7], [1420 * secco, 0.008, 0.45]], { t, vol: v * vario(1, 0.08), k: 0.012 }); soffio(y, R, { t, tau: 0.0014, f0: 3200, tipo: 'p', q: 0.8, vol: v * 0.8 }); t += 0.061 * (1 - 0.22 * i / n) } }],
    involo: [1.1, (y, R) => ali(y, R, 0.01, 7, 0.11, 0.6, 850)],
  },
  nocciolaia: { // carta vetrata
    richiamo: [1.2, (y, R) => fila(2 + (Math.random() < 0.5), 0.36, (t) => gola(y, R, { t, dura: vario(0.25, 0.12), f: (u) => 560 * (1.05 - 0.12 * u), armoniche: 11, bocca: colle([2100, 700, 1], [3600, 800, 0.7]), rauco: 1, batte: [95, 0.85], sale: 0.08, cala: 0.2 }))],
    allarme: [1.6, (y, R) => fila(5, 0.27, (t) => gola(y, R, { t, dura: 0.21, f: (u) => 620 * (1.06 - 0.14 * u), armoniche: 11, bocca: colle([2400, 800, 1], [3900, 800, 0.8]), rauco: 1.1, batte: [104, 0.9], sale: 0.05, cala: 0.15 }))],
    involo: [0.8, (y, R) => ali(y, R, 0.01, 7, 0.085, 0.5, 1100)],
  },
  civettaCapogrosso: { // «pu-pu-pu»: morbida, sale un poco e si ferma di colpo
    richiamo: [2.1, (y, R) => { const f0 = vario(820, 0.05), n = 7 + 3 * Math.random() | 0; for (let i = 0; i < n; i++) gola(y, R, { t: 0.02 + i * 0.2, dura: 0.125, f: (u) => f0 * (1 + 0.02 * i / n + 0.03 * Math.sin(Math.PI * u)), armoniche: 2, bocca: (h) => (h > 1200 ? 0.07 : 1), vol: 0.35 + 0.65 * Math.min(1, i / 4), sale: 0.3, cala: 0.45 }) }],
    allarme: [0.7, (y, R) => { gola(y, R, { t: 0.02, dura: 0.17, f: (u) => 1500 + 900 * Math.sin(Math.PI * u), armoniche: 4, bocca: colle([2100, 700, 1], [4200, 800, 0.3]), rauco: 0.4, sale: 0.15 }); modi(y, R, [[2600, 0.004, 1], [4100, 0.003, 0.6]], { t: 0.36, vol: 0.5 }) }],
    involo: null, // la civetta parte senza rumore: è fatta così
  },
}
/** Quanto si sente lontano, in metri, e quanto forte da vicino. */
export const PORTATA = { corvoImperiale: [420, 0.3], gipeto: [340, 0.1], perniceBianca: [170, 0.22], cinciaCiuffo: [55, 0.09], galloForcello: [330, 0.18], picchioNero: [420, 0.24], nocciolaia: [240, 0.2], civettaCapogrosso: [420, 0.15] }
export const cuociVerso = (R, specie, tipo) => { const V = VERSI[specie]?.[tipo]; if (!V) return null; const y = vuoto(R, V[0]); V[1](y, R); return pari(y, 0.85) }
