// Come si muove chi parla, ascolta o aspetta in un dialogo. Solo numeri: niente three.js, così le prove lo misurano da solo.
// Il corpo è fatto di canali (braccia, polsi, dita, busto, testa, peso). Ogni canale sa dove sta, quanto va veloce e quanto accelera, e ogni movimento nuovo
// parte da lì: un gesto si può interrompere in qualunque istante senza scatti. Il braccio parte per primo, poi avambraccio, polso e dita.
// I gesti nascono dalle parole (gesti-parola.js) e arrivano sull'accento; chi ascolta risponde; chi aspetta non è mai fermo e mai uguale a chi gli sta accanto.
import { PERSONE, PASSANTI } from './personaggi.js'
import { spartito, punto, manca, dopo, leggi, seme as semina } from './gesti-parola.js'

const lim = (x, a, b) => Math.min(b, Math.max(a, x)), liscio = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
// ───────── I canali
const LATO = ['a1', 'a2', 'f1', 'f2', 'giro', 'polso', 'chiuse', 'pollice', 'indice', 'sparse'], CORPO = ['busto', 'spalle', 'peso', 'piega', 'avanti', 'su', 'no', 'piegata', 'alza', 'arco', 'guardaX', 'guardaY', 'passoS', 'passoD', 'rotta', 'scia']
export const CANALE = {}; for (const l of ['D', 'S']) for (const n of LATO) CANALE[n + l] = Object.keys(CANALE).length; for (const n of CORPO) CANALE[n] = Object.keys(CANALE).length
const I = CANALE, N = Object.keys(I).length
/** In che ordine parte e arriva ogni pezzo del braccio, in secondi: la spalla guida, le dita chiudono. */
const RITARDO = { a1: 0, a2: 0, f1: 0.045, f2: 0.045, giro: 0.075, polso: 0.09, chiuse: 0.12, pollice: 0.12, indice: 0.105, sparse: 0.13 }

export class Canali {
  constructor(n = N) { this.n = n; for (const k of ['p', 'v', 'a', 't', 'T', 'x']) this[k] = new Float64Array(n); this.c = Array.from({ length: n }, () => new Float64Array(6)); this.modo = new Uint8Array(n); this.w = new Float64Array(n); this.fila = []; this.ora = 0 }
  mette(i, x) { this.p[i] = this.x[i] = x; this.v[i] = this.a[i] = 0; this.modo[i] = 0 }
  /** Va da dove sta (con la sua velocità e la sua accelerazione) a x in T secondi, e lì si ferma. */
  parte(i, x, T) {
    const c = this.c[i], p = this.p[i], v = this.v[i], a = this.a[i], T2 = T * T, d = x - p
    c[0] = p; c[1] = v; c[2] = a / 2; c[3] = (20 * d - 12 * v * T - 3 * a * T2) / (2 * T2 * T); c[4] = (-30 * d + 16 * v * T + 3 * a * T2) / (2 * T2 * T2); c[5] = (12 * d - 6 * v * T - a * T2) / (2 * T2 * T2 * T)
    this.x[i] = x; this.t[i] = 0; this.T[i] = T; this.modo[i] = 1
  }
  /** Lo stesso, fra `fra` secondi. */
  dopo(i, x, T, fra = 0) { T = Math.max(0.12, T); if (fra <= 1e-6) return this.parte(i, x, T); const e = { t: this.ora + fra, i, x, T }; let k = this.fila.length; while (k && this.fila[k - 1].t > e.t) k--; this.fila.splice(k, 0, e) }
  /** Dimentica quello che il canale doveva fare: sta per arrivare altro. */
  sgombra(i) { this.fila = this.fila.filter((e) => e.i !== i) }
  /** Insegue un punto che si muove: tre poli uguali, quindi anche l'accelerazione resta continua. Il ritardo è 3/w. */
  segue(i, x, w) { if (this.modo[i] !== 2) this.sgombra(i); this.modo[i] = 2; this.x[i] = x; this.w[i] = w }
  muovi(dt) {
    const { p, v, a, t, T, x, w, c, modo } = this
    for (let i = 0; i < this.n; i++) {
      if (modo[i] === 1) { t[i] += dt; if (t[i] >= T[i]) { p[i] = x[i]; v[i] = a[i] = 0; modo[i] = 0; continue } const q = c[i], s = t[i]; p[i] = q[0] + s * (q[1] + s * (q[2] + s * (q[3] + s * (q[4] + s * q[5])))); v[i] = q[1] + s * (2 * q[2] + s * (3 * q[3] + s * (4 * q[4] + s * 5 * q[5]))); a[i] = 2 * q[2] + s * (6 * q[3] + s * (12 * q[4] + s * 20 * q[5])) }
      else if (modo[i] === 2) { const W = w[i], y = p[i] - x[i], c1 = v[i] + W * y, c2 = (a[i] + 2 * W * v[i] + W * W * y) / 2, E = Math.exp(-W * dt), Q = y + dt * (c1 + dt * c2), Q1 = c1 + 2 * c2 * dt; p[i] = x[i] + Q * E; v[i] = (Q1 - W * Q) * E; a[i] = (2 * c2 - 2 * W * Q1 + W * W * Q) * E }
    }
    this.ora += dt
  }
  /** Avanza di dt fermandosi agli istanti esatti in cui qualcosa parte: a 30 o a 120 quadri viene lo stesso movimento. */
  passo(dt) { const fine = this.ora + dt; while (this.fila.length && this.fila[0].t <= fine) { const e = this.fila.shift(); if (e.t > this.ora) this.muovi(e.t - this.ora); this.parte(e.i, e.x, e.T) } if (fine > this.ora) this.muovi(fine - this.ora); this.ora = fine }
}

// ───────── Le direzioni delle braccia come due angoli attorno a un verso comodo: si sommano, si scalano, e a metà strada il braccio non sparisce mai
const uni = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l) }, croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punti = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const base = (k, x) => { k = uni(k); const d = punti(x, k), u = uni(x.map((q, i) => q - k[i] * d)); return [k, u, croce(k, u)] }
const SOPRA = base([0.3, -0.9, 0.3], [1, 0, 0]), SOTTO = base([0, 0, 1], [1, 0, 0]) // sotto: u = fuori, w = su
const angoli = (d, [k, u, w]) => { d = uni(d); const c = lim(punti(d, k), -1, 1), t = Math.acos(c), s = Math.sin(t), f = s < 1e-6 ? 1 : t / s; return [punti(d, u) * f, punti(d, w) * f] }
const verso = (a, b, [k, u, w], o) => { const t = Math.hypot(a, b), s = t < 1e-6 ? 1 : Math.sin(t) / t, c = Math.cos(t); for (let i = 0; i < 3; i++) o[i] = k[i] * c + (u[i] * a + w[i] * b) * s; return o }

