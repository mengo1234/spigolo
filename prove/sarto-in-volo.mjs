// node prove/sarto-in-volo.mjs   La coda dei corpi della festa col sarto vero su un altro filo, mentre serve anche la pista: quanto aspetta l'ultimo medio, e che nessuno nasca due volte. SRC=cartella/src di un'altra copia per confrontare.
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Worker as Filo } from 'node:worker_threads'
import * as THREE from 'three'
globalThis.fetch = async (f) => new Response(await readFile('public' + f))
globalThis.Worker = class { // l'operaio del browser, fatto con un filo di node (come in sarto-fuori.mjs)
  constructor(u) { this.f = new Filo(`const { parentPort: p, workerData: u } = require('node:worker_threads'), { readFile } = require('node:fs/promises'); globalThis.fetch = async (f) => new Response(await readFile('public' + new URL(f, 'http://prove/').pathname)); globalThis.onmessage = null; globalThis.postMessage = (m, t) => p.postMessage(m, t); const primi = []; p.on('message', (m) => (globalThis.onmessage ? globalThis.onmessage({ data: m }) : primi.push(m))); import(u).then(() => { for (const m of primi) globalThis.onmessage({ data: m }) })`, { eval: true, workerData: String(u) }); this.f.on('message', (data) => this.onmessage({ data })); this.f.on('error', (e) => this.onerror(e)) }
  postMessage(m, t) { this.f.postMessage(m, t) } terminate() { this.f.terminate() }
}
let no = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok ' : 'NO ', n, x); if (!v) no++ }
const da = (f) => import(process.env.SRC ? pathToFileURL(resolve(process.env.SRC, f)) : new URL('../src/' + f, import.meta.url))
const K = await da('persone-corpo.js'), { vesti, TIPI } = await da('persone-guardaroba.js'), S = await da('sarto-fuori.js'), { Persone } = await da('persone.js'); S.apriSarto(); await K.carica()
const DT = 1000 / 45, gente = 60
async function giro(pista) {
  const G = { pronto: true, G: new THREE.Group(), gente: [], loc: { x: 0, z: 0 } }; for (let i = 0; i < gente; i++) G.gente.push({ gruppo: G, riga: i, dist: 6 + i * .3, maglie: [null, null], liv: 2, mix: 1, diPassaggio: Infinity, fraPoco: Infinity, spec: vesti(TIPI[i % TIPI.length], i * 17 + 3), corpo: { x: 6 + i * .3, y: 0, z: 0 } })
  const P = Object.assign(Object.create(Persone.prototype), { Q: { d0: 24, d1: 60, vicini: 26, medi: 60, ms: 3, ombre: 0 }, gruppi: [G], ordine: G.gente, coda: [], fette: [], fetta: null, t: 0, mat: { m: new THREE.MeshBasicMaterial(), d: null }, mondo: null })
  for (const p of G.gente) { p.davanti = true; P.chiedi(p, 1) } const prima = P.senzaCorpo?.(); let fuori = pista, basta = false, volo = 0, doppi = 0, peggio = 0, quadri = 0; const visti = new Set()
  const altri = (async () => { for (let i = 0; !basta && fuori; i++) { const f = S.cuciFuori([{ ...vesti('sciatore', i), riga: 0 }], 0); let r; while (!(r = f.next()).done) await r.value; r.value.dispose() } })() // la pista chiede interi allo stesso sarto
  const t0 = performance.now(); while (G.gente.some((p) => !p.maglie[1]) && performance.now() - t0 < 60e3) { const a = performance.now(); P.t += DT / 1000; P.costruisci(); const c = performance.now() - a; if (quadri++) peggio = Math.max(peggio, c); for (const p of G.gente) for (const q of P.fette) if (q.p === p && p.maglie[q.l]) doppi++; volo = Math.max(volo, P.fette.length); for (const o of G.G.children) visti.add(o); await new Promise((r) => setTimeout(r, DT - c)) }
  const s = (performance.now() - t0) / 1000; basta = true; await altri; return { sipario: prima === true && P.senzaCorpo() === false, s, volo, doppi, peggio, nati: visti.size, quadri }
}
await giro(false) // la prima volta i vestiti vanno ancora tagliati
for (const pista of [false, true]) { const r = await giro(pista), n = pista ? 'mentre la pista chiede i suoi' : 'da soli'; console.log(`   ${n}: ${gente} medi in ${r.s.toFixed(1)} s, ${r.quadri} quadri; insieme dal sarto al massimo ${r.volo}; il quadro più lungo ${r.peggio.toFixed(1)} ms`); ok(`${n}: tutti col corpo, uno a testa`, r.nati === gente && !r.doppi, `${r.nati}`); if (!process.env.SRC) ok(`${n}: il sipario aspetta finché manca un corpo, poi no`, r.sipario), ok(`${n}: più d'uno alla volta`, r.volo > 1 && r.volo <= 4) }
process.exit(no ? 1 : 0)
