// node prove/abito-fuori.mjs — i vestiti di chi serve al banco tagliati dall'operaio sono, numero per numero, quelli tagliati qui; e qui che cosa resta sul filo principale.
// Con un commit (abito-fuori.mjs b5c262e8) confronta anche il codice di allora. L'operaio del browser è fatto con un filo di node.
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Worker as Filo } from 'node:worker_threads'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const allora = process.argv[2]; let SRC = null; if (allora) { SRC = 'prove/uscite/allora-' + allora; mkdirSync(SRC, { recursive: true }); execFileSync('git', ['archive', '--format=tar', '-o', SRC + '/src.tar', allora, 'src']); execFileSync('tar', ['-xf', 'src.tar'], { cwd: SRC }); SRC += '/src' }
let no = 0; const dico = (ok, che) => { if (!ok) no++; console.log((ok ? 'ok ' : 'NO ') + che) }
globalThis.fetch = async (f) => new Response(await readFile('public' + f))
let nati = 0, vivi = 0, guasto = false; const avvisi = []; console.warn = (...q) => avvisi.push(q.join(' '))
globalThis.Worker = class {
  constructor(u) { if (guasto) throw new Error('niente operai'); nati++; vivi++; this.f = new Filo(`const { parentPort: p, workerData: u } = require('node:worker_threads'); globalThis.onmessage = null; globalThis.postMessage = (m, t) => p.postMessage(m, t); const primi = []; p.on('message', (m) => (globalThis.onmessage ? globalThis.onmessage({ data: m }) : primi.push(m))); import(u).then(() => { for (const m of primi) globalThis.onmessage({ data: m }) })`, { eval: true, workerData: String(u) }); this.f.on('message', (data) => this.onmessage?.({ data })); this.f.on('error', (e) => this.onerror?.(e)) }
  postMessage(m, t) { this.f.postMessage(m, t) } terminate() { if (!this.chiuso) { this.chiuso = true; vivi-- } this.f.terminate() }
}
const K = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { CHI } = await import('../src/oste.js'), { Abito, ABITI } = await import('../src/abito-oste.js'), { apriSarto } = await import('../src/sarto-fuori.js')
await K.caricaCorpi()
const impronta = (g) => { const h = createHash('sha1'); for (const n of Object.keys(g.attributes).sort()) { const a = g.attributes[n]; h.update(n + a.array.constructor.name + a.itemSize + a.normalized).update(Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength)) } if (g.index) { const q = Uint32Array.from(g.index.array.subarray(0, g.userData.gradini?.[0][1] ?? g.index.count)); h.update(Buffer.from(q.buffer)) /* solo l'abito intero: le versioni sfoltite in coda le fa solo l'operaio */ }; return h.digest('hex') }
const cuce = async (A, B, i) => { const a = new A(vesti(CHI[i].tipo, CHI[i].seme, CHI[i]), B[i]), f = a.cuce(); let somma = 0, max = 0; for (;;) { const t = performance.now(), r = f.next(), q = performance.now() - t; somma += q; max = Math.max(max, q); if (r.done) break; await r.value } return { h: impronta(a.mesh.geometry), somma, max, punti: a.mesh.geometry.attributes.position.count } }
const tutti = async (A, B) => { const T = []; for (let i = 0; i < CHI.length; i++) T.push(await cuce(A, B, i)); return T }
const dice = (T) => `in tutto ${T.map((q) => q.somma).reduce((a, b) => Math.max(a, b)).toFixed(0)} ms il peggiore, passo più lungo ${Math.max(...T.map((q) => q.max)).toFixed(0)} ms`
const qui = await tutti(Abito, ABITI); dico(nati === 0, 'senza sarto (telefoni) nessun operaio'); console.log('qui: ' + dice(qui) + `, punti ${Math.max(...qui.map((q) => q.punti))}`)
if (SRC) { const D = pathToFileURL(resolve(SRC) + '/'), K0 = await import(new URL('persone-corpo.js', D)), O = await import(new URL('abito-oste.js', D)); await K0.caricaCorpi(); const T = await tutti(O.Abito, O.ABITI); console.log('prima: ' + dice(T)); dico(T.every((q, i) => q.h === qui[i].h), `uguali al codice di prima: ${T.length} vestiti`) }
apriSarto(false); const n0 = nati, fuori = await tutti(Abito, ABITI); console.log('con operaio, sul filo principale: ' + dice(fuori))
dico(nati - n0 === CHI.length, 'un operaio per vestito'); dico(fuori.every((q, i) => q.h === qui[i].h), `operaio e filo principale: ${fuori.length} vestiti identici`); dico(vivi === 0, 'finito il lavoro nessun operaio resta aperto'); dico(!avvisi.length, 'nessun avviso ' + avvisi)
{ const a = new Abito(vesti(CHI[0].tipo, CHI[0].seme, CHI[0]), ABITI[0]); for (const _ of a.cuce()) if (vivi) break; dico(vivi === 0, 'chi smette a metà chiude l\'operaio') } // quando si cambia rifugio
guasto = true; const g = await cuce(Abito, ABITI, 0); dico(g.h === qui[0].h && avvisi.length === 1, 'senza operaio si taglia qui, uguale'); console.log(no ? no + ' NO' : 'TUTTO BENE'); process.exit(no ? 1 : 0)
