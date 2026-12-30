// Chi scia con gli amici ha un `gruppo` ma non un posto nel paese: se vede un reato resta un testimone, senza errori. node prove/dicerie-gruppo.mjs
import assert from 'node:assert/strict'
const { testimoni, mondo, PISTA } = await import('../src/dicerie-segni.js')
const P = { t: 10, gruppi: [] }, n = (i, x, altro) => ({ i, ruolo: 'scia', vivo: true, giu: false, x, z: 0, y: 0, yaw: -Math.PI / 2, vc: 5, stato: 'scia', ...altro })
const prima = PISTA.lista
try {
  PISTA.lista = () => [n(1, 5, { gruppo: { amici: [2, 3] } }), n(2, 6, { gruppo: null }), n(3, 7, { gruppo: { amici: [1] }, bimbo: true })]
  assert.equal(testimoni(P, 'spavento', 0, 0, 60), 2) // i due adulti, mai chi è piccolo
  assert.ok(mondo(P).D.size > 0)
} finally { PISTA.lista = prima }
console.log('dicerie-gruppo ok')
