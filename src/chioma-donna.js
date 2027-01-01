// La chioma da vicino delle donne della gente: come quella dei dodici, nastri larghi con la trama dei capelli (teste/ciocche.png) in più mani, dalla cute in fuori. Solo conti, niente three.js.
// Crescono sulla testa vera della persona e sul suo vestito: il volume sta alla radice, le ciocche si dividono sulle spalle e ci si posano. Da lontano resta la chioma cucita nel corpo (capelli.js).
//   for (…of cresce({ testa, vestito, forma, taglio: DONNE.lungomosso, seme })) … torna { pos, nor, tan, uv, ext, oi, op, idx }
import { deforma } from './persone-corpo.js'
import { attaccatura, onda } from './capelli.js'

const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const dado = (s) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const C0 = [0, 1.703, .012] // il centro della testa nella forma di base (capelli.js)

/** Ogni mano: quante ciocche, quanto stanno sopra la cute (m), quanto sono larghe (m), quali colonne della trama (0 folta … 3 pochi fili), profondità 0..1, nodi, e se è peluria la sua lunghezza. */
const MANI = [
  { n: 460, alto: [.0006, .0014], largo: [.0060, .0090], col: [0, 1], fondo: .12, nodi: 7, peluria: .046, base: 1 }, // il fondo: ciocchette piatte sul bordo e lungo la riga, se no fra le ciocche alzate si vedeva la pelle
  { n: 560, alto: [.001, .006], largo: [.013, .019], col: [0, 0, 1], fondo: 0, nodi: 21 },
  { n: 520, alto: [.006, .013], largo: [.010, .016], col: [0, 1, 1], fondo: .35, nodi: 21 },
  { n: 330, alto: [.012, .019], largo: [.007, .012], col: [1, 2, 2], fondo: .6, nodi: 21 },
  { n: 90, alto: [.013, .021], largo: [.006, .010], col: [3], fondo: .8, nodi: 21 },
  { n: 760, alto: [.0008, .0035], largo: [.0028, .0052], col: [2, 3, 3], fondo: .7, nodi: 7, peluria: .075 },
  { n: 1300, alto: [.0003, .0016], largo: [.0010, .0017], col: [2, 3], fondo: .5, nodi: 5, peluria: .038, filo: 1 }, // l'attaccatura: capelli fini uno per uno, a cavallo del bordo. Senza, il bordo erano i nastri: denti di sega
]
/** I tagli. lungo: metri dalla radice; strati: quanto sono più corte le ciocche alte; viso: lunghezza di quelle che incorniciano il viso; onda, passo: quanto e ogni quanto fanno l'onda; volume: in cima e ai lati.
 *  fino: si fermano a questa altezza sotto il centro della testa (m), con le punte che rientrano di `rientra`; frangia: lunghezza della frangia a tendina.
 *  lega: dove si raccolgono (forma di base), quanti si lasciano fuori, `due` se per parte, `sopra` se si lega solo la metà alta; `poi`: coda, treccia o crocchia, lunga `cala`. */
const BASE = { lungo: .45, strati: .42, viso: .30, riga: .018, onda: .0125, passo: .125, volume: [.0045, .0125], raduna: .55, mani: MANI }, dà = (o) => ({ ...BASE, ...o }), fitte = (k, nodi) => MANI.map((m) => (m.peluria ? m : { ...m, n: Math.round(m.n * k), nodi, largo: m.largo.map((x) => x * (nodi > 21 ? .72 : 1)) }))
const legati = { viso: .20, onda: .006, strati: 0, volume: [.0045, .0050], mani: MANI.map((m) => (m.peluria ? m : { ...m, n: Math.round(m.n * .62), nodi: 15, alto: m.alto.map((x) => x * .45), largo: m.largo.map((x) => x * .9) })) }
export const DONNE = {
  lungomosso: dà({}),
  lisci: dà({ onda: .0035, passo: .20, strati: .20, lungo: .43, viso: .36, raduna: .5 }),
  tendina: dà({ frangia: .125, strati: .55, lungo: .40, onda: .0100 }),
  boccoli: dà({ lungo: .43, strati: .5, onda: .0180, passo: .072, volume: [.0065, .019], raduna: .76, mani: fitte(.92, 27) }),
  ricci: dà({ coperta: 1, lungo: .22, strati: .50, viso: .22, onda: .0150, passo: .040, volume: [.0165, .030], raduna: .60, solco: 1, riga: null, molla: .5, mani: fitte(1.55, 27).map((m) => (m.peluria ? m : { ...m, largo: m.largo.map((x) => x * .55), col: [1, 2, 2] })) /* fili stretti: i nastri larghi, arricciati, sembravano trucioli */, riccio: 1 }),
  mediolungo: dà({ lungo: .36, fino: .215, rientra: .1, strati: .25, onda: .0085, passo: .11, viso: .26 }),
  caschetto: dà({ lungo: .33, fino: .135, rientra: .55, strati: .12, onda: .0045, passo: .13, viso: .30, volume: [.0060, .019], solco: .95 }),
  corto: dà({ lungo: .125, strati: .30, viso: .115, onda: .0060, passo: .075, volume: [.013, .013], fino: .115, rientra: .35, frangia: .085 }),
  codaalta: dà({ ...legati, riga: null, lega: { p: [0, 1.782, -.082], fuori: .07 }, poi: 'coda', cala: .36, dietro: .030 }),
  codabassa: dà({ ...legati, lega: { p: [0, 1.655, -.098], fuori: .16 }, poi: 'coda', cala: .27, dietro: .010 }),
  semiraccolto: dà({ mani: fitte(1.18, 21), lega: { p: [0, 1.735, -.105], fuori: .10, sopra: 1 }, poi: 'coda', cala: .30, dietro: .006 }),
  raccolto: dà({ ...legati, volume: [.010, .009], lega: { p: [0, 1.690, -.108], fuori: .13 }, poi: 'crocchia', cala: .30 }),
  treccia: dà({ ...legati, volume: [.008, .007], lega: { p: [.040, 1.640, -.086], fuori: .15 }, poi: 'treccia', cala: .42 }),
  trecce: dà({ ...legati, riga: .003, lega: { p: [.064, 1.652, -.040], fuori: .10, due: 1 }, poi: 'treccia', cala: .37, sottile: .8 }),
}
/** Ogni nome che il guardaroba può dare a una donna: tutti hanno la stessa attaccatura, qui sotto. */
export const TAGLI = { lunghi: 'lungomosso', lisci: 'lisci', frangia: 'tendina', boccoli: 'boccoli', ricci: 'ricci', mediolungo: 'mediolungo', caschetto: 'caschetto', coda: 'codaalta', codabassa: 'codabassa', raccolti: 'raccolto', treccia: 'treccia', trecce: 'trecce', scodella: 'caschetto', corti: 'corto', scalato: 'corto', riga: 'corto', mosso: 'corto', spettinato: 'corto', ciuffo: 'corto', stempiati: 'corto', corona: 'corto' }
export const taglioDonna = (n) => DONNE[TAGLI[n] ?? n]
/** Lo stesso taglio con un terzo dei triangoli, per chi sta fra due e cinque metri. Le ciocche crescono tutte come sempre e se ne disegna una parte, più larghe e con meno nodi: così forma e onde sono le stesse e il cambio non si vede. */
export const leggero = (T) => ({ ...T, poca: true })
const TIENE = (m, f, T) => m.filo ? (T.fili ? .9 : .34) /* cucita, l'attaccatura la fanno solo questi: pochi e larghi erano denti */ : m.peluria ? (T.coperta ? .55 : .36) : f.intreccio ? .50 : T.riccio ? .46 : .46, SPESSE = (m, f, T) => m.filo && T.fili ? 1 : m.peluria ? 1.7 : f.intreccio ? 1.35 : T.riccio ? 1.75 : 1.55