// ───────── Le mani: [chiuse, pollice, indice, sparse]. giro del palmo attorno all'avambraccio: 0 verso l'interno, 90 in su, −90 in giù; polso: gradi all'indietro
export const DITA = { molle: [0.3, 0.2, 0.26, 0], larga: [0.18, 0.1, 0.12, 3], aperta: [0.08, 0.05, 0.05, 6], pugno: [0.92, 0.7, 0.92, 0], punta: [0.86, 0.75, 0, 0], pizzico: [0.5, 0.8, 0.52, 1], presa: [0.62, 0.5, 0.62, 0], socchiusa: [0.42, 0.3, 0.36, 0] }
const mano = (sopra, sotto, giro = 0, polso = 0, dita = 'molle') => [...angoli(sopra, SOPRA), ...angoli(sotto, SOTTO), giro, polso, ...DITA[dita]]
export const FORME = { // le forme del braccio, dal lato di chi le fa
  giu: mano([0.24, -0.96, 0.06], [0.04, -0.9, 0.42], 0, 0), giuMorbida: mano([0.26, -0.95, 0.1], [-0.05, -0.8, 0.6], 8, 4, 'socchiusa'), giuDritta: mano([0.25, -0.965, -0.02], [0.07, -0.96, 0.26], -8, 0),
  fianco: mano([0.74, -0.64, -0.2], [-0.46, -0.76, 0.46], -30, 10, 'pugno'), davanti: mano([0.23, -0.94, 0.2], [-0.5, -0.42, 0.76], 12, 0, 'socchiusa'), sopraMano: mano([0.23, -0.93, 0.25], [-0.46, -0.3, 0.83], -30, 0, 'socchiusa'),
  braccioSu: mano([-0.08, -0.84, 0.53], [-0.94, 0.12, 0.30], 15, -65, 'socchiusa'), braccioGiu: mano([0.05, -0.94, 0.33], [-0.93, 0.26, 0.27], 0, -45, 'aperta'), // conserte, per chi non ha una scheda
  dietro: mano([0.25, -0.89, -0.37], [-0.51, -0.82, -0.26], 60, 0, 'socchiusa'),
  mezza: mano([0.27, -0.92, 0.26], [0.02, -0.3, 0.95], 18, 4), mezzaSu: mano([0.28, -0.88, 0.34], [0, 0.02, 1], 20, 4),
  // i colpi
  aperta0: mano([0.3, -0.86, 0.38], [0.06, 0.42, 0.9], 30, 4), aperta1: mano([0.3, -0.88, 0.36], [0.14, 0.08, 0.98], 55, 10, 'larga'), pizzico0: mano([0.3, -0.82, 0.46], [0.04, 0.52, 0.85], 5, 0, 'pizzico'), pizzico1: mano([0.3, -0.84, 0.44], [0.04, 0.2, 0.97], 5, -4, 'pizzico'),
  due0: mano([0.3, -0.85, 0.42], [0, 0.38, 0.92], 5, 0, 'larga'), due1: mano([0.3, -0.87, 0.38], [0.05, 0.08, 0.99], 12, 6, 'larga'), taglio0: mano([0.3, -0.87, 0.36], [0.16, 0.24, 0.95], 0), taglio1: mano([0.29, -0.9, 0.32], [0.12, -0.12, 0.98], -10, 0, 'larga'), fuori1: mano([0.4, -0.84, 0.32], [0.5, 0.16, 0.85], 70, 10, 'larga'),
  qui0: mano([0.28, -0.84, 0.42], [0.06, 0.2, 0.97], -20), qui1: mano([0.28, -0.86, 0.42], [0.08, -0.34, 0.93], -60, 0, 'punta'), quiPiatta: mano([0.28, -0.86, 0.42], [0.1, -0.26, 0.95], -75, 12, 'larga'), la0: mano([0.4, -0.7, 0.55], [0.15, 0.3, 0.93], -20), la1: mano([0.6, -0.4, 0.66], [0.56, 0.2, 0.8], -30, 4, 'larga'), laPunta: mano([0.56, -0.36, 0.72], [0.48, 0.16, 0.86], -55, 0, 'punta'),
  grande0: mano([0.3, -0.83, 0.45], [-0.12, 0.22, 0.96], 20), grande1: mano([0.56, -0.74, 0.34], [0.72, 0.24, 0.65], 55, 10, 'larga'), piccolo: mano([0.3, -0.74, 0.56], [-0.22, 0.5, 0.84], 0, 0, 'pizzico'), conta: mano([0.3, -0.74, 0.56], [0.04, 0.84, 0.54], -25, 0, 'punta'), poi0: mano([0.3, -0.84, 0.42], [-0.26, 0.22, 0.94], 10), poi1: mano([0.34, -0.84, 0.4], [0.38, 0.16, 0.91], 45, 6, 'larga'),
  nega0: mano([0.3, -0.82, 0.46], [-0.34, 0.12, 0.93], -70, 0, 'larga'), nega1: mano([0.44, -0.82, 0.34], [0.6, -0.06, 0.8], -80, 8, 'larga'), dubbio: mano([0.44, -0.86, 0.2], [0.6, 0.14, 0.79], 88, 20, 'aperta'), domanda: mano([0.33, -0.86, 0.36], [0.3, 0.12, 0.95], 82, 12, 'larga'),
  alt: mano([0.3, -0.62, 0.7], [0.08, 0.54, 0.84], -88, 48, 'aperta'), calma0: mano([0.3, -0.76, 0.56], [0.12, 0.2, 0.97], -88, 34, 'aperta'), calma1: mano([0.3, -0.8, 0.5], [0.12, -0.08, 0.99], -88, 40, 'aperta'), petto: mano([0.34, -0.88, 0.34], [-0.70, 0.40, 0.60], 0, -16, 'larga'), tu: mano([0.29, -0.72, 0.62], [0, 0.1, 0.99], 74, 8, 'aperta'),
  saluto: mano([0.62, -0.1, 0.46], [0.12, 0.96, 0.24], -84, 6, 'aperta'), salutone: mano([0.72, 0.3, 0.35], [0.05, 0.98, 0.14], -88, 6, 'aperta'), pugno0: mano([0.32, -0.7, 0.6], [0.04, 0.72, 0.69], 5, 0, 'pugno'), pugno1: mano([0.32, -0.62, 0.7], [0.02, 0.36, 0.93], 0, 0, 'pugno'), pensa: mano([0.46, -0.62, 0.6], [-0.04, 0.88, 0.46], 5, 0, 'larga'),
  dito0: mano([0.46, -0.76, 0.46], [0.06, 0.36, 0.93], -20, 0, 'punta'), dito1: mano([0.4, -0.66, 0.64], [-0.02, 0.06, 1], -55, 0, 'punta'), ditoSu: mano([0.56, -0.72, 0.4], [0.2, 0.86, 0.46], -70, 0, 'punta'), testa: mano([0.8, 0.26, 0.4], [-0.84, 0.52, -0.12], -40, 0, 'larga'), nuca: mano([0.8, 0.22, 0.36], [-0.8, 0.56, -0.2], -40, 0, 'socchiusa'),
  freddo: mano([0.16, -0.9, 0.42], [-0.82, 0.3, 0.48], 0, 0, 'pugno'), fiato: mano([0.22, -0.52, 0.8], [-0.46, 0.86, 0.02], 0, 0, 'socchiusa'), batte: mano([0.24, -0.74, 0.62], [-0.56, 0.4, 0.73], 5, 6, 'aperta'), abbraccio0: mano([0.9, -0.15, 0.4], [0.5, 0.35, 0.8], 10, 0, 'aperta'), abbraccio1: mano([0.85, -0.3, 0.42], [0.22, 0.28, 0.93], 0, 0, 'aperta'),
  orologio: mano([0.3, -0.55, 0.72], [-0.82, 0.18, 0.54], -80, 0), riso: mano([0.3, -0.85, 0.4], [-0.7, 0.0, 0.7], 0, 0, 'larga'), guanto: mano([0.24, -0.86, 0.42], [-0.52, 0.12, 0.84], 0, 0, 'socchiusa'), guantoTira: mano([0.27, -0.86, 0.4], [-0.38, 0.02, 0.92], -20, 0, 'pizzico'), colletto: mano([0.38, -0.8, 0.44], [-0.66, 0.74, 0.12], 0, 0, 'pizzico'), aiuto: mano([0.55, 0.75, 0.1], [0, 0.99, 0.1], -88, 6, 'aperta'),
}
// ───────── Dove stanno le mani a riposo: [braccio che domina, l'altro], e che cosa fa il corpo
const F = FORME
export const RIPOSI = { giu: ['giu', 'giu'], morbide: ['giuMorbida', 'giu'], dritto: ['giuDritta', 'giuDritta'], fianco: ['fianco', 'giu', { spalle: 3, peso: 0.6 }], fianchi: ['fianco', 'fianco', { busto: -1 }], conserte: ['braccioSu', 'braccioGiu', { busto: -1.5 }], davanti: ['sopraMano', 'davanti'], dietro: ['dietro', 'dietro', { busto: -2 }] }

// ───────── I gesti di chi parla: dal senso della parola a una forma. due: tutte e due le mani; prepara → colpo; il corpo aiuta un poco
export const COLPI = { batti: [{ p: 'aperta0', c: 'aperta1' }, { p: 'pizzico0', c: 'pizzico1' }, { p: 'due0', c: 'due1', due: 1 }, { p: 'taglio0', c: 'taglio1' }, { p: 'poi0', c: 'fuori1' }], qui: [{ p: 'qui0', c: 'qui1', k: { su: -5 } }, { p: 'qui0', c: 'quiPiatta', k: { busto: 3 } }], la: [{ p: 'la0', c: 'la1', k: { spalle: -7, no: 10 } }, { p: 'la0', c: 'laPunta', k: { spalle: -8, no: 14 } }],
  grande: [{ p: 'grande0', c: 'grande1', due: 1, k: { busto: -2, su: 3 } }], piccolo: [{ p: 'pizzico0', c: 'piccolo', k: { piegata: 4, busto: 2 } }], conta: [{ p: 'pizzico0', c: 'conta' }], poi: [{ p: 'poi0', c: 'poi1', k: { no: -4 } }], nega: [{ p: 'nega0', c: 'nega1', scuote: 1 }, { p: 'nega0', c: 'nega1', due: 1, scuote: 1 }, { scuote: 1.2 }], dubbio: [{ p: 'mezzaSu', c: 'dubbio', due: 1, k: { alza: 1, piegata: 7, arco: 0.4 } }, { p: 'mezzaSu', c: 'dubbio', k: { alza: 0.6, piegata: -6, arco: 0.35 } }],
  domanda: [{ p: 'mezzaSu', c: 'domanda', k: { piegata: 5, busto: 3, arco: 0.45 } }, { p: 'mezzaSu', c: 'domanda', due: 1, k: { busto: 4, arco: 0.4 } }, { k: { piegata: -7, busto: 3, arco: 0.5 } }], alt: [{ p: 'qui0', c: 'alt', k: { busto: 3, su: -2 } }], io: [{ p: 'mezzaSu', c: 'petto', k: { su: -3 } }], tu: [{ p: 'aperta0', c: 'tu', k: { busto: 4 } }], saluto: [{ p: 'mezzaSu', c: 'saluto', onda: 'saluta', k: { su: 3 } }], grazie: [{ p: 'mezzaSu', c: 'petto', annuisce: 1, k: { busto: 6 } }],
  forza: [{ p: 'pugno0', c: 'pugno1', k: { busto: 4, su: -3 } }, { p: 'aperta0', c: 'due1', due: 1, k: { busto: 4 } }], pensa: [{ p: 'aperta0', c: 'pensa', k: { piegata: 5 } }, { p: 'pizzico0', c: 'pizzico1' }], calma: [{ p: 'calma0', c: 'calma1', due: 1, k: { busto: 3 } }, { p: 'calma0', c: 'calma1', k: { busto: 2 } }], accusa: [{ p: 'dito0', c: 'dito1', k: { busto: 8, su: -3 } }], mostra: [{ p: 'poi0', c: 'la1', k: { spalle: -6, no: 8 } }, { p: 'aperta0', c: 'fuori1', k: { spalle: -4 } }] }
