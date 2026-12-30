// Chi scia o cammina con una granata in mano, senza essere mai salito su un mezzo, deve avere il fuoco pronto: prima l'incendiaria bruciava senza fiamme. Uso: node prove/fiamme-a-piedi.mjs
import assert from 'node:assert/strict'
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ data: [], addColorStop() {} }), set: () => true }), style: {} }) }
const { Danni } = await import('../src/danni.js')
const prova = (sulMezzo, inMano, guardia = {}) => { const scaldate = [], occhi = [], inc = { caldo: false, scalda(s) { scaldate.push(s); this.caldo = true }, passo(dt, o) { occhi.push(o) } }, sc = { guardia, c: { position: 'camera' } }
  const D = Object.create(Danni.prototype, { inc: { get() { this.inc_ = inc; return inc } } }); D.G = { sc: sulMezzo ? sc : undefined, lista: [] }; const S = { d: { x: 0, z: 0 }, R: { extra: { azione: { scena: sc, granate: { ho: inMano ? { id: 'incendiaria' } : null } } } } }; D.vedi(1 / 60, S); D.vedi(1 / 60, S); return { n: scaldate.length, giusta: scaldate[0] === sc, occhi } }
for (const mezzo of [false, true]) { const p = prova(mezzo, true); assert.equal(p.n, 1, `granata in mano, ${mezzo ? 'già' : 'mai'} stato su un mezzo: il fuoco si prepara una volta`); assert(p.giusta); assert.deepEqual(p.occhi, ['camera', 'camera']); assert.equal(prova(mezzo, false).n, 0, 'mani vuote e nessun mezzo vicino: niente') }
console.log('tutto giusto')
