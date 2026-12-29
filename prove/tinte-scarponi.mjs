// node prove/tinte-scarponi.mjs
import assert from 'node:assert/strict'
import { panniPista, officina as F } from '../src/folla.js'
import { sceltaGente, coloriGente } from '../src/attrezzi-gente.js'

let cambi = 0, piccoli = 0, tavole = 0
for (let i=0;i<997;i++) {
  for (const [j,C] of F.CORPI.entries()) {
    const n=i*5+2, P=F.vestito(n), V=panniPista(i,j), A=sceltaGente(n,C.bimbo)
    assert.equal(V.giacca,P.giacca)
    assert.deepEqual(V.attrezzi,A)
    assert.equal(V.attrezzi.scarponi==='s-folletto',!!C.bimbo)
    const da=C.tavola ? 5 : 0
    for(let k=da;k<da+5;k++) {
      const col=F.tinta(V,F.PARTE.scarpa*64+k).getHex()
      assert.equal(col,coloriGente(A,'scarpa',k))
    }
    if(F.tinta(P,F.PARTE.scarpa*64+da).getHex()!==coloriGente(A,'scarpa',da)) cambi++
    if(C.bimbo) piccoli++
    if(C.tavola) tavole++
  }
}
assert.equal(panniPista(12).attrezzi.scarponi,'s-brace')
console.log({combinazioni:997*F.CORPI.length,piccoli,tavole,cambi})
