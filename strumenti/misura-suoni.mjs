// node strumenti/misura-suoni.mjs [cartella della versione] · i suoni brevi, uno per volta e due volte di fila, dal codice vero in Node:
// durata udibile, livello, picco, scatti, e quanto la seconda volta è identica alla prima (1 = stampino).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import * as A from '../prove/audio-finto.js'
const radice = resolve(isMainThread ? process.argv[2] ?? '.' : workerData.radice), SR = 48000, m = f => import(pathToFileURL(resolve(radice, 'src/' + f)).href)
A.allestisci(resolve(radice, 'public/voci'), 5)
const [{ Suono }, { SuoniGioco }, { suonaUrto, suonaRami }, { ulula, ringhia }, { mozzato }, { Motore }] = await Promise.all(['suono.js', 'suoni-gioco.js', 'urti-suoni.js', 'voci-notte.js', 'male-suoni.js', 'guida-suoni.js'].map(m))
const voci = {
  'conferma (bene)': [s => s.bene(), .8], 'correzione': [s => s.correggi(), .8], 'lastra di ghiaccio': [s => s.lastra(12), 1], 'rulliera del pilone': [s => s.rulliera(1), 1.4],
  'stacco': [s => s.stacco({ v: 14 }), 2], 'atterraggio duro': [s => s.atterra(1.2, { vn: 7, soffice: 0, fondo: 0, secco: .8 }), 2], 'caduta': [s => s.botta({ v: 14 }), 2], 'fiato mozzato': [s => mozzato(s, .8), 2],
  'pedana': [(s, g) => g.pedana(), 1.4], 'gettone': [(s, g) => g.cubo(), .8], 'premio': [(s, g) => g.premio(), 1.6], 'segreto': [(s, g) => g.segreto(), 1.4], 'palla di neve': [(s, g) => g.splat(), .7], 'ruggito yeti': [(s, g) => g.ruggito(), 1.8],
  'urto legno': [s => suonaUrto(s, 'legno', .8), .8], 'urto metallo': [s => suonaUrto(s, 'metallo', .8), 1.4], 'ramo': [s => suonaRami(s, .8), .8], 'ululato': [s => ulula(s), 5], 'ringhio': [s => ringhia(s), 1.4],
}
if (isMainThread) {
  const righe = await Promise.all([0, 1, 2, 3, 4].map(k => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { radice, k } }); w.on('message', ok); w.on('error', no) })))
  console.log('suono'.padEnd(22), 'dura  livello picco scatti uguale'); const tutte = Object.assign({}, ...righe); for (const k of Object.keys(voci)) console.log(tutte[k]); process.exit()
}
const fatte = {}, s = new Suono(); s.avvia(); await s.effetti?.pronti; const g = new SuoniGioco(s), c = s.c; globalThis.setTimeout = () => 0
for (const [k, [f, dura]] of Object.entries(voci).filter((_, i) => i % 5 === workerData.k)) {
  const n = Math.ceil(dura * SR / 128) * 128, prese = []
  for (let v = 0; v < 2; v++) { const L = new Float32Array(n), R = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n); f(s, g); for (let i = 0; i < n; i += 128) c.passo(L, R, i, [[s.g, a, b]]); prese.push(a) }
  const [a, b] = prese, e = A.inviluppo(a, SR), p = Math.max(...e); let da = e.findIndex(x => x > p * .03), al = e.length - 1; while (e[al] < p * .03) al--
  let ab = 0, aa = 0, bb = 0; for (let i = 0; i < n; i++) { ab += a[i] * b[i]; aa += a[i] ** 2; bb += b[i] ** 2 }
  const q = A.misura(a.subarray(da * 480, (al + 1) * 480), SR); fatte[k] = [k.padEnd(22), ((al - da + 1) / 100).toFixed(2), String(q.rms).padStart(7), String(q.picco).padStart(6), String(q.scatti).padStart(4), (ab / Math.sqrt(aa * bb)).toFixed(2).padStart(7)].join(' ')
}
parentPort.postMessage(fatte)
