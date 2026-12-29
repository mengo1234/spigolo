// Confronto delle due versioni sullo stesso pendio, separato dai tempi GPU.
import assert from 'node:assert/strict'

export function confrontaAppoggi(prima,dopo) {
  const confronti=[]
  for(const modo of ['spinta-profilo','spinta-recupero']){
    for(const serie of [prima[modo],dopo[modo]]){
      assert.equal(serie.length,157)
      for(const [f,x] of serie.entries()){
        assert.equal(x.f,f)
        assert.equal(x.punte.length,2)
        for(const p of x.punte){
          assert(Number.isFinite(p.puntaMm) && p.vertici>0)
          if(f) assert(Number.isFinite(p.passoXZmm) && p.passoXZmm>=0)
        }
      }
    }
    for(const f of [23,66])for(const lato of [0,1]){
      const leggi = serie => {
        const p=serie[f].punte[lato]
        // Finestra comune di sei quadri. Il passo di arrivo è escluso dalla deriva.
        const punti=serie.slice(f,f+6).map(x=>x.punte[lato])
        const quote=punti.map(q=>q.puntaMm)
        return {passo:p.passoXZmm,quota:p.puntaMm,min:Math.min(...quote),max:Math.max(...quote),
          entro5:quote.filter(q=>Math.abs(q)<=5).length,
          deriva:punti.slice(1).reduce((somma,q)=>somma+q.passoXZmm,0)}
      }
      const a=leggi(prima[modo]), b=leggi(dopo[modo])
      confronti.push({modo,f,lato,prima:a,dopo:b})
    }
  }
  return confronti
}

export function verificaAppoggi(confronti) {
  assert.equal(confronti.length,8)
  for(const {modo,f,lato,prima:a,dopo:b} of confronti){
    const caso=modo+' '+f+' lato '+lato
    assert(b.passo<a.passo,caso+' arrivo')
    assert(b.deriva<a.deriva,caso+' deriva')
    assert(Math.abs(b.quota)<Math.abs(a.quota),caso+' distacco')
    assert(b.min>=-5 && b.max<=5,caso+' fuori fascia di 5 mm')
  }
}
