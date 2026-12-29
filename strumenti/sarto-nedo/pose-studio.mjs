// node strumenti/sarto-nedo/pose-studio.mjs <cartella coi json> <suffisso> → prove/sarto/<suffisso>.bin: le forme simulate, una per posa, per guardarle nello studio
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Sarta, NV } from './vesti.mjs'
const [, , dove, suf = '', lato = '14', ...nomi] = process.argv, S = new Sarta(lato / 1000), forme = [], P = nomi.length ? nomi : ['inpiedi', 'curva', 'seduto']
for (const n of P) { const f = S.forma(JSON.parse(readFileSync(`${dove}/${n}${suf}-${lato}.json`))); let m = 0; for (let i = 0; i < NV * 3; i++) m = Math.max(m, Math.abs(f.d[i])); console.log(n, 'spostamento massimo mm', (m * 1000).toFixed(0)); forme.push(f) }
const B = Buffer.alloc(8 + forme.length * NV * 7 * 4); B.writeUInt32LE(NV, 0); B.writeUInt32LE(forme.length, 4); let o = 8; for (const f of forme) for (const a of [f.d, f.n, f.cur]) { Buffer.from(a.buffer).copy(B, o); o += a.byteLength }
mkdirSync('prove/uscite/sarto', { recursive: true }); writeFileSync(`prove/uscite/sarto/pose${suf}.bin`, B); process.exit(0)
