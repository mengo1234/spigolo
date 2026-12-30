// Il colletto della camicia, cucito davvero: fascetta attorno al collo, piega, due vele con le punte e il loro spessore. Prima era un segno sulla stoffa.
// Si appoggia alla camicia del file (raggi dal centro del collo) e prende le ossa dal punto su cui posa: quando la camicia si muove non ci entra.
// Livello 0 e 1 soltanto; da lontano torna quello disegnato (capi-gente.js). Con fiocco: il farfallino del cameriere.
import { Nastri, SCALA } from './capelli.js'

/** Lo dice al disegno la uv, in cima al foglio dove la camicia non arriva: v = V_COLLO + metri dall'orlo × V_PASSO (serve all'impuntura); u oltre U_FIOCCO è il farfallino. */
export const V_COLLO = .982, V_PASSO = .3, U_FIOCCO = .5
const S = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const piu = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], meno = (a, b) => piu(a, b, -1), mis = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
const cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], lung = (a) => Math.hypot(...a), uni = (a) => { const l = lung(a) || 1; return a.map((x) => x / l) }
const CENTRO = [0, 1.36, -.026], tavola = (T) => (gradi) => { const a = Math.min(180, Math.abs(gradi)) / 30, i = Math.min(5, Math.floor(a)); return T[i] + (T[i + 1] - T[i]) * (a - i) }
const PIEGA_R = tavola([.0985, .0980, .0865, .0765, .0600, .0520, .0475]), PIEGA_Y = tavola([1.514, 1.521, 1.536, 1.550, 1.560, 1.564, 1.565]) // la gola, sette millimetri più larga: sta sul collo, non attorno

/** La camicia attorno al collo: i triangoli in alto, e dove un raggio dal centro ne esce. */
function camicia(B, z) {
  const [v0, n, i0, m] = z.liv[0], T = [], V = [], p = (k) => { const h = (v0 + k) * 11; return [B.i16[h] * SCALA, B.i16[h + 1] * SCALA, B.i16[h + 2] * SCALA] }
  for (let k = 0; k < n; k++) { const q = p(k); if (q[1] > 1.32 && Math.abs(q[0]) < .24) V.push([q, (v0 + k) * 22]) }
  for (let k = 0; k < m; k += 3) { const t = [0, 1, 2].map((a) => p(B.i[i0 + k + a])); if (t.every((q) => q[1] > 1.32 && Math.abs(q[0]) < .24)) T.push([t[0], meno(t[1], t[0]), meno(t[2], t[0])]) }
  return {
    raggio(d) { let r = -1; for (const [a, e, f] of T) { const h = cro(d, f), det = pun(e, h); if (Math.abs(det) < 1e-12) continue; const s = meno(CENTRO, a), u = pun(s, h) / det; if (u < -1e-4 || u > 1.0001) continue; const q = cro(s, e), v = pun(d, q) / det; if (v < -1e-4 || u + v > 1.0001) continue; r = Math.max(r, pun(f, q) / det) } return r },
    ossa(q) { // la media dei punti di camicia lì attorno, non il più vicino: a braccio alzato la vela si alza intera e non si accartoccia
      const M = new Map(); for (const [p, o] of V) { const d = ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2) / .00050; if (d > 9) continue; const w = Math.exp(-d); for (let a = 0; a < 4; a++) { const c = B.u8[o + 18 + a]; if (c) M.set(B.u8[o + 14 + a], (M.get(B.u8[o + 14 + a]) ?? 0) + w * c) } }
      const L = [...M].sort((a, b) => b[1] - a[1]).slice(0, 4); while (L.length < 4) L.push([0, 0]); const t = L.reduce((a, b) => a + b[1], 0) || 1, W = L.map(([, w]) => Math.round(w / t * 255)); W[0] += 255 - W.reduce((a, b) => a + b, 0); return [L.map(([o]) => o), W] }
  }
}
const verso = (gradi, alzo) => { const a = gradi * Math.PI / 180, e = alzo * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)] }
/** Una colonna: dove sta la piega, e la vela che da lì cade sulla camicia. g = gradi dal davanti. */
function colonna(C, g) {
  const a = Math.abs(g), s = Math.sign(g), punta = Math.max(0, 1 - a / 74), largo = .040 + .048 * punta ** 1.9 + .007 * S(55, 120, a) /* sulle spalle è più stretta: non arriva al braccio che si alza */, fino = s * (a + 15 * punta), quanti = 64
  const P = []; for (let i = 0; i <= quanti; i++) { const e = 72 - i * 1.05, k = Math.min(1, P.length / 24), d = verso(g + (fino - g) * k, e), r = C.raggio(d); if (r > 0) { if (!P.length) { let su = e + 1.05, giu = e; for (let q = 0; q < 6; q++) { const m = (su + giu) / 2; C.raggio(verso(g, m)) > 0 ? giu = m : su = m } const d0 = verso(g, giu); P.push(piu(CENTRO, d0, C.raggio(d0))) } P.push(piu(CENTRO, d, r)) } }
  const dir = [Math.sin(g * Math.PI / 180), 0, Math.cos(g * Math.PI / 180)], rb = Math.hypot(P[0][0], P[0][2] + .03), rn = Math.min(PIEGA_R(g) + .005, rb - .004), base = [dir[0] * rn, Math.max(PIEGA_Y(g) - .034, P[0][1] + .003), -.03 + dir[2] * rn] // dove il colletto è cucito: alla base del collo. Lo scollo del file ai lati è largo il doppio: fin lì arriva lo sprone
  const bordo = P[0], orlo = P[Math.min(3, P.length - 1)]; P.unshift(base, piu(mis(base, bordo, .5), [0, -1, 0], .1 * lung(meno(base, bordo))))
  const via = [P[0]]; let l = 0; for (let i = 1; i < P.length && l < largo; i++) { const q = lung(meno(P[i], P[i - 1])); if (l + q >= largo) { via.push(mis(P[i - 1], P[i], (largo - l) / q)); l = largo } else { l += q; via.push(P[i]) } }
  return { g, dir, base, mezzo: P[1], bordo, orlo, cima: [dir[0] * PIEGA_R(g), PIEGA_Y(g), -.03 + dir[2] * PIEGA_R(g)], via, largo: l }
}
const lungo = (via, t) => { const L = [0]; for (let i = 1; i < via.length; i++) L.push(L[i - 1] + lung(meno(via[i], via[i - 1]))); const x = t * L.at(-1); let i = 1; while (i < via.length - 1 && L[i] < x) i++; return mis(via[i - 1], via[i], (x - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])) }

