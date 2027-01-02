// Come i Krampus tengono e usano la loro roba: mazza, verghe, forcone, catena, pala, slittino, fionda, vecchio fucile e corno (i modelli: krampus-armi.js).
// Si decide dove sta l'arma e com'è girata, e da lì si ricavano le due mani: così il manico resta nei pugni in ogni momento.
// Sistema dell'arma: origine nel pugno che la comanda; Y verso la testa del manico, Z la faccia che colpisce (fucile, fionda e corno guardano verso −Z).
// Botte da commedia: di piatto e di manico, mai di punta. Mai contro bambini, allievi e maestri (`cattiva`).
import { B, liscio } from './movimenti.js'

const { hypot, min, max, sin } = Math, lerp = (a, b, k) => a + (b - a) * k
const croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, scala = (a, k) => [a[0] * k, a[1] * k, a[2] * k], somma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const gobba = (a, b, c, d, u) => liscio(a, b, u) * (1 - liscio(c, d, u))

/** Il centro del pugno chiuso rispetto al polso: metri lungo le dita e verso il palmo (misurati sullo scheletro). */
export const PUGNO = [.084, .028]
/** Le prese: dove (metri nel sistema dell'arma), asse verso il pollice, palmo. Le stesse di CARTA in krampus-armi.js. capo: la mano che comanda (0 sinistra, 1 destra). porta: da dove la prende. */
const Y = [0, 1, 0], X = [1, 0, 0], XM = [-1, 0, 0]
export const PRESE = {
  mazza: { capo: 1, porta: 'cintura', 1: [[0, 0, 0], Y, X] },
  verghe: { capo: 1, porta: 'schiena', 1: [[0, 0, 0], Y, X] },
  forcone: { capo: 1, porta: 'accanto', 1: [[0, 0, 0], Y, X], 0: [[0, .52, 0], Y, [0, 0, -1]] },
  catena: { capo: 1, porta: 'spalla', 1: [[0, 0, 0], X, [0, -1, 0]] },
  pala: { capo: 1, porta: 'accanto', 1: [[0, 0, 0], Y, X], 0: [[0, .42, 0], Y, XM] },
  slittino: { capo: 1, porta: 'schiena', 1: [[0, 0, 0], X, [0, 0, 1]], 0: [[.10, -.36, 0], X, [0, 1, 0]] },
  fionda: { capo: 0, porta: 'cintura', 0: [[0, 0, 0], Y, X] },
  fucile: { capo: 1, porta: 'schiena', 1: [[0, 0, 0], uno([0, .35, -.94]), XM], 0: [[0, -.005, -.30], [0, 0, -1], Y] },
  corno: { capo: 1, porta: 'cintura', 1: [[0, 0, 0], uno([0, -.3, .95]), XM] } /* il pollice verso la bocca: la mano lo regge da sotto e il braccio non copre gli occhi */,
}
/** Dove sta la roba prima della lite, nel corpo di chi la porta (x: + dalla parte della mano che la prende). */
const POSTI = { cintura: [.25, .97, -.10], schiena: [.25, 1.55, .08], spalla: [.13, 1.50, .06], accanto: [.44, 1.02, .14] }

