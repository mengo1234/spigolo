import assert from 'node:assert/strict'
import { Group, Vector3, Quaternion } from 'three'
import { FORME_SCI, formaInScala, FLETTE, taglio, flette } from '../src/attrezzi-forme.js'
import { posaSciLibero, lancioSci } from '../src/sci-in-caduta.js'

let peggio = 0, casi = 0
for (const forma of Object.values(FORME_SCI)) for (const lato of [-1, 1]) for (const curva of [0, .055, -.055]) {
  const F = formaInScala(forma)
  const mondo = { altezza: (x,z) => .21*x - .37*z + curva*z*z }
  const corpo = new Group(), P = new Group(), sci = new Group()
  corpo.add(P); P.add(sci)
  corpo.rotation.set(.35,.25*lato,.15)
  P.rotation.set(1.7,-.9,1.3)
  P.position.set(.1,.4,.35)
  const m = -F.ponte / FLETTE
  P.userData = { sci, lama: { morphTargetInfluences: [m,m,1] } }
  corpo.updateMatrixWorld()
  const angolo = lato * .7, gira = new Quaternion().setFromAxisAngle(new Vector3(0,1,0),angolo)
  lancioSci(sci,{t:1.6},{giro:angolo},1,new Vector3(),new Quaternion(),gira)
  sci.userData.lancio.centro = new Vector3(.35,.012,3.8)
  posaSciLibero(P,F,mondo,1)
  const prima = sci.matrixWorld.clone()
  P.rotation.set(-1.3,.5,.75); corpo.updateMatrixWorld()
  posaSciLibero(P,F,mondo,1)
  assert.ok(prima.elements.every((v,i)=>Math.abs(v-sci.matrixWorld.elements[i]) < 1e-8))
  let minimo = Infinity
  for (let i=0;i<=200;i++) {
    const z = -F.avanti + (F.avanti+F.dietro)*i/200
    const {w,y} = taglio(F,z)
    for (const x of [-w,w]) {
      const p = sci.localToWorld(new Vector3(x,y+m*FLETTE*flette(F,z),z))
      minimo = Math.min(minimo, p.y-mondo.altezza(p.x,p.z))
    }
  }
  peggio = Math.max(peggio,Math.abs(minimo)); casi++
  assert.ok(Math.abs(minimo)<.006, 'appoggio fuori tolleranza '+minimo)
}
console.log(casi,'appoggi, massimo scarto in mm', (1000*peggio).toFixed(2))
