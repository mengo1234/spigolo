// La semplificazione del programma non deve mai decidere un confronto incerto. node prove/divide45-test.mjs
import assert from 'node:assert'
import fs from 'node:fs'
import { decidi as d } from './divide45.js'
assert.equal(d('vFronda>.5 && vFronda<1.', { vFronda: [2.9, 3.3] }), 'true && vFronda<1.') // «1.» non si tocca: meglio lento che sbagliato
assert.equal(d('abs(vFronda)<.05 ? a : b', { vFronda: [-.0101, .0001] }), 'true ? a : b')
assert.equal(d('abs(vFronda)<.05', { vFronda: [-1, 1] }), 'abs(vFronda)<.05')
assert.equal(d('vMapUv.x>1.9', { 'vMapUv.x': [0, 1] }), 'false')
assert.equal(d('vMapUv.x>1.9', { vFronda: [0, 1] }), 'vMapUv.x>1.9')
// tutti i confronti veri del bosco, contro il conto fatto a mano sui bordi e in mezzo
const src = fs.readFileSync(new URL('../src/alberi.js', import.meta.url), 'utf8'), casi = [...new Set(src.match(/(?:abs\(vFronda\)|vFronda|vMapUv\.[xy])[<>]-?\d*\.?\d+(?![\w.])/g))]
const L = { lama: { vFronda: [2.89, 3.31], 'vMapUv.x': [1.99, 3.01], 'vMapUv.y': [-1e-4, 1.01] }, legno: { vFronda: [-.0301, .0001], 'vMapUv.x': [.62, .76], 'vMapUv.y': [0, .33] }, sagoma: { vFronda: [-1, -.1], 'vMapUv.x': [0, 1], 'vMapUv.y': [0, 1] } }
for (const k in L) { let decisi = 0
  for (const c of casi) { const r = d(c, L[k]); if (r !== 'true' && r !== 'false') continue; decisi++; const n = c.match(/vFronda|vMapUv\.[xy]/)[0], [a, b] = L[k][n]
    for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200; assert.equal(new Function('v', 'abs', 'return ' + c.replace(n, 'v'))(x, Math.abs), r === 'true', `${k}: ${c} a ${x}`) } }
  console.log(k, 'confronti decisi', decisi, 'su', casi.length) }
console.log('ok')
