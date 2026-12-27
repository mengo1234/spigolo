// node prove/sarto-fuori.mjs — corpi, vestiti e figure costruiti dagli operai sono, numero per numero, quelli costruiti qui.
// Con SRC=cartella/src/ confronta anche il codice di un'altra revisione (quello di prima) con quello di adesso.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Worker as Filo } from 'node:worker_threads'

const come = process.argv[2]
if (!come) {
  const corri = (q, src) => JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), q], { env: { ...process.env, SRC: src ?? '' }, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'inherit'] }))
  const qui = corri('qui'), fuori = corri('fuori'); assert.equal(fuori.chieste, true, 'gli operai non hanno lavorato'); assert.deepEqual(fuori.impronte, qui.impronte); console.log(`operai e filo principale: ${Object.keys(qui.impronte).length} maglie identiche`)
  if (process.env.SRC) { const prima = corri('qui', process.env.SRC); assert.deepEqual(qui.impronte, prima.impronte); console.log(`prima e adesso: ${Object.keys(prima.impronte).length} maglie identiche`) }
  process.exit(0)
}
const da = (f) => import(new URL(f, process.env.SRC ? pathToFileURL(resolve(process.env.SRC) + '/') : new URL('../src/', import.meta.url)))
console.warn = (...q) => { process.stderr.write(q.map(String).join(' ') + '\n'); if (/sarto|officina|folla/.test(q[0])) process.exit(1) }
globalThis.fetch = async (f) => new Response(await readFile('public' + f))
let chieste = 0
if (come === 'fuori') globalThis.Worker = class { // l'operaio del browser, fatto con un filo di node
  constructor(u) { this.f = new Filo(`const { parentPort: p, workerData: u } = require('node:worker_threads'), { readFile } = require('node:fs/promises'); globalThis.fetch = async (f) => new Response(await readFile('public' + new URL(f, 'http://prove/').pathname)); globalThis.onmessage = null; globalThis.postMessage = (m, t) => p.postMessage(m, t); const primi = []; p.on('message', (m) => (globalThis.onmessage ? globalThis.onmessage({ data: m }) : primi.push(m))); import(u).then(() => { for (const m of primi) globalThis.onmessage({ data: m }) })`, { eval: true, workerData: String(u) }); this.f.on('message', (data) => this.onmessage({ data })); this.f.on('error', (e) => this.onerror(e)) }
  postMessage(m, t) { chieste++; this.f.postMessage(m, t) } terminate() { this.f.terminate() }
}
const K = await da('persone-corpo.js'), { vesti } = await da('persone-guardaroba.js'), { officina: O } = await da('folla.js'), A = await da('figure-azione.js'), { mosseSoccorso } = await da('figure-soccorso.js')
const { scarponiPista } = await da('corpi-pista.js')
let cuciFuori = K.cuciPiano
if (come === 'fuori') { const s = await da('sarto-fuori.js'); s.apriSarto(); cuciFuori = s.cuciFuori; (await da('officina.js')).apriOfficina() }
const impronte = {}, segna = (nome, g) => { const h = createHash('sha1'), giu = (a) => h.update(a.constructor.name).update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); for (const n of Object.keys(g.attributes).sort()) giu(g.attributes[n].array); if (g.index) giu(g.index.array); for (const n of ['position', 'normal']) for (const m of g.morphAttributes[n] ?? []) giu(m.array); if (g.userData.zone) giu(Uint16Array.from(g.userData.zone)); impronte[nome] = h.digest('hex') }
const cuci = async (nome, persone, l) => { const f = cuciFuori(persone, l); let r; while (!(r = f.next()).done) await r.value; segna(nome, r.value) }
await K.carica()
const TIPI = ['sciatore', 'sciatrice', 'bambino', 'bambina', 'maestro', 'montanaro', 'tirolese', 'tirolesina', 'bagnina', 'bagnino'], gente = []
for (const [i, t] of TIPI.entries()) for (const casco of [false, true]) { try { gente.push([`${t}${casco ? ' col casco' : ''}`, { ...vesti(t, i * 17 + 3, { cappello: true, casco }), riga: gente.length }]) } catch { /* un tipo che non c'è */ } }
for (const [n, p] of gente) for (let l = 0; l < 4; l++) await cuci(`${n} ${l}`, [p], l)
for (const l of [3, 2]) await cuci(`tutti insieme ${l}`, gente.map(([, p]) => p), l)
for (const [i, tavola] of [[4, false], [5, true], [6, false]]) { const s = vesti(i % 2 ? 'sciatrice' : 'sciatore', i * 7 + 3, { cappello: true, casco: true }); s.scala *= .96; s.capi = [...s.capi.filter((c) => c.n !== 'scarponi'), scarponiPista(s.forma, s.scala, 1, tavola)]; for (const l of [0, 1]) await cuci(`in pista ${i} ${l}`, [{ ...s, riga: 3 }], l) } // la foggia degli scarponi è una funzione
for (const l of [0, 1]) for (const su of ['corpo_uomo', 'corpo_donna']) await cuci(`in costume ${su} ${l}`, [{ capi: [su, 'testa_tu', 'mani'].map((n) => ({ n, posto: 0, disegno: 7, su })), forma: { donna: su === 'corpo_donna' ? 1 : 0, nudo: 1 }, riga: 0 }], l)
const forme = new Map(), corpiDi = (s) => (s === 'servizio' ? [0, 2, 1].map((i) => [i, { ...O.CORPI[i], zaino: false }]) : [0, 1, 5].map((i) => [i, O.CORPI[i]])), serie = { spavento: (C) => (C.tavola ? A.mosseSpaventoTavola() : A.mosseSpavento()), servizio: A.mosseServizio, soccorso: mosseSoccorso }
for (const s of ['spavento', 'servizio', 'soccorso']) { const corpi = corpiDi(s); forme.clear(); if (come === 'fuori') await A.preparaFigure(corpi, s, forme); else for (const [i, C] of corpi) for (let l = 0; l < 3; l++) forme.set(`${i}:${l}`, O.conMosse(C, serie[s](C), l)); for (const [k, g] of forme) segna(`${s} ${k}`, g) }
{ // i gusci degli oggetti, e dove poggiano i cappelli
  const { forgia } = await da('gusci.js'), B = await da('berretti.js'), THREE = await import('three'), fucina = come === 'fuori' ? (await da('sarto-fuori.js')).forgiaFuori : forgia
  for (const [n, G] of [['sfera', new THREE.SphereGeometry(.12, 40, 30)], ['toro', new THREE.TorusGeometry(.1, .03, 24, 60)], ['tazza', new THREE.LatheGeometry([[0, -.06], [.04, -.06], [.04, .08], [.036, .08], [.035, -.05], [0, -.05]].map((p) => new THREE.Vector2(...p)), 24)]]) for (const q of [undefined, { vertici: 24, parti: 1 }]) { const T = [], P = G.attributes.position, h = createHash('sha1'); for (const i of G.index.array) T.push(P.getX(i), P.getY(i), P.getZ(i)); const f = fucina(T, q); let r; while (!(r = f.next()).done) await r.value; h.update(String(r.value.raggio)); for (const g of r.value.gusci) h.update(String(g.r)).update(Buffer.from(Float64Array.from(g.P).buffer)); impronte[`guscio ${n} ${q ? 1 : 0}`] = h.digest('hex') }
  const V = new Float64Array(40000); for (let i = 0; i < V.length; i++) V[i] = i % 2 ? B.versoY(i * .37 - 900, -.07 + i % 97 * .002) : B.suTesta(i * .11 - 50, i % 53 * .05, .01)[i % 3]; impronte.testa = createHash('sha1').update(Buffer.from(V.buffer)).digest('hex')
}
process.stdout.write(JSON.stringify({ impronte, chieste: chieste > 50 }), () => process.exit(0))
