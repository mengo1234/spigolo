// node prove/barbe-spostate.mjs [scrivi] — le barbe sono passate da capelli.js a barbe.js: stessi vertici, stessi indici, byte per byte. Vale per il solo spostamento.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { BARBE, taglio } from '../src/capelli.js'
import { caricaCorpi } from '../src/persone-corpo.js'
const rete = globalThis.fetch; try { globalThis.fetch = async (f) => new Response(await readFile('public' + f)); await caricaCorpi() } finally { globalThis.fetch = rete }
const F = 'prove/barbe-spostate.json', o = {}
for (const testa of ['tu', 'maestro']) for (const n of [...BARBE, 'sopracciglia', 'basette', 'corti']) for (const seme of [0, 1, 5]) for (const liv of [0, 1, 2]) {
  const z = taglio(n, liv, testa, seme), h = createHash('sha256'); for (const a of [z.u8, z.i]) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); o[`${testa}|${n}|${seme}|${liv}`] = z.n + ' ' + z.m + ' ' + h.digest('hex').slice(0, 16)
}
if (process.argv[2] === 'scrivi') await writeFile(F, JSON.stringify(o, null, 1) + '\n')
else assert.deepEqual(o, JSON.parse(await readFile(F, 'utf8')))
console.log(Object.keys(o).length + ' pezzi ' + (process.argv[2] === 'scrivi' ? 'scritti' : 'uguali'))
