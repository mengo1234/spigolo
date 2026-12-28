import assert from 'node:assert/strict'
import { Group } from 'three'
import { Barriere } from '../src/barriere.js'
import { posaCaduta, aTerra, stileDi, cadi } from '../src/caduta.js'
import { torsione } from '../src/inerzia-caduta.js'
import { cadutaTavola } from '../src/tavola-cade.js'
import { DiscesaTavola } from './tavola-finta.js'
const scena = new Group()
scena.userData.muri = [{tipo:'guardrail', p:[[-5,0],[5,0]]}]
const B = new Barriere(scena, () => 0)
for (const attrezzo of ['sci','tavola']) for (const lato of [-1,0,1]) {
  const rotta = lato * .53, d = { x: .6*Math.sin(rotta), z: .69-.6*Math.cos(rotta), rotta, attrezzo,
    v:18, eventi:[], cade:true, spigolo:0, modo:'schiaffo' }
  assert(B.ferma(d,0,.69,1/30))
  const c = d.caduta
  assert(c?.urto && d.z >= .38)
  assert.equal(d.rotta,rotta)
  assert(Math.cos(c.direzione)<0)
  assert(Math.abs(d.v - Math.hypot(.78*18*Math.sin(rotta), .11*18*Math.cos(rotta))) < .001)
  for (let i=0; i<720 && d.caduta; i++) {
    aTerra(d,1/60)
    const giro = torsione(c,stileDi(c))
    assert(Math.abs(giro)<1 && (lato ? giro*lato<0 : giro===0))
    const C = posaCaduta({},c).caduto
    if(C) assert([...C.a,...C.su,...C.fr,...C.p.flat(),...C.m.flat()].every(Number.isFinite))
    assert(Math.abs(cadutaTavola(c,1).gira)<=95)
  }
  assert(!d.caduta)
}
const tavola = new DiscesaTavola({cade:true})
tavola.mondo.barriere = B
Object.assign(tavola,{z:.6,v:18,rotta:0})
tavola.passo(null,1/30)
assert(tavola.caduta && tavola.z>=.38)
for (const modo of ['schiaffo','rimbalzo','trottola']) for (const v of [0,4,12,30]) {
  const d = {v,rotta:0,spigolo:0,modo,cade:true,eventi:[]}
  cadi(d,'scontro',1)
  const c=d.caduta
  for(let i=0;i<204;i++){
    c.t=i/60
    assert(Math.abs(torsione(c,stileDi(c)))<1)
    assert(Math.abs(cadutaTavola(c,1).gira)<=95)
  }
}
console.log('Urti contro barriera, componente tangente, assenza di giri completi su sci e tavola')