/** Le pose: o il pugno che comanda, y e z i versi dell'arma, c quanto ci mette il corpo. +x è la sinistra di chi la tiene. g guardia, c caricata, m a metà strada, h il colpo, d dopo. */
const POSE = {
  mazza: { g: { o: [-.27, 1.03, .24], y: [-.05, .75, .66], z: [0, -.66, .75] }, c: { o: [-.31, 1.58, .00], y: [.15, .45, -.88], z: [0, .88, .45], c: { sy: -20, sx: -8, bz: -.05, ginocchia: .03, spR: 9 } }, m: { o: [-.25, 1.63, .25], y: [.1, .95, .3], z: [0, -.3, .95], c: { sy: -4, sx: 0 } }, h: { o: [-.09, 1.27, .47], y: [.12, .25, .96], z: [0, -.96, .25], c: { sy: 18, sx: 15, bz: .08, ginocchia: .06 } }, d: { o: [.05, .99, .36], y: [.4, -.35, .85], z: [.1, -.9, -.4], c: { sy: 24, sx: 20, bz: .06, ginocchia: .07 } } },
  verghe: { g: { o: [-.27, 1.05, .23], y: [-.1, .85, .5], z: [0, -.5, .85] }, c: { o: [-.42, 1.37, .00], y: [-.35, .75, -.55], z: [-.1, .55, .82], c: { sy: -22, sx: -4, bx: -.03, bz: -.03 } }, m: { o: [-.41, 1.14, .28], y: [-.8, .2, .55], z: [.5, .1, .85], c: { sy: -2 } }, h: { o: [-.15, 1.00, .45], y: [-.1, -.15, 1], z: [1, 0, .1], c: { sy: 18, sx: 10, bz: .06, ginocchia: .05 } }, d: { o: [.09, .99, .33], y: [.8, -.1, .6], z: [.6, 0, -.8], c: { sy: 27, sx: 9, bz: .04, ginocchia: .05 } } },
  forcone: { g: { o: [-.29, 1.00, -.04], y: [.36, .24, .90], z: [0, -1, .2], c: { sy: -16 } }, c: { o: [-.33, 1.04, -.16], y: [.35, .18, .92], z: [0, -1, .15], c: { sy: -27, sx: -3, bz: -.08, ginocchia: .05 } }, m: { o: [-.28, 1.09, -.03], y: [.28, .15, .95], z: [0, -1, .14], c: { sy: -12, sx: 5 } }, h: { o: [-.22, 1.14, .09], y: [.20, .11, .97], z: [0, -1, .1], c: { sy: -3, sx: 14, bz: .12, ginocchia: .07 } }, d: { o: [-.24, 1.10, .04], y: [.24, .15, .96], z: [0, -1, .14], c: { sy: -8, sx: 9, bz: .07, ginocchia: .05 } } },
  pala: { g: { o: [-.15, .96, .25], y: [.25, .85, .40], z: [0, -.55, .8] }, c: { o: [-.17, 1.12, .15], y: [-.32, .90, -.12], z: [.3, .2, .92], c: { sy: -30, sx: -4, bx: -.04, bz: -.04, ginocchia: .04 } }, m: { o: [-.06, 1.06, .22], y: [-.56, .58, .58], z: [.75, .1, .6], c: { sy: -10, sx: 4 } }, h: { o: [.00, 1.03, .20], y: [-.12, .33, .93], z: [1, 0, .1], c: { sy: 14, sx: 12, bz: .08, ginocchia: .06 } }, d: { o: [.00, 1.04, .24], y: [.36, .46, .72], z: [.75, -.1, -.6], c: { sy: 27, sx: 8, bz: .05, ginocchia: .05 } } },
  catena: { g: { o: [-.30, 1.03, .22], y: [0, 1, .1], z: [0, -.1, 1] }, c: { o: [-.40, 1.56, .00], y: [0, .3, .95], z: [0, .95, -.3], c: { sy: -24, sx: -6, bx: -.03, bz: -.04, spR: 9 } }, m: { o: [-.42, 1.30, .28], y: [0, .85, .5], z: [.1, -.4, .9], c: { sy: -4 } }, h: { o: [-.07, 1.03, .45], y: [0, 1, .2], z: [.4, -.2, .9], c: { sy: 18, sx: 13, bz: .08, ginocchia: .08 } }, d: { o: [.16, 1.05, .29], y: [0, 1, 0], z: [.9, -.1, .4], c: { sy: 28, sx: 10, bz: .05, ginocchia: .06 } } },
  slittino: { g: { o: [0.04, 1.31, 0.34], y: [0, 1, -.1], z: [0, .1, 1], c: { ginocchia: .03, sx: 4 } }, c: { o: [0.03, 1.28, 0.35], y: [0, 1, -.06], z: [0, .06, 1], c: { sx: -5, bz: -.08, ginocchia: .07 } }, m: { o: [0.04, 1.30, 0.35], y: [0, 1, -.1], z: [0, .1, 1], c: { sx: 5 } }, h: { o: [0.05, 1.30, 0.43], y: [0, 1, .12], z: [0, -.12, 1], c: { sx: 14, bz: .13, ginocchia: .07 } }, d: { o: [0.05, 1.29, 0.39], y: [0, 1, 0], z: [0, 0, 1], c: { sx: 9, bz: .08, ginocchia: .05 } }, para: { o: [0.05, 1.42, 0.32], y: [0, 1, -.2], z: [0, .2, 1], c: { sx: 10, tx: 12, bz: -.03, ginocchia: .12, spL: 9, spR: 9 } } },
  fionda: { g: { o: [.25, 1.05, .26], y: [0, 1, .15], z: [0, .15, -1] }, c: { o: [.08, 1.44, .52], y: [-.12, 1, 0], z: [0, 0, -1], c: { sy: -22, sx: -2, tz: -6, ty: 6 } }, h: { o: [.08, 1.45, .51], y: [-.12, 1, .12], z: [0, .12, -1], c: { sy: -20, sx: 0 } }, d: { o: [.09, 1.42, .49], y: [-.1, 1, -.1], z: [0, -.1, -1], c: { sy: -14, tx: -5 } } },
  fucile: { g: { o: [-.20, 1.01, .10], y: [-.2, .9, -.35], z: [-.55, -.35, -.75] }, c: { o: [-.11, 1.44, .27], y: [0, 1, 0], z: [0, 0, -1], c: { bry: -14, sy: -24, ty: 26, tz: -9, tx: 6, sx: 4, ginocchia: .03 } }, h: { o: [-.12, 1.47, .20], y: [0, .97, -.24], z: [0, -.24, -.97], c: { bry: -16, sy: -30, ty: 24, sx: -7, bz: -.07, ginocchia: .05 } }, d: { o: [-.12, 1.40, .23], y: [0, .99, -.1], z: [0, -.1, -1], c: { bry: -12, sy: -22, ty: 22, sx: -2, bz: -.03 } } },
  corno: { g: { o: [-.24, 1.08, .26], y: [0, .95, -.3], z: [.1, -.3, -.95] } },
}
POSE.fionda.m = POSE.fionda.c; POSE.fucile.m = POSE.fucile.c
/** Fra due pose: il punto dritto, i versi girati piano; il corpo segue. */
function fra(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const v = (n) => a[n].map((x, i) => lerp(x, b[n][i], k)), c = {}; for (const n of new Set([...Object.keys(a.c ?? {}), ...Object.keys(b.c ?? {})])) c[n] = lerp(a.c?.[n] ?? 0, b.c?.[n] ?? 0, k); return { o: v('o'), y: v('y'), z: v('z'), c } }
/** Il corpo ha un peso: la mano arriva un decimo di secondo dopo il bersaglio, quindi il bersaglio parte prima. */
const ANTICIPO = .115
/** La posa al tempo u di un colpo che si carica in T secondi e arriva a u = T. */
function strada(P, T, u) { const L = [[0, P.g], [T * .58, P.c], [T - .20, P.c], [T - .09, P.m], [T, P.h], [T + .20, P.d], [T + .42, P.d], [T + 1.05, P.g]]; let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const [a, p] = L[i], [b, q] = L[i + 1], k = min(1, max(0, (u - a) / (b - a || 1))); return fra(p, q, i === 3 || i === 4 ? k : k * k * (3 - 2 * k)) }

