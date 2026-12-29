// node --max-old-space-size=256 prove/mondo-orlo-curva.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Ray, Box3, Vector3 } from 'three'

// Costruisci le maglie con le UV vere. Solo l’orlo cambia
// fra i due caricamenti. Anche i riferimenti interni usano la stessa versione.
const hook = registerHooks({load(url, ctx, next) {
  const m = next(url, ctx)
  if (!/\/(folla|bacino-sagome|pantaloni-sagome|fianco-leggero)\.js\?(prima|inizio|ora)$/.test(url)) return m
  const { pathname, search } = new URL(url)
  const file = pathname.split('/').pop()
  let source = search !== '?ora' && file === 'bacino-sagome.js'
    ? execFileSync('git',['show',(search==='?prima'?'9851413d':'8c3e85d3')+':src/'+file],{encoding:'utf8'}) : m.source.toString()
  source = source.replace(/(\.\/(?:bacino-sagome|pantaloni-sagome|fianco-leggero)\.js)'/g,"$1"+search+"'")
  if (file === 'folla.js') source += '\nexport { costruisci, lineaBusto }'
  return {...m, source}
}})
const prima = await import('../src/folla.js?prima')
const inizio = await import('../src/folla.js?inizio')
const ora = await import('../src/folla.js?ora')
hook.deregister()

import { AltriSciatori } from '../src/gente-pista.js'
const V = () => new Vector3()
const {mosse,giunti,PARTE} = ora.sarto
let invariati = 0, campioni = 0
for (const n of [2,0,6,8]) for (const ferma of [false,true]) {
  const C = ora.officina.CORPI[n]
  for (const [k,m] of mosse(!!C.tavola,ferma).entries()) {
    const J = giunti(m), a = prima.lineaBusto(giunti(m),C), b = ora.lineaBusto(J,C)
    const curva = !ferma && !C.tavola && [1,2,15,16].includes(k)
    const raccolta = !C.tavola && (ferma ? [1,8,14] : [0,3]).includes(k)
    if (curva || raccolta) {
      const riferimento = inizio.lineaBusto(giunti(m),C)
      const u = Math.PI/18
      const larghezza = (l,t) => l.punto(t,-u).distanceTo(l.punto(t,Math.PI+u))*1000
      const riduzione = t => larghezza(riferimento,t)-larghezza(b,t)
      if(n===2 && !ferma) console.log('Fianco',k,...[0,.085,.2].map(t=>riduzione(t).toFixed(2)))
      assert(riduzione(.085)>10 && riduzione(.085)<32)
      assert(riduzione(0)>=-1e-6 && riduzione(0)<18)
      for (const t of [.32,.45]) for (const u of [0,Math.PI])
        assert.equal(a.punto(t,u).distanceTo(b.punto(t,u)),0)
      assert(larghezza(b,.085)-larghezza(b,0)<larghezza(riferimento,.085)-larghezza(riferimento,0))
      if (raccolta) continue
    }
    if (!curva) {
      for (const t of [0,.085,.2]) for (let j=0;j<18;j++) {
        const u = j*Math.PI/9-Math.PI/2
        assert.equal(a.punto(t,u).distanceTo(b.punto(t,u)),0,[n,ferma,k,u].join())
      }
      invariati++
      continue
    }
    const interno = k===1 || k===15 ? Math.PI : 0
    const delta = (t,u) => b.punto(t,u).sub(a.punto(t,u)).dot(J.su)*1000
    const larghezza = l => l.punto(0,0).distanceTo(l.punto(0,Math.PI))*1000
    const stretta = larghezza(a)-larghezza(b)
    if (n===2) console.log('Posa, riduzione larghezza e salita interna in mm',k,stretta.toFixed(2),delta(0,interno).toFixed(2))
    assert.ok(stretta>2 && stretta<18)
    assert.ok(delta(0,interno)>delta(.085,interno) && delta(0,interno)>6 && delta(0,Math.PI-interno)<-6)
  }
}
const r = new Ray(), w = V(), d = V()
function inter(a,b) {
  for (let k=0;k<3;k++) {
    const x=a[k], l=d.subVectors(a[(k+1)%3],x).length()
    if (l>1e-7 && r.set(x,d.normalize()).intersectTriangle(...b,false,w) && x.distanceTo(w)<l) return true
  }
  return false
}
function controllo(n,lod) {
  const C=ora.officina.CORPI[n], M=mosse(false,false)
  const g=[0,1,2,3,15,16].map(k=>ora.costruisci(M[k],C,lod))
  const {I,Z}=g[0]
  const orlo=I.filter(i=>(Z[i]>>6)===PARTE.busto && (Z[i]&63)<4)
  const gambe=I.filter(i=>(Z[i]>>6)===PARTE.gamba)
  assert.equal(orlo.length,6*[126,20,12][lod])
  assert.ok(gambe.length>0)
  function prova(pesi) {
    const vert=[]
    function punto(i) {
      if (vert[i]) return vert[i]
      const v=vert[i]=V()
      pesi.forEach((p,k)=>{if(p) v.addScaledVector(V().fromArray(g[k].P,3*i),p)})
      assert.ok(Number.isFinite(v.lengthSq()))
      return v
    }
    function facce(ids) {
      const f=[]
      for(let j=0;j<ids.length;j+=3) {
        const t=[punto(ids[j]),punto(ids[j+1]),punto(ids[j+2])]
        t.box=new Box3().setFromPoints(t)
        f.push(t)
      }
      return f
    }
    const B=facce(gambe)
    for(const a of facce(orlo)) for(const b of B) if(a.box.intersectsBox(b.box))
      assert.ok(!inter(a,b) && !inter(b,a),'Incrocio '+[n,lod,pesi])
    campioni++
  }
  const maglia={morphTargetInfluences:Array(32).fill(0)}
  for(const curva of [-.7,-.35,0,.35,.7]) {
    AltriSciatori.prototype.muovi({giu:0,maglie:[maglia,maglia,maglia]},curva,0,0,.55)
    const [a,b,c]=maglia.morphTargetInfluences
    assert.deepEqual([a,b,c],[Math.max(0,curva),Math.max(0,-curva),.55*(1-Math.abs(curva))])
    prova([1-a-b-c,a,b,c])
  }
  for(const t of [0,.5,1]) {
    prova([0,1-t,0,0,t])
    prova([0,0,1-t,0,0,t])
  }
}
for(const n of [2,0,6]) for(let lod=0;lod<3;lod++) controllo(n,lod)
console.log({invariati,campioni})
