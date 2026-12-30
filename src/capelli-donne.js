import { dietroOrecchio, liberaOrecchio, piegaFascio, cadutaLunga, radiciFini } from './filamenti.js'
import { posaSuTesta, guida, ricampiona, vesti as vestiTesta, FOLTO } from './chiome.js'
import { attornoOrecchio, VESTE_ORECCHIO } from './orecchio.js'
import { teloSciolto, teloRaccolto } from './telo-donne.js'
import { teloCorto } from './telo-capelli.js'
import { capelliSciolti } from './pettine.js'
import { riccioli, fronte, sopra, strada, CRANI, MAGLIE, Nastri, TESTA, attaccatura, normaleCranio, onda, peli, raggio, sulCranio, sullaPelle, angolo, attorno, pettina, radici, sopraLinea, COLLOTESTA, nuca, FITTO, semina, lato, calotta, curva, coda, elastico, nascono, treccia } from './capelli.js'
// I tagli delle donne e delle bambine com'erano prima dei capelli folti: restano questi finché la versione nuova non piace. Chi li porta ha `prima: 1` nel capo dei capelli (persone-guardaroba.js, corpi-pista.js).
// Quando arrivano quelli nuovi si toglie la scelta `DONNE_PRIMA` in scelta-chioma.js, e con lei questo file e telo-donne.js.
const PI = Math.PI, lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const CX = 0, CY = 1.703, CZ = .012, E = 2.3

function* orlo(N, liv, c, stempio, verso, lungo, seme, solo = () => true) { if (liv > 1) return; const n = liv ? 26 : 420; for (let i = 0; i < n; i++) { const an = (i + caso(i, 11)) / n * 360 - 180, a = an * PI / 180, y = attaccatura(Math.abs(an), stempio) - .001 + .007 * caso(i, 12); let r = .1, p = null; for (let k = 0; k < 4; k++) { p = sulCranio([Math.sin(a) * r, y, .008 + Math.cos(a) * r], c); r = Math.hypot(p[0], p[2] - .008); p[1] = y } if (Math.abs(an) > 82 && Math.abs(an) < 108 || !solo(p, an)) continue
    const [pt, no] = pettina(p, lungo * (.6 + .8 * caso(i, 13)), liv ? 3 : 4, (q, t, n) => verso(q, t, n, i), (t) => .0022 * t + .0008, c, 2), w = (liv ? .0075 : .00052) * (.7 + .6 * caso(i, 14)); N.ciocca(pt, no, (t) => w * (1 - .7 * t), { tinta: 2, seme: Math.floor(caso(i, 15) * 31.9), molle: 1 }) } }

