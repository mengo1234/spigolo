// node prove/sarto-rete.mjs — la rete svelta del sarto dà gli stessi numeri di quella di riferimento (three-drape).
import assert from 'node:assert/strict'
import { N, pesi } from '../strumenti/sarto-nedo/nedo.mjs'
import { reteSvelta } from '../strumenti/sarto-nedo/rete-svelta.mjs'
const L = 14, P = [], F = []; for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { P.push(i * .012, 1, j * .012); if (i && j) { const a = i * L + j; F.push(a, a - 1, a - L, a - 1, a - L - 1, a - L) } }
const m = N.buildModel(Float32Array.from(P), Uint32Array.from(F), Uint8Array.from({ length: L * L }, (_, i) => +(i < 3))), rapida = reteSvelta(pesi, m, N.MIN_LOG_SCALE); let s = 7; const caso = () => (s = s * 16807 % 2147483647) / 2147483647 - .5
const a = N.initialHistory(L * L, pesi.initialScale), b = N.initialHistory(L * L, pesi.initialScale); let peggio = 0, tA = 0, tB = 0
for (let g = 0; g < 12; g++) { const G = Float64Array.from({ length: L * L * 3 }, () => caso() * 1e-3 * 1.5 ** g); let t = performance.now(); const x = N.networkUpdate(pesi, m, G, a); tA += performance.now() - t; t = performance.now(); const y = rapida(G, b); tB += performance.now() - t; const top = Math.max(...x.map(Math.abs)); for (let i = 0; i < x.length; i++) peggio = Math.max(peggio, Math.abs(x[i] - y[i]) / top) }
console.log('differenza massima', peggio.toExponential(1), '· ms', tA.toFixed(0), 'contro', tB.toFixed(0)); assert(peggio < 2e-3); process.exit(0)
