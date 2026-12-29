// Le posizioni del corpo intero che non sono sciare: al banco con il bicchiere, con il vassoio, in ginocchio nella neve, distesi.
// Stesso alfabeto delle cadute (caduta.js): lo sciatore le riceve come `caduto` e si muove da solo da una all'altra.
import { limita } from './corpo.js'

const giuSci = [[0, 0, -1], [0, 0, -1]], avanti = [[-0.12, 0.15, -1], [0.12, 0.15, -1]]
export const POSE = {
  // al banco: gli sci riposano di fianco, i bastoni appoggiati al legno
  banco: { a: [0.045, 0.925, 0.0], su: [-0.05, 0.98, -0.17], fr: [0.06, -0.17, -0.98], m: [[-0.24, 1.1, -0.5], [0.23, 1.1, -0.44]], g: [[-0.9, -0.7, 0.3], [0.9, -0.7, 0.3]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [-4, -5], via: 1 },
  prende: { a: [0.05, 0.92, -0.03], su: [0.05, 0.96, -0.26], fr: [-0.2, -0.24, -0.95], m: [[-0.25, 1.1, -0.46], [0.12, 1.14, -0.56]], g: [[-0.9, -0.7, 0.3], [0.9, -0.7, 0.3]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [-14, 9], via: 1 },
  brinda: { a: [0.045, 0.94, -0.02], su: [0.03, 0.99, -0.07], fr: [-0.2, -0.06, -0.97], m: [[-0.26, 1.09, -0.45], [0.19, 1.44, -0.53]], g: [[-0.9, -0.7, 0.3], [0.8, -0.9, 0]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [5, 8], via: 1 },
  beve: { a: [0.045, 0.94, -0.01], su: [-0.02, 0.99, 0.08], fr: [-0.09, 0.09, -0.99], m: [[-0.27, 1.09, -0.38], [0.08, 1.62, -0.19]], g: [[-0.9, -0.7, 0.3], [0.75, -0.9, -0.35]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [24, 0], via: 1 },
  mangia: { a: [0.045, 0.92, 0.0], su: [0, 0.95, -0.29], fr: [-0.08, -0.29, -0.95], m: [[-0.18, 1.1, -0.46], [0.17, 1.55, -0.44]], g: [[-0.9, -0.7, 0.3], [0.8, -0.9, -0.1]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [-8, 0], via: 1 },
  raccoglie: { a: [0.045, 0.92, 0.0], su: [0, 0.95, -0.29], fr: [-0.08, -0.29, -0.95], m: [[-0.18, 1.1, -0.46], [0.27, 1.17, -0.55]], g: [[-0.9, -0.7, 0.3], [0.8, -0.9, -0.1]], p: [[-0.16, 0.13, -0.17], [0.14, 0.13, 0.1]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [-18, 6], via: 1 },
  vassoio: { a: [0, 0.93, 0], su: [0, 1, 0.03], fr: [0, 0.03, -1], m: [[-0.2, 1.16, -0.4], [0.2, 1.16, -0.4]], g: [[-0.8, -0.9, 0.3], [0.8, -0.9, 0.3]], p: [[-0.12, 0.13, 0], [0.12, 0.13, 0]], gi: avanti, sc: giuSci, as: [[-0.2, -0.95, 0.2], [0.2, -0.95, 0.2]], te: [-4, 0], via: 1 },
  // il finale: piegato sui bastoni, in ginocchio, la mano nella neve, disteso
  sfinito: { a: [0, 0.74, 0.16], su: [0, 0.72, -0.69], fr: [0, -0.69, -0.72], m: [[-0.3, 0.86, -0.46], [0.3, 0.84, -0.46]], g: [[-0.9, 0, 0.3], [0.9, 0, 0.3]], p: [[-0.17, 0.13, 0], [0.17, 0.13, -0.03]], gi: avanti, sc: giuSci, as: [[-0.1, -0.98, -0.1], [0.1, -0.98, -0.1]], te: [-14, 0], via: 0 },
  piegato: { a: [0, 0.72, 0.18], su: [0, 0.76, -0.65], fr: [0, -0.65, -0.76], m: [[-0.2, 0.55, -0.2], [0.2, 0.55, -0.2]], g: [[-0.9, 0.2, 0.3], [0.9, 0.2, 0.3]], p: [[-0.17, 0.13, 0], [0.17, 0.13, -0.03]], gi: avanti, sc: giuSci, as: [[-0.1, -0.98, -0.1], [0.1, -0.98, -0.1]], te: [-10, 0], via: 1 }, // senza bastoni: le mani sulle ginocchia
  // le ginocchia poggiano davvero: il bacino sta a una coscia da loro, le caviglie a una tibia (sciatore.js ribalta in su quelle che finirebbero sotto la neve)
  ginocchia: { a: [0.02, 0.48, 0.14], su: [0.07, 0.9, -0.4], fr: [0, -0.4, -0.9], m: [[-0.24, 0.5, -0.3], [0.34, 0.12, -0.42]], g: [[-0.9, 0.1, 0.5], [0.9, 0.3, 0.5]], p: [[-0.14, 0.13, 0.33], [0.17, 0.13, 0.29]], gi: [[-0.2, -0.55, -0.9], [0.24, -0.55, -0.9]], sc: [[0, -0.6, -0.8], [0, -0.6, -0.8]], as: [[-0.3, -0.7, 0.6], [0.3, -0.7, 0.6]], te: [-30, 8], via: 1 },
  mano: { a: [0.05, 0.42, 0.2], su: [0.2, 0.5, -0.84], fr: [0.05, -0.84, -0.5], m: [[-0.22, 0.09, -0.5], [0.44, 0.09, -0.46]], g: [[-0.9, 0.35, 0.45], [0.9, 0.5, 0.3]], p: [[-0.14, 0.13, 0.33], [0.2, 0.13, 0.27]], gi: [[-0.2, -0.6, -0.9], [0.3, -0.6, -0.9]], sc: [[0, -0.6, -0.8], [0, -0.6, -0.8]], as: [[-0.4, -0.1, 0.9], [0.4, -0.1, 0.9]], te: [-30, 18], via: 1 },
  // sul fianco, un ginocchio raccolto, un braccio sotto il viso: nessuno cade dritto come un'asse
  steso: { a: [0.12, 0.12, 0.04], su: [0.34, 0.03, -0.94], fr: [0.5, -0.85, 0.16], m: [[-0.2, 0.07, -0.86], [0.6, 0.07, -0.3]], g: [[-1, 0.25, 0.1], [1, 0.4, 0.2]], p: [[-0.12, 0.07, 0.86], [0.42, 0.08, 0.58]], gi: [[-1, 0.12, -0.2], [1, 0.1, -0.7]], sc: [[-0.75, -0.25, 0.6], [0.8, -0.2, 0.55]], as: [[-0.6, 0.02, 0.8], [0.5, 0.02, 0.86]], te: [2, 46], via: 1 },
}
const sfuma = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }
const NOMI = ['a', 'su', 'fr', 'te'], COPPIE = ['m', 'g', 'p', 'gi', 'sc', 'as']
const tieni = () => ({ a: [0, 0, 0], su: [0, 0, 0], fr: [0, 0, 0], te: [0, 0], ...Object.fromEntries(COPPIE.map((n) => [n, [[0, 0, 0], [0, 0, 0]]])), via: 0 })

/** Il corpo che passa da una posizione all'altra. Memoria presa una volta sola. */
export class Corpo3 {
  constructor() { this.da = tieni(); this.ora = tieni(); this.a = null; this.t = 1; this.dura = 1; this.c = { k: 0, sganci: [0, 0], cadute: [0, 0], sciVia: [{ p: [0, 0, 0], giro: 0 }, { p: [0, 0, 0], giro: 0 }], astaVia: [{ p: [0, 0, 0], d: [0, -1, 0] }, { p: [0, 0, 0], d: [0, -1, 0] }], s: 0, t: 9, lato: 1, causa: 'riposo' } }
  static copia(da, a) { for (const n of NOMI) for (let i = 0; i < da[n].length; i++) a[n][i] = da[n][i]; for (const n of COPPIE) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) a[n][j][i] = da[n][j][i]; a.via = da.via }
  /** Comincia ad andare verso una posizione, in `dura` secondi. */
  vai(nome, dura = 0.5) { if (this.nome === nome) return; const B = POSE[nome]; if (!this.a) Corpo3.copia(B, this.ora); Corpo3.copia(this.ora, this.da); this.a = B; this.nome = nome; this.t = 0; this.dura = dura }
  passo(dt) {
    if (!this.a) return; this.t = Math.min(1, this.t + dt / this.dura); const A = this.da, B = this.a, O = this.ora, T = this.t, corpo = sfuma(T * 1.25), mani = sfuma(T) + 0.05 * Math.sin(Math.PI * Math.max(0, T - 0.55) / 0.45), testa = sfuma(T * 1.3 - 0.3); let k = corpo; const f = (a, b) => a + (b - a) * k // il bacino guida, le mani arrivano dopo e vanno un filo oltre, la testa segue
    for (const n of NOMI) { k = n === 'te' ? testa : corpo; for (let i = 0; i < O[n].length; i++) O[n][i] = f(A[n][i], B[n][i]) } for (const n of COPPIE) { k = n === 'm' || n === 'g' || n === 'as' ? mani : corpo; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) O[n][j][i] = f(A[n][j][i], B[n][j][i]) } k = sfuma(T); O.via = f(A.via, B.via)
    const q = (this.vivo = (this.vivo ?? 0) + dt), s = this.t * (O.a[1] > 0.6 ? 1 : 0.45), r = Math.sin(q * 1.7); O.su[2] += 0.014 * r * s; O.m[0][1] += 0.004 * r * s; O.m[1][1] += 0.004 * r * s; O.a[0] += 0.008 * Math.sin(q * 0.6) * s; O.te[1] += 3 * Math.sin(q * 0.47) * s // respiro, peso da un piede all'altro
  }
  /** Da dare allo sciatore. k: quanto la posizione prende il posto di quella sciata. */
  caduto(k = 1) { const C = this.c, O = this.ora; C.k = k; for (const n of NOMI) C[n] = O[n]; for (const n of COPPIE) C[n] = O[n]; C.sganci[0] = C.sganci[1] = O.via; C.cadute[0] = C.cadute[1] = O.via; return C }
  /** Via dagli occhi: mentre si cammina col vassoio sci e bastoni restano al banco. */
  nascondi() { this.c.nascosta = true; for (const v of [...this.c.sciVia, ...this.c.astaVia]) v.p = [v.p[0], -9, v.p[2]] }
  /** Dove riposano sci e bastoni quando non sono addosso: 'banco' o 'neve'. */
  posa(dove) {
    const C = this.c, n = dove === 'banco'; C.dove = dove; C.nascosta = false
    ;[[1.02, 0.012, 0.05], [1.16, 0.012, -0.02]].forEach((p, i) => { const q = n ? p : [i ? 1.12 : -0.7, 0.012, i ? -0.28 : -0.1]; C.sciVia[i].p = q; C.sciVia[i].giro = n ? 0.06 * (i ? 1 : -1) : i ? 0.45 : -0.5 })
    ;[[-0.62, 1.12, -0.36], [-0.72, 1.12, -0.34]].forEach((p, i) => { C.astaVia[i].p = n ? p : [i ? 1.42 : -0.85, 0.045, i ? 0.1 : 0.1]; C.astaVia[i].d = n ? [-0.08 - 0.05 * i, -0.96, 0.27] : i ? [0.5, 0.01, 0.86] : [-0.3, 0.01, 0.95] })
  }
}
