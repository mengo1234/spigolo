// node prove/sarto-lento.mjs — il sarto carica i corpi mezzo secondo dopo il filo principale: la prima maglia lontana deve cucirla lui lo stesso
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Worker as Filo } from 'node:worker_threads'
const R = fileURLToPath(new URL('../', import.meta.url)).replaceAll('\\', '/'), da = (f) => import(new URL('../src/' + f, import.meta.url)); let guai = 0
console.warn = (...q) => { guai++; console.log('AVVISO', q.join(' ').split('\n')[0]) }
globalThis.fetch = async (f) => new Response(await readFile(R + 'public' + f))
globalThis.Worker = class {
  constructor(u) { this.f = new Filo(`const { parentPort: p, workerData: u } = require('node:worker_threads'), { readFile } = require('node:fs/promises'); globalThis.fetch = async (f) => { await new Promise((r) => setTimeout(r, 500)); return new Response(await readFile('${R}public' + new URL(f, 'http://prove/').pathname)) }; globalThis.onmessage = null; globalThis.postMessage = (m, t) => p.postMessage(m, t); const coda = []; p.on('message', (d) => globalThis.onmessage ? globalThis.onmessage({ data: d }) : coda.push(d)); import(u).then(() => { for (const d of coda) globalThis.onmessage({ data: d }) })`, { eval: true, workerData: String(u) }); this.f.on('message', (d) => this.onmessage({ data: d })); this.f.on('error', (e) => this.onerror(e)) }
  postMessage(m, t) { this.f.postMessage(m, t) } terminate() { this.f.terminate() }
}
const K = await da('persone-corpo.js'), S = await da('sarto-fuori.js'); S.apriSarto(); await K.caricaCorpi()
const { vesti } = await da('persone-guardaroba.js'); const g = S.cuciFuori([{ ...vesti('sciatore', 3, { cappello: true, casco: true }), riga: 0 }], 2); let q; try { while (!(q = g.next()).done) await q.value; console.log('vertici', q.value.attributes.position.count) } catch (e) { console.log('GUASTO', e.message) }
console.log(guai ? 'il sarto ha rinunciato' : 'cucito dal sarto'); process.exit(guai ? 1 : 0)
