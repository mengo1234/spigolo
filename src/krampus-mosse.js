// Come si muovono i Krampus: gente grossa in costume, con venti chili di campanacci appesi alla schiena.
// Qui non c'è nessuna animazione registrata. Ogni gesto dice al Corpo (movimenti.js) dove portare peso, busto e mani, e le molle ci arrivano
// partendo dalla posa e dalla velocità del momento: per questo si può cambiare idea a metà di qualunque cosa, anche con la mano già tesa.
// Il peso si sposta sempre prima del passo. Le botte vere le fa reazione.js, la stessa di chi sta in pista e al rifugio.
// Chi decide quando fare cosa sta altrove (krampus-giornata.js): da qui escono solo `chiedi`, `vai`, `siedi`, `sdraia`, `alza`, `urto`, `zuffa` e gli eventi.
import { gareggia } from './krampus-gara-posa.js'
import { AZIONI, B, liscio, ridi, vaga, vivo } from './movimenti.js'
import { INDICE } from './persone-corpo.js'
import { Reazione } from './reazione.js'
import { protetto } from './armi.js'
import { GESTI_ARMI, inGuardia, matrice } from './krampus-impugna.js'
import { arto, gobba, piu, verso } from './krampus-attrezzi.js'
import { GESTI_VICINO } from './krampus-vicino.js'
import { GESTI_NEVE } from './krampus-neve-gesti.js'

const { sin, cos, abs, PI, hypot, exp, min, max } = Math, GRADI = 180 / PI
const lerp = (a, b, k) => a + (b - a) * k, stringi = (x, a, b) => max(a, min(b, x)), gira = (a) => Math.atan2(sin(a), cos(a))
const QUI = { x: 0, y: 0, z: 0 }, QUA = { x: 0, y: 0, z: 0 }

/** Quanto vicino deve esserci un bambino, un allievo o un maestro perché smettano di fare i bulli (metri). */
export const CALMA = 14
/** Quanto prima il bacino si prepara a un piede lontano (secondi). */
const ANTICIPO = .16, SUOLA = .03 /* lo sci fra lo scarpone e la neve */, T_GIU = (c) => max(0, c.T[B.ginocchia] - c.T[B.by])