/** Certi nomi del copione vogliono dire «parla così»: gli accenti restano quelli della voce, la mano prende quelle forme. */
const MODI = { parla: null, spiega: ['batti2', 'poi', 'grande', 'batti1'], mostra: ['mostra', 'tu', 'poi'], calma: ['calma', 'calma', 'alt'], accusa: ['accusa'], pugno: ['forza'] }

const C = COLPI
/** Le braccia conserte di questa persona. Sopra la mano avvolge il braccio opposto; sotto s'infila aperta fra il petto e il braccio, alle donne lì non c'è posto e si posa anche lei. Chi ha petto grosso o piumino le tiene più avanti, se no l'avambraccio sparisce nella giacca. */
function conserte(id) {
  const chi = PERSONE[id] ?? PASSANTI.find((p) => p.id === id) ?? {}, v = chi.veste ?? {}, g = 0.22 * Math.max(0, v.robusto ?? 0) + (v.sopra === 'piumino' ? 0.12 : 0), d = !!chi.donna
  return { braccioSu: mano([-0.08, -0.84, 0.53 + g], [-0.94, 0.12, 0.30], 15, -65, 'socchiusa'), braccioGiu: d ? mano([0.03, -0.92, 0.38 + g], [-0.90, 0.28, 0.34], 15, -60, 'aperta') : mano([0.05, -0.92, 0.42 + g], [-0.93, 0.26, 0.24], 0, -45, 'aperta') }
}
// ───────── Il carattere: energia (quanti gesti), ampio, svelto, mano (0 mancino, 1 destro), riposi e vezzi preferiti, quanto annuisce, quanto ha freddo, il portamento
const COMUNE = { corpo: 1.25, energia: 0.5, ampio: 0.92, svelto: 1, mano: 0.8, riposi: ['giu', 'morbide', 'fianco', 'davanti'], vezzi: ['peso', 'guarda', 'guanto', 'spalle', 'sospira', 'colletto'], cenni: 0.55, freddo: 0.35, fermo: 0.5, busto: 1, su: 0, piegata: 0 }
export const INDOLI = {
  toni: { energia: 0.42, ampio: 0.85, svelto: 0.84, riposi: ['dritto', 'morbide', 'conserte', 'fianco'], vezzi: ['peso', 'guarda', 'monti', 'guanto', 'sospira'], cenni: 0.6, freddo: 0.05, fermo: 0.75, busto: 1 }, // una vita a insegnare: poche mosse, precise
  greta: { energia: 0.62, ampio: 0.9, svelto: 1, riposi: ['davanti', 'fianchi', 'conserte', 'morbide'], vezzi: ['peso', 'guarda', 'sfrega', 'spalle', 'annuisce'], cenni: 0.75, freddo: 0.2, busto: 1.5 },
  volpe: { energia: 0.7, ampio: 1.08, svelto: 0.95, mano: 0.35, riposi: ['fianco', 'fianchi', 'dietro', 'morbide'], vezzi: ['guarda', 'colletto', 'guanto', 'spalle', 'orologio'], cenni: 0.3, freddo: 0.05, busto: -2, su: 4 },
  sepp: { energia: 0.38, ampio: 1.0, svelto: 0.78, riposi: ['giu', 'conserte', 'fianchi'], vezzi: ['peso', 'guarda', 'monti', 'nuca'], cenni: 0.45, freddo: 0, fermo: 0.8, busto: 1.5 },
  cardamone: { energia: 0.6, ampio: 0.95, svelto: 0.98, riposi: ['dietro', 'dritto', 'conserte'], vezzi: ['colletto', 'orologio', 'guarda', 'spalle', 'freddo'], cenni: 0.4, freddo: 0.75, busto: -1.5, su: 2 },
  milo: { energia: 0.9, ampio: 1.1, svelto: 1.2, mano: 0.4, riposi: ['morbide', 'giu', 'fianco'], vezzi: ['peso', 'molleggia', 'guarda', 'guanto', 'nuca'], cenni: 0.85, freddo: 0.2, fermo: 0.15, busto: 1.5 },
  fumagalli: { /* l'unico curvo, per carattere */ energia: 0.72, ampio: 0.78, svelto: 1.12, riposi: ['davanti', 'morbide', 'giu'], vezzi: ['guanto', 'orologio', 'sfrega', 'freddo', 'colletto', 'peso'], cenni: 0.8, freddo: 0.8, fermo: 0.25, busto: 5, su: -3 },
  rudi: { energia: 0.55, ampio: 0.95, svelto: 1.02, riposi: ['conserte', 'fianco', 'dietro'], vezzi: ['guarda', 'spalle', 'orologio', 'peso'], cenni: 0.3, freddo: 0.1, busto: 0, su: 2 },
  // Bombardino: occupa spazio, si pianta largo, petto in fuori e mento alto; ma nel conflitto si asciuga (vedi umore), non è una macchietta
  bomba: { energia: 0.74, ampio: 1.14, svelto: 0.94, riposi: ['fianchi', 'morbide', 'fianco', 'conserte'], vezzi: ['spalle', 'colletto', 'guarda', 'peso', 'guanto'], cenni: 0.35, freddo: 0.15, fermo: 0.4, busto: -2.5, su: 3, piegata: 1.5 },
  ilse: { energia: 0.45, ampio: 0.82, svelto: 0.92, riposi: ['conserte', 'davanti', 'dritto'], vezzi: ['guarda', 'peso', 'monti', 'guanto'], cenni: 0.4, freddo: 0.1, fermo: 0.7, busto: 0 },
  thea: { energia: 0.6, ampio: 0.9, svelto: 1.06, riposi: ['morbide', 'fianco', 'davanti'], vezzi: ['peso', 'guarda', 'guanto', 'spalle'], cenni: 0.6, freddo: 0.2 },
  kassian: { energia: 0.34, ampio: 0.8, svelto: 0.86, riposi: ['dietro', 'dritto', 'davanti'], vezzi: ['orologio', 'guanto', 'guarda'], cenni: 0.2, freddo: 0.05, fermo: 0.9, busto: -1, su: 2 },
  loris: { energia: 0.7, ampio: 1, svelto: 1.1, riposi: ['morbide', 'giu', 'fianco'], vezzi: ['nuca', 'peso', 'guanto', 'molleggia'], cenni: 0.7, freddo: 0.3, fermo: 0.3, busto: 2 },
}
/** Chi non ha una scheda ne riceve una dal suo nome: sempre la stessa, mai quella di un altro. */
export function indole(id) {
  if (INDOLI[id]) return { ...COMUNE, ...INDOLI[id] }
  const s = semina(String(id)), q = (k) => { const x = Math.sin((s * 97 + k) * 127.1) * 43758.5453; return x - Math.floor(x) }, gira = (L, k) => { const n = Math.floor(q(k) * L.length); return [...L.slice(n), ...L.slice(0, n)] }
  return { ...COMUNE, energia: 0.35 + 0.45 * q(1), ampio: 0.8 + 0.28 * q(2), svelto: 0.86 + 0.3 * q(3), mano: q(4) < 0.2 ? 0.25 : 0.8, riposi: gira(['giu', 'conserte', 'morbide', 'fianco', 'davanti', 'fianchi'], 5).slice(0, 4), vezzi: gira(['peso', 'guarda', 'guanto', 'spalle', 'sospira', 'colletto', 'sfrega', 'orologio', 'nuca', 'molleggia', 'monti'], 6).slice(0, 7), cenni: 0.35 + 0.45 * q(7), freddo: 0.6 * q(8), fermo: 0.25 + 0.5 * q(9), busto: 2 * q(10) }
}

const CALMA = { busto: 105, piega: 105, spalle: 130, su: 170, no: 190, piegata: 130 }
const FISICI = new Set(['lancio', 'spinta', 'raccoglie', 'getta', 'beve', 'cartina', 'filma']) // gesti che toccano le cose: la traccia la dà il copione (attori.js), qui la si insegue morbida
const FERMO = { x: 0, z: 0, sorriso: 0, rabbia: 0, triste: 0, stupore: 0 }

