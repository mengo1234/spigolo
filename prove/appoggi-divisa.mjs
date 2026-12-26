// node prove/appoggi-divisa.mjs. Verifica le 40 mosse e le miscele fra
// quelle di caduta anche prima di applicare l'innesto a corpo-vero.js.
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { baseDivisa, ripristinaPiedi, calzaDivisa } from '../src/appoggi-divisa.js'
import { mosseServizio, P } from '../src/figure-azione.js'
import { officina as O } from '../src/folla.js'
import { divisa } from '../src/corpo-vero.js'
import { scarponiPista } from '../src/corpi-pista.js'
import { vesti } from '../src/persone-guardaroba.js'

const V=()=>new Vector3(), q=new Quaternion(), punto=V()
const persi=[new Set([P.prono,P.pronoB]),new Set([P.supino,P.supinoB,P.fianco,P.fiancoB,P.seduto])]
let liberi=0, calzati=0, coppie=0, massimo=0
const mosse=mosseServizio().map((m,k)=>{
  const J=O.giunti(m)
  return J.piedi.map((piede,i)=>{
    const sci=J.sci[i], da=sci.p.clone(), suola=piede.p.clone()
    const base=baseDivisa(piede,sci,O.SUOLA,J.anca).clone()
    const libero=persi[i].has(k) || k===P.guida || k===P.passeggero
    if(libero){
      liberi++
      assert(da.equals(sci.p))
      assert(punto.set(0,O.SUOLA,0).applyQuaternion(piede.q).add(base).distanceTo(suola)<1e-6)
    }else{
      calzati++
      assert(base.distanceTo(sci.p)<1e-6)
      assert.equal(da.y,sci.p.y,'lo sci ha cambiato quota')
      if(k===P.supino || k===P.seduto){
        const caviglia=punto.set(0,O.SUOLA,0).applyQuaternion(piede.q).add(base)
        assert(caviglia.distanceTo(J.anca)<.751)
      }
    }
    assert(suola.equals(piede.p))
    return {libero,base,q:piede.q}
  })
})
const X=new Float32Array(76)
for(const [da,a] of [[P.sci,P.destra],[P.destra,P.sinistra],[P.indietro,P.voloI],[P.voloI,P.supino],[P.supino,P.supinoB],[P.cede,P.fianco],[P.fianco,P.seduto],[P.avanti,P.voloA],[P.voloA,P.prono]]) {
  for(let f=0;f<=60;f++){
    const t=f/60
    for(let i=0;i<2;i++){
      const m=mosse[da][i], n=mosse[a][i], d=m.q.dot(n.q)<0?-1:1
      punto.lerpVectors(m.base,n.base,t).toArray(X,27+i*3)
      for(const [j,l] of ['x','y','z','w'].entries()) X[33+i*4+j]=(1-t)*m.q[l]+t*d*n.q[l]
    }
    ripristinaPiedi(X,O.SUOLA)
    assert(X.every(Number.isFinite))
    for(let i=0;i<2;i++){
      const m=mosse[da][i], n=mosse[a][i]
      if(m.libero || n.libero) continue
      q.fromArray(X,33+i*4).normalize()
      punto.set(0,-O.SUOLA,0).applyQuaternion(q).add(V().fromArray(X,27+i*3))
      massimo=Math.max(massimo,punto.distanceTo(V().lerpVectors(m.base,n.base,t)))
      coppie++
    }
  }
}
assert.equal(liberi,11)
assert.equal(calzati,69)
assert(coppie>750 && massimo<1e-6)
for(const spec of [divisa(5)(),divisa(12)(),divisa(23)(),vesti('sciatrice',14),vesti('sciatore',31)]){
  const copia=calzaDivisa(spec).capi.find(c=>c.n==='scarponi')
  const figura=scarponiPista(spec.forma,spec.scala,1,false)
  const p=[.167,.013,.142],r=p.slice()
  copia.foggia?.(p); figura.foggia?.(r)
  assert.deepEqual(p,r)
}
console.log(calzati,'appoggi,',liberi,'sganci o predellini,',coppie,'appoggi intermedi, errore massimo',massimo*1000,'mm')
