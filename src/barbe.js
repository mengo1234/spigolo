// Barbe, baffi, basette, sopracciglia e ciglia della gente: peli piantati sulla pelle vera delle due teste comuni. Dove crescono, quanto sono lunghi e da che parte vanno lo dice barbe-forme.js, lo stesso per le teste nuove; qui diventano i nastri di capelli.js, che monta queste voci dentro TAGLI.
// I due file si chiamano a vicenda: qui in cima niente deve usare capelli.js, solo dentro le funzioni.
import { curva, MAGLIE } from './capelli.js'
import { FOLTO } from './chiome.js'
import { legame } from './pettine.js'
import { MODELLI, Pelle, SEGNI, seminaBarba, seminaCigli } from './barbe-forme.js'
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }

export const BARBE = Object.keys(MODELLI)
/** La pelle scurita sotto (persone-corpo.js, tipo 8): [barba, baffi]. Chi non c'è è rasato. */
export const RASATURA = { ricrescita: [.34, .34], barbacorta: [.40, .46], barbaincolta: [.32, .40], barbapiena: [.52, .55], barbalunga: [.60, .62], montanara: [.62, .62], pizzo: [.12, .08], pizzetto: [.12, .72], basettoni: [.14, .08], soli_baffi: [.07, .62], baffoni: [.07, .60], baffetti: [.05, .30] }
/** Che barba porta un uomo. b: un numero 0..1; maturo: chi ha passato i sessanta o vive in quota. Su tre uomini uno ha la barba, su dieci uno i baffi; gli altri sono rasati, qualcuno da due giorni. */
const QUOTE = { giovane: { barbacorta: .11, barbaincolta: .07, barbapiena: .055, pizzetto: .035, pizzo: .02, barbalunga: .012, montanara: .012, basettoni: .016, soli_baffi: .050, baffoni: .004, baffetti: .041, ricrescita: .23 }, maturo: { montanara: .09, barbapiena: .13, barbalunga: .045, barbacorta: .06, barbaincolta: .03, pizzetto: .025, basettoni: .02, soli_baffi: .088, baffoni: .016, baffetti: .036, ricrescita: .16 } }
export function scegliBarba(b, maturo) { let a = 0; const Q = QUOTE[maturo ? 'maturo' : 'giovane']; for (const n in Q) if (b < (a += Q[n])) return n; return null }

const PELLI = {}
/** La pelle di una delle due teste, pronta per piantarci i peli: si prepara una volta. */
function pelleDi(testa) { const M = MAGLIE[testa]; if (!M) return null; const g = PELLI[testa]; if (g?.M === M) return g.p; const n = M.V.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3); M.V.forEach((v, i) => { P.set(v.p, i * 3); N.set(v.n, i * 3) }); const p = new Pelle(P, N, M.T, SEGNI[testa], (i) => !M.V[i].fermo); PELLI[testa] = { M, p }; return p }
const ossaDi = (testa, o) => { const V = MAGLIE[testa].V, l = legame(V[o.tri[0]], V[o.tri[1]], V[o.tri[2]], o.bar[1], o.bar[2]); return () => l }
/** Per livello: quanti peli tenere, quante volte più larghi, quanti nodi. Da vicino uno per uno, più in là a ciuffi di dodici. */
const LIVELLI = [[.72, 1.12, 5], [.058, 11, 3]] // più in là solo la pelle scurita: i pochi nastri rimasti sembravano schegge
function* barba(N, liv, testa, seme, nome) {
  if (liv > 1 || liv && nome === 'ricrescita') return
  const pelle = pelleDi(testa); if (!pelle) return; const [q, lar, nodi] = LIVELLI[liv], M = MODELLI[nome], lunga = M.lungo.mento > 34, tri = lunga ? 8 : 6, k = liv ? 1 : FOLTO.k < .35 ? .5 : 1 /* solo la qualità più bassa dirada: una barba rada si vede subito */, B = yield* seminaBarba(pelle, nome, { seme, quanti: Math.min(q * k, (liv === 0 ? 26400 / tri : liv === 1 ? 300 : 1e9) / M.peli), guide: liv ? 90 : 0, baffi: M.lungo.mento > 3 && M.lungo.baffo ? 1.7 : 1 }), w0 = lar * (k < 1 ? 1.35 : 1), resta = N.fine, fascio = liv || M.lungo.mento < 3 && M.lungo.baffo < 3 ? 1 : M.lungo.mento > 20 ? 4.4 : M.lungo.mento > 12 ? 3 : M.lungo.mento > 3 ? 3.6 : 1.7 /* un pelo solo, a un metro, è più sottile di un pixel e diventa puntinato: qui ogni nastro è un ciuffetto, e i peli dentro li disegna il materiale */; N.fine = null; let fatti = 0
  for (const [i, o] of B.entries()) { if (++fatti % 150 === 0) yield; if (liv && o.matto) continue
    const nn = liv || lunga ? nodi : Math.min(nodi, 4); let pt = o.p; if (pt.length > nn) pt = Array.from({ length: nn }, (_, j) => o.p[Math.round(j / (nn - 1) * (o.p.length - 1))])
    const w = o.largo * w0 * (o.matto ? 1 : fascio * (o.baffo && M.lungo.mento > 3 ? 1.35 : 1)), g = caso(i, 9); N.ciocca(pt, pt.map(() => o.n), (t) => w * mis(.72, 1, S(0, .22, t)) * (1 - (liv ? .5 : 1 - .14 / fascio) * t * t), { tinta: caso(i, 34) < o.grigio * .42 ? 4 : g < .2 ? 3 : g > .74 ? 2 : 0, seme: caso(i, 36) * 31.9, molle: o.L > .012 ? Math.min(11, Math.max(1, Math.round(o.L * (o.baffo ? 60 : 115)))) : 0, storta: liv ? 0 : (caso(i, 37) - .5) * 1.1, ossa: ossaDi(testa, o), tonda: .5 }) }
  N.fine = resta
}
/** Sopracciglia: seme pari da uomo, dispari da donna; tre arcate per uno. alto: mezza altezza; su: quanto è più in alto l'arco. */
const CIGLIA = { 0: { alto: .0040, lunghe: 7.8, folte: 1.05, disordine: .3 }, 2: { alto: .0047, lunghe: 9.6, folte: 1.4, disordine: .7, su: -.0004 }, 4: { alto: .0034, lunghe: 6.8, folte: .8, disordine: .15 }, 1: { alto: .0031, lunghe: 5.8, folte: 1, disordine: .1 }, 3: { alto: .0036, lunghe: 6.4, folte: 1.15, disordine: .25 }, 5: { alto: .0026, lunghe: 5.4, folte: .85, disordine: .05, su: .0005 },
  7: { alto: .0045, lunghe: 8.2, folte: 1.7, grossi: 1.55, disordine: .35, arco: .0040, coda: .0012 }, 9: { alto: .0042, lunghe: 7.4, folte: 1.6, grossi: 1.5, disordine: .2, arco: .0060 }, 11: { alto: .0036, lunghe: 6.8, folte: 1.35, grossi: 1.35, disordine: .3, arco: .0047, coda: .0032 }, 13: { alto: .0030, lunghe: 5.9, folte: 1.15, grossi: 1.2, disordine: .12, arco: .0067, su: .0004 } } // donne con la testa vera: folte e dritte, folte ad arco, morbide, sottili e alte