function cuci(C, I, liv, fiocco) {
  const g = new Nastri(), mezzi = liv ? 10 : 19, righe = liv ? 3 : 6, Q = []
  for (let k = -mezzi; k <= mezzi; k++) if (k) Q.push(colonna(C, Math.sign(k) * (180 - 178 * ((mezzi - Math.abs(k)) / (mezzi - 1)) ** .82)))
  Q.sort((a, b) => a.g - b.g); const retro = colonna(C, 180), meta = Q.length / 2 // giro: dal davanti a sinistra, dietro la nuca, al davanti a destra
  const giro = [...Q.slice(meta).sort((a, b) => a.g - b.g).filter((q) => q.g < 179.5), retro, ...Q.slice(0, meta).sort((a, b) => a.g - b.g).filter((q) => q.g > -179.5)]
  for (let p = 0; p < 3; p++) { const V = giro.map((q) => q.via.at(-1)); giro.forEach((q, i) => { if (i > 1 && i < giro.length - 2) q.via[q.via.length - 1] = mis(V[i], mis(V[i - 1], V[i + 1], .5), .5) }) } // l'orlo della vela è un taglio di forbice, non segue le ondine dello scollo
  const metti = (p, os, u, dal, z) => { g.P.push(...p); g.N.push(0, 0, 0); g.T.push(0); g.U.push(z ? .7 + p[0] : .2 + .1 * u, V_COLLO + V_PASSO * (z ? .02 + p[1] * .01 : dal)); g.O.push(...os[0]); g.W.push(...os[1]); return g.P.length / 3 - 1 }
  const colCollo = ([o, w], q) => { const k = w.indexOf(Math.min(...w)), W = w.map((x) => Math.round(x * (1 - q))), O = [...o]; W[k] = 0; O[k] = I.Neck; W[k] = 255 - W.reduce((a, b) => a + b, 0); return [O, W] }
  const colonne = giro.map((q, i) => {
    const u = i / (giro.length - 1), os = C.ossa(q.bordo), oc = colCollo(os, .30), fuori = [], sotto = [], lato = Math.min(i, giro.length - 1 - i), dalFianco = lato * .012
    const su = (t) => { // la vela: dalla piega scavalca il bordo dello scollo e scende sulla stoffa
      const v = lungo(q.via, t), n = uni(piu(meno(v, CENTRO), [0, .10, 0])), arco = piu(piu(q.cima, q.dir, .006 + .016 * t), [0, 1, 0], -.030 * t * t), k = S(.05, .55, t); return mis(arco, piu(v, n, .0105 - .0035 * t), k) }
    const O = [metti(piu(piu(q.base, q.dir, -.007), [0, -1, 0], .010), os, u, .05, false), metti(mis(piu(q.base, q.dir, -.004), q.cima, .55), oc, u, .05, false), metti(piu(q.cima, q.dir, -.0012), oc, u, .05, false), metti(piu(piu(q.cima, q.dir, .003), [0, 1, 0], .0030), oc, u, .05, false)]
    for (let j = 0; j <= righe; j++) { const t = (j + .35) / (righe + .35), p = su(t), o = t > .3 ? C.ossa(p) : oc; fuori.push(metti(p, o, u, Math.min(q.largo * (1 - t), j ? dalFianco : .05), false)); if (j) { const n = uni(meno(p, CENTRO)); sotto.push(metti(piu(p, n, -.0034), o, u, .05, false)) } }
    return [...O, ...fuori, ...sotto.reverse()]
  })
  const quad = (a, b, c, d) => g.I.push(a, b, c, c, b, d), n = colonne[0].length
  for (let i = 0; i < colonne.length - 1; i++) for (let j = 0; j < n - 1; j++) quad(colonne[i][j], colonne[i][j + 1], colonne[i + 1][j], colonne[i + 1][j + 1])
  // lo sprone: la stoffa della camicia fra lo scollo e la base del collo; finisce sullo scollo, sotto la vela
  const sprone = giro.map((q) => { const os = C.ossa(q.bordo), sopra = (p, k) => piu(p, uni(piu(meno(p, CENTRO), [0, .10, 0])), k), v = (p, o) => { const i = metti(p, o, 0, .05, false); g.U[i * 2] = .05; return i }; return [v(piu(q.base, q.dir, -.003), colCollo(os, .30)), ...(liv ? [] : [v(sopra(q.mezzo, .001), colCollo(os, .12))]), v(sopra(q.orlo, .0012), os)] })
  for (let i = 0; i < sprone.length - 1; i++) for (let j = 0; j < sprone[0].length - 1; j++) quad(sprone[i][j], sprone[i][j + 1], sprone[i + 1][j], sprone[i + 1][j + 1])
  const primo = 4 + 1, chiudi = (c, giraLo) => { for (let j = 0; j < righe - 1; j++) { const a = c[primo + j], b = c[primo + j + 1], x = c[n - 1 - j], y = c[n - 2 - j]; giraLo ? quad(a, x, b, y) : quad(a, b, x, y) } }; chiudi(colonne[0], true); chiudi(colonne.at(-1), false)
  if (fiocco) { // due ali strozzate dal nodo, davanti alla chiusura
    const base = C.raggio(verso(0, 40)), dove = piu(piu(CENTRO, verso(0, 40), base), [0, .004, .0185]), os = C.ossa(dove), A = liv ? 5 : 9, giri = liv ? 6 : 10
    const tubo = (sez) => { const a = sez.map(([c, h, s]) => Array.from({ length: giri }, (_, i) => { const w = i / giri * Math.PI * 2; return metti([dove[0] + c[0], dove[1] + c[1] + Math.sin(w) * h, dove[2] + c[2] + Math.cos(w) * s], os, 0, .05, true) })); for (let k = 0; k < a.length - 1; k++) for (let i = 0; i < giri; i++) { const j = (i + 1) % giri; quad(a[k][i], a[k + 1][i], a[k][j], a[k + 1][j]) } for (const [r, v] of [[a[0], 1], [a.at(-1), 0]]) for (let i = 1; i < giri - 1; i++) v ? g.I.push(r[0], r[i], r[i + 1]) : g.I.push(r[0], r[i + 1], r[i]) }
    for (const s of [-1, 1]) { const sez = Array.from({ length: A }, (_, i) => { const t = i / (A - 1); return [[s * (.003 + .047 * t), 0, -.001 * t * t], .0062 + .0165 * S(0, .85, t), .0040 + .0042 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .05))] }); tubo(s < 0 ? sez.reverse() : sez) }
    tubo([-.0078, -.0066, .0066, .0078].map((x, i) => [[x, 0, .0022], i % 3 ? .0098 : .0080, i % 3 ? .0076 : .0056]))
  }
  for (let i = 0; i < g.I.length; i += 3) { const [a, b, c] = [0, 1, 2].map((e) => g.P.slice(g.I[i + e] * 3, g.I[i + e] * 3 + 3)), v = cro(meno(b, a), meno(c, a)); for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) g.N[g.I[i + e] * 3 + k] += v[k] }
  for (let k = 0; k < g.N.length; k += 3) { const v = uni(g.N.slice(k, k + 3)); for (let e = 0; e < 3; e++) g.N[k + e] = v[e] }
  return g.pezzo(2)
}
/** I due colletti, a tutti i livelli. B e z: il file della gente e la voce 'maglione'. */
export function colletti(B, z, I, niente) {
  const C = camicia(B, z), fai = (f) => [cuci(C, I, 0, f), cuci(C, I, 1, f), niente, niente]
  return { colletto: fai(false), collettoFiocco: fai(true) }
}
