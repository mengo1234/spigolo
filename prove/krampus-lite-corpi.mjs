// La lite coi corpi veri, senza schermo: il corpo sta dietro a chi decide, anche in tanti. node prove/krampus-lite-corpi.mjs
import { banco } from './gesti-nodo.mjs'
import { Krampus } from '../src/krampus.js'
import { POSTI } from '../src/krampus-posti.js'
const B = await banco('.'), { Corpo } = await B.usa('movimenti'), { Posa } = await B.usa('persone-ossa'), { Mosse } = await B.usa('krampus-mosse'), { Guida } = await B.usa('krampus-guida'), DT = 1 / 60, o = { x: POSTI.centro.x, z: POSTI.centro.z }; let male = 0
const dice = (n, ok, x = '') => { if (!ok) male++; console.log(ok ? '✓' : '✗ NO', n, x) }
for (const [chi, seme] of [['zottel', 3], ['lumpi', 8]]) {
  let s = seme; const caso = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, ev = [], tu = { x: 0, z: 0, v: 0 }, K = new Krampus({ caso, gioco: { manda: (t, d) => ev.push([t.slice(8), d]) } }), G = new Map(K.L.map((k, i) => { const c = new Corpo(new Posa({}, k.chi.statura), i + 2, .7); c.suolo = () => 0; return [k.id, new Guida(new Mosse(c, { seme: i + 2 }), k, { banda: K.banda, origine: o })] }))
  const passo = () => { K.passo(DT, tu, null, { luce: 1, freddo: .3 }); const T = { x: tu.x - o.x, y: 0, z: tu.z - o.z }; for (const g of G.values()) g.passo(DT, { tu: T, vicini: [] }) }; tu.x = 500; for (let i = 0; i < 300; i++) passo()
  const k = K.banda.di(chi), Q = K.banda.P.fuoco[k.i]; tu.x = Q.x - 3 * Math.sin(Q.giro); tu.z = Q.z + 3 * Math.cos(Q.giro); K.tu = tu; K.lite.colpito(chi, 10); let lontano = 0, dove = '', doveS = '', salto = 0, t = 0, max = 0; const era = new Map()
  for (; t < 60 && K.lite.accesa; t += DT) { if (t % 1.4 < DT) K.lite.colpito(chi, 9); passo(); if (!K.lite.ora) break; max = Math.max(max, K.lite.ora.tutti.length); for (const q of K.L) { const g = G.get(q.id), c = g.K.c, e = era.get(q.id); if (q.lite && q.lite.giu <= 0 && !q.sci) { const l = Math.hypot(c.x + o.x - q.x, c.z + o.z - q.z); if (l > lontano) { lontano = l; dove = `${q.id} ${q.lite.ruolo} a ${t.toFixed(1)}` } } if (e && e[2] === g.K.stare && q.lite && !q.sci && !g.fuori) { /* alzandosi il punto a terra passa dal sedile ai piedi: non è un salto */ const w = Math.hypot(c.x - e[0], c.z - e[1]); if (w > salto) { salto = w; doveS = `${q.id} ${q.stato} ${q.lite?.ruolo} ${g.K.fa} ${g.K.stare} a ${t.toFixed(2)}` } }; g.fuori ? era.delete(q.id) : era.set(q.id, [c.x, c.z, g.K.stare]) } }
  dice(`${chi}: i corpi seguono la lite`, lontano < 1.6 && salto < .3 && max > 1, `mai oltre ${lontano.toFixed(2)} m (${dove}), passo più lungo ${salto.toFixed(2)} m (${doveS}), in ${max}, ${t.toFixed(0)} s, ${K.lite.ultima?.come}, ${ev.filter((e) => e[0] === 'colpo').length} colpi`)
}
console.log(male ? 'NON PASSA' : 'Tutte passate'); process.exit(male ? 1 : 0)
