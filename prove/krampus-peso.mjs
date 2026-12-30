// Quanta memoria chiede ogni pezzo del villaggio, in MB: node prove/krampus-peso.mjs [pezzi…] (PARTE=0/2 ne fa metà). «resta» è quello che la pagina tiene anche dopo che una-copia.js ha liberato i doppioni: punti ed elenchi.
import { costruisci, rifinisci } from '../src/officina-case.js'
import { pezzi, suLaGriglia, campiona } from '../src/krampus-officina.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
await pronta; const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), N = campiona((x, z) => W.altezza(x, z)); let nq = N.next(); while (!nq.done) nq = N.next()
const T = pezzi(suLaGriglia(nq.value)).map((p) => p.id), A = process.argv.slice(2), [k0, kn] = (process.env.PARTE ?? '0/1').split('/').map(Number), S = {}, MB = 1048576
for (const id of A.length ? A : T.filter((_, i) => i % kn === k0)) {
  const M = rifinisci(costruisci({ tipo: 'krampus', id, h: nq.value })).maglie; snelle(M, id); const o = { punti: 0, normali: 0, uv: 0, colori: 0, altro: 0, elenchi: 0, prima: 0 }, b = (a) => (a?.byteLength ?? 0) / MB; let n = 0, t = 0
  for (const m of M) { n += m.p.length / 3; t += m.i.length / 3; o.punti += b(m.p); o.normali += b(m.n); o.uv += b(m.u); o.colori += b(m.c); o.altro += b(m.s); if (m.parti) { for (const q of m.parti) o.elenchi += b(q.T); o.elenchi += b(m.lontana?.T); o.prima += b(m.i) } else o.elenchi += b(m.i) }
  const tutto = o.punti + o.normali + o.uv + o.colori + o.altro + o.elenchi, resta = o.punti + o.elenchi; console.log(id.padEnd(12), `${(n / 1000).toFixed(0)}k punti ${(t / 1000).toFixed(0)}k triangoli ${M[0].p.constructor.name}`, 'tutto', tutto.toFixed(1), 'resta', resta.toFixed(1), Object.entries(o).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' ')); for (const k in o) S[k] = (S[k] ?? 0) + o[k]; S.tutto = (S.tutto ?? 0) + tutto; S.resta = (S.resta ?? 0) + resta
}
console.log('SOMMA', JSON.stringify(Object.fromEntries(Object.entries(S).map(([k, v]) => [k, +v.toFixed(1)])))); process.exit(0)