/** Le voci da mettere in TAGLI: n(N, liv, cranio, seme, testa). */
export function tagliBarba() {
  const T = Object.fromEntries(BARBE.map((n) => [n, function* (N, liv, c, seme, testa) { yield* barba(N, liv, testa, seme, n) }]))
  /** Peli veri sopra le sopracciglia dipinte. Nel posto dei capelli, tinta 4. */
  T.sopracciglia = function* (N, liv, c, seme, testa) {
    if (liv) return; const pelle = pelleDi(testa); if (!pelle) return; const d = seme % 2, C = CIGLIA[seme] ?? CIGLIA[seme % 6], su = C.su ?? 0, arco = (x) => [su + (d ? 1.6965 + (C.arco ?? .0062) * Math.sin(lim((x - .012) / .043, 0, 1) * 2.35) - (C.coda ?? .0022) * S(.040, .060, x) : 1.6952 + .0056 * Math.sin(lim((x - .010) / .048, 0, 1) * 2.3) - .004 * S(.044, .062, x)), C.alto * (1 - .72 * S(.028, .060, x))]
    const B = yield* seminaCigli(pelle, arco, [d ? .013 : .010, .058], { seme, quanti: d ? 720 : 860, folte: C.folte, lunghe: C.lunghe, disordine: C.disordine })
    for (const [i, o] of B.entries()) N.ciocca(o.p, o.p.map(() => o.n), (t) => o.largo * 1.15 * (C.grossi ?? 1) * mis(.7, 1, S(0, .25, t)) * (1 - .85 * t * t), { tinta: 4, seme: caso(i, 36) * 7.9, storta: (caso(i, 37) - .5) * .52, ossa: ossaDi(testa, o) })
    if (d) ciglia(N, testa)
  }
  return T
}
/** Le ciglia di sopra: peli curvi piantati sul bordo della palpebra, legati al suo osso (sbattono con lei). Più lunghe verso l'angolo esterno. */
function ciglia(N, testa) {
  const M = MAGLIE[testa]; if (!M) return; const bordo = [[.0212, 1.6850, .1090], [.0241, 1.6872, .1104], [.0281, 1.6889, .1110], [.0341, 1.6901, .1113], [.0384, 1.6895, .1109], [.0425, 1.6884, .1102], [.0464, 1.6858, .1076]]
  for (const s of [1, -1]) { const vicini = M.V.filter((v) => v.p[0] * s > .018 && v.p[0] * s < .050 && Math.abs(v.p[1] - 1.688) < .008 && v.p[2] > .104 && !v.fermo)
    for (let i = 0; i < 62; i++) { const t = (i + .6 * caso(i, 71)) / 62, b = curva(bordo, t), p = [b[0] * s, b[1], b[2]]; let q = null, m = 1; for (const v of vicini) { const e = Math.hypot(v.p[0] - p[0], v.p[1] - p[1], v.p[2] - p[2]); if (e < m) { m = e; q = v } } if (!q) return
      const L = mis(.0045, .0088, S(.05, .8, t)) * (.8 + .35 * caso(i, 72)), ap = mis(-.35, .85, t) + .25 * (caso(i, 73) - .5), pt = [], no = []; for (let k = 0; k < 4; k++) { const u = k / 3; pt.push([p[0] + s * ap * L * .55 * u, p[1] + L * (-.10 * u + .62 * u * u), p[2] + L * (.86 * u - .22 * u * u)]); no.push([0, .8, -.6]) }
      N.ciocca(pt, no, (u) => .00017 * (1 - .8 * u), { tinta: 4, seme: i % 32, ossa: () => [q.o, q.w] }) } }
}
