// Il corpo che pesa: i fotogrammi di caduta.js dicono dove vorrebbero andare busto, mani e piedi; qui decidono peso, muscoli e neve.
// Prima del colpo ci si irrigidisce, al colpo i muscoli mollano e gambe e braccia cadono, strisciano, restano indietro; poi la forza torna piano,
// e quando ci si rialza ogni appoggio è di nuovo preciso. Lavora nel riferimento dello sciatore (x a destra, y su, −z avanti). Prova: node prove/misura-cadute.mjs
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), morbido = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }
const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], meno = (a, b) => piu(a, b, -1), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const vetto = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unita = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }
const G = 9.81, PASSO = 1 / 240, PETTO = .5, ATTRITO = .55, SPALLA = .07
// petto, mani, piedi: rigidità di chi si irrigidisce e di chi ha mollato (rad/s), smorzamento, spessore sulla neve, quanto è lungo l'arto
const TIPI = { petto: { duro: 26, molle: 13, z: .8, r: .15 }, mano: { duro: 16, molle: 5.5, z: .42, r: .07, da: .2, a: .5 }, piede: { duro: 18, molle: 6.5, z: .5, r: .1, da: .34, a: .815 } }

/** Quanta forza hanno i muscoli, 0..1. Al colpo cadono a zero; più era forte, più tardano a tornare. `gira` tiene chi ruzzola raccolto. */
export function forza(c, gira = 0) {
  const batte = c.batte ?? .45, f = c.B?.forza ?? .3, dopo = c.t - batte
  if (dopo < 0) return 1
  const giu = 1 - morbido(dopo / .05), torna = .55 * morbido((dopo - .16 - .3 * Math.min(1, f)) / .55), rialza = morbido((c.t - 1.42) / .42)
  return Math.max(giu, torna, rialza, .62 * gira)
}
/** Le spalle e le anche di questa posa. */
const radici = (C) => { const su = unita(C.su), x = unita(vetto(C.fr, su)); return [-1, 1].map((l) => piu(piu(C.a, su, .458), x, .172 * l)).concat([-1, 1].map((l) => piu(piu(C.a, x, .095 * l), [0, -.02, 0]))) }

