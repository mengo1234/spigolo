// Un corpo che gira nella neve continua a traslare. Il freno deve
// smorzare solo la rotazione attorno alla normale, anche sul ripido.
import assert from 'node:assert/strict'
import { Cedimento } from '../src/cedimento.js'
import { Vector3 } from 'three'
const masse = [11,11,14,9,9,5.5,2.4,2.4,1.4,1.4,7,7,4.5,4.5]
const massa = masse.reduce((a,b)=>a+b)
const medio = punti => punti.reduce((a,b,i)=>a.addScaledVector(b,masse[i]/massa),new Vector3())
for(const pendio of [0,.3,.6]) for(const giro of [-12,-2,0,2,12]) {
  const N = new Vector3(0,1,pendio).normalize()
  const p = masse.map((_,i)=>new Vector3(Math.sin(i)*.45,.1,Math.cos(i)*.73))
  const centro = medio(p), traslazione = new Vector3(.06,-.02,.04)
  const tangenti = p.map(q=>new Vector3().crossVectors(N,q.clone().sub(centro)))
  const o = p.map((q,i)=>q.clone().sub(traslazione).addScaledVector(tangenti[i],-giro/120))
  const corpo = {p:p.flatMap(q=>q.toArray()),o:o.flatMap(q=>q.toArray()),colpi:3}
  Cedimento.prototype.frenaAvvitamento.call(corpo,N.x,N.y,N.z,massa)
  const passi = p.map((q,i)=>q.clone().sub(new Vector3().fromArray(corpo.o,i*3)))
  assert(medio(passi).distanceTo(traslazione)<1e-10)
  for(const [i,t] of tangenti.entries()){
    const relativo = passi[i].sub(traslazione)
    const omega = relativo.dot(t)*120/t.lengthSq()
    assert(Math.abs(relativo.dot(N))<1e-10)
    assert(Math.abs(omega)<=4+1e-10)
    assert(giro ? omega/giro>0 && omega/giro<1 : Math.abs(omega)<1e-10)
  }
}
console.log('15 casi, quantità di moto invariata e rotazione smorzata senza inversioni')
