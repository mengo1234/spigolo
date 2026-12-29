import assert from 'node:assert/strict'
import { cadenza } from './cadenza62.mjs'
for(const fps of [30,45,60]) {
  const c=cadenza(Array(fps*10).fill(1000/fps))
  assert.equal(c.minimo,fps)
  assert.equal(c.fps30.oltre,0)
  assert.equal(c.fps45.oltre,fps<45?fps*10:0)
}
const tempi=Array(600).fill(16.67)
tempi.splice(298,2,240,50)
const c=cadenza(tempi)
assert.equal(c.pause200,1)
assert.equal(c.fps30.serie,2)
assert.ok(c.minimo<46 && c.minimo>40)
assert.equal(cadenza([501,1500,16]).minimo,0)
assert.throws(()=>cadenza([10,NaN]))
assert.throws(()=>cadenza([5,90]))
console.log('Verificati 30, 45, 60 Hz, scatti e pause')