/** Una mano attorno a un punto: `a` verso il pollice, `n` il palmo, nello spazio della persona. */
function stringe(c, i, k, p, a, n, gomito, dita = .9) {
  if (k <= 0) return; const s = i ? -1 : 1, T = c.T, o = i ? B.R : B.L; n = uno(somma(n, a, -dot(n, a))); const d = i ? croce(n, a) : croce(a, n), w = somma(somma(p, d, -PUGNO[0]), n, -PUGNO[1]), v = [w[0], w[1], w[2], s * gomito[0], gomito[1], gomito[2], ...d, ...n, dita, .75]
  for (let j = 0; j < 14; j++) T[o + j] += (v[j] - T[o + j]) * k; const h = i ? B.mR : B.mL; T[h] += (1 - T[h]) * k
}
/** Mette corpo e mani attorno all'arma. sola: quanto resta attaccata l'altra mano. */
function tieni(c, k, id, p, sola = 1, corpo = 1) {
  const G = PRESE[id], zz = uno(p.z), xx = uno(croce(p.y, zz)), yy = croce(zz, xx), v = (a) => [xx[0] * a[0] + yy[0] * a[1] + zz[0] * a[2], xx[1] * a[0] + yy[1] * a[1] + zz[1] * a[2], xx[2] * a[0] + yy[2] * a[1] + zz[2] * a[2]]
  for (const n in p.c ?? {}) c.T[B[n]] += p.c[n] * k * corpo
  for (const i of [0, 1]) if (G[i]) { const [dove, asse, palmo] = G[i], su = p.o[1] > 1.35; stringe(c, i, i === G.capo ? k : k * sola, somma(p.o, v(scala(dove, 1 / c.k))), v(asse), v(palmo), i === G.capo ? (su ? [.95, -.45, -.3] : [.8, -.8, -.35]) : [.8, -.85, -.1]) }
}
/** In guardia: un filo mossa, mai immobile. */
const guardia = (K, id) => { const g = POSE[id].g, u = K.t * 1.7 + K.seme; return { ...g, o: [g.o[0] + .008 * sin(u * .7), g.o[1] + .012 * sin(u), g.o[2] + .008 * sin(u * 1.3)] } }
/** La mano libera, larga e pronta: fa da contrappeso. */
const libera = (c, i, k, su) => { const s = i ? -1 : 1, T = c.T, o = i ? B.R : B.L, v = [s * (.36 + .06 * su), 1.05 + .14 * su, .20, s * .9, -.6, -.4, s * .2, .15, .95, -s * .9, -.35, .1, .3, .25]; for (let j = 0; j < 14; j++) T[o + j] += (v[j] - T[o + j]) * k; T[i ? B.mR : B.mL] *= 1 - k }

