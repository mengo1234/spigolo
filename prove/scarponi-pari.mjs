// CONTRO=cartella/src di un'altra copia  node prove/scarponi-pari.mjs   Gli scarponi vengono identici, punto per punto, a quelli dell'altra copia, e si dice quanto costa farli.
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
if (!process.env.CONTRO) { console.log('serve CONTRO=cartella/src'); process.exit(2) }
const Q = await import('../src/scarponi.js'), A = await import(pathToFileURL(resolve(process.env.CONTRO, 'scarponi.js'))); let no = 0, n = 0; const ms = [0, 0]
const impronta = (g) => { const h = createHash('sha1'), metti = (a) => h.update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); for (const k of Object.keys(g.attributes).sort()) { h.update(k); metti(g.attributes[k].array) } for (const m of g.morphAttributes.position ?? []) metti(m.array); metti(g.index.array); return h.digest('hex') }
for (const l of [0, 1, 2]) for (const id of [...Object.keys(Q.DA_SCI), ...Object.keys(Q.DA_TAVOLA)]) for (const lato of [1, -1]) for (const addosso of [true, false]) { const r = [Q, A].map((M, i) => { const t = performance.now(), g = M.geometriaScarpone(id, lato, l, addosso); ms[i] += performance.now() - t; return impronta(g) }); n++; if (r[0] !== r[1]) { no++; console.log('NO', id, l, lato, addosso, 'diverso') } }
console.log(`${n} scarponi, ${n - no} identici; ${ms[1].toFixed(0)} ms prima, ${ms[0].toFixed(0)} adesso`); process.exit(no ? 1 : 0)
