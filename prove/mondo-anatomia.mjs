// Tessuto a riposo, prima della posa. Verifica gli spessori e il verso
// delle normali con differenze finite sui due lati della figura.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { sagomaGamba } from '../src/taglio-gambe.js'
const applica = (p,n=[0,0,-127]) => {
  const q = p.toArray()
  sagomaGamba(q,n,0)
  return new Vector3(...q)
}
let errore=0, contati=0, minimo=Infinity
for(const x of [.027,.068,.091,.101,.136,.168,.193]) for(const z of [-.112,-.071,-.034,-.01]) {
  for(let mm=247;mm<=824;mm+=6){
    const p = new Vector3(x,mm/1000,z), n=[0,0,-127], q=applica(p,n)
    const specchio=applica(new Vector3(-x,p.y,z))
    assert.equal(q.z,specchio.z)
    assert.equal(q.x,-specchio.x)
    const gradiente = asse => {
      const a=p.clone(), b=p.clone()
      a[asse]+=.00001; b[asse]-=.00001
      return applica(a).sub(applica(b)).divideScalar(.00002)
    }
    const u=gradiente('x'), v=gradiente('y'), w=gradiente('z')
    const normale = new Vector3(...n).normalize()
    minimo=Math.min(minimo,u.clone().cross(v).dot(w))
    errore=Math.max(errore,Math.abs(u.normalize().dot(normale)),Math.abs(v.normalize().dot(normale)))
    contati++
  }
}
const dorso = (x,y) => applica(new Vector3(x,y,-.105)).z
assert(dorso(.101,.748)<dorso(.101,.68)-.006)
assert(dorso(.101,.748)<dorso(.101,.802)-.008)
assert(dorso(.091,.352)<dorso(.091,.44)-.008)
console.log({contati,errore,minimo})
assert(minimo>.70 && errore<.012)