function* daVicino(N, c, seme, tiene, regola, o) {
  const G = [], tieniFine = N.fine; let k = 0
  for (const [p, i] of radici(o.guide, c, tiene)) { if (++k % 40 === 0) yield; const g = regola(p, i, caso(i + seme * 31, 1), caso(i, 2)); if (!g) continue; let [pt, no] = pettina(p, g.lungo, o.lunghi ? 19 : o.passi + 2, g.corrente, g.alza, c, g.libera ?? 0, g.viso); if (o.lunghi && g.viso) capelliSciolti(pt, i, seme); if (N.fine?.lunghi) cadutaLunga(pt, no, c === CRANI.maestro, i, seme); if (o.lunghi) for (let r = 0; r < 9; r++) { const z = pt.map((a) => a.slice()); for (let j = 1; j < pt.length - 1; j++) for (let e = 0; e < 3; e++) pt[j][e] += .34 * (z[j - 1][e] + z[j + 1][e] - 2 * z[j][e]) } [pt, no] = ricampiona(pt, no, o.lunghi ? 22 : o.passi + 2); const q = guida(pt, no); q.sp = o.separa?.(p); G.push(q) }
  N.fine = null; const R = radici(o.quante * 1.0 | 0, c, tiene); if (o.altre) R.push(...o.altre); yield* vestiTesta(N, c, G, R, o); N.fine = tieniFine
}
/** Sotto le ciocche, da vicino, uno strato chiuso e scuro: senza, lungo la riga e sul cocuzzolo si vedeva la pelle (prova: cute-coperta.mjs). */
const fondo = (N, c, seme, stem, alto = .0014, orlo = .005) => teloCorto(N, 1, c, seme, stem, { alto: () => alto, orlo: (g) => attaccatura(Math.abs(g), stem) + orlo }, { raggio, attaccatura }, 2)
function* sciolti(N, liv, c, seme, { fine, riga, mossi, frangia = false }) {
  const regola = (p, i, a, b) => { if (liv && p[1] < 1.735 && caso(i, 41) < .62) return null; const s = Math.sign(p[0] - riga * S(-.06, .02, p[2])) || (a < .5 ? 1 : -1), an = angolo(p), av = S(.02, .08, p[2]), on = onda(p[0], p[1], p[2] + seme * 1.3), fr = frangia && p[2] > .055 && an < 46 && p[1] > 1.745, L = fr ? Math.max(.03, p[1] - 1.722 + .034) : (p[1] - fine) * (.74 + .34 * a * (2 - a)) + .045 + .06 * S(.09, 0, Math.abs(p[0] - riga)) * S(1.74, 1.80, p[1]), h = (.003 + .006 * b)
    return { lungo: L, passi: liv ? undefined : fr ? 9 : 19, largo: mis(.0037, .0090, S(.0, .022, p[1] - attaccatura(an, .08))), punta: .89, radice: .35, libera: 0, viso: !fr, alza: (t) => h * S(0, .16, t) * (1 + .25 * Math.sin(t * 9 * mossi + on * 3)), molle: fr ? 3 : fine > 1.5 ? 7 : 11, storta: .8, corrente: (q, t) => { if (fr) return [q[0] * 3 + .1 * on, -1, .75]; const g = S(1.735, 1.785, q[1]), viso = q[2] > .035 && q[1] < 1.745 ? 1 : 0, w = mossi * Math.sin(t * 11 + on * 4 + a * 1.5); return [s * (1.25 * g + .10 + .20 * viso) * (liv ? 1 : S(-.105, -.03, q[2])) + .16 * w + .1 * on, -.35 - 1.15 * (1 - g) + (t < .22 ? .9 * S(.055, .085, q[2]) * (1 - viso) : 0), -.42 * av * g - 1.05 * viso - (p[2] < -.02 ? .06 : .10) * (1 - g) + .12 * w * mossi] } } }
  if (!liv) { const m = sopraLinea(.08, .001), R = []; for (let i = 0; i < 260; i++) { const s = i & 1 ? 1 : -1, f = mis(1.12, -.80, (i + caso(i, 60)) / 260), z = CZ + Math.sin(f) * .1, p = sulCranio([riga * S(-.06, .02, z) + s * (.0010 + .002 * caso(i, 59)), CY + Math.cos(f) * .1, z], c); if (m(p)) R.push([p, 9000 + i]) }
    fondo(N, c, seme, .08); yield* daVicino(N, c, seme, m, regola, { guide: 230, quante: 2300, altre: R, passi: fine > 1.5 ? 12 : 17, largo: .0019, stretta: .42, alto: .0065, mosso: .0022, volano: .07, molle: fine > 1.5 ? 7 : 11, ossa: COLLOTESTA, lunghi: true, separa: (p) => p[2] < -.045 ? undefined : Math.sign(p[0] - riga * S(-.06, .02, p[2])) || 1 }); yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .7] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme); if (!frangia) yield* fronte(N, c, seme, .08, (q, t, i) => [(Math.sign(q[0] - riga) || 1) * 1.1, .10 - .5 * t, -.55 + .3 * (caso(i, 80) - .5)], { lungo: .046, alto: .0060, largo: .0019, quante: 20000, riga }); return }
  teloSciolto(N, liv, c, seme, { riga, fine, mossi, frangia }, { raggio, attaccatura, attorno }, COLLOTESTA)
  yield* orlo(N, liv, c, .08, (q) => frangia && q[2] > .05 && Math.abs(q[0]) < .07 ? [q[0] * 3, -1, .7] : [Math.sign(q[0] - riga) * .9, .15, -.8], .026, seme)
}
function* raccolta(N, liv, c, seme, T, solo = () => true, quante = 1, morbido = 0 /* 1: raccolti morbidi, con volume sopra e ciocche libere più lunghe al viso */) {
  if (liv) { teloRaccolto(N, liv, c, seme, T, solo([1, 0, 0]) && solo([-1, 0, 0]) ? 0 : solo([1, 0, 0]) ? 1 : -1, { raggio, attaccatura }, COLLOTESTA); yield* orlo(N, liv, c, .08, (q) => [T[0] - q[0], T[1] - q[1] + .06, T[2] - q[2]], .024, seme, (p) => solo(p)); return }
  // Tirati: ogni ciocca nasce sull'attaccatura e scorre piatta fino all'elastico. Prima il corpo, ciocche larghe e fitte di fili (il riflesso ci corre sopra continuo); poi quelle medie, i fili sciolti e il bordo della fronte.
  const m = sopraLinea(.08, .002), b = uni([T[0] - CX, T[1] - CY, T[2] - CZ]), e1 = uni(cro(b, [0, 1, .01])), e2 = cro(b, e1)
  const suOrecchio = (p) => Math.abs(p[0]) > .055 && p[1] < 1.704 && p[2] > -.026 // qui ci pensa orecchio.js
  const alzata = (a) => sopra(a, T) || (Math.abs(T[0]) > .03 ? .42 * S(.35, .80, a[2]) * S(1.0, .5, Math.abs(a[0])) : 0) // con le trecce i capelli della fronte girano sopra la tempia: diritti le passavano davanti, a strisce
  const riga = lato(seme) * .020, due = Math.abs(T[0]) > .03, bordo = (k) => (p) => { const d = p[1] - attaccatura(angolo(p), .08), x = Math.abs(p[0]); return d < k || morbido && p[2] > .012 && Math.abs(p[0] - riga) < .9 * k || due && (x < .55 * k || p[2] > .035 && x < .040 && d < .055 && caso(p[0] * 7e3 | 0, 31) < .5) || p[2] < -.015 && x > .045 && p[1] < 1.72 && caso(p[0] * 7e3 | 0, p[1] * 7e3 | 0) < .16 } // si parte dall'attaccatura, o dalla riga con le trecce: nate a metà testa facevano le tegole
  const STRATI = [[2300, .0066, 11, .0008, 24, bordo(.016)], [5200, .0030, 9, .0015, 16, bordo(.018)], [380, .0010, 8, .0024, 8, () => true], [9000, .00100, 6, .0008, 8, (p) => p[2] > -.02 && p[1] - attaccatura(angolo(p), .08) < .014]]
  for (const [s, [n, w0, passi, alto, posto, dove]] of STRATI.entries()) { let fatti = 0
    for (const [p0, i] of radici(n, c, (p) => m(p) && solo(p) && dove(p) && !suOrecchio(p))) { if (++fatti % 100 === 0) yield; const h = i + s * 7000, p = s === 3 ? sulCranio([p0[0] + (caso(h, 21) - .5) * .005, p0[1] + (caso(h, 22) - .7) * .006, p0[2]], c) : p0, a = uni([p[0] - CX, p[1] - CY, p[2] - CZ]), fi = Math.acos(lim(pun(a, b), -1, 1)), giro = Math.atan2(pun(a, e2), pun(a, e1)), fin = s === 3 ? lim((.050 + .035 * caso(h, 1)) / (fi * .1), .2, 1) : 1 - .04 * caso(h, 1), pt = [], no = []
      for (let k = 0; k < passi; k++) { const t = k / (passi - 1) * fin, u = strada(a, b, t, fi, alzata(a)), via = Math.sin(t * PI); if (morbido) { const s = Math.sign(p[0] - riga) || 1, w = S(.15, .75, a[2]) * S(1.0, .55, Math.abs(a[0])) * Math.sin(Math.PI * Math.pow(t, .62)); u[0] += s * .62 * w; u[1] -= .10 * w; u[2] += .12 * w } /* dalla riga scendono di lato sulla tempia e poi vanno dietro */ { const g = .010 * via * Math.sin(giro * 9 + seme) + (s === 2 ? .012 * via * (caso(h, 2) - .5) : 0); u[0] += (e1[0] * -Math.sin(giro) + e2[0] * Math.cos(giro)) * g; u[1] += (e1[1] * -Math.sin(giro) + e2[1] * Math.cos(giro)) * g } // i ciuffi vicini piegano insieme
        const q = uni(u), r = raggio(q, c) + .0012 + (alto + .0016 * (.5 + .5 * Math.cos(giro * 13 + seme * 2)) + .0024 * caso(h, 3)) * S(0, .16, t) + .0022 * S(1.735, 1.775, CY + q[1] * .1) * S(0, .25, t) + .004 * S(.8, 1, t) + morbido * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (.0085 * S(1.715, 1.765, CY + q[1] * .1) + .0045 + .0016 * Math.sin(p[0] * 60 + seme + t * 5)); pt.push([CX + q[0] * r, CY + q[1] * r, CZ + q[2] * r]); if (k) dietroOrecchio(pt[k], c === CRANI.maestro); no.push(normaleCranio(pt[k], c)) }
      const w1 = w0 * (.75 + .5 * caso(h, 4)); N.ciocca(pt, no, s === 3 ? (t) => w1 * (.55 + .45 * S(0, .3, t)) * (1 - .6 * t * t) : (t) => w1 * mis(s ? .22 : .08, 1, S(0, s ? .22 : .34, t)) * (1 - .55 * t), { tinta: caso(h, 5) < .16 ? 3 : caso(h, 6) < .22 ? 2 : 0, seme: posto + Math.floor(caso(h, 7) * 7.9), molle: 0, storta: 0, da: s === 3 ? .10 : .12 }) } }
  yield* tempie(N, c, seme, solo, morbido ? 2.1 : 1)
}
/** I ciuffetti che scappano alle tempie: sottili, corti, uno diverso dall'altro. */
function* tempie(N, c, seme, solo, lunghe = 1) {
  for (const s of [1, -1]) for (let i = 0; i < 4 + seme % 2; i++) { const j = i + (s > 0 ? 0 : 9) + seme * 20, p = sulCranio([s * .08, 1.712 + .024 * caso(j, 1), .040 + .026 * caso(j, 2)], c); if (!solo(p)) continue; yield
    const [pt, no] = pettina(p, (.050 + .050 * caso(j, 3)) * lunghe, 8, (q, t) => [s * ((lunghe > 1 ? .10 : .28) + .16 * Math.sin(t * 6 + j)), -1, -.20 - .25 * t + .2 * Math.sin(t * 5 + j)], (t) => .002 + .008 * t, c, 1)
    for (let f = 0; f < 9; f++) { const a = caso(j * 7 + f, 61) - .5, b = caso(j * 7 + f, 62) - .5, n = 5 + (caso(j * 7 + f, 63) * 4 | 0); N.ciocca(pt.slice(0, n).map((q, k) => [q[0] + a * .0024, q[1], q[2] + b * .0060 * mis(1, .3, k / 7) + .0010 * Math.sin(k * .9 + f)]), no.slice(0, n), (t) => .00085 * (1 - .8 * t * t), { seme: 8 + (f * 3 + j) % 8, molle: 6, tinta: f % 4 === 1 ? 3 : 0 }) } }
}

