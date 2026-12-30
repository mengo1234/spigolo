// I pezzi del villaggio dei Krampus costruiti prima, in Node, così lo studio sul PC non passa il suo turno a costruirli. Quello che esce è identico a quello del lavoratore (src/krampus.worker.js).
// node prove/krampus-cotto.mjs 0/4 (e 1/4, 2/4, 3/4 insieme). Se in src/ cambia un file si rifà: la chiave è l'impronta di tutto src/.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const DIR = 'prove/uscite/cotti'
export const chiave = () => { const h = createHash('sha1'); for (const f of readdirSync('src').filter((f) => f.endsWith('.js')).sort()) h.update(f).update(readFileSync('src/' + f)); return h.digest('hex').slice(0, 12) }
/** La chiave se tutto è pronto e fresco, altrimenti null. */
export function cotti() { const k = chiave(); try { const L = JSON.parse(readFileSync(`${DIR}/elenco-${k}.json`)); return L.every((id) => existsSync(`${DIR}/${k}-${id}.bin`)) ? k : null } catch { return null } }
/** Un oggetto pieno di liste di numeri in un file solo: descrizione, poi le liste una dietro l'altra. */
function impacca(o) { const L = [], visti = new Map(); let n = 0; const T = JSON.stringify(o, (k, v) => { if (!ArrayBuffer.isView(v)) return v; let i = visti.get(v); if (i === undefined) { visti.set(v, (i = L.length)); L.push([v, n]); n += Math.ceil(v.byteLength / 8) * 8 } return { $: v.constructor.name, da: L[i][1], n: v.length } }), J = Buffer.from(T.padEnd(Math.ceil(Buffer.byteLength(T) / 8) * 8 + T.length - Buffer.byteLength(T))), B = Buffer.alloc(8 + J.length + n); B.write('KRP1', 0); B.writeUInt32LE(J.length, 4); J.copy(B, 8); for (const [v, d] of L) Buffer.from(v.buffer, v.byteOffset, v.byteLength).copy(B, 8 + J.length + d); return B }
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e }) // l'atleta cerca il suo modello, che in Node senza pagina non c'è e qui non serve
  const { costruisci, rifinisci } = await import('../src/officina-case.js'), { pezzi, suLaGriglia, campiona } = await import('../src/krampus-officina.js'), { snelle, pronta } = await import('../src/krampus-snelle.js'), { montagnaDa } = await import('./montagna-pura.js'), { gunzipSync } = await import('node:zlib'); await pronta
  const b = gunzipSync(readFileSync('public/racines/rilievo.dat')), { mondo: W } = montagnaDa(JSON.parse(readFileSync('public/racines/mappa.json')), new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))), N = campiona((x, z) => W.altezza(x, z)); let q = N.next(); while (!q.done) q = N.next(); const h = q.value, [a, n] = (process.argv[2] ?? '0/1').split('/').map(Number), k = chiave(), L = pezzi(suLaGriglia(h)); mkdirSync(DIR, { recursive: true }); let peso = 0
  for (const [i, p] of L.entries()) { if (i % n !== a || existsSync(`${DIR}/${k}-${p.id}.bin`)) continue; const { maglie: grezze, commesse, voxel, suolo, ...resto } = costruisci({ tipo: 'krampus', id: p.id, h }), { maglie, vol } = rifinisci({ maglie: grezze, voxel, suolo }); snelle(maglie, p.id); const B = impacca({ ...resto, maglie, box: vol.box }); peso += B.length; writeFileSync(`${DIR}/${k}-${p.id}.bin`, B) }
  if (a === 0) { writeFileSync(`${DIR}/${k}-neve.bin`, impacca({ h })); writeFileSync(`${DIR}/elenco-${k}.json`, JSON.stringify([...L.map((p) => p.id), 'neve'])) } console.log(k, `parte ${a}: ${(peso / 1e6).toFixed(0)} MB`)
}
