// node prove/copertina-iphone.mjs
// Giocatore e scena del gioco, comandi di disegno contati senza driver WebGL.
import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera } from 'three'
import { WebGLProperties } from 'three/src/renderers/webgl/WebGLProperties.js'
import { Guardia } from '../src/guardia.js'
import { AvvioIphone } from '../src/avvio-iphone.js'
const { tu } = await import('./giocatore-nodo.mjs')
globalThis.document.body = { dataset: { schermo: 'casa' }, classList: { contains: () => false } }
const { Scena } = await import('../src/scena.js')
const s = new Scene(), c = new PerspectiveCamera()
s.add(tu.gruppo)
let quanti = 0, massimo = 0, facce = 0, tentativi = 0, iniziale = 0
const gl = { isContextLost: () => false, fenceSync: () => null }
const r = {
  domElement: new EventTarget(), info: { programs: [], reset() { quanti = 0 } },
  getContext: () => gl, properties: WebGLProperties(),
  getRenderTarget: () => null, setRenderTarget() {}, compile() {},
  async compileAsync(gruppo) { gruppo.traverse(() => {}) },
  initTexture(t) { r.properties.get(t).__webglTexture = {} },
  renderBufferDirect() { quanti++ }
}
const guardia = new Guardia(r)
const scena = Object.assign(Object.create(Scena.prototype), {
  s, c, r, tu, mondo:{}, maestro:{}, modo:'casa', guardia, macchina:{apple:true}, crono:{stop(){}},
  iphone: new AvvioIphone(r,guardia), lavori:[], bloccaQualita:true,
  passo() { this.disegna(0) },
  ritrae() {
    tentativi++
    facce = 0
    s.traverseVisible(o => {
      if (!o.material) return
      for (const m of [o.material].flat()) { r.renderBufferDirect(c, s, o.geometry, m, o); facce++ }
    })
    if (guardia.anteprima || guardia.ripresa) massimo = Math.max(massimo, guardia.nuovi)
    if (guardia.anteprima) iniziale = Math.max(iniziale, quanti)
  }
})
await scena.copertina()
assert(guardia.libera)
assert(iniziale > 0 && iniziale <= 5)
scena.disegna(0)
assert.equal(quanti, facce)
const piena = quanti, quadri = tentativi - 1
assert(piena > iniziale)
r.domElement.dispatchEvent(new Event('webglcontextlost'))
scena.disegna(0)
assert.equal(quanti, 0)
r.properties = WebGLProperties()
r.domElement.dispatchEvent(new Event('webglcontextrestored'))
for (let i = 0; i < 80 && guardia.ripresa; i++) scena.disegna(0)
assert(!guardia.ripresa && guardia.libera)
assert(massimo <= 5)
scena.disegna(0)
assert.equal(quanti, piena)
console.log('Copertina: %d disegni completi, %d quadri nascosti con al massimo %d disegni ciascuno, %d al ritorno', piena, quadri, iniziale, quanti)