// ───────── I gesti. u = secondi dall'inizio, k = quanto conta adesso (entra ed esce piano), m = quello che gli serve, K = chi lo fa.
// `serve`: distanza a cui bisogna essere per farlo; `cattiva`: mai con un protetto vicino. `segue` gira prima di posa e muove il corpo o fa partire gli eventi.
export const GESTI = {
  /** Si pianta, i campanacci tacciono, prima arriva la testa e poi le spalle. Non dondola: è quello che mette a disagio. */
  fissa: { dura: 1e9, cattiva: true, segue(K) { K.zitte = 1; K.voltaVerso(K.tu, .55) }, posa(K, c, u, k, m) {
    const T = c.T, piega = K.seme % 2 ? 1 : -1; piu(c, k, { sx: 3, ginocchia: .02, spL: -3, spR: -3 }); T[B.bx] *= 1 - .8 * k; T[B.sz] *= 1 - .8 * k; T[B.largo] += .05 * k
    for (const i of [0, 1]) arto(c, i, k * liscio(0, .55, u), [.33, .93, .07], [-.05, -1, .25], [-1, 0, -.1], .55, [.75, -.35, -.75])
    K.occhiSu(K.tu, k); piu(c, k, { tx: 7, tz: piega * 13 * liscio(1.6, 3.4, u) * (1 - liscio(5, 7, u)) }); verso(c, k, { broncio: .9, sorriso: 0, bocca: 0 }); T[B.occhi] *= 1 - k } },
  /** Ti viene incontro senza fretta, testa bassa e mani aperte. Si ferma a un passo. */
  avanza: { dura: 1e9, cattiva: true, segue(K, dt, u, m) { K.versoTu(m.fermo ?? 1.05, m.v ?? .95, m.lato ?? 0) }, posa(K, c, u, k, m) {
    piu(c, k, { sx: 4 }); K.occhiSu(K.tu, k); piu(c, k, { tx: 8 }); for (const i of [0, 1]) { const o = i ? B.R : B.L; c.T[o] += (i ? -1 : 1) * .05 * k; c.T[o + 12] += (.55 - c.T[o + 12]) * k } verso(c, k, { broncio: .8, sorriso: .1 }) } },
  /** Due mani al petto. Prima il peso va sulla gamba dietro e le mani si raccolgono, poi spinge la gamba e le braccia arrivano per ultime. */
  spintone: { dura: 1.75, serve: .88, cattiva: true, segue(K, dt, u, m) {
    K.voltaVerso(m.tempo ? K.scarto() : K.tu, .9); if (m.tempo) K.affonda(.66, u, m.tempo); else K.impulso(gobba(.24, .36, .46, .62, u) * (K.lontano() > .72 ? .85 : .2)); if (u > .37 && !m.dato) { const h = K.mani(K.petto(QUI)); if (h < .20 || u > .60) { m.dato = true; const l = K.lontano(); K.esce(l < 1.05 ? 'spintone' : 'manca', { ...K.direzione(), forza: l < 1.05 ? 1 : 0 }) } }
  }, posa(K, c, u, k, m) {
    const carica = gobba(0, .29, .30, .46, u) * k, via = gobba(.30, .47, .64, .98, u) * k, dopo = gobba(.85, 1.15, 1.45, 1.75, u) * k, p = c.locale(QUA, ...K.xyz(K.petto(QUI))), z = stringi(p.z - .13, .30, .62)
    piu(c, carica, { bz: -.085, sx: -11, tx: 6, ginocchia: .06, by: -.01 }); piu(c, via, { bz: .05, brx: 3, sx: 9, tx: -9, ginocchia: .05 }); K.peso(carica * .8)
    for (const i of [0, 1]) { arto(c, i, carica, [.21, 1.28, .13], [-.1, .8, .55], [-.1, -.3, 1], .12, [.9, -.55, -.7]); arto(c, i, via, [.12 + (i ? -1 : 1) * p.x * .6, 1.33, z], [-.12, .88, .45], [0, -.25, 1], .06, [.8, -.6, -.2], .8); arto(c, i, dopo, [.44, 1.12, .20], [.5, -.05, .85], [-.1, 1, .25], .2, [.6, -.9, -.4]) }
    piu(c, dopo, { spL: 8, spR: 8, tx: -7, sx: -5 }); K.occhiSu(K.tu, k * .9); verso(c, k, { broncio: 1 - dopo * .7, sorriso: dopo * .7, bocca: .5 * via + .35 * dopo }) } },
  /** La testata: ti prende per il bavero, si inarca, fa un passo e la fronte arriva davvero, alta quanto serve. Poi rimbalza, si scrolla e ride. */
  testata: { dura: 3.5, serve: .80, cattiva: true, varia: true, segue(K, dt, u, m) {
    if (u < .9) K.voltaVerso(K.tu, .95); const l = K.lontano(); K.impulso(stringi((l - .47) * 7, 0, 1.5) * gobba(.20, .34, .80, .94, u) * (m.dato ? 0 : 1)); if (u > .40 && !m.dato) { const t = K.testa(QUI), h = K.h2 ??= {}; K.c.posa.punto(h, 'Head', 0, .1, 0); const d = m.d = hypot(h.x - t.x, h.y - t.y, h.z - t.z); m.min = min(m.min ?? 9, d)
      if (d < .235) { m.dato = u; const q = K.direzione(), f = m.amp ?? 1; K.urto(-q.x, -q.z, .30); K.esce('testata', { ...q, forza: f }); K.altro?.incassa(q, f, K) } else if (u > 1.04) { m.dato = u; m.vuoto = true; K.esce('manca', {}) } }
  }, posa(K, c, u, k, m) {
    const da = m.dato || 9, carica = gobba(0, .30, .36, .50, u) * k, via = liscio(.38, .54, u) * (1 - liscio(da + .04, da + .34, u)) * k, tiene = gobba(.05, .28, da + .05, da + .35, u) * k, dopo = m.vuoto ? 0 : gobba(da + .10, da + .40, da + .55, da + .95, u) * k, ride = gobba(da + .75, da + 1.1, 2.9, 3.5, u) * k, t = K.testa(QUI), alto = (t.y - c.y) / c.k - 1.56, p = c.locale(QUA, ...K.xyz(K.petto(QUI)))
    piu(c, carica, { sx: -17, tx: -20, bz: -.08, ginocchia: .06, spL: 6, spR: 6 }); piu(c, via, { sx: stringi(23 - 60 * alto, 8, 44), brx: 9, tx: stringi(15 - 70 * alto, -14, 30), bz: .07, ginocchia: .03 + max(0, -alto) * .75 }); K.peso(carica * .7)
    for (const i of [0, 1]) arto(c, i, tiene, [.15 + (i ? -1 : 1) * p.x * .8, p.y + .03, stringi(p.z - .11, .20, .60)], [-.35, .35, .85], [-.4, -.7, .5], .9, [1, -.55, -.2], .85)
    piu(c, dopo, { sx: -6, tx: -5, ty: 13 * sin((u - da) * 17), ginocchia: .03 }); if (u < 1.3) K.occhiSu(K.tu, k * .8 * (1 - via)); verso(c, k, { broncio: 1 - ride, sorriso: ride, bocca: .45 * via, stupore: 0 }); if (ride > .02) K.risata(ride) } },
  /** L'ha presa in faccia: la testa va indietro e si porta dietro le spalle, poi le mani al viso, piegato, e si guarda le dita. */
  preso: { dura: 3.2, entra: .30, lascia: .85, segue(K, dt, u) { K.zitte = .4 }, posa(K, c, u, k, m) {
    const f = m.forza ?? 1, via = gobba(-.02, .07, .12, .40, u) * k * f, male = gobba(.04, .88, 1.8, 2.6, u) * k, w = sin(u * 7 + K.seme); piu(c, via, { tx: -26, sx: -15, bz: -.05, spL: 7, spR: 7, ginocchia: .05 }); piu(c, male, { sx: 17 + 2 * w, tx: 17, ginocchia: .07, spL: 7, spR: 7, sz: 3 * w })
    for (const i of [0, 1]) { const o = c.locale(QUA, ...K.xyz(K.mioViso(QUI))); arto(c, i, i ? male : male * (1 - liscio(1.7, 2.3, u)), [.052 + (i ? -1 : 1) * o.x, o.y - .078 - .025 * i, o.z + .030 + .014 * i], [-.52, .84, .05], [-.2, .1, -1], .30, [.7, -.9, .1], 1) } verso(c, k, { broncio: 1, sorriso: 0, bocca: .35 * via + .25 * male }); c.T[B.occhi] *= 1 - .6 * male
    const guarda = gobba(1.9, 2.25, 2.6, 3.1, u) * k; arto(c, 1, guarda, [.12, 1.24, .30], [-.5, .7, .4], [-.2, .5, -.8], .3, [.8, -.9, -.1]); piu(c, guarda, { tx: 14 }); K.occhiSu(K.tu, k * liscio(2.6, 3, u) * .8) } },
  /** Ti porta via il berretto: una mano ti tiene a distanza, l'altra passa sopra. La mano segue la testa: se ti scansi manca. */
  berretto: { dura: 4.6, serve: .70, cattiva: true, segue(K, dt, u, m) {
    K.voltaVerso(K.tu, .8); if (K.lontano() > .62) K.impulso(.5 * gobba(.2, .34, .46, .62, u)); if (u > .50 && !m.dato) { const t = K.testa(QUI); t.y += .10; const h = K.mano(1, t); if (h < .17) { m.dato = true; m.preso = u; K.tiene = 'berretto'; K.esce('berretto', { mano: 1 }) } else if (u > .95) { m.dato = true; K.esce('manca', {}); K.smetti() } } if (m.dato && u > 1.2) K.impulso(-.55 * gobba(1.2, 1.5, 1.9, 2.4, u))
  }, posa(K, c, u, k, m) {
    const p = c.locale(QUA, ...K.xyz(K.testa(QUI))), su = gobba(0, .30, .30, .56, u) * k, da = m.preso ?? 9, prende = liscio(.28, .60, u) * (1 - liscio(da + .04, da + .42, u)) * k, alto = liscio(da + .02, da + .46, u) * k, q = K.lontano()
    piu(c, su, { sx: -3, bz: -.03, spR: 6 }); piu(c, prende, { sx: 10, sy: 12, spR: 12, bz: .05 }); piu(c, alto, { sx: -5, sy: -14, spR: 12, tz: 5 }); K.peso(su * .5)
    arto(c, 1, su, [.34, 1.58, .16], [-.2, .8, .6], [0, -.5, .9], .15, [.9, -.3, -.2]); arto(c, 1, prende, [-p.x, p.y + .11, stringi(p.z - .03, .2, .66)], [0, -.15, 1], [0, -1, -.1], m.dato ? .8 : .25, [.9, -.5, 0], 1)
    arto(c, 1, alto, [.30 + .07 * vaga(u * 2.2, K.seme), 1.97 + .05 * sin(u * 5.2), .10 + .08 * vaga(u * 1.9, K.seme + 3)], [.1, 1, .15], [-.8, 0, .6], .85, [1, .1, -.1]); arto(c, 0, k * liscio(.15, .5, u) * liscio(1.7, 1.2, q), [.10, 1.24, .42], [-.1, .9, .35], [0, -.1, 1], .05, [.8, -.6, 0])
    K.occhiSu(K.tu, k * (1 - .5 * alto)); const r = liscio(da + .4, da + .9, u) * k; verso(c, k, { broncio: .3 * (1 - r), sorriso: .5 + .5 * r }); if (r > .02) K.risata(r * .8) } },
  /** Lo restituisce: prima lo porge col palmo in su, e se gli stai vicino te lo ricalca in testa. Il berretto passa a te quando tocca i capelli. */
  rende: { dura: 6, serve: 1.75, segue(K, dt, u, m) {
    K.voltaVerso(K.tu, .8); if (u > .75 && m.va === undefined && K.tiene && K.lontano() < 1.35) { if (K.lontano() < .82) m.va = u; else K.impulso(.55 * liscio(.75, 1.05, u)) /* ancora un passo */ } if (m.va === undefined || m.dato) { if (m.dato && u > m.fine + .6) K.smetti(); return }
    const v = u - m.va; if (K.lontano() > .66) K.impulso(.5 * gobba(0, .16, .34, .52, v)); const t = K.testa(QUI); t.y += .10; if (v > .5 && K.mano(1, t) < .15 || v > 1.6) { m.dato = true; m.fine = u; K.tiene = null; K.esce('reso', { mano: 1 }) }
  }, posa(K, c, u, k, m) {
    const va = m.va ?? 9, via = m.fine ?? 9, porge = liscio(.05, .6, u) * liscio(va + .30, va, u) * k, mette = liscio(va + .04, va + .56, u) * liscio(via + .60, via + .12, u) * k, p = c.locale(QUA, ...K.xyz(K.testa(QUI)))
    piu(c, porge, { sx: 6, sy: 8, tz: 4 }); piu(c, mette, { sx: 8, sy: 12, spR: 12, bz: .04 }); arto(c, 1, porge, [.06, 1.10, .50], [-.1, .1, 1], [0, 1, .1], .45, [.6, -1, -.2]); arto(c, 1, mette, [-p.x, p.y + .11 + .07 * gobba(va + .1, va + .3, va + .36, va + .6, u), stringi(p.z - .03, .2, .66)], [0, -.15, 1], [0, -1, -.1], m.dato ? .15 : .8, [.9, -.5, 0], 1)
    K.occhiSu(K.tu, k * .8); verso(c, k, { sorriso: .6 + .3 * mette, broncio: 0 }) } },
  /** La spinta sulla spalla, tra compari: si butta col peso dietro la mano e l'altro deve fare un passo. */
  spinta: { dura: 1.6, serve: .72, varia: true, segue(K, dt, u, m) {
    K.voltaVerso(K.tu, .8); K.impulso(stringi((K.lontano() - .55) * 5, .1, 1) * gobba(.22, .34, .52, .66, u)); if (u > .36 && !m.dato) { const h = K.mano(m.mano ?? 0, K.spallaSua(QUI)); m.min = min(m.min ?? 9, h); if (h < .09 || u > .72) { m.dato = u; if (h < .20) { const d = K.direzione(), f = m.amp ?? 1; K.altro?.urto(d.x, d.z, 1.05 * f); K.esce('spinta', { ...d, forza: f }); K.altro?.reagisce(K, m) } else K.esce('manca', {}) } }
  }, posa(K, c, u, k, m) {
    const p = c.locale(QUA, ...K.xyz(K.spallaSua(QUI))), i = m.mano ??= p.x > 0 ? 0 : 1, s = i ? -1 : 1, da = m.dato ?? 9, su = gobba(0, .36, .36, .56, u) * k, via = liscio(.32, .52, u) * (1 - liscio(da + .10, da + .50, u)) * k
    piu(c, su, { sy: s * 15, sx: -7, bz: -.07, ginocchia: .04 }); piu(c, via, { sy: -s * 17, sx: 11, brx: 4, bz: .07, ginocchia: .04, [i ? 'spR' : 'spL']: 9 }); K.peso(su * .8); arto(c, i, su, [.30, 1.27, .06], [-.2, .65, .7], [0, -.3, 1], .2, [.9, -.4, -.8]); arto(c, i, via, [s * p.x, p.y + .01, stringi(p.z - .07, .22, .64)], [-.1, .75, .55], [0, -.25, 1], .1, [.8, -.7, -.1], 1)
    K.occhiSu(K.tu, k * .8); const r = liscio(da + .15, da + .5, u) * k; verso(c, k, { sorriso: .5 + .5 * r, broncio: 0 }); K.risata(r * .8) } },
  /** Una pacca sulla schiena che sposta. Vale fra loro. */
  pacca: { dura: 1.5, serve: .60, varia: true, segue(K, dt, u, m) { K.voltaVerso(K.tu, .6); K.impulso(.45 * gobba(.26, .38, .52, .66, u) * (K.lontano() > .50 ? 1 : .1)); if (u > .52 && !m.dato) { m.dato = true; if (K.lontano() < 1.05) { const d = K.direzione(), f = m.amp ?? 1; K.altro?.urto(d.x, d.z, .90 * f); K.esce('pacca', d); K.altro?.reagisce(K, m) } } }, posa(K, c, u, k, m) {
    const p = c.locale(QUA, ...K.xyz(K.petto(QUI))), i = m.mano ??= p.x > 0 ? 0 : 1, s = i ? -1 : 1, su = gobba(0, .32, .32, .52, u) * k, giu = gobba(.28, .57, .72, 1.15, u) * k
    piu(c, su, { sy: s * 20, sx: -5, bz: -.04 }); piu(c, giu, { sy: -s * 21, sx: 10, bz: .06, ginocchia: .03 }); K.peso(su * .7); arto(c, i, su * liscio(0, .44, u), [.42, 1.47, .06], [.2, .8, .3], [-.7, 0, .7], .1, [.8, -.3, -.7]); arto(c, i, giu, [s * p.x + .08, 1.33, stringi(p.z - .08, .25, .62)], [-.65, .15, .75], [-.55, -.2, -.6], .12, [1, -.3, 0], .7)
    K.occhiSu(K.tu, k * .7); verso(c, k, { sorriso: 1, broncio: 0 }); K.risata(k * liscio(.5, .9, u) * .7) } },
  /** Una spallata di fianco: il peso va sulla gamba lontana, poi tutto il corpo ci va dentro. */
  spallata: { dura: 1.6, serve: .58, fianco: true, varia: true, segue(K, dt, u, m) { const d = K.direzione(), s = m.s ??= K.daCheParte(); K.volta(Math.atan2(d.x, d.z) - s * 1.15, .9); K.diLato(s * gobba(.24, .36, .46, .62, u) * (K.lontano() > .42 ? 1.25 : 0)); if (u > .40 && !m.dato) { m.dato = true; if (K.lontano() < 1.0) { const f = m.amp ?? 1; K.altro?.urto(d.x, d.z, 1.30 * f); K.urto(-d.x, -d.z, .35); K.esce('spallata', d); K.altro?.reagisce(K, m) } } }, posa(K, c, u, k, m) {
    const s = m.s ?? 1, su = gobba(0, .27, .30, .42, u) * k, via = gobba(.29, .41, .52, .85, u) * k; piu(c, su, { bx: -s * .12, sz: s * 12, ginocchia: .08 }); piu(c, via, { bx: s * .13, sz: -s * 22, brz: -s * 5, tz: s * 14, ginocchia: .05, [s > 0 ? 'spL' : 'spR']: 10 }); const i = s > 0 ? 0 : 1
    arto(c, i, max(su, via) * liscio(0, .42, u), [.255, 1.02, .13], [-.7, .2, .7], [0, 0, -1], .7, [.9, -.7, .1]); K.occhiSu(K.tu, k * .7); verso(c, k, { sorriso: 1, broncio: 0 }); K.risata(k * liscio(.5, .9, u) * .7) } },
  /** Prende l'altro per un corno e gli scuote la testa: quello ci balla sotto coi piedi. */
  corno: { dura: 2.3, serve: .70, varia: true, segue(K, dt, u, m) { K.voltaVerso(K.tu, .8); const w = sin((u - .5) * 11); if (u > .5 && u < 1.5) K.altro?.scuote(w * 95 * dt * gobba(.5, .7, 1.2, 1.5, u)); const n = Math.floor((u - .55) * 3.5); if (n >= 0 && n < 3 && m.n !== n) { m.n = n; const d = K.direzione(), v = n % 2 ? -1 : 1; K.altro?.urto(d.z * v, -d.x * v, .42 * (m.amp ?? 1)) } if (u > .5 && !m.dato) { m.dato = true; K.esce('corno', {}) } if (u > 1.5 && !m.lascia) { m.lascia = true; K.altro?.reagisce(K, m) } }, posa(K, c, u, k) {
    const p = c.locale(QUA, ...K.xyz(K.testa(QUI))), via = gobba(.12, .5, 1.45, 1.95, u) * k, w = sin((u - .5) * 11) * gobba(.5, .7, 1.2, 1.5, u); piu(c, via, { sx: 8, spL: 9, sy: -10 + 4 * w, bz: .03, bx: .025 * w }); K.peso(via * .4); arto(c, 0, via, [p.x + .13 + .035 * w, p.y + .17, stringi(p.z, .25, .62)], [-.2, .5, .85], [-1, 0, 0], .8, [.9, -.5, 0], 1); K.occhiSu(K.tu, k * .7); verso(c, k, { sorriso: 1, broncio: 0 }); K.risata(k * liscio(.9, 1.4, u) * .8) } },
  /** Non gli è piaciuto: gli leva la mano di dosso, lo guarda storto e si riassesta le spalle. */
  offeso: { dura: 2.3, varia: true, segue(K, dt, u) { K.voltaVerso(K.tu, .6) }, posa(K, c, u, k, m) {
    const i = m.i ??= K.dado(2), s = i ? -1 : 1, a = gobba(0, .44, .44, .80, u) * k, b = gobba(.44, .84, 1.0, 1.5, u) * k, sp = gobba(1.35, 1.6, 1.75, 2.2, u) * k; arto(c, i, a, [-.04, 1.22, .32], [-.7, .5, .5], [-.3, 0, -1], .15, [.9, -.6, 0]); arto(c, i, b, [.52, 1.16, .30], [.75, .1, .65], [.3, -.6, .7], .15, [.7, -.7, -.5]); piu(c, a, { sy: -s * 9 }); piu(c, b, { sy: s * 12, sx: 5, ty: -s * 6 }); piu(c, sp, { spL: 10, spR: 10, tz: s * 9, sx: -4 }); K.occhiSu(K.tu, k); verso(c, k, { broncio: 1, sorriso: 0, bocca: .35 * b }) } },
  ride: { dura: 3.2, posa(K, c, u, k) { arto(c, K.seme & 1, k * gobba(.2, .6, 2.4, 3, u), [.02, 1.06, .21], [-.95, .1, 0], [0, 0, -1], .25, [1, -.6, .1]); verso(c, k, { sorriso: 1, broncio: 0 }); K.risata(k) } },
  /** Ha perso, o gli è bastata: mani aperte all'altezza delle spalle, indietro, occhi su di te. Poi non torna come prima: resta guardingo. Tre modi, secondo il carattere: spavaldo, spaventato, offeso. */
  resa: { dura: 6.4, varia: true, segue(K, dt, u, m) {
    const M = m.modo ??= K.carattere(), svelto = M === 'spaventato' ? .95 : M === 'spavaldo' ? .45 : .62, l = K.lontano(); K.voltaVerso(K.tu, .7); if (l < (M === 'spaventato' ? 3 : 2.3)) K.impulso(-svelto * gobba(.18, .5, 1.5, 2.1, u)); if (l < 2.6 && u > 2.6) K.impulso(-.28 * gobba(2.7, 3.1, 3.6, 4.2, u))
  }, posa(K, c, u, k, m) {
    const M = m.modo ?? 'offeso', paura = M === 'spaventato' ? 1 : 0, boria = M === 'spavaldo' ? 1 : 0, f = sin(u * (paura ? 8.2 : 5.6)), v = sin(u * 3.7 + K.seme), su = liscio(0, .34 + .12 * boria, u) * (1 - liscio(2.2 + .5 * paura, 3.3 + .5 * paura, u)) * k, poi = liscio(2.3, 3.4, u) * (1 - liscio(5.4, 6.4, u)) * k, tut = max(su, poi)
    K.peso(gobba(0, .22, .3, .5, u) * .5 * k); piu(c, tut, { sx: 4 + 8 * paura - 6 * boria - 2.4 * f, tx: 3 - 6 * boria, ginocchia: .05 + .05 * paura, spL: 7 + 7 * paura + 3 * f, spR: 7 + 7 * paura + 3 * f, sz: 2 * v, bz: -.03 - .03 * paura, sy: 9 * poi * (K.seme % 2 ? 1 : -1) })
    for (const i of [0, 1]) { const s = i ? -1 : 1, h = u - .06 * i; arto(c, i, su * liscio(0, .3, h), [.25 + .10 * boria - .04 * paura + .012 * v, 1.45 + .06 * paura - .05 * boria + .012 * s * f, .27 + .05 * paura], [.12 + .25 * boria, .97, .10], [-.08, .06, 1], .04, [.85, -1, -.15]) /* palmi aperti, fermi: non spingono l'aria */
      arto(c, i, poi, boria ? [.50, .98, .10] : paura ? [.21, 1.33, .33] : [.27, 1.04, .22], boria ? [.4, -.75, .5] : paura ? [.05, .93, .35] : [-.3, .55, .75], boria ? [.1, .8, .6] : paura ? [-.2, -.2, 1] : [-.3, -.2, .9], paura ? .12 : .25, [.85, -.7, -.4]) }
    K.occhiSu(K.tu, k); piu(c, k, { ty: 9 * paura * gobba(.6, .9, 1.7, 2.2, u) * sin(u * 8), tz: 7 * boria * liscio(.6, 1.2, u) }); verso(c, k, { broncio: boria ? .1 : paura ? .4 : 1, stupore: paura * .8, sorriso: boria * .45, bocca: (.25 + .18 * f) * su }) } },
  /** Il rispetto: il pugno sul petto, due colpi, un cenno di corna. */
  rispetto: { dura: 2.9, segue(K, dt, u, m) { K.voltaVerso(K.tu, .7); for (const q of [.52, .92]) if (u > q && !(m.n >= q)) { m.n = q; K.colpetto(.35); K.esce('petto', {}) } }, posa(K, c, u, k) {
    const g = gobba(0, .42, 1.7, 2.5, u) * k, b = max(gobba(.42, .52, .54, .72, u), gobba(.82, .92, .94, 1.1, u)), capo = gobba(1.05, 1.45, 1.8, 2.5, u) * k; arto(c, 1, g, [-.05, 1.28, lerp(.27, .165, b)], [-.95, .25, 0], [0, 0, -1], 1, [1, -.5, .3]); piu(c, capo, { tx: 24, sx: 9 }); piu(c, g, { sx: -3 }); K.occhiSu(K.tu, k * (1 - capo)); verso(c, k, { broncio: 0, sorriso: .45 }) } },
  /** Davanti a un bambino, un allievo o un maestro: un inchino grande, da teatro, a distanza. */
  inchino: { dura: 3.8, segue(K, dt, u) { K.voltaVerso(K.tu, .8); K.zitte = .6; if (K.lontano() < 1.6) K.impulso(-.6) }, posa(K, c, u, k) {
    const apre = gobba(0, .5, .6, 1.1, u) * k, giu = gobba(.45, 1.25, 2.1, 3.1, u) * k; piu(c, apre, { sx: -5, tx: -4 }); piu(c, giu, { sx: 43, brx: 9, tx: 4, bz: -.09, ginocchia: .11, sz: 4 }); K.peso(apre * .6)
    arto(c, 1, apre, [.48, 1.42, .16], [.6, .6, .5], [0, .4, .9], .08, [.8, -.6, -.3]); arto(c, 1, giu, [-.04, 1.10, .23], [-.95, -.1, .1], [0, 0, -1], .12, [1, -.4, .2]); arto(c, 0, giu, [.52, 1.12, -.20], [.75, -.1, -.5], [-.1, 1, .1], .12, [.5, .2, -1]); K.occhiSu(K.tu, k * (1 - giu)); verso(c, k, { sorriso: 1, broncio: 0, bocca: .2 * apre }) } },
  /** Ha vinto (o l'altro è scappato): si batte il petto e fa suonare la schiena. */
  vanto: { dura: 3.4, segue(K, dt, u, m) { const n = Math.floor((u - .45) / .27); if (n >= 0 && n < 6 && m.n !== n) { m.n = n; K.colpetto(.5); K.esce('petto', {}) } }, posa(K, c, u, k) {
    const g = gobba(0, .4, 2.1, 2.7, u) * k, f = (u - .45) / .27 * PI; piu(c, g, { sx: -9, tx: -12, bz: .03 }); for (const i of [0, 1]) { const b = u > .45 && u < 2.1 ? .5 + .5 * cos(f + (i ? PI : 0)) : 0; arto(c, i, g, [.06 + .07 * (1 - b), 1.27, .18 + .13 * (1 - b)], [-.9, .3, .1], [0, 0, -1], 1, [1, -.35, .2]) } verso(c, g, { bocca: .75, broncio: .3, sorriso: .6 }) } }
}

