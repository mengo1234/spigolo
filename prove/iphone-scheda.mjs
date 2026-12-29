// Il contatore di iphone-servi: un secondo contesto resta vivo mentre il primo si riprende.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const sorgente = readFileSync(new URL('./iphone-servi.mjs', import.meta.url), 'utf8')
const righe = []
let conta
class Scheda {
  canvas = new EventTarget()
  bindBuffer() {}
  bindTexture() {}
  bindRenderbuffer() {}
  texStorage2D() {}
  bufferData() {}
  renderbufferStorage() {}
  carica() {
    this.bindBuffer(1, {}); this.bufferData(1, 1048576)
    this.bindTexture(1, {}); this.texStorage2D(1, 1, 33323, 1024, 1024)
    this.bindRenderbuffer(1, {}); this.renderbufferStorage(1, 32856, 1024, 1024)
  }
}
runInNewContext(sorgente.slice(sorgente.indexOf('const SPIA'), sorgente.indexOf('http.createServer')) + '\nSPIA()', {
  navigator: { sendBeacon: (_, s) => righe.push(s) }, addEventListener() {}, WebGL2RenderingContext: Scheda,
  document: { getElementById() {} }, console: { warn() {}, error() {} }, innerWidth: 0, innerHeight: 0,
  devicePixelRatio: 1, performance, requestAnimationFrame() {}, setInterval(f) { conta = f }
})
function verifica(n) {
  righe.length = 0
  conta()
  for (const [tipo, mb] of [['vertici',1], ['immagini',2], ['fogli',4]]) {
    assert(righe.some(r => r.startsWith('PESO '+tipo+' '+n*mb+' MB in '+n+' ')), 'conteggio errato per '+tipo)
  }
}
const a = new Scheda(), b = new Scheda()
a.carica(); b.carica(); verifica(2)
a.canvas.dispatchEvent(new Event('webglcontextlost')); verifica(1)
a.carica(); verifica(2)
a.canvas.dispatchEvent(new Event('webglcontextlost')); verifica(1)
b.canvas.dispatchEvent(new Event('webglcontextlost')); verifica(0)
console.log('Nessuna risorsa contata due volte al ripristino, seconda scheda intatta')
