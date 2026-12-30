// Dopo vite build. Esegue il service worker del sito, poi carica i corpi del gioco.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import * as K from '../src/persone-corpo.js'
import { caricaPezze } from '../src/tute-dettagli.js'
import { Copie, lavoratore, BASE as url } from './finto-sw.js'

const sw = await readFile('dist/sw.js', 'utf8')
const pezze = ['atleti/paramenti.bin', 'gente/paramenti.bin', 'gente/rifiniture.bin']
for (const manca of [...pezze, 'gente/persone.bin']) {
  const copie = new Copie(); let guasta = true
  const L = lavoratore(sw, copie, { rete: async (f) => { if (guasta && f === manca) throw new Error('senza ' + manca); return readFile('dist/' + (f || 'index.html')) } })
  const presente = { has: (u) => [...copie.tutte.values()].some((m) => m.has(u)) }, installazione = L.installa()
  if (!pezze.includes(manca)) {
    await assert.rejects(installazione, /persone.bin/)
    continue
  }
  await installazione
  assert(presente.has(url + 'gente/persone.bin'))
  assert(!presente.has(url + manca))
  assert(presente.has(url + pezze.find(n => n !== manca)))
  guasta = false; await L.chiedi(manca)
  assert(presente.has(url + manca))
}
console.log('Installazione con finiture mancanti, recupero e rifiuto della cache senza corpi verificati')

let interrotta = true, tentativi = 0
const originale = globalThis.fetch
try {
  globalThis.fetch = async f => {
    if (/(paramenti|rifiniture).bin$/.test(f)) throw Error('senza finiture')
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
  K.comune.scritte.value ??= {image: {data: new Uint8Array(1024 * 4096 * 4)}} // nel gioco il foglio delle scritte c'è già; senza pagina no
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
