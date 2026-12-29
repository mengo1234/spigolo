import assert from 'node:assert/strict'
import { pavimento } from '../src/pedana-festa.js'

// Legge le facce emesse dal gioco prima del raggruppamento, in metri.
for (const [W,D] of [[15.5,12.5],[10.5,8.5]]) {
  const tavola = {}, file = new Map(), travetti = [], chiodi = []
  const C = {
    in: (_,f)=>f(), senza: f=>f(), tinta: ()=>[1,1,1,0],
    asta(a,b,w) {
      if (a[2]===b[2] && a[0]!==b[0] && Math.abs(a[1]+.093)<1e-8)
        travetti.push([a[2],w/2])
    },
    quad(m,a,b,c,d) {
      if (m===tavola && [a,b,c,d].every(p=>p[1]===0)) {
        const x = Number(((a[0]+b[0])/2).toFixed(9))
        if (!file.has(x)) file.set(x,[])
        file.get(x).push([c[2],a[2]])
      }
      if (m==='chiodo' && a[1]>0) chiodi.push([(a[0]+d[0])/2,(a[2]+d[2])/2])
    }
  }
  pavimento(C,{lamiera:'chiodo'},W,D,()=>-.36,[tavola])
  assert.equal(file.size,Math.round(W/.145))
  let prima, max=0, allineati=0
  for (const [x,pezzi] of file) {
    assert.equal(pezzi.length,2)
    const [[a,b],[c,d]] = pezzi
    max = Math.max(max,b-a,d-c)
    assert(a < -D/2+.005 && d > D/2-.005)
    assert(c-b>.010 && c-b<.014)
    const [z,r] = travetti.find(([z])=>b<z && z<c) ?? []
    assert(Number.isFinite(z),'Giunto senza travetto')
    if (z===prima) allineati++
    prima=z
    for (const s of [-1,1]) {
      assert(chiodi.some(([u,v])=>Math.abs(u-x-s*.027)<1e-8 &&
        Math.abs(v-z-s*.032)<1e-8 && Math.abs(v-z)+.0062<r))
    }
  }
  console.log({W,D,max,allineati})
  assert.equal(allineati,0)
  assert(max < D/2+.75)
}
