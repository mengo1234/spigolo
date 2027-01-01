// Con calma da soli, di corsa se ricercati o con gente vicino: node prove/fretta.mjs
import assert from 'node:assert/strict'
import { diFretta, ritmo, SVELTO, VICINI } from '../src/fretta.js'
const d = { x: 10, z: 10 }
assert.equal(diFretta(d), false); assert.equal(diFretta(d, { stelle: 1 }), true); assert.equal(diFretta(d, { pericolo: true }), true)
assert.equal(diFretta(d, { gente: [{ x: 10 + VICINI - 1, z: 10 }] }), true); assert.equal(diFretta(d, { gente: [{ x: 10 + VICINI + 1, z: 10 }] }), false)
let v = 1, max = 0; for (let i = 0; i < 60; i++) { const p = v; v = ritmo(v, true, 1 / 60); max = Math.max(max, v - p) } assert.equal(v, SVELTO); assert.ok(max < 0.07); for (let i = 0; i < 60; i++) v = ritmo(v, false, 1 / 60); assert.equal(v, 1)
console.log('fretta: giusto')
