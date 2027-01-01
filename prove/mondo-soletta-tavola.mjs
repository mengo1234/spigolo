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
const { modella, officina, sarto, FERMO }=await import('../src/folla.js')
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
    assert.equal(attacco.length*2,[248,base?38:70,base?0:38][l])
    if (l===2) assert.equal(n,base?12:136)
    for (const g of [geometriaGente(id,nome),geometriaPista(id,nome)]) {
      assert.equal(g.index.count/3,n)
      assert(g.attributes.position.array.every(Number.isFinite))
    }
    if (l>=1 && !base) {
      // Due archi distinti con gli stessi colmi del vicino e quattro appoggi.
      for (const chiuso of [false,true]) {
        const nastri=attaccoMorbido(F,l,0,0,.037,chiuso).slice(l===1 ? 19 : 7)
        assert.equal(nastri.length,l===1 ? 16 : 12)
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
// Nelle cadute cambia l'orientamento della tavola. Riporta il fondo
// della piastra nel sistema della tavola con le trasformazioni di folla.
if (!base) {
  const mosse=sarto.mosse(true,false)
  const cadute=[4,5,6,7,8,9,...mosse.slice(-5).map((_,i)=>mosse.length-5+i)]
  for (const id of taglie) {
    const F=FORME_TAVOLA[officina.CORPI[id].zaino?'direzionale':'ognidove']
    for (const k of cadute) {
      const J=sarto.giunti(mosse[k]), T=J.tavola
      for (const f of J.piedi) for (const lod of [0,1,2]) {
        const piastra=attaccoMorbido(F,lod,0,0,.037).slice(0,5)
        const punti=piastra.flatMap(([q])=>q.map(([x,y,z])=>
          new Vector3(x,y-sarto.SUOLA,z+.03).applyQuaternion(f.q).add(f.p)
            .sub(T.p).applyQuaternion(T.q.clone().invert())))
        const quote=punti.map(v=>v.y)
        assert(Math.abs(Math.max(...quote)-.037)<1e-6)
        assert(Math.abs(Math.min(...quote)-F.alto)<1e-6)
        assert(punti.some(v=>Math.abs(v.z)<.30 && Math.abs(v.x)<.12 && Math.abs(v.y-F.alto)<1e-6))
      }
    }
  }
  console.log('Cadute verificate',cadute)
}
for (const id of taglie) for (const l of process.argv.includes('--rapida') ? [2] : [0,1,2]) {
  const g=modella('fermo',id,l)
  // Lo zero abilita il calcolo delle distanze nella prova esistente.
  // La geometria, già generata da modella, resta quella del livello l.
  const prima=id===8 ? [5624,2022,784] : [6434,2366,808] /* +36 e +120: la giacca piegata nuova (04f5dff8, e86898fa) */
  assert.equal(g.index.count/3,prima[l]+(base ? 0 : [0,64,124][l]))
  const m=misura(g,1,base ? l : 0)
  if (!base) {
    for (const peso of [.25,.5,.75,.9,.96]) assert.equal(misura(g,peso,l).attacchi,0)
    // Battistrada reale nel riferimento locale dell'attacco in allaccio.
    const J=sarto.giunti(sarto.mosse(true,true)[FERMO.allaccia])
    for (const f of J.piedi) {
      const inv=f.q.clone().invert()
      let minimo=Infinity
      g.userData.zone.forEach((zona,i)=>{
        if ((zona>>6)!==sarto.PARTE.scarpa) return
        const v=new Vector3().fromBufferAttribute(g.attributes.position,i)
          .add(new Vector3().fromBufferAttribute(g.morphAttributes.position[FERMO.allaccia-1],i))
          .sub(f.p).applyQuaternion(inv).add(new Vector3(0,sarto.SUOLA,-.03))
        if (Math.abs(v.x)<.065 && Math.abs(v.z)<.132) minimo=Math.min(minimo,v.y)
      })
      assert(Math.abs(minimo-.037)<1e-6,[id,l,minimo].join('/'))
    }
  }
  assert.equal(m.attacchi,0)
  assert(Math.abs(m.tavola)<5)
  if (l===0 || !base) assert(m.contatti.length===2 && m.contatti.every(x=>x<4))
  console.log(id,l,g.index.count/3,m.contatti)
  g.dispose()
}
