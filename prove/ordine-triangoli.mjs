// Riordinare i triangoli non cambia i vestiti: stessi triangoli, stesso verso, meno vertici rifatti. Uso: node prove/ordine-triangoli.mjs
import assert from 'node:assert/strict'
import { inOrdine, ordina, rifatti, senzaNiente } from '../src/ordine-triangoli.js'
let s = 3; const caso = () => (s = (s * 16807) % 2147483647) / 2147483647
const W = 90, H = 100, T = []; for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const a = y * W + x; T.push([a, a + W, a + 1], [a + 1, a + W, a + W + 1]) }
const mucchi = []; for (let i = 0; i < T.length; i += 40) mucchi.push([caso(), T.slice(i, i + 40)]); const P = Uint32Array.from([9, 9, 9, ...mucchi.sort((a, b) => a[0] - b[0]).flatMap((m) => m[1]).flat(), 5, 5, 7])
const nomi = (I) => { const r = []; for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]], m = t.indexOf(Math.min(...t)); r.push([t[m], t[(m + 1) % 3], t[(m + 2) % 3]].join()) } return r.sort() }
const O = ordina(P, 3, P.length - 3, W * H); assert.deepEqual(nomi(O), nomi(T.flat())); const prima = rifatti(P), dopo = rifatti(O); assert(dopo < 0.7 && dopo < prima * 0.7, `${prima} → ${dopo}`)
const z = { i: P, i0: 3, m: P.length - 3, n: W * H, strato: 2 }, q = inOrdine(z); assert.equal(q.strato, 2); assert.equal(q.i, inOrdine(z).i, 'si conta una volta sola'); assert.deepEqual([...senzaNiente(Uint16Array.from([1, 2, 3, 4, 4, 5, 6, 7, 8]))], [1, 2, 3, 6, 7, 8]); assert.equal(ordina(P, 0, 0, 9).length, 0)
console.log(`tutto ok: vertici per triangolo ${prima.toFixed(2)} → ${dopo.toFixed(2)}`)
