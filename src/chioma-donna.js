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
  { n: 560, alto: [.001, .006], largo: [.013, .019], col: [0, 0, 1], fondo: 0, nodi: 21 },
  { n: 520, alto: [.006, .013], largo: [.010, .016], col: [0, 1, 1], fondo: .35, nodi: 21 },
  { n: 330, alto: [.012, .019], largo: [.007, .012], col: [1, 2, 2], fondo: .6, nodi: 21 },
  { n: 90, alto: [.013, .021], largo: [.006, .010], col: [3], fondo: .8, nodi: 21 },
  { n: 760, alto: [.0008, .0035], largo: [.0028, .0052], col: [2, 3, 3], fondo: .7, nodi: 7, peluria: .075 },
]
/** I tagli. lungo: metri dalla radice; strati: quanto sono più corte le ciocche alte; viso: lunghezza di quelle che incorniciano il viso; onda, passo: quanto e ogni quanto fanno l'onda; volume: in cima e ai lati. */
export const DONNE = {
  lungomosso: { lungo: .45, strati: .42, viso: .30, riga: .018, onda: .0125, passo: .125, volume: [.0080, .0125], raduna: .72, mani: MANI },
}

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
  for (let g = 0; g < 3; g++) { const Q = H.slice(); for (let j = 1; j < LZ - 1; j++) for (let i = 1; i < LX - 1; i++) { const o = j * LX + i; if (Q[o] > 0) continue; let t = 0, w = 0; for (const d of [1, -1, LX, -LX]) if (Q[o + d] > 0) { t += Q[o + d]; w++ } if (w > 1) H[o] = t / w } }
  for (let i = 0; i < H.length; i++) if (H[i] < 0) H[i] = .8
  for (let g = 0; g < 2; g++) { const Q = H.slice(); for (let j = 1; j < LZ - 1; j++) for (let i = 1; i < LX - 1; i++) { const o = j * LX + i; H[o] = Math.max(Q[o], (Q[o] * 2 + Q[o + 1] + Q[o - 1] + Q[o + LX] + Q[o - LX]) / 6) } }
  return (x, z) => { const a = lim(x / PX + LX / 2, 0, LX - 1.001), b = lim(z / PX + LZ / 2, 0, LZ - 1.001), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j, o = j * LX + i; return mis(mis(H[o], H[o + 1], fa), mis(H[o + LX], H[o + LX + 1], fa), fb) }
}