/** La testa vera vista dal centro: per ogni direzione quanto dista la pelle. Due carte: una precisa per le radici e una liscia, orecchie comprese, su cui scorrono le ciocche. */
const LA = 96, LB = 56
function carta(P, C) {
  const R = new Float32Array(LA * LB), giro = (A, n) => { let a = A; for (let k = 0; k < n; k++) { const b = new Float32Array(a); for (let j = 0; j < LB; j++) for (let i = 0; i < LA; i++) { let t = a[j * LA + i] * 2, w = 2; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = j + y; if (h < 0 || h >= LB) continue; t += a[h * LA + (i + x + LA) % LA]; w++ } b[j * LA + i] = t / w } a = b } return a }
  for (let k = 0; k < P.length; k += 3) { const x = P[k] - C[0], y = P[k + 1] - C[1], z = P[k + 2] - C[2], r = Math.hypot(x, y, z); if (r < .05 || r > .22) continue; const i = Math.round((Math.atan2(x, z) / PI + 1) * LA / 2) % LA, j = Math.min(LB - 1, Math.floor(Math.acos(lim(y / r, -1, 1)) / PI * LB)), o = j * LA + i; if (r > R[o]) R[o] = r }
  for (let g = 0; g < 8; g++) { const Q = R.slice(); let vuoti = 0; for (let j = 0; j < LB; j++) for (let i = 0; i < LA; i++) if (!Q[j * LA + i]) { let t = 0, w = 0; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = j + y; if (h < 0 || h >= LB) continue; const v = Q[h * LA + (i + x + LA) % LA]; if (v) { t += v; w++ } } if (w) R[j * LA + i] = t / w; else vuoti++ } if (!vuoti) break }
  for (let i = 0; i < LA * LB; i++) if (!R[i]) R[i] = .09
  const leggi = (A) => (u) => { const a = (Math.atan2(u[0], u[2]) / PI + 1) * LA / 2, b = lim(Math.acos(lim(u[1], -1, 1)) / PI * LB - .5, 0, LB - 1.001), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j, i0 = i % LA, i1 = (i + 1) % LA; return mis(mis(A[j * LA + i0], A[j * LA + i1], fa), mis(A[(j + 1) * LA + i0], A[(j + 1) * LA + i1], fa), fb) }
  return { pelle: leggi(giro(R, 1)), liscia: leggi(giro(R, 6)) }
}
/** Il vestito visto dall'alto: per ogni punto del piano quanto è alta la stoffa. Le ciocche ci scivolano sopra, avanti o indietro. */
const LX = 72, LZ = 60, PX = .01
function spalle(P) {
  let H = new Float32Array(LX * LZ).fill(-9); for (let k = 0; k < P.length; k += 3) { if (P[k + 1] < 1 || P[k + 1] > 1.66) continue; const i = Math.round(P[k] / PX) + LX / 2, j = Math.round(P[k + 2] / PX) + LZ / 2; if (i < 0 || j < 0 || i >= LX || j >= LZ) continue; const o = j * LX + i; if (P[k + 1] > H[o]) H[o] = P[k + 1] }
  for (let g = 0; g < 8; g++) { const Q = H.slice(); for (let j = 1; j < LZ - 1; j++) for (let i = 1; i < LX - 1; i++) { const o = j * LX + i; if (Q[o] > 0) continue; let t = 0, w = 0; for (const d of [1, -1, LX, -LX]) if (Q[o + d] > 0) { t += Q[o + d]; w++ } if (w > 1) H[o] = t / w } }
  for (let i = 0; i < H.length; i++) if (H[i] < 0) H[i] = .8
  for (let g = 0; g < 2; g++) { const Q = H.slice(); for (let j = 1; j < LZ - 1; j++) for (let i = 1; i < LX - 1; i++) { const o = j * LX + i; H[o] = Math.max(Q[o], (Q[o] * 2 + Q[o + 1] + Q[o - 1] + Q[o + LX] + Q[o - LX]) / 6) } }
  return (x, z) => { const a = lim(x / PX + LX / 2, 0, LX - 1.001), b = lim(z / PX + LZ / 2, 0, LZ - 1.001), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j, o = j * LX + i; return mis(mis(H[o], H[o + 1], fa), mis(H[o + LX], H[o + LX + 1], fa), fb) }
}

