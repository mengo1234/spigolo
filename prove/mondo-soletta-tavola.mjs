// Node 24, senza renderer. Con --base legge da Git i due moduli di 050e1d46.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Triangle, Vector3 } from 'three'

const base=process.argv.includes('--base')
if (base) registerHooks({
  load(url,ctx,next) {
    const nome=url.match(/\/(src\/(?:attrezzi-gente|agganci-sagome)\.js)$/)?.[1]
    if (!nome) return next(url,ctx)
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show','050e1d46:'+nome],{encoding:'utf8'})}
  }
})
const { DISEGNI, facce, attaccoMorbido, geometriaGente, geometriaPista }=await import('../src/attrezzi-gente.js')
const { formaTavola }=await import('../src/attrezzi-grafiche.js')
const { COSA, FORME_TAVOLA }=await import('../src/attrezzi-forme.js')
const { modella, officina }=await import('../src/folla.js')
const { misura }=await import('./mondo-allaccio-tavola.mjs')

// Conta ogni spigolo orientato. Una parete mancante o invertita lascia
// almeno un lato privo della seconda faccia percorsa in senso opposto.
function chiusura(ff,F) {
  const lati=new Map()
  for (const [q,tipo] of ff) {
    const [a,b,c,d]=q.map(v=>new Vector3(...v))
    for (const t of [new Triangle(a,b,c),new Triangle(a,c,d)]) {
      assert(t.getArea()>1e-10)
      const n=t.getNormal(new Vector3())
      if (tipo===COSA.soletta) assert(n.y<0)
      if (tipo===COSA.grafica) assert(n.y>0)
      if (tipo===COSA.fianco) assert(n.dot(t.getMidpoint(new Vector3()).setY(0))>0)
    }
    for (let i=0;i<4;i++) {
      const k=q[i]+'|'+q[(i+1)%4]
      assert(!lati.has(k))
      lati.set(k,q[(i+1)%4]+'|'+q[i])
    }
  }
  const aperti=[...lati.values()].filter(k=>!lati.has(k)).length
  if (!base) {
    assert.equal(aperti,0)
    for (const [tipo,y] of [[COSA.soletta,0],[COSA.grafica,F.alto]]) {
      const centro=ff.find(([q,t])=>t===tipo && q[0][2]<-.27 && q[2][2]>.27)
      assert(centro && centro[0].every(p=>Math.abs(p[1]-y)<1e-8))
    }
  }
  return aperti
}
for (const F of Object.values(FORME_TAVOLA)) chiusura(facce(F,2,true),F)
for (const id of DISEGNI.tavole) {
  const F=formaTavola(id)
  const aperti=chiusura(facce(F,2,true),F)
  const totali=['medio','lontano','puntino'].map((nome,l)=>{
    const pannelli=facce(F,l,true)
    const attacco=attaccoMorbido(F,l,0,0,.037)
    const n=2*(pannelli.length+2*attacco.length)
    assert.equal(attacco.length*2,[248,base?38:70,0][l])
    if (l===2) assert.equal(n,base?12:44)
    for (const g of [geometriaGente(id,nome),geometriaPista(id,nome)]) {
      assert.equal(g.index.count/3,n)
      assert(g.attributes.position.array.every(Number.isFinite))
    }
    if (l===1 && !base) {
      // Due archi distinti con gli stessi colmi del vicino e quattro appoggi.
      for (const chiuso of [false,true]) {
        const nastri=attaccoMorbido(F,l,0,0,.037,chiuso).slice(19)
        assert.equal(nastri.length,16)
        const v=nastri.flatMap(([q])=>q)
        assert.equal(v.filter(p=>p[1]===.037).length,8)
        for (const [z,h] of [[.020,.163],[.107,.110]])
          assert(v.some(p=>Math.abs(p[0])<1e-8 && Math.abs(p[1]-h)<1e-8 && Math.abs(p[2]-z)<.026))
      }
    }
    return n
  })
  console.log(id,totali,{aperti})
}
const taglie=officina.CORPI.flatMap((c,i)=>c.tavola ? [i] : [])
assert.deepEqual(taglie,[8,9])
for (const id of taglie) for (const l of [0,1,2]) {
  const g=modella('fermo',id,l)
  // Lo zero abilita il calcolo delle distanze nella prova esistente.
  // La geometria, già generata da modella, resta quella del livello l.
  const prima=id===8 ? [5624,2022,784] : [6398,2246,808]
  assert.equal(g.index.count/3,prima[l]+(base ? 0 : [0,64,32][l]))
  const m=misura(g,1,l===1 ? 0 : l)
  assert.equal(m.attacchi,0)
  assert(Math.abs(m.tavola)<5)
  if (l===0 || (l===1 && !base)) assert(m.contatti.length===2 && m.contatti.every(x=>x<4))
  console.log(id,l,g.index.count/3,m.contatti)
  g.dispose()
}
