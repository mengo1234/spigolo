// I gesti della battaglia a palle di neve: presa in faccia, presa addosso, raccoglierla, pigiarla e tirarla. Chi li chiede è krampus-palle.js.
// u = secondi, k = quanto conta adesso, m = quello che gli serve, K = le sue Mosse.
import { B, liscio } from './movimenti.js'
import { arto, gobba, piu, verso } from './krampus-attrezzi.js'
import { PALLE } from './krampus-palle.js'

const { sin, max, min, PI } = Math, PARTE = PALLE.parte
/** Si scrolla come un cane bagnato: la testa per prima, poi le spalle, in ritardo. da, a: secondi. */
function scrolla(K, c, u, k, da, a) { const g = gobba(da, da + .22, a - .3, a, u) * k, w = (u - da) * 23; piu(c, g, { tz: 25 * sin(w), ty: 22 * sin(w - .7), sy: 17 * sin(w - 1.5), sz: 7 * sin(w - 1.9), spL: 12 * sin(w - 1.2), spR: -12 * sin(w - 1.2), sx: 17, tx: 11, ginocchia: .08, largo: .05 }); verso(c, g, { bocca: .25, broncio: .4 }) }
/** Mentre si scrolla la neve vola via: un cenno ogni tanto, la scena ci mette i granelli. */
const spruzza = (K, u, m, da, a) => { if (u > da && u < a && u - (m.s ?? 0) > .07) { m.s = u; K.esce('scrolla', {}); if (!m.c || u - m.c > .2) { m.c = u; K.colpetto(.55) } } }