export const TAGLI_DONNE = {
  *ricci(N, liv, c, seme, testa) {
    if (!liv) fondo(N, c, seme, .1, .0024, .006)
    if (!liv) yield* riccioli(N, c, seme, { giro: .0046 })
    else { const [n, , , lar] = FITTO[liv], g = [17, 6, 3, 3][liv]; let fatti = 0; for (const [p, i] of radici([560, 80, 24, 10][liv], c, sopraLinea(.1, .001))) { if (++fatti % 25 === 0) yield; const nn = normaleCranio(p, c), a = caso(i, 1), on = caso(i, 2), L = (liv ? .040 + .020 * a : .030 + .018 * a) * mis(.6, 1, S(1.66, 1.76, p[1])), tg = uni(cro(nn, [Math.sin(i * 2.1), Math.cos(i * 1.3), Math.sin(i * .7 + 1)])), d = uni([0, 1, 2].map((j) => nn[j] * (.55 + .35 * on) + tg[j] * .95 - (j === 1 ? .25 : 0))), s1 = uni(cro(d, [.3, 1, .2])), s2 = cro(d, s1), ph = a * 7, gi = liv ? 1.5 + .7 * on : 1.6 + .8 * on, R = liv > 1 ? .002 : (liv ? .0060 : .0050) * (.7 + .6 * on), alto = liv ? .006 + .026 * caso(i, 8) : .003 + .019 * caso(i, 8), pt = [], no = []
      for (let k = 0; k < g; k++) { const t = k / (g - 1), q = ph + t * gi * 2 * PI, r = R * S(0, .25, t), x = L * t, cad = .020 * t * t; pt.push([0, 1, 2].map((j) => p[j] + nn[j] * alto * S(0, .4, t) + d[j] * x + (s1[j] * Math.cos(q) + s2[j] * Math.sin(q)) * r - (j === 1 ? cad : 0))); no.push(uni([0, 1, 2].map((j) => s1[j] * Math.cos(q) + s2[j] * Math.sin(q) + d[j] * .5 + nn[j] * (liv ? 0 : 1.1)))) }
      const w = .0044 * lar * (.7 + .5 * on); N.ciocca(pt, no, (t) => w * (.65 + .35 * Math.sin(t * PI)) * (1 - .4 * t), { tinta: a < .25 ? 3 : on < .25 ? 2 : 0, seme: Math.floor(caso(i, 6) * 31.9), molle: 3 }) } }
    yield* semina(N, liv, c, sopraLinea(.1, .003), (p, i, a) => ({ libera: 2, lungo: .036, largo: liv ? .0074 : .0017, alza: (t) => .016 * Math.pow(t, .5), corrente: (q, t) => [onda(q[0] * 2, q[1], q[2]), Math.sin(a * 9 + t * 6), onda(q[2], q[0], q[1] * 2)], tinta: 2, molle: 1 }), seme, false, liv ? .5 : 1.9); yield* orlo(N, liv, c, .1, (q, t, n, i) => [Math.sin(i * 3), .5, .4], .014, seme); yield* nuca(N, liv, testa, false, seme)
  },
  *lunghi(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.405 - .03 * (seme % 3), riga: seme % 3 === 1 ? 0 : lato(seme) * .024, mossi: seme % 2 ? .7 : 1.6 }) },
  *caschetto(N, liv, c, seme, testa) { yield* sciolti(N, liv, c, seme, { fine: 1.575, riga: lato(seme) * .02, mossi: .35, frangia: seme % 2 === 0 }) },
  *coda(N, liv, c, seme, testa) { if (!liv) fondo(N, c, seme, .08); yield* raccolta(N, liv, c, seme, [0, 1.716, -.004 - c.dietro]); yield* nuca(N, liv, testa, true, seme, [0, 1.716, -.09]); const y0 = 1.716, z0 = CZ - c.dietro - .010; yield* coda(N, liv, [0, y0, z0], [[0, y0 + .004, z0 + (liv > 1 ? .020 : .030)], [0, y0 + .004, z0 - .006] /* nasce dentro la testa: fuori restava staccata, col cielo in mezzo */, [.004 * lato(seme), y0 - .030, z0 - .040], [.008 * lato(seme), y0 - .11, z0 - .046], [.012 * lato(seme), y0 - .20, z0 - .042], [.010 * lato(seme), y0 - .275, z0 - .036]], .017, seme) },
  *raccolti(N, liv, c, seme, testa) {
    if (!liv) fondo(N, c, seme, .08)
    if (!liv) yield* fronte(N, c, seme, .08, (q, t) => [(Math.sign(q[0] - lato(seme) * .020) || 1) * 1.2, -.15 - .35 * t, -.35], { lungo: .046, alto: .0075, fascia: .024, largo: .0021, quante: 20000, riga: lato(seme) * .020 }) // la riga resta sottile
    const T = [0, 1.672, CZ - c.dietro * .94], B = [0, 1.676, T[2] - .024], R = .030; yield* raccolta(N, liv, c, seme, T, undefined, 1, 1); yield* nuca(N, liv, testa, true, seme, T); const n = [380, 24, 6, 3][liv], g = [8, 6, 4, 3][liv], lar = FITTO[liv][3]
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r0 = Math.sqrt(1 - y * y), a0 = i * 2.4, pt = [], no = [], len = 1.5 + caso(i, 1); for (let k = 0; k < g; k++) { const t = k / (g - 1), a = a0 + t * len, yy = lim(y + .5 * (t - .5) * (caso(i, 2) - .5), -.97, .97), r = Math.sqrt(1 - yy * yy), q = [Math.cos(a) * r, Math.sin(a) * r, yy * .72], m = R * (1 + .10 * caso(i, 3) + .05 * Math.sin(a * 3)); pt.push([B[0] + q[0] * m, B[1] + q[1] * m, B[2] + q[2] * m]); no.push(uni(q)) } N.ciocca(pt, no, () => (liv ? .0052 : .0016) * lar * (.7 + .5 * caso(i, 4)), { tinta: caso(i, 5) < .25 ? 3 : caso(i, 5) > .75 ? 2 : 0, seme: i % 32 }) }
    if (liv < 2) for (let i = 0; i < (liv ? 6 : 14); i++) { const s = i % 2 ? 1 : -1, p = sulCranio([s * .08, 1.700 + .008 * caso(i, 1), .050 + .012 * caso(i, 2)], c); if (i > 7) continue; const [pt, no] = pettina(p, .075 + .035 * caso(i, 3), 7, (q, t) => [s * .25, -1, .1 - .5 * t], (t) => .004 + .010 * t, c, 1); if (liv) N.ciocca(pt, no, (t) => .0022 * (1 - .6 * t), { seme: i * 3, molle: 8 }); else for (let f = 0; f < 7; f++) { const a = caso(i * 7 + f, 61) - .5, b = caso(i * 7 + f, 62) - .5, m = 4 + (caso(i * 7 + f, 63) * 4 | 0); N.ciocca(pt.slice(0, m).map((q, k) => [q[0] + a * .0022, q[1], q[2] + b * .0050 * mis(1, .35, k / 6) + .0012 * Math.sin(k * 1.1 + f)]), no.slice(0, m), (t) => .00042 * (1 - .7 * t), { seme: f * 5, molle: 8, tinta: f % 3 === 1 ? 3 : 0 }) } }
  },
  *trecce(N, liv, c, seme, testa) {
    if (!liv) fondo(N, c, seme, .08)
    if (!liv) yield* fronte(N, c, seme, .08, (q, t) => [(Math.sign(q[0] - 0) || 1) * 1.2, -.15 - .35 * t, -.35], { lungo: .046, alto: .0060, fascia: .024, largo: .0019, quante: 20000, riga: 0 }) // la riga resta sottile
    yield* nuca(N, liv, testa, true, seme, [.0, 1.69, -.08]);
    for (const s of [1, -1]) { const T = [s * .078, 1.648, -.030]; yield* raccolta(N, liv, c, seme, T, (p) => (p[0] || .001) * s > 0, .5); yield* treccia(N, liv, [T, [s * .092, 1.600, -.012], [s * .100, 1.540, .030], [s * .098, 1.470, .100], [s * .092, 1.400, .148], [s * .088, 1.330, .164]], .0150, seme, liv ? null : nascono(c, T, s)) }
  },
}
const RADI = ['ricci', 'coda', 'raccolti', 'trecce'], FATTI = new Map(), TENUTE = 24
/** Il pezzo di un taglio a un livello, a fettine: come taglioPiano di capelli.js. */
export function* taglioDonna(n, liv, testa = 'tu', seme = 0) {
  const v = seme % 6, k = `${n}|${liv}|${testa}|${v}|${liv ? 1 : FOLTO.k}`; let z = FATTI.get(k)
  if (!z) {
    const N = new Nastri(); if (!liv) N.fine = { barba: false, folta: false, corto: false, lunghi: n === 'lunghi', seme: v, resto: 860 }
    if (!liv && FOLTO.k < 1 && RADI.includes(n)) N.rado = Math.pow(FOLTO.k, .6)
    yield* TAGLI_DONNE[n](N, liv, CRANI[testa], v, testa); N.fine = null; N.rado = 1
    if (!liv) { posaSuTesta(N.P, testa, CRANI[testa], MAGLIE[testa]); yield; yield* radiciFini(N, n, testa, v, MAGLIE[testa], sullaPelle, peli, attaccatura); liberaOrecchio(N.P, testa, n === 'lunghi' || n === 'caschetto' || n === 'ricci'); if (VESTE_ORECCHIO.includes(n)) yield* attornoOrecchio(N, n, testa, v, sullaPelle, peli) }
    yield; FATTI.set(k, (z = N.pezzo())); if (!liv) { const L = [...FATTI.keys()].filter((q) => q.split('|')[1] === '0'); if (L.length > TENUTE) FATTI.delete(L[0]) }
  } else if (!liv) { FATTI.delete(k); FATTI.set(k, z) }
  return z
}
export function taglioDonnaSubito(...a) { const g = taglioDonna(...a); let q; while (!(q = g.next()).done); return q.value }