// ───────── Le cose che fa chi non sta facendo niente. Sono gesti anche questi, solo che se li sceglie da solo: mai due volte lo stesso di fila, mai a orario.
export const VIZI = {
  /** La cintura dei campanacci scivola: la tira su con tutte e due le mani e un colpo di reni. */
  cintura: { dura: 1.9, segue(K, dt, u, m) { if (u > .82 && !m.n) { m.n = 1; K.colpetto(.8) } }, posa(K, c, u, k) { const g = gobba(0, .45, 1.2, 1.75, u) * k, su = gobba(.62, .80, .95, 1.25, u) * k; piu(c, g, { sx: 6, ginocchia: .04 }); piu(c, su, { by: .025, ginocchia: -.04, sx: -9, spL: 9, spR: 9 }); for (const i of [0, 1]) arto(c, i, g, [.21, 1.0 + .06 * su, .03], [-.2, -.75, .45], [-1, 0, 0], .75, [.9, .1, -.7]) } },
  gratta: { dura: 2.6, seduto: true, posa(K, c, u, k, m) { const i = m.i ??= K.dado(2), g = gobba(0, .45, 2.0, 2.5, u) * k, w = sin(u * 15) * gobba(.45, .6, 1.8, 2.1, u); arto(c, i, g, [.10 + .012 * w, 1.03 + .03 * w, .20], [-.85, -.25, -.1], [0, 0, -1], .45 + .1 * w, [1, -.5, -.1]); piu(c, g, { sx: -4, tx: 4 }) } },
  /** Si pulisce la bocca con l'avambraccio. */
  asciuga: { dura: 2.1, seduto: true, cammina: true, posa(K, c, u, k, m) { const i = m.i ??= K.dado(2), s = i ? -1 : 1, g = gobba(0, .62, 1.2, 1.95, u) * k, w = liscio(.6, 1.15, u); arto(c, i, g, [lerp(-.20, .06, w), 1.515, .24], [-.95, .1, .1], [0, -.6, -.8], .6, [1, .25, .3]); piu(c, g, { ty: s * lerp(-9, 9, w), tx: 5 }) } },
  /** Rolla le spalle sotto il peso. */
  spalle: { dura: 1.9, posa(K, c, u, k) { const g = gobba(0, .3, 1.4, 1.9, u) * k; piu(c, g, { spL: 11 * sin(u * 5), spR: 11 * sin(u * 5 + 1.2), sx: 4 * sin(u * 5 + 2), tz: 9 * sin(u * 2.6), sz: 4 * sin(u * 2.5) }) } },
  /** Il rutto: mento in su, un colpo di pancia, soddisfatto. */
  rutto: { dura: 1.8, seduto: true, segue(K, dt, u, m) { if (u > .5 && !m.n) { m.n = 1; K.esce('rutto', {}) } }, posa(K, c, u, k) { const g = gobba(0, .42, .8, 1.1, u) * k; piu(c, g, { sx: -7, tx: -13 }); verso(c, k * gobba(.42, .5, .95, 1.1, u), { bocca: .85 }); verso(c, k * liscio(1, 1.3, u), { sorriso: .9 }); arto(c, 0, g, [.02, 1.08, .19], [-.95, .1, 0], [0, 0, -1], .2, [1, -.6, 0]) } }
}
Object.assign(GESTI, GESTI_ARMI)
const TUTTI = { ...GESTI, ...VIZI, ...GESTI_VICINO, ...GESTI_NEVE }, DISPETTI = new Set(['spinta', 'pacca', 'spallata', 'corno', 'offeso'])

export class Mosse {
  /** corpo: un Corpo di movimenti.js. evento(nome, dati): spintone, manca, testata, berretto, reso, pacca, spallata, passo, rintocco, resa, vinto, inchino…
   *  muro(x, z): torna qualcosa se lì non si passa. indole: { coraggio, robusto, nervi } come in reazione.js. */
  constructor(corpo, { seme = corpo.seme, evento = null, muro = null, indole = null, peso = 1 } = {}) {
    this.c = corpo; this.seme = seme; this.evento = evento; this.muro = muro; this.pesante = peso; this.n = seme * 9973 | 0; this.t = 20 + seme * 3.7; this.I = indole ?? { coraggio: .55 + .35 * this.caso(), robusto: 1, nervi: this.caso() }
    this.strati = []; this.tu = null; this.altro = null; this.vicini = null; this.tiene = null; this.rispetta = false; this.R = null
    this.v = 0; this.vuole = 0; this.meta = null; this.g = corpo.giro; this.wg = 0; this.verso_ = null; this.svolta = 0; this.partenza = 0; this.partito = false; this.imp = 0; this.lat = 0; this.caricoLato = 0
    this.zitte = 0; this.muta = 0; this.campane = { avanti: 0, lato: 0, va: 0, vl: 0, x: corpo.x, z: corpo.z, vx: 0, vz: 0 }; this.botte = []; this.sx = this.sz = 0; this.era = [1, 1]
    this.posto = null; this.stare = 'piedi'; this.voglia = 'piedi'; this.q = 0; this.vq = 0; this.riga = -1; this.prossimo = 2 + 4 * this.caso(); this.ultimo = null; this.morso = null; this.sonno = 0
  }
  // ───────── il caso: sempre lo stesso per lo stesso seme, così una prova si può rifare
  caso(a = 0, b = 1) { this.n = (this.n * 1664525 + 1013904223) >>> 0; return a + (b - a) * this.n / 4294967296 }
  dado(n) { return min(n - 1, this.caso() * n | 0) }
  esce(nome, dati) { this.evento?.(nome, dati, this) }

