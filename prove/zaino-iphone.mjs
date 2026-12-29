// Usa il misuratore della pagina e lo stesso atleta GLTF del gioco.
import assert from 'node:assert/strict'
import { seguiBlocchi } from './memoria-iphone.mjs'
globalThis.window = globalThis
globalThis.CanvasRenderingContext2D = class { getImageData() {} }
seguiBlocchi()
const a = new Uint8Array(65536)
assert.equal(a.constructor, Uint8Array)
assert.equal(a.subarray().constructor, Uint8Array)
assert.equal(a.slice().constructor, Uint8Array)
assert.equal(window.__nati.length, 2, 'il sottoinsieme non alloca un secondo blocco')
const { Uint8BufferAttribute } = await import('three')
assert.equal(new Uint8BufferAttribute([255], 1, true).getX(0), 1)
const { tu, posaIdeale } = await import('./giocatore-nodo.mjs')
assert.equal(typeof tu.zaino.passo, 'function', 'zaino completo con il misuratore attivo')
tu.applica(posaIdeale(0))
const altro = new tu.constructor('tu'), semplice = altro.zaino
altro.metti = () => { throw new Error('prova di errore nel montaggio dello zaino') }
await altro.pronto
assert(altro.atleta && altro.dita.pronte)
assert.equal(altro.zaino, semplice)
assert.equal(semplice.parent, altro.gruppo)
for (let i = 0; i < 60; i++) altro.applica(posaIdeale(i / 60))
assert(semplice.position.length() > 0.5)
delete altro.metti
altro.metti(tu.zaino.tipo, tu.zaino.colori)
assert.equal(semplice.parent, null)
assert.equal(typeof altro.zaino.passo, 'function')
altro.applica(posaIdeale(1))
console.log('Zaino completo, provvisorio per 60 fotogrammi e ripresa con misuratore attivo riusciti')
