// Quanti triangoli servono all'ombra di una persona: elenchi solo per l'ombra (senza normali né stoffa) a errori diversi, contro la fascia da 3 mm di oggi.
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { fasceDi, rifatti } = await import('../src/ordine-triangoli.js'); await K.carica()
const { MeshoptSimplifier: M } = await import('three/examples/jsm/libs/meshopt_simplifier.module.js'); await M.ready
for (const [t, casco] of [['sciatrice', false], ['montanaro', false], ['sciatore', true]]) {
  const g = K.cuci([{ ...vesti(t, 21, { cappello: true, casco }), riga: 0 }], 0), f = fasceDi(g), P = g.attributes.position.array, sc = M.getScale(P, 3), I = Uint32Array.from(g.index.array.subarray(f[3][0], f[3][0] + f[3][1])), righe = []
  for (const mm of [3, 5, 8, 12]) for (const fl of [[], ['Prune']]) { const t0 = performance.now(), [r, e] = M.simplify(I, P, 3, 0, mm / 1000 / sc, fl); righe.push(`${mm}${fl.length ? 'p' : ''}: ${(r.length / 3 / 1000).toFixed(1)}k (${(e * sc * 1000).toFixed(1)} mm, ${(performance.now() - t0).toFixed(0)} ms, ${rifatti(r).toFixed(2)})`) }
  console.log(t, 'pieno', (f[0][1] / 3000).toFixed(1) + 'k', 'oggi in ombra', (f[3][1] / 3000).toFixed(1) + 'k', rifatti(I).toFixed(2), '→', righe.join(' · '))
}
process.exit(0)
