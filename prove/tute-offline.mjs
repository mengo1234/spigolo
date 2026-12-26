// Dopo vite build. Esegue il service worker del sito, poi carica i corpi del gioco.
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import * as K from '../src/persone-corpo.js'
import { caricaPezze } from '../src/tute-dettagli.js'

const sw = await readFile('dist/sw.js', 'utf8')
const url = 'https://esempio.invalid/spigolo/'
const pezze = ['atleti/paramenti.bin', 'gente/paramenti.bin']
for (const manca of [...pezze, 'gente/persone.bin']) {
  const eventi = {}, location = new URL(url + 'sw.js?audio=ogg')
  const presente = new Set()
  const cache = {
    add: async r => {
      if (r.url === url + manca) throw new Error('senza ' + manca)
      presente.add(r.url)
    },
    put: async r => presente.add(r.url),
  }
  runInNewContext(sw, {
    URL, location,
    self: { location, addEventListener: (k, f) => { eventi[k] = f }, skipWaiting() {} },
    Request: class { constructor(f) { this.url = new URL(f, url).href } },
    caches: { open: async () => cache, match: async r => presente.has(r.url) ? { ok: true } : undefined },
    fetch: async () => ({ ok: true, clone() { return this } }),
  })
  const installazione = eventi.install({ waitUntil: p => p })
  if (!pezze.includes(manca)) {
    await assert.rejects(installazione, /persone.bin/)
    continue
  }
  await installazione
  assert(presente.has(url + 'gente/persone.bin'))
  assert(!presente.has(url + manca))
  assert(presente.has(url + pezze.find(n => n !== manca)))
  let salvataggio, risposta
  eventi.fetch({ request: { url: url + manca, method: 'GET' }, respondWith: p => { risposta = p }, waitUntil: p => { salvataggio = p } })
  await risposta
  await salvataggio
  assert(presente.has(url + manca))
}
console.log('Installazione con finiture mancanti, recupero e rifiuto della cache senza corpi verificati')

let interrotta = true, tentativi = 0
const originale = globalThis.fetch
try {
  globalThis.fetch = async f => {
    if (f.endsWith('paramenti.bin')) throw Error('senza finiture')
    if (f.endsWith('persone.bin')) {
      tentativi++
      if (interrotta) throw Error('senza corpi')
    }
    return new Response(await readFile('public' + f))
  }
  for (const dir of ['/atleti/', '/gente/']) assert.equal(await caricaPezze(dir), undefined)
  const primo = K.carica()
  assert.equal(K.carica(), primo)
  await assert.rejects(primo, /senza corpi/)
  assert.equal(K.pronto(), false)
  interrotta = false
  await Promise.all([K.carica(), K.carica(), K.caricaCorpi()])
  assert(K.pronto())
  assert.equal(tentativi, 2)
} finally { globalThis.fetch = originale }
console.log('Corpi e mani disponibili al secondo tentativo anche senza pannelli opzionali')

// La storia delle richieste è reale. Le sole operazioni di disegno di
// Canvas2D sono sostituite su Node, che non ha un browser incorporato.
globalThis.Path2D = class {}
globalThis.OffscreenCanvas = class {
  getContext() {
    return new Proxy({
      measureText: () => ({width: 20}),
      getImageData: (_, __, w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
    }, {get: (obj, k) => obj[k] ?? (() => {})})
  }
}
globalThis.createImageBitmap = async () => ({close() {}})
try {
  K.misure({tessuto: 32, maschere: 16, pelli: 16})
  let interruzione = true, caricate = 0
  globalThis.fetch = async f => {
    if (f.endsWith('/r5.jpg')) {
      caricate++
      if (interruzione) throw Error('manca una trama')
    }
    return new Response(new Uint8Array(4))
  }
  await assert.rejects(K.caricaTrame(), /manca una trama/)
  interruzione = false
  await Promise.all([K.caricaTrame(), K.caricaTrame()])
  assert.equal(caricate, 2)
  await K.caricaTrame()
  assert.equal(caricate, 2)
  console.log('Ripresa delle trame interrotte senza ricaricarle a ogni richiesta')
} finally {
  globalThis.fetch = originale
  delete globalThis.createImageBitmap
  delete globalThis.OffscreenCanvas
  delete globalThis.Path2D
}
