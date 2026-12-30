// I capelli attorno all'orecchio, da vicino: basetta, arco sopra il padiglione e bordo dietro, piantati sulla pelle vera.
// Il cranio liscio su cui si pettinano i tagli lì non arriva e restava la tinta dipinta. Corti: scendono e sfumano. Raccolti: passano sopra l'orecchio e vanno verso l'elastico.
import { attaccatura, lineaDi } from './capelli.js'
import { CORTI } from './tagli-corti.js'
import { FOLTO, pienezza } from './chiome.js'
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 83.3 + j * 191.7 + 23.9) * 43758.5453; return v - Math.floor(v) }
const gradi = (p) => Math.abs(Math.atan2(p[0], p[2] - .008)) * 180 / Math.PI
const TIRATI = { coda: () => [0, 1.716, -.100], raccolti: () => [0, 1.672, -.092], trecce: (s) => [s * .078, 1.648, -.034], codabassa: () => [0, 1.655, -.090], treccia: () => [0, 1.655, -.090] }
export const VESTE_ORECCHIO = [...Object.keys(CORTI), 'corona', 'cortiCoperti', 'ricci', 'basette', 'sottoCasco', ...Object.keys(TIRATI)]

/** Chi va indietro scavalca il padiglione: sotto questa linea c'è l'orecchio. */
const CIMA = { tu: 1.6915, maestro: 1.7005 }, LARGA = { tu: .0885, maestro: .0838 }
function scavalca(q, t, testa, i) { const z = q[2], pav = mis(1.655, CIMA[testa], S(.040, .022, z) * S(-.030, -.010, z)), su = pav - q[1]; if (su <= 0 || t < .01 || z > .040 || z < -.030) return; q[1] = pav + .0035 * caso(i, 8) * t; const x = LARGA[testa] + .0012 + .0022 * caso(i, 9), w = S(0, .010, su); q[0] = Math.sign(q[0]) * mis(Math.abs(q[0]), Math.max(Math.abs(q[0]), x), w) }

/** Il punto è nel padiglione, sotto il suo bordo alto. */
const entra = (q, testa) => { const M = testa === 'maestro', a = Math.abs(q[0]); return q[1] < CIMA[testa] - .003 && a > (M ? .0785 : .0835) && a < .100 && ((q[1] - (M ? 1.683 : 1.670)) / .024) ** 2 + ((q[2] - (M ? .008 : 0)) / .018) ** 2 < 1 }

export function* attornoOrecchio(N, nome, testa, seme, sullaPelle, peli) {
  const T = TIRATI[nome], st = lineaDi(nome), tetto = nome === 'sottoCasco' ? 1.690 : nome === 'corona' ? 1.728 : 1.738
  const d = (p) => p[1] - attaccatura(gradi(p), st)
  // quanto è fitto: pieno un centimetro dentro la linea, rado sul bordo; i raccolti hanno anche la peluria della fronte
  const dove = (p, n) => { const a = gradi(p), q = d(p); if (q < -.003 || p[1] > tetto || p[1] < 1.60 || Math.abs(p[0]) > .0905 || nome === 'sottoCasco' && Math.abs(p[0]) < .058 || n[0] * p[0] < -.0001 || T && p[2] > .012 && p[1] < 1.699 /* la basetta la fa la peluria di filamenti.js: da qui i fili si staccavano a trattini */) return 0; if (a < 47) return T && q < .013 ? .8 * S(-.003, .004, q) : 0; if (a > 128) return 0; return S(-.0035, .0045, q) * S(tetto, tetto - .012, p[1]) * S(128, 116, a) * (T && p[2] < -.02 ? .5 : 1) }
  const radici = yield* sullaPelle(testa, Math.round(2500 * FOLTO.k), dove, seme + 5), dentro = (p) => S(-.002, .010, d(p))
  const giu = (p, n, i) => [Math.sign(p[0]) * .10, -1, mis(-.55, -.12, S(.018, .034, p[2])) + .42 * (caso(i, 2) - .5) + .18 * Math.sin(p[2] * 160 + p[1] * 90 + seme)]
  const via = T && ((p, n, i) => { const t = T(Math.sign(p[0])), l = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]) || 1, sopra = S(-.012, .006, p[2]) * S(1.722, 1.700, p[1]) * S(.05, .066, Math.abs(p[0])), v = [0, 1, 2].map((k) => (t[k] - p[k]) / l); return [mis(v[0], 0, sopra), mis(v[1] + .10, mis(.10, .85, S(.018, .036, p[2]) * S(1.705, 1.680, p[1])), sopra) + .14 * (caso(i, 2) - .5), mis(v[2], -1, sopra)] })
  let conta = 0; const M = T ? { ciocca: (pt, no, w, o) => { const i = conta++; for (let k = 1; k < pt.length; k++) scavalca(pt[k], k / (pt.length - 1), testa, i); if (!pt.some((q) => entra(q, testa))) N.ciocca(pt, no, w, o) } } : { fine: N.fine, ciocca: (pt, no, w, o) => { if (!pt.some((q) => entra(q, testa))) N.ciocca(pt, no, w, o) } } // i corti che finirebbero dentro il padiglione non nascono
  yield* peli(M, radici, T
    ? { lungo: (p, i) => mis(.013, .030, dentro(p)) * (.8 + .4 * caso(i, 4)), largo: .00060 * pienezza(), passi: 5, alza: (p, i) => mis(.0012, .0034, dentro(p)) * (.5 + caso(i, 5)), base: -.0004, curva: .34, punta: .85, storta: .5, molle: 0, verso: via }
    : { lungo: (p, i) => mis(.006, nome === 'ricci' ? .017 : .021, dentro(p) * S(1.655, 1.715, p[1])) * (.75 + .5 * caso(i, 4)), largo: .00052 * pienezza(), passi: 4, alza: (p, i) => mis(.0010, .0046, dentro(p) * S(1.66, 1.725, p[1])) * (.5 + caso(i, 5)), base: -.0004, curva: .15, punta: .88, storta: .7, molle: 0, verso: giu })
}
