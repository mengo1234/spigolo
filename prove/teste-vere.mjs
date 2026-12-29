// Le teste vere in Node: quelle della gente (vesti + cuci), portate nelle coordinate dei caschi con gli stessi conti di persone.js.
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
const rete = globalThis.fetch
globalThis.fetch = async (f) => new Response(await readFile('public' + f))
const imm = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), tela = new Proxy({ getImageData: (_, __, w, h) => imm(w, h), createImageData: imm, measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (t, k) => t[k] ?? (() => {}), set: () => true })
export const K = await import('../src/persone-corpo.js'); await K.caricaCorpi(); globalThis.fetch = rete
globalThis.document = { createElement: () => ({ getContext: () => tela, width: 1, height: 1 }), fonts: { load: async () => [] } }
export const { vesti, LANE } = await import('../src/persone-guardaroba.js'), { misuraCapo } = await import('../src/persone.js'), { pelle } = await import('../src/pelle.js')
/** Il viso di una persona, in coordinate casco. Rende { p, i, k }. */
export function viso(spec, capi = spec.capi.filter((c) => c.n.startsWith('testa'))) {
  const g = K.cuci([{ ...spec, capi, riga: 0 }], 0), P = g.attributes.position, [su, k] = misuraCapo(spec.forma), h = K.INDICE.Head * 3, [x, y, z] = K.scheletro(spec.forma).slice(h, h + 3), p = new Float32Array(P.count * 3)
  for (let j = 0; j < P.count; j++) { p[j * 3] = (x - P.getX(j)) / k; p[j * 3 + 1] = (P.getY(j) - y - su) / k - 0.004; p[j * 3 + 2] = (z - P.getZ(j)) / k + 0.006 }
  const n = g.drawRange.count === Infinity ? g.index.count : g.drawRange.count, i = g.index.array.slice(0, n); g.dispose(); return { p, i, k }
}
export const TIPI_ = ['sciatore', 'sciatrice', 'montanaro', 'nonna', 'nonno', 'bambino', 'bambina', 'maestro']
export { THREE }
