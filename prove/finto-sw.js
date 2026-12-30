// Un browser finto per il service worker generato: le copie sul dispositivo stanno in una Map, il sito è la cartella dist.
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { webcrypto } from 'node:crypto'
export const BASE = 'https://esempio.invalid/spigolo/'
const chiave = (r) => new URL(typeof r === 'string' ? r : r.url, BASE).href.split('?')[0]
export class Copie { // caches
  tutte = new Map()
  async open(n) { if (!this.tutte.has(n)) this.tutte.set(n, new Map()); const m = this.tutte.get(n); return { m, match: async (r) => m.get(chiave(r))?.clone(), put: async (r, x) => void m.set(chiave(r), x) } }
  async keys() { return [...this.tutte.keys()] } async delete(n) { return this.tutte.delete(n) }
  async match(r) { for (const m of this.tutte.values()) if (m.has(chiave(r))) return m.get(chiave(r)).clone() }
}
/** sorgente: il testo di sw.js; rete(nome) → byte del file, oppure lancia. */
export function lavoratore(sorgente, copie, { audio = 'ogg', rete = async (f) => readFile('dist/' + (f || 'index.html')) } = {}) {
  const eventi = {}, conto = { rete: 0, salti: 0 }, location = new URL(`${BASE}sw.js?audio=${audio}`)
  runInNewContext(sorgente, { URL, location, Response, Headers, Uint8Array, crypto: webcrypto, caches: copie, Request: class { constructor(u) { this.url = new URL(u, BASE).href } }, fetch: async (r) => { conto.rete++; return new Response(await rete(decodeURIComponent(chiave(r).slice(BASE.length)))) }, self: { location, clients: { claim() {} }, skipWaiting() { conto.salti++ }, addEventListener: (k, f) => { eventi[k] = f } } })
  const chiama = (k, e = {}) => new Promise((ok, no) => eventi[k]({ ...e, waitUntil: (p) => p.then(ok, no) }))
  return { conto, installa: () => chiama('install'), attiva: () => chiama('activate'), messaggio: (data, porta) => { let p; eventi.message({ data, ports: [porta], waitUntil: (q) => { p = q } }); return p }, chiedi: async (f) => { let r, s; eventi.fetch({ request: { url: BASE + f, method: 'GET' }, respondWith: (p) => { r = p }, waitUntil: (p) => { s = p } }); r = await r; await s; return r } }
}
