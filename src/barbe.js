// Barbe, baffi, basette, sopracciglia e ciglia della gente: peli piantati sulla pelle vera. I nastri, il pettine e la pelle stanno in capelli.js, che monta queste voci dentro TAGLI.
// I due file si chiamano a vicenda: qui in cima niente deve usare capelli.js, solo dentro le funzioni.
import { curva, onda, peli, sullaPelle, MAGLIE } from './capelli.js'
import { FOLTO, pienezza, vestiViso } from './chiome.js'
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }

export const BARBE = ['ricrescita', 'barbacorta', 'barbapiena', 'barbalunga', 'pizzetto', 'baffoni', 'soli_baffi']
// ───────── Barbe e baffi: peli piantati sulla pelle vera, legati alla mascella (seguono la bocca che parla)
const MENTO = { tu: 1.553, maestro: 1.562 }
/** Dove cresce la barba: sotto la linea delle guance, fuori dalle labbra, fin sotto il mento. 0…1. alta: quanto sale sulle guance. */
function doveBarba(testa, alta = 0, orecchie = true) { const m = MENTO[testa]; return (p, n) => { const x = Math.abs(p[0]), y = p[1], z = p[2]; if (z < (y > 1.63 ? .012 : .0) || y < m - .006 || x > .086 || y > 1.619 && z < .031 && x > .064) return 0
  const linea = x < .027 ? 1.5985 : x < .046 ? mis(1.5985, 1.622 + alta, S(.027, .046, x)) : mis(1.622 + alta, orecchie ? 1.672 : 1.640, S(.046, .072, x)), fossa = x > .008 && x < .024 && y > 1.591 ? .55 : 1 // la mosca sotto il labbro, più rado ai lati
  return S(linea + .002, linea - .006, y) * fossa * S(.002, .036, z + .5 * Math.max(0, y - 1.60)) * S(m - .006, m + .003, y) } }