export class Gesti {
  constructor(id, sorte = 0) {
    this.id = id; this.io = indole(id); this.mie = conserte(id); this.stretto = { D: 0, S: 0 }; this.K = new Canali(); this.sorti = [0, 1, 2].map((k) => (semina(id + ':' + k) * 4294967296) ^ Math.floor(sorte * 7919)); this.quale = 0; this.t = 0; this.tipo = ''; this.fresco = 9; this.memoria = []; this.manoMia = this.io.mano > 0.5 ? 'D' : 'S'
    this.detto = this.gesto = this.riga = null; this.colpi = []; this.cenni = []; this.occupato = 0; this.onde = {}; this.riposo = this.io.riposi[0]; this.latoRiposo = this.manoMia; this.versoPeso = this.a() < 0.5 ? -1 : 1; this.prossimo = 1.2 + 4 * this.a(); this.prossimoPeso = 2 + 6 * this.a(); this.cambioRiposo = 7 + 14 * this.a(); this.sguardo = { x: 0, y: 0, fine: 0.5 + this.a() * 2, via: false }; this.altrove = null
    this.fiato = this.a() * 6.28; this.fase = this.a() * 60; this.quiete = 0; this.out = { sopraD: [0, 0, 0], sottoD: [0, 0, 0], sopraS: [0, 0, 0], sottoS: [0, 0, 0], mani: { D: {}, S: {} } }
    const r = RIPOSI[this.riposo]; this.forma('D', this.braccio(r[this.latoRiposo === 'D' ? 0 : 1]), 0); this.forma('S', this.braccio(r[this.latoRiposo === 'S' ? 0 : 1]), 0); for (const n of ['busto', 'su', 'piegata']) this.K.mette(I[n], this.io[n]); this.K.mette(I.piega, 8)
  }
  /** Il prossimo numero a caso di questa persona: la stessa storia dà gli stessi gesti, a qualunque numero di quadri.
   *  Parlare, guardare e aspettare pescano da tre mazzi diversi: se uno sguardo cade un quadro prima, le mani non cambiano idea. */
  a() { const s = this.sorti[this.quale] = (this.sorti[this.quale] + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  fra(a, b) { return a + (b - a) * this.a() }

  // ───────── muovere
  va(n, x, T, fra = 0) { const i = I[n], calma = CALMA[n]; if (calma) T = Math.max(T, Math.sqrt(Math.abs(x - this.K.p[i]) / calma)); // tanta strada vuole più tempo: un busto piegato non si raddrizza di colpo
    if (fra <= 0) this.K.sgombra(i); this.K.dopo(i, x, T, Math.max(0, fra)) }
  /** Un braccio verso una forma. arrivo: fra quanto deve essere lì la mano; con T 0 ci va di colpo (solo alla nascita). ampio: quanto si allontana dal riposo. */
  forma(l, f, T, { fra = 0, ampio = 1, da = F.mezza, tieni = false, alto = 0, parte = 1 } = {}) {
    for (let k = 0; k < LATO.length; k++) {
      const n = LATO[k], i = I[n + l]; let x = k < 4 ? da[k] + (f[k] - da[k]) * ampio + (k === 3 ? alto : k === 1 ? alto * 0.35 : 0) : f[k]; if (parte < 1) x = this.K.p[i] + (x - this.K.p[i]) * parte
      if (!T) { this.K.mette(i, x); continue }
      if (!tieni) this.K.sgombra(i); const r = RITARDO[n]; this.K.dopo(i, x, Math.max(0.16, T * (k < 2 ? 0.94 : 1) - r * 0.45), fra + r)
    }
  }
  /** La forma con questo nome, com'è per questa persona. */
  braccio(n) { return this.mie[n] ?? F[n] }
  libera(l) { return !(this.occupate?.[l]) }
  /** Quanto ci vuole a portare il braccio lì senza strappi: più è lontano, più ci mette. */
  quanto(l, f, svelto = 1) { let d = 0; for (const k of [0, 1, 2, 3]) d = Math.max(d, Math.abs(this.K.p[I[LATO[k] + l]] - f[k])); return lim((0.3 + 0.22 * d) / (this.io.svelto * svelto), 0.28, 1.1) }
  posa(T = 0, fra = 0) { // torna al riposo di adesso
    const r = RIPOSI[this.riposo]; for (const l of ['D', 'S']) if (this.libera(l)) { const f = this.braccio(r[l === this.latoRiposo ? 0 : 1]), t = Math.max(T, this.quanto(l, f, 0.62) + 0.1); this.forma(l, f, t * (l === this.manoMia ? 1 : 1.08), { fra: fra + (l === this.manoMia ? 0 : 0.07) }) }
    this.corpo(r[2], Math.max(0.8, T), fra); this.alzate = false
  }
  /** Il corpo attorno al gesto; quello che non è nominato torna al portamento di ognuno. */
  corpo(k = {}, T = 0.6, fra = 0, forza = 1) {
    const o = this.io; for (const n of ['busto', 'su', 'piegata']) this.va(n, o[n] * (1 - 0.7 * (this.serio ?? 0)) + (k[n] ?? 0) * forza, T * (n === 'busto' ? 1.15 : 1), fra + (n === 'busto' ? 0 : 0.05)); for (const n of ['spalle', 'no', 'alza', 'arco', 'avanti']) this.va(n, (k[n] ?? 0) * forza, T, fra + (n === 'no' ? 0.04 : 0))
  }
  onda(nome, ampia, f, T = 0.3, fra = 0, dura = 0) { const o = this.onde[nome] ??= { C: new Canali(1), t: 0, f }; o.C.fila.length = 0; o.f = f; o.C.dopo(0, ampia, T, fra); if (dura) o.C.dopo(0, 0, 0.35, fra + dura) }
  zitte(T = 0.28) { for (const n in this.onde) { const c = this.onde[n].C; if (c.fila.length || c.x[0] || c.p[0]) { c.fila.length = 0; c.parte(0, 0, T) } } }
  annuisci(n = 2, forza = 1, fra = 0) { const b = this.io.su, i = I.su; if (fra <= 0) this.K.sgombra(i); let t = fra; for (let k = 0; k < n; k++) { const g = (5.5 - 1.6 * k) * forza * this.fra(0.8, 1.15), T = this.fra(0.17, 0.23) / this.io.svelto; this.K.dopo(i, b - g, T, t); t += T; this.K.dopo(i, b + (k < n - 1 ? 0.12 * g : 0), T * 1.35, t); t += T * 1.35 } return t }
  scuoti(n = 2, forza = 1, fra = 0) { const i = I.no; if (fra <= 0) this.K.sgombra(i); let t = fra, s = this.a() < 0.5 ? 1 : -1; for (let k = 0; k < n * 2; k++) { const T = this.fra(0.19, 0.25) / this.io.svelto; this.K.dopo(i, s * (11 - 2 * k) * forza, T, t); t += T; s = -s } this.K.dopo(i, 0, 0.3, t); return t + 0.3 }
  /** Il peso su una gamba: i piedi restano dove sono. */
  sposta(quanto = this.fra(0.5, 1), T = this.fra(1, 1.7), fra = 0) { this.versoPeso *= -1; this.va('peso', this.versoPeso * 0.036 * quanto, T, fra); this.prossimoPeso = this.fra(5, 13) * (0.6 + this.io.fermo) }
  /** Sceglie da una lista senza ripetere gli ultimi: la memoria è corta, come quella vera. */
  scegli(L, quale = (x) => x) { const R = L.filter((x) => !this.memoria.includes(quale(x))), Q = R.length ? R : L.filter((x) => quale(x) !== this.memoria.at(-1)), P = Q.length ? Q : L, x = P[Math.floor(this.a() * P.length)]; this.memoria.push(quale(x)); if (this.memoria.length > 3) this.memoria.shift(); return x }

  // ───────── parlare
  /** Un gesto che arriva sull'accento fra `r` secondi. */
  colpisci(senso, forza, r, tiene, modo = null) {
    let nome = senso; if (modo) nome = (senso === 'nega' || senso === 'io' || senso === 'tu' || senso === 'conta') && modo[0] !== 'accusa' ? senso : this.scegli(modo)
    let quale = null; const m = /^(\D+)(\d)$/.exec(nome); if (m) { nome = m[1]; quale = +m[2] } const L = C[nome] ?? C.batti, g = quale !== null ? L[quale] : this.scegli(L.map((g, i) => [nome + i, g]), (x) => x[0])[1], U = this.umore, io = this.io
    const ampio = lim(io.ampio * (0.72 + 0.42 * forza) * this.fra(0.88, 1.12) * (1 + 0.18 * U.rabbia + 0.08 * U.sorriso - 0.3 * U.triste) * (1 - 0.3 * (this.serio ?? 0)), 0.55, 1.28), sv = 1 + 0.25 * U.rabbia - 0.2 * U.triste
    if (g.c) {
      const altra = (q) => (q === 'D' ? 'S' : 'D'); let l = this.usata ?? this.manoMia; if (this.a() < (l === this.manoMia ? 0.24 + 0.33 * (this.filaMano ?? 0) : 0.62)) l = altra(l); if (!this.libera(l)) l = altra(l); this.filaMano = l === this.usata ? (this.filaMano ?? 0) + 1 : 0; this.usata = l // più a lungo parla con una mano, più viene voglia di usare l'altra
      const due = g.due && this.libera('D') && this.libera('S'), mani = due ? [l, l === 'D' ? 'S' : 'D'] : this.libera(l) ? [l] : []
      if (due && this.a() < 0.35) mani.pop() // la stessa idea con una mano sola
      const strada = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(F[g.c][k] - F[g.p][k]))) * ampio, Tc = Math.max(lim(this.fra(0.24, 0.32) / (io.svelto * sv), 0.2, 0.4), strada > 0.62 ? strada * 0.5 / Math.sqrt(io.svelto * sv) : 0, io.calmo ? strada * io.calmo : 0), alto = this.fra(-0.17, 0.2) * (0.6 + 0.5 * forza) // tanta strada vuole tempo: le braccia si aprono, non scattano; e nessun colpo arriva alla stessa altezza di quello prima
      mani.forEach((q, j) => {
        const p = F[g.p], c = F[g.c], k = ampio * (j ? this.fra(0.82, 0.97) : 1), rr = r + j * this.fra(0.03, 0.11), Tp = Math.max(0.24, Math.min(rr - Tc, this.quanto(q, p, sv) + 0.08)), via = Math.max(0, rr - Tc - Tp), colpo = Math.max(Tc, rr - via - Tp)
        this.forma(q, p, Tp, { fra: via, ampio: k, alto: alto * 0.7, parte: lim(1.25 * Tp / (this.quanto(q, p, sv) + 0.08), 0.25, 1) /* poco tempo: si prepara a metà, non di scatto */ }); this.forma(q, c, colpo, { fra: via + Tp, ampio: k, tieni: true, alto })
        const eco = via + Tp + colpo + 0.03; for (const n of ['f1', 'f2']) { const h = n === 'f1' ? 2 : 3, su = h === 3 ? alto : 0, x = F.mezza[h] + (c[h] - F.mezza[h]) * k + su, y = F.mezza[h] + (p[h] - F.mezza[h]) * k + su * 0.7; this.K.dopo(I[n + q], x + (y - x) * 0.13, 0.3, eco + RITARDO[n]) } // dopo il colpo la mano si assesta, non si pianta
      })
      if (mani.length === 1) { const q = mani[0] === 'D' ? 'S' : 'D'; if (this.libera(q)) { if (this.a() < 0.5 && this.riposo !== 'conserte' && this.riposo !== 'fianchi') this.forma(q, F.mezza, 0.5, { fra: Math.max(0, r - 0.47), ampio: this.fra(0.2, 0.42), da: F.giuMorbida }); else if (this.alzate) this.forma(q, F[RIPOSI.giu[0]], 0.95, { fra: 0.1 }) } } // l'altro braccio accompagna, non pende morto
      this.alzate = mani.length > 1 ? 'due' : mani.length ? 'una' : this.alzate; if (g.onda && mani[0]) { this.onda('saluta' + mani[0], 0.3, 1.45 * this.fra(0.9, 1.1), 0.25, Math.max(0, r - 0.1), 0.8) }
    }
    const w = g.c && !(g.due && this.alzate === 'due') ? (this.usata === 'S' ? -1 : 1) : 0, K0 = g.k ?? {}; this.corpo({ ...K0, spalle: (K0.spalle ?? 0) * (w || 1) - 3.6 * w, no: (K0.no ?? 0) * (w || 1) + 2.2 * w, piegata: (K0.piegata ?? 0) * (w || 1) + 1.6 * w, busto: (K0.busto ?? 0) + 1.2 * forza }, lim(r, 0.4, 0.85), 0, (0.7 + 0.5 * forza) * io.ampio * io.corpo) // la spalla va con la mano, la testa la segue
    { // il busto prende la rincorsa, arriva con la mano e si assesta; la testa scende con lui
      const q = 1.7 * io.corpo * (0.6 + 0.5 * forza), a0 = Math.max(0, r - 0.42), T0 = Math.max(0.3, r - a0), b0 = this.K.x[I.busto] || io.busto; this.K.dopo(I.busto, b0 + 1.6 * q, T0, a0 + 0.02); this.K.dopo(I.busto, b0 + 0.3 * q, 0.75, a0 + T0 + 0.1)
      if (!g.annuisce && !this.cenniVoce) { const h = this.K.x[I.su] || io.su; this.K.dopo(I.su, h - 1.5 * q, T0 * 0.9, a0 + 0.08); this.K.dopo(I.su, h, 0.6, a0 + T0 + 0.14) } }
    if (forza > 0.7 && this.prossimoPeso > 1.5 && this.a() < 0.5) this.sposta(this.fra(0.4, 0.8), this.fra(0.6, 1), Math.max(0, r - 0.35)) // e il peso passa sull'altra gamba
    if (g.scuote) this.scuoti(1 + (forza > 0.8), 0.6 * g.scuote, Math.max(0, r - 0.2)); else if (g.annuisce) this.annuisci(1, 1.2, Math.max(0, r - 0.15))
    this.tiene = tiene; this.lascia = null; this.segna(nome)
  }
  segna(tipo) { this.tipo = tipo; this.fresco = 0 }
  parla(detto, voce, dt, modo, accenti = null) {
    const io = this.io, U = this.umore, { u, D } = punto(detto, voce)
    if (detto !== this.detto) { // una battuta nuova: si legge tutta prima di aprire bocca, come fa chi parla
      this.detto = detto; const s = spartito(detto.testo, D, { energia: lim(io.energia + 0.25 * U.rabbia + 0.15 * U.sorriso - 0.25 * U.triste, 0.1, 1), pausa: 3 - 1.4 * io.energia, sorte: this.a() * 50, rabbia: U.rabbia, triste: U.triste }); this.colpi = s.colpi; this.cenni = s.cenni; this.parole = leggi(detto.testo).parole.length; this.frasi = s.frasi.slice(1); this.tiene = null; this.altrove = null
      if (this.riposo === 'conserte' && this.colpi.length && this.a() < 0.7) this.riposo = this.scegli(io.riposi.filter((x) => x !== 'conserte').concat('morbide'))
      if (this.a() < 0.5) this.va('busto', io.busto + this.fra(1, 4), 0.7)
    }
    if (u === null) return
    const c = this.colpi[0]
    if (c && (accenti || !(detto.t < 0.36))) { const s = (c.u - u) * D, r = manca(accenti, c.i, this.parole, s) ?? s; if (r < (this.io.calmo ? 1.35 : 0.95)) { this.colpi.shift(); const n = this.colpi[0], q = r > 0.4 ? Math.max(0.52, r) : dopo(accenti, n ? (n.u - u) * D : 9); if (q !== null) this.colpisci(c.senso, c.forza, q, Math.max(c.tiene, Math.min(1, u + (q + 0.25) / D)), modo) } }
    else if (!this.colpi.length && u > 0.97 && this.tiene !== null) this.tiene = Math.min(this.tiene, u)
    if (this.tiene !== null && u >= this.tiene && this.alzate && this.lascia === null) { const pr = this.colpi[0], r = pr ? (pr.u - u) * D : 9; this.lascia = r < 1.5 ? 'mezza' : 'riposo'; if (r >= 1.1) { if (this.lascia === 'mezza') { for (const l of ['D', 'S']) if (this.libera(l) && (this.alzate === 'due' || l === (this.usata ?? this.manoMia))) this.forma(l, F.mezza, 0.75) } else this.posa(0, 0.06) } this.corpo({}, 0.8) }
    const n = this.cenni[0]; if (n && (n.u - u) * D < 0.16) { this.cenni.shift(); if (!this.cenniVoce && !this.K.fila.some((e) => e.i === I.su || e.i === I.no)) { this.va('su', this.io.su - 2.6 * n.forza, 0.17); this.K.dopo(I.su, this.io.su, 0.34, 0.19); if (n.forza > 0.75) { this.va('arco', 0.3 * n.forza, 0.16); this.K.dopo(I.arco, 0, 0.5, 0.3) } } }
    if (this.frasi?.length && u >= this.frasi[0].da) { this.frasi.shift(); if (this.a() < 0.45 * (1.3 - io.fermo)) this.sposta(this.fra(0.4, 0.9), this.fra(0.7, 1.2)) }
  }
  // ───────── il copione: gesti con un nome
  recita(g, parlando) {
    const n = g.nome, d = g.dura, l = this.libera(this.manoMia) ? this.manoMia : this.manoMia === 'D' ? 'S' : 'D', b = l === 'D' ? 'S' : 'D', x = this.fra(0.92, 1.08) * Math.min(1.06, this.io.ampio + 0.08), due = (f, T, k, o = {}) => { for (const [j, q] of [l, b].entries()) if (this.libera(q)) this.forma(q, F[f], T + j * 0.03, { ampio: j ? k * 0.95 : k, fra: j * 0.03, ...o }) }, una = (f, T, k = x, o = {}) => this.libera(l) && this.forma(l, F[f], T, { ampio: k, ...o }), T = (f) => this.quanto(l, F[f]) + 0.06
    this.alzate = 'due'; this.segna(n); this.tiene = null; this.scende = null
    switch (n) {
      case 'annuisce': this.annuisci(lim(Math.round(d / 0.5), 2, 4), 1.15); this.alzate = false; return
      case 'nega': this.scuoti(d > 1.8 ? 3 : 2, 1); this.alzate = false; return
      case 'indica': { const v = g.v ?? 0, s = Math.sin(v), c = Math.cos(v), q = Math.abs(v) < 0.25 ? l : v > 0 ? 'D' : 'S', w = this.libera(q) ? q : l, m = w === 'D' ? 1 : -1, f = mano([0.18 + 0.8 * s * m, -0.12, 0.96 * c], [0.98 * s * m, 0.05, 0.98 * c], -60, 0, 'punta'), t = this.quanto(w, f) + 0.1; if (!this.libera(w)) return; this.forma(w, f, t); this.K.dopo(I['f2' + w], f[3] + 0.05, 0.24, t + 0.35); this.K.dopo(I['f2' + w], f[3], 0.3, t + 0.62); this.corpo({ spalle: -lim(v * 17, -25, 25), no: lim(v * 28, -45, 45) }, t); this.K.dopo(I.no, 0, 0.5, Math.max(t + 0.3, d * 0.5)); return }
      case 'saluta': una('salutone', T('salutone')); { const su = Math.min(d, this.fra(1.7, 2.1)); this.onda('saluta' + l, 0.42, 1.5 * this.fra(0.92, 1.1), 0.3, T('salutone') * 0.7, Math.max(0.5, su - 1.1)); this.scende = this.t + su } this.corpo({ su: 3 }, 0.5); return // un saluto è breve, anche se la battuta è lunga
      case 'aiuto': due('aiuto', T('aiuto'), 1); this.onda('salutaD', 0.45, 1.05, 0.4, 0.3, d - 0.8); this.onda('salutaS', 0.45, 0.94, 0.4, 0.35, d - 0.8); this.corpo({ su: 6 }, 0.5); return
      case 'spalle': { const t = T('dubbio'); due('dubbio', t, x); this.corpo({ alza: 1, piegata: this.a() < 0.5 ? 8 : -8, su: 3, arco: 0.4 }, t * 0.9, 0.04); this.lasciaFra = t + this.fra(0.45, 0.8); return }
      case 'fianchi': due('fianco', T('fianco') + 0.1, 1); this.corpo({ busto: -1 }, 0.6); return
      case 'conserte': this.forma(b, this.braccio('braccioGiu'), T('braccioGiu') + 0.15); this.forma(l, this.braccio('braccioSu'), T('braccioSu') + 0.2, { fra: 0.1 }); this.corpo({ busto: -1.5 }, 0.7); return
      case 'petto': una('petto', T('petto')); this.corpo({ su: -4, busto: 2 }, 0.6, 0.05); return
      case 'dito': una('ditoSu', T('ditoSu')); if (this.libera(b) && this.a() < 0.5) this.forma(b, F.fianco, 0.8, { fra: 0.06 }); this.onda('saluta' + l, 0.17, 1.6, 0.25, 0.4, Math.max(0.6, Math.min(d - 0.9, 1.5))); this.scuoti(1, 0.8, 0.4); return
      case 'testa': due('testa', T('testa'), 1); this.corpo({ su: -9 }, 0.7, 0.1); return
      case 'gratta': una('nuca', T('nuca'), 1); this.onda('gratta' + l, 0.075, 2.7, 0.2, 0.5, Math.max(0.5, d - 1.3)); this.corpo({ piegata: l === 'D' ? 9 : -9, su: -2 }, 0.6); return
      case 'freddo': due('freddo', T('freddo'), 1); this.onda('sfrega', 0.13, 1.9, 0.3, 0.4, Math.max(0.6, d - 1)); this.onda('trema', 0.5, 6.4, 0.4, 0.2, d - 0.5); this.corpo({ busto: 7, alza: 0.6, su: -3 }, 0.6); return
      case 'applaude': due('batte', T('batte'), 1); this.onda('batte', 0.17, 2.7 * this.fra(0.92, 1.08), 0.25, 0.35, Math.max(0.6, d - 0.9)); return
      case 'abbraccia': due('abbraccio0', 0.6, 1); due('abbraccio1', 0.7, 1, { fra: 0.6, tieni: true }); this.corpo({ busto: 5, su: 2 }, 0.7); return
      case 'orologio': this.libera('S') && this.forma('S', F.orologio, this.quanto('S', F.orologio) + 0.05); this.corpo({ su: -13, no: -12 }, 0.55, 0.12); this.lasciaFra = this.fra(1.1, 1.5); return
      case 'ride': una('riso', T('riso')); this.onda('ride', 1, 2.5 * this.fra(0.92, 1.08), 0.3, 0.05, Math.max(0.6, d - 0.6)); this.corpo({ busto: 8, su: 7, alza: 0.25 }, 0.5); return
      default: { const m = MODI[n] ?? null; this.alzate = false; if (!parlando) { this.colpisci(m ? m[0].replace(/\d/, '') : 'batti', 0.8, 0.55, 1); this.lasciaFra = Math.max(0.9, d - 0.6) } }
    }
  }
  // ───────── ascoltare: riga = { detto, voce, x, z, rabbia } di chi parla lì vicino
  ascolta(riga) {
    const io = this.io, { u, D } = punto(riga.detto, riga.voce)
    if (this.riga !== riga.detto) { this.riga = riga.detto; this.fini = leggi(riga.detto.testo).frasi.map((f) => ({ u: f.a, tono: f.tono, fra: this.fra(0.12, 0.5) })); if (!riga.fisso && this.a() < 0.6) { this.altrove = { x: riga.x, z: riga.z, tu: riga.tu, fine: this.t + this.fra(1.4, 3.2), da: this.t + this.fra(0.12, 0.45) } } if (this.a() < 0.35) this.va('piegata', io.piegata + this.fra(-6, 6), this.fra(0.7, 1.1), this.fra(0.2, 0.6)) }
    if (u === null) return
    const f = this.fini[0]; if (!f || (u - f.u) * D < f.fra && !(u >= 1 && f.u >= 0.98)) return
    this.fini.shift(); const r = this.a(), ultimo = !this.fini.length, contro = (riga.rabbia ?? 0) > 0.4 || this.umore.rabbia > 0.4
    if (r < io.cenni * (contro ? 0.3 : 0.85)) this.annuisci(1 + (this.a() < 0.4), this.fra(0.6, 1))
    else if (r < 0.62) this.sposta(this.fra(0.4, 0.9), this.fra(0.8, 1.4))
    else if (r < 0.74) { this.altrove = { via: this.fra(-26, 26), giu: this.fra(-14, 2), da: this.t, fine: this.t + this.fra(0.6, 1.3) } } // distoglie lo sguardo un attimo
    else if (r < 0.86) { this.va('arco', f.tono === 'domanda' ? 0.5 : 0.3, 0.2); this.K.dopo(I.arco, 0, 0.6, 0.5); this.va('piegata', io.piegata + this.fra(-7, 7), 0.8) }
    else if (contro) this.scuoti(1, 0.55)
    if (ultimo && this.a() < 0.35 * io.energia + (contro ? 0.25 : 0) && this.libera(this.manoMia) && !this.alzate) { this.forma(this.manoMia, F.mezza, 0.55); this.alzate = 'una'; this.lasciaFra = this.fra(0.8, 1.4); this.segna('intervene') } // vorrebbe dire la sua
  }
  // ───────── aspettare
  aspetta(dt, tuTocca) {
    const io = this.io; this.quiete += dt; this.prossimo -= dt; this.prossimoPeso -= dt; this.cambioRiposo -= dt
    const accanto = this.accanto ?? [], appena = accanto.some((g) => g.fresco < 1.3)
    if (tuTocca) { if (!this.chiesto && this.quiete > 0.5) { this.chiesto = 1; if (this.a() < 0.7) { this.va('piegata', io.piegata + (this.a() < 0.5 ? 5 : -5), 0.6); this.va('arco', 0.32, 0.3); this.K.dopo(I.arco, 0, 0.8, 1.2) } } else if (this.chiesto === 1 && this.quiete > 4.5) { this.chiesto = 2; this.prossimo = 0; this.cambioRiposo = Math.min(this.cambioRiposo, 1.5) } } else this.chiesto = 0
    if (this.prossimoPeso < 0) { if (appena) this.prossimoPeso = this.fra(0.5, 1.4); else { this.sposta(); this.segna('peso') } return }
    if (this.K.fila.length || this.alzate) return
    if (this.cambioRiposo < 0) { if (appena) { this.cambioRiposo = this.fra(0.6, 1.8); return } const L = io.riposi.filter((r) => r !== this.riposo && !accanto.some((g) => g.riposo === r && r !== 'giu')); if (L.length) { this.riposo = L[Math.floor(this.a() * L.length)]; this.latoRiposo = this.a() < 0.75 ? this.manoMia : this.manoMia === 'D' ? 'S' : 'D'; this.posa(this.fra(0.8, 1.2)); this.segna('riposo:' + this.riposo) } this.cambioRiposo = this.fra(9, 24); this.prossimo = Math.max(this.prossimo, 2.5); return }
    if (this.prossimo > 0) return
    if (appena) { this.prossimo = this.fra(0.6, 2); return }
    let L = io.vezzi.concat(this.a() < io.freddo ? ['sfrega', 'fiato', 'freddo'] : []).filter((v) => !accanto.some((g) => g.tipo === v && g.fresco < 8)); if (!L.length) L = ['guarda']
    this.vezzo(this.scegli(L)); this.prossimo = this.fra(3.5, 10) * (0.55 + 0.9 * io.fermo) * (this.chiesto === 2 ? 0.6 : 1)
  }
  vezzo(v) {
    const l = this.libera(this.manoMia) ? this.manoMia : this.manoMia === 'D' ? 'S' : 'D', b = l === 'D' ? 'S' : 'D', sue = this.libera('D') && this.libera('S') && this.riposo !== 'conserte', q = (f, k = 0.75) => this.quanto(l, F[f], k) + 0.1; this.segna(v)
    if (!sue && ['guanto', 'sfrega', 'fiato', 'freddo'].includes(v) || !this.libera(l) && ['colletto', 'nuca', 'orologio'].includes(v)) v = 'guarda'
    const e = this.fra(0.8, 1.15)
    switch (v) {
      case 'peso': this.sposta(); return
      case 'guarda': this.altrove = { via: this.fra(18, 50) * (this.a() < 0.5 ? 1 : -1), giu: this.fra(-6, 4), da: this.t, fine: this.t + this.fra(1, 2.6) }; if (this.a() < 0.5) this.va('spalle', this.altrove.via * -0.12, 0.9, 0.12); this.K.dopo(I.spalle, 0, 1, 2.2); return
      case 'monti': this.altrove = { via: this.fra(-40, 40), giu: this.fra(8, 15), da: this.t, fine: this.t + this.fra(1.8, 3.6) }; return
      case 'spalle': this.va('alza', 0.8 * e, 0.45); this.K.dopo(I.alza, -0.1, 0.55, 0.5); this.K.dopo(I.alza, 0, 0.6, 1.1); this.va('busto', this.io.busto - 3 * e, 0.6); this.K.dopo(I.busto, this.io.busto, 0.9, 0.7); return
      case 'sospira': this.va('alza', 0.6 * e, 0.8); this.va('busto', this.io.busto - 2.5, 0.8); this.K.dopo(I.alza, -0.15, 0.9, 0.85); this.K.dopo(I.busto, this.io.busto + 2.5, 1, 0.9); this.va('su', this.io.su - 5, 1, 0.8); this.K.dopo(I.alza, 0, 0.8, 1.9); this.K.dopo(I.busto, this.io.busto, 1.1, 2.1); this.K.dopo(I.su, this.io.su, 0.9, 2.2); return
      case 'annuisce': this.annuisci(1, 0.6); return
      case 'molleggia': this.va('piega', 15 * e, 0.32); this.K.dopo(I.piega, 7, 0.36, 0.34); this.K.dopo(I.piega, 13, 0.34, 0.74); this.K.dopo(I.piega, 8, 0.5, 1.1); return
      case 'guanto': this.forma(b, F.guanto, q('guanto')); this.forma(l, F.guantoTira, q('guantoTira') + 0.05, { fra: 0.05 }); this.onda('tira' + l, 0.1, 1.15 * e, 0.3, 0.6, 1); this.corpo({ su: -11, piegata: l === 'D' ? -3 : 3 }, 0.7, 0.1); this.lasciaFra = this.fra(1.7, 2.6); break
      case 'sfrega': for (const s of ['D', 'S']) this.forma(s, F[s === l ? 'freddo' : 'freddo'], q('freddo'), { fra: s === l ? 0 : 0.05 }); this.onda('sfrega', 0.13 * e, 1.8 * e, 0.3, 0.45, 1.5); this.corpo({ busto: 4, alza: 0.4, su: -3 }, 0.7); this.lasciaFra = this.fra(2, 2.8); break
      case 'fiato': for (const s of ['D', 'S']) this.forma(s, F.fiato, q('fiato'), { fra: s === l ? 0 : 0.06 }); this.corpo({ busto: 5, su: -9, alza: 0.4 }, 0.8, 0.1); this.lasciaFra = this.fra(1.6, 2.4); break
      case 'freddo': this.onda('trema', 0.45, 6.2 * e, 0.4, 0, 1.1); this.va('alza', 0.8, 0.4); this.K.dopo(I.alza, 0, 0.8, 1.3); return
      case 'colletto': this.forma(l, F.colletto, q('colletto')); this.onda('tira' + l, 0.06, 1.3 * e, 0.25, 0.7, 0.7); this.corpo({ su: 4, piegata: l === 'D' ? -4 : 4 }, 0.6, 0.15); this.lasciaFra = this.fra(1.3, 1.9); break
      case 'nuca': this.forma(l, F.nuca, q('nuca')); this.onda('gratta' + l, 0.06, 2.4 * e, 0.2, 0.7, 0.7); this.corpo({ piegata: l === 'D' ? 7 : -7, su: -3 }, 0.7, 0.1); this.lasciaFra = this.fra(1.4, 2); break
      case 'orologio': if (!this.libera('S')) return; this.forma('S', F.orologio, this.quanto('S', F.orologio, 0.75) + 0.1); this.corpo({ su: -12, no: -10 }, 0.6, 0.15); this.lasciaFra = this.fra(1.2, 1.8); break
    }
    this.alzate = 'vezzo'
  }

