// Chi scende con te ti aspetta: ogni compagno delle missioni, con chi scia a 0, 10, 17, 40 e 75 km/h, chi cade, chi si ferma e riparte.
// node prove/compagni.mjs (niente server, qualche secondo)
import { montagna, partita } from './montagna.mjs'
import { Copione } from '../src/copione.js'
import { posto } from '../src/comparse.js'
import { Vivo } from '../src/vivo.js'
import { MISSIONI } from '../src/trama.js'
import { Progressi } from '../src/progressi.js'
const M = montagna(), DT = 1 / 60, righe = [], prova = (n, ok, nota = '') => { righe.push(ok); console.log(ok ? '✓' : '✗ NO', n, nota) }
/** `v(t)`: la velocità di chi gioca, in km/h; `giu(t)`: è a terra. Chi gioca va dritto sulla via, un po' di lato. */
function scendi(id, tipo, v, { giu = () => false, sec = 60, lato = () => 1, salta = 0 } = {}) {
  const io = { monete: 0, record: {} }; new Progressi(io); const n = MISSIONI.findIndex((m) => m.id === id); io.trama = { fatte: Object.fromEntries(MISSIONI.slice(0, n).map((m) => [m.id, 3])), scelte: { milo: 0, nastro: 1, registro: 0 }, fini: { oro: 1 }, fine: 'oro' }
  const S = partita(M), H = new Copione({ io, vie: M.vie, quota: M.quota, mondo: M.mondo, rifugi: M.rifugi, filo: new Vivo(), caso: () => 0.4 }), d = S.d, dette = []; H.incontri.passo = () => {}; let t = 0; H.radio = (chi, testo) => dette.push([t, chi, testo])
  const g = H.storia.datori.find((q) => q.M.id === id), i = g.M.tappe.findIndex((q) => q.tipo === tipo) + salta; S.giro.vai(g.x, g.z, 0); d.v = 0; H.passo(S, DT)
  H.storia.ora = null; H.storia.T.ora = { id, tappa: i, s: 300, arrivo: null }; H.storia.parte(g, i); const T = H.storia.ora.t, R = { max: 0, fine: null, giri: 0, scatto: 0, dietro: 0, T, dette, t: 0, zitto: 0, indietro: 0, visto: 0, conta: 0 }; let s = T.da, x0 = null, vv = 0
  for (; t < sec; t += DT) {
    const a = giu(t) ? 0 : v(t) / 3.6; vv += Math.max(-6 * DT, Math.min(3 * DT, a - vv)); if (giu(t)) vv = 0; s = Math.min(s + vv * DT, T.via.lunga - 1); const P = posto(T.via, s, lato(s)); Object.assign(d, { x: P.x, z: P.z, v: vv, rotta: Math.atan2(P.tx, -P.tz), caduta: giu(t) ? { t: 0 } : null, aria: 0 }); if (d.eventi) d.eventi.length = 0
    H.passo(S, DT); const O = H.storia.ora; if (O?.t !== T || H.dialogo) { R.fine = O?.t !== T || H.dialogo ? (T.arrivato() ? 'fatta' : 'persa') : null; break }
    const C = T.C; if (!C) break; const r = Math.hypot(C.x - d.x, C.z - d.z); if (t > 6) { const e = P.x - P.tx * 5.4, o = P.z - P.tz * 5.4, q = Math.atan2(C.x - e, -(C.z - o)) - d.rotta; R.conta++; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.262) R.visto++ /* 15°: mezzo schermo di un telefono in piedi, con la camera 5,4 m dietro */; R.max = Math.max(R.max, r); R.dietro = Math.min(R.dietro, C.s - s) }
    if (x0) R.scatto = Math.max(R.scatto, Math.hypot(C.x - x0[0], C.z - x0[1])); x0 = [C.x, C.z]; R.r = r; R.v = C.v; R.C = C; R.t = t; R.dubbio = T.dubbio; R.s = s; for (const q of dette) if (q[0] === t && q[1] === C.chi.id) R.zitto = Math.max(R.zitto, r)
  }
  return R
}
const n = (x) => +x.toFixed(1), nota = (R) => JSON.stringify({ lontano: n(R.max), ora: n(R.r), v: n(R.v), dubbio: R.dubbio === undefined ? undefined : +R.dubbio.toFixed(2), passo: +R.scatto.toFixed(2), fine: R.fine })
for (const [id, tipo, chi] of [['fianco', 'fianco', 'Kassian'], [MISSIONI.find((m) => m.tappe.some((t) => t.tipo === 'scorta')).id, 'scorta', 'Fumagalli']]) {
  for (const kmh of [10, 17, 34]) { const R = scendi(id, tipo, () => kmh); prova(`${chi} con chi va a ${kmh} km/h: resta vicino`, R.max < 14 && R.fine !== 'persa' && R.scatto < 0.5, nota(R)) }
  const F = scendi(id, tipo, () => 0, { sec: 14 }); prova(`${chi} con chi non parte: aspetta lì`, F.max < 14 && F.v < 0.2, nota(F))
  const G = scendi(id, tipo, () => 20, { giu: (t) => t > 9 && t < 16, sec: 15.5 }); prova(`${chi} quando cadi: si ferma e ti guarda`, G.r < 14 && G.v < 0.2 && G.C.guarda === 'tu' && !(G.dubbio > 0.1), nota(G))
  const L = scendi(id, tipo, (t) => (t > 8 && t < 14 ? 0 : 20), { sec: 26 }); prova(`${chi} quando ti fermi e riparti: riparte con te`, L.max < 14 && L.v > 3 && L.fine !== 'persa', nota(L))
  const K = scendi(id, tipo, () => 24, { lato: (s) => 7 * Math.sin(s / 22), sec: 40 }); prova(`${chi} con chi fa curve larghe: gli sta accanto senza venirgli addosso`, K.max < 16 && K.fine !== 'persa', nota(K))
}
{ const R = scendi('fianco', 'fianco', () => 40); prova('Kassian a 40 km/h: resta entro 25 metri mentre parla, e parla da vicino', R.max < 25 && R.zitto > 0 && R.zitto < 12 && R.fine !== 'persa', nota(R) + ' parla da ' + n(R.zitto) + ' m') }
{ const R = scendi('fianco', 'fianco', () => 80, { sec: 90 }), F = scendi('fianco', 'fianco', () => 0, { sec: 90 }); prova('chi scappa da Kassian lo insospettisce, e chi si pianta pure', R.dubbio > 0.3 && F.fine === 'persa' && F.t > 12, nota(R) + nota(F)) }
for (const kmh of [17, 34]) { const R = scendi('fianco', 'fianco', () => kmh); prova(`Kassian a ${kmh} km/h: si vede mentre scendete, anche sul telefono in piedi`, R.visto / R.conta > 0.8, `${Math.round(100 * R.visto / R.conta)}% del tempo`) }
for (const [id, k] of [['versante', 0], ['squadra', 0]]) { let R, fatti = 0; const vicino = []; R = scendi(id, 'raggiungi', () => 22, { sec: 228, lato: () => 2 }); fatti = R.T.fatti; for (const q of R.T.lista) if (q.fatto) vicino.push(q.id); prova(`${id}: chi raggiungi ti dice tutto prima di fermarsi`, fatti >= 3, `${fatti} su ${R.T.lista.length}: ${vicino.join()}`) }
const ko = righe.filter((x) => !x).length; console.log(ko ? `${ko} NON passate su ${righe.length}` : `Tutte passate: ${righe.length}`); process.exit(ko ? 1 : 0)
