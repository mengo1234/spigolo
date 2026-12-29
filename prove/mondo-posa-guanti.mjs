import assert from 'node:assert/strict'

// Usare solo per confronti di finitura. Se cambia il gesto, le due
// traiettorie vanno misurate separatamente con mondo-stacco.
export function verificaGuanti(prima, dopo) {
  assert.equal(prima.length,181)
  assert.equal(dopo.length,prima.length)
  const massimo = { metri:0, schermo:0 }
  let peggiore
  for (let f=0; f<prima.length; f++) {
    const a=prima[f].presa, b=dopo[f].presa
    assert.equal(a.lato,b.lato)
    assert.equal(a.fase,b.fase)
    assert.deepEqual(a.angoli,b.angoli)
    for (const k of ['punti','schermo','punta']) {
      const coppie = k==='punta' ? [[a.punta,b.punta]] : a[k].map((p,i)=>[p,b[k][i]])
      assert.equal(coppie.length,k==='punta'?1:4)
      for (const [i,[p,q]] of coppie.entries()) {
        assert(p.length===3 && q.length===3 && p.every(Number.isFinite) && q.every(Number.isFinite))
        const d=Math.hypot(...p.map((x,j)=>x-q[j]))
        const unita=k==='schermo'?'schermo':'metri'
        if(d>massimo[unita]){
          massimo[unita]=d
          if(unita==='metri') peggiore={f,k,i}
        }
      }
    }
  }
  // 0,01 mm nel corpo e meno di un decimo di pixel a 1600x900.
  assert(massimo.metri<=1e-5 && massimo.schermo<=1e-4,
    'Confronto guanti non allineato '+JSON.stringify({massimo,peggiore}))
  return massimo
}
