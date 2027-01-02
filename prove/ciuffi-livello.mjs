// L'erba nelle conche delle esplosioni: se la qualità sale a partita cominciata il posto deve bastare. Prima: 160 ciuffi in 144 posti, e la scheda grafica rifiutava il disegno. node prove/ciuffi-livello.mjs
import './giocatore-nodo.mjs'
import assert from 'node:assert/strict'
const { Group } = await import('three'), { Incendio, INCENDIO } = await import('../src/incendio.js'), { qualita, metti } = await import('../src/qualita.js')
const scegli = (n) => { metti(n); for (const f of qualita.avvisi()) f() }
const livelli = ['leggera', 'media', 'alta', 'ultra', 'estrema'], M = { altezza: () => 0, mossa: null, urti: null }
for (const da of livelli) for (const a of livelli) {
  scegli(da); const I = Object.assign(Object.create(Incendio.prototype), { scena: new Group(), M, segni: [] }); I.erba(); scegli(a)
  for (let i = 0; i < 12; i++) I.prato({ userData: { x: i * 9, z: 0 } }, 2)
  assert(I.ciuffi.count <= I.ciuffi.instanceMatrix.count, `${da} → ${a}: ${I.ciuffi.count} ciuffi in ${I.ciuffi.instanceMatrix.count} posti`); assert.equal(I.ciuffi.count, INCENDIO.segni * INCENDIO.ciuffi)
}
console.log('Ciuffi nelle conche: il posto basta a ogni cambio di livello · tutto giusto')
