// Con la testa da vicino il viso cucito si toglie, qualunque elenco di triangoli si stia disegnando, anche quelli accorciati per la festa (fasce-lontane.js). node prove/viso-fasce.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public/' + String(f).replace(/^\/+/, '')))
const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { affilaLontane, conLontane } = await import('../src/fasce-lontane.js'), { fasceDi, senzaViso, fascia } = await import('../src/ordine-triangoli.js'); await K.carica(); await affilaLontane()
for (const [t, s] of [['tirolese', 37273], ['bambina', 9474], ['nonno', 41739]]) for (const l of [0, 1]) {
  const f = K.cuciPiano([{ ...vesti(t, s, { cappello: true }), riga: 0 }], l); let r; do r = f.next(); while (!r.done); const prima = fasceDi(r.value)?.[0], conto = prima[1] - prima[3], g = conLontane(r.value, l), F = fasceDi(g), chi = g.attributes.chi.array, I = g.index.array; assert(conto > 0, 'non c\'è un viso da togliere')
  for (const [k, [da, n, mm, tieni]] of F.entries()) { assert(tieni > 0 && tieni < n, `${t} livello ${l} elenco ${k}: il viso non si stacca`); for (let i = da + tieni; i < da + n; i++) assert(chi[I[i] * 4 + 3] % 32 === K.DISEGNO.testa, `${t}: con il viso sparirebbe anche altro`) }
  assert.equal(F[0][1] - F[0][3], conto); fascia(g, 60); assert(g.drawRange.start > 0, 'non passa mai agli elenchi corti'); assert(senzaViso(g, true)); const q = F.find((x) => x[0] === g.drawRange.start); assert.equal(g.drawRange.count, q[3]); fascia(g, 1e6); assert.equal(g.drawRange.count, F[0][3]); senzaViso(g, false); assert.equal(g.drawRange.count, F[0][1])
  console.log(t, s, 'livello', l, F.map((x) => `${x[1] / 3 | 0} (viso ${(x[1] - x[3]) / 3 | 0})`).join(' · '))
}
console.log('tutto ok'); process.exit(0)
