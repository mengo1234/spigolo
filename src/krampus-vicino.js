// Che cosa fa il corpo di un Krampus quando qualcuno gli passa vicino. Chi fa che cosa, e quando, lo decide krampus-accorge.js: qui c'è solo come si muove.
// Sono gesti piccoli: non fermano chi cammina, e quasi tutti (`seduto`) si fanno anche sulla panca o a tavola. u = secondi, k = quanto conta adesso, m = quello che gli serve, K = le sue Mosse.
import { B, liscio } from './movimenti.js'
import { arto, gobba, piu, verso } from './krampus-attrezzi.js'

const { sin, min, max, abs } = Math
/** Quanto resta un gesto che dura finché ci sei: gli tolgono il motivo e si scioglie. */
const finche = (K, m, u, minimo, resta) => { if (u > minimo && !resta) K.finisci(m) }

export const GESTI_VICINO = {
  /** Il mento su, una volta sola: ti ha visto, non si scomoda. */
  mento: { dura: 1.5, entra: .15, seduto: true, varia: true, posa(K, c, u, k, m) { const a = gobba(.05, .30, .42, .95, u) * k * (m.amp ?? 1), giu = gobba(.5, .8, .9, 1.4, u) * k; piu(c, a, { tx: -15, sx: -3, spL: 3, spR: 3 }); piu(c, giu, { tx: 5 }); K.occhiSu(K.tu, k * .5 * (1 - a)); verso(c, k, { broncio: .25, sorriso: .15 }) } },
  /** Si sporge verso di te e annusa, due o tre tirate corte. */
  annusa: { dura: 3.1, seduto: true, varia: true, segue(K, dt, u, m) { if (u < 2) K.peso(.35) }, posa(K, c, u, k, m) {
    const g = gobba(.1, .75, 2.1, 2.9, u) * k * (m.amp ?? 1), n = (m.n ??= 2 + K.dado(2)), t = (u - .8) / .42, tira = t > 0 && t < n ? max(0, sin((t % 1) * Math.PI)) ** 2 : 0; piu(c, g, { sx: 13, tx: -9, bz: K.stare === 'piedi' ? .05 : .02 }); piu(c, tira * k, { tx: -5, spL: 6, spR: 6, sx: -2 }); K.occhiSu(K.tu, k * .55); verso(c, k, { stupore: .25 * (1 - tira), bocca: 0, broncio: .35 + .4 * tira }) } },
  /** Abbassa la testa e fa vedere le corna, come un montone: due scosse, e i campanacci rispondono. */
  corna: { dura: 2.4, seduto: true, varia: true, cattiva: true, segue(K, dt, u, m) { for (const q of [.62, 1.02]) if (u > q && !(m.n >= q)) { m.n = q; K.colpetto(.75 * (m.amp ?? 1)) } }, posa(K, c, u, k, m) {
    const g = gobba(.08, .5, 1.35, 1.9, u) * k, w = sin((u - .5) * 15) * gobba(.5, .62, 1.05, 1.35, u) * k * (m.amp ?? 1); piu(c, g, { tx: 19, sx: 9, ginocchia: .05, spL: 5, spR: 5, bz: -.03 }); piu(c, 1, { tz: 13 * w, sz: 3.5 * w, sy: 3 * w }); verso(c, g, { broncio: 1, sorriso: 0, bocca: .35 * abs(w) }) } },
  /** Braccia incrociate, peso su una gamba, e da lì non si sposta finché non te ne vai. */
  braccia: { dura: 1e9, entra: .45, lascia: .6, varia: true, cattiva: true, segue(K, dt, u, m) { K.peso(.3); finche(K, m, u, 2.2, K.lontano() < 5 && (K.cura ?? 0) > .1 && K.v < .3) }, posa(K, c, u, k, m) {
    const s = K.seme & 1 ? 1 : -1, a = liscio(0, .5, u) * k, b = liscio(.12, .62, u) * k, lento = sin(u * .7 + K.seme); arto(c, 0, a, [-.10, 1.18, .245], [-.96, .22, -.12], [0, .1, -1], .35, [.85, -.7, .25]); arto(c, 1, b, [-.10, 1.235, .285], [-.94, .30, -.16], [0, .2, -1], .45, [.85, -.6, .3])
    piu(c, a, { sx: -5, tx: -5 + 1.5 * lento, bx: .035 * s, brz: 4 * s, sz: -4 * s, tz: 3 * s + 2 * lento }); verso(c, k, { broncio: .8, sorriso: 0 }) } },
  /** Di colpo: spalle su, busto indietro, le mani partono da sole. Poi capisce chi è, e gli secca. */
  sussulto: { dura: 2.5, entra: .07, seduto: true, varia: true, segue(K, dt, u, m) { if (!m.n) { m.n = 1; K.colpetto(1.2 * (m.amp ?? 1)) } if (K.stare === 'piedi') { K.impulso(-.9 * gobba(0, .08, .16, .42, u)); if (u > .18) K.voltaVerso(K.tu, .95) } }, posa(K, c, u, k, m) {
    const a = gobba(0, .10, .22, .75, u) * k * (m.amp ?? 1), poi = gobba(.8, 1.2, 1.7, 2.4, u) * k; piu(c, a, { sx: -11, tx: -6, spL: 15, spR: 15, ginocchia: .05, bz: -.03 }); for (const i of [0, 1]) arto(c, i, a * .8, [.30 + .05 * i, 1.24 + .07 * i, .28], [.15, .85, .5], [-.2, .1, 1], .1, [.9, -.7, -.2])
    piu(c, poi, { sx: 4, tx: 5, spL: -3, spR: -3 }); if (u > .12) K.occhiSu(K.tu, k * .9 * liscio(.12, .4, u)); verso(c, k, { stupore: a, broncio: poi, bocca: .7 * a, sorriso: 0 }) } },
  /** Una gomitata a chi ha di fianco: guarda un po' chi c'è. m.lato: +1 alla sua sinistra. */
  gomito: { dura: 2.1, seduto: true, varia: true, segue(K, dt, u, m) { if (u > .52 && !m.n) { m.n = 1; K.colpetto(.3); K.esce('gomito', { a: m.a }) } }, posa(K, c, u, k, m) {
    const s = m.lato ?? 1, i = s > 0 ? 0 : 1, su = gobba(.05, .34, .42, .56, u) * k, da = gobba(.42, .54, .66, 1.05, u) * k, cenno = gobba(.95, 1.25, 1.5, 2.0, u) * k; arto(c, i, max(su, da), [.13, 1.13, .22], [-.9, .2, .35], [0, 0, -1], .8, [1, -.15 - .3 * su, -.5]); piu(c, da, { sz: -7 * s, bx: .05 * s, sy: 6 * s }); piu(c, su, { sz: 3 * s })
    if (u < .95) piu(c, gobba(.1, .35, .6, .95, u) * k, { ty: 22 * s }); piu(c, cenno, { tx: -7, tz: 5 * s }); verso(c, k, { sorriso: .55, broncio: 0 }) } },
  /** A tavola: gli avambracci chiusi attorno alla scodella, e ti guarda da sotto. */
  ripara: { dura: 1e9, entra: .25, lascia: .7, seduto: true, varia: true, segue(K, dt, u, m) { finche(K, m, u, 1.8, K.lontano() < 3 && (K.cura ?? 0) > .1 && u < 14) }, posa(K, c, u, k) {
    if (K.stare === 'piedi') return; const y = (K.posto?.tavolo ?? .76) / c.k + .09, t = .012 * sin(u * 1.3); piu(c, k, { sx: 15, tx: 1, spL: 9, spR: 9 }); arto(c, 0, k, [-.06, y, .50 + t], [-.92, 0, .38], [0, -.35, -1], .4, [1, -.2, .1], 1); arto(c, 1, k, [-.09, y + .035, .44 + t], [-.92, 0, .38], [0, -.35, -1], .4, [1, -.2, .1], 1); K.occhiSu(K.tu, k * .9); verso(c, k, { broncio: 1, sorriso: 0 }) } },
  /** Ti è passato addosso con gli sci: la neve dal petto, poi dalla spalla, e una scrollata. */
  spolvera: { dura: 3.4, seduto: true, varia: true, segue(K, dt, u, m) { if (u > 2.35 && !m.n) { m.n = 1; K.colpetto(.9) } }, posa(K, c, u, k, m) {
    const i = m.i ??= K.dado(2), j = 1 - i, w = sin(u * 13), a = gobba(0, .35, 1.05, 1.4, u) * k, b = gobba(1.0, 1.4, 2.0, 2.35, u) * k, sc = gobba(2.25, 2.4, 2.8, 3.2, u) * k; arto(c, i, a, [.02 + .02 * w, 1.22 - .07 * abs(w), .22 + .03 * w], [-.85, .35, .2], [0, 0, -1], .15, [.9, -.7, 0]); arto(c, j, b, [-.20, 1.42 - .05 * w, .12 + .03 * w], [-.75, .55, -.3], [0, -.6, -.8], .15, [.6, -.5, .6])
    piu(c, a, { tx: 14, sx: 5 }); piu(c, b, { ty: j ? 25 : -25, tx: 8 }); piu(c, sc, { sy: 9 * sin(u * 17), tz: 8 * sin(u * 17 + .7), sx: 4 }); verso(c, k, { broncio: .9, sorriso: 0, bocca: .2 * sc }) } },
  /** Passa pure: un braccio apre la strada, un po' per scherzo. */
  prego: { dura: 2.6, varia: true, seduto: true, posa(K, c, u, k, m) {
    const i = m.i ??= K.tu && K.daCheParte() > 0 ? 1 : 0, s = i ? -1 : 1, a = gobba(.05, .5, .6, 1.0, u) * k, b = gobba(.5, 1.05, 1.7, 2.4, u) * k; arto(c, i, a, [.12, 1.22, .30], [-.5, .5, .7], [0, .5, -.8], .1, [.9, -.7, -.1]); arto(c, i, b, [.58, 1.06, .20], [.9, -.1, .4], [.1, .95, .2], .1, [.5, -.8, -.5]); piu(c, b, { sx: 8, tx: 5, sz: 4 * s, sy: -7 * s }); K.occhiSu(K.tu, k * .6); verso(c, k, { sorriso: .7, broncio: 0 }) } },
  /** L'uscita è di là. */
  via: { dura: 2.7, seduto: true, varia: true, cattiva: true, posa(K, c, u, k, m) {
    const i = m.i ??= K.dado(2), s = i ? -1 : 1, a = gobba(.05, .42, 1.7, 2.4, u) * k, scatto = gobba(.9, 1.0, 1.05, 1.25, u) * k; arto(c, i, a, [.50 + .06 * scatto, 1.36 + .03 * scatto, .18], [.92, .12, -.2], [0, -1, .1], 0, [.4, -1, -.2]); c.T[(i ? B.R : B.L) + 13] += (.9 - c.T[(i ? B.R : B.L) + 13]) * a * .6; piu(c, a, { sy: -5 * s, tx: -4 }); piu(c, scatto, { tz: -6 * s, tx: 5 }); K.occhiSu(K.tu, k * .8); verso(c, k, { broncio: 1, sorriso: 0, bocca: .5 * scatto }) } },
}
