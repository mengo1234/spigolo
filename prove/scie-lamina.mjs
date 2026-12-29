// Neve sollevata in pista su una discesa con pendenza trasversale.
import assert from 'node:assert/strict'
import { Scie } from '../src/scie.js'
import { GRANELLO } from '../src/spruzzi.js'
const h = (x,z) => 12 + .22*x - .32*z
let n = 0
for (const curva of [-1,1]) for (const taglia of [.7,1]) for (const tavola of [false,true]) {
  const chi = {}, flusso = []
  let centro = 0
  const spruzzi = {
    scorre(...args) { if (args.length) flusso.push(args) },
    lancia(x,y,z,vx,vy,vz,d,tipo,suolo) {
      n++
      assert.equal(Math.sign(x),curva)
      assert.ok(Math.abs(y-h(x,z)-(tipo===GRANELLO?.04:.1)) < 1e-8)
      assert.ok(Math.abs(suolo-h(x,z)+(tipo===GRANELLO?.06:.03)) < 1e-8)
      assert.ok(centro-z <= .9*taglia)
    }
  }
  const scie = Object.assign(Object.create(Scie.prototype), {
    tr:{aggiungi(){}}, mondo:{altezza:h,spruzzi}, penne:new WeakMap(), pesta:new Map()
  })
  const o = {v:12,dist:2,curva,tavola,taglia}
  for (centro of [0,.24,.48,.72]) scie.segna(chi,.02,0,centro,0,o)
  assert.ok(Math.abs(flusso.at(-1)[1]+.32*.24)<1e-8)
  scie.alza(chi)
  scie.segna(chi,.02,0,1,0,o)
  assert.equal(flusso.at(-1)[1],0)
}
assert(n>0)
console.log('Scie su neve inclinata, entrambe le curve, due taglie, sci e tavola')
