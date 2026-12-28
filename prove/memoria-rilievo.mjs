// Il rilievo con le dimensioni di Racines e i tre cicli della carta vicina, anche se interrotti.
// Lo schermo è sostituito da una lettura ripetibile. Texture e eventi dispose sono quelli di three.js.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { Lontano } from '../src/lontano.js'
import { Rilievo, RILIEVO } from '../src/rilievo.js'
import { regolaAspetto } from '../src/aspetto.js'
const leggi = async n => JSON.parse(await readFile('public/racines/' + n + '.json', 'utf8'))
const { lontano: L } = await leggi('paesaggio'), M = await leggi('mappa'), misura = process.argv.includes('--misura')
let letto = false
const r = {
  getRenderTarget() { return null }, setRenderTarget() {}, render() {},
  readRenderTargetPixels(x, a, b, w, h, d) {
    if (letto) for (let k = 0; k < w * h; k++) { d[k * 4] = k % 256; d[k * 4 + 1] = (k >> 4) % 256 }
  }
}
const ap = { r, M, q: new Float32Array(M.w * M.h), min: [M.x0, M.z0], max: [M.x0 + M.w * M.passo, M.z0 + M.h * M.passo] }
const P = ap.paesaggio = { ap, LW: L.w, LP: L.passo, L0: L.x0, lon: new Float32Array(L.w * L.w), U: {} }
for (const si of [false, true]) {
  letto = si
  P.lon.fill(132.5)
  P.lontano = new Lontano(P)
  const d = P.lontano.H
  for (let k = 0; k < d.length; k++) {
    const delta = si ? (k % 256 * 256 + ((k >> 4) % 256)) / 65535 * 256 - 128 : 0
    assert.equal(d[k], Math.fround(132.5 + delta))
    assert.equal(P.lon[k], d[k])
  }
}
const R = new Rilievo(ap)
R.aggiorna()
R.aggiorna()
assert.equal(R.larga.fatte, 64)
const c = R.vicina
assert.equal(c.fatte, 1)
const copie = (P.lontano.H === P.lon ? 0 : P.lon.byteLength) + (c.alte.image.data === ap.q ? 0 : ap.q.byteLength)
const fine = new Set()
function segui() {
  const oggetti = [c.rt, c.alte, c.larghe, c.maglia.material, c.maglia.geometry]
  for (const o of oggetti) o.addEventListener('dispose', () => { assert(!fine.has(o)); fine.add(o) })
  return oggetti
}
const prima = segui()
regolaAspetto(null, { rilievo: 1024 })
assert.equal(c.fatte, 0)
console.log('Copie di quote in byte', copie, '· oggetti rilasciati al cambio', fine.size, 'su', prima.length)
if (!misura) {
  assert.equal(copie, 0)
  assert.equal(fine.size, prima.length)
  assert.equal(c.scena, null)
  assert.equal(RILIEVO.uRilievo.value, null)
}
R.aggiorna()
const dopo = segui()
assert.equal(c.rt.width, 1024)
R.aggiorna(true)
assert.equal(c.fatte, 64)
assert.equal(RILIEVO.uRilOk.value, 1)
assert.equal(c.rt.texture, RILIEVO.uRilievo.value)
assert(!fine.has(c.rt))
assert(dopo.slice(1).every(o => fine.has(o)))
regolaAspetto(null, { rilievo: 0 })
assert(fine.has(dopo[0]))
console.log('Quote integre, rifacimento della carta e spegnimento riusciti')