/** Muove busto, mani e piedi di `C` col loro peso. `gira` 0..1: sta ruzzolando. */
export function pesa(c, C, gira = 0) {
  const ora = c.vero ?? c.t, M = c.molle, mire = () => [piu(C.a, unita(C.su), PETTO), ...C.m.map((q) => [...q]), ...C.p.map((q) => [...q])], T = mire(), salto = M ? ora - M.ora : 9
  if (!(salto >= 0 && salto < .25)) { c.molle = { ora, resto: 0, x: T, v: T.map(() => [0, 0, 0]), T, vT: T.map(() => [0, 0, 0]), a: [...C.a], R: radici(C) }; return C }
  const era = M.T, eraA = M.a, eraR = M.R, R = radici(C), s = forza(c, gira), saldo = morbido((c.t - 1.45) / .45), tira = limita(c.tira ?? 0, -4, 14) * (1 - saldo)
  if (salto > 0) {
    const vT = T.map((q, i) => meno(q, era[i]).map((v) => limita(v / salto, -14, 14))); let t = PASSO - M.resto, fatto = 0
    for (; t <= salto + 1e-9; t += PASSO) { fatto = t; const u = t / salto, a = eraA.map((v, j) => v + (C.a[j] - v) * u); passo(M, T.map((q, i) => era[i].map((v, j) => v + (q[j] - v) * u)), vT, a, R.map((q, i) => eraR[i].map((v, j) => v + (q[j] - v) * u)), s, saldo, tira) }
    M.resto = salto - (t - PASSO); if (M.resto < 0 || M.resto > PASSO) M.resto = 0
  }
  M.ora = ora; M.T = T; M.a = [...C.a]; M.R = R
  const dir = unita(meno(M.x[0], C.a)), su0 = unita(C.su), w = 1 - saldo // il petto porta con sé la fronte: gira dello stesso arco
  if (w > 0) { const su = unita(su0.map((v, j) => v + (dir[j] - v) * w)); let fr = C.fr; const asse = vetto(su0, su), sn = Math.hypot(...asse), cs = punto(su0, su); if (sn > 1e-4) { const u = asse.map((v) => v / sn), k = punto(u, fr) * (1 - cs), q = vetto(u, fr); fr = fr.map((v, j) => v * cs + q[j] * sn + u[j] * k) } C.su = su; C.fr = fr
    const t = C.a[1] + .8 * su[1] + .05 * fr[1] - .11 - .06 * Math.max(0, -su[1]); if (t < 0) C.su = unita([su[0], su[1] - t * w / .8, su[2]]) } // il casco si ferma sulla neve
  { const su = unita(C.su), y = Math.min(...radici(C).slice(0, 2).map((q) => q[1])), manca = Math.max(0, SPALLA - y) * w // la spalla si appoggia, non affonda: il petto si alza; a testa in giù sale tutto il corpo
    if (manca > 0) { const leva = limita((su[1] + .75) / .4, 0, 1); C.su = unita([su[0], su[1] + manca * leva / .458, su[2]]); C.a[1] += Math.max(0, SPALLA - Math.min(...radici(C).slice(0, 2).map((q) => q[1]))) * w } }
  const Q = radici(C)
  for (let i = 1; i < 5; i++) { const o = i < 3 ? TIPI.mano : TIPI.piede, d = meno(M.x[i], Q[i - 1]), l = Math.hypot(...d) || 1, k = limita(l, o.da, o.a) / l, q = piu(Q[i - 1], d, k), f = i < 3 ? C.m[i - 1] : C.p[i - 3]; q[1] = Math.max(q[1], o.r); for (let j = 0; j < 3; j++) f[j] += (q[j] - f[j]) * w }
  C.mollezza = 1 - s
  return C
}
function passo(M, T, vT, a, R, s, saldo, tira) {
  for (let i = 0; i < 5; i++) {
    const o = i === 0 ? TIPI.petto : i < 3 ? TIPI.mano : TIPI.piede, x = M.x[i], v = M.v[i], w = o.molle + (o.duro - o.molle) * s + 30 * saldo, z = o.z + (1 - o.z) * Math.max(saldo, .6 * s), cade = (1 - s) * (i ? 1 : .6)
    for (let j = 0; j < 3; j++) { v[j] += ((T[i][j] - x[j]) * w * w + 2 * z * w * (vT[i][j] * (.35 + .65 * s) - v[j]) - (j === 1 ? G * cade : j === 2 ? tira * cade : 0)) * PASSO; x[j] += v[j] * PASSO }
    // l'arto non è di gomma: tira o spinge sulla sua radice e lì perde la velocità di troppo
    const r = i ? R[i - 1] : a, d = meno(x, r), l = Math.hypot(...d) || 1e-6, L = i ? limita(l, o.da, o.a) : PETTO
    if (L !== l) { const n = d.map((q) => q / l); for (let j = 0; j < 3; j++) x[j] = r[j] + n[j] * L; const vn = punto(v, n); if ((l > L) === (vn > 0) || !i) for (let j = 0; j < 3; j++) v[j] -= n[j] * vn }
    if (x[1] < o.r) { // la neve ferma e trattiene: chi striscia resta indietro
      x[1] = o.r; if (v[1] < 0) { const spinta = -v[1], h = Math.hypot(v[0], v[2]), k = h > 1e-6 ? Math.max(0, 1 - ATTRITO * (spinta + G * PASSO) / h) : 0; v[1] *= -.12; v[0] *= k; v[2] *= k }
    }
  }
}
/** La schiena non è un'asse: il bacino segue metà delle cosce, così chi siede si incurva, chi ha le gambe dietro si inarca, chi ne alza una si torce. Scrive C.ba (su del bacino) e C.xb (il suo asse). */
export function schiena(C, quanto = 1) {
  const su = unita(C.su), x = unita(vetto(C.fr, su)), fr = unita(vetto(su, x)), A = radici(C), cosce = [0, 1].map((i) => { const d = meno(C.p[i], A[2 + i]), l = Math.hypot(...d) || 1, D = limita(l, .1, .858), h = Math.sqrt(Math.max(0, .43 * .43 - D * D / 4)), u = d.map((v) => v / l), g = C.gi[i], n = unita(piu(g, u, -punto(g, u))); return unita(piu(u.map((v) => v * D / 2), n, h)) })
  const m = unita(piu(cosce[0], cosce[1])), av = Math.atan2(punto(m, fr), -punto(m, su)), dritto = Math.max(0, -punto(m, su)) // accovacciati le cosce toccano già il petto: lì la schiena ha finito di piegarsi
  const pi = (av > 0 ? limita(.24 * av, 0, .3) * (1 - .8 * Math.max(0, fr[1])) * (1 - morbido((av - 1.5) / .7)) : .45 * Math.max(-1.1, av) * (1 - morbido((-av - 1.3) / .7))) * quanto, la = limita(.3 * punto(m, x), -.25, .25) * (.3 + .7 * dritto) * quanto
  // av > 0: cosce davanti, il bacino rolla indietro; av < 0: gambe dietro, si inarca
  C.ba = unita(piu(piu(su, fr, -Math.tan(pi)), x, -Math.tan(la)))
  const storta = limita(.3 * punto(meno(cosce[1], cosce[0]), fr), -.3, .3) * quanto
  C.xb = unita(piu(x, fr, Math.tan(storta))); return C
}
/** Di schiena la mano non può stare dietro la spalla e addosso al corpo: nessun braccio ci arriva. Va in fuori, sulla neve, tanto più quanto è indietro; in basso, vicino al fianco, può restare. */
export function maniArrivano(C) {
  const su = unita(C.su), x = unita(vetto(C.fr, su)), fr = unita(vetto(su, x)), Q = radici(C)
  for (const i of [0, 1]) { const l = i ? 1 : -1, d = meno(C.m[i], Q[i]), a = -punto(d, fr), b = morbido((a - .02) / .16) * (1 - morbido((-punto(d, su) - .24) / .2)); if (b <= 0) continue
    const f = l * punto(d, x), r = .06, manca = r * Math.log1p(Math.exp((.41 - f) / r)) * b, alta = C.m[i][1]; C.m[i] = piu(C.m[i], x, l * manca); C.m[i][1] = Math.max(.07, C.m[i][1] + (alta - C.m[i][1]) * .7) }
  return C
}