  // ───────── Quello che si può chiedere
  /** Comincia un gesto da dove si trova. con: { tu: a chi (x, y, z), altro: le Mosse dell'altro Krampus }. Torna il nome di quello che fa davvero, o null. */
  chiedi(nome, m = {}) { if (nome === 'colpo' && !this.arma) nome = 'impugna' // prima la prende, poi colpisce
   
    const G = TUTTI[nome]; if (!G || this.R || this.S) return null; if (m.altro) { this.altro = m.altro; this.tu = m.altro.c } else if (m.tu) { this.tu = m.tu; this.altro = null }
    if (G.cattiva) { const p = this.bimbo(); if (p) { this.tu = p; this.altro = null; return this.inchina() } if (this.rispetta && nome !== 'fissa') return this.chiedi('rispetto') }
    if (DISPETTI.has(nome) && this.tu && protetto(this.tu)) { this.altro = null; return this.inchina() } // le spinte sono solo fra loro
    if (!this.tu && (G.serve || G.cattiva)) return null; if (this.stare !== 'piedi' && !G.seduto) { this.alza(); this.dopo = [nome, m]; return nome }
    this.smetti(); this.strati.push({ nome, G, m: G.varia ? { amp: .85 + .3 * this.caso(), ...m } : { ...m }, ritmo: G.varia && !G.esatto ? m.ritmo ?? .92 + .18 * this.caso() : 1, u: 0, k: 0, via: false }); this.prossimo = max(this.prossimo, 2.5); return nome
  }
  /** Lascia perdere quello che sta facendo: il gesto si scioglie, il corpo riparte da lì. */
  smetti() { for (const s of this.strati) s.via = true }
  get fa() { for (const s of this.strati) if (!s.via && GESTI[s.nome]) return s.nome; return this.R ? 'zuffa' : null }
  /** Cammina fin lì. giro: come girarsi all'arrivo. */
  vai(x, z, { v = .95, giro = null, entro = .06, fianco = false /* cammina di lato, guardando dove dice giro */ } = {}) { this.meta = { x, z, v, giro, entro, fianco }; if (this.stare !== 'piedi') this.alza() }
  ferma() { this.meta = null }
  /** posto: { x, z, giro, quota, tavolo } col centro del sedile. come: 'stravacca' | 'mangia' | 'dorme'. */
  siedi(posto, come = 'stravacca') { if (this.R) return; this.posto = { quota: .46, y: this.c.y, ...posto }; this.voglia = 'siede'; this.come = come; this.meta = null; this.smetti() }
  /** letto: { x, z, giro (dove guardano i piedi), quota, lato: ±1 da che parte si sale }. */
  sdraia(letto) { if (this.R) return; const l = letto.lato ?? 1, g = letto.giro + l * PI / 2; this.letto = { quota: .48, ...letto, lato: l }; this.posto = { x: letto.x + sin(g) * .30, z: letto.z + cos(g) * .30, giro: g, quota: this.letto.quota, y: letto.y ?? this.c.y }; this.voglia = 'sdraio'; this.come = 'dorme'; this.meta = null; this.smetti() }
  alza() { this.voglia = 'piedi' }
  /** Sugli sci: la posizione la decide chi chiama, a ogni quadro e prima di passo(). Qui ci sono solo la posa e gli sci.
   *  o: { x, z, giro, v, y: quota della neve (senza, c.suolo), aria: metri sopra la neve, piega: radianti, positiva quando curva alla sua sinistra }. Senza piega la ricava dalla curva.
   *  Con null se li toglie e resta in piedi, con la velocità che aveva. Dove vanno gli sci: k.sci[0] sinistro, k.sci[1] destro, { x, y, z, giro, punta (radianti, positiva a valle), spigolo }. */
  scia(o) {
    const c = this.c; if (!o) { if (!this.S) return; const S = this.S, v = min(1.2, S.v); this.S = null; this.sci = null; c.fermi = false; c.alza = 0; c.aria = 0; this.g = c.giro; this.v = v; this.dx = sin(c.giro); this.dz = cos(c.giro); this.partito = v > .05; c.vx = this.dx * v; c.vz = this.dz * v; for (const i of [0, 1]) { const f = c.piedi[i]; c.passo(i, f.x + c.vx * .3, f.z + c.vz * .3, f.g, .30 + .06 * i, 0) } /* scende dallo sci */ this.scesa = 0; return }
    if (this.R) return; if (!this.S) { this.smetti(); this.meta = this.posto = this.letto = this.dopo = null; this.stare = this.voglia = 'piedi'; this.q = this.vq = 0; c.siede = 0; const co = cos(c.giro), si = sin(c.giro); this.S = { k: c.nuovo ? 1 : 0, giro: o.giro, w: 0, piega: 0, aria: 0, va: 0, volo: 0, su: 0, botta: 0, pende: 0, monta: c.piedi.map((f) => ({ x: (f.x - c.x) * co - (f.z - c.z) * si, z: (f.x - c.x) * si + (f.z - c.z) * co, y: f.y - c.y, g: gira(f.g - c.giro) })), posto: 0, v: 0 }; this.sci = [0, 1].map(() => ({ x: 0, y: 0, z: 0, giro: 0, punta: 0, spigolo: 0 })) }
    this.S.o = o
  }
  /** Una botta amichevole o no: verso nel gruppo, forza in m/s. Il busto la prende prima, i piedi recuperano da soli. */
  urto(x, z, forza = .6) { if (this.R) return; this.botte.push({ x, z, f: forza, t: 0 }); this.colpetto(forza); if (forza > .8) for (const s of this.strati) if (s.G.cattiva) s.via = true }
  /** Una testata presa in faccia: testa e spalle indietro, un passo per non cadere, poi le mani al viso. */
  incassa(d, forza = 1, da = null) { if (this.R || this.S) return; this.urto(d.x, d.z, 1.45 * forza); if (this.stare !== 'piedi') return; this.smetti(); if (da) { this.altro = da; this.tu = da.c } this.strati.push({ nome: 'preso', G: GESTI.preso, m: { forza }, u: 0, k: .55, via: false }); this.prossimo = max(this.prossimo, 4) }
  /** Uno scherzo ricevuto: ride, si offende o lo rende. Mai due volte di fila lo stesso, e chi ha già risposto non ricomincia. */
  reagisce(da, m = {}) {
    if (this.R || this.S || this.stare !== 'piedi') return; const L = ['ride', 'offeso', 'rimanda'].filter((n) => n !== this.reagi && !(n === 'rimanda' && m.risposta)), n = this.reagi = L[this.dado(L.length)]; this.smetti(); this.meta = null; this.altro = da; this.tu = da.c
    if (n === 'rimanda') { const R = ['spinta', 'pacca', 'spallata'].filter((q) => q !== this.resa_); this.resa_ = R[this.dado(R.length)]; this.torna = { t: .85 + .6 * this.caso(), nome: this.resa_, altro: da } } else { this.chiedi(n, { altro: da }); const s = this.strati[this.strati.length - 1]; if (s && !s.via) s.u = -.30 - .2 * this.caso() }
  }
  scuote(gradi) { this.c.V[B.tz] += gradi * 9 }
  /** La zuffa vera, con le regole di tutti (reazione.js). casa: { nemico(), colpisce(e), ostacoli, muro… }. Finisce con una resa o con un vanto. */
  zuffa(casa) {
    const p = this.bimbo() ?? (protetto(casa.nemico()) ? casa.nemico() : null); if (p) { this.tu = p; this.inchina(); return null } if (this.R) return this.R; if (this.stare !== 'piedi') { this.alza(); this.dopo = ['zuffa', casa]; return null }
    const K = this, c = this.c; this.smetti(); this.meta = null; c.suolo ??= () => c.y; this.esito = null
    const mia = Object.assign(Object.create(casa), { breve: false, fine(R) { if (R.vita < .34 * R.pieno || R.volte > 0) { K.esito = 'resa'; return true } return false }, lontano(l) { if (l > 5) { K.esito = 'vinto'; return true } return false }, voce(k) { if (k === 'basta') K.esito = 'vinto'; else if (k === 'scusa' || k === 'scappa') K.esito = 'resa'; casa.voce?.(k) },
      colpisce(e) { return casa.colpisce?.({ ...e, che: e.che === 'jab' ? 'spinta' : e.che, forza: (e.forza ?? 1) * .6 }) ?? 0 }, terra(v) { K.colpetto(1.6); K.esce('tonfo', { forza: v }); casa.terra?.(v) } })
    if (!mia.ostacoli) mia.ostacoli = []; this.R = new Reazione(c, mia, this.I); this.R.vx = c.vx; this.R.vz = c.vz; this.R.attesa = .7; this.R.va('affronta', 11); return this.R
  }
  prende(e) { this.R?.prende(e); this.colpetto(1) }

  // ───────── Chi ha davanti
  /** Il bambino, l'allievo o il maestro più vicino, se è abbastanza vicino: davanti a loro niente bravate. */
  bimbo() { if (this.tu && protetto(this.tu)) return this.tu; let b = null, d = CALMA; for (const q of this.vicini ?? []) if (protetto(q)) { const l = hypot(q.x - this.c.x, q.z - this.c.z); if (l < d) { d = l; b = q } } return b }
  inchina() { if (this.strati.some((s) => s.nome === 'inchino' && !s.via)) return 'inchino'; if (this.stare !== 'piedi') return null; this.smetti(); this.meta = null; this.strati.push({ nome: 'inchino', G: GESTI.inchino, m: {}, u: 0, k: 0, via: false }); this.esce('inchino', { chi: this.tu }); return 'inchino' }
  xyz(o) { return [o.x, o.y, o.z] }
  /** Dove si porta le mani chi ha preso un colpo in faccia: il proprio naso. */
  mioViso(o) { this.c.posa.punto(o, 'Head', 0, .045, .105); return o }
  /** La spalla dell'altro più vicina a me. */
  spallaSua(o) { const q = this.tu; if (!q.posa) return this.petto(o); const a = this.p1 ??= {}; q.posa.punto(o, 'L_UpperArm', 0, 0, 0); q.posa.punto(a, 'R_UpperArm', 0, 0, 0); if (hypot(a.x - this.c.x, a.z - this.c.z) < hypot(o.x - this.c.x, o.z - this.c.z)) { o.x = a.x; o.y = a.y; o.z = a.z } return o }
  /** Chiude un gesto da dentro: `m` è il suo. */
  finisci(m) { for (const s of this.strati) if (s.m === m) s.via = true }
  /** Dov'è l'arma che ha in mano (16 numeri per Matrix4.fromArray), o null. */
  dovArma() { return matrice(this) }
  carattere() { return this.I.nervi > .62 ? 'spaventato' : this.I.coraggio > .70 ? 'spavaldo' : 'offeso' }
  petto(o) { const q = this.tu; o.x = q.petto?.x ?? q.x; o.z = q.petto?.z ?? q.z; o.y = q.petto?.y ?? (q.y ?? 0) + 1.32 * (q.k ?? 1); return o }
  testa(o) { const q = this.tu; if (q.posa) { q.posa.punto(o, 'Head', 0, .1, 0); return o } o.x = q.testa?.x ?? q.x; o.z = q.testa?.z ?? q.z; o.y = q.testa?.y ?? (q.y ?? 0) + 1.68 * (q.k ?? 1); return o }
  lontano() { return this.tu ? hypot(this.tu.x - this.c.x, this.tu.z - this.c.z) : 1e9 }
  direzione() { const x = this.tu.x - this.c.x, z = this.tu.z - this.c.z, l = hypot(x, z) || 1; return { x: x / l, z: z / l } }
  daCheParte() { const g = gira(Math.atan2(this.tu.x - this.c.x, this.tu.z - this.c.z) - this.c.giro); return g >= 0 ? 1 : -1 }
  /** Quanto manca alla mano i per arrivare al punto o. */
  mano(i, o) { const h = this.h ??= {}; this.c.posa.punto(h, i ? 'R_Hand' : 'L_Hand', 0, 0, 0); return hypot(h.x - o.x, h.y - o.y, h.z - o.z) - .06 }
  mani(o) { return min(this.mano(0, o), this.mano(1, o)) }

  // ───────── Come si sposta. Tutto passa da una velocità sola, che prende peso piano
  volta(g, presto = .7) { this.verso_ = g; this.svolta = max(this.svolta, presto) }
  voltaVerso(q, presto) { if (q) this.volta(Math.atan2(q.x - this.c.x, q.z - this.c.z), presto) }
  versoTu(fermo, v, lato, gioco = .30) { const d = this.direzione(), l = this.lontano(); this.voltaVerso(this.tu, .7); if (l > fermo + (this.v > .05 || this.partenza > 0 ? .02 : gioco)) this.meta = { x: this.tu.x - d.x * fermo + d.z * lato, z: this.tu.z - d.z * fermo - d.x * lato, v: min(v, .35 + (l - fermo) * 1.1), giro: Math.atan2(d.x, d.z), entro: .05, segue: true }; else if (this.meta?.segue) this.meta = null }
  /** Quanto corri, visto da lui: chiesto a ogni quadro di un colpo. x, z: dove sarai fra un attimo, così si volta lì e non dov'eri. */
  scarto() { const q = this.tu, m = this.mira_ ??= { t: -9, vx: 0, vz: 0 }, dt = this.t - m.t; if (dt > 0) { const ok = dt < .1, e = ok ? 1 - exp(-dt * 18) : 1, lim = (v) => stringi(v, -4, 4); m.vx += ((ok ? lim((q.x - m.px) / dt) : 0) - m.vx) * e; m.vz += ((ok ? lim((q.z - m.pz) / dt) : 0) - m.vz) * e; m.px = q.x; m.pz = q.z; m.t = this.t } m.x = q.x + m.vx * .24; m.z = q.z + m.vz * .24; return m }
  /** L'affondo: il passo con cui il colpo arriva addosso. Si regola su dove sei adesso: se ti scosti allunga, se sei sotto arretra. arrivo: a che distanza mano o arma toccano; T: quando. */
  affonda(arrivo, u, T, prima = .36) { if (!this.tu || u > T + .06) return; if (this.meta) this.meta.giro = null /* l'ultimo ordine di cammino lo girava dov'era diretto prima, e il forcone passava di fianco; lo slancio invece resta */; const q = this.scarto(), l = this.lontano(), d = this.direzione(), via = q.vx * d.x + q.vz * d.z; if (u < T - prima) { if (via > .25 && l > arrivo) this.impulso(stringi(via + (l - arrivo - .35) * .8, 0, 2)) /* carica camminandoti dietro: piantato lì, te ne andavi */; return } if (abs(l - arrivo) < .05 && abs(via) < .1) return; this.impulso(stringi((l - arrivo) / max(.09, T - u) + stringi(via, -2, 2), -1.2, 3.2)) }
  impulso(v) { this.imp += v } diLato(v) { this.lat += v }
  /** Il peso sulla gamba che regge, prima che l'altra si stacchi. */
  peso(k) { this.caricoLato = max(this.caricoLato, k) }
  occhiSu(q, k) { if (!q || k <= .01) return; const h = q === this.tu ? this.testa(QUI) : { x: q.x, y: (q.y ?? 0) + 1.6, z: q.z }; this.c.guarda(h.x, h.y, h.z, k) }
  /** Chi si avvicina lo si segue con gli occhi: `cura` (0..1) la decide krampus-accorge.js. La testa arriva fin dove arriva un collo; da seduti aiuta il busto. */
  tieneDocchio(dt) {
    const c = this.c, q = this.tu; let vuole = this.cura ?? 0; if (!q || this.altro || this.letto || this.come === 'dorme' && this.posto || c.cade) vuole = 0; const a = q ? gira(Math.atan2(q.x - c.x, q.z - c.z) - c.giro) : 0, lim = this.gira_ ? 1.75 : 1.95; this.gira_ = abs(a) > lim; if (this.gira_) vuole = 0
    const w = this.occhi = lerp(this.occhi ?? 0, vuole, 1 - exp(-dt * (vuole > (this.occhi ?? 0) ? 5 : 2.6))); if (w < .02) return; if (this.stare !== 'piedi') piu(c, w, { sy: stringi(a * GRADI * .28, -20, 20), brx: -2 }); this.occhiSu(q, w * .92)
  }
  risata(k) { if (k > .02) ridi(this.c, this.t, k) }
  colpetto(f) { this.campane.va += 2.6 * f * (this.caso() < .5 ? -1 : 1); this.campane.vl += 2.2 * f * (this.caso() < .5 ? -1 : 1); if (f > .1) this.esce('rintocco', { forza: min(1, f * this.libere()) }) }
  libere() { return 1 - .92 * this.muta }

  /** Un quadro. mondo: { tu, vicini } (chi c'è attorno, con bimbo / bambino / ruolo). */
  passo(dt, mondo) {
    if (dt <= 0) return; dt = min(dt, .1); const c = this.c, T = c.T; this.t += dt; if (mondo) { if (mondo.tu && !this.altro) this.tu = mondo.tu; this.vicini = mondo.vicini ?? this.vicini } if (c.aria && !this.strati.some((s) => s.G.vola)) c.aria = 0 // un salto lasciato a metà da una zuffa
    if (this.R) return this.lotta(dt); if (this.S) return this.scivola(dt)
    this.imp = this.lat = this.svolta = this.caricoLato = this.zitte = 0; this.verso_ = null
    // un bambino che si avvicina ferma tutto, a qualunque punto fosse il gesto
    if (this.strati.some((s) => !s.via && s.G.cattiva)) { const p = this.bimbo(); if (p) { this.tu = p; this.altro = null; this.inchina() } }
    for (const s of this.strati) { const G = s.G, serve = G.serve && !s.via && !s.vicino && !s.m.tempo /* in una lite non aspetta di esserti addosso: l'affondo lo porta lì, in tempo */; if (serve) { const l = this.lontano(); if (l > G.serve + .15) { this.versoTu(G.serve, .95, 0, .06); s.k = min(s.k, 0); s.attende = (s.attende ?? 0) + dt; if (s.attende > 9) s.via = true; continue } if (this.v > .25) { this.meta = null; continue } s.vicino = true; this.meta = null }
      s.u += dt * (s.ritmo ?? 1); s.k = stringi(s.k + (s.via ? -dt / (G.lascia ?? .42) : dt / (G.entra ?? .22)), 0, 1); if (!s.via) { G.segue?.(this, dt, s.u, s.m); if (s.u > (s.m.dura ?? G.dura)) s.via = true } if (s.via && !s.finito) { s.finito = true; G.fine?.(this, s.m) } }
    this.strati = this.strati.filter((s) => !(s.via && s.k <= 0)); if (this.meta?.segue && !this.strati.some((s) => !s.via && (s.G.serve || s.nome === 'avanza'))) this.meta = null; if (this.stare === 'piedi' && this.dopo && !this.posto) { const [n, m] = this.dopo; this.dopo = null; n === 'zuffa' ? this.zuffa(m) : this.chiedi(n, m) }
    if (this.torna && (this.torna.t -= dt) <= 0) { const q = this.torna; this.torna = null; if (!this.fa && q.altro.stare === 'piedi') this.chiedi(q.nome, { altro: q.altro, risposta: true }) }
    this.vizio(dt); this.sposta(dt); this.postura(dt)
    // chi si alza si tira su con calma, anche se aveva una mano al viso: la sveltezza dei gesti torna quando è in piedi
    const sale = this.sale = this.stare !== 'piedi' ? (this.voglia === 'piedi' ? min(1, (this.sale ?? 0) + dt / .3) : max(0, (this.sale ?? 0) - dt / .3)) : max(0, (this.sale ?? 0) - dt / .9), calmo = liscio(0, .6, sale)
    c.fretta = lerp((this.stare === 'piedi' ? lerp(.90, 1.06, this.cam ?? 0) : .74) + .35 * min(1, this.strati.length), .80, calmo); this.base(dt)
    this.tieneDocchio(dt); inGuardia(this, dt); for (const s of this.strati) if (s.k > 0) s.G.posa?.(this, c, s.u, liscio(0, 1, s.k), s.m)
    inGuardia(this, dt, true)
    // dopo uno scherzo non si perdono di vista: si tengono d'occhio finché non ne parte un altro
    if (this.altro && this.stare === 'piedi') { const w = this.occhio = lerp(this.occhio ?? 0, this.fa || this.lontano() > 2.6 ? 0 : 1, 1 - exp(-dt * 4)); this.occhiSu(this.tu, w * .8 * (.8 + .2 * sin(this.t * .9 + this.seme))) }
    if (this.tiene && !this.strati.some((s) => s.nome === 'berretto' || s.nome === 'rende')) { T[B.R + 12] = .85; T[B.R + 13] = .7 }
    this.portaPeso(dt); this.braccia(); this.suona(dt)
    // chi si ferma con un piede in aria lo posa con la stessa caviglia: senza, la punta cambiava di colpo
    if (this.stare === 'piedi' && !c.cade) { this.vola = c.piedi.some((f) => f.t < 1) ? .3 : (this.vola ?? 0) - dt; if (this.vola > 0) { c.va = max(c.va, .06); c.vaS = max(c.vaS || 0, .04) } }
    c.quadro(dt, this.riga)
  }
  /** Un quadro sugli sci. I piedi stanno sulle tavole; il corpo sta basso, entra nella curva col bacino e tiene il busto più dritto, si raccoglie in aria e si stende prima di toccare. */
  scivola(dt) {
    const S = this.S, o = S.o, c = this.c, T = c.T, k = c.k, e = (r) => 1 - exp(-dt * r), alto = o.aria > .02 ? o.aria : 0, neve = o.y ?? (c.suolo ? c.suolo(o.x, o.z) : c.y - S.aria), sin_ = sin(o.giro), cos_ = cos(o.giro)
    // la curva: quanto gira e quanto corre dicono quanto deve pendere
    const w = gira(o.giro - S.giro) / dt; S.giro = o.giro; S.w += (stringi(w, -4, 4) - S.w) * e(9); S.v += ((o.v ?? 0) - S.v) * e(10); const vuole = stringi(o.piega ?? Math.atan(S.v * S.w / 9.81), -.95, .95) * (alto ? .15 : 1); S.piega += (vuole - S.piega) * e(alto ? 4 : 7); const p = S.piega, ap = abs(p), corre = liscio(2, 11, S.v)
    // il volo: si sa quando si tocca, e le gambe si preparano
    const va = alto || S.aria ? (alto - S.aria) / dt : 0; if (alto) { S.va = S.volo ? lerp(S.va, va, e(30)) : va; S.volo += dt } else if (S.volo) { S.botta = S.volo > .12 ? min(1, .22 + abs(min(0, S.va)) * .13) : 0; if (S.botta) { /* il corpo continua a scendere da solo (Corpo.scende): lo fermano le gambe */ c.V[B.sx] += 22 * S.botta; this.colpetto(1.2 * S.botta); this.esce('atterra', { forza: S.botta }) } S.volo = 0; S.va = 0 } S.aria = alto; S.botta *= exp(-dt * 2.6)
    const manca = alto && S.va < 0 ? alto / -S.va : 9, raccolto = S.volo ? liscio(.03, .22, S.volo) * liscio(.12, .36, manca) : 0, disteso = S.volo ? 1 - raccolto : 0; S.su += (raccolto - S.su) * e(12)
    // la pendenza sotto gli sci; in aria le punte seguono la traiettoria
    let pende = S.pende; if (alto) pende = stringi(-Math.atan2(S.va, max(4, S.v)) * .5, -.35, .5); else if (c.suolo) pende = Math.atan2(c.suolo(o.x - sin_ * .85, o.z - cos_ * .85) - c.suolo(o.x + sin_ * .85, o.z + cos_ * .85), 1.7); S.pende += (stringi(pende, -.7, .7) - S.pende) * e(11 + 3 * S.v) /* più corre, prima la segue */; const q = S.pende
    c.x = o.x; c.z = o.z; c.giro = c.giroPrima = this.g = o.giro; c.voltato = true; c.y = neve + alto; c.vx = c.vz = 0; c.va = 0; c.fermi = true; c.siede = 0; c.fretta = 1.12; S.k = min(1, S.k + dt / .35); const m = liscio(0, 1, S.k)
    c.riposo(); vivo(c, this.t * .8); c.fermi = true; const P = this.pesante, passo = .125 + .035 * P + .05 * corre, basso = .085 + .05 * corre + .05 * ap, dentro = stringi(Math.sin(p) * .46, -.30, .30)
    T[B.ginocchia] += m * (basso + .15 * S.botta + .17 * S.su - .055 * disteso * (1 - S.su)); T[B.largo] = .03
    piu(c, m, { sx: 24 + 9 * corre + 16 * S.su + 14 * S.botta + 20 * q - 10 * disteso, tx: -15 - 8 * corre - 8 * S.su - 6 * S.botta - 8 * q, bz: -.010 - .03 * corre + .16 * sin(q) - .04 * S.su, bx: dentro, sz: -p * 16 + 2.5 * vaga(this.t * .5, this.seme), brz: -p * 13, tz: p * 20, ty: p * 24, sy: -p * 12, broncio: .15 })
    // le braccia: larghe e avanti, quella di fuori più bassa; in aria si aprono per stare in equilibrio, e ondeggiano come può farlo uno così pesante
    for (const i of [0, 1]) { const s = i ? -1 : 1, f = s * p, n = vaga(this.t * .7, 3 + i + this.seme), A = S.su; arto(c, i, m, [s * 0 + .36 + .05 * n + .10 * A + .03 * corre, 1.05 - .04 * corre - .10 * f + .04 * n + .16 * A - .08 * S.botta, .30 + .06 * corre - .08 * A + .03 * f], [-.15, -.15, 1], [-.2, -1, .1], .55, [.95, -.25, -.55], 0) }
    if (o.gara) gareggia(this, dt, m, o.gara, this.S)
    if (this.tiene) { T[B.R + 12] = .85; T[B.R + 13] = .7 }
    // i piedi sulle tavole: quello interno va un po' avanti e più in alto rispetto al corpo, quello che porta il peso è fuori
    for (const i of [0, 1]) { const f = c.piedi[i], s = i ? -1 : 1, M = S.monta[i], av = s * p * .10 * k, a = s * passo * k, X = o.x + a * cos_ + av * sin_, Z = o.z - a * sin_ + av * cos_, terra = alto || !c.suolo ? neve + alto - av * Math.tan(q) : c.suolo(X, Z) + (o.y != null ? o.y - c.suolo(o.x, o.z) : 0), J = this.sci[i]
      const mx = o.x + M.x * cos_ + M.z * sin_, mz = o.z - M.x * sin_ + M.z * cos_; f.x = lerp(mx, X, m); f.z = lerp(mz, Z, m); f.y = lerp(neve + M.y, terra + SUOLA, m) + .05 * sin(PI * m) * (S.k < 1 ? 1 : 0); f.g = o.giro + lerp(M.g, 0, m); f.t = 1; f.x1 = f.x; f.z1 = f.z; f.y1 = f.y; f.g1 = f.g; J.x = f.x; J.y = f.y - SUOLA * m; J.z = f.z; J.giro = f.g; J.punta = q * m; J.spigolo = p * m }
    c.punte = q * GRADI * m; this.braccia(); this.suona(dt); c.quadro(dt, this.riga)
  }
  /** La zuffa la muove reazione.js; quando finisce il corpo torna ai gesti senza ripartire da capo. */
  lotta(dt) {
    const R = this.R, c = this.c, via = R.passo(dt); if (!R.giu && c.fretta > 1.3 && R.fase === 'affronta') c.T[B.largo] += .05; this.suona(dt); c.quadro(dt, this.riga)
    const inPiedi = !R.giu && !c.leva; if (R.casa.guida) { this.fatta ||= via; if (this.fatta && inPiedi) { this.fatta = false; this.R = null; this.esito = null; this.g = c.giro; this.v = 0; this.partito = false; this.scioglie = R.A; this.esce('sciolto', {}) } return } // chi la guida decide il resto: niente resa, niente vanto
    if ((this.esito && inPiedi) || (via && inPiedi) || (inPiedi && (R.fase === 'scappa' || R.fase === 'vattene'))) { const e = this.esito ?? 'resa', N = R.casa.nemico(); this.R = null; this.g = c.giro; this.v = hypot(c.vx, c.vz); if (this.v > .01) { this.dx = c.vx / this.v; this.dz = c.vz / this.v } this.partito = this.v > .05; this.scioglie = R.A; this.tu ??= N; if (e === 'resa') { this.rispetta = true; if (R.vita < .34 * R.pieno) this.zoppo = 1 } this.esce(e, {}); this.chiedi(e === 'resa' ? 'resa' : 'vanto'); if (e === 'resa') this.coda = 'rispetto' }
  }
  vizio(dt) {
    if (this.coda && !this.strati.length) { this.chiedi(this.coda); this.coda = null } if (this.strati.some((s) => !s.via)) return; if (this.posto && this.stare === 'piedi' || this.voglia !== this.stare || this.come === 'dorme' && this.posto || this.come === 'mangia' && this.posto) return
    if (this.arma) return // con la roba in mano non si gratta
    if ((this.prossimo -= dt) > 0) return; const su = this.stare !== 'piedi', L = Object.keys(VIZI).filter((n) => n !== this.ultimo && (!su || VIZI[n].seduto) && (this.v < .2 || VIZI[n].cammina)); this.prossimo = 3.5 + 9 * this.caso() ** 1.5; if (!L.length) return
    const n = this.ultimo = L[this.dado(L.length)]; this.strati.push({ nome: n, G: VIZI[n], m: {}, u: 0, k: 0, via: false })
  }
  /** Velocità, partenza, svolta. Chi è fermo prima carica una gamba, e solo dopo si muove. */
  sposta(dt) {
    const c = this.c; if (this.stare !== 'piedi') { c.vx = c.vz = 0; this.v = 0; this.g = c.giro; return }
    let vuole = 0, g = this.verso_, presto = this.svolta, dx = 0, dz = 0; const M = this.meta
    if (M) { dx = M.x - c.x; dz = M.z - c.z; const l = hypot(dx, dz); if (l < M.entro && this.v < .2) { if (M.giro != null) { g = M.giro; presto = .8 } if (M.giro == null || abs(gira(M.giro - c.giro)) < .06) { this.meta = null; this.arrivato = true } } else { if (M.fianco) { g ??= M.giro; presto = 1 } g ??= Math.atan2(dx, dz); if (!M.fianco && l < .45 && M.giro != null && abs(gira(M.giro - Math.atan2(dx, dz))) > .6) g = c.giro; presto = max(presto, .75); const storto = abs(gira(Math.atan2(dx, dz) - c.giro)); vuole = min(M.v, Math.sqrt(2 * .95 * l)) * (l < .5 || M.fianco ? 1 : 1 - .85 * liscio(.5, 1.5, storto)); dx /= l || 1; dz /= l || 1 } }
    // la partenza: prima il peso
    const voltare = g != null && abs(gira(g - c.giro)) > .25, muove = vuole > .08 || voltare; let aspetta = false
    if (muove && !this.partito && this.v < .06) { if (this.partenza <= 0) { this.partenza = .32; const G = c.giro, d = (i) => (c.piedi[i].x - c.x) * sin(G) + (c.piedi[i].z - c.z) * cos(G); if (abs(d(0) - d(1)) > .05) c.turno = d(0) < d(1) ? 0 : 1; else if (abs(c.X[B.bx]) > .015) c.turno = c.X[B.bx] > 0 ? 1 : 0 } this.partenza -= dt; this.peso(1); if (this.partenza > 0) { vuole = 0; aspetta = true } else this.partito = true } else if (this.v > .06) this.partito = true; else if (!muove) { this.partito = false; this.partenza = 0 } else if (this.v < .3) this.peso(.6)
    // in una curva stretta un piede può restare di fianco, dove la camminata non lo cerca: il corpo rallenta e quel piede si muove subito
    if (this.v > .15) { let i = -1, d = 0; for (const n of [0, 1]) { const p = c.piedi[n]; if (p.t < 1) continue; const h = c.casa(n, QUI, 0), l = hypot(p.x - h.x, p.z - h.z) / c.k; if (l > d) { d = l; i = n } } const o = c.piedi[1 - i]
      if (i >= 0) { vuole *= 1 - .75 * liscio(.40, .60, d); const p = c.piedi[i], h = c.casa(i, QUI, 0), fianco = abs((p.x - h.x) * (this.dz ?? 0) - (p.z - h.z) * (this.dx ?? 0)); if (d > .33 && (fianco > .10 || this.v < 1.0) && o.t >= .5) { c.passo(i, h.x + c.vx * .42, h.z + c.vz * .42, h.g, .40, .12); c.turno = 1 - i } } }
    // la velocità è una freccia con un peso: cambiando strada non scatta nella direzione nuova, prima perde quella vecchia
    { const x = (this.dx ?? 0) * this.v, z = (this.dz ?? 0) * this.v, qx = (M ? dx : this.dx ?? 0) * vuole - x, qz = (M ? dz : this.dz ?? 0) * vuole - z, q = hypot(qx, qz), dritto = this.v > .05 && M ? dx * this.dx + dz * this.dz : 1, a = lerp(2.6, vuole > this.v ? 1.35 : 1.7, liscio(.80, .98, dritto)) * dt, w = q > a ? a / q : 1, nx = x + qx * w, nz = z + qz * w; this.v = hypot(nx, nz); if (this.v < .005) this.v = 0; else { this.dx = nx / this.v; this.dz = nz / this.v } }
    const G = c.giro, e = 1 - exp(-dt * 16); this.iv = lerp(this.iv ?? 0, this.imp, e); this.il = lerp(this.il ?? 0, this.lat, e)
    // le botte: spingono per qualche centesimo, poi i passi le mangiano
    for (const b of this.botte) { const w = min(dt, .08 - b.t) / .08; if (w > 0) { this.sx += b.x * b.f * w; this.sz += b.z * b.f * w; const lx = b.x * cos(G) - b.z * sin(G), lz = b.x * sin(G) + b.z * cos(G), V = c.V; V[B.sx] += 150 * lz * b.f * w; V[B.sz] -= 130 * lx * b.f * w; V[B.tx] -= 120 * lz * b.f * w; V[B.tz] += 110 * lx * b.f * w; V[B.ginocchia] += .5 * b.f * w } b.t += dt } this.botte = this.botte.filter((b) => b.t < .08); const f = exp(-dt * 3.4); this.sx *= f; this.sz *= f
    let vx = (this.dx ?? 0) * this.v + sin(G) * this.iv + cos(G) * this.il + this.sx, vz = (this.dz ?? 0) * this.v + cos(G) * this.iv - sin(G) * this.il + this.sz
    if (this.muro?.(c.x + vx * dt + sin(G) * .1, c.z + vz * dt + cos(G) * .1)) { vx = vz = 0; this.v = 0; this.sx = this.sz = 0; this.meta = null; this.esce('muro', {}) }
    if (hypot(vx, vz) < .012) vx = vz = 0; c.vx = vx; c.vz = vz; c.x += vx * dt; c.z += vz * dt; if (c.suolo) c.y = c.suolo(c.x, c.z)
    // girarsi: la testa c'è già arrivata, il corpo la segue prendendo velocità
    const d = g == null ? 0 : gira(g - c.giro), W = d && !aspetta ? Math.sign(d) * min(1.2 + 2.6 * presto, Math.sqrt(2 * 7 * abs(d))) * liscio(.01, .10, abs(d)) : 0; this.wg += stringi(W - this.wg, -11 * dt, 11 * dt); c.giro += this.wg * dt; this.g = c.giro; this.manca = d
  }
  /** In piedi, seduto, sdraiato: si passa sempre dall'uno all'altro, e si può tornare indietro a metà. */
  postura(dt) {
    const c = this.c, P = this.posto; if (!P) return; const h = .42, k = c.k
    if (this.stare === 'piedi') {
      if (this.voglia === 'piedi') { this.posto = this.letto = null; return } const x = P.x + sin(P.giro) * h, z = P.z + cos(P.giro) * h, l = hypot(x - c.x, z - c.z)
      if (l > .07 || abs(gira(P.giro - c.giro)) > .09 || this.v > .1) { if (!this.meta) { const davanti = (c.x - P.x) * sin(P.giro) + (c.z - P.z) * cos(P.giro), gira1 = abs(gira(P.giro - c.giro)) > .3 && davanti < 2 * h ? .30 : 0; this.meta = { x: x + sin(P.giro) * gira1, z: z + cos(P.giro) * gira1, v: .85, giro: P.giro, entro: .06 } } return } if (c.piedi.some((f) => f.t < 1)) return
      this.meta = null; this.v = 0; const ex = (P.x - c.x) * sin(c.giro) + (P.z - c.z) * cos(c.giro); c.x += sin(c.giro) * ex; c.z += cos(c.giro) * ex; c.posa.bz -= ex / k; c.moto.x = c.x; c.moto.z = c.z; this.stare = 'siede'; this.ts = 0; this.lx = c.x - P.x; this.lz = c.z - P.z; this.q = this.vq = 0; c.wGiro = 0; this.wg = 0; return
    }
    this.ts += dt; { const e = exp(-dt * 3); this.lx *= e; this.lz *= e }
    // su e giù dal letto: q va da 0 (seduto sul bordo) a 1 (disteso)
    const vuole = this.voglia === 'sdraio' && this.letto && this.ts > 1.1 ? 1 : 0, prima = this.q; { const w = 2.5, d = this.q - vuole, u = (this.vq + w * d) * dt, e = exp(-w * dt); this.vq = (this.vq - w * u) * e; this.q = vuole + (d + u) * e } if (abs(this.q - vuole) < .002 && abs(this.vq) < .005) { this.q = vuole; this.vq = 0 }
    if (this.q > .002 && this.letto) { const L = this.letto, q = liscio(0, 1, this.q); c.x = lerp(P.x, L.x, q) + this.lx; c.z = lerp(P.z, L.z, q) + this.lz; c.giro = P.giro + gira(L.giro - P.giro) * q } else { c.x = P.x + this.lx; c.z = P.z + this.lz; c.giro += gira(P.giro - c.giro) * (1 - exp(-dt * 5)) } c.moto.x = c.x; c.moto.z = c.z
    if (this.voglia === 'piedi' && this.q <= .02) { // tira i piedi sotto, si piega avanti, e solo dopo si alza
      this.su = (this.su ?? 0) + dt; const sotto = c.piedi.every((f) => f.t >= 1 && (f.x - c.x) * sin(c.giro) + (f.z - c.z) * cos(c.giro) < .42 * k); if (!sotto) this.su = min(this.su, .30); if (this.su > .72 && !c.seduta && !c.carico) { const a = (c.piedi[0].x + c.piedi[1].x) / 2, b = (c.piedi[0].z + c.piedi[1].z) / 2, ex = max(.2, (a - c.x) * sin(c.giro) + (b - c.z) * cos(c.giro)); c.x += sin(c.giro) * ex; c.z += cos(c.giro) * ex; c.posa.bz -= ex / k; this.tieniMani(ex / k); this.lasciaMani = { t: 0, y: P.quota / k + .13, z: .30 - ex / k }; c.moto.x = c.x; c.moto.z = c.z; this.stare = 'piedi'; this.su = 0; this.posto = this.letto = null; this.wg = 0; this.colpetto(.7) }
    } else this.su = 0
  }
  /** Il riferimento passa dal sedile alle caviglie: le mani appoggiate devono restare dove sono, anche col busto piegato. */
  tieniMani(ex) {
    const c = this.c, R = c.posa.R, n = INDICE.Spine2 * 4, a = 2 * Math.atan2(R[n], R[n + 3]); for (const [o, j] of [[B.L, B.mL], [B.R, B.mR]]) { const m = c.X[j], p = (1 - m) * cos(a) + m, q = (1 - m) * sin(a), d = p * p + q * q || 1, dy = -q * m * ex / d, dz = -p * m * ex / d; for (const V of [c.X, c.A1, c.A2]) { V[o + 1] += dy; V[o + 2] += dz } }
  }
  /** Dove stanno i piedi di chi è seduto o disteso: ci vanno con un passo, o seguono le gambe che salgono sul letto. */
  piediGiu(dt, avanti, largo, aperti, distesa) {
    const c = this.c, k = c.k; if (!c.era || c.seduta) { this.pf = null; return } const q = liscio(0, 1, this.q), co = cos(c.giro), si = sin(c.giro)
    if (this.q < .002) { this.pf = null; for (const i of [0, 1]) { const f = c.piedi[i], s = i ? -1 : 1, z = avanti[i] * k, x = s * largo[i] * k, X = c.x + si * z + co * x, Z = c.z + co * z - si * x, g = c.giro + s * aperti / GRADI; if (f.t >= 1 && c.piedi[1 - i].t >= 1 && hypot(X - f.x, Z - f.z) + .1 * abs(gira(g - f.g)) > .07) c.passo(i, X, Z, g, .46, .045, this.posto.y) } return }
    const pf = this.pf ??= c.piedi.map((f, i) => { const o = this.disteso(i, distesa); return { x: f.x - o.x, y: f.y - o.y, z: f.z - o.z, g: gira(f.g - o.g) } }), e = exp(-dt * 5)
    for (const i of [0, 1]) { const f = c.piedi[i], o = this.disteso(i, distesa), p = pf[i]; for (const n of ['x', 'y', 'z', 'g']) p[n] *= e; f.t = 1; f.x = f.x1 = o.x + p.x; f.y = f.y1 = o.y + p.y; f.z = f.z1 = o.z + p.z; f.g = f.g1 = o.g + p.g } c.punte = -72 * q
  }
  disteso(i, D) { const c = this.c, k = c.k, s = i ? -1 : 1, q = liscio(0, 1, stringi(this.q * 1.12 - i * .10 * (this.letto?.lato ?? 1) * -1, 0, 1)), z = lerp(.40, D.lunga[i], q) * k, x = s * lerp(.15, D.largo[i], q) * k, co = cos(c.giro), si = sin(c.giro); return { x: c.x + si * z + co * x, z: c.z + co * z - si * x, y: this.posto.y + lerp(0, (this.letto?.quota ?? .48) + .12, q) + .10 * sin(PI * q), g: c.giro + s * lerp(12, 22, q) / GRADI } }

