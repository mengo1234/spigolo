// node prove/agganci-sagome.mjs
import assert from 'node:assert/strict'
import { Triangle, Vector3 } from 'three'
import { DISEGNI, attacco, attaccoMorbido, pianoSuola } from '../src/attrezzi-gente.js'
import { formaSci, formaTavola } from '../src/attrezzi-grafiche.js'

let totale=0, minimo=Infinity, maxSci=0, maxTavola=0
const v=p=>new Vector3(...p)
function leggi(facce,livello){
  assert.equal(!facce.length,livello===2)
  for(const [q,,uv,tinta] of facce){
    assert(!uv && (tinta===1 || tinta===2))
    const [a,b,c,d]=q.map(v), A=new Triangle(a,b,c), B=new Triangle(a,c,d)
    const area=Math.min(A.getArea(),B.getArea())
    assert(area>1e-10,'pannello nullo '+JSON.stringify(q))
    assert(A.getNormal(v([])).dot(B.getNormal(v([])))>0,'spigolo rovesciato '+JSON.stringify(q))
    minimo=Math.min(minimo,area)
    totale+=2
  }
  return facce.length*2
}
for(const livello of [0,1,2]){
  for(const id of DISEGNI.sci){
    const F=formaSci(id)
    const n=leggi(attacco(F,livello,.037),livello)
    assert.equal(n,leggi(attacco(F,livello,pianoSuola(id),true),livello))
    maxSci=Math.max(maxSci,n)
  }
  for(const id of DISEGNI.tavole){
    const F=formaTavola(id)
    const n=leggi(attaccoMorbido(F,livello,0,0,.037),livello)
    for(const lato of [-1,1]) for(const chiuso of [false,true]){
      const q=attaccoMorbido(F,livello,.27*lato,Math.PI/2-.2*lato,pianoSuola(id),chiuso)
      assert.equal(n,leggi(q,livello))
    }
    maxTavola=Math.max(maxTavola,n)
  }
}
assert(maxSci<=152 && maxTavola<=250)
console.log({totale,minimoMm2:minimo*1e6,maxSci,maxTavola})