/** testa: i punti della testa vera; vestito: i punti della stoffa; forma: la corporatura. A passi. */
export function* cresce({ testa, vestito, forma, taglio: T, seme = 0 }) {
  const r = dado(seme * 7919 + 13), fra = (a, b) => a + (b - a) * r(), C = C0.slice(); deforma(C, forma)
  const M = carta(testa, C), H = spalle(vestito); yield
  const lato = seme % 2 ? -1 : 1, riga = (T.riga ?? .02) * lato, conRiga = T.riga === null ? 0 : 1, LG = T.lega, angolo = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / PI, stempio = .02 + .05 * ((seme * 7 % 10) / 10)
  /** L'attaccatura di questa persona: mai una riga, sale e scende di tre o quattro millimetri e cambia da una all'altra. */
  const bordo = (p) => { const a = Math.atan2(p[0], p[2] - .008), g = Math.abs(a) * 180 / PI; return attaccatura(g, stempio) + (.0022 * Math.sin(a * 9 + seme) + .0016 * Math.sin(a * 21 + seme * 2.3)) * S(70, 40, g) + .0022 * S(16, 0, g) * ((seme % 5) / 4 - 1) - .015 * S(56, 26, g) }
  const rigaA = (z) => riga * S(-.065, .01, z), davanti = (z) => conRiga * (LG?.due ? .6 + .4 * S(-.03, .02, z) : T.solco ? S(.0, .045, z) : S(-.055, -.02, z)) // la scriminatura arriva al cocuzzolo e lì sparisce
  /** Radici sulla cute: più fitte sul bordo e lungo la riga; fuori dal bordo diventano rade in un centimetro. */
  const radici = (n, pel) => { const O = []; for (let g = 0; O.length < n && g < n * 40; g++) {
    const y = fra(-.75, 1), a = fra(-PI, PI), q = Math.sqrt(1 - y * y), u = [Math.sin(a) * q, y, Math.cos(a) * q], p = C0.map((c, i) => c + u[i] * .1), pv = [C0[0] + u[0] * .098, C0[1] + u[1] * .105, C0[2] + u[2] * .11], d = pv[1] - bordo(pv), dr = Math.abs(pv[0] - rigaA(pv[2]))
    const fitto = pel === 3 ? S(-.0075, .001, d + .003 * onda(pv[0] * 9, pv[1] * 9, seme)) * S(.012, .003, d) * S(100, 70, angolo(pv)) : pel ? (pel === 2 ? S(-.0005, .004, d) * S(.0008, .0020, dr + (1 - davanti(pv[2]))) : S(-.004, .001, d)) * Math.max(S(.026, .006, d), .8 * S(.016, .004, dr) * davanti(pv[2]) * (LG?.due ? 1 : S(1.735, 1.755, pv[1])), T.coperta && pel === 2 ? S(1.725, 1.75, pv[1]) : 0) : S(.001, .015, d) * mis(1, mis(.10, 1, S(.0004, .0016, dr)), davanti(pv[2]) * S(1.74, 1.77, pv[1])), piu = pel ? 1 : .40 + .60 * S(.034, .012, d) + (LG?.due ? 2.6 : 1.1) * S(.013, .003, dr) * davanti(pv[2]) * (LG?.due ? 1 : S(1.735, 1.755, pv[1])) + 1.6 * S(.034, .008, d) * S(.026, .004, Math.abs(pv[0] - riga)) * S(.05, .07, pv[2]); if (r() > fitto * piu) continue
    const v = pv.slice(); deforma(v, forma); const w = uni([v[0] - C[0], v[1] - C[1], v[2] - C[2]]); O.push({ w, pv, d, dr }) } return O }
  const nPelle = (u, R) => { const e = .06, t1 = uni(cro(u, Math.abs(u[1]) < .9 ? [0, 1, 0] : [0, 0, 1])), t2 = cro(u, t1), P = (a, b) => { const v = uni([0, 1, 2].map((i) => u[i] + t1[i] * a + t2[i] * b)), q = R(v); return [v[0] * q, v[1] * q, v[2] * q] }, a = P(e, 0), b = P(-e, 0), c = P(0, e), d = P(0, -e), n = uni(cro([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]])); return pun(n, u) < 0 ? n.map((x) => -x) : n }
  /** Il volume è un campo attorno alla testa, non della singola ciocca: basso sulla riga e sul bordo, pieno due dita più in là. Così la massa è una curva sola, senza corna ai lati della riga. */
  const gonfio = (X) => { const x = X[0], y = X[1] - C[1] + C0[1], z = X[2] - C[2] + C0[2], h = S(1.735, 1.79, y), b = S(.0, .040, y - bordo([x, y, z])), q = mis(1, mis(T.solco ?? .66, 1, S(-.012, .085, Math.abs(x - rigaA(z)))), davanti(z) * h); return mis(T.volume[1], T.volume[0], h) * mis(.15, 1, b) * q * (1 + .16 * onda(x * .45, y * .45, z * .45 + seme)) }
  const collo = C[1] - .055 // sotto qui non si segue più il cranio: si cade
  /** Fuori dalla testa, dal collo e dal vestito. */
  const scansa = (X, al, dietro) => {
    const v = [X[0] - C[0], X[1] - C[1], X[2] - C[2]], q = Math.hypot(...v), u = v.map((x) => x / q), giu = S(collo - .02, collo + .03, X[1]), R = M.liscia(u) + al * giu + .003; if (q < R && X[1] > C[1] - .16) for (let i = 0; i < 3; i++) X[i] = C[i] + u[i] * R
    for (let g = 0; g < 2; g++) { const s = .004 + al * .45, h = H(X[0], X[2]) + s; if (X[1] >= h) break; const e = .012, gx = lim((H(X[0] + e, X[2]) - H(X[0] - e, X[2])) / (2 * e), -6, 6), gz = lim((H(X[0], X[2] + e) - H(X[0], X[2] - e)) / (2 * e), -6, 6), l = 1 + gx * gx + gz * gz, k = (h - X[1]) / l; X[0] -= gx * k; X[1] += k; X[2] -= gz * k }
    return X }
  // dove si legano i raccolti, nella forma di questa persona
  const nodi_ = LG ? (LG.due ? [1, -1] : [LG.p[0] ? lato : 1]).map((s) => { const p = [LG.p[0] * s, LG.p[1], LG.p[2]]; deforma(p, forma); const v = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], u = uni(v), R0 = M.liscia(u) + .012, l = LG.due ? Math.min(R0 + .004, Math.max(R0, Math.hypot(...v))) : Math.max(R0, C[1] - p[1] > .05 ? Math.hypot(...v) : R0); return { s, u, p: [C[0] + u[0] * l, C[1] + u[1] * l, C[2] + u[2] * l], l } }) : null
  /** Quello che parte dal nodo: la coda che cade, la treccia a tre capi, la crocchia (una treccia molle arrotolata) e la ciocca che copre l'elastico. */
  const legature = (F, G_, m, Q) => {
    const primo = m === T.mani[0], ultimo = m.fondo > .7, o = (p) => ({ pv: p, d: 1, dr: 1, w: G_.u }), via_ = G_.u, lat = uni(cro([0, 1, 0], via_)), su = cro(via_, lat), n0 = Math.round(m.n / (nodi_.length * (T.poi === 'coda' ? 2.4 : 3))), base = G_.p.map((x, j) => x + via_[j] * (LG.due ? -.007 : .006))
    const cade = (p, d0, L_, al, n, va) => { const P = [p.slice()]; let D = d0.slice(), X = p.slice(); const h = L_ / (n - 1); for (let i = 1; i < n; i++) { X = X.map((x, j) => x + D[j] * h); scansa(X, al, 0); const pr = P[i - 1]; D = uni([X[0] - pr[0], X[1] - pr[1], X[2] - pr[2]]); const g = 1 - Math.exp(-h / .022); D = uni([D[0] * (1 - g), D[1] * (1 - g) - g, D[2] * (1 - g)]); if (va) D = uni([D[0] + lim((va[0] - X[0]) * 5, -.4, .4), D[1], D[2] + lim((va[1] - X[2]) * 5, -.42, .42)]); P.push(X.slice()) } return P }
    if (T.poi === 'coda') for (let k = 0; k < n0; k++) { const a = r() * 6.283, q = Math.sqrt(r()), x = Math.cos(a) * q, y = Math.sin(a) * q, p = base.map((c, j) => c + (lat[j] * x + su[j] * y) * .010), d0 = uni([0, 1, 2].map((j) => via_[j] * (LG.sopra ? .12 : .55 + T.dietro * 22) + lat[j] * x * .75 + su[j] * (y * .55 + (T.dietro > .02 ? .5 : LG.sopra ? -1 : -.35)))), L_ = T.cala * fra(.72, 1.04), P = cade(p, d0, L_, .003 + .012 * q, Q); F.push({ P, N: P.map((X, i) => { const f = P[Math.min(Q - 1, i + 1)], b = P[Math.max(0, i - 1)], d = uni([f[0] - b[0], f[1] - b[1], f[2] - b[2]]), v = [0, 1, 2].map((j) => lat[j] * x + su[j] * y + via_[j] * .8), g = pun(v, d); return uni(v.map((c, j) => c - d[j] * g)) }), o: o(p), st: .004 + .010 * q, lungo: L_, fase: onda(x * .02, y * .02, seme), s: G_.s, largo: fra(...m.largo) * .8, alto: 0, fronte: 0, coda: G_.s + 2, prof: lim(.15 + q * .8) }) }
    else { // tre capi che si scavalcano attorno a una linea: diritta per la treccia, a chiocciola per la crocchia
      const crocchia = T.poi === 'crocchia', K_ = 64, W = (crocchia ? .0125 : .0120) * (T.sottile ?? 1), centro = []
      if (crocchia) { const c0 = G_.p.map((x, j) => x - via_[j] * .008); for (let i = 0; i < K_; i++) { const t = i / (K_ - 1), a = t * 6.283 * 1.75 + seme, R_ = mis(.034, .008, Math.pow(t, 1.15)), h = .004 + .017 * t; centro.push(c0.map((x, j) => x + (lat[j] * Math.cos(a) + su[j] * Math.sin(a) * .92) * R_ + via_[j] * h)) } }
      else centro.push(...cade(base, uni([via_[0] * .35 + G_.s * .10, -.9, LG.due ? .30 : .12]), T.cala, .024, K_, [G_.s * .090, C[2] + .075])) // passa davanti alla spalla
      const giri = crocchia ? 5 : T.cala / .062, n1 = Math.round(n0 * (crocchia ? 1.25 : 1.1)), n = Math.max(33, Q)
      for (let k = 0; k < n1; k++) { const capo = k % 3, a = r() * 6.283, q = Math.sqrt(mis(m.fondo * .7, 1, r())), P = [], N = [], sfila = crocchia ? 1 : fra(.90, 1.03)
        for (let i = 0; i < n; i++) { const t = i / (n - 1) * Math.min(1, sfila), z = t * (K_ - 1), i0 = Math.min(K_ - 2, Math.floor(z)), g = z - i0, c = centro[i0].map((x, j) => mis(x, centro[i0 + 1][j], g)), A = centro[Math.max(0, i0 - 1)], B = centro[Math.min(K_ - 1, i0 + 2)], d = uni([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), fu = crocchia ? via_ : uni([c[0] * .6, 0, c[2] - C[2] + .02]), g1 = pun(fu, d), nn = uni(fu.map((x, j) => x - d[j] * g1)), bb = cro(d, nn), fa = t * giri * 6.283 + capo * 2.0944, stretto = crocchia ? mis(.85, 1, Math.sin(PI * t)) : S(-.05, .10, t) * mis(1, .62, t) * (t > .93 ? mis(1, 1.35, S(.93, 1, t)) : 1), ox = Math.sin(fa) * W * stretto, oz = Math.sin(fa * 2) * W * .52 * stretto, rr = W * .66 * stretto * q, tor = a + t * 1.2, ux = Math.cos(tor) * rr * 1.05, uz = Math.sin(tor) * rr * .85
          P.push(c.map((x, j) => x + bb[j] * (ox + ux) + nn[j] * (oz + uz + W * .5))); N.push(uni(bb.map((x, j) => x * Math.cos(tor) + nn[j] * (Math.sin(tor) + .25)))) }
        if (n !== Q) { const A = P.slice(), B = N.slice(); P.length = N.length = 0; for (let i = 0; i < n; i++) { P.push(A[i]); N.push(B[i]) } }
        F.push({ P, N, nodi: n, o: o(base), st: .004, lungo: T.cala, fase: 0, s: G_.s, largo: Math.min(.0065, fra(...m.largo) * .5), alto: 0, fronte: 0, coda: G_.s + 2, intreccio: 1, prof: lim(.25 + .75 * q * q) }) } }
    if (primo) for (let k = 0; k < 16; k++) { const a0 = r() * 6.283, h = (r() - .5) * .010, giro = T.poi === 'crocchia' ? .038 : .0105, P = [], N = []; if (T.poi === 'crocchia') break; for (let i = 0; i < Q; i++) { const a = a0 + i / (Q - 1) * 4.6, d = T.poi === 'coda' ? via_ : uni([0, -.8, .2]), l1 = uni(cro(d, [.1, .2, 1])), l2 = cro(d, l1), v = [0, 1, 2].map((j) => l1[j] * Math.cos(a) + l2[j] * Math.sin(a)); P.push(base.map((x, j) => x + v[j] * giro + d[j] * (h + .004))); N.push(v) } F.push({ P, N, o: o(base), st: .004, lungo: .05, fase: 0, s: G_.s, largo: .007, alto: 0, fronte: 0, coda: 9, intreccio: 1, prof: .6 }) } }
  const pos = [], nor = [], tan = [], uv = [], ext = [], op = [], idx = []; let conto = 0
  for (const m of T.mani) {
    const L = radici(m.base && T.coperta ? m.n * 3 : m.n, m.base ? 2 : m.filo ? 3 : m.peluria ? 1 : 0), Q = m.nodi, F = []
    for (const [k, o] of L.entries()) { if (k % 60 === 59) yield
      const { w, pv, d, dr } = o, st = fra(...m.alto), s = (Math.sign(pv[0] - rigaA(pv[2])) || lato), alto = S(1.725, 1.785, pv[1]), fronte = S(.035, .085, pv[2]), dietro = S(-.01, -.07, pv[2]), an = angolo(pv), n0 = nPelle(w, M.pelle)
            // strati: chi nasce in alto è più corto, chi nasce sulla nuca arriva in fondo; davanti incorniciano il viso
      let lungo = m.peluria ? m.peluria * fra(.35, 1) * S(-.006, .012, d + .004) : (T.lungo * (1 - T.strati * alto * r() * (.45 + .55 * r()))) * fra(.86, 1.04); if (!m.peluria && fronte > .3 && an < 62) lungo = mis(lungo, T.viso * fra(.8, 1.35), .75 * fronte * (r() < .6 ? 1 : .2))
      if (!m.peluria) lungo *= m.fondo > .7 ? fra(.7, 1.02) : 1
      const legata = LG && !m.peluria && !(fronte > .35 && an > 34 && an < 84 && r() < LG.fuori * 2.2) && (!LG.sopra || pv[1] > 1.764 + .024 * (r() - .5)) // qualche ciocca resta libera attorno al viso
      if (LG && !LG.sopra && !legata && !m.peluria) lungo = T.viso * fra(.55, 1.1)
      const frangia = T.frangia && !m.peluria && pv[2] > .045 && d < .034 && Math.abs(pv[0]) < .056; if (frangia) lungo = T.frangia * fra(.82, 1.12) * (.8 + 5 * Math.abs(pv[0]))
      if (legata) { // segue la testa fino al nodo, con un arco morbido: mai una corda tesa
        const G_ = nodi_.length > 1 ? nodi_[s > 0 ? 0 : 1] : nodi_[0], mezzo = uni([w[0] + G_.u[0] + s * .30 * conRiga * fronte, w[1] + G_.u[1] - .10 * (1 - alto) + (T.poi === 'treccia' ? .45 * fronte : 0), w[2] + G_.u[2] - (T.poi === 'treccia' ? .95 * fronte : 0)]), P = [], N = [], e = [0, 1, 2].map(() => (r() - .5) * .012); let L_ = 0
        for (let i = 0; i < Q; i++) { const t = i / (Q - 1), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, u = uni([0, 1, 2].map((j) => w[j] * a + mezzo[j] * b + G_.u[j] * c)), ap = [C[0] + u[0] * .1, C[1] + u[1] * .1, C[2] + u[2] * .1], q = mis(M.pelle(u), M.liscia(u), S(0, .25, t)) + (i ? st * S(0, .2, t) + gonfio(ap) * Math.sin(PI * Math.min(1, t * 1.05)) * 1.3 : -.001), k = S(.62, 1, t), X = [0, 1, 2].map((j) => mis(C[j] + u[j] * q, G_.p[j] + e[j], k)); P.push(X); N.push(nPelle(u, M.liscia)); if (i) L_ += Math.hypot(X[0] - P[i - 1][0], X[1] - P[i - 1][1], X[2] - P[i - 1][2]) }
        F.push({ P, N, o, st, lungo: L_, fase: onda(pv[0], pv[1], pv[2] + seme), s: G_.s, largo: fra(...m.largo) * mis(mis(.6, LG.due && dr < .016 ? 1.25 : .34, dietro), 1, S(0, .016, d)), alto, fronte, legata: 1, sfuma: mis(.013, .030, dietro * S(.022, .006, d)) }); continue }
      const P = [], N = [], r0 = M.pelle(w) - .001; let X = [C[0] + w[0] * r0, C[1] + w[1] * r0, C[2] + w[2] * r0]; P.push(X); N.push(n0)
      let D = [s * (.95 * alto + .16) * (1 - .25 * fronte) * mis(1, .34, S(.020, .003, dr) * S(.040, .012, d) * fronte) /* all'inizio della riga prima vanno indietro e poi cadono di lato: subito di lato lasciavano un triangolo di pelle */ * (frangia ? 1.5 : 1), -.42 * (1 - alto) - .18 + (frangia ? .55 : 1.25) * fronte * S(58, 26, an) * (m.peluria ? 1 : an > 22 && r() < .4 ? .3 : .85), -.50 - .42 * fronte + .25 * (1 - dietro) * alto]; if (dietro > .3) D = [lim(pv[0] / .07, -1, 1) * .9 * alto, -.7 * (1 - alto) - .2, -.75 * alto - .1] // dal cocuzzolo si apre a ventaglio
      if (T.riccio && !m.peluria) { const k = S(1.735, 1.775, pv[1]); D = [mis(D[0], fra(-1, 1), .75 * k), D[1] + .25 * k, mis(D[2], fra(-.8, .9), .75 * k)] } // i ricci in cima vanno dove vogliono: con una riga si aprivano e si vedeva la testa
      if (LG && !LG.sopra && m.peluria && dietro > .15) { const G_ = nodi_.length > 1 ? nodi_[s > 0 ? 0 : 1] : nodi_[0]; D = uni([0, 1, 2].map((j) => G_.u[j] - w[j])) } // chi lega tira su anche la peluria della nuca
      { const g = pun(D, n0); D = uni([0, 1, 2].map((i) => D[i] - n0[i] * g + n0[i] * (m.peluria ? .05 : mis(.02, .09, S(.004, .05, dr))))) }
      const passo = lungo / (Q - 1), fase = onda(pv[0], pv[1], pv[2] + seme) // la stessa per ciocche vicine
      for (let i = 1; i < Q; i++) { const t = i / (Q - 1), fatto = t * lungo; X = [0, 1, 2].map((j) => X[j] + D[j] * passo)
        const v = [X[0] - C[0], X[1] - C[1], X[2] - C[2]], q = Math.hypot(...v), u = v.map((x) => x / q), n = nPelle(u, M.liscia), su = S(collo - .01, collo + .05, X[1])
        const al = m.peluria ? st * (.4 + t) + .002 * t : st * mis(T.solco ? .8 : .30, 1, S(0, .105, Math.abs(X[0] - rigaA(X[2] - C[2] + C0[2])))) * S(0, .02, fatto) + gonfio(X) * S(0, .02, fatto) * mis(.6, 1, su), R = M.liscia(u) + al, vero = mis(M.pelle(u) + al * .6, R, S(0, .02, fatto))
        if (q < vero || (su > 0 && q > vero)) { const k = q < vero ? 1 : su * .9; for (let j = 0; j < 3; j++) X[j] += u[j] * (vero - q) * k }
        if (!m.peluria) { // sotto la mascella la massa resta raccolta attorno al collo e poi si apre
          if (X[1] < C[1] - .045) { const zc = C[2] - .022, dx = X[0], dz = X[2] - zc, l = Math.hypot(dx, dz) || 1e-3, y = C[1] - .10 - X[1], tetto = .088 + st * 1.1 + .10 * lim(y / .25); if (l > tetto) { const k = (tetto - l) * .32 / l; X[0] += dx * k; X[2] += dz * k } }
          // non copre il viso
          if (X[2] > C[2] + .025 && X[1] < C[1] + .055 && X[1] > C[1] - .19 && !(frangia && X[1] > C[1] - .02)) { const lx = .064 + .013 * lim((C[1] - X[1]) / .1) + st * .5; if (Math.abs(X[0]) < lx) { X[0] += s * (lx - Math.abs(X[0])) * .65; X[2] -= .004 } }
          scansa(X, st, dietro) }
        const pr = P[i - 1]; D = uni([X[0] - pr[0], X[1] - pr[1], X[2] - pr[2]]); const dentro = pun(D, n); if (dentro < 0 && su > .2) D = [0, 1, 2].map((j) => D[j] - n[j] * dentro * .8); { const avanti = m.peluria ? 0 : S(C[1] - .09, C[1] - .14, X[1]) * (LG?.sopra ? (an < 70 ? .22 : an > 125 ? -.05 : (o.va ??= fra(-.08, .24))) : an < 95 ? .34 : an > 130 ? -.10 : (o.va ??= r() < .45 ? .30 : -.15)); D = uni([D[0], D[1] - (m.peluria ? (LG && dietro > .15 ? 0 : .05) : t < .5 ? .30 : .38) * (T.molla ?? 1) /* chi è riccio non pende: sta su da sé */, D[2] + avanti]); if (!m.peluria && X[1] < C[1] - .13) D = uni([D[0] * .72, D[1], D[2] * .72]); if (T.rientra && X[1] < C[1] - T.fino + .05) { const l = Math.hypot(X[0], X[2] - C[2] + .02) || 1; D = uni([D[0] - X[0] / l * T.rientra * .5, D[1], D[2] - (X[2] - C[2] + .02) / l * T.rientra * .5]) } } // sulle spalle la massa si divide: davanti viene avanti, dietro resta dietro
        P.push(X); const fuori = uni([X[0], 0, X[2] - (C[2] - .02)]), a = S(collo + .02, collo - .05, X[1]); N.push(uni([0, 1, 2].map((j) => n[j] * (1 - a) + fuori[j] * a))) }
      if (T.fino && !m.peluria && !frangia) { const y = C[1] - T.fino + (r() - .5) * .022 - .012 * S(.02, .08, X[2] - C[2]); let k = P.findIndex((a) => a[1] < y); if (k >= 0 && k < 3) continue; if (k > 2) { const z = k - 1 + lim((P[k - 1][1] - y) / Math.max(1e-4, P[k - 1][1] - P[k][1])), A = P.slice(), B = N.slice(); for (let i = 0; i < Q; i++) { const q = i / (Q - 1) * z, a = Math.min(Q - 2, Math.floor(q)), g = q - a; P[i] = A[a].map((x, e) => mis(x, A[a + 1][e], g)); N[i] = uni(B[a].map((x, e) => mis(x, B[a + 1][e], g))) } lungo *= z / (Q - 1) } }
      F.push({ frangia, P, N, o, st, lungo, fase, s, largo: fra(...m.largo) * mis(m.filo ? .8 : m.peluria ? .20 : .34, 1, S(.0, .020, d)) * (m.peluria ? 1 : mis(1, .5, S(.022, .004, dr) * davanti(pv[2]) * alto)), alto, fronte, sfuma: m.filo ? .007 : mis(.030, .011, S(.002, .022, d)) }) // sul bordo i nastri nascono sfumati: la riga la fanno i capelli fini
    }
    if (T.poi && !m.peluria) for (const G_ of nodi_) legature(F, G_, m, Q)
    yield
    // le ciocche si radunano in ciuffi, di più verso la punta
    const quanti = Math.max(12, Math.round(F.length / 7)), G = []; for (let i = 0; i < quanti; i++) { let f = F[Math.floor(r() * F.length)]; if (f.intreccio) f = F[Math.floor(r() * F.length)]; G.push(f) } const gt = G.map(() => [r(), r() * 6.283, fra(.8, 1.2), fra(.85, 1.2)])
    for (const [k, f] of F.entries()) { let b = 1e9, g = -1; for (let i = 0; i < quanti; i++) { if ((G[i].s !== f.s && f.P[0][2] > C[2] - .055) || !!G[i].legata !== !!f.legata || (G[i].coda ?? 0) !== (f.coda ?? 0) || !!G[i].frangia !== !!f.frangia) continue; const a = G[i].P[0], c = f.P[0], e = (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2; if (e < b && !G[i].intreccio) { b = e; g = i } } f.g = g; if (k % 200 === 199) yield }
    for (const [k, f] of F.entries()) { if (k % 40 === 39) yield; const Q = f.nodi ?? m.nodi, da = f.g < 0 ? k % quanti : f.g, g = f.g < 0 ? f : G[f.g], [tinta, f0, am, pa] = gt[da], fermo = f.legata || f.intreccio, A = g.P.map((p) => p.slice()), V = [], kr = f.intreccio ? 0 : (m.peluria ? .35 : f.legata ? .30 : T.raduna) * (b2(f, g) < .0012 ? 1 : .5)
      for (let i = 0; i < Q; i++) { const t = i / (Q - 1), q = f.P[i], j = lim(t * (f.legata ? 1 : f.lungo / Math.max(.02, g.lungo)) * (Q - 1), 0, Q - 1.001), j0 = Math.floor(j), a = A[j0].map((x, e) => mis(x, A[j0 + 1][e], j - j0)), kk = kr * Math.pow(t, 1.4); V.push(q.map((x, e) => x + (a[e] - x) * kk)) }
      for (let g_ = 0; g_ < (f.intreccio ? 0 : 2); g_++) { const Z = V.map((a) => a.slice()); for (let i = 1; i < Q - 1; i++) for (let e = 0; e < 3; e++) V[i][e] = Z[i][e] * .5 + (Z[i - 1][e] + Z[i + 1][e]) * .25 }
      if (!m.peluria && !fermo) { // l'onda: larga, comune al ciuffo, cresce dalla mascella in giù
        for (let i = 1; i < Q; i++) { const t = i / (Q - 1), l = t * f.lungo, a = V[i - 1], b = V[Math.min(Q - 1, i + 1)], d = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), n = f.N[i], bi = uni(cro(d, n)), am_ = T.onda * am * (T.riccio ? S(.006, .045, l) : f.coda ? S(.03, .12, l) : S(.06, .19, l)) * (f.frangia ? .35 : 1), ph = 6.283 * l / (T.passo * pa) + f0 * .16 + f.fase * 1.1, x = Math.sin(ph) * am_, y = (Math.cos(ph) * .6 + .6) * am_; V[i] = V[i].map((p, e) => p + bi[e] * x + n[e] * y) }
        for (let i = 1; i < Q; i++) scansa(V[i], f.st, 0)
        { const Z = V.map((a) => a.slice()); for (let i = 1; i < Q - 1; i++) for (let e = 0; e < 3; e++) V[i][e] = Z[i][e] * .5 + (Z[i - 1][e] + Z[i + 1][e]) * .25 } }
      // una ciocca spezzata su un orlo o rimasta sul viso si butta
      const tw_ = r(); if (!m.peluria && !fermo) { let rotta = m.fondo > .7 && f.fronte > .5 && Math.abs(f.o.pv[0]) < .05; for (let i = Math.round(Q * .4); i < Q && !rotta; i++) { const a = V[i - 2], b = V[i - 1], e = V[i], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - b[0], e[1] - b[1], e[2] - b[2]]; rotta = !T.riccio && T.passo > .08 && pun(u, v) < .72 * Math.hypot(...u) * Math.hypot(...v) || Math.hypot(...v) > f.lungo / Q * 1.8 } if (rotta || V.some((a, i) => i > Q / 2 && Math.abs(a[0]) > (T.riccio ? .150 : .122) + .012 * tw_ && a[2] < C[2] - .03)) continue }
      // il nastro
      const v0 = pos.length / 3, col = m.col[Math.floor(r() * m.col.length)], fine = fra(.86, 1), ro = (r() + r() - 1) * .5, cr = Math.cos(ro), sr = Math.sin(ro), tw = r(), prof = f.prof ?? lim(m.fondo + .5 * (f.st - m.alto[0]) / (m.alto[1] - m.alto[0])); let prima = null, posto = 0; const poca = T.poca, largo_ = poca ? SPESSE(m, f, T) : 1, ogni = poca && !m.peluria ? (T.riccio ? 1.4 : f.intreccio ? 1.45 : 1.6) : 1, nodi = Math.max(3, Math.round((Q - 1) / ogni) + 1)
      if (poca && k * .6180339887 % 1 >= TIENE(m, f, T)) continue
      if (T.fili) { const pt = [], no = []; for (; posto < nodi; posto++) { const i = Math.round(posto * (Q - 1) / (nodi - 1)); pt.push(V[i]); no.push(f.N[i]) } T.fili({ pt, no, largo: (t) => f.largo * largo_ * (T.riccio && !m.peluria ? .72 : 1) * (1 - (f.intreccio ? .1 : .62) * t * t) * Math.min(1, .28 + t * f.lungo / .026) * .5, tinta, prof, peluria: m.peluria, legata: f.legata || f.intreccio, lungo: f.lungo }); conto++; continue } // la vuole chioma-cucita.js: stesse ciocche, ma cucite nel corpo
      for (; posto < nodi; posto++) { const i = Math.round(posto * (Q - 1) / (nodi - 1)), t = i / (Q - 1), a = V[Math.max(0, i - 1)], b = V[Math.min(Q - 1, i + 1)], d = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let bi = uni(cro(d, f.N[i])); let n = cro(bi, d); { const q = bi.map((x, e) => x * cr + n[e] * sr); n = n.map((x, e) => x * cr - bi[e] * sr); bi = q } if (prima && pun(prima, bi) < 0) { bi = bi.map((x) => -x) } prima = bi
        const wd = f.largo * largo_ * (1 - (f.intreccio ? .1 : .62) * t * t) * Math.min(1, .28 + t * f.lungo / .026) * .5, giu = 1 - S(C[1] - .26, C[1] - .11, V[i][1])
        for (const l of [-1, 1]) { pos.push(V[i][0] + bi[0] * wd * l, V[i][1] + bi[1] * wd * l, V[i][2] + bi[2] * wd * l); const q = uni([n[0] + bi[0] * .55 * l, n[1] + bi[1] * .55 * l, n[2] + bi[2] * .55 * l]); nor.push(...q); tan.push(...d); uv.push(col / 4 + (l > 0 ? .244 : .006), t * fine); ext.push(t, tw, tinta, prof); op.push(giu, f.coda ? 1 : lim(t * f.lungo / (f.sfuma ?? .011))) }
        if (posto) { const q = v0 + posto * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q) } }
      conto++ }
    yield
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), tan: new Float32Array(tan), uv: new Float32Array(uv), ext: new Float32Array(ext), op: new Float32Array(op), idx: new Uint32Array(idx), ciocche: conto, centro: C }
}
/** Tutto in un colpo, compatto per il viaggio dall'operaio alla scheda: 24 byte a punto. */
export function chiomaPronta({ testa, vestito, forma, taglio, seme, poca }) {
  const T = taglioDonna(taglio), f = cresce({ testa, vestito, forma, taglio: poca ? leggero(T) : T, seme }); let r; do r = f.next(); while (!r.done); return compatta(r.value)
}
export const LATO = .9 // metà del cubo (m), attorno al centro della testa, in cui stanno i punti compatti
export function compatta(Z) {
  const n = Z.pos.length / 3, C = Z.centro, p = new Int16Array(n * 4), a = new Int8Array(n * 4), t = new Int8Array(n * 4), u = new Uint16Array(n * 2), e = new Uint8Array(n * 4)
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { p[i * 4 + k] = Math.round(lim((Z.pos[i * 3 + k] - C[k]) / LATO, -1, 1) * 32767); a[i * 4 + k] = Z.nor[i * 3 + k] * 127; t[i * 4 + k] = Z.tan[i * 3 + k] * 127 } a[i * 4 + 3] = lim(Z.op[i * 2]) * 127; t[i * 4 + 3] = lim(Z.op[i * 2 + 1]) * 127; for (let k = 0; k < 2; k++) u[i * 2 + k] = lim(Z.uv[i * 2 + k]) * 65535; for (let k = 0; k < 4; k++) e[i * 4 + k] = lim(Z.ext[i * 4 + k]) * 255 }
  return { p, a, t, u, e, idx: n > 65535 ? Z.idx : new Uint16Array(Z.idx), C: C.slice(), ciocche: Z.ciocche }
}
const b2 = (f, g) => { const a = f.P[0], b = g.P[0]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }
