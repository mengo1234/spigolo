// Quanto pesano i quattordici rifugi e le stanze vere, senza browser: triangoli e chiamate per distanza, e le stanze coi loro gradini. node prove/interni-peso.mjs [solo-stanze]
import { readFileSync, statSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const n = (v) => Math.round(v).toLocaleString('it-IT').padStart(10)
if (process.argv[2] !== 'solo-stanze') {
  const { costruisci } = await import('../src/officina-case.js'), { VERI } = await import('../src/rifugi-veri.js'); console.log('rifugio'.padEnd(26), '  <95 m (chiamate)   95-260 m       oltre   | riquadri fini, tutti')
  const righe = []; for (const nome of Object.keys(VERI)) {
    const q = costruisci({ tipo: 'rifugio', nome }), T = [0, 0, 0, 0], K = [0, 0, 0, 0]; for (const m of q.maglie) { const g = m.g ?? 0; T[g] += m.v.length / 39; K[g] += 1 + (m.ombra ? 1 : 0) }
    righe.push([nome, T[0] + T[1] + T[2] + T[3], K[0] + K[1] + K[2] + K[3], T[0] + T[2] + T[3], T[0]])
  }
  for (const [nome, a, k, b, c] of righe.sort((a, b) => b[1] - a[1])) console.log(nome.padEnd(26), n(a), `(${k})`.padStart(6), n(b), n(c))
}
for (const f of ['negozio', 'stubn-0', 'stubn-1']) {
  const p = `public/interni/${f}.bin`, b0 = readFileSync(p), b = b0[0] === 0x1f ? gunzipSync(b0) : b0, { leggi } = await import('../src/stubn-viva.js'), { g, testa: t } = await leggi(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), I = g.index.array, m = g.attributes.materia.array, M = {}
  console.log(`\n${f}: ${n(t.punti)} punti, file ${(statSync(p).size / 1e6).toFixed(1)} MB, sulla scheda ${((t.punti * 28 + t.indici * 4) / 1e6).toFixed(1)} MB, ${t.riquadri.length} riquadri; triangoli per gradino ${t.errori.map((_, k) => n(t.riquadri.reduce((s, q) => s + q.g[k][1], 0) / 3 + t.vetri[1] / 3)).join(' ')}`)
  let misti = 0, oltre = 0; for (const q of t.riquadri) for (const [k, [da, quanti]] of q.g.entries()) for (let i = da; i < da + quanti; i += 3) { if (Math.max(I[i], I[i + 1], I[i + 2]) >= t.punti) oltre++; const a = m[I[i] * 2]; if (a !== m[I[i + 1] * 2] || a !== m[I[i + 2] * 2]) misti++; if (!k) M[a] = (M[a] ?? 0) + 1 }
  if (misti || oltre) { console.log('NO  triangoli di due materie:', misti, '· fuori elenco:', oltre); process.exitCode = 1 }
  console.log('  i più pesanti:', Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([m, q]) => `${t.materie[m].nome} ${Math.round(q / 1000)}k`).join(', '))
}
