// Carica il giocatore reale in Node. Sostituisce solo il disegno delle texture.
// Persone, pesi delle ossa, attrezzi e guanti vengono dai file di produzione.
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import assert from 'node:assert/strict'

registerHooks({
  load(url, o, next) {
    const r = next(url, o)
    if (!url.includes('/src/') || url.includes('node_modules')) return r
    return { ...r, source: r.source.toString().replaceAll('import.meta.env.BASE_URL', "'http://locale/'") }
  }
})
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({width:8, height:8, close(){}})
globalThis.ProgressEvent = class {}
globalThis.matchMedia = () => ({matches:false})
globalThis.fetch = async p => {
  const f = new URL(p.url ?? p, 'http://locale/').pathname
  return new Response(await readFile('public' + f))
}
const gradiente = () => ({addColorStop(){}})
const penna = new Proxy({
  measureText: () => ({width:40}),
  createImageData: (w,h) => ({data:new Uint8Array(w*h*4)}),
  getImageData: (x,y,w,h) => ({data:new Uint8Array(w*h*4)}),
  createLinearGradient: gradiente, createRadialGradient: gradiente
}, { get:(o,k) => o[k] ?? (()=>{}) })
globalThis.document = {fonts:{load:async()=>{}}, createElement:()=>({getContext:()=>penna})}
globalThis.Path2D = class {}
T.TextureLoader.prototype.load = function(url, cb) {
  const t = new T.Texture()
  queueMicrotask(() => cb?.(t))
  return t
}
const { atletiPronti } = await import('../src/atleta.js')
await atletiPronti
const { Sciatore, posaIdeale } = await import('../src/sciatore.js')
const { carica } = await import('../src/mani.js')
await carica()
const tu = new Sciatore('tu')
await tu.pronto
assert(tu.atleta && tu.dita.pronte, 'scheletro e guanti assenti')
export { tu, posaIdeale }