  // ───────── lo sguardo: prima gli occhi, poi la testa
  guarda(dt, parla) {
    const S = this.sguardo; if ((S.fine -= dt) > 0) return
    const via = !S.via && this.a() < (parla ? 0.24 : 0.12); S.via = via; S.fine = via ? this.fra(0.4, 0.85) : this.fra(0.9, 3.1); S.x = (this.a() - 0.5) * (via ? 30 : 3); S.y = (this.a() - 0.5) * (via ? 14 : 2)
  }
  /** Un passo. s: { umore, detto, voce, gesto, forzato: riposo chiesto dal copione, riga: chi sta parlando lì vicino, tocca: aspetta la tua risposta, occupate: { D, S }, guida(fra): la traccia di un gesto fisico,
   *  verso: [gradi, gradi] dove guarda, accanto: i Gesti di chi gli sta vicino, cenniVoce: la bocca muove già la testa sugli accenti, gira: si sta voltando } */
  passo(dt, s = {}) {
    if (!(dt > 0)) return this.out; const U = this.umore = s.umore ?? FERMO, K = this.K; this.t += dt; this.fresco += dt; this.occupate = s.occupate; this.accanto = s.accanto; this.cenniVoce = s.cenniVoce
    this.serio = this.id === 'bomba' ? lim(Math.max(U.rabbia, U.triste) * 1.2, 0, 1) : 0
    const parla = s.detto && s.detto.t < s.detto.dura - 0.25, g = s.gesto, fisico = g && FISICI.has(g.nome) && s.guida
    if (g !== this.gesto) { // un gesto del copione comincia, o finisce, o ne prende il posto un altro
      const prima = this.gesto; this.gesto = g; this.zitte(); this.lasciaFra = null
      if (g !== prima) this.scende = null
      if (g && !fisico) this.recita(g, parla); else if (!g && prima) { this.alzate = 'due'; if (this.colpi.length && parla && MODI[prima.nome] !== undefined) this.alzate = 'una'; else this.posa(0.75); this.corpo({}, 0.7) }
    }
    if (this.scende && this.t >= this.scende) { this.scende = null; this.posa(0.75); this.corpo({}, 0.8) }
    if (fisico) { const L = s.guida(0.14 - dt / 2), w = 10 + 12 * liscio(0, 0.4, g.t - dt / 2); // entra piano nella traccia, poi la tiene stretta
      for (const l of ['D', 'S']) for (const [i, b] of [[0, SOPRA], [1, SOTTO]]) { const q = angoli(L[l][i], b); K.segue(I[(i ? 'f1' : 'a1') + l], q[0], w); K.segue(I[(i ? 'f2' : 'a2') + l], q[1], w) } for (const n of ['busto', 'spalle', 'su', 'no', 'piegata', 'avanti']) K.segue(I[n], (L[n] ?? 0) + (n === 'busto' && L.busto === undefined ? 2 : 0), n === 'busto' ? w : 15); K.segue(I.piega, Math.max(8, L.piega ?? 0), w); this.fisico = true; for (const l of ['D', 'S']) { const d = DITA[L.dita?.[l] ?? 'molle']; ['chiuse', 'pollice', 'indice', 'sparse'].forEach((n, k) => K.segue(I[n + l], d[k], 26)); K.segue(I['giro' + l], L.giro ?? 0, 16); K.segue(I['polso' + l], L.polso ?? 0, 16) } this.detto = s.detto ?? null; this.colpi = [] }
    else {
      if (this.fisico) { this.fisico = false; this.posa(0.8); this.va('piega', 8, 0.7) }
      const modo = g ? MODI[g.nome] : null, mimo = g && MODI[g.nome] === undefined
      if (parla) { this.quiete = 0; this.chiesto = 0; if (mimo) { while (this.colpi.length && this.detto === s.detto && this.colpi[0].u < 0.99 && (this.colpi[0].u * s.detto.dura) < s.detto.t + (g.dura - g.t) + 0.5) this.colpi.shift() } const alz = this.alzate; this.parla(s.detto, s.voce, dt, modo, s.accenti); if (mimo) { this.alzate = alz } }
      else if (this.detto) { this.detto = null; this.colpi = []; this.cenni = []; if (this.alzate && !mimo) { this.posa(0, this.fra(0.12, 0.35)); this.corpo({}, 0.9, 0.1) } this.cambioRiposo = Math.max(this.cambioRiposo, 3); this.prossimo = Math.max(this.prossimo, 1.5) }
      else if (s.riga && !g) { this.quiete = 0; this.quale = 2; this.ascolta(s.riga); this.quale = 0; this.prossimoPeso -= dt; if (this.prossimoPeso < 0) this.sposta() }
      else if (!g) { if (s.forzato && RIPOSI[s.forzato] && this.riposo !== s.forzato) { this.riposo = s.forzato; this.cambioRiposo = 1e9; this.posa(0.9) } else if (!s.forzato && this.cambioRiposo > 1e8) this.cambioRiposo = 0.4; this.quale = 2; this.aspetta(dt, s.tocca); this.quale = 0 }
      if (this.lasciaFra > 0 && (this.lasciaFra -= dt) <= 0) { this.lasciaFra = null; if (!parla || mimo) { this.posa(this.fra(0.7, 1)); this.corpo({}, 0.8) } }
    }
    // la rabbia porta avanti il busto e la tristezza abbassa la testa: piano, dentro il portamento
    this.quale = 1; this.guarda(dt, parla); this.quale = 0; const A = this.altrove; if (A && this.t > A.fine) this.altrove = null
    const v = s.verso ?? [0, 0], via = A && this.t >= A.da && A.via !== undefined; K.segue(I.guardaX, lim((via ? v[0] * 0.2 + A.via : v[0]) * 0.82, -72, 72), 11.5); K.segue(I.guardaY, lim((via ? A.giu : v[1]) * 0.8, -34, 34), 11.5); this.occhiVia = via ? [A.via, A.giu] : null
    if (s.rotta !== undefined) { const r = I.rotta, q = K.p[r] + Math.atan2(Math.sin(s.rotta - K.p[r]), Math.cos(s.rotta - K.p[r])); if (this.voltato === undefined || s.subito) K.mette(r, s.rotta); else K.segue(r, q, 15); this.voltato = s.rotta }
    { const W = K.v[I.rotta], gira = Math.abs(W) > 0.25; if (gira !== !!this.girando) { this.girando = gira; if (gira) this.passi = 0 } if (gira) { this.passi -= dt; if (this.passi <= 0) { const p = this.piede = this.piede === 'S' ? 'D' : 'S', i = I['passo' + p]; K.sgombra(i); K.dopo(i, 0.055, 0.15); K.dopo(i, 0, 0.17, 0.15); this.passi = 0.34 } } }
    K.segue(I.scia, s.scia ? 1 : 0, 9)
    K.passo(dt); for (const n in this.onde) { const o = this.onde[n]; o.t += dt; o.C.passo(dt) }
    return this.scrivi(dt)
  }
  /** Le braccia conserte sono appoggiate al petto: quando le spalle girano, girano con loro, se no si staccano o affondano. Ognuno dei due per conto suo: se una mano se ne va a gesticolare, l'altra resta appoggiata. Quanto: da quanto il braccio è vicino a quella posa, morbido, se no è uno scatto. */
  incrocia(o) {
    const p = this.K.p; for (const l of ['D', 'S']) {
      let d = 9; for (const n in this.mie) { const f = this.mie[n]; d = Math.min(d, Math.hypot(p[I['a1' + l]] - f[0], p[I['a2' + l]] - f[1], p[I['f1' + l]] - f[2], p[I['f2' + l]] - f[3])) } const k = this.stretto[l] = 1 - liscio(0.1, 0.8, d); if (k <= 0) continue
      const a = -o.spalle * k * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); for (const n of ['sopra', 'sotto']) { const v = o[n + l], x = v[0]; v[0] = c * x + s * v[2]; v[2] = c * v[2] - s * x }
    }
    o.stretto = this.stretto
  }
  scrivi(dt) {
    const p = this.K.p, o = this.out, U = this.umore, t = this.fase + this.t; this.fiato += dt * 6.283 * (0.235 + 0.05 * Math.sin(t * 0.11 + 1) + (this.detto ? 0.06 : 0)); const f = Math.sin(this.fiato); o.fiato = 0.5 + 0.5 * f; const onda = (n, x = 0) => { const q = this.onde[n]; return q && q.C.p[0] ? q.C.p[0] * Math.sin(6.283 * q.f * q.t + 0.35 * Math.sin(q.t * 1.7) + x) : 0 }, lenta = (k) => 0.62 * Math.sin(t * (0.43 + 0.05 * k) + k * 2.1) + 0.38 * Math.sin(t * (1.13 + 0.07 * k) + k * 5.3)
    const trema = onda('trema'), sf = onda('sfrega'), ba = this.onde.batte ? this.onde.batte.C.p[0] * (0.5 - 0.5 * Math.cos(6.283 * this.onde.batte.f * this.onde.batte.t)) : 0, ri = onda('ride')
    for (const [j, l] of ['D', 'S'].entries()) {
      const s = j ? -1 : 1; let a1 = p[I['a1' + l]] + 0.010 * lenta(j + 1), a2 = p[I['a2' + l]] + 0.008 * f, f1 = p[I['f1' + l]] + 0.016 * lenta(j + 3) + onda('saluta' + l) + 0.3 * trema * 0.05 * s, f2 = p[I['f2' + l]] + 0.014 * lenta(j + 5) + 0.008 * f + sf * s + 0.35 * onda('saluta' + l, 1.57) * 0.3 + onda('gratta' + l) + onda('tira' + l)
      f1 += ba * 1.7; verso(a1, a2, SOPRA, o['sopra' + l]); verso(f1, f2, SOTTO, o['sotto' + l]); if (l === 'S') { o.sopraS[0] *= -1; o.sottoS[0] *= -1 }
      const m = o.mani[l]; m.giro = p[I['giro' + l]] + 2.5 * lenta(j + 7); m.polso = p[I['polso' + l]] + 14 * onda('saluta' + l, -0.6); m.chiuse = p[I['chiuse' + l]] + 0.02 * lenta(j + 8); m.pollice = p[I['pollice' + l]]; m.indice = p[I['indice' + l]]; m.sparse = p[I['sparse' + l]]
    }
    const peso = p[I.peso] + 0.004 * lenta(9)
    // l'umore passa anche nel corpo, piano: la rabbia porta avanti, la tristezza chiude
    for (const n of ['rabbia', 'triste']) { const c = (this.umori ??= new Canali(2)), i = n === 'rabbia' ? 0 : 1; c.segue(i, U[n] ?? 0, 5) } this.umori.passo(dt); const ra = this.umori.p[0], tr = this.umori.p[1]
    o.busto = p[I.busto] - 0.7 * f + 5 * ra + 4 * tr + 2.2 * ri; const gx = p[I.guardaX]; o.spalle = p[I.spalle] - 0.32 * gx * gx * gx / (gx * gx + 1100) + 0.8 * lenta(10) + 0.8 * trema; this.incrocia(o)
    o.piega = p[I.piega] + 0.5 * lenta(11) + 0.3 * f; o.avanti = p[I.avanti]; o.peso = peso; o.lato = -peso * 62 + 0.5 * lenta(12); o.alza = p[I.alza] + 0.1 * f + 0.25 * tr * -1 + 0.12 * ri
    o.su = p[I.guardaY] + p[I.su] + 0.7 * lenta(13) - 10 * tr + 1.6 * ri; o.no = p[I.guardaX] + p[I.no] + 0.9 * lenta(14); o.piegata = p[I.piegata] + 1.1 * lenta(15) + peso * 30; o.arco = p[I.arco]; o.alzaS = Math.max(0, p[I.passoS]); o.alzaD = Math.max(0, p[I.passoD]); o.rotta = p[I.rotta]; o.scia = p[I.scia]
    return o
  }
}

