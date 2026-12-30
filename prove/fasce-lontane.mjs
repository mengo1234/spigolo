// La figura leggera della festa: stessi vertici del corpo vero, elenchi sempre più corti, superficie vicina, piena da vicino. Uso: node prove/fasce-lontane.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
globalThis.fetch = async (f) => new Response(await readFile('public' + f)); const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { fascia, fasceDi, indici } = await import('../src/ordine-triangoli.js'), { affilaLontane, conLontane, LONTANE } = await import('../src/fasce-lontane.js'), T = await import('three'); await K.carica(); await affilaLontane()
const usati = (g, d) => { fascia(g, 1696 / d); return g.drawRange.count / 3 }, somma = { prima: [0, 0, 0], dopo: [0, 0, 0] }; let quanti = 0
for (const t of ['sciatrice', 'montanaro', 'dirndl', 'anni80', 'piumino', 'leopardo', 'nonno', 'bambino']) for (const l of [0, 1]) {
  const s = [{ ...vesti(t, 21, { cappello: true }), riga: 0 }], a = K.cuci(s, l), g = conLontane(K.cuci(s, l), l), f = fasceDi(g), n = g.attributes.position.count
  assert.deepEqual(indici(g), l ? a.index.array : indici(a)) // il corpo pieno è lo stesso, triangolo per triangolo
  assert(g.index.array.every((i) => i < n)); assert.equal(g.index.count, f.reduce((q, x) => q + x[1], 0)); assert.equal(f.at(-1)[2], Infinity); for (let k = 1; k < f.length - 1; k++) { assert(f[k][1] <= f[k - 1][1]); assert(f[k][2] > f[k - 1][2]) }
  // ogni punto del corpo pieno (non quelli nascosti in fondo a una piega) resta vicino alla superficie corta
  const P = g.attributes.position.array, I = g.index.array, usa = [...new Set(indici(g))], tri = new T.Triangle(), A = new T.Vector3(), Q = new T.Vector3(), out = []
  for (const [k, [mm]] of LONTANE[l].passi.entries()) { const [da, q] = f[f.length - 1 - LONTANE[l].passi.length + k], D = []; for (let j = 0; j < 120; j++) { A.fromArray(P, usa[(j * 7919) % usa.length] * 3); let d = 9; for (let i = da; i < da + q; i += 3) { tri.a.fromArray(P, I[i] * 3); tri.b.fromArray(P, I[i + 1] * 3); tri.c.fromArray(P, I[i + 2] * 3); if (tri.a.distanceTo(A) - Math.max(tri.a.distanceTo(tri.b), tri.a.distanceTo(tri.c)) > d) continue; tri.closestPointToPoint(A, Q); d = Math.min(d, Q.distanceTo(A)) } D.push(d * 1000) } D.sort((x, y) => x - y); out.push(`${mm}: ${D[60].toFixed(1)}/${D[113].toFixed(1)}`); assert(D[60] < mm * .6 && D[113] < mm * 2.5, `${t} ${l} ${mm} ${D[60]} ${D[113]}`) }
  const V = [8, 15, 30], prima = V.map((d) => (fasceDi(a) ? usati(a, d) : a.index.count / 3)), dopo = V.map((d) => usati(g, d)); if (l === 0) { quanti++; for (const k of [0, 1]) { somma.prima[k] += prima[k]; somma.dopo[k] += dopo[k] } } else { somma.prima[2] += prima[2]; somma.dopo[2] += dopo[2] }
  if (l) assert.equal(usati(g, 5), a.index.count / 3); else assert.equal(usati(g, 4), f[0][1] / 3)
  console.log(t, l, 'triangoli a 8/15/30 m', prima.join('/'), '→', dopo.join('/'), '· ombra', (fasceDi(a)?.at(-1)[1] ?? a.index.count) / 3, '→', f.at(-1)[1] / 3, '· scarto tipico/raro in mm', out.join('  '))
}
console.log('a persona, 8 m intero, 15 m intero, 30 m medio:', somma.prima.map((x) => x / quanti | 0).join(' / '), '→', somma.dopo.map((x) => x / quanti | 0).join(' / ')); console.log('tutto ok'); process.exit(0)