/** A che distanza, fra i due corpi, ogni arma arriva addosso. Mani nude: 0,66. */
export const ARRIVO = { mazza: .98, verghe: 1.0, forcone: 1.10, pala: .86, slittino: .62, catena: 1.35 }
/** I gesti, nello stesso formato di GESTI in krampus-mosse.js. m.arma: quale; m.tempo: quanto dura la carica (secondi). */
export const GESTI_ARMI = {
  /** Va a prendere la sua roba e la porta in guardia. */
  impugna: { dura: 1.3, varia: true, cattiva: true, segue(K, dt, u, m) { m.arma ??= K.sua ?? 'mazza'; if (K.tu) K.voltaVerso(K.tu, .5); if (u > .55 && !m.presa) { m.presa = true; K.arma = m.arma; K.esce('inMano', { arma: m.arma }) } }, posa(K, c, u, k, m) {
    const id = m.arma; if (!PRESE[id]) return; const G = PRESE[id], i = G.capo, s = i ? -1 : 1, q = POSTI[G.porta], alto = q[1] > 1.3, va = gobba(0, .50, .60, 1.05, u) * k, T = c.T, o = i ? B.R : B.L, v = [s * q[0], q[1], q[2], s * 1, alto ? -.7 : -.6, alto ? .1 : -.4, ...(id === 'slittino' ? [0, .85, -.5, -s * .5, .4, .75] : [alto ? 0 : s * .1, alto ? -.3 : -.7, alto ? -.95 : .3, -s * .9, 0, alto ? .3 : -.3]), lerp(.15, .9, liscio(.42, .56, u)), .7]
    tieni(c, liscio(.62, 1.2, u) * k, id, guardia(K, id), liscio(.85, 1.25, u), 1 - liscio(0, 1, K.kArma ?? 0)); for (let j = 0; j < 14; j++) T[o + j] += (v[j] - T[o + j]) * va; T[i ? B.mR : B.mL] *= 1 - va; T[B.sy] += s * (alto ? 13 : q[2] < 0 ? 15 : -5) * va; T[B.sz] += -s * 5 * va; T[B.broncio] = lerp(T[B.broncio], 1, k); if (K.tu) K.occhiSu(K.tu, k) } },
  /** La rimette dov'era, senza levarti gli occhi di dosso. */
  ripone: { dura: 1.3, varia: true, segue(K, dt, u, m) { m.arma ??= K.arma; if (u > .60 && !m.via) { m.via = true; K.arma = null; K.esce('riposta', { arma: m.arma }) } }, posa(K, c, u, k, m) {
    const id = m.arma; if (!PRESE[id]) return; const G = PRESE[id], i = G.capo, s = i ? -1 : 1, q = POSTI[G.porta], alto = q[1] > 1.3, va = gobba(.05, .58, .66, 1.2, u) * k, T = c.T, o = i ? B.R : B.L, v = [s * q[0], q[1], q[2], s * 1, alto ? -.7 : -.6, alto ? .1 : -.4, ...(id === 'slittino' ? [0, .85, -.5, -s * .5, .4, .75] : [alto ? 0 : s * .1, alto ? -.3 : -.7, alto ? -.95 : .3, -s * .9, 0, alto ? .3 : -.3]), lerp(.9, .2, liscio(.58, .72, u)), .5]
    tieni(c, (1 - liscio(.05, .5, u)) * k, id, guardia(K, id), 1 - liscio(0, .3, u), 0); for (let j = 0; j < 14; j++) T[o + j] += (v[j] - T[o + j]) * va; T[i ? B.mR : B.mL] *= 1 - va; T[B.sy] += s * (alto ? 11 : 12) * va; if (K.tu) K.occhiSu(K.tu, k) } },
  /** Il colpo: si carica per m.tempo secondi, bene in vista, e arriva a u = tempo. */
  colpo: { dura: 2.2, varia: true, esatto: true, fine(K) { K.frusta = null }, cattiva: true, segue(K, dt, u, m) {
    m.arma ??= K.arma ?? 'mazza'; const T = m.tempo ??= .9, lontano = m.arma === 'fionda' || m.arma === 'fucile'; m.dura = T + (m.arma === 'fucile' ? 2.6 : 1.05); if (K.tu) K.voltaVerso(lontano ? K.tu : K.scarto(), u < T ? (lontano ? .75 : 1) : .3); if (!lontano && K.tu) { if (m.vicino) K.impulso((K.lontano() > m.vicino ? .9 : 0) * gobba(T - .24, T - .10, T, T + .14, u)); else K.affonda(ARRIVO[m.arma] ?? 1, u, T) } if (lontano && u > T && !m.dato) K.urto(-sin(K.c.giro), -Math.cos(K.c.giro), m.arma === 'fucile' ? .55 : .06)
    if (m.arma === 'catena') { const a = gobba(T * .30, T * .55, T - .34, T - .26, u), b = gobba(T - .28, T - .22, T, T + .06, u), si = sin(K.c.giro), co = Math.cos(K.c.giro), z = -20 * a + 95 * b, F = K.frusta ??= [0, 0, 0]; F[0] = si * z; F[1] = 11 * a + 14 * b; F[2] = co * z } if (u > T && !m.dato) { m.dato = u; K.esce('colpoArma', { arma: m.arma }); K.colpetto(m.arma === 'fionda' ? .15 : .9) } if (u > m.dura) K.finisci(m)
  }, posa(K, c, u, k, m) {
    const id = m.arma, P = POSE[id], T = m.tempo ?? .9; if (!P?.c) return; const p = strada(P, T, u + ANTICIPO * liscio(T * .5, T - .2, u)), f = m.amp ?? 1, g = P.g.c ?? {}, w = liscio(0, 1, K.kArma ?? 0), nomi = [...new Set([...Object.keys(p.c ?? {}), ...Object.keys(g)])], amp = { ...p, c: Object.fromEntries(nomi.map((n) => [n, (p.c?.[n] ?? 0) * f - (g[n] ?? 0) * w])) } /* la guardia sotto ha già messo la sua parte */, carica = gobba(0, T * .5, T - .15, T, u) * k; let sola = 1
    if (id === 'fucile') { const r = u - T - .75, q = m.apre = gobba(0, .35, 1.15, 1.5, r); sola = 1 - gobba(.35, .6, .85, 1.1, r); if (sola < 1) { const w = (1 - sola) * k, O = B.L, v = [.24, .99, .10, .9, -.6, -.5, -.2, -.8, .2, -.9, 0, -.3, .6, .5]; for (let j = 0; j < 14; j++) c.T[O + j] += (v[j] - c.T[O + j]) * w; c.T[B.mL] *= 1 - w } c.T[B.tx] += 13 * q * k }
    tieni(c, k, id, amp, sola); const G = PRESE[id]; if (!G[1 - G.capo] && id !== 'fionda') libera(c, 1 - G.capo, k, carica)
    if (id === 'fionda') { const tira = liscio(T * .18, T * .62, u) * (1 - liscio(T, T + .05, u)), via = gobba(T, T + .07, T + .3, T + .8, u), a = liscio(0, T * .4, u) * (1 - liscio(T + .4, T + 1, u)) * k, v = [-.06 - .05 * tira - .10 * via, 1.445 + .012 * tira, .44 - .29 * tira - .36 * via * 1, -.95, .10, -.5, .45, .1, .88, .8, -.2, -.55, .75 - .6 * via, .8 - .6 * via], O = B.R; for (let j = 0; j < 14; j++) c.T[O + j] += (v[j] - c.T[O + j]) * a; c.T[B.mR] += (1 - c.T[B.mR]) * a; m.tende = tira; c.T[B.occhi] = max(c.T[B.occhi], .35 * carica) }
    if (!(id in { fionda: 1, fucile: 1 })) K.peso(carica * .7); if (K.tu) K.occhiSu(K.tu, k * (id === 'fucile' ? .35 : .85)); const urla = gobba(T - .2, T - .05, T + .1, T + .5, u) * k * (id === 'fionda' || id === 'fucile' ? .15 : 1); c.T[B.broncio] = lerp(c.T[B.broncio], 1, k); c.T[B.sorriso] *= 1 - k; c.T[B.bocca] = max(c.T[B.bocca], .75 * urla) } },
  /** Si ripara dietro allo slittino. */
  para: { dura: 1.0, varia: true, segue(K) { if (K.tu) K.voltaVerso(K.tu, .8) }, posa(K, c, u, k, m) { const P = POSE.slittino, a = gobba(0, .20, .55, .95, u); if (K.arma === 'slittino') tieni(c, k, 'slittino', fra({ ...P.g, c: {} }, P.para, a)); else { c.T[B.ginocchia] += .08 * a * k; c.T[B.sx] += 8 * a * k } c.T[B.occhi] *= 1 - .5 * a * k } },
  /** Il corno: lo porta alla bocca, si riempie d'aria, soffia per m.tempo secondi. */
  suonaCorno: { dura: 5, varia: false, segue(K, dt, u, m) { const T = m.tempo ??= 4; if (K.arma !== 'corno') { m.prima = K.arma; K.arma = 'corno' } if (u > .8 && !m.dato) { m.dato = true; K.esce('soffia', { tempo: T }) } m.dura = T + 1; if (u > T + .95) K.finisci(m) /* prima scende alla cintura, poi sparisce */ }, fine(K, m) { if (K.arma === 'corno') K.arma = m.prima ?? null }, posa(K, c, u, k, m) {
    const T = m.tempo ?? 4, su = liscio(.05, .75, u) * (1 - liscio(T + .05, T + .75, u)) * k, fiato = gobba(.35, .75, .85, 1.1, u) * k, soffia = gobba(.85, 1.0, T - .25, T, u) * k, q = K.mioViso({}), h = c.locale({}, q.x, q.y - .035, q.z + .01), v = uno([-.22, .32, .92]), e = .172 / c.k, p = { o: [h.x + v[0] * e, h.y + v[1] * e, h.z + v[2] * e], y: [0, 1, -.35], z: scala(v, -1) }
    tieni(c, su, 'corno', p); libera(c, 0, su * .8, .2); c.T[B.sx] += -7 * fiato - (4 + 3 * liscio(1, T, u)) * soffia; c.T[B.tx] += -9 * su; c.T[B.spL] += 8 * fiato; c.T[B.spR] += 8 * fiato; c.T[B.ginocchia] += .03 * soffia; c.T[B.bocca] = lerp(c.T[B.bocca], .12, su); c.T[B.sorriso] *= 1 - su; c.T[B.occhi] = max(c.T[B.occhi], .4 * soffia) } },
}
for (const g of Object.values(GESTI_ARMI)) { g.tiene = true; g.lascia = .95; g.entra = .34 }

