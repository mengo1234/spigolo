// node prove/bordi-rgb.mjs. Three aggiorna il proprio stato come nel gioco.
// Sostituiamo le sole funzioni di WebGL con un registro dei comandi inviati.
import assert from 'node:assert/strict'
import * as T from 'three'
import { WebGLState } from 'three/src/renderers/webgl/WebGLState.js'
import { BORDI } from '../src/paesaggio-misure.js'
import { bordiRGB, soloColore } from '../src/bordi-rgb.js'

function disegnatore() {
  let ultimo
  const chiamate = [], attivi = new Set(), maschera = () => ultimo
  const gl = new Proxy({
    colorMask(...a) { chiamate.push(['colorMask', ...a]); ultimo = a.map(Number).join('') },
    canvas: { width: 21, height: 13 },
    getParameter(k) { return k === 'VERSION' ? 'WebGL 2.0' : k === 'MAX_COMBINED_TEXTURE_IMAGE_UNITS' ? 16 : [1, 2, 3, 4] },
    enable(k) { attivi.add(k); chiamate.push(['enable', k]) },
    disable(k) { attivi.delete(k); chiamate.push(['disable', k]) },
  }, { get(g, k) { return g[k] ??= /^[A-Z]/.test(k) ? k : (...a) => { chiamate.push([k,...a]) } } })
  let f = { samples: 4 }
  const state = WebGLState(gl, { get() {} })
  const r = { state, getContext: () => gl, clear: () => maschera(), getRenderTarget: () => f }
  return { r, attivi, chiamate, maschera, bersaglio: (q) => { f = q } }
}
const m = new T.MeshStandardMaterial(BORDI), o = new T.MeshStandardMaterial(), vetro = new T.MeshStandardMaterial({ transparent: true })
const a = new T.MeshLambertMaterial(BORDI), niente = new T.MeshBasicMaterial({ colorWrite: false })
for (const v of [m,a]) assert(soloColore(v))
for (const v of [o,vetro,niente]) assert(!soloColore(v))
for (const q of [{transparent:true}, {alphaToCoverage:false}, {colorWrite:false}, {blendEquation:T.MinEquation}, {blendEquationAlpha:T.MaxEquation}, {blendSrc:T.ZeroFactor}, {blendDst:T.OneFactor}, {blendSrcAlpha:T.OneFactor}, {blendDstAlpha:T.ZeroFactor}]) assert(!soloColore({...m,...q}))

const { r, attivi, chiamate, maschera, bersaglio } = disegnatore()
const s = r.state, c = s.buffers.color, normali = [s.setMaterial,c.setMask,c.setLocked,c.reset,r.clear]
const usa = (v) => s.setMaterial(v,false)
usa(o)
function blocco(variante) {
  const togli = variante && bordiRGB(r)
  chiamate.length = 0
  for (let i=0; i<128; ++i) {
    usa(i%2 ? m : a)
    assert.equal(maschera(),variante ? '1110' : '1111')
    assert(attivi.has('SAMPLE_ALPHA_TO_COVERAGE'))
    assert.equal(attivi.has('BLEND'),!variante)
  }
  usa(o); assert.equal(maschera(),'1111')
  if (variante) togli()
  return chiamate.length
}
const base = blocco(false), rgb = blocco(true)
assert(rgb <= base)
assert.equal(chiamate.filter(([k]) => k === 'colorMask').length,2)
const togli = bordiRGB(r)
usa(m); usa(vetro); assert.equal(maschera(),'1111'); assert(attivi.has('BLEND'))
usa(m); usa(niente); assert.equal(maschera(),'0000')
usa(m); c.setMask(false); assert.equal(maschera(),'0000')
usa(m); c.setMask(true); assert.equal(maschera(),'1111')
usa(m); c.setLocked(true); usa(m); assert.equal(maschera(),'1111'); assert(attivi.has('BLEND')); c.setLocked(false)
usa(m); assert.equal(r.clear(),'1111')
usa(m); s.reset(); assert.equal(maschera(),'1111')
for (const b of [null, {samples:0}, {samples:2}]) {
  bersaglio({ samples:4 }); usa(a); assert.equal(maschera(),'1110')
  bersaglio(b); usa(a); assert.equal(maschera(),'1111'); assert(attivi.has('BLEND'))
}
bersaglio({samples:4})
Object.freeze(m)
usa(m); assert.equal(maschera(),'1110'); assert.equal(m.blending,T.CustomBlending)
assert.throws(() => usa(Object.create(m,{ depthTest: { get() { throw Error('interruzione') } } })), /interruzione/)
assert.equal(maschera(),'1111')
usa(a); togli(); assert.equal(maschera(),'1111')
assert.deepEqual([s.setMaterial,c.setMask,c.setLocked,c.reset,r.clear],normali)
usa(a); assert(attivi.has('BLEND'))
console.log('Stato, ripristino e quattro campioni verificati. Comandi per un blocco di 128 disegni', { base, rgb })