  // ───────── La base: camminare, stare, stravaccarsi, mangiare, dormire
  base(dt) {
    const c = this.c, T = c.T, t = this.t, v = hypot(c.vx, c.vz), S = this.stare !== 'piedi'
    if (!S) {
      c.siede = 0; c.punte *= exp(-dt * 8); const w = this.cam = lerp(this.cam ?? 0, v > .12 ? 1 : 0, 1 - exp(-dt * 7)); if (w > .02) AZIONI.cammina(c, t, {}); else { c.riposo(); vivo(c, t * .82) }
      // il carico sulla schiena: busto avanti a fare da contrappeso, ginocchia mai dritte, gambe larghe, braccia staccate dal pelo
      const p = this.pesante; piu(c, p, { sx: 5.5, tx: -3, bz: -.012, ginocchia: .018, largo: .03 }); T[B.aperti] += 5
      for (const i of [0, 1]) { const o = i ? B.R : B.L, s = i ? -1 : 1; T[o] += s * .055; T[o + 1] += .015; T[o + 3] += s * .35; T[o + 12] += .12 }
      if (w > .02) { const f = (c.fase ?? 0) + .07, a = 2 * PI * f, k = w * p * min(1, v / .7); piu(c, k, { ginocchia: .045, bx: .030 * sin(a), sz: -4.2 * sin(a), brz: -2.2 * sin(a), tz: 2.4 * sin(a), sy: 3.5 * cos(a), sx: 2.2 * cos(2 * a + .6) }) }
      const M = this.lasciaMani; if (M) { M.t += dt; const q = 1 - liscio(.02, .55, M.t); piu(c, q, { sx: 22, tx: -8 }); for (const i of [0, 1]) arto(c, i, q, [.17, M.y + .25 * liscio(.05, .5, M.t), M.z], [-.25, -.5, .85], [0, -1, -.2], .3, [.9, .3, -.6], 1); if (q <= 0) this.lasciaMani = null } // le mani spingono sulle ginocchia finché il peso non è sui piedi
      if (this.zoppo > 0) { this.zoppo -= dt / 60; const i = this.seme & 1, regge = c.piedi[1 - i].t < 1 && c.piedi[i].t >= 1 ? 1 : 0, z = this.zz = lerp(this.zz ?? 0, regge, 1 - exp(-dt * 12)), s = i ? -1 : 1; piu(c, z * w, { ginocchia: .05, sz: -s * 8, bx: s * .03, sx: 5 }) } // sulla gamba che fa male ci resta poco e cede
      if (this.manca && abs(this.manca) > .12) piu(c, 1, { ty: stringi(this.manca * GRADI * .55, -48, 48) }) // la testa si volta prima del corpo
      return
    }
    c.riposo(); vivo(c, t * .7); const Q = (this.posto.quota) / c.k, tav = (this.posto.tavolo ?? .76) / c.k; c.siede = 1; c.suPanca = true; c.avanti = .40; T[B.by] = Q + .11 - c.posa.L.bacino; T[B.ginocchia] = 0; T[B.largo] = .10; T[B.brz] *= .25; T[B.bx] *= .3; T[B.brx] = -4; T[B.sx] += 8
    const su = this.voglia === 'piedi' ? liscio(.15, .62, this.su ?? 0) : 0, come = this.come, giu = liscio(.35, 1.3, this.ts) * (1 - liscio(0, .45, this.su ?? 0)) * (this.voglia === 'piedi' ? 1 : 1)
    if (come === 'mangia') this.mangia(dt, giu, tav); else if (come === 'dorme' && this.voglia !== 'sdraio' && !this.letto) this.russaSeduto(dt, giu); else if (!this.letto) this.stravacca(giu)
    if (this.letto && this.q > .001) this.dorme(dt); else if (come === 'stravacca' || come === 'dorme' && !this.letto) this.piediGiu(dt, giu > .5 ? this.gambe : [.36, .36], giu > .5 ? [.27, .24] : [.15, .15], giu > .5 ? 24 : 14); else this.piediGiu(dt, this.voglia === 'piedi' ? [.30, .30] : [.42, .34], [.19, .19], 16)
    if (su) { piu(c, su, { sx: 27, tx: -9 }); for (const i of [0, 1]) arto(c, i, su, [.17, Q + .13, .30], [-.25, -.5, .85], [0, -1, -.2], .3, [.9, .3, -.6], 1) }
  }
  get gambe() { const i = this.seme & 1; return i ? [.80, .52] : [.55, .82] }
  /** Stravaccato: il bacino scivola avanti, un braccio sullo schienale, l'altro sulla pancia. Ogni tanto cambia. */
  stravacca(k) {
    const c = this.c, t = this.t, n = Math.floor(t / 13 + this.seme * .37), cambia = liscio(0, .12, t / 13 + this.seme * .37 - n), lato = (j) => (sin(j * 78.233 + this.seme * 12.9) > 0 ? 1 : 0), a = lerp(lato(n - 1), lato(n), cambia); piu(c, k, { bz: .13, by: -.015, brx: -21, sx: -20 + .8 * sin(t * 1.4), tx: 15 + 2 * vaga(t * .2, this.seme), tz: 5 * vaga(t * .13, 2), sz: 5 * (a - .5) }); c.T[B.largo] += .06 * k
    for (const i of [0, 1]) { const d = i ? a : 1 - a; arto(c, i, k * d, [.56, 1.30 + .01 * sin(t * .9), -.13], [.92, -.22, .1], [0, -1, .1], .22, [.4, .1, -1]); arto(c, i, k * (1 - d), [.03, 1.03, .20 + .006 * sin(t * 1.4)], [-.95, -.05, 0], [0, 0, -1], .25, [1, -.55, -.1]) } verso(c, k, { sorriso: .35 })
  }
  /** Mangia con le mani: i gomiti sul tavolo, la bocca va incontro alla carne, lo strappo lo dà la testa. Nessun morso dura come l'altro. */
  mangia(dt, k, tav) {
    const c = this.c, T = c.T; let M = this.morso; if (!M || M.t > M.T) { const n = (M?.n ?? 0) + 1; M = this.morso = { n, t: 0, T: this.caso(3.4, 6.4), lato: this.caso() < .5 ? 1 : -1, forza: this.caso(.6, 1.1), via: this.caso(.35, .8), pulisce: n % 3 === 2 && this.caso() < .75 }; M.dato = false } M.t += dt
    const u = M.t - M.via, su = gobba(0, .42, .86, 1.35, u), morde = gobba(.36, .5, .60, .70, u), tira = gobba(.60, .72, .80, 1.05, u) * M.forza, mastica = liscio(.8, 1, u) * (1 - liscio(M.T - M.via - .7, M.T - M.via - .1, u)); if (u > .62 && !M.dato) { M.dato = true; this.esce('morso', {}) }
    const pul = M.pulisce ? gobba(1.7, 2.05, 2.35, 2.75, u) : 0; piu(c, k, { sx: 19 + 12 * su - 9 * tira + 1.5 * vaga(this.t * .5, 4), sz: 4 * vaga(this.t * .3, 7), tx: 7 + 3 * su - 19 * tira, ty: M.lato * 17 * tira, tz: -M.lato * 9 * tira }); for (const i of [0, 1]) { const s = i ? -1 : 1; arto(c, i, k * (1 - su), [.075 + .012 * vaga(this.t * .8, i), tav + .13 + .03 * vaga(this.t * .6, i + 2), .37], [-.55, .25, .75], [-.75, -.2, -.3], .72, [1, -.6, .1], 1); arto(c, i, k * su, [.055, 1.525 - .05 * tira, .245 + .07 * tira], [-.6, .55, .3], [-.6, -.1, -.7], .75, [1, -.75, .3]); if (i === (M.lato > 0 ? 0 : 1)) { arto(c, i, k * pul, [lerp(-.18, .05, liscio(1.95, 2.35, u)), 1.50, .24], [-.95, .1, .1], [0, -.6, -.8], .7, [1, .2, .3]) } }
    T[B.gy] = 8 * (1 - su); verso(c, k, { bocca: .8 * gobba(.25, .42, .5, .6, u) + mastica * (.13 + .11 * sin(this.t * 8.2)), sorriso: .1, occhi: .5 * morde })
  }
  /** Dorme seduto: il mento cade, il corpo pende da una parte, poi il sobbalzo lo rimette su. */
  russaSeduto(dt, k) {
    const c = this.c; this.sonno += dt; if (!this.ciclo || this.sonno > this.ciclo) { this.sonno = 0; this.ciclo = this.caso(8, 15); this.pende = this.caso() < .5 ? -1 : 1 } const u = this.sonno, T = this.ciclo, cade = Math.pow(min(1, u / (T - .5)), 1.7) * (1 - liscio(T - .55, T - .30, u)), su = gobba(T - .55, T - .4, T - .35, T, u), r = this.russa(); this.stravacca(k * .9)
    piu(c, k, { tx: 13 + 11 * cade - 16 * su, tz: this.pende * 15 * cade, sz: this.pende * 9 * cade, sx: 9 * cade - 5 * su + 1.7 * r, spL: 3 * r, spR: 3 * r }); verso(c, k, { occhi: 1.1 - .5 * su, bocca: .25 + .2 * r, sorriso: 0 })
  }
  russa() { const f = this.t * .23 + this.seme, x = f - Math.floor(f); if (Math.floor(f) !== this.fr) { this.fr = Math.floor(f); this.esce('russa', {}) } return gobba(0, .42, .5, .92, x) }
  /** Disteso sulla schiena, una mano sulla pancia che sale e scende, un ginocchio aperto. */
  dorme(dt) {
    const c = this.c, T = c.T, q = liscio(0, 1, this.q), r = this.russa(), L = c.posa.L, gamba = L.coscia + L.stinco, i = this.seme & 1; this.sonno += dt; if (!this.ciclo || this.sonno > this.ciclo) { this.sonno = 0; this.ciclo = this.caso(9, 19); this.pende = this.caso(-1, 1) } const mossa = gobba(.0, 1.1, this.ciclo - 1.4, this.ciclo, this.sonno)
    verso(c, q, { by: this.letto.quota / c.k + .125 - L.bacino, bx: 0, bz: 0, brx: -88, sx: -46 + 2 * r, sy: 0, sz: 3 * this.pende * mossa, tx: 13 - 2 * r, ty: 26 * this.pende * mossa, tz: 0, brz: 0, bry: 0, occhi: 1.15, bocca: .2 + .3 * r, sorriso: 0, broncio: .1, spL: 4 + 2 * r, spR: 4 + 2 * r, gx: 0, gy: 0 })
    arto(c, i, q, [.05, 1.06, .195 + .014 * r], [-.93, -.1, 0], [0, 0, -1], .28, [1, -.5, -.25]); arto(c, 1 - i, q, [.34 + .03 * mossa, .98, .0], [.15, -1, .08], [-.3, 0, 1], .35, [.8, -.3, -.6])
    const largo = [.20, .20]; largo[i] = .13; this.piediGiu(dt, [.38, .38], [.15, .15], 14, { lunga: [gamba * .965, gamba * .965], largo })
  }