/** Questi li può fare con l'arma in mano: contano testa e busto, le mani restano sul manico. */
const CON_ARMA = new Set(['fissa', 'avanza', 'ride'])
/** Chi ha l'arma in mano e non sta facendo altro la tiene in guardia, anche camminando: il passo la fa oscillare. */
export function inGuardia(K, dt, dopo) {
  const c = K.c; if (!dopo) { const altro = K.strati.some((s) => !s.via && !s.G.tiene && !CON_ARMA.has(s.nome)); if (K.arma) K.eraArma = K.arma; K.kArma = lerp(K.kArma ?? 0, K.arma && !altro && !K.strati.some((s) => s.nome === 'impugna' && s.u < 1.15 && !s.via) ? 1 : 0, 1 - Math.exp(-dt * 7)) }
  const id = K.arma ?? K.eraArma; if (!id || K.kArma < .01 || dopo && !K.strati.some((s) => CON_ARMA.has(s.nome))) return
  const passo = K.cam ?? 0, g = guardia(K, id), b = c.piedi[0].t - c.piedi[1].t; g.o[1] += .02 * passo * sin(b * 1.5); g.o[0] += .02 * passo * b; tieni(c, liscio(0, 1, K.kArma), id, g, 1, dopo ? 0 : 1)
}
/** Il centro di un pugno nel mondo, con dita e palmo. */
function pugno(P, i) { const l = i ? 'R' : 'L', M = P.M[l], h = {}, a = {}, b = {}; P.punto(h, l + '_Hand', 0, 0, 0); P.punto(a, l + '_Hand', M.d[0], M.d[1], M.d[2]); P.punto(b, l + '_Hand', M.n[0], M.n[1], M.n[2]); const d = [a.x - h.x, a.y - h.y, a.z - h.z], n = [b.x - h.x, b.y - h.y, b.z - h.z]; return { d, n, w: [h.x + d[0] * PUGNO[0] + n[0] * PUGNO[1], h.y + d[1] * PUGNO[0] + n[1] * PUGNO[1], h.z + d[2] * PUGNO[0] + n[2] * PUGNO[1]] } }
/** Dov'è l'arma adesso: 16 numeri per THREE.Matrix4.fromArray, presi dalle mani vere. Da chiamare dopo passo(). */
export function matrice(K, out = K.mArma ??= new Float32Array(16)) {
  const id = K.arma; if (!id) return null; const G = PRESE[id], i = G.capo, P = K.c.posa, { d, n, w } = pugno(P, i), [dove, asse, palmo] = G[i], N = uno(n), D = uno(somma(d, N, -dot(d, N))), A = i ? croce(D, N) : croce(N, D)
  const pa = uno(somma(palmo, asse, -dot(palmo, asse))), pd = croce(asse, pa), md = croce(A, N) // base dell'arma (asse, palmo, asse×palmo) sulla base della mano
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) out[q * 4 + r] = A[r] * asse[q] + N[r] * pa[q] + md[r] * pd[q]
  // a due mani il manico va da un pugno all'altro: se nella botta il polso resta indietro, comandano i pugni. Se l'altra mano è via, no.
  if (G[1 - i]) { const q = G[1 - i][0], v = [0, 1, 2].map((r) => out[r] * q[0] + out[4 + r] * q[1] + out[8 + r] * q[2]), o = pugno(P, 1 - i).w, t = somma(o, w, -1), k = 1 - liscio(.13, .24, hypot(t[0] - v[0], t[1] - v[1], t[2] - v[2])), a = uno(v), b = uno(somma(a, somma(uno(t), a, -1), k)), x = croce(a, b), c = dot(a, b); for (let m = 0; m < 3; m++) { const e = [out[m * 4], out[m * 4 + 1], out[m * 4 + 2]], y = croce(x, e), f = dot(x, e) / (1 + c); for (let r = 0; r < 3; r++) out[m * 4 + r] = e[r] * c + y[r] + x[r] * f } }
  for (let r = 0; r < 3; r++) out[12 + r] = w[r] - (out[r] * dove[0] + out[4 + r] * dove[1] + out[8 + r] * dove[2]); out[3] = out[7] = out[11] = 0; out[15] = 1; return out
}
/** Un punto dell'arma nel mondo. */
export const puntoArma = (M, p, o = {}) => { o.x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]; o.y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]; o.z = M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]; return o }
/** La catena appesa al pugno: nove nodi con un peso, che restano indietro quando la mano parte e frustano quando si ferma. passo() dà i punti nel sistema dell'oggetto, pronti per `catena.stendi`; `frusta` è K.frusta: il braccio che la lancia (m/s²). */
export class Penzola {
  constructor(lunga = 1.38, nodi = 9) { this.l = lunga / (nodi - 1); this.n = nodi; this.P = null }
  passo(dt, M, terra = 0, frusta = null) {
    const n = this.n, l = this.l; if (!this.P) this.P = Array.from({ length: n }, (_, i) => [M[12], M[13] - i * l, M[14], M[12], M[13] - i * l, M[14]]); const P = this.P, giri = Math.max(1, Math.ceil(dt * 120)), h = dt / giri, da = P[0].slice(0, 3)
    for (let g = 1; g <= giri; g++) { for (let i = 1; i < n; i++) { const p = P[i], f = Math.exp(-1.6 * h); for (let j = 0; j < 3; j++) { const v = (p[j] - p[j + 3]) * f; p[j + 3] = p[j]; p[j] += v + ((frusta ? frusta[j] * i / n : 0) - (j === 1 ? 9.81 : 0)) * h * h } }
      for (let j = 0; j < 3; j++) P[0][j] = lerp(da[j], M[12 + j], g / giri)
      for (let k = 0; k < 10; k++) for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], d = hypot(x, y, z) || 1e-6, e = (d - l) / d, w = i === 1 ? 0 : .5; a[0] += x * e * w; a[1] += y * e * w; a[2] += z * e * w; b[0] -= x * e * (1 - w); b[1] -= y * e * (1 - w); b[2] -= z * e * (1 - w); if (b[1] < terra + .02) { b[1] = terra + .02; b[3] += (b[0] - b[3]) * .3; b[5] += (b[2] - b[5]) * .3 } } }
    return P.map((p) => { const x = p[0] - M[12], y = p[1] - M[13], z = p[2] - M[14]; return [x * M[0] + y * M[1] + z * M[2], x * M[4] + y * M[5] + z * M[6], x * M[8] + y * M[9] + z * M[10]] })
  }
}