/** Chi gioca, quando un dialogo lo inquadra: parla coi suoi gesti, ascolta chi ha davanti. p: la posa del gioco; e 0..1: quanto è già in scena. */
export class Tuo {
  /** bastoni: li ha in pugno, quindi niente mani sui fianchi, conserte o al colletto, e gli avambracci non girano le aste davanti al corpo. */
  constructor(id = 'bomba', bastoni = true) { const g = this.g = new Gesti(id, 0.37); this.bastoni = bastoni; if (bastoni) { g.io = { ...g.io, svelto: 0.72, ampio: 1.0, corpo: 1.9, calmo: 0.85, fermo: -0.1, riposi: ['morbide', 'giu', 'dritto'], vezzi: ['peso', 'guarda', 'spalle'] }; g.riposo = 'morbide'; const r = RIPOSI.morbide; for (const [l, k] of [['D', 0], ['S', 1]]) g.forma(l, F[r[k]], 0) } }
  posa(p, e, dt, { detto = null, voce = null, umore, riga = null, tocca = false, neutre } = {}) {
    const o = this.g.passo(dt, { detto, voce, umore: umore ?? FERMO, riga, tocca }), t = (this.t = (this.t ?? 0) + dt), peso = Math.max(-1.3, Math.min(1.3, o.peso / 0.036)), giro = 4.5 * Math.sin(t * 0.37 + 1.1 * Math.sin(t * 0.13)), testa = 7 * Math.sin(t * 0.53 + 1.7 * Math.sin(t * 0.17) + 2) /* sta in piedi anche fra una frase e l'altra: il bacino passa da uno sci all'altro, spalle e testa cercano intorno */, m = (a, b) => a + (b - a) * e, B = p.braccia ?? neutre, b = {}
    for (const n of ['sopraS', 'sottoS', 'sopraD', 'sottoD']) { const v = o[n]; let [x, y, z] = v; if (this.bastoni && n[1] === 'o' && n[2] === 't') { const s = n.endsWith('D') ? 1 : -1, dentro = -x * s, x0 = x, y0 = y; if (dentro > 0) x = -s * 0.22 * Math.tanh(dentro / 0.22); if (y > 0) y = 0.34 * Math.tanh(y / 0.34); z += 1.3 * (Math.abs(x - x0) + Math.abs(y - y0)); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l } /* quello che si toglie di lato e in alto va in avanti */ else if (this.bastoni && y > -0.75) { const y0 = y; y = -0.75 + 0.2 * Math.tanh((y + 0.75) / 0.2); z -= 0.35 * (y0 - y) * Math.sign(z); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l } /* il gomito resta basso: col braccio alzato l'asta finisce di traverso sul petto */ b[n] = [m(B[n][0], x), m(B[n][1], y), m(B[n][2], z)] }
    return { ...p, piega: m(p.piega ?? 14, o.piega + 3), bustoAvanti: m(p.bustoAvanti ?? 5, o.busto + 3), spigolo: m(p.spigolo ?? 0, 2.8 * peso), angolazione: m(p.angolazione ?? 0, 2.9 * peso), giroSpalle: m(p.giroSpalle ?? 0, o.spalle + giro), testaG: m(p.testaG ?? 0, (p.testaG ?? 0) + o.no + testa), testaS: m(p.testaS ?? 0, o.su + 4), testaL: m(p.testaL ?? 0, o.piegata), braccia: b }
  }
}

/** I turni di chi chiacchiera nella folla (movimenti.js): al posto di `t * giri + seme`, che dà a tutti un ciclo di durata fissa. Cresce sempre, senza scatti, ma ogni turno dura diverso e due persone
 *  non restano mai in fase. In media `giri` cicli al secondo; ogni ciclo intero vuol dire mezzo turno a parlare e mezzo ad ascoltare. */
export const turno = (t, seme, giri = 0.11) => { const s = seme * 7.31, w = giri * (0.86 + 0.2 * (Math.sin(seme * 91.7) * 0.5 + 0.5)); return t * w + seme * 0.31 + giri * (0.95 * Math.sin(t * 0.21 + s) + 0.8 * Math.sin(t * 0.131 + s * 2.3) + 0.12 * Math.sin(t * 0.47 + s * 3.7)) }

/** Per chi risponde ai tasti (risposte-corpo.js): una forma del braccio in angoli, e gli angoli di nuovo in direzioni (x dal lato suo, y in su, avanti). */
export { mano as forma }
export const direzioni = (a1, a2, f1, f2, sopra, sotto) => { verso(a1, a2, SOPRA, sopra); verso(f1, f2, SOTTO, sotto) }