  /** Un braccio non arriva mai teso di schianto: vicino al limite rallenta, se no il gomito schiocca da una parte all'altra. */
  braccia() {
    const c = this.c, T = c.T, P = c.posa, l = P.L.braccio + P.L.avambraccio, a = .84 * l, z = .95 * l - a; for (const i of [0, 1]) { const o = i ? B.R : B.L, m = T[i ? B.mR : B.mL], n = (i ? INDICE.R_UpperArm : INDICE.L_UpperArm) * 3, x = lerp(P.r[n], P.P[n], m), y = lerp(P.r[n + 1], P.P[n + 1], m), w = lerp(P.r[n + 2], P.P[n + 2], m), dx = T[o] - x, dy = T[o + 1] - y, dz = T[o + 2] - w, d = hypot(dx, dy, dz); if (d <= a) continue; const k = (a + z * (1 - exp((a - d) / z))) / d; T[o] = x + dx * k; T[o + 1] = y + dy * k; T[o + 2] = w + dz * k }
  }

  // ───────── Il peso e i campanacci
  /** Prima di staccare un piede il bacino va sull'altro. Il piede che sta per partire è c.turno. */
  portaPeso(dt) {
    const c = this.c; if (this.scioglie) { const A = this.scioglie; A.tono = 1; A.peso = max(0, A.peso - dt * 2.6); if (A.peso <= 0 || this.R) { if (!this.R) c.cade = null; this.scioglie = null } else A.avanti(c, dt, c.suolo) }
    // un piede sta per restare troppo lontano: il bacino comincia a scendere prima che la gamba sia tesa, così non cade di colpo
    if (this.stare === 'piedi' && !c.cade && !c.nuovo) { const L = c.posa.L, lg = (L.coscia + L.stinco) * c.k * .985; let g = 0; for (const f of c.piedi) for (const t of [.05, ANTICIPO]) { const a = (.10 * c.k) * f.s, X = c.x + c.vx * t + a * cos(c.giro), Z = c.z + c.vz * t - a * sin(c.giro), D = hypot(f.x - X, f.z - Z); if (f.t < 1 && (f.t > .5 && t > .06 || f.t < .5 && abs(this.wg) < .25 && this.v > .75 && this.meta && this.v > this.meta.v - .12)) continue; g = max(g, lg - Math.sqrt(max(.05, lg * lg - D * D))) } for (const f of c.piedi) if (f.t < 1 && f.t > .3) { const r = (1 - f.t) * f.T * .4, a = .10 * c.k * f.s, D = hypot(f.x1 - c.x - c.vx * r - a * cos(c.giro), f.z1 - c.z - c.vz * r + a * sin(c.giro)); g = max(g, (lg - Math.sqrt(max(.05, lg * lg - D * D))) * liscio(.3, .7, f.t)) } this.scesa = lerp(this.scesa ?? 0, stringi(g / c.k, 0, .30), 1 - exp(-dt * 22)); const gia = T_GIU(c); if (this.scesa > gia) c.T[B.ginocchia] += (this.scesa - gia) }
    const k = this.cl = lerp(this.cl ?? 0, this.caricoLato, 1 - exp(-dt * 13)); if (k < .01 || this.stare !== 'piedi') return; const s = c.turno ? 1 : -1 // regge l'altra gamba
    piu(c, k, { bx: s * .075, brz: -s * 3, sz: -s * 3, sx: 3, ginocchia: .02 })
  }
  /** I campanacci pendono dalla cintura: restano indietro quando parte, vanno avanti quando si ferma, e battono a ogni tallone. */
  suona(dt) {
    const c = this.c, K = this.campane; for (const i of [0, 1]) { const f = c.piedi[i]; if (f.t >= 1 && this.era[i] < 1 && this.stare === 'piedi' && !c.cade) { const v = min(1, hypot(c.vx, c.vz)), q = .25 + .5 * v; this.esce('passo', { piede: i, forza: q }); K.vl += (i ? 1 : -1) * 1.5 * q * this.libere(); K.va += .9 * q * this.libere(); this.esce('rintocco', { forza: q * this.libere() }) } this.era[i] = f.t }
    this.muta += ((this.zitte ? this.zitte : 0) - this.muta) * (1 - exp(-dt * 6)); const vx = (c.x - K.x) / dt, vz = (c.z - K.z) / dt; K.x = c.x; K.z = c.z; const G = c.giro, giusto = hypot(vx, vz) < 8; let ax = giusto ? (vx - K.vx) / dt : 0, az = giusto ? (vz - K.vz) / dt : 0; K.vx = giusto ? vx : 0; K.vz = giusto ? vz : 0; ax = stringi(ax, -12, 12); az = stringi(az, -12, 12); const lx = ax * cos(G) - az * sin(G), lz = ax * sin(G) + az * cos(G)
    const n = Math.ceil(dt * 120), h = dt / n, w2 = 9.81 / .16, z = 1.6 + 14 * this.muta; for (let j = 0; j < n; j++) { K.va += (-w2 * K.avanti - lz / .16 - z * K.va) * h; K.avanti += K.va * h; K.vl += (-w2 * K.lato - lx / .16 - z * K.vl) * h; K.lato += K.vl * h; if (K.avanti > .16) { K.avanti = .16; if (K.va > 1.2) this.esce('rintocco', { forza: min(.6, K.va * .08) * this.libere() }); K.va *= -.35 } K.avanti = max(-.9, K.avanti); K.lato = stringi(K.lato, -.7, .7) }
  }
}

/** Due (o più) che si stuzzicano: chi comincia, che cosa fa e quando lo decide il caso, mai due volte di fila la stessa cosa. */
export class Scherzi {
  constructor(L, seme = 3) { this.L = L; this.n = seme * 7919; this.attesa = 1.2; this.era = null; this.chi = null }
  caso(a = 0, b = 1) { this.n = (this.n * 1664525 + 1013904223) >>> 0; return a + (b - a) * this.n / 4294967296 }
  passo(dt) {
    const liberi = this.L.filter((k) => k.stare === 'piedi' && !k.R && !k.fa && !k.meta && !k.torna); if ((this.attesa -= dt) > 0 || liberi.length < 2) return
    const a = this.chi && liberi.includes(this.chi) && this.caso() < .65 ? this.chi : liberi[min(liberi.length - 1, this.caso() * liberi.length | 0)], b = liberi.filter((k) => k !== a).sort((p, q) => hypot(p.c.x - a.c.x, p.c.z - a.c.z) - hypot(q.c.x - a.c.x, q.c.z - a.c.z))[0], N = ['spinta', 'pacca', 'spallata', 'corno', 'testata', 'ride'].filter((n) => n !== this.era), n = N[min(N.length - 1, this.caso() * N.length | 0)]
    this.era = n; a.chiedi(n, { altro: b }); if (n !== 'ride' && b.strati.every((s) => s.via)) { b.altro = a; b.tu = a.c } this.chi = b; this.attesa = this.caso(1.6, 4.5) + (GESTI[n].dura ?? 2) * .7
  }
}
