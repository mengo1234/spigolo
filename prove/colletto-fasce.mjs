// Il corpo di chi scia, col colletto aggiunto, si disegna una volta sola: ogni elenco di triangoli ha il suo colletto e quello pieno è quello di partenza. node prove/colletto-fasce.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { fasceDi, indici, fascia, ombraCorta, rifatti } = await import('../src/ordine-triangoli.js'); await K.carica()
const muto = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4 * 512 * 512) : k === 'then' ? undefined : muto(), set: () => true, apply: () => muto() }); globalThis.document = { createElementNS: muto(), createElement: muto() }
const { colletto } = await import('../src/corpi-pista.js')
for (const t of ['sciatrice', 'montanaro', 'sciatore']) for (const l of [0, 1]) {
  const spec = vesti(t, 21, { cappello: true }), g = K.cuci([{ ...spec, riga: 0 }], l), prima = fasceDi(g) ?? [[0, g.index.count, 0]], vecchi = g.index.array, n = g.attributes.position.count, G = colletto(g, spec.forma, l); if (G === g) { console.log(t, l, 'niente scollo'); continue }
  const f = fasceDi(G) ?? [[0, G.index.count, 0]], I = G.index.array, giro = f[0][1] - prima[0][1]; assert(giro > 0); assert.equal(f.length, prima.length); assert.equal(f.reduce((a, q) => a + q[1], 0), I.length)
  if (f.length > 1) { assert.equal(G.drawRange.start, 0); assert.equal(G.drawRange.count, f[0][1]); assert.equal(indici(G).length, f[0][1]) }
  f.forEach(([da, q, mm], k) => { assert.equal(mm, prima[k][2]); assert.equal(q, prima[k][1] + giro); for (let i = 0; i < prima[k][1]; i++) if (I[da + i] !== vecchi[prima[k][0] + i]) assert.fail('triangolo diverso'); for (let i = 0; i < giro; i++) if (I[da + prima[k][1] + i] !== I[f[0][0] + prima[0][1] + i] || I[da + prima[k][1] + i] < 0) assert.fail('colletto diverso') })
  assert(I.every((i) => i < G.attributes.position.count)); assert(I.subarray(prima[0][1], f[0][1]).every((i) => i >= 0) && G.attributes.position.count > n)
  console.log(t, 'livello', l, '· prima si disegnavano', (prima.reduce((a, q) => a + q[1], giro) / 3000).toFixed(0) + 'k triangoli, adesso', (f[0][1] / 3000).toFixed(0) + 'k, in ombra', (f.at(-1)[1] / 3000).toFixed(0) + 'k')
}
console.log('tutto ok'); process.exit(0)
