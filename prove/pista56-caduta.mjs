// node prove/pista56-caduta.mjs · BASE=/tmp/p56-old per misurare il difetto precedente
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { Group } from 'three'

const base = process.env.BASE
if (base) {
  const source = readFileSync(base + '/gente-pista.js')
  registerHooks({ load(url, ctx, next) {
    const r = next(url, ctx)
    return url.endsWith('/src/gente-pista.js') ? { ...r, source } : r
  } })
}
const { AltriSciatori } = await import('../src/gente-pista.js')
const A = Object.create(AltriSciatori.prototype)
A.altezza = () => 0
let casi = 0, scatto = 0, velocita = 0
for (const ritmo of [[1/60],[1/12],[.016,.055,.022,.09,.04]]) for (const lato of [-1,1]) {
  for (const l of [0,.5,1.3,2.4,11]) for (const angolo of [0,Math.PI/2,Math.PI]) {
    for (const nome of ['faccia','schiena','mulinello','rotola','trottola']) {
      const n = { g: new Group(), corpo: new Group(), forma:'scia', stato:'scia', vc:9,
        maglie:[0,1,2].map(() => ({ morphTargetInfluences: new Array(28).fill(0) })) }
      const x = 482, z = -254, dx = Math.sin(angolo), dz = Math.cos(angolo)
      A.posa(n,x,z,0)
      A.butta(n,lato,x-dx*l,z-dz*l)
      n.cade = A.caduta(nome)
      scatto = Math.max(scatto, Math.hypot(n.x-x,n.z-z))
      if (l===2.4) {
        assert(Math.abs(n.fx)<1e-8)
        assert(Math.abs(n.fz-4.5)<1e-8)
      }
      if (!base && l>0 && l!==2.4) assert(n.fx*dx+n.fz*dz>0)
      let f = 0
      while (n.giu<1.6) {
        const dt = ritmo[f++ % ritmo.length], p = n.g.position.clone()
        A.caduto(n,dt,{})
        velocita = Math.max(velocita,n.g.position.distanceTo(p)/dt)
        assert.equal(n.g.position.x,n.x)
        assert.equal(n.g.position.z,n.z)
      }
      casi++
    }
  }
}
console.log({ casi, scatto, velocita })
if (!base) {
  assert.equal(scatto,0)
  assert(velocita<12)
}
