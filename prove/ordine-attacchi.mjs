import assert from 'node:assert/strict'
import { metti } from '../src/qualita.js'
import { COSA } from '../src/attrezzi-forme.js'
import { DISEGNI, geometriaGente, geometriaPaio } from '../src/attrezzi-gente.js'
import { ordinaAttacchi } from '../src/ordine-attacchi.js'

// Verifica anche il verso delle facce e le ripetizioni, non solo il conteggio.
function facce(g){
  const a=g.index.array, f=[]
  for(let i=0;i<a.length;i+=3) f.push((a[i]*65536+a[i+1])*65536+a[i+2])
  return f.sort((a,b)=>a-b)
}
// Nel materiale opaco non sono ammesse facce con lettere ritagliate.
function opaca(g,id){
  const t=g.attributes.strato
  for(const i of g.index.array)assert.notEqual(t.getX(i),COSA.stampa,id)
}
metti('ultra')
for(const id of [...DISEGNI.scarponi,...DISEGNI.morbidi])
  for(const l of ['vicino','medio','lontano'])opaca(geometriaPaio(id,l),id)
for (const id of [...DISEGNI.sci,...DISEGNI.tavole]){
  const g=geometriaGente(id,'vicino',{},true).clone()
  opaca(g,id)
  if(id.startsWith('t-')){
    const libera=geometriaGente(id,'vicino',{},false)
    assert(g.index.count<libera.index.count)
    const ferramenta=o=>o.index.array.reduce((n,i)=>n+(o.attributes.strato.getY(i)>=20),0)
    assert.equal(ferramenta(g),ferramenta(libera))
    continue
  }
  assert(g.attributes.position.count<65536)
  const prima=facce(g)
  const a=g.index.array
  for(let i=0;i<a.length/2-2;i+=3){
    for(let j=0;j<3;j++){
      const k=a.length-i-3+j,t=a[k]
      a[k]=a[i+j]
      a[i+j]=t
    }
  }
  ordinaAttacchi(g)
  assert.deepEqual(facce(g),prima,id)
  const p=g.attributes.position
  let h=Infinity
  for(let i=0;i<a.length;i+=3){
    const y=(p.getY(a[i])+p.getY(a[i+1])+p.getY(a[i+2]))/3
    const f=Math.min(31,Math.max(0,Math.floor(y*160)))
    assert(f<=h,id)
    h=f
  }
  g.dispose()
}
console.log('Attacchi ordinati, facce e verso invariati.')
