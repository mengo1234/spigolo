// Misure del corpo in rapporto alla statura, per ogni tipo e 300 semi: chi esce dalle misure umane si vede qui. In più: chi è minore non ha forme da adulto, mai.
//   node prove/figure-misure.mjs [semi]
import { strict as assert } from 'node:assert'
import { K, vesti } from './figure-tela.mjs'
import { TIPI } from '../src/persone-guardaroba.js'
const SEMI = +(process.argv[2] ?? 300), I = K.INDICE, visto = new Map()
// [minimo, massimo] in centesimi di statura. Adulti e bambini di 6-10 anni hanno proporzioni diverse: testa più grande e gambe più corte.
// 30 dicembre: coi visi nuovi (visi-forme.js) la fronte e il mento non stanno più tutti alla stessa altezza. Le mani sono rimaste uguali. Donne: viso più corto, mano fino a 97 centesimi del viso (nella realtà è circa lungo uguale). Uomini: teste da 12,1 a 15,1; sopra 14,6 sono un po' grandi.
const LIMITI = { mano: [9.4, 11.6, 9, 12], avambraccio: [13.4, 16.6, 12.6, 16.6], braccio: [14.6, 19, 14, 19], gamba: [47.5, 54, 45, 53], testa: [12, 15.2, 14, 17.6], spalle: [18.4, 25.6, 18.4, 24.4], 'mano su viso': [68, 98, 52, 84], 'polso alto': [47, 58, 45, 58] }
const p = (o, n) => [o[I[n] * 3], o[I[n] * 3 + 1], o[I[n] * 3 + 2]], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), def = (q, f) => { const r = [...q]; K.deforma(r, f); return r }
const PUNTA = (() => { const g = K.cuci([{ capi: [{ n: 'mani', posto: 0, disegno: 9 }], forma: {}, riga: 0 }], 0), A = g.attributes.position.array, w = K.RIPOSO[I.L_Hand]; let m = 0, q = null; for (let i = 0; i < A.length; i += 3) if (A[i] > 0) { const l = d([A[i], A[i + 1], A[i + 2]], w); if (l > m && A[i + 1] < w[1]) { m = l; q = [A[i], A[i + 1], A[i + 2]] } } return q })() // la punta del medio, presa dalla mano vera
function misure(f) {
  const o = K.scheletro(f), cima = def([0, 1.806, .018], f), mento = def([0, 1.565, .11], f), attacco = def([0, 1.775, .09], f), H = cima[1], dito = def(PUNTA, f), S = p(o, 'L_UpperArm'), G = p(o, 'L_Forearm'), P = p(o, 'L_Hand'), mano = d(P, dito), c = (v) => 100 * v / H
  return { mano: c(mano), avambraccio: c(d(G, P)), braccio: c(d(S, G)), gamba: c(p(o, 'L_Thigh')[1]), testa: c(cima[1] - mento[1]), spalle: c(2 * S[0]), 'mano su viso': 100 * mano / (attacco[1] - mento[1]), 'polso alto': c(S[1] - d(S, G) - d(G, P)) }
}
const fuori = [], fascia = {}, figure = {}, liscia = (a, b) => { const v = [[.12, 1.27, .1], [.08, 1.27, .12], [.2, .9, 0], [.1, .9, -.1], [.14, 1.12, 0], [.1, 1.05, .1], [.12, 1.0, -.1]]; let m = 0; for (const c of [.0, .85]) for (const q of v) { const A = def(q, { ...a, cade: c }), B = def(q, { ...b, cade: c }); m = Math.max(m, d(A, B)) } return m }
let minori = 0
for (const tipo of TIPI) for (let seme = 1; seme <= SEMI; seme++) {
  const { forma: f, bambino, donna } = vesti(tipo, seme), m = misure(f), b = bambino ? 2 : 0; if (f.figura) (figure[(donna ? 'donna ' : 'uomo ') + f.figura] ??= 0, figure[(donna ? 'donna ' : 'uomo ') + f.figura]++)
  for (const [k, L] of Object.entries(LIMITI)) { const q = fascia[(bambino ? 'bambini ' : 'adulti ') + k] ??= { da: 999, a: 0, 'min umano': L[b], 'max umano': L[b + 1] }; q.da = Math.min(q.da, +m[k].toFixed(1)); q.a = Math.max(q.a, +m[k].toFixed(1)); if (m[k] < L[b] || m[k] > L[b + 1]) fuori.push(`${tipo}:${seme} ${k} ${m[k].toFixed(1)}`) }
  if (bambino) { minori++
    for (const k of ['donna', 'petto', 'vita', 'fianchi', 'sedere', 'pancia', 'cala']) assert(!f[k], `${tipo}:${seme} ha ${k} ${f[k]}`)
    // e anche se qualcuno glieli desse: il corpo di un bambino non li guarda nemmeno
    assert(liscia(f, { ...f, donna: 1, viso: f.viso, petto: 1, vita: 1, fianchi: 1, sedere: 1, pancia: 1, cala: 1 }) < 1e-9, `${tipo}:${seme}: la forma da adulto arriva al corpo di un bambino`)
  }
}
console.table(fascia); console.log(figure); console.log(fuori.length + ' misure fuori su ' + TIPI.length * SEMI * 8); const conta = {}; for (const x of fuori) { const [t, ...k] = x.split(' '); const c = t.split(':')[0] + ' ' + k.slice(0, -1).join(' '); conta[c] = (conta[c] ?? 0) + 1 } console.log(conta); console.log(minori + ' minori: nessuna forma da adulto'); assert.equal(fuori.length, 0); process.exit(0)
