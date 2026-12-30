// node prove/krampus-tempi.mjs [pezzi…]      Dove va il tempo del lavoratore, pezzo per pezzo: costruire, rifinire, copie leggere. E quanto pesano gli elenchi di triangoli.
import { costruisci, rifinisci } from '../src/officina-case.js'
import { pezzi, suLaGriglia, campiona } from '../src/krampus-officina.js'
import { snelle, pronta } from '../src/krampus-snelle.js'
await pronta; const { montagna } = await import('./montagna.mjs'), { mondo: W } = montagna(), N = campiona((x, z) => W.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next()
const T = pezzi(suLaGriglia(q.value)).map((p) => p.id), A = process.argv.slice(2), S = [0, 0, 0]; console.log('pezzi', T.join(' '))
for (const id of A.length ? A : T) {
  const t = [performance.now()], g = costruisci({ tipo: 'krampus', id, h: q.value }); t.push(performance.now()); const { maglie } = rifinisci(g); t.push(performance.now()); snelle(maglie, id); t.push(performance.now())
  const d = [0, 1, 2].map((i) => t[i + 1] - t[i]); d.forEach((v, i) => { S[i] += v }); let corti = 0, lunghi = 0; for (const m of maglie) for (const p of [...(m.parti ?? []), ...(m.lontana ? [m.lontana] : [])]) if (p.T.BYTES_PER_ELEMENT === 4) lunghi += p.T.byteLength; else corti += p.T.byteLength
  console.log(id.padEnd(12), 'costruisce', d[0].toFixed(0), 'rifinisce', d[1].toFixed(0), 'copie', d[2].toFixed(0), 'ms · elenchi da 4 byte', (lunghi / 1048576).toFixed(1), 'da 2', (corti / 1048576).toFixed(1), 'MB')
}
console.log('SOMMA costruisce', S[0].toFixed(0), 'rifinisce', S[1].toFixed(0), 'copie', S[2].toFixed(0), 'ms'); process.exit(0)