/** I baffi: fra il naso e il labbro, più bassi verso gli angoli. giu: quanto scendono oltre la bocca. */
const doveBaffi = (giu = 0, vicino = false) => Object.assign((p, n) => { const x = Math.abs(p[0]), y = p[1]; if (p[2] < .09 || x > .038) return 0; const alto = 1.6345 - .010 * S(.012, .036, x), basso = 1.6200 - .004 * S(.018, .036, x) - giu * S(.026, .034, x); if (vicino) return S(alto + .0012, alto - .0032, y) * S(basso - .0008, basso + .0016, y) * S(.0385, .031, x) * mis(.30, 1, S(.0004, .0040, x)); return y < alto && y > basso ? (x < .0014 ? .5 : 1) : 0 }, { baffi: true })
const versoBarba = (p, n, i) => { const x = p[0], k = S(.02, .06, Math.abs(x)); return [x * -1.2 * (1 - k) + .30 * (caso(i, 3) - .5) + .28 * onda(p[0] * 3, p[1] * 2, i % 7), -1, mis(.35, -.35 + .5 * S(1.60, 1.66, p[1]), k)] }
const TANTI = [1, .08, .018], LARGHI = [1, 3.8, 9]
function* barba(N, liv, testa, seme, dove, { quanti, lungo, largo = .0017, alza, molle = 0, curva = 0, passi = 5, storta = .7, verso = versoBarba, punta = .72 }) {
  if (liv > 2 || liv === 2 && typeof lungo !== 'function' || liv === 2 && dove.baffi) return // da lontano basta quella dipinta sulla pelle
  if (!liv && quanti > 1000) { quanti *= FOLTO.k; largo *= pienezza() }
  const n = Math.max(6, Math.round(quanti * TANTI[liv])); yield* peli(N, yield* sullaPelle(testa, n, dove, seme), { lungo: liv > 1 && typeof lungo === 'number' ? lungo * 1.2 : lungo, largo: largo * LARGHI[liv], passi: Math.max(2, Math.min(passi, [9, 4, 2, 2][liv])), alza, base: passi > 2 ? N.fine?.folta ? -.00032 : -.00075 : liv ? .0003 : -.00024, barba: true, baffi: !!dove.baffi, molle, curva, storta: liv < 2 ? storta : 0, verso, punta })
}
/** Da vicino barba e baffi non sono nastri: le regole di prima fanno da guida, i fili li mette vestiViso. raccolta: linea a cui i baffi si stringono. */
function* barbaVera(N, testa, seme, dove, regole, { guide, fili, stretta = .45, mosso = .0011, largo = .00026, passi = 5, corto, raccogli }) {
  const G = [], finto = { fine: N.fine, ciocca: (pt, no, w, o) => { if (raccogli) for (let k = 1; k < pt.length; k++) raccogli(pt[k], k / (pt.length - 1)); G.push({ pt, molle: o.molle }) } }
  yield* peli(finto, yield* sullaPelle(testa, guide, dove, seme), { base: 0, barba: true, baffi: !!dove.baffi, storta: 0, punta: .7, verso: versoBarba, ...regole })
  const resta = N.fine; N.fine = null; yield* vestiViso(N, G, yield* sullaPelle(testa, fili, dove, seme + 13), { stretta, mosso, largo, passi, corto }); N.fine = resta
}
const versoBaffi = (su) => (p, n, i) => { const s = Math.sign(p[0]) || 1, x = Math.abs(p[0]); return [s * mis(.16, 1, S(0, .017, x)) + .16 * (caso(i, 3) - .5), -mis(1, .42, S(.003, .026, x)) + su * .25, -.1] }
const lineaBaffi = (su, forza) => (q, t) => { const x = Math.abs(q[0]), y = su ? 1.6225 - .0085 * S(.008, .034, x) + 9 * Math.max(0, x - .034) ** 2 * su * 1.5 : 1.6240 - .0105 * S(.008, .034, x) - .32 * Math.max(0, x - .030); q[1] += (y - q[1]) * forza * S(.15, 1, t) * S(.006, .022, x) }
const baffi = (N, liv, testa, seme, o = {}) => liv ? baffiLontani(N, liv, testa, seme, o) : barbaVera(N, testa, seme + 3, doveBaffi(o.giu, true), { lungo: (p) => (o.lungo ?? .013) * mis(.72, 1.25, S(.004, .026, Math.abs(p[0]))), alza: o.folti ?? .0035, molle: (o.lungo ?? .013) > .012 ? 3 : 0, passi: 7, curva: -(o.su ?? 0), verso: versoBaffi(o.su ?? 0) }, { guide: o.su ? 130 : 170, fili: o.su ? 2300 : 2100, stretta: o.su ? .28 : .42, mosso: .0006, largo: .00017, passi: 5, corto: .6, raccogli: lineaBaffi(o.su ?? 0, o.su ? .80 : .55) })
const baffiLontani = (N, liv, testa, seme, { lungo = .013, quanti = 420, giu = 0, su = 0, folti = .0035, largo = .0013 } = {}) => barba(N, liv, testa, seme + 3, doveBaffi(giu), { quanti, largo, molle: lungo > .012 ? 3 : 0, lungo: (p) => lungo * mis(.72, 1.15, S(.004, .026, Math.abs(p[0]))), alza: folti, passi: su ? 7 : 5, storta: .35, curva: -su, punta: .8, verso: (p, n, i) => { const s = Math.sign(p[0]) || 1, x = Math.abs(p[0]); return [s * mis(liv ? .55 : .10, 1, S(0, .021, x)) + .2 * (caso(i, 3) - .5), -mis(1, .55, S(.004, .03, x)) + su * .25, -.1] } })
/** Le voci da mettere in TAGLI: n(N, liv, cranio, seme, testa). */
export function tagliBarba() { return {
  /** Ricrescita di qualche giorno: peletti cortissimi, il grosso lo fa la pelle dipinta. */
  *ricrescita(N, liv, c, seme, testa) { if (liv > 1) return; yield* barba(N, liv, testa, seme, doveBarba(testa), { quanti: liv ? 1500 : 5600, lungo: .0030, largo: liv ? .00034 : .000085, alza: .0011, passi: 2 }); yield* barba(N, liv, testa, seme, doveBaffi(), { quanti: liv ? 260 : 1100, lungo: .0032, largo: liv ? .00034 : .000085, alza: .0011, passi: 2 }) },
  /** Corta e curata. */
  *barbacorta(N, liv, c, seme, testa) { yield* barba(N, liv, testa, seme, doveBarba(testa), { quanti: liv ? 4200 : 15000, lungo: .0084, largo: liv ? .00062 : .00013, alza: .0036, passi: liv ? 3 : 2, punta: .6 }); yield* baffi(N, liv, testa, seme, { lungo: .0100, folti: .0026, largo: liv ? .0009 : .00015, quanti: liv ? 420 : 2600 }) },
  /** Piena: due o tre centimetri, più lunga sul mento. */
  *barbapiena(N, liv, c, seme, testa) { const lungo = (p) => mis(.026, .012, S(1.575, 1.65, p[1])), alza = (p) => mis(.0110, .0036, S(1.575, 1.65, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, doveBarba(testa, .004), { quanti: 3200, lungo, largo: .0011, alza, molle: 2, passi: 4 }); else yield* barbaVera(N, testa, seme, doveBarba(testa, .005), { lungo, alza, molle: 2, passi: 4 }, { guide: 620, fili: 6200, stretta: .55, mosso: .0010, largo: .00026, passi: 4 })
    yield* baffi(N, liv, testa, seme, { lungo: .014, folti: .0042, giu: .006 }) },
  /** Da montanaro: scende sul petto e si muove col vento. */
  *barbalunga(N, liv, c, seme, testa) {
    const m = MENTO[testa]
    // Sfumare sui due lati della mandibola. Una soglia secca su z
    // accorciava di colpo i peli vicini, a volte di oltre tre centimetri.
    const lunghezza = ([x,y,z]) => {
      const sotto = mis(.082, .026, S(m+.006, 1.63, y))
      if (liv) return (y > m-.012 && z < .05) || y > 1.625 ? .017 : sotto * mis(.62,1,S(.05,.012, Math.abs(x)))
      return mis(.017, sotto * mis(.62,1,S(.061,.012, Math.abs(x))), S(.018,.069,z)*S(1.635,1.614,y))
    }
    const alza = p => mis(.020, .005, S(m, 1.64, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, doveBarba(testa, .006), { quanti: 2000, lungo: lunghezza, largo: .0024, alza, molle: 6, curva: .8, passi: 7, storta: 1.10 })
    else { // sotto uno strato corto e fitto che copre la pelle, sopra i fili lunghi raccolti in ciocche
      yield* barbaVera(N, testa, seme + 29, doveBarba(testa, .008), { lungo: p => mis(.024, .010, S(m, 1.63, p[1])), alza: p => mis(.010, .0034, S(m, 1.63, p[1])), molle: 3, passi: 4 }, { guide: 420, fili: 5200, stretta: .75, largo: .00036, passi: 3 })
      yield* barbaVera(N, testa, seme, doveBarba(testa, .006), { lungo: lunghezza, alza, molle: 6, curva: .8, passi: 7 }, { guide: 360, fili: 4200, stretta: .34, mosso: .0024, largo: .00034, passi: 6, corto: .5 })
    }
    yield* baffi(N, liv, testa, seme, { lungo: .021, folti: .006, giu: .008, largo: .0016 }) },
  /** Pizzetto coi baffi: mento e giro della bocca. */
  *pizzetto(N, liv, c, seme, testa) { const d = doveBarba(testa), dove = (p, n) => (Math.abs(p[0]) < .031 && p[2] > .096 ? d(p, n) * S(.031, .025, Math.abs(p[0])) : 0), lungo = (p) => mis(.026, .010, S(1.565, 1.60, p[1]))
    if (liv) yield* barba(N, liv, testa, seme, dove, { quanti: 900, lungo, largo: .0013, alza: .0050, molle: 2, passi: 5 }); else yield* barbaVera(N, testa, seme, dove, { lungo, alza: .0050, molle: 2, passi: 5 }, { guide: 170, fili: 2600, stretta: .42, mosso: .0009, largo: .00021, passi: 5 })
    yield* baffi(N, liv, testa, seme, { lungo: .012, folti: .003, giu: .012 }) },
  /** Baffoni a manubrio, con le punte in su. */
  *baffoni(N, liv, c, seme, testa) { yield* baffi(N, liv, testa, seme, { lungo: .030, quanti: liv ? 620 : 2600, folti: .0062, largo: liv ? .0016 : .00022, su: .9 }) },
  /** Baffi semplici, folti. */
  *soli_baffi(N, liv, c, seme, testa) { yield* baffi(N, liv, testa, seme, { lungo: .015, quanti: liv ? 560 : 3000, folti: .0040, largo: liv ? .0013 : .00017 }) },
  /** Le sopracciglia: peli veri sopra quelle dipinte. Seme pari = da uomo, folte e basse; dispari = sottili e arcuate. Nel posto dei capelli, tinta 4. */
  *sopracciglia(N, liv, c, seme, testa) {
    if (liv) return; const d = seme % 2, arco = (x) => d ? 1.6965 + .0062 * Math.sin(lim((x - .012) / .043, 0, 1) * 2.35) - .0022 * S(.040, .060, x) : 1.6952 + .0056 * Math.sin(lim((x - .010) / .048, 0, 1) * 2.3) - .004 * S(.044, .062, x), alto = (x) => (d ? .0031 : .0040) * (1 - .72 * S(.028, .060, x))
    const radici = yield* sullaPelle(testa, d ? 980 : 1050, (p, n) => {
      const x = Math.abs(p[0])
      return n[2] > .1 && p[2] > .05 && x > (d ? .013 : .010) && x < .058 && Math.abs(p[1] - arco(x)) < alto(x) ? 1 : 0
    }, seme)
    // I due bordi dell'arcata convergono nella parte folta. All'esterno
    // il pelo decade seguendo il profilo e si accorcia verso la tempia.
    yield* peli(N, radici, {
      lungo: p => (d ? .0058 : .0078) * (1 - .25 * S(.042, .058, Math.abs(p[0]))),
      largo: d ? .000105 : .000125, passi: 3, alza: .00113, base: -.00023,
      tinta: 4, storta: .52, curva: .32, punta: .85,
      verso(p, n, i) {
        const x = Math.abs(p[0]), k = S(.010, .026, x)
        const bordo = (p[1] - arco(x)) / alto(x)
        const inclinazione = mis(1, d ? .20 : .26, k) - .55 * S(.036, .056, x)
        const varia = .23 * (caso(i, 43) - .5) - .36 * bordo
        return [Math.sign(p[0]) * mis(.22, 1, k), inclinazione + varia + .17, 0]
      }
    })
    if (d) ciglia(N, testa)
  },
} }
/** Le ciglia di sopra: peli curvi piantati sul bordo della palpebra, legati al suo osso (sbattono con lei). Più lunghe verso l'angolo esterno. */
function ciglia(N, testa) {
  const M = MAGLIE[testa]; if (!M) return; const bordo = [[.0212, 1.6850, .1090], [.0241, 1.6872, .1104], [.0281, 1.6889, .1110], [.0341, 1.6901, .1113], [.0384, 1.6895, .1109], [.0425, 1.6884, .1102], [.0464, 1.6858, .1076]]
  for (const s of [1, -1]) { const vicini = M.V.filter((v) => v.p[0] * s > .018 && v.p[0] * s < .050 && Math.abs(v.p[1] - 1.688) < .008 && v.p[2] > .104 && !v.fermo)
    for (let i = 0; i < 62; i++) { const t = (i + .6 * caso(i, 71)) / 62, b = curva(bordo, t), p = [b[0] * s, b[1], b[2]]; let q = null, m = 1; for (const v of vicini) { const e = Math.hypot(v.p[0] - p[0], v.p[1] - p[1], v.p[2] - p[2]); if (e < m) { m = e; q = v } } if (!q) return
      const L = mis(.0045, .0088, S(.05, .8, t)) * (.8 + .35 * caso(i, 72)), ap = mis(-.35, .85, t) + .25 * (caso(i, 73) - .5), pt = [], no = []; for (let k = 0; k < 4; k++) { const u = k / 3; pt.push([p[0] + s * ap * L * .55 * u, p[1] + L * (-.10 * u + .62 * u * u), p[2] + L * (.86 * u - .22 * u * u)]); no.push([0, .8, -.6]) }
      N.ciocca(pt, no, (u) => .00017 * (1 - .8 * u), { tinta: 4, seme: i % 32, ossa: () => [q.o, q.w] }) } }
}