export const GESTI_NEVE = {
  /** In faccia: la testa va via col colpo, una mano leva la neve dagli occhi, poi si scrolla. */
  neveTesta: { dura: 3.0, entra: .05, seduto: true, varia: true, segue(K, dt, u, m) { if (!m.n) { m.n = 1; K.colpetto(.8) } for (const q of [.74, .98, 1.22]) if (u > q && !(m.p >= q)) { m.p = q; K.esce('scrolla', { poca: true, viso: true }) } spruzza(K, u, m, 1.75, 2.6) }, posa(K, c, u, k, m) {
    const giro = c.giro, av = m.dietro ? 1 : -1, lat = (m.x_ ?? 0) * Math.cos(giro) - (m.z_ ?? 0) * sin(giro), colpo = liscio(0, .07, u) * (1 - liscio(.16, .62, u)) * (m.amp ?? 1), i = m.i ??= K.dado(2), pulisce = gobba(.42, .72, 1.35, 1.7, u) * k, w = sin(max(0, u - .72) * 9)
    piu(c, colpo, { tx: 25 * av, sx: 9 * av, tz: -20 * lat, sz: -7 * lat, bz: .05 * av }); piu(c, gobba(.1, .3, 1.4, 1.75, u) * k, { tx: 15, sx: 7, spL: 9, spR: 9 }); verso(c, gobba(0, .08, 1.3, 1.7, u) * k, { stupore: u < .5 ? .7 : 0, broncio: .8, bocca: u < .5 ? .45 : .1 })
    arto(c, i, pulisce, [.05 + .07 * w, 1.56 - .05 * w, .27], [-.75, .62, .1], [0, .05, -1], .3, [1, -.35, .1]); scrolla(K, c, u, k, 1.7, 2.75) } },
  /** Addosso: si guarda dove l'ha preso, due manate, e una scrollata di spalle. */
  neveCorpo: { dura: 2.3, entra: .07, seduto: true, varia: true, segue(K, dt, u, m) { if (!m.n) { m.n = 1; K.colpetto(.6) } for (const q of [.78, 1.02]) if (u > q && !(m.p >= q)) { m.p = q; K.esce('scrolla', { poca: true }); K.colpetto(.3) } spruzza(K, u, m, 1.5, 1.95) }, posa(K, c, u, k, m) {
    const giro = c.giro, av = m.dietro ? 1 : -1, lat = (m.x_ ?? 0) * Math.cos(giro) - (m.z_ ?? 0) * sin(giro), colpo = liscio(0, .08, u) * (1 - liscio(.14, .6, u)) * (m.amp ?? 1), basso = m.dove === 'coscia', i = m.i ??= lat > .15 ? 1 : lat < -.15 ? 0 : K.dado(2); piu(c, colpo, { sx: 21 * av, tx: -11 * av, sy: 20 * lat, sz: -12 * lat, bz: .08 * av })
    if (m.dietro) { piu(c, gobba(.1, .3, .9, 1.4, u) * k, { spL: 14, spR: 14, tx: 9 }) } else { const g = gobba(.25, .5, 1.1, 1.45, u) * k, w = sin(max(0, u - .6) * 26 * .5) ** 2; piu(c, g, { tx: 33, sx: basso ? 34 : 17 }); arto(c, i, g, basso ? [.13, .86, .27 + .10 * w] : [.02, 1.20, .25 + .17 * w], basso ? [-.1, -.9, .3] : [-.85, .15, .1], [0, 0, -1], .12, [1, -.2, -.1]) } verso(c, k, { broncio: .55 }); scrolla(K, c, u, k * .85, 1.42, 2.1) } },
  /** Ha la neve sulle spalle e non ne può più: pianta i piedi, abbassa la testa e si scrolla tutto. */
  scrollata: { dura: 2.1, entra: .15, lascia: .45, seduto: true, varia: true, segue(K, dt, u, m) { spruzza(K, u, m, .5, 1.45) }, posa(K, c, u, k, m) { const f = m.forza ?? 1; piu(c, gobba(.05, .4, 1.5, 1.95, u) * k, { sx: 10, tx: 12, largo: .05, ginocchia: .05, spL: 6, spR: 6 }); scrolla(K, c, u, k * f, .38, 1.65); verso(c, k * gobba(1.5, 1.7, 1.9, 2.1, u), { sorriso: .3 }) } },
  /** Si china, raccoglie a due mani, pigia la palla contro il petto, carica e tira. La palla la mette la scena (dovePalla). Se lo colpisci a metà si interrompe, e la palla non parte. */
  pallata: { dura: PALLE.gesto, entra: .14, lascia: .5, varia: true, esatto: true, cattiva: true, segue(K, dt, u, m) {
    K.voltaVerso(K.tu, .8); if (u > .46 && !m.n) { m.n = 1; K.colpetto(.5); K.esce('raccoglie', {}) } for (const q of [1.08, 1.32, 1.54]) if (u > q && !(m.p >= q)) { m.p = q; K.esce('pigia', {}) } if (u > 1.84 && u < 2.1) K.impulso(.55); if (u >= PARTE && !m.via) { m.via = true; K.esce('lancia', { mira: m.mira ?? .7 }); K.colpetto(.9) } }, posa(K, c, u, k, m) {
    const giu = gobba(.04, .42, .60, .98, u) * k, pigia = gobba(.70, 1.0, 1.58, 1.80, u) * k, w = sin(liscio(.98, 1.62, u) * PI * 3) ** 2, carica = gobba(1.56, 1.86, 1.94, 2.10, u) * k, tira = gobba(1.96, PARTE, 2.2, 2.44, u) * k, dopo = gobba(2.14, 2.36, 2.5, 2.95, u) * k
    K.occhiSu(K.tu, k * (1 - giu) * (pigia > .5 ? .55 : .9)); const alta = min(.5, m.neve ?? 0), q = 1 - 1.3 * alta /* chi è affondato ha la neve già alle ginocchia: si china meno */; piu(c, giu * q, { sx: 76, tx: -24, bz: -.25, ginocchia: .54, largo: .05 }); piu(c, pigia, { sx: 7, tx: 9 - 5 * w })
    for (const i of [0, 1]) { arto(c, i, giu, [.09, .17 + alta, .50], [-.25, -.75, .6], [-.75, .45, .3], .5, [1, .35, -.3], 1); arto(c, i, pigia, [.075 - .022 * w, 1.20 + .015 * sin(u * 9), .31], [-.15, .45, .85], [-1, 0, 0], .42 + .2 * w, [1, -.5, -.25]) }
    piu(c, carica, { sy: -34, sx: -9, sz: 5, bz: -.07, ty: 26 }); piu(c, tira, { sy: 27, sx: 17, bz: .09, ty: -18 }); piu(c, dopo, { sy: 20, sx: 21, bz: .06, ty: -10, tx: -10 })
    arto(c, 0, max(carica, tira * .6), [.14, 1.36, .44], [-.1, .1, 1], [0, -1, 0], .15, [1, -.3, 0]); arto(c, 1, carica, [.40, 1.62, -.20], [.1, .9, -.35], [-.1, .35, .95], .55, [.9, .1, -.5]); arto(c, 1, tira, [.17, 1.60, .56], [-.1, .35, .95], [0, -.9, .4], .15, [1, .2, 0]); arto(c, 1, dopo, [-.08, .98, .44], [-.5, -.6, .6], [-.3, -.6, -.7], .2, [1, .1, 0])
    verso(c, k, { broncio: .35, sorriso: .35 * min(1, pigia + dopo) }); verso(c, tira, { bocca: .45 }) } },
}
const A = {}, C = {}, D = {}
/** Dov'è la palla che sta facendo o che ha in mano: { x, y, z, r } nel sistema del corpo (il villaggio), o null. */
export function dovePalla(K) {
  const s = K.strati.find((s) => s.nome === 'pallata' && !s.via); if (!s || s.u < .46 || s.m.via) return null; const P = K.c.posa, mano = (o, n) => { const M = P.M[n[0]]; return P.punto(o, n, M.d[0] * .105 + M.n[0] * .055, M.d[1] * .105 + M.n[1] * .055, M.d[2] * .105 + M.n[2] * .055) }
  mano(A, 'R_Hand'); mano(C, 'L_Hand'); const q = liscio(1.56, 1.74, s.u), a = .5 + .5 * q; D.x = C.x + (A.x - C.x) * a; D.y = C.y + (A.y - C.y) * a; D.z = C.z + (A.z - C.z) * a; D.r = .03 + .052 * liscio(.46, 1.5, s.u); D.sciolta = s.u < 1; return D
}