/** testa: i punti della testa vera; vestito: i punti della stoffa; forma: la corporatura. A passi. */
export function* cresce({ testa, vestito, forma, taglio: T, seme = 0 }) {
  const r = dado(seme * 7919 + 13), fra = (a, b) => a + (b - a) * r(), C = C0.slice(); deforma(C, forma)
  const M = carta(testa, C), H = spalle(vestito); yield
  const lato = seme % 2 ? -1 : 1, riga = T.riga * lato, angolo = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / PI, stempio = .02 + .05 * ((seme * 7 % 10) / 10)
  /** L'attaccatura di questa persona: mai una riga, sale e scende di tre o quattro millimetri e cambia da una all'altra. */
  const bordo = (p) => { const a = Math.atan2(p[0], p[2] - .008), g = Math.abs(a) * 180 / PI; return attaccatura(g, stempio) + (.0022 * Math.sin(a * 9 + seme) + .0016 * Math.sin(a * 21 + seme * 2.3)) * S(70, 40, g) + .0035 * S(16, 0, g) * ((seme % 5) / 4 - .6) - .015 * S(56, 26, g) }
  const rigaA = (z) => riga * S(-.065, .01, z), davanti = (z) => S(-.055, -.02, z) // la scriminatura arriva al cocuzzolo e lì sparisce
  /** Radici sulla cute: più fitte sul bordo e lungo la riga; fuori dal bordo diventano rade in un centimetro. */
  const radici = (n, pel) => { const O = []; for (let g = 0; O.length < n && g < n * 40; g++) {
    const y = fra(-.75, 1), a = fra(-PI, PI), q = Math.sqrt(1 - y * y), u = [Math.sin(a) * q, y, Math.cos(a) * q], p = C0.map((c, i) => c + u[i] * .1), pv = [C0[0] + u[0] * .098, C0[1] + u[1] * .105, C0[2] + u[2] * .11], d = pv[1] - bordo(pv), dr = Math.abs(pv[0] - rigaA(pv[2]))
    const fitto = pel ? S(-.004, .001, d) * Math.max(S(.026, .006, d), .8 * S(.012, .003, dr) * davanti(pv[2]) * S(1.735, 1.755, pv[1])) : S(-.001, .009, d) * mis(1, mis(.10, 1, S(.0004, .0016, dr)), davanti(pv[2]) * S(1.74, 1.77, pv[1])), piu = pel ? 1 : .40 + .60 * S(.034, .012, d) + 1.1 * S(.013, .003, dr) * davanti(pv[2]) * S(1.735, 1.755, pv[1]) + 1.6 * S(.034, .008, d) * S(.026, .004, Math.abs(pv[0] - riga)) * S(.05, .07, pv[2]); if (r() > fitto * piu) continue
    const v = pv.slice(); deforma(v, forma); const w = uni([v[0] - C[0], v[1] - C[1], v[2] - C[2]]); O.push({ w, pv, d, dr }) } return O }
  const nPelle = (u, R) => { const e = .06, t1 = uni(cro(u, Math.abs(u[1]) < .9 ? [0, 1, 0] : [0, 0, 1])), t2 = cro(u, t1), P = (a, b) => { const v = uni([0, 1, 2].map((i) => u[i] + t1[i] * a + t2[i] * b)), q = R(v); return [v[0] * q, v[1] * q, v[2] * q] }, a = P(e, 0), b = P(-e, 0), c = P(0, e), d = P(0, -e), n = uni(cro([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]])); return pun(n, u) < 0 ? n.map((x) => -x) : n }
  /** Il volume è un campo attorno alla testa, non della singola ciocca: basso sulla riga e sul bordo, pieno due dita più in là. Così la massa è una curva sola, senza corna ai lati della riga. */
  const gonfio = (X) => { const x = X[0], y = X[1] - C[1] + C0[1], z = X[2] - C[2] + C0[2], h = S(1.735, 1.79, y), b = S(.0, .040, y - bordo([x, y, z])), q = mis(1, mis(.45, 1, S(-.012, .062, Math.abs(x - rigaA(z)))), davanti(z) * h); return mis(T.volume[1], T.volume[0], h) * mis(.15, 1, b) * q * (1 + .16 * onda(x * .45, y * .45, z * .45 + seme)) }
  const collo = C[1] - .055 // sotto qui non si segue più il cranio: si cade
  /** Fuori dalla testa, dal collo e dal vestito. */
  const scansa = (X, al, dietro) => {
    const v = [X[0] - C[0], X[1] - C[1], X[2] - C[2]], q = Math.hypot(...v), u = v.map((x) => x / q), giu = S(collo - .02, collo + .03, X[1]), R = M.liscia(u) + al * giu + .003; if (q < R && X[1] > C[1] - .16) for (let i = 0; i < 3; i++) X[i] = C[i] + u[i] * R
    for (let g = 0; g < 2; g++) { const s = .004 + al * .45, h = H(X[0], X[2]) + s; if (X[1] >= h) break; const e = .012, gx = lim((H(X[0] + e, X[2]) - H(X[0] - e, X[2])) / (2 * e), -6, 6), gz = lim((H(X[0], X[2] + e) - H(X[0], X[2] - e)) / (2 * e), -6, 6), l = 1 + gx * gx + gz * gz, k = (h - X[1]) / l; X[0] -= gx * k; X[1] += k; X[2] -= gz * k }
    return X }
  const pos = [], nor = [], tan = [], uv = [], ext = [], op = [], idx = []; let conto = 0
  for (const m of T.mani) {
    const L = radici(m.n, m.peluria), Q = m.nodi, F = []
    for (const [k, o] of L.entries()) { if (k % 60 === 59) yield
      const { w, pv, d, dr } = o, st = fra(...m.alto), s = (Math.sign(pv[0] - rigaA(pv[2])) || lato), alto = S(1.725, 1.785, pv[1]), fronte = S(.035, .085, pv[2]), dietro = S(-.01, -.07, pv[2]), an = angolo(pv), n0 = nPelle(w, M.pelle)
            // strati: chi nasce in alto è più corto, chi nasce sulla nuca arriva in fondo; davanti incorniciano il viso
      let lungo = m.peluria ? m.peluria * fra(.35, 1) * S(-.006, .012, d + .004) : (T.lungo * (1 - T.strati * alto * r() * (.45 + .55 * r()))) * fra(.86, 1.04); if (!m.peluria && fronte > .3 && an < 62) lungo = mis(lungo, T.viso * fra(.8, 1.35), .75 * fronte * (r() < .6 ? 1 : .2))
      if (!m.peluria) lungo *= m.fondo > .7 ? fra(.7, 1.02) : 1
      const P = [], N = [], r0 = M.pelle(w) - .001; let X = [C[0] + w[0] * r0, C[1] + w[1] * r0, C[2] + w[2] * r0]; P.push(X); N.push(n0)
      let D = [s * (.95 * alto + .16) * (1 - .25 * fronte) * mis(1, .8, S(.016, .002, dr) * fronte), -.42 * (1 - alto) - .18 + 1.25 * fronte * S(58, 26, an) * (m.peluria ? 1 : an > 22 && r() < .4 ? .3 : .85), -.50 - .42 * fronte + .25 * (1 - dietro) * alto]; if (dietro > .3) D = [lim(pv[0] / .07, -1, 1) * .9 * alto, -.7 * (1 - alto) - .2, -.75 * alto - .1] // dal cocuzzolo si apre a ventaglio
      { const g = pun(D, n0); D = uni([0, 1, 2].map((i) => D[i] - n0[i] * g + n0[i] * (m.peluria ? .05 : mis(.05, .16, S(.004, .03, dr))))) }
      const passo = lungo / (Q - 1), fase = onda(pv[0], pv[1], pv[2] + seme) // la stessa per ciocche vicine
      for (let i = 1; i < Q; i++) { const t = i / (Q - 1), fatto = t * lungo; X = [0, 1, 2].map((j) => X[j] + D[j] * passo)
        const v = [X[0] - C[0], X[1] - C[1], X[2] - C[2]], q = Math.hypot(...v), u = v.map((x) => x / q), n = nPelle(u, M.liscia), su = S(collo - .01, collo + .05, X[1])
        const al = m.peluria ? st * (.4 + t) + .002 * t : st * mis(.10, 1, S(0, .045, Math.abs(X[0] - rigaA(X[2] - C[2] + C0[2])))) * S(0, .02, fatto) + gonfio(X) * S(0, .02, fatto) * mis(.6, 1, su), R = M.liscia(u) + al, vero = mis(M.pelle(u) + al * .6, R, S(0, .02, fatto))
        if (q < vero || (su > 0 && q > vero)) { const k = q < vero ? 1 : su * .9; for (let j = 0; j < 3; j++) X[j] += u[j] * (vero - q) * k }
        if (!m.peluria) { // sotto la mascella la massa resta raccolta attorno al collo e poi si apre
          if (X[1] < C[1] - .045) { const zc = C[2] - .022, dx = X[0], dz = X[2] - zc, l = Math.hypot(dx, dz) || 1e-3, y = C[1] - .10 - X[1], tetto = .088 + st * 1.1 + .10 * lim(y / .25); if (l > tetto) { const k = (tetto - l) * .32 / l; X[0] += dx * k; X[2] += dz * k } }
          // non copre il viso
          if (X[2] > C[2] + .025 && X[1] < C[1] + .055 && X[1] > C[1] - .19) { const lx = .064 + .013 * lim((C[1] - X[1]) / .1) + st * .5; if (Math.abs(X[0]) < lx) { X[0] += s * (lx - Math.abs(X[0])) * .65; X[2] -= .004 } }
          scansa(X, st, dietro) }
        const pr = P[i - 1]; D = uni([X[0] - pr[0], X[1] - pr[1], X[2] - pr[2]]); const dentro = pun(D, n); if (dentro < 0 && su > .2) D = [0, 1, 2].map((j) => D[j] - n[j] * dentro * .8); { const avanti = m.peluria ? 0 : S(C[1] - .09, C[1] - .14, X[1]) * (an < 95 ? .34 : an > 130 ? -.10 : (o.va ??= r() < .45 ? .30 : -.15)); D = uni([D[0], D[1] - (m.peluria ? .05 : t < .5 ? .30 : .38), D[2] + avanti]); if (!m.peluria && X[1] < C[1] - .13) D = uni([D[0] * .72, D[1], D[2] * .72]) } // sulle spalle la massa si divide: davanti viene avanti, dietro resta dietro
        P.push(X); const fuori = uni([X[0], 0, X[2] - (C[2] - .02)]), a = S(collo + .02, collo - .05, X[1]); N.push(uni([0, 1, 2].map((j) => n[j] * (1 - a) + fuori[j] * a))) }
      F.push({ P, N, o, st, lungo, fase, s, largo: fra(...m.largo) * mis(m.peluria ? .7 : .55, 1, S(.0, .012, d)) * (m.peluria ? 1 : mis(1, .5, S(.022, .004, dr) * davanti(pv[2]) * alto)), alto, fronte })
    }
    yield
    // le ciocche si radunano in ciuffi, di più verso la punta
    const quanti = Math.max(12, Math.round(F.length / 7)), G = []; for (let i = 0; i < quanti; i++) G.push(F[Math.floor(r() * F.length)]); const gt = G.map(() => [r(), r() * 6.283, fra(.8, 1.2), fra(.85, 1.2)])
    for (const [k, f] of F.entries()) { let b = 1e9, g = 0; for (let i = 0; i < quanti; i++) { if (G[i].s !== f.s && f.P[0][2] > C[2] - .055) continue; const a = G[i].P[0], c = f.P[0], e = (a[0] - c[0]) ** 2 + (a[1] - c[1]) ** 2 + (a[2] - c[2]) ** 2; if (e < b) { b = e; g = i } } f.g = g; if (k % 200 === 199) yield }
    for (const [k, f] of F.entries()) { if (k % 40 === 39) yield; const g = G[f.g], [tinta, f0, am, pa] = gt[f.g], A = g.P.map((p) => p.slice()), V = [], kr = (m.peluria ? .35 : T.raduna) * (b2(f, g) < .0012 ? 1 : .5)
      for (let i = 0; i < Q; i++) { const t = i / (Q - 1), q = f.P[i], j = lim(t * f.lungo / Math.max(.02, g.lungo) * (Q - 1), 0, Q - 1.001), j0 = Math.floor(j), a = A[j0].map((x, e) => mis(x, A[j0 + 1][e], j - j0)), kk = kr * Math.pow(t, 1.4); V.push(q.map((x, e) => x + (a[e] - x) * kk)) }
      for (let g_ = 0; g_ < 2; g_++) { const Z = V.map((a) => a.slice()); for (let i = 1; i < Q - 1; i++) for (let e = 0; e < 3; e++) V[i][e] = Z[i][e] * .5 + (Z[i - 1][e] + Z[i + 1][e]) * .25 }
      if (!m.peluria) { // l'onda: larga, comune al ciuffo, cresce dalla mascella in giù
        for (let i = 1; i < Q; i++) { const t = i / (Q - 1), l = t * f.lungo, a = V[i - 1], b = V[Math.min(Q - 1, i + 1)], d = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), n = f.N[i], bi = uni(cro(d, n)), am_ = T.onda * am * S(.06, .19, l), ph = 6.283 * l / (T.passo * pa) + f0 * .16 + f.fase * 1.1, x = Math.sin(ph) * am_, y = (Math.cos(ph) * .6 + .6) * am_; V[i] = V[i].map((p, e) => p + bi[e] * x + n[e] * y) }
        for (let i = 1; i < Q; i++) scansa(V[i], f.st, 0)
        { const Z = V.map((a) => a.slice()); for (let i = 1; i < Q - 1; i++) for (let e = 0; e < 3; e++) V[i][e] = Z[i][e] * .5 + (Z[i - 1][e] + Z[i + 1][e]) * .25 } }
      // una ciocca spezzata su un orlo o rimasta sul viso si butta
      const tw_ = r(); if (!m.peluria) { let rotta = m.fondo > .7 && f.fronte > .5 && Math.abs(f.o.pv[0]) < .05; for (let i = Math.round(Q * .4); i < Q && !rotta; i++) { const a = V[i - 2], b = V[i - 1], e = V[i], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - b[0], e[1] - b[1], e[2] - b[2]]; rotta = pun(u, v) < .72 * Math.hypot(...u) * Math.hypot(...v) || Math.hypot(...v) > f.lungo / Q * 1.8 } if (rotta || V.some((a, i) => i > Q / 2 && Math.abs(a[0]) > .122 + .012 * tw_ && a[2] < C[2] - .03)) continue }
      // il nastro
      const v0 = pos.length / 3, col = m.col[Math.floor(r() * m.col.length)], fine = fra(.86, 1), ro = (r() + r() - 1) * .5, cr = Math.cos(ro), sr = Math.sin(ro), tw = r(), prof = lim(m.fondo + .5 * (f.st - m.alto[0]) / (m.alto[1] - m.alto[0])); let prima = null
      for (let i = 0; i < Q; i++) { const t = i / (Q - 1), a = V[Math.max(0, i - 1)], b = V[Math.min(Q - 1, i + 1)], d = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let bi = uni(cro(d, f.N[i])); let n = cro(bi, d); { const q = bi.map((x, e) => x * cr + n[e] * sr); n = n.map((x, e) => x * cr - bi[e] * sr); bi = q } if (prima && pun(prima, bi) < 0) { bi = bi.map((x) => -x) } prima = bi
        const wd = f.largo * (1 - .62 * t * t) * Math.min(1, .28 + t * f.lungo / .026) * .5, giu = 1 - S(C[1] - .26, C[1] - .11, V[i][1])
        for (const l of [-1, 1]) { pos.push(V[i][0] + bi[0] * wd * l, V[i][1] + bi[1] * wd * l, V[i][2] + bi[2] * wd * l); const q = uni([n[0] + bi[0] * .55 * l, n[1] + bi[1] * .55 * l, n[2] + bi[2] * .55 * l]); nor.push(...q); tan.push(...d); uv.push(col / 4 + (l > 0 ? .244 : .006), t * fine); ext.push(t, tw, tinta, prof); op.push(giu, lim(t * f.lungo / .011)) }
        if (i) { const q = v0 + i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q) } }
      conto++ }
    yield
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), tan: new Float32Array(tan), uv: new Float32Array(uv), ext: new Float32Array(ext), op: new Float32Array(op), idx: new Uint32Array(idx), ciocche: conto, centro: C }
}
const b2 = (f, g) => { const a = f.P[0], b = g.P[0]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }
