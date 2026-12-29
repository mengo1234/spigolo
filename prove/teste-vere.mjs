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
/** Lo stesso viso con una posa vera: testa girata e bocca aperta. Le ossa muovono la pelle, poi si torna nelle coordinate del casco (che segue l'osso della testa). */
export async function visoInPosa(spec, { gira = [0, 0, 0], ...viso_ }) {
  const { Posa } = await import('../src/persone-ossa.js'), P = new Posa(spec.forma, 1); P.gira('Neck', gira[0] / 2, gira[1] / 2, 0); P.gira('Head', gira[0] / 2, gira[1] / 2, gira[2]); P.viso(viso_); P.avanti(); P.scrivi(1)
  const g = K.cuci([{ ...spec, capi: spec.capi.filter((c) => c.n.startsWith('testa')), riga: 1 }], 0), A = g.attributes.position, O = g.attributes.ossa4.array, W = g.attributes.pesi4.array, D = K.datiOssa, o = K.RIGA, [su, k] = misuraCapo(spec.forma), h = K.INDICE.Head, B = K.scheletro(spec.forma).slice(h * 3, h * 3 + 3), p = new Float32Array(A.count * 3), H = new THREE.Matrix4(), v = new THREE.Vector3(), M = (i) => { const e = o + i * 12; return new THREE.Matrix4().set(D[e], D[e + 1], D[e + 2], D[e + 3], D[e + 4], D[e + 5], D[e + 6], D[e + 7], D[e + 8], D[e + 9], D[e + 10], D[e + 11], 0, 0, 0, 1) }, m = Array.from({ length: K.NOSSA }, (_, i) => M(i)); H.copy(m[h]).invert()
  for (let j = 0; j < A.count; j++) { const q = [0, 0, 0]; for (let a = 0; a < 4; a++) { const w = W[j * 4 + a] / 255; if (!w) continue; v.fromBufferAttribute(A, j).applyMatrix4(m[O[j * 4 + a]] ?? m[h]); q[0] += v.x * w; q[1] += v.y * w; q[2] += v.z * w } v.fromArray(q).applyMatrix4(H); p[j * 3] = (B[0] - v.x) / k; p[j * 3 + 1] = (v.y - B[1] - su) / k - 0.004; p[j * 3 + 2] = (B[2] - v.z) / k + 0.006 }
  const n = g.drawRange.count === Infinity ? g.index.count : g.drawRange.count, i = g.index.array.slice(0, n); g.dispose(); return { p, i, k }
}
