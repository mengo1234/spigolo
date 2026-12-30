// node prove/auto-passi.mjs — Le auto si preparano a passi: stesse maglie e stessa trama di sempre, e nessun passo ferma il gioco.
// VECCHIO=<cartella con la versione di prima> confronta anche i numeri, uno per uno.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

let male = 0
const ok = (che, si) => { console.log(si ? 'ok' : 'NO', che); if (!si) male++ }
const firma = (a) => createHash('sha1').update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)).digest('hex').slice(0, 12)
const { leggi } = await import('../src/auto.js'), { forme } = await import('../src/abitacolo.js'), { grana, tesseGrana } = await import('../src/materie-dentro.js')
const file = (n) => { const b = fs.readFileSync(new URL(`../public/auto/${n}`, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }
const d = JSON.parse(fs.readFileSync(new URL('../public/auto/macchine.json', import.meta.url))), dd = JSON.parse(fs.readFileSync(new URL('../public/auto/abitacoli.json', import.meta.url)))

/** Fa girare il generatore e tiene la durata di ogni passo. */
const misura = (g) => { const T = []; let q; do { const t = performance.now(); q = g.next(); T.push(performance.now() - t) } while (!q.done); return [q.value, T] }
const di = (T) => `${T.reduce((a, b) => a + b, 0).toFixed(0)} ms in ${T.length} passi, il più lungo ${Math.max(...T).toFixed(1)} ms`
const dentro = forme(dd, file('abitacoli.bin'))
let [M, T] = misura(leggi(d, file('macchine.bin'), dentro)); console.log('maglie delle auto:', di(T)); const passi = [...T]
ok('8 macchine, tutte coi loro livelli', M.length === 8 && M.every((m, i) => m.nome === d[i].nome && m.livelli.length === d[i].livelli.length && m.livelli.every((g) => g.isBufferGeometry)))
ok('il descrittore non viene cambiato', d.every((m) => m.livelli.every((l) => l.v > 0)))
let G; [G, T] = misura(tesseGrana()); console.log('trama della pelle:', di(T)); passi.push(...T)
ok('chi la chiede dopo riceve la stessa, senza rifarla', grana() === G)
// Il primo giro è a freddo e su un processore occupato un passo può uscire più lungo: conta che il lavoro sia diviso, non un singolo picco.
const lunghi = passi.filter((t) => t > 16).length
ok(`passi oltre un quadro (16 ms): ${lunghi} su ${passi.length}`, lunghi <= 1)
const firme = { trama: firma(G.image.data) }; for (const m of M) m.livelli.forEach((g, l) => { firme[`${m.nome} ${l}`] = Object.values(g.attributes).map((a) => firma(a.array)).join(' ') + ' ' + firma(g.index.array) + JSON.stringify(g.groups) })
if (process.env.VECCHIO) {
  const da = (n) => fs.readFileSync(`${process.env.VECCHIO}/src/${n}`, 'utf8'), s = da('auto.js'), i = s.indexOf('  let o = 0; const M = d.map('), j = s.indexOf('  }) }))', i), k = s.indexOf('function spiana'), z = s.indexOf('const carica')
  const { conGomme } = await import(pathToFileURL(`${process.env.VECCHIO}/src/guarnizioni.js`)), THREE = await import('three'), vecchia = new Function('THREE', 'conGomme', 'RUOTA', 'TARGA', 'd', 'b', 'dentro', `${s.slice(k, z)}\n${s.slice(i, j)}  }) })); return M`)
  const V = vecchia(THREE, conGomme, 2, 4, d, file('macchine.bin'), forme(dd, file('abitacoli.bin'))), prima = { trama: firma((await import(pathToFileURL(`${process.env.VECCHIO}/src/materie-dentro.js`))).grana().image.data) }
  for (const m of V) m.livelli.forEach((g, l) => { prima[`${m.nome} ${l}`] = Object.values(g.attributes).map((a) => firma(a.array)).join(' ') + ' ' + firma(g.index.array) + JSON.stringify(g.groups) })
  const diversi = Object.keys({ ...prima, ...firme }).filter((k) => prima[k] !== firme[k]); ok(`${Object.keys(firme).length} pezzi identici a prima${diversi.length ? ': diversi ' + diversi : ''}`, !diversi.length)
}
console.log(male ? `${male} NO` : 'tutto bene'); process.exit(male ? 1 : 0)
